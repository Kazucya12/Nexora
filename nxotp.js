// Kode masuk via Vercel (Gmail). Sesi tetap dari Supabase.
window.NXOTP = {
  s: null,
  async send(email, username) {
    const r = await fetch('/api/send-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, username })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Gagal');
    NXOTP.s = { exp: d.exp, sig: d.sig, username };
  },
  async verify(cl, email, code) {
    const s = NXOTP.s || {};
    const r = await fetch('/api/verify-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code, exp: s.exp, sig: s.sig, username: s.username })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) return { error: { message: d.error || 'Kode salah' } };
    return cl.auth.verifyOtp({ token_hash: d.token_hash, type: d.type });
  }
};
