// Transkripsi pesan suara (Groq Whisper) — butuh env GROQ_API_KEY (GROQ_STT_MODEL opsional)
// Body JSON: { audio: "data:audio/...;base64,..." }  ->  { ok:true, t:"teks" }
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!(await require('./_rl')(req, res, 'stt', 10, 60))) return;
  const key = process.env.GROQ_API_KEY;
  const src = String((req.body && req.body.audio) || '');
  const m = /^data:(audio\/[a-z0-9.+-]+|video\/webm|application\/ogg)(?:;[^,]*)?;base64,([A-Za-z0-9+/=]+)$/i.exec(src);
  if (!key) return res.status(400).json({ ok: false, error: 'Transkrip belum diatur di server' });
  if (!m) return res.status(400).json({ ok: false, error: 'Format audio tidak dikenali' });
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 3 * 1024 * 1024) return res.status(413).json({ ok: false, error: 'Pesan suara terlalu panjang untuk diubah ke teks' });
  const mime = m[1].toLowerCase();
  const ext = /ogg/.test(mime) ? 'ogg' : /mp4|m4a|aac/.test(mime) ? 'm4a' : /mpeg|mp3/.test(mime) ? 'mp3' : /wav/.test(mime) ? 'wav' : 'webm';
  try {
    const f = new FormData();
    f.append('file', new Blob([buf], { type: mime }), 'vn.' + ext);
    f.append('model', process.env.GROQ_STT_MODEL || 'whisper-large-v3-turbo');
    f.append('response_format', 'json');
    f.append('temperature', '0');
    const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: f,
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || typeof d.text !== 'string') return res.status(502).json({ ok: false, error: 'Transkrip sedang tidak tersedia' });
    return res.status(200).json({ ok: true, t: d.text.trim().slice(0, 4000) });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'Transkrip sedang tidak tersedia' });
  }
};
