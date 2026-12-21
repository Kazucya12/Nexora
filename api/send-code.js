const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { TTL_MS, sign, isEmail, isUser, admin, hit } = require('./_otp');

const MODES = ['register', 'reset', 'legacy'];
const LABEL = { register: 'pendaftaran akun', reset: 'atur ulang password', legacy: 'masuk' };
// Saran username acak yang masih kosong (maks. 3)
async function suggest(db, base) {
  const b = (base.replace(/[^a-z0-9_]/g, '') || 'user').slice(0, 14);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const set = new Set();
  while (set.size < 9) {
    const n = Math.floor(10 + Math.random() * 990);
    const c = pick([`${b}${n}`, `${b}_${n}`, `${pick(['the', 'real', 'its'])}_${b}`.slice(0, 20), `${b}${pick(['xx', 'id', 'ku'])}${n % 100}`]);
    if (/^[a-z0-9_]{3,20}$/.test(c)) set.add(c.slice(0, 20));
  }
  const cands = [...set];
  const { data } = await db.from('profiles').select('username').in('username', cands);
  const taken = new Set((data || []).map((r) => r.username));
  return cands.filter((c) => !taken.has(c)).slice(0, 3);
}
const notFound = (e) => e && (e.status === 404 || /not found/i.test(e.message || ''));

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!(await require('./_rl')(req, res, 'send', 15, 600))) return; // batas per IP

  const b = req.body || {};
  if (b.phone) return require('./_phone').send(req, res, b); // jalur nomor HP
  const email = String(b.email || '').trim().toLowerCase();
  const username = String(b.username || '').trim().toLowerCase();
  const mode = String(b.mode || 'legacy');
  if (!MODES.includes(mode)) return res.status(400).json({ error: 'Mode tidak valid' });
  if (!isEmail(email) || email.endsWith('@phone.chathub.app')) return res.status(400).json({ error: 'Email tidak valid' }); // domain itu khusus akun nomor HP
  if (username && !isUser(username)) return res.status(400).json({ error: 'Username 3–20: huruf kecil, angka, _' });

  const db = admin();

  if (!(await hit(db, email, 'sends', 5))) {
    return res.status(429).json({ error: 'Terlalu sering minta kode, coba lagi 10 menit lagi' });
  }

  if (mode === 'legacy') {
    // Tanpa username = akun lama. Jika akun belum ada, minta username dulu.
    if (!username) {
      const { error } = await db.auth.admin.generateLink({ type: 'recovery', email });
      if (error) {
        if (notFound(error)) return res.status(404).json({ error: 'new_account' });
        console.error('Cek akun gagal:', error.message);
        return res.status(500).json({ error: 'Server error' });
      }
    }
  } else {
    const { error } = await db.auth.admin.generateLink({ type: 'recovery', email });
    if (error && !notFound(error)) {
      console.error('Cek akun gagal:', error.message);
      return res.status(500).json({ error: 'Server error' });
    }
    const exists = !error;
    if (mode === 'register') {
      if (!username) return res.status(400).json({ error: 'Username wajib diisi' });
      if (exists) return res.status(409).json({ error: 'Email sudah terdaftar. Silakan masuk.' });
      const { data: p } = await db.from('profiles').select('id').eq('username', username).maybeSingle();
      if (p) {
        return res.status(409).json({ error: 'Username sudah dipakai', suggestions: await suggest(db, username) });
      }
    } else if (!exists) {
      return res.status(404).json({ error: 'Email belum terdaftar' });
    }
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const exp = Date.now() + TTL_MS;
  const sig = sign(mode === 'legacy' ? email : `${email}|${mode}`, exp, code);

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
  });

  try {
    await transporter.sendMail({
      from: `"ChatHub" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: `Kode verifikasi ChatHub: ${code}`,
      text: `Kode verifikasi untuk ${LABEL[mode]}: ${code}\nBerlaku 10 menit. Jangan bagikan ke siapa pun.`,
      html: `<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px">
        <h2 style="margin:0 0 12px">ChatHub</h2>
        <p>Kode verifikasi untuk ${LABEL[mode]}:</p>
        <p style="font-size:32px;letter-spacing:8px;font-weight:700;margin:12px 0">${code}</p>
        <p style="color:#666;font-size:13px">Berlaku 10 menit. Jangan bagikan kode ini ke siapa pun.</p>
      </div>`,
    });
  } catch (e) {
    console.error('Gagal kirim email:', e.message);
    return res.status(500).json({ error: 'Gagal mengirim email' });
  }

  res.status(200).json({ ok: true, exp, now: Date.now(), sig }); // kode tidak dikirim balik
};
