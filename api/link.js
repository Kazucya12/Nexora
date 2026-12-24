// Perangkat tertaut: perangkat baru menampilkan QR, HP yang sudah login menyetujui.
const crypto = require('crypto');
const { admin, hit, ensureProfile, safeEqual } = require('./_otp');

const TTL = 2 * 60 * 1000;
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const fail = (res, code, error) => res.status(code).json({ ok: false, error });
const isId = (s) => /^[a-f0-9]{32}$/.test(s);

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return fail(res, 405, 'Method not allowed');
  const b = req.body || {}, action = String(b.action || ''), id = String(b.id || '');

  try {
    const db = admin();

    if (action === 'start') {
      const ip = String((req.headers['x-forwarded-for'] || '').split(',')[0] || 'x').trim();
      if (!(await hit(db, 'lnk:' + ip, 'sends', 20))) return fail(res, 429, 'Terlalu sering, coba lagi nanti');
      const newId = crypto.randomBytes(16).toString('hex'), secret = crypto.randomBytes(32).toString('hex');
      await db.from('link_requests').delete().lt('expires_at', new Date().toISOString());
      const { error } = await db.from('link_requests').insert({
        id: newId, secret_hash: sha(secret), name: String(b.name || 'Perangkat').slice(0, 60),
        expires_at: new Date(Date.now() + TTL).toISOString(),
      });
      if (error) throw new Error(error.message);
      return res.status(200).json({ ok: true, id: newId, secret, ttl: TTL });
    }

    if (!isId(id)) return fail(res, 400, 'Kode QR tidak valid');
    const { data: row } = await db.from('link_requests').select('*').eq('id', id).maybeSingle();
    if (!row || new Date(row.expires_at).getTime() < Date.now()) return fail(res, 410, 'Kode QR kedaluwarsa');

    if (action === 'info' || action === 'approve') {
      const { data: u } = await db.auth.getUser(String(b.token || ''));
      if (!u || !u.user) return fail(res, 401, 'Sesi habis, masuk ulang');
      if (row.user_id) return fail(res, 409, 'Kode QR sudah dipakai');
      if (action === 'approve') {
        const { data, error } = await db.from('link_requests').update({ user_id: u.user.id }).eq('id', id).is('user_id', null).select('id');
        if (error || !data || !data.length) return fail(res, 409, 'Kode QR sudah dipakai');
      }
      return res.status(200).json({ ok: true, name: row.name });
    }

    if (action === 'poll') {
      if (!safeEqual(sha(String(b.secret || '')), row.secret_hash)) return fail(res, 403, 'Tidak diizinkan');
      if (!row.user_id) return res.status(200).json({ ok: true, wait: true });
      // diklaim sekali saja
      const { data: claim } = await db.from('link_requests').delete().eq('id', id).select('user_id,name');
      if (!claim || !claim.length) return fail(res, 410, 'Kode QR sudah dipakai');
      const { data: u } = await db.auth.admin.getUserById(claim[0].user_id);
      const email = u && u.user && u.user.email;
      if (!email) throw new Error('pengguna tidak ditemukan');
      const gen = await db.auth.admin.generateLink({ type: 'magiclink', email });
      if (gen.error) throw new Error(gen.error.message);
      const ses = await admin().auth.verifyOtp({
        token_hash: gen.data.properties.hashed_token, type: gen.data.properties.verification_type,
      });
      if (ses.error || !ses.data.session) throw new Error((ses.error && ses.error.message) || 'sesi gagal');
      const { access_token, refresh_token } = ses.data.session;
      const sid = JSON.parse(Buffer.from(access_token.split('.')[1], 'base64url').toString()).session_id;
      if (sid) await db.from('device_names').upsert({ session_id: sid, user_id: claim[0].user_id, name: claim[0].name });
      const username = await ensureProfile(db, ses.data.user);
      return res.status(200).json({ ok: true, email, username, access_token, refresh_token });
    }
    return fail(res, 400, 'Aksi tidak dikenal');
  } catch (e) {
    console.error('link gagal:', e.message);
    return fail(res, 500, /link_requests|device_names|schema cache|relation/i.test(e.message) ? 'Database belum siap: jalankan perangkat-tertaut.sql' : 'Gagal menautkan, coba lagi');
  }
};
