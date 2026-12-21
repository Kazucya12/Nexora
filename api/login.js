const { isEmail, isUser, admin, hit, ensureProfile } = require('./_otp');

const SALAH = 'Username/email atau password salah. Akun lama tanpa password? Pakai "Lupa password".';

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });
  if (!(await require('./_rl')(req, res, 'login', 30, 600))) return; // batas per IP

  const b = req.body || {};
  const id = String(b.id || '').trim().toLowerCase();
  const password = String(b.password || '');
  if (!id || id.length > 80 || !password || password.length > 72) {
    return res.status(400).json({ ok: false, error: 'Isi username/email dan password' });
  }

  const db = admin();
  const logKey = 'login:' + id;
  // Maksimal 8 percobaan gagal per 10 menit per akun
  if (!(await hit(db, logKey, 'fails', 8))) {
    return res.status(429).json({ ok: false, error: 'Terlalu banyak percobaan, coba lagi nanti' });
  }

  let email = id;
  const telEmail = id.includes('@') ? null : await require('./_phone').emailForLogin(db, id); // login dengan nomor HP
  if (telEmail) {
    email = telEmail;
  } else if (id.includes('@')) {
    if (!isEmail(id)) return res.status(401).json({ ok: false, error: SALAH });
  } else {
    if (!isUser(id)) return res.status(401).json({ ok: false, error: SALAH });
    const { data: p } = await db.from('profiles').select('id').eq('username', id).maybeSingle();
    if (!p) return res.status(401).json({ ok: false, error: SALAH });
    const { data: u } = await db.auth.admin.getUserById(p.id);
    email = u && u.user && u.user.email;
    if (!email) return res.status(401).json({ ok: false, error: SALAH });
  }

  // Client terpisah supaya sesi pengguna tidak menimpa hak admin client `db`
  const { data, error } = await admin().auth.signInWithPassword({ email, password });
  if (error || !data || !data.session) {
    console.error('Login gagal:', error && error.message);
    return res.status(401).json({ ok: false, error: SALAH });
  }

  await db.from('otp_log').delete().eq('email', logKey);
  const username = await ensureProfile(db, data.user);
  res.status(200).json({
    ok: true,
    email,
    username,
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
  });
};
