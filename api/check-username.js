const { isUser, admin, hit } = require('./_otp');

const pick = (a) => a[Math.floor(Math.random() * a.length)];

// Saran username acak yang masih kosong (maks. 3)
async function suggest(db, base) {
  const b = (base.replace(/[^a-z0-9_]/g, '') || 'user').slice(0, 14);
  const set = new Set();
  while (set.size < 9) {
    const n = Math.floor(10 + Math.random() * 990);
    const c = pick([`${b}${n}`, `${b}_${n}`, `${pick(['the', 'real', 'its'])}_${b}`.slice(0, 20), `${b}${pick(['xx', 'id', 'ku'])}${n % 100}`]);
    if (isUser(c)) set.add(c);
  }
  const cands = [...set];
  const { data } = await db.from('profiles').select('username').in('username', cands);
  const taken = new Set((data || []).map((r) => r.username));
  return cands.filter((c) => !taken.has(c)).slice(0, 3);
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  const username = String((req.body && req.body.username) || '').trim().toLowerCase();
  if (!isUser(username)) return res.status(400).json({ ok: false, error: 'Username 3–20: huruf kecil, angka, _' });

  const db = admin();
  const ip = String(req.headers['x-forwarded-for'] || 'x').split(',')[0].trim();
  if (!(await hit(db, 'chk:' + ip, 'sends', 60))) {
    return res.status(429).json({ ok: false, error: 'Terlalu sering mengecek, tunggu sebentar' });
  }

  const { data } = await db.from('profiles').select('id').eq('username', username).maybeSingle();
  if (!data) return res.status(200).json({ ok: true, available: true });
  res.status(200).json({ ok: true, available: false, suggestions: await suggest(db, username) });
};
