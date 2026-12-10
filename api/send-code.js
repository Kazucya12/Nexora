const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { TTL_MS, sign, isEmail, isUser, admin, hit } = require('./_otp');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const email = String((req.body && req.body.email) || '').trim().toLowerCase();
  const username = String((req.body && req.body.username) || '').trim().toLowerCase();
  if (!isEmail(email)) return res.status(400).json({ error: 'Email tidak valid' });
  if (username && !isUser(username)) return res.status(400).json({ error: 'Username tidak valid' });

  const db = admin();

  if (!(await hit(db, email, 'sends', 5))) {
    return res.status(429).json({ error: 'Terlalu sering minta kode, coba lagi 10 menit lagi' });
  }

  // Tanpa username = login akun lama. Jika akun belum ada, minta username dulu.
  if (!username) {
    const { error } = await db.auth.admin.generateLink({ type: 'recovery', email });
    if (error) {
      if (/not found/i.test(error.message)) return res.status(404).json({ error: 'new_account' });
      console.error('Cek akun gagal:', error.message);
      return res.status(500).json({ error: 'Server error' });
    }
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const exp = Date.now() + TTL_MS;
  const sig = sign(email, exp, code);

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
  });

  try {
    await transporter.sendMail({
      from: `"NEXORA" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: `Kode verifikasi NEXORA: ${code}`,
      text: `Kode verifikasi kamu: ${code}\nBerlaku 10 menit. Jangan bagikan ke siapa pun.`,
      html: `<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px">
        <h2 style="margin:0 0 12px">NEXORA</h2>
        <p>Kode verifikasi kamu:</p>
        <p style="font-size:32px;letter-spacing:8px;font-weight:700;margin:12px 0">${code}</p>
        <p style="color:#666;font-size:13px">Berlaku 10 menit. Jangan bagikan kode ini ke siapa pun.</p>
      </div>`,
    });
  } catch (e) {
    console.error('Gagal kirim email:', e.message);
    return res.status(500).json({ error: 'Gagal mengirim email' });
  }

  res.status(200).json({ ok: true, exp, sig }); // kode tidak dikirim balik
};
