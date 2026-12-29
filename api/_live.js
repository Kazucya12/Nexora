// Live: token LiveKit, moderasi (bisukan/blokir/tamu), dan notifikasi "sedang live". Dipanggil lewat /api/turn.
// Env Vercel: LIVEKIT_URL (wss://...), LIVEKIT_API_KEY, LIVEKIT_API_SECRET
const crypto = require('crypto');
const { admin } = require('./_otp');
const UUID = /^[0-9a-f-]{36}$/i;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const sudah = new Map();

module.exports = async (req, res) => {
  const { LIVEKIT_URL: url, LIVEKIT_API_KEY: key, LIVEKIT_API_SECRET: secret } = process.env;
  const gagal = (s, error) => res.status(s).json({ ok: false, error });
  if (!(await require('./_rl')(req, res, 'live', 60, 60))) return;
  if (!url || !key || !secret) return gagal(503, 'Server Live belum dipasang (env LIVEKIT)');
  const jwt = (claim) => {
    const now = Math.floor(Date.now() / 1000);
    const d = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ iss: key, nbf: now - 10, exp: now + 21600, ...claim });
    return d + '.' + crypto.createHmac('sha256', secret).update(d).digest('base64url');
  };
  try {
    const { live, token, host, target } = req.body;
    const db = admin();
    const { data } = await db.auth.getUser(String(token || ''));
    const me = data && data.user && data.user.id;
    if (!me) return gagal(401, 'Masuk dulu');
    if (!UUID.test(host)) return gagal(400, 'host');
    const room = 'live_' + host;

    if (live === 'join') {
      const mod = await db.from('live_mod').select('kind').eq('host', host).eq('target', me);
      if (mod.error) return gagal(500, 'Jalankan live2.sql di Supabase');
      const kinds = mod.data.map((x) => x.kind);
      if (kinds.includes('block')) return gagal(403, 'Kamu diblokir dari Live ini');
      const p = await db.from('profiles').select('username').eq('id', me).maybeSingle();
      const name = (p.data && p.data.username) || 'pengguna';
      if (me === host && !(Date.now() - sudah.get(me) < 600000)) {
        sudah.set(me, Date.now());
        const f = await db.from('follows').select('follower').eq('following', me).limit(500);
        await require('./push').kirim((f.data || []).map((x) => x.follower), { nx: '1', type: 'story', from: name, body: '🔴 sedang live' }).catch(() => {});
      }
      return res.status(200).json({ ok: true, url, token: jwt({ sub: me, name, video: { room, roomJoin: true, canSubscribe: true, canPublish: me === host, canPublishData: !kinds.includes('mute') } }) });
    }

    if (me !== host) return gagal(403, 'Hanya host');
    if (!UUID.test(target) || target === host) return gagal(400, 'target');
    const rpc = async (method, body) => {
      const r = await fetch(url.replace(/^ws/, 'http').replace(/\/$/, '') + '/twirp/livekit.RoomService/' + method, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + jwt({ video: { room, roomAdmin: true } }) },
        body: JSON.stringify({ room, identity: target, ...body }),
      });
      if (!r.ok) throw new Error('livekit ' + r.status);
    };
    const izin = (canPublish, canPublishData) => rpc('UpdateParticipant', { permission: { canSubscribe: true, canPublish, canPublishData } });
    if (live === 'mute' || live === 'block') {
      const w = await db.from('live_mod').upsert({ host, target, kind: live });
      if (w.error) throw w.error;
      await (live === 'mute' ? izin(false, false) : rpc('RemoveParticipant', {}));
    } else if (live === 'guest') await izin(true, true);
    else if (live === 'unguest') await izin(false, true);
    else return gagal(400, 'aksi');
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('live', e && e.message);
    return gagal(500, 'gagal');
  }
};
