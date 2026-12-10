const { sign, safeEqual, isEmail } = require('./_otp');

module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const b = req.body || {};
  const email = String(b.email || '').trim().toLowerCase();
  const code = String(b.code || '').trim();
  const exp = Number(b.exp);

  if (!isEmail(email) || !/^\d{6}$/.test(code) || !exp || !b.sig) {
    return res.status(400).json({ ok: false, error: 'Data tidak lengkap' });
  }
  if (Date.now() > exp) return res.status(400).json({ ok: false, error: 'Kode kedaluwarsa' });

  const ok = safeEqual(sign(email, exp, code), b.sig);
  res.status(ok ? 200 : 400).json(ok ? { ok: true } : { ok: false, error: 'Kode salah' });
};
