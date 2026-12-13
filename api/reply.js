// Balas / tandai dibaca / tandai terkirim langsung dari notifikasi Android (aplikasi tertutup).
// Body JSON: { rt, act: 'reply' | 'read' | 'delivered', text }. rt = token dari api/push.js (berlaku 24 jam).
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
    if (b.act === 'delivered') {
      await db.from('messages').update({ delivered_at: new Date().toISOString() }).eq('recipient', t.u).eq('sender', t.t).is('delivered_at', null);
      return res.status(200).json({ ok: true });
    }
    if (b.act !== 'reply') return res.status(400).json({ ok: false });
    const text = String(b.text || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, 1000);
    if (!text) return res.status(400).json({ ok: false, error: 'kosong' });
    // hormati blokir (service role melewati RLS, jadi dicek manual)
    const bl = await db.from('blocks').select('blocker').or(`and(blocker.eq.${t.t},blocked.eq.${t.u}),and(blocker.eq.${t.u},blocked.eq.${t.t})`).limit(1);
    if (bl && bl.data && bl.data.length) return res.status(403).json({ ok: false, error: 'diblokir' });
    const cid = crypto.randomBytes(10).toString('hex');
    const { error } = await db.from('messages').insert({ sender: t.u, recipient: t.t, kind: 'text', body: text, client_id: cid });
    if (error) return res.status(500).json({ ok: false, error: 'gagal' });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, error: 'gagal' });
  }
};
