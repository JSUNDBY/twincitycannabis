// The private report is stored separately from public listings, owner emails and billing.
// The catalog host can only sign reports. It has no Cloudflare credentials or owner sessions.
const SHOP = 'levitated-cannabis';
const REPORT = 'owner-report:v1:' + SHOP;
const PUBLIC_KEY = 'report-verifier:v1:' + SHOP;
const maxBytes = 1024 * 1024;

export async function ownerReport(request, env, cors) {
  const url = new URL(request.url);
  const kv = env.TCC_OVERRIDES;
  const send = (status, body = { ok: false }) => new Response(JSON.stringify(body), {
    status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  });
  if (url.searchParams.get('shop') !== SHOP || Array.from(url.searchParams).length !== 1) return send(404);
  if (request.method === 'GET') {
    const match = /^Bearer ([a-z0-9]{20,80})$/i.exec(request.headers.get('Authorization') || '');
    if (!match) return send(401);
    const session = await kv.get('owner-session:' + match[1], { type: 'json' });
    if (session?.shop !== SHOP) return send(401);
    const crm = await kv.get('index:crm', { type: 'json' });
    const rec = crm?.[SHOP];
    if (!rec?.claimed || !['replied', 'interested', 'signed'].includes(rec.status)) return send(403);
    const data = await kv.get(REPORT, { type: 'json' });
    if (data?.shop?.id !== SHOP) return send(503);
    return send(200, data);
  }
  if (request.method !== 'POST') return send(405);
  const sig = request.headers.get('X-Report-Signature') || '';
  const size = Number(request.headers.get('Content-Length'));
  if (!/^[0-9a-f]{128}$/.test(sig)) return send(401);
  if (!size || size > maxBytes) return send(413);
  const raw = await request.arrayBuffer();
  if (raw.byteLength !== size) return send(400);
  const jwk = await kv.get(PUBLIC_KEY, { type: 'json' });
  if (!jwk) return send(503);
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const signature = Uint8Array.from(sig.match(/../g), pair => parseInt(pair, 16));
  if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, signature, raw)) return send(401);
  let data;
  try { data = JSON.parse(new TextDecoder().decode(raw)); } catch { return send(400); }
  const generated = Date.parse(data?.source?.generatedAt);
  const observed = Date.parse(data?.source?.observedAt);
  if (data?.shop?.id !== SHOP || !Number.isFinite(generated) || Math.abs(Date.now() - generated) > 300000 ||
      !Number.isFinite(observed) || observed > generated || !Array.isArray(data.items) ||
      !data.items.length || data.items.length !== data.counts?.listed || !data.counts.verified ||
      !Array.isArray(data.benchmarks)) return send(422);
  const old = await kv.get(REPORT, { type: 'json' });
  if (old && (Date.parse(old.source.generatedAt) >= generated || Date.parse(old.source.observedAt) > observed)) return send(409);
  await kv.put(REPORT, JSON.stringify(data));
  return send(200, { ok: true, observedAt: data.source.observedAt, commit: data.source.commit });
}
