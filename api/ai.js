// ChatHub AI — Gemini. Butuh env GEMINI_API_KEY (GEMINI_MODEL opsional, default gemini-3.5-flash-lite)
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!(await require('./_rl')(req, res, 'ai', 15, 60))) return;
  const q = String((req.body && req.body.q) || '').slice(0, 1500), key = process.env.GEMINI_API_KEY;
  if (!q) return res.status(400).json({ ok: false, error: 'Pertanyaan kosong' });
  if (!key) return res.status(400).json({ ok: false, error: 'GEMINI_API_KEY kosong di server (cek Environment Variables + Redeploy)' });
  try {
    // Model lama (2.5-flash) sudah ditutup untuk pengguna baru: coba beberapa model berurutan, lewati yang 404.
    const models = [process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash-lite'].filter((m, i, a) => m && a.indexOf(m) === i);
    let r, d;
    for (const model of models) {
      r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
        method: 'POST',
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: 'Kamu ChatHub AI. Jawab ringkas dalam bahasa Indonesia.' }] },
          contents: [{ role: 'user', parts: [{ text: q }] }],
          generationConfig: { maxOutputTokens: 2048, temperature: 0.7 },
        }),
      });
      d = await r.json().catch(() => ({}));
      if (r.status !== 404) break;
    }
    const parts = d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts;
    const a = parts && parts.map(p => p.text || '').join('').trim();
    if (a) return res.status(200).json({ ok: true, a });
    if (r.status === 429) return res.status(429).json({ ok: false, error: 'Batas pemakaian AI tercapai, coba lagi nanti' });
    if (r.status === 400 || r.status === 403) return res.status(502).json({ ok: false, error: 'Key Gemini ditolak: ' + String((d.error && d.error.message) || r.status).slice(0, 120) });
    const why = (d.error && d.error.message) || (d.promptFeedback && d.promptFeedback.blockReason) || (d.candidates && d.candidates[0] && d.candidates[0].finishReason) || 'tanpa jawaban';
    return res.status(502).json({ ok: false, error: 'AI gagal (' + r.status + '): ' + String(why).slice(0, 140) });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'AI gagal tersambung: ' + String((e && e.message) || e).slice(0, 100) });
  }
};
