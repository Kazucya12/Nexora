// Sandi versi 2: klien mengirim turunan PBKDF2, bukan sandi asli. Salt disimpan di user_metadata.
const SALT = /^[A-Za-z0-9_-]{22}$/, KEY = /^Nx1\.[A-Za-z0-9_-]{43}$/;
const valid = (s) => !!s && SALT.test(String(s.salt)) && KEY.test(String(s.password));
const meta = (salt) => ({ nxpv: 2, nxps: salt });
const saltOf = (u) => (u && u.user_metadata && u.user_metadata.nxpv === 2 && u.user_metadata.nxps) || null;
const OLD = 'Perbarui ChatHub ke versi terbaru untuk melanjutkan.';
module.exports = { valid, meta, saltOf, OLD };
