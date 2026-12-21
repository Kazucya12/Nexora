const test = require('node:test');
const assert = require('node:assert');
const rl = require('../api/_rl');

const res = () => ({ code: 0, headers: {}, setHeader(k, v) { this.headers[k] = v; },
  status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }, end() { return this; } });
const req = (ip, method = 'POST') => ({ method, headers: { 'x-forwarded-for': ip }, body: {} });

test('rl menolak setelah batas, per IP', async () => {
  for (let i = 0; i < 3; i++) assert.ok(await rl(req('1.1.1.1'), res(), 't', 3, 60));
  const r = res();
  assert.strictEqual(await rl(req('1.1.1.1'), r, 't', 3, 60), false);
  assert.strictEqual(r.code, 429);
  assert.ok(await rl(req('2.2.2.2'), res(), 't', 3, 60));
});

for (const name of ['send-code', 'verify-code', 'login', 'delete-account']) {
  test(name + ': OPTIONS 204, GET 405', async () => {
    const api = require('../api/' + name);
    for (const [method, code] of [['OPTIONS', 204], ['GET', 405]]) {
      const r = res();
      await api(req('3.3.3.3', method), r);
      assert.strictEqual(r.code, code);
    }
  });
}
