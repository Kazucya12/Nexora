// ChatHub AI — butuh env GROQ_API_KEY (GROQ_MODEL opsional)
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!(await require('./_rl')(req, res, 'ai', 15, 60))) return;
  const q = String((req.body && req.body.q) || '').slice(0, 1500), key = process.env.GROQ_API_KEY;
  if (!q || !key) return res.status(400).json({ ok: false, error: 'AI belum diatur di server' });
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile', max_tokens: 600,
      messages: [{ role: 'system', content: 'Kamu ChatHub AI. Jawab ringkas dalam bahasa Indonesia.' }, { role: 'user', content: q }] }),
  });
  const d = await r.json().catch(() => ({})), a = d.choices && d.choices[0].message.content;
  return a ? res.status(200).json({ ok: true, a }) : res.status(502).json({ ok: false, error: 'AI sedang tidak tersedia' });
};
