const crypto = require('crypto');
const { isEmail, isUser, admin, hit, ensureProfile } = require('./_otp');
const PW = require('./_pw');

// Cari akun dari username / email / nomor HP (generateLink recovery tidak mengirim email)
async function findUser(db, id) {
  if (id.includes('@')) {
    if (!isEmail(id)) return null;
    const { data } = await db.auth.admin.generateLink({ type: 'recovery', email: id });
    return (data && data.user) || null;
  }
  const tel = await require('./_phone').emailForLogin(db, id);
  if (tel) return findUser(db, tel);
  if (!isUser(id)) return null;
  const { data: p } = await db.from('profiles').select('id').eq('username', id).maybeSingle();
  if (!p) return null;
  const { data: u } = await db.auth.admin.getUserById(p.id);
  return (u && u.user) || null;
}

// Langkah 1 login: beri tahu salt. Akun yang tidak ada mendapat salt palsu yang konsisten.
async function prelogin(req, res, id) {
  if (!(await require('./_rl')(req, res, 'pre', 30, 600))) return;
  const user = await findUser(admin(), id);
  const salt = PW.saltOf(user);
  if (user && !salt) return res.status(200).json({ ok: true, v: 1 });
  const fake = () => crypto.createHmac('sha256', process.env.OTP_SECRET || '').update('pre|' + id).digest('base64url').slice(0, 22);
  res.status(200).json({ ok: true, v: 2, salt: salt || fake() });
}

const SALAH = 'Username/email atau password salah. Akun lama tanpa password? Pakai "Lupa password".';

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });
  const b = req.body || {};
  const id = String(b.id || '').trim().toLowerCase();
  if (b.pre === true) {
    if (!id || id.length > 80) return res.status(400).json({ ok: false, error: 'Isi username/email' });
    return prelogin(req, res, id);
  }
  if (!(await require('./_rl')(req, res, 'login', 30, 600))) return; // batas per IP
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
  let { data, error } = await admin().auth.signInWithPassword({ email, password });
  if (!error && data && data.session && b.v !== 2) {
    // akun versi lama -> pindahkan ke turunan sandi, lalu masuk ulang
    if (!PW.valid(b.upgrade)) return res.status(426).json({ ok: false, error: PW.OLD });
    const up = await db.auth.admin.updateUserById(data.user.id, { password: b.upgrade.password, user_metadata: PW.meta(b.upgrade.salt) });
    if (up.error) console.error('Upgrade sandi gagal:', up.error.message); // sandi lama tetap berlaku
    else ({ data, error } = await admin().auth.signInWithPassword({ email, password: b.upgrade.password }));
  }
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
