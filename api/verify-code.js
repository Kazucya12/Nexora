const { sign, safeEqual, isEmail, isUser, admin, hit } = require('./_otp');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const b = req.body || {};
  const email = String(b.email || '').trim().toLowerCase();
  const code = String(b.code || '').trim();
  const username = String(b.username || '').trim().toLowerCase();
  const exp = Number(b.exp);

  if (!isEmail(email) || !/^\d{6}$/.test(code) || !exp || !b.sig || (username && !isUser(username))) {
    return res.status(400).json({ ok: false, error: 'Data tidak lengkap' });
  }

  const db = admin();

  // Maksimal 5 tebakan per 10 menit per email
  if (!(await hit(db, email, 'fails', 5))) {
    return res.status(429).json({ ok: false, error: 'Terlalu banyak percobaan, coba lagi nanti' });
  }
  if (Date.now() > exp) return res.status(400).json({ ok: false, error: 'Kode kedaluwarsa' });
  if (!safeEqual(sign(email, exp, code), b.sig)) {
    return res.status(400).json({ ok: false, error: 'Kode salah' });
  }

  // Kode benar -> minta Supabase token sesi. Email TIDAK dikirim oleh Supabase.
  // username ada  = daftar/masuk (akun dibuat bila belum ada)
  // username kosong = hanya akun yang sudah ada
  const params = username
    ? { type: 'magiclink', email, options: { data: { username } } }
    : { type: 'recovery', email };
  const { data, error } = await db.auth.admin.generateLink(params);
  if (error || !data || !data.properties) {
    console.error('generateLink gagal:', error && error.message);
    return res.status(500).json({ ok: false, error: 'Gagal membuat sesi' });
  }

  await db.from('otp_log').delete().eq('email', email);
  res.status(200).json({ ok: true, token_hash: data.properties.hashed_token, type: params.type });
};
