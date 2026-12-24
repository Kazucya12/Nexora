// Daftar / atur ulang password / masuk memakai NOMOR HP.
// Akun tetap akun Supabase biasa (email sintetis <nomor>@phone.chathub.app), nomor aslinya disimpan di tabel
// privat user_phones (lihat telepon.sql; hanya service_role yang bisa membaca).
const crypto = require('crypto');
const { TTL_MS, sign, safeEqual, isUser, admin, hit, ensureProfile } = require('./_otp');
const { sendOtpMessage } = require('./_sms');

// Ke format E.164. "0812…", "812…", "62812…", "+62 812…" -> "+62812…". Bukan nomor -> null.
function normPhone(s) {
  let d = String(s || '').replace(/[\s\-().]/g, '');
  if (!/^\+?\d{8,16}$/.test(d)) return null;
  if (d[0] === '+') d = d.slice(1);
  else if (d.startsWith('00')) d = d.slice(2);
  else if (d[0] === '0') d = '62' + d.slice(1);
  else if (d[0] === '8') d = '62' + d;
  return /^[1-9]\d{7,14}$/.test(d) ? '+' + d : null;
}
const phoneEmail = (p) => p.replace('+', '') + '@phone.chathub.app';
const subj = (p, mode) => `tel:${p}|${mode}`;
const LABEL = { register: 'pendaftaran akun', reset: 'atur ulang password' };
const MODES = ['register', 'reset'];

async function userByPhone(db, phone) {
  const { data } = await db.from('user_phones').select('user_id').eq('phone', phone).maybeSingle();
  if (!data) return null;
  const { data: u } = await db.auth.admin.getUserById(data.user_id);
  return u && u.user ? u.user : null;
}
const noTable = (e) => e && /user_phones|schema cache|does not exist|relation/i.test(e.message || '');

