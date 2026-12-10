// Kode masuk via Vercel (Gmail). Sesi tetap dari Supabase.
// Semua kode yang dikirim dalam 10 menit terakhir tetap valid (kode lama di Gmail tidak ikut hangus
// kalau kamu menekan "Kirim kode" lagi), dan tanda tangannya disimpan agar tahan reload/pindah app.
window.NXOTP = {
  key(email) { return 'nxotp:' + String(email || '').trim().toLowerCase(); },
  load(email) {
    try {
      const a = JSON.parse(localStorage.getItem(NXOTP.key(email)) || '[]');
      return (Array.isArray(a) ? a : []).filter(x => x && x.exp > Date.now() && x.sig);
    } catch (e) { return []; }
  },
  save(email, list) {
    try { localStorage.setItem(NXOTP.key(email), JSON.stringify(list.slice(-5))); } catch (e) {}
  },
  has(email) { return NXOTP.load(email).length > 0; },
  async send(email, username) {
    const r = await fetch('/api/send-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, username })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Gagal');
    const list = NXOTP.load(email);
    list.push({ exp: d.exp, sig: d.sig, username: username || '' });
    NXOTP.save(email, list);
  },
  async verify(cl, email, code) {
    const list = NXOTP.load(email);
    if (!list.length) return { error: { message: 'Kode kedaluwarsa. Tekan "Kirim kode" lagi.' } };
    const username = list[list.length - 1].username || '';
    let d = {};
    try {
      const r = await fetch('/api/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, username, sigs: list.map(x => ({ exp: x.exp, sig: x.sig })) })
      });
      d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) return { error: { message: d.error || 'Kode salah' } };
    } catch (e) {
      return { error: { message: 'Tidak bisa menghubungi server' } };
    }
    const res = await cl.auth.verifyOtp({ token_hash: d.token_hash, type: d.type });
    if (res.error) return { error: { message: 'Sesi gagal dibuat: ' + res.error.message } };
    try { localStorage.removeItem(NXOTP.key(email)); } catch (e) {}
    return res;
  }
};
