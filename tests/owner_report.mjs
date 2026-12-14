import assert from 'node:assert/strict';
import { generateKeyPairSync, webcrypto } from 'node:crypto';
import { ownerReport } from '../cloudflare/owner_report.mjs';
import publisher from '../scripts/publish_owner_report.cjs';
if (!globalThis.crypto) globalThis.crypto = webcrypto;
const shop = 'levitated-cannabis';
const a = 'a'.repeat(40), b = 'b'.repeat(40);
const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const kv = new Map([
  ['report-verifier:v1:' + shop, publicKey.export({ format: 'jwk' })],
  ['owner-session:' + a, { shop }], ['owner-session:' + b, { shop: 'other' }],
  ['index:crm', { [shop]: { claimed: true, status: 'replied' } }],
]);
const env = { TCC_OVERRIDES: { get: async k => kv.get(k), put: async (k, v) => kv.set(k, JSON.parse(v)) } };
const url = 'https://dashboard.twincitycannabis.com/owner/report?shop=' + shop;
async function check(code, init = {}, endpoint = url) {
  const response = await ownerReport(new Request(endpoint, init), env, {});
  assert.equal(response.status, code);
  assert.match(response.headers.get('cache-control'), /no-store/);
  const body = await response.json();
  if (code !== 200) assert.deepEqual(body, { ok: false });
  return body;
}
function post(data, key = privateKey) {
  const body = JSON.stringify(data);
  return { method: 'POST', body, headers: { 'Content-Length': String(Buffer.byteLength(body)), 'X-Report-Signature': publisher.sign(body, key) } };
}
const user = token => ({ headers: { Authorization: 'Bearer ' + token } });
const data = { shop: { id: shop }, source: { generatedAt: new Date().toISOString(), observedAt: new Date(Date.now() - 50000).toISOString() },
  counts: { listed: 1, verified: 1 }, items: [{name:'Sample · 1 g'}], benchmarks: [] };
await check(401);
await check(401, user(b));
await check(404, {}, url + '&k=' + a);
await check(404, user(a), url.replace(shop, 'other'));
await check(503, user(a));
await check(401, { method:'POST' });
await check(401, post(data, generateKeyPairSync('ec', {namedCurve:'prime256v1'}).privateKey));
await check(401, {...post(data), body: JSON.stringify(data).replace('Sample', 'Tamper')});
await check(422, post({ ...data, shop: { id: 'other' } }));
await check(422, post({ ...data, items: [] }));
await check(422, post({ ...data, source: { ...data.source, generatedAt: new Date(Date.now()-600000).toISOString() } }));
await check(200, post(data));
await check(409, post(data));
await check(409, post({ ...data, source: { generatedAt: new Date(Date.now()+1000).toISOString(), observedAt: new Date(Date.now()-65000).toISOString() } }));
await check(401, user(b));
assert.deepEqual(await check(200, user(a)), data);
kv.get('index:crm')[shop].status = 'outbound';
await check(403, user(a));
kv.get('index:crm')[shop].status = 'signed';
kv.get('index:crm')[shop].claimed = false;
await check(403, user(a));
console.log('Signed ingestion, date checks, replay, claim and shop isolation passed.');
