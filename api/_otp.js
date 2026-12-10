const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');

const TTL_MS = 10 * 60 * 1000; // kode & jendela batas percobaan: 10 menit

const sign = (email, exp, code) =>
  crypto.createHmac('sha256', process.env.OTP_SECRET).update(`${email}|${exp}|${code}`).digest('hex');

const safeEqual = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || '');
const isUser = (s) => /^[a-z0-9_]{3,20}$/.test(s || '');

// Client admin (service_role). Hanya dipakai di server, JANGAN taruh di frontend.
const admin = () =>
  createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

// Batasi percobaan per email (tabel otp_log). field: 'sends' | 'fails'
async function hit(db, email, field, max) {
  const now = Date.now();
  const { data: row } = await db.from('otp_log').select('*').eq('email', email).maybeSingle();
  const r =
    row && now - new Date(row.window_start).getTime() < TTL_MS
      ? row
      : { email, fails: 0, sends: 0, window_start: new Date(now).toISOString() };
  if (r[field] >= max) return false;
  r[field] += 1;
  await db.from('otp_log').upsert(r);
  return true;
}

// Pastikan tiap akun punya baris di tabel profiles (dibaca lewat service_role, jadi tidak kena RLS).
// Mengembalikan username. Bila tabel belum ada, tetap mengembalikan nama dari metadata/email.
async function ensureProfile(db, user) {
  const meta = (user && user.user_metadata && user.user_metadata.username) || '';
  const { data: p } = await db.from('profiles').select('username').eq('id', user.id).maybeSingle();
  if (p && p.username) return p.username;
  let name = String(meta || String(user.email || 'user').split('@')[0])
    .toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 20);
  if (name.length < 3) name = (name + '_user').slice(0, 20);
  for (let i = 0; i < 5; i++) {
    const cand = i ? name.slice(0, 15) + Math.floor(1000 + Math.random() * 9000) : name;
    const { error } = await db.from('profiles').upsert({ id: user.id, username: cand });
    if (!error) return cand;
    if (!/duplicate|unique/i.test(error.message || '')) {
      console.error('ensureProfile gagal:', error.message);
      break;
    }
  }
  return name;
}

module.exports = { TTL_MS, sign, safeEqual, isEmail, isUser, admin, hit, ensureProfile };
