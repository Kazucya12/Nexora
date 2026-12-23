// Token untuk tombol Balas / Tandai Sudah Dibaca di notifikasi (berlaku 24 jam).
// sign(idPengguna, idLawanAtauGrup) -> token;  verify(token) -> { u, t } atau null. Kunci: env PUSH_SECRET.
const crypto = require('crypto');

const mac = (data) => crypto.createHmac('sha256', 'rt:' + process.env.PUSH_SECRET).update(data).digest('base64url');

function sign(u, t) {
  if (!process.env.PUSH_SECRET) return '';
  const data = Buffer.from(JSON.stringify({ u, t, x: Date.now() + 864e5 })).toString('base64url');
  return data + '.' + mac(data);
}

function verify(token) {
  if (!process.env.PUSH_SECRET) return null;
  const [data, sig, extra] = String(token || '').split('.');
  if (!data || !sig || extra !== undefined) return null;
  const a = Buffer.from(sig), b = Buffer.from(mac(data));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(data, 'base64url'));
    return p.x > Date.now() && p.u && p.t ? { u: p.u, t: p.t } : null;
  } catch (e) { return null; }
}

module.exports = { sign, verify };
