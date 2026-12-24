// Klien kode email + login. Kode yang dikirim dalam 10 menit terakhir tetap valid
// (tanda tangannya disimpan di localStorage, tahan reload / pindah ke Gmail).
window.NXOTP = {
  endAt: 0,      // kapan kode terakhir kedaluwarsa (jam perangkat)
  resendAt: 0,   // kapan boleh kirim ulang
  key(email, mode) {
    return 'nxotp:' + (mode && mode !== 'legacy' ? mode + ':' : '') + String(email || '').trim().toLowerCase();
  },
  load(email, mode) {
    try {
      const a = JSON.parse(localStorage.getItem(NXOTP.key(email, mode)) || '[]');
      return (Array.isArray(a) ? a : []).filter(x => x && x.exp > Date.now() && x.sig);
    } catch (e) { return []; }
  },
  save(email, mode, list) {
    try { localStorage.setItem(NXOTP.key(email, mode), JSON.stringify(list.slice(-5))); } catch (e) {}
  },
  async post(path, body) {
    try {
      const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({}));
      return { ok: r.ok && d.ok !== false, d };
    } catch (e) {
      return { ok: false, d: { error: 'Tidak bisa menghubungi server' } };
    }
  },
  // mode: 'register' | 'reset' | 'legacy'. Melempar Error bila gagal.
  // `email` boleh berisi nomor HP (tanpa "@") -> kode dikirim lewat WhatsApp/SMS
  isPhone(s) { s = String(s || '').trim(); return !s.includes('@') && /^\+?[\d\s\-().]{8,22}$/.test(s) && s.replace(/\D/g, '').length >= 8; },
  async request(email, mode, username) {
    const dest = NXOTP.isPhone(email) ? { phone: email } : { email };
    const { ok, d } = await NXOTP.post('/api/send-code', { ...dest, mode, username: username || '' });
    if (!ok) {
      const err = new Error(d.error || 'Gagal mengirim kode');
      err.suggestions = d.suggestions || [];
      throw err;
    }
    const list = NXOTP.load(email, mode);
    list.push({ exp: d.exp, sig: d.sig, username: username || '' });
    NXOTP.save(email, mode, list);
    const now = Date.now();
    NXOTP.endAt = now + (d.exp - (d.now || now));
    NXOTP.resendAt = now + 60000;
  },
  // Daftar / atur ulang password -> { email, access_token, refresh_token } atau { error }
  async finish(email, code, p) {
    const list = NXOTP.load(email, p.mode);
    if (!list.length) return { error: 'Kode kedaluwarsa. Kirim ulang kode.' };
    const dest = NXOTP.isPhone(email) ? { phone: email } : { email };
    const { ok, d } = await NXOTP.post('/api/verify-code', {
      ...dest, code, mode: p.mode, username: p.username || '', password: p.password || '', check: !!p.check,
      sigs: list.map(x => ({ exp: x.exp, sig: x.sig }))
    });
    if (!ok) return { error: d.error || 'Kode salah' };
    try { if (!p.check) localStorage.removeItem(NXOTP.key(email, p.mode)); } catch (e) {}
    return d;
  },
  // Cek username tersedia atau belum -> { available, suggestions } atau { error }
  async checkUser(username) {
    const { ok, d } = await NXOTP.post('/api/check-username', { username });
    return ok ? d : { error: d.error || 'Gagal mengecek' };
  },
  // Masuk dengan username/email + password
  async login(id, password) {
    const { ok, d } = await NXOTP.post('/api/login', { id, password });
    return ok ? d : { error: d.error || 'Gagal masuk' };
  },

  // ---- jalur lama (tanpa password), dipakai halaman "Akun online" ----
  send(email, username) { return NXOTP.request(email, 'legacy', username); },
  async verify(cl, email, code) {
    const list = NXOTP.load(email, 'legacy');
    if (!list.length) return { error: { message: 'Kode kedaluwarsa. Tekan "Kirim kode" lagi.' } };
    const username = list[list.length - 1].username || '';
    const { ok, d } = await NXOTP.post('/api/verify-code', {
      email, code, mode: 'legacy', username, sigs: list.map(x => ({ exp: x.exp, sig: x.sig }))
    });
    if (!ok) return { error: { message: d.error || 'Kode salah' } };
    const res = await cl.auth.verifyOtp({ token_hash: d.token_hash, type: d.type });
    if (res.error) return { error: { message: 'Sesi gagal dibuat: ' + res.error.message } };
    try { localStorage.removeItem(NXOTP.key(email, 'legacy')); } catch (e) {}
    return res;
  }
};
