// Balas / tandai dibaca / tandai terkirim langsung dari notifikasi Android (aplikasi tertutup).
// Body JSON: { rt, act: 'reply' | 'read' | 'delivered' | 'decline' | 'greply', text, cid }. rt = token dari api/push.js (berlaku 24 jam).
const crypto = require('crypto');
const { admin } = require('./_otp');
const { verify } = require('./_rt');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!(await require('./_rl')(req, res, 'rpl', 30, 60))) return;
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const t = verify(String(b.rt || ''));
  if (!t) return res.status(401).json({ ok: false, error: 'token' });
  const db = admin();
  try {
    if (b.act === 'read') {
      await db.from('messages').update({ read_at: new Date().toISOString() }).eq('recipient', t.u).eq('sender', t.t).is('read_at', null);
      return res.status(200).json({ ok: true });
    }
    if (b.act === 'decline') {
      const cid = String(b.cid || '');
      if (!/^[\w-]{1,60}$/.test(cid) || cid.charAt(0) === 'g') return res.status(400).json({ ok: false });
      const { error } = await db.from('signals').insert({ call_id: cid, sender: t.u, recipient: t.t, kind: 'reject', payload: {} });
      return res.status(error ? 500 : 200).json({ ok: !error });
    }
    if (b.act === 'greply') {
      const text = String(b.text || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, 1000);
      if (!text) return res.status(400).json({ ok: false, error: 'kosong' });
      const mem = await db.from('group_members').select('user_id').eq('group_id', t.t).eq('user_id', t.u).limit(1);
      if (!mem.data || !mem.data.length) return res.status(403).json({ ok: false, error: 'bukan anggota' });
      const cid = crypto.randomBytes(10).toString('hex');
      const { error } = await db.from('group_messages').insert({ group_id: t.t, sender: t.u, kind: 'text', body: text, client_id: cid });
      return res.status(error ? 500 : 200).json({ ok: !error });
    }
    if (b.act === 'delivered') {
      await db.from('messages').update({ delivered_at: new Date().toISOString() }).eq('recipient', t.u).eq('sender', t.t).is('delivered_at', null);
      return res.status(200).json({ ok: true });
    }
    if (b.act !== 'reply') return res.status(400).json({ ok: false });
    const e2 = b.e2, str = (v, n) => typeof v === 'string' && v.length > 0 && v.length <= n;
    const enc = e2 && e2.v === 1 && str(e2.iv, 24) && str(e2.ct, 12000) && e2.sp && e2.rp && /^[0-9a-f]{20}$/.test(String(b.cid));
    const text = enc ? '🔒 Pesan terenkripsi' : String(b.text || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, 1000);
    if (!text) return res.status(400).json({ ok: false, error: 'kosong' });
    // hormati blokir (service role melewati RLS, jadi dicek manual)
    const bl = await db.from('blocks').select('blocker').or(`and(blocker.eq.${t.t},blocked.eq.${t.u}),and(blocker.eq.${t.u},blocked.eq.${t.t})`).limit(1);
    if (bl && bl.data && bl.data.length) return res.status(403).json({ ok: false, error: 'diblokir' });
    const cid = enc ? String(b.cid) : crypto.randomBytes(10).toString('hex');
    const { error } = await db.from('messages').insert({ sender: t.u, recipient: t.t, kind: 'text', body: text, client_id: cid, ...(enc ? { meta: { e2 } } : {}) });
    if (error) return res.status(500).json({ ok: false, error: 'gagal' });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, error: 'gagal' });
  }
};
