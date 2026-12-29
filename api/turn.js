// Kredensial TURN sementara untuk panggilan (Cloudflare Realtime TURN).
// Body JSON: { token } = access token sesi Supabase. Balasan: { ok, iceServers, ttl }.
// Env Vercel: CF_TURN_KEY_ID, CF_TURN_KEY_TOKEN (dari Cloudflare dashboard > Realtime > TURN). Kunci tidak pernah dikirim ke klien.
const { admin } = require('./_otp');

const TTL = 86400; // 24 jam; klien memperbarui tiap beberapa jam

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (req.body && req.body.live) return require('./_live')(req, res);
  if (!(await require('./_rl')(req, res, 'turn', 20, 60))) return;
  const keyId = process.env.CF_TURN_KEY_ID, keyTok = process.env.CF_TURN_KEY_TOKEN;
  if (!keyId || !keyTok) return res.status(503).json({ ok: false, error: 'TURN belum dipasang di server' });
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const token = String(b.token || '');
  if (token.length < 20 || token.length > 4000) return res.status(401).json({ ok: false, error: 'token' });
  try {
    const { data, error } = await admin().auth.getUser(token);
    if (error || !data || !data.user) return res.status(401).json({ ok: false, error: 'token' });
    const r = await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/' + encodeURIComponent(keyId) + '/credentials/generate-ice-servers', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + keyTok, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ttl: TTL }),
    });
    if (!r.ok) return res.status(502).json({ ok: false, error: 'cloudflare ' + r.status });
    const j = await r.json();
    let list = j && j.iceServers;
    if (list && !Array.isArray(list)) list = [list];
    if (!list || !list.length) return res.status(502).json({ ok: false, error: 'respons kosong' });
    // port 53 diblokir browser dan bikin timeout: dibuang
    const iceServers = list.map((s) => ({ ...s, urls: [].concat(s.urls || []).filter((u) => !/:53(\?|$)/.test(u)) })).filter((s) => s.urls.length);
    return res.status(200).json({ ok: true, iceServers, ttl: TTL });
  } catch (e) {
    return res.status(500).json({ ok: false, error: 'gagal' });
  }
};
