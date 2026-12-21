const test = require('node:test');
const assert = require('node:assert');
process.env.PUSH_SECRET = 'rahasia-tes';

let members, keys, saved;
const otp = require('../api/_otp');
const query = (data) => { const q = { select: () => q, eq: () => q, then: (ok) => ok({ data, error: null }) }; return q; };
otp.admin = () => ({ from: (t) => t === 'group_messages'
  ? { insert: async (row) => { saved = row; return {}; } }
  : query(t === 'group_members' ? members.map((user_id) => ({ user_id })) : keys.map((recipient) => ({ recipient }))) });
const api = require('../api/reply');
const { sign } = require('../api/_rt');

async function send(extra) {
  const r = { setHeader() {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
  await api({ method: 'POST', headers: { 'x-forwarded-for': '9.9.9.9' }, body: { rt: sign('u1', 'g1'), act: 'greply', cid: 'a'.repeat(20), ...extra } }, r);
  return r.code;
}
const e2 = { v: 1, k: 'b'.repeat(16), iv: 'iv', ct: 'ct' };

test('balasan grup terenkripsi diterima', async () => {
  members = ['u1', 'u2']; keys = ['u1', 'u2'];
  assert.strictEqual(await send({ e2 }), 200);
  assert.strictEqual(saved.meta.e2g.k, e2.k);
});
test('teks polos ditolak', async () => assert.strictEqual(await send({ text: 'halo' }), 400));
test('anggota berubah: ditolak', async () => {
  members = ['u1']; keys = ['u1', 'u2'];
  assert.strictEqual(await send({ e2 }), 409);
});
