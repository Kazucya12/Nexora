const { sign, safeEqual, isEmail, isUser, admin, hit, ensureProfile } = require('./_otp');

const MODES = ['register', 'reset', 'legacy'];
const fail = (res, code, error) => res.status(code).json({ ok: false, error });

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return fail(res, 405, 'Method not allowed');
  if (!(await require('./_rl')(req, res, 'verify', 30, 600))) return; // batas per IP

  const b = req.body || {};
  if (b.phone) return require('./_phone').verify(req, res, b); // jalur nomor HP
  const email = String(b.email || '').trim().toLowerCase();
  const code = String(b.code || '').trim();
  const username = String(b.username || '').trim().toLowerCase();
  const password = String(b.password || '');
  const mode = String(b.mode || 'legacy');

  // Terima banyak kandidat (kode yang pernah dikirim), atau satu exp/sig lama.
  let cands = Array.isArray(b.sigs) ? b.sigs : [{ exp: b.exp, sig: b.sig }];
  cands = cands
    .map((c) => ({ exp: Number(c && c.exp), sig: String((c && c.sig) || '') }))
    .filter((c) => c.exp && c.sig)
    .slice(-5);

  if (!MODES.includes(mode) || !isEmail(email) || !/^\d{6}$/.test(code) || !cands.length) {
    return fail(res, 400, 'Data tidak lengkap, tekan "Kirim ulang kode"');
  }
  if (mode === 'register' ? !isUser(username) : username && !isUser(username)) {
    return fail(res, 400, 'Username 3–20: huruf kecil, angka, _');
  }
  const check = mode === 'reset' && b.check === true; // hanya cek kode
  if (!check && mode !== 'legacy' && (password.length < 6 || password.length > 72)) {
    return fail(res, 400, 'Password 6–72 karakter');
  }
  const PW = require('./_pw');
  if (!check && mode !== 'legacy' && !PW.valid({ salt: b.salt, password })) return fail(res, 426, PW.OLD);

  const db = admin();

  // Maksimal 5 tebakan per 10 menit per email
  if (!(await hit(db, email, 'fails', 5))) {
    return fail(res, 429, 'Terlalu banyak percobaan, coba lagi nanti');
  }
  const live = cands.filter((c) => Date.now() <= c.exp);
  if (!live.length) return fail(res, 400, 'Kode kedaluwarsa, minta kode baru');
  const subject = mode === 'legacy' ? email : `${email}|${mode}`;
  if (!live.some((c) => safeEqual(sign(subject, c.exp, code), c.sig))) {
    return fail(res, 400, 'Kode salah. Pastikan memakai kode dari email terbaru');
  }

  if (check) {
    await db.from('otp_log').update({ fails: 0 }).eq('email', email);
    return res.status(200).json({ ok: true });
  }

  // ---- jalur lama tanpa password (halaman "Akun online") ----
  if (mode === 'legacy') {
    const params = username
      ? { type: 'magiclink', email, options: { data: { username } } }
      : { type: 'recovery', email };
    const { data, error } = await db.auth.admin.generateLink(params);
    if (error || !data || !data.properties) {
      console.error('generateLink gagal:', error && error.message);
      return fail(res, 500, 'Gagal membuat sesi: ' + ((error && error.message) || 'tanpa token'));
    }
    await db.from('otp_log').delete().eq('email', email);
    return res.status(200).json({ ok: true, token_hash: data.properties.hashed_token, type: params.type });
  }

  // ---- daftar / atur ulang password ----
  let ownerUser = null;
  if (mode === 'register') {
    const { error, data: created } = await db.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { username, ...PW.meta(b.salt) },
    });
    if (error) {
      console.error('createUser gagal:', error.message);
      if (/already|registered|exists/i.test(error.message)) return fail(res, 409, 'Email sudah terdaftar. Silakan masuk.');
      if (/database error/i.test(error.message)) return fail(res, 409, 'Gagal membuat akun (username mungkin sudah dipakai)');
      return fail(res, 500, 'Gagal membuat akun: ' + error.message);
    }
    ownerUser = created && created.user;
  } else {
    const { data: g, error: ge } = await db.auth.admin.generateLink({ type: 'recovery', email });
    if (ge || !g || !g.user) return fail(res, 404, 'Email belum terdaftar');
    const { error } = await db.auth.admin.updateUserById(g.user.id, { password, email_confirm: true, user_metadata: PW.meta(b.salt) });
    ownerUser = g.user;
    if (error) {
      console.error('updateUser gagal:', error.message);
      return fail(res, 500, 'Gagal mengubah password: ' + error.message);
    }
  }

  // Client terpisah supaya sesi pengguna tidak menimpa hak admin client `db`
  const { data: s, error: se } = await admin().auth.signInWithPassword({ email, password });
  if (se || !s || !s.session) {
    console.error('signIn gagal:', se && se.message);
    return fail(res, 500, 'Berhasil, tapi gagal masuk otomatis. Silakan masuk manual.');
  }

  await db.from('otp_log').delete().eq('email', email);
  const username2 = await ensureProfile(db, (s.user || ownerUser));
  res.status(200).json({
    ok: true,
    email,
    username: username2,
    access_token: s.session.access_token,
    refresh_token: s.session.refresh_token,
  });
};
