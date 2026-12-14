'use strict';
// Run on the catalog host only, after the successful site push. No token in the checkout.
// For initial provisioning run --init-key as the job user and store only the stdout
// public JWK in TCC_OVERRIDES under report-verifier:v1:levitated-cannabis.
const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const keyFile = path.join(require('node:os').homedir(), '.config/tcc/levitated-report.pem');
const shop = 'levitated-cannabis';
const endpoint = 'https://dashboard.twincitycannabis.com/owner/report?shop=' + shop;

function provision() {
  fs.mkdirSync(path.dirname(keyFile), { recursive: true, mode: 0o700 });
  const { privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  fs.writeFileSync(keyFile, privateKey.export({ type: 'pkcs8', format: 'pem' }), { flag: 'wx', mode: 0o600 });
  console.log(JSON.stringify(crypto.createPublicKey(privateKey).export({ format: 'jwk' })));
}

function sign(body, key) {
  return crypto.sign('sha256', Buffer.from(body), { key, dsaEncoding: 'ieee-p1363' }).toString('hex');
}

async function publish() {
  if (!fs.existsSync(keyFile)) throw new Error('Report signing is not configured on this host');
  const raw = execFileSync(process.execPath, [path.join(__dirname, 'owner_report.cjs'), root],
    { cwd: root, encoding: 'utf8', maxBuffer: 1024 * 1024, timeout: 150000 });
  const data = JSON.parse(raw);
  const latest = JSON.parse(fs.readFileSync(path.join(root, 'status.json'), 'utf8'));
  if (data.shop?.id !== shop || !data.items?.length || !data.counts?.verified ||
      data.source.latestAttempt?.cycle !== latest.cycle) throw new Error('Incomplete or out-of-cycle report');
  const body = JSON.stringify(data);
  const signature = sign(body, fs.readFileSync(keyFile));
  const response = await fetch(endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Report-Signature': signature },
    body, signal: AbortSignal.timeout(20000), redirect: 'error',
  });
  if (!response.ok) throw new Error('Report update HTTP ' + response.status);
  const receipt = await response.json();
  if (!receipt.ok || receipt.commit !== data.source.commit || receipt.observedAt !== data.source.observedAt)
    throw new Error('Report update was not confirmed');
  console.log('Owner report refreshed:', data.source.commit, data.source.state, data.source.observedAt);
}

if (require.main === module) {
  if (process.argv[2] === '--init-key') provision();
  else if (process.argv[2] === '--publish') publish().catch(e => { console.error(e.message); process.exitCode = 1; });
  else throw new Error('Use --init-key or --publish');
}
module.exports = { sign };
