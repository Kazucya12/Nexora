// Pembatas laju sederhana untuk api/jiosaavn.js + klien Redis (Upstash) opsional.
// Tanpa env UPSTASH_REDIS_REST_URL/TOKEN: batas dihitung di memori instance (cukup untuk mencegah spam ringan).
const mem = new Map();

async function redis(cmd) {
  const url = process.env.UPSTASH_REDIS_REST_URL, tok = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !tok) return null;
  try {
    const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
    const j = await r.json();
    return j && j.result !== undefined ? j.result : null;
  } catch (e) { return null; }
}

// rl(req, res, nama, maksimal, detik) -> true kalau boleh lanjut; kalau tidak, sudah membalas 429.
async function rl(req, res, name, max, sec) {
  const ip = String((req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket?.remoteAddress || 'x').trim();
  const key = name + ':' + ip, now = Date.now();
  if (mem.size > 5000) for (const [k, v] of mem) if (v.exp < now) mem.delete(k);
  let e = mem.get(key);
  if (!e || e.exp < now) { e = { n: 0, exp: now + sec * 1000 }; mem.set(key, e); }
  e.n++;
  if (e.n > max) { res.setHeader('Retry-After', String(sec)); res.status(429).json({ ok: false, error: 'terlalu sering, coba lagi sebentar' }); return false; }
  return true;
}
module.exports = rl;
module.exports.redis = redis;
