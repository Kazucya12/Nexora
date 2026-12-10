const { sign, safeEqual, isEmail, isUser, admin, hit } = require('./_otp');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const b = req.body || {};
  const email = String(b.email || '').trim().toLowerCase();
  const code = String(b.code || '').trim();
  const username = String(b.username || '').trim().toLowerCase();

  // Terima banyak kandidat (kode yang pernah dikirim), atau satu exp/sig lama.
  let cands = Array.isArray(b.sigs) ? b.sigs : [{ exp: b.exp, sig: b.sig }];
  cands = cands
    .map((c) => ({ exp: Number(c && c.exp), sig: String((c && c.sig) || '') }))
    .filter((c) => c.exp && c.sig)
    .slice(-5);

  if (!isEmail(email) || !/^\d{6}$/.test(code) || !cands.length || (username && !isUser(username))) {
    return res.status(400).json({ ok: false, error: 'Data tidak lengkap, tekan "Kirim kode" lagi' });
  }

  const db = admin();

  // Maksimal 5 tebakan per 10 menit per email
  if (!(await hit(db, email, 'fails', 5))) {
    return res.status(429).json({ ok: false, error: 'Terlalu banyak percobaan, coba lagi nanti' });
  }
  const live = cands.filter((c) => Date.now() <= c.exp);
  if (!live.length) return res.status(400).json({ ok: false, error: 'Kode kedaluwarsa, minta kode baru' });
  if (!live.some((c) => safeEqual(sign(email, c.exp, code), c.sig))) {
    return res.status(400).json({ ok: false, error: 'Kode salah. Pastikan memakai kode dari email terbaru' });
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
    return res.status(500).json({ ok: false, error: 'Gagal membuat sesi: ' + ((error && error.message) || 'tanpa token') });
  }

  await db.from('otp_log').delete().eq('email', email);
  res.status(200).json({ ok: true, token_hash: data.properties.hashed_token, type: params.type });
};
