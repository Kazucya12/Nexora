// Token untuk tombol Balas / Tandai Sudah Dibaca di notifikasi lokal APK (aplikasi masih hidup di latar belakang).
// Body JSON: { jwt, peer }  -> { ok, rt }. rt sama jenisnya dengan yang dikirim api/push.js (berlaku 24 jam).
// Hanya diberikan bila peer memang pernah mengirim pesan ke pengguna ini (balas notifikasi, bukan kirim ke siapa saja).
const { admin } = require('./_otp');
const { sign } = require('./_rt');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!(await require('./_rl')(req, res, 'rtk', 60, 60))) return;
  if (!process.env.PUSH_SECRET) return res.status(200).json({ ok: false, error: 'PUSH_SECRET belum diisi' });
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const jwt = String(b.jwt || ''), peer = String(b.peer || '');
  if (!jwt || !/^[0-9a-f-]{36}$/i.test(peer)) return res.status(400).json({ ok: false });
  const db = admin();
  const u = await db.auth.getUser(jwt);
  if (u.error || !u.data || !u.data.user) return res.status(401).json({ ok: false });
  const uid = u.data.user.id;
  const m = await db.from('messages').select('id').eq('sender', peer).eq('recipient', uid).limit(1);
  if (m.error || !m.data || !m.data.length) return res.status(403).json({ ok: false });
  return res.status(200).json({ ok: true, rt: sign(uid, peer) });
};
