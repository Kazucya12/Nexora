// Token balasan notifikasi: ditandatangani HMAC dengan PUSH_SECRET, berlaku 24 jam.
// u = penerima pesan (yang membalas), t = pengirim asli (tujuan balasan).
const crypto = require('crypto');
const b64 = (x) => Buffer.from(x).toString('base64url');
const mac = (p) => crypto.createHmac('sha256', String(process.env.PUSH_SECRET || '')).update(p).digest('base64url');

function sign(u, t, ttlMs) {
  const p = b64(JSON.stringify({ u, t, e: Date.now() + (ttlMs || 864e5) }));
  return p + '.' + mac(p);
}
function verify(tok) {
  if (!process.env.PUSH_SECRET || typeof tok !== 'string' || tok.length > 600) return null;
  const [p, s] = tok.split('.');
  if (!p || !s) return null;
  const a = Buffer.from(mac(p)), b = Buffer.from(s);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const o = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
    if (!o || !o.u || !o.t || !(o.e > Date.now())) return null;
    return o;
  } catch (e) { return null; }
}
module.exports = { sign, verify };