async function send(req, res, b) {
  const phone = normPhone(b.phone);
  const mode = String(b.mode || '');
  const username = String(b.username || '').trim().toLowerCase();
  if (!phone) return res.status(400).json({ error: 'Nomor HP tidak valid' });
  if (!MODES.includes(mode)) return res.status(400).json({ error: 'Mode tidak valid' });
  if (username && !isUser(username)) return res.status(400).json({ error: 'Username 3–20: huruf kecil, angka, _' });

  const db = admin();
  const ip = String(req.headers['x-forwarded-for'] || 'x').split(',')[0].trim();
  // batas per nomor DAN per IP (melindungi dari penyalahgunaan kirim SMS/WA berbayar)
  if (!(await hit(db, 'tel:' + phone, 'sends', 3)) || !(await hit(db, 'telip:' + ip, 'sends', 10))) {
    return res.status(429).json({ error: 'Terlalu sering minta kode, coba lagi 10 menit lagi' });
  }

  const { data: ex, error: ee } = await db.from('user_phones').select('user_id').eq('phone', phone).maybeSingle();
  if (ee) {
    console.error('Cek nomor gagal:', ee.message);
    return res.status(500).json({ error: noTable(ee) ? 'Login nomor HP belum aktif di server (jalankan telepon.sql)' : 'Server error' });
  }
  if (mode === 'register') {
    if (!username) return res.status(400).json({ error: 'Username wajib diisi' });
    if (ex) return res.status(409).json({ error: 'Nomor HP sudah terdaftar. Silakan masuk.' });
    const { data: p } = await db.from('profiles').select('id').eq('username', username).maybeSingle();
    if (p) return res.status(409).json({ error: 'Username sudah dipakai' });
  } else if (!ex) {
    return res.status(404).json({ error: 'Nomor HP belum terdaftar' });
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const exp = Date.now() + TTL_MS;
  const sig = sign(subj(phone, mode), exp, code);
  const er = await sendOtpMessage(phone, `Kode verifikasi ChatHub untuk ${LABEL[mode]}: ${code}\nBerlaku 10 menit. Jangan bagikan ke siapa pun.`);
  if (er) return res.status(500).json({ error: er });
  res.status(200).json({ ok: true, exp, now: Date.now(), sig });
}

async function verify(req, res, b) {
  const fail = (c, e) => res.status(c).json({ ok: false, error: e });
  const phone = normPhone(b.phone);
  const mode = String(b.mode || '');
  const code = String(b.code || '').trim();
  const username = String(b.username || '').trim().toLowerCase();
  const password = String(b.password || '');
  const cands = (Array.isArray(b.sigs) ? b.sigs : [{ exp: b.exp, sig: b.sig }])
    .map((c) => ({ exp: Number(c && c.exp), sig: String((c && c.sig) || '') }))
    .filter((c) => c.exp && c.sig).slice(-5);

  if (!phone || !MODES.includes(mode) || !/^\d{6}$/.test(code) || !cands.length) return fail(400, 'Data tidak lengkap, tekan "Kirim ulang kode"');
  if (mode === 'register' && !isUser(username)) return fail(400, 'Username 3–20: huruf kecil, angka, _');
  const check = mode === 'reset' && b.check === true;
  if (!check && (password.length < 6 || password.length > 72)) return fail(400, 'Password 6–72 karakter');

  const PW = require('./_pw');
  if (!check && !PW.valid({ salt: b.salt, password })) return fail(426, PW.OLD);

  const db = admin();
  if (!(await hit(db, 'tel:' + phone, 'fails', 5))) return fail(429, 'Terlalu banyak percobaan, coba lagi nanti');
  const live = cands.filter((c) => Date.now() <= c.exp);
  if (!live.length) return fail(400, 'Kode kedaluwarsa, minta kode baru');
  if (!live.some((c) => safeEqual(sign(subj(phone, mode), c.exp, code), c.sig))) return fail(400, 'Kode salah. Pastikan memakai kode dari pesan terbaru');

  if (check) {
    await db.from('otp_log').update({ fails: 0 }).eq('email', 'tel:' + phone);
    return res.status(200).json({ ok: true });
  }

  let user = null;
  if (mode === 'register') {
    const email = phoneEmail(phone);
    const { data: created, error } = await db.auth.admin.createUser({
      email, password, email_confirm: true, user_metadata: { username, phone, ...PW.meta(b.salt) },
    });
    if (error) {
      console.error('createUser (HP) gagal:', error.message);
      if (/already|registered|exists/i.test(error.message)) return fail(409, 'Nomor HP sudah terdaftar. Silakan masuk.');
      if (/database error/i.test(error.message)) return fail(409, 'Gagal membuat akun (username mungkin sudah dipakai)');
      return fail(500, 'Gagal membuat akun: ' + error.message);
    }
    user = created.user;
    const { error: pe } = await db.from('user_phones').insert({ user_id: user.id, phone });
    if (pe) {
      await db.auth.admin.deleteUser(user.id).catch(() => {});
      if (/duplicate|unique/i.test(pe.message)) return fail(409, 'Nomor HP sudah terdaftar. Silakan masuk.');
      console.error('Simpan nomor gagal:', pe.message);
      return fail(500, noTable(pe) ? 'Login nomor HP belum aktif di server (jalankan telepon.sql)' : 'Gagal menyimpan nomor HP');
    }
  } else {
    user = await userByPhone(db, phone);
    if (!user) return fail(404, 'Nomor HP belum terdaftar');
    const { error } = await db.auth.admin.updateUserById(user.id, { password, email_confirm: true, user_metadata: PW.meta(b.salt) });
    if (error) { console.error('updateUser (HP) gagal:', error.message); return fail(500, 'Gagal mengubah password: ' + error.message); }
  }

  const { data: s, error: se } = await admin().auth.signInWithPassword({ email: user.email, password });
  if (se || !s || !s.session) return fail(500, 'Berhasil, tapi gagal masuk otomatis. Silakan masuk manual.');
  await db.from('otp_log').delete().eq('email', 'tel:' + phone);
  const name = await ensureProfile(db, s.user || user);
  res.status(200).json({ ok: true, email: user.email, username: name, access_token: s.session.access_token, refresh_token: s.session.refresh_token });
}

// Untuk login.js: id yang tampak seperti nomor HP -> email akun (atau null bila tidak ada)
async function emailForLogin(db, id) {
  if (!/^\+?[\d\s\-().]{8,22}$/.test(id)) return null;
  const phone = normPhone(id);
  if (!phone) return null;
  const u = await userByPhone(db, phone);
  return u && u.email ? u.email : null;
}

module.exports = { normPhone, send, verify, emailForLogin };
