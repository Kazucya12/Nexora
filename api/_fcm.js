// Token akses FCM (service account). Dipakai api/push-test.js. (awalan _ = helper, bukan endpoint)
const crypto = require('crypto');
let cache = { t: '', exp: 0 };
const b64u = (x) => Buffer.from(x).toString('base64url');

async function accessToken(sa) {
  if (cache.t && Date.now() < cache.exp - 60000) return cache.t;
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64u(JSON.stringify({
    iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
  }));
  const sig = crypto.createSign('RSA-SHA256').update(head + '.' + claim).sign(sa.private_key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: head + '.' + claim + '.' + sig }),
  });
  const d = await r.json();
  if (!d.access_token) throw new Error('oauth gagal: ' + (d.error_description || d.error || r.status));
  cache = { t: d.access_token, exp: Date.now() + (d.expires_in || 3600) * 1000 };
  return cache.t;
}
module.exports = { accessToken };
