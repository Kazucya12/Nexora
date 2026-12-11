// Dipanggil oleh Supabase Database Webhook (tabel messages DAN signals, INSERT). Mengirim notifikasi FCM ke penerima.
// signals: hanya kind 'invite' (telepon masuk) yang dikirim, dengan masa berlaku 45 detik supaya tidak berdering terlambat.
// Env Vercel: FIREBASE_SERVICE_ACCOUNT (isi JSON service account), PUSH_SECRET (bebas, sama dengan header webhook)
const crypto = require('crypto');
const { admin } = require('./_otp');

let cache = { t: '', exp: 0 };
const b64u = (x) => Buffer.from(x).toString('base64url');

async function accessToken(sa) {
  if (cache.t && Date.now() < cache.exp - 60000) return cache.t;
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64u(JSON.stringify({
    iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
  }));
  const sig = crypto.createSign('RSA-SHA256').update(head + '.' + claim).sign(sa.private_key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: head + '.' + claim + '.' + sig }),
  });
  const d = await r.json();
  if (!d.access_token) throw new Error('oauth gagal');
  cache = { t: d.access_token, exp: Date.now() + (d.expires_in || 3600) * 1000 };
  return cache.t;
}

const LABEL = { img: '📷 Foto', stk: '🏷️ Stiker', once: '👁️ Foto sekali lihat', vn: '🎤 Pesan suara', video: '🎬 Video', file: '📎 File', loc: '📍 Lokasi', ct: '👤 Kontak', cap: '⏳ Kapsul Waktu' };

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!process.env.PUSH_SECRET || req.headers['x-push-secret'] !== process.env.PUSH_SECRET) return res.status(401).json({ ok: false });
  let sa;
  try { sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || ''); } catch (e) { return res.status(500).json({ ok: false, error: 'FIREBASE_SERVICE_ACCOUNT kosong/salah' }); }

  const b = req.body || {}, rec = b.record || {};
  const isCall = b.table === 'signals';
  if (b.type !== 'INSERT' || !rec.recipient || !rec.sender) return res.status(200).json({ ok: true, skip: 1 });
  if (isCall ? rec.kind !== 'invite' : (['re', 'del', 'edit'].includes(rec.kind) || (rec.meta && (rec.meta.pv || rec.meta.pc || rec.meta.gv || rec.meta.bd)))) return res.status(200).json({ ok: true, skip: 1 });

  const db = admin();
  const [t, p] = await Promise.all([
    db.from('push_tokens').select('token').eq('user_id', rec.recipient),
    db.from('profiles').select('username').eq('id', rec.sender).maybeSingle(),
  ]);
  const tokens = (t.data || []).map((x) => x.token);
  if (!tokens.length) return res.status(200).json({ ok: true, sent: 0 });

  const from = (p.data && p.data.username) || 'Pesan baru';
  const grp = String(rec.call_id || '').charAt(0) === 'g';
  const body = isCall
    ? (rec.call_type === 'video' ? '📹 ' : '📞 ') + (grp ? 'Panggilan grup ' : 'Panggilan ') + (rec.call_type === 'video' ? 'video' : 'suara') + ' masuk'
    : rec.kind === 'text' ? String(rec.body || '').slice(0, 100) : (LABEL[rec.kind] || 'Pesan baru');
  try {
    const at = await accessToken(sa);
    const url = `https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`;
    let sent = 0;
    await Promise.all(tokens.map(async (token) => {
      const r = await fetch(url, {
        method: 'POST', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: { token, notification: { title: from, body }, data: isCall ? { from, type: 'call' } : { from }, android: isCall ? { priority: 'HIGH', ttl: '45s' } : { priority: 'HIGH' } } }),
      });
      if (r.ok) sent++;
      else if (r.status === 404 || r.status === 400) await db.from('push_tokens').delete().eq('token', token);
    }));
    return res.status(200).json({ ok: true, sent });
  } catch (e) {
    return res.status(500).json({ ok: false, error: 'gagal kirim' });
  }
};
