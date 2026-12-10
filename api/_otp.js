const crypto = require('crypto');

const TTL_MS = 10 * 60 * 1000; // kode berlaku 10 menit

function sign(email, exp, code) {
  return crypto
    .createHmac('sha256', process.env.OTP_SECRET)
    .update(`${email}|${exp}|${code}`)
    .digest('hex');
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || '');

module.exports = { TTL_MS, sign, safeEqual, isEmail };
