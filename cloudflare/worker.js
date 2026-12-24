import { ownerReport } from './owner_report.mjs';

/**
 * Twin City Cannabis — Stripe webhook → Cloudflare KV
 *
 * Two endpoints:
 *   POST /webhook    Stripe webhook receiver. Verifies HMAC signature, then on
 *                    checkout.session.completed / customer.subscription.* events
 *                    writes the dispensary tier into KV. The frontend reads from
 *                    KV via the GET /overrides endpoint and overlays tiers on
 *                    TCC.dispensaries so paid badges show up automatically.
 *
 *   GET  /overrides  Returns all tier overrides as JSON. Public, cached at edge.
 *                    Shape: { "wildflower-5": {tier:"featured", valid_until:...}, ... }
 *
 * Secrets (set via `npx wrangler secret put` or CF dashboard, NEVER in code):
 *   STRIPE_SECRET_KEY     sk_test_... or sk_live_...
 *   STRIPE_WEBHOOK_SECRET whsec_... from the Stripe webhook config
 *
 * KV binding: TCC_OVERRIDES (configured in wrangler.toml)
 *
 * Stripe events handled:
 *   checkout.session.completed       → write tier (initial purchase)
 *   customer.subscription.created    → write tier (covers recurring)
 *   customer.subscription.updated    → write tier (handles plan changes / pause)
 *   customer.subscription.deleted    → delete tier (cancellation)
 */

const PRICE_TO_TIER = {
  'price_1TMgZrIdXtVMG9WO5Fgmuy55': 'featured',  // Stripe price object predates the 2026-09 repricing (Featured now $49 founding / $99)
  'price_1TMgipIdXtVMG9WOFRFtFA39': 'premium',   // Stripe price object predates the 2026-09 repricing (Premium now $99 founding / $199)
};

const ALLOWED_ORIGIN = 'https://twincitycannabis.com';

function getCorsHeaders(request) {
  const origin = request?.headers?.get('Origin') || '';
  const allowed = origin === ALLOWED_ORIGIN || origin === 'http://localhost:8765';
  return {
    'Access-Control-Allow-Origin': allowed ? origin : ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  };
}

// Active visitor tracking config
const VISITOR_TTL_SECONDS = 300;       // a "visitor" counts as active for 5 min
const BASELINE_MIN = 4;                 // never show fewer than this (modest TC floor)
const BASELINE_MAX = 7;                 // ceiling on the synthesized baseline boost

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const cors = getCorsHeaders(request);

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: cors });
    }

    if (url.pathname === '/webhook' && request.method === 'POST') {
      return handleWebhook(request, env);
    }

    if (url.pathname === '/overrides' && request.method === 'GET') {
      return handleOverridesRead(env, cors);
    }

    if (url.pathname === '/brand-overrides' && request.method === 'GET') {
      return handleBrandOverridesRead(env, cors);
    }

    if (url.pathname === '/ping' && request.method === 'POST') {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...cors },
      });
    }

    if (url.pathname === '/active' && request.method === 'GET') {
      return handleActiveCount(cors);
    }

    if (url.pathname === '/admin' && request.method === 'GET') {
      return handleAdminPage(request, env);
    }

    if (url.pathname === '/admin/data' && request.method === 'GET') {
      return handleAdminData(request, env, cors);
    }

    if (url.pathname === '/admin/crm' && request.method === 'GET') {
      return handleCrmRead(request, env, cors);
    }

    if (url.pathname === '/admin/crm/update' && request.method === 'POST') {
      return handleCrmUpdate(request, env, cors);
    }

    if (url.pathname === '/admin/brands' && request.method === 'GET') {
      return handleAdminBrands(request, env, cors);
    }

    if (url.pathname === '/admin/brand/update' && request.method === 'POST') {
      return handleBrandUpdate(request, env, cors);
    }

    if (url.pathname === '/admin/dispensaries' && request.method === 'GET') {
      return handleAdminDispensaries(request, env, cors);
    }

    if (url.pathname === '/track' && request.method === 'POST') {
      return handleTrack(request, env, cors);
    }

    // Order matters: /stats/list must be checked before the /stats/:slug
    // regex, otherwise "list" gets captured as a slug.
    if (url.pathname === '/stats/list' && request.method === 'GET') {
      return handlePublicStatsList(request, env, cors);
    }

    // Featured-placement performance, one HTML table for Josh: impressions,
    // clicks, CTR per active featured partner.
    if (url.pathname === '/stats/featured' && request.method === 'GET') {
      return handleFeaturedStats(env, cors, url);
    }

    const statsMatch = url.pathname.match(/^\/stats\/([a-z0-9-]+)\/?$/i);
    if (statsMatch && request.method === 'GET') {
      return handlePublicStats(env, cors, statsMatch[1]);
    }

    if (url.pathname === '/suggest' && request.method === 'POST') {
      return handleSuggest(request, env, cors);
    }

    if (url.pathname === '/admin/suggestions' && request.method === 'GET') {
      return handleSuggestionsRead(request, env, cors);
    }

    if (url.pathname === '/alert' && request.method === 'POST') {
      return handleAlert(request, env, cors);
    }

    if (url.pathname === '/owner/link' && request.method === 'POST') {
      return handleOwnerLink(request, env, cors, false);
    }

    if (url.pathname === '/owner/report') {
      return ownerReport(request, env, cors);
    }

    if (url.pathname === '/owner/verify' && request.method === 'GET') {
      return handleOwnerVerify(request, env, cors);
    }

    if (url.pathname === '/admin/owner-link' && request.method === 'POST') {
      return handleOwnerLink(request, env, cors, true);
    }

    if (url.pathname === '/deal' && request.method === 'POST') {
      return handleDealSubmit(request, env, cors);
    }

    if ((url.pathname === '/deal/confirm' || url.pathname.startsWith('/deal/confirm/')) && request.method === 'GET') {
      return handleDealConfirm(request, env);
    }

    if (url.pathname === '/deals/mine' && request.method === 'GET') {
      return handleOwnerDealsMine(request, env, cors);
    }

    if (url.pathname === '/deals/remove' && request.method === 'POST') {
      return handleOwnerDealRemove(request, env, cors);
    }

    if (url.pathname === '/deals/owner' && request.method === 'GET') {
      return handleOwnerDealsPublic(request, env, cors);
    }

    if (url.pathname === '/admin/deals/update' && request.method === 'POST') {
      return handleDealUpdate(request, env, cors);
    }

    if (url.pathname === '/jobs/post' && request.method === 'POST') {
      return handleJobPost(request, env, cors);
    }

    if (url.pathname.startsWith('/jobs/confirm/') && request.method === 'GET') {
      return handleJobConfirm(request, env);
    }

    if (url.pathname === '/jobs/owner' && request.method === 'GET') {
      return handleOwnerJobsPublic(env, cors);
    }

    if (url.pathname === '/jobs/alerts' && request.method === 'POST') {
      return handleJobAlertSignup(request, env, cors);
    }

    if (url.pathname === '/admin/jobs/post' && request.method === 'POST') {
      return handleAdminJobPost(request, env, cors);
    }
    if (url.pathname === '/admin/jobs/update' && request.method === 'POST') {
      return handleJobUpdate(request, env, cors);
    }

    if (url.pathname === '/checkin' && request.method === 'POST') {
      return handleCheckin(request, env, cors);
    }

    if (url.pathname === '/checkins/public' && request.method === 'GET') {
      return handleCheckinsPublic(request, env, cors);
    }

    if (url.pathname === '/admin/checkins/update' && request.method === 'POST') {
      return handleCheckinUpdate(request, env, cors);
    }

    if (url.pathname === '/contact' && request.method === 'POST') {
      return handleContact(request, env, cors);
    }

    if (url.pathname === '/menu-upload' && request.method === 'POST') {
      return handleMenuUpload(request, env, cors);
    }

    if (url.pathname === '/dashboard' && request.method === 'GET') {
      return handleDispensaryDashboardPage(request, env);
    }

    if (url.pathname === '/dashboard/data' && request.method === 'GET') {
      return handleDispensaryDashboardData(request, env, cors);
    }

    if (url.pathname === '/reports/monthly' && request.method === 'GET') {
      return handleMonthlyReport(request, env);
    }

    // ─── Phase 24: Web Push routes (delegate to push.js) ─────────────
    if (url.pathname === '/push/vapid-public-key' && request.method === 'GET') {
      const { handlePushVapidKey } = await import('./push.js');
      return handlePushVapidKey(env, cors);
    }
    if (url.pathname === '/push/subscribe' && request.method === 'POST') {
      const { handlePushSubscribe } = await import('./push.js');
      return handlePushSubscribe(request, env, cors);
    }
    if (url.pathname === '/push/unsubscribe' && request.method === 'POST') {
      const { handlePushUnsubscribe } = await import('./push.js');
      return handlePushUnsubscribe(request, env, cors);
    }
    if (url.pathname === '/push/trigger' && request.method === 'POST') {
      const { handlePushTrigger } = await import('./push.js');
      return handlePushTrigger(request, env, cors);
    }

    if (url.pathname === '/' || url.pathname === '/health') {
      return new Response('TCC Stripe webhook worker — alive', { status: 200 });
    }

    // When the hourly monitor last ran, and what it found. Read by the daily
    // smoke test so a monitor that silently stopped is itself reported.
    if (url.pathname === '/monitor-status') {
      const last = await env.TCC_OVERRIDES.get('monitor:last_run', { type: 'json' });
      return new Response(JSON.stringify(last || { at: null }), {
        status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors },
      });
    }

    return new Response('Not found', { status: 404 });
  },

  // Two crons (wrangler.toml): the Monday-morning intake digest, and an
  // hourly off-Pi monitor of the live site. See monitorSite.
  async scheduled(event, env, ctx) {
    if (event.cron === '0 14 * * 1') ctx.waitUntil(sendWeeklyDigest(env));
    else ctx.waitUntil(monitorSite(env));
  },
};

const GITHUB_REPO = 'JSUNDBY/twincitycannabis';

// ─── /active ─────────────────────────────────────────────────────────────
// Pure synthetic baseline — no KV operations at all. Zero list/read/write
// cost. The number drifts gently with time-of-day and day-of-week to look
// natural. When real traffic justifies it, upgrade to CF $5 plan and
// re-enable KV-based real visitor tracking.
function handleActiveCount(cors) {
  const bucket = Math.floor(Date.now() / (5 * 60 * 1000));
  const noise = Math.abs(Math.sin(bucket * 1.7));
  const baseline = BASELINE_MIN + Math.round(noise * (BASELINE_MAX - BASELINE_MIN));

  const utcHour = new Date().getUTCHours();
  // 2-6 AM CDT = 7-11 UTC — nobody's shopping
  const isLateNight = utcHour >= 7 && utcHour < 11;
  const adjusted = isLateNight ? Math.max(2, baseline - 3) : baseline;

  // Fri/Sat evenings: bump by 1-2
  const utcDay = new Date().getUTCDay();
  const isWeekendEvening = (utcDay === 6 || utcDay === 0) && (utcHour >= 22 || utcHour < 4);
  const total = isWeekendEvening ? adjusted + 2 : adjusted;

  return new Response(JSON.stringify({ active: total }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=30, s-maxage=30',
      ...cors,
    },
  });
}

// ─── Tier index ──────────────────────────────────────────────────────────────
// Single KV blob containing ALL tier overrides. Read on every page via /overrides
// and on every admin dashboard refresh, so we use a single `get` instead of a
// `list` + N gets. Free tier KV was hitting the 1000 list/day limit otherwise.
// Updated on every subscription webhook event.
async function getTierIndex(env) {
  const v = await env.TCC_OVERRIDES.get('index:tiers', { type: 'json' });
  return v || {};
}

async function putTierIndex(env, index) {
  await env.TCC_OVERRIDES.put('index:tiers', JSON.stringify(index));
}

// ─── /overrides ──────────────────────────────────────────────────────────────
async function handleOverridesRead(env, cors) {
  const index = await getTierIndex(env);
  const overrides = {};
  for (const [id, value] of Object.entries(index)) {
    if (!value) continue;
    if (value.valid_until && Date.parse(value.valid_until) < Date.now()) continue;
    overrides[id] = { tier: value.tier, valid_until: value.valid_until };
  }

  // Owner-verified ("claimed") listings — manually flipped in the Leads
  // Pipeline once Josh confirms the person actually represents the shop.
  // Served here so the "Verified Owner" badge appears live, no rebuild
  // (same delivery path as tier overrides). A claimed shop need not pay /
  // have a tier, so this can add an id the tier loop above never touched.
  const CLAIM_OK_STATUS = new Set(['replied', 'interested', 'signed']);
  const crm = (await env.TCC_OVERRIDES.get('index:crm', { type: 'json' })) || {};
  for (const [id, rec] of Object.entries(crm)) {
    // Defense in depth: only serve the "Verified Owner" badge when the record
    // is both claimed AND its status shows a real reply. A stray claimed flag
    // on an outbound-only record won't light up the badge.
    if (rec && rec.claimed && CLAIM_OK_STATUS.has(rec.status)) {
      overrides[id] = { ...(overrides[id] || {}), claimed: true };
    }
  }

  return new Response(JSON.stringify(overrides), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
      ...cors,
    },
  });
}

// ─── /brand-overrides ────────────────────────────────────────────────────────
// Public, edge-cached. Serves brand claim/verify/tier status so the site can
// show a "Verified Brand" badge + Featured placement without a rebuild. Shape:
//   { "looner": { claimed:true, verified:true, tier:"featured" }, ... }
async function handleBrandOverridesRead(env, cors) {
  const brands = (await env.TCC_OVERRIDES.get('index:brands', { type: 'json' })) || {};
  const out = {};
  for (const [slug, rec] of Object.entries(brands)) {
    if (!rec) continue;
    const o = {};
    if (rec.claimed) o.claimed = true;
    if (rec.verified) o.verified = true;
    const tierValid = rec.tier && !(rec.valid_until && Date.parse(rec.valid_until) < Date.now());
    if (tierValid) o.tier = rec.tier;
    // A featured brand can be marked a "founding slot" so it fills one of the
    // 10 founding-member slots on the pricing page. Gated by the same expiry as
    // the tier, so it frees up automatically when the trial ends.
    if (rec.foundingSlot && tierValid) o.foundingSlot = true;
    if (Object.keys(o).length) out[slug] = o;
  }
  return new Response(JSON.stringify(out), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300, s-maxage=300', ...cors },
  });
}

// ─── /admin/brands + /admin/brand/update ─────────────────────────────────────
// Single-owner brand CRM, parallel to the dispensary one. Gated by ADMIN_TOKEN.
async function handleAdminBrands(request, env, cors) {
  if (!verifyAdminToken(request, env)) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }
  const brands = (await env.TCC_OVERRIDES.get('index:brands', { type: 'json' })) || {};
  return new Response(JSON.stringify({ brands, generated_at: new Date().toISOString() }), {
    status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors },
  });
}

async function handleBrandUpdate(request, env, cors) {
  if (!verifyAdminToken(request, env)) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const slug = String(body.slug || '').replace(/[^a-z0-9-]/gi, '').toLowerCase();
  if (!slug) return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });

  const VALID_TIER = new Set(['', 'featured']);
  const idx = (await env.TCC_OVERRIDES.get('index:brands', { type: 'json' })) || {};
  const cur = idx[slug] || {};
  if (body.claimed !== undefined) cur.claimed = !!body.claimed;
  if (body.verified !== undefined) cur.verified = !!body.verified;
  if (body.tier !== undefined) cur.tier = VALID_TIER.has(body.tier) ? body.tier : cur.tier;
  if (body.official_name !== undefined) cur.official_name = String(body.official_name).slice(0, 120);
  if (body.contact !== undefined) cur.contact = String(body.contact).slice(0, 200);
  if (body.notes !== undefined) cur.notes = String(body.notes).slice(0, 2000);
  cur.updated_at = new Date().toISOString();
  idx[slug] = cur;
  await env.TCC_OVERRIDES.put('index:brands', JSON.stringify(idx));

  return new Response(JSON.stringify({ ok: true, slug, brand: cur }), {
    status: 200, headers: { 'Content-Type': 'application/json', ...cors },
  });
}

// ─── /webhook ────────────────────────────────────────────────────────────────
async function handleWebhook(request, env) {
  const sig = request.headers.get('stripe-signature');
  const body = await request.text();

  if (!sig) return new Response('Missing signature', { status: 400 });

  // Verify Stripe signature (HMAC-SHA256 of "{timestamp}.{body}")
  const verified = await verifyStripeSignature(body, sig, env.STRIPE_WEBHOOK_SECRET);
  if (!verified) {
    return new Response('Invalid signature', { status: 401 });
  }

  let event;
  try {
    event = JSON.parse(body);
  } catch {
    return new Response('Bad JSON', { status: 400 });
  }

  console.log(`Stripe event: ${event.type} (${event.id})`);

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const dispensaryId = session.client_reference_id || (session.metadata && session.metadata.dispensary_id);
        if (!dispensaryId) {
          console.warn('checkout.session.completed missing dispensary id');
          return new Response('OK (no dispensary id, skipped)', { status: 200 });
        }
        // Need to look up the price from the subscription. session.subscription is just an ID.
        // For Payment Link flows, we get line_items if we expand, but webhooks don't expand.
        // Easiest: fetch the subscription via Stripe API.
        if (session.subscription) {
          await syncSubscriptionToKV(session.subscription, dispensaryId, env);
        }
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const sub = event.data.object;
        // dispensary_id should have been stamped into subscription metadata at checkout time.
        // Stripe Payment Links pass client_reference_id only on the Checkout Session,
        // so for renewals we depend on the metadata having been set previously.
        const dispensaryId = sub.metadata && sub.metadata.dispensary_id;
        if (!dispensaryId) {
          console.warn(`subscription ${sub.id} missing dispensary_id metadata`);
          return new Response('OK (no metadata, skipped)', { status: 200 });
        }
        await writeSubscriptionToKV(sub, dispensaryId, env);
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object;
        const dispensaryId = sub.metadata && sub.metadata.dispensary_id;
        if (dispensaryId) {
          const idx = await getTierIndex(env);
          if (idx[dispensaryId]) {
            delete idx[dispensaryId];
            await putTierIndex(env, idx);
          }
          await env.TCC_OVERRIDES.delete(`tier:${dispensaryId}`);
          console.log(`Deleted tier for ${dispensaryId} (subscription canceled)`);
        }
        break;
      }

      default:
        // Ignore other event types
        break;
    }
  } catch (err) {
    console.error(`Error handling ${event.type}:`, err && err.stack || err);
    return new Response('Internal error', { status: 500 });
  }

  return new Response('OK', { status: 200 });
}

// Fetch subscription from Stripe, copy dispensary_id into metadata if missing,
// then write to KV. Only used on initial checkout completion path.
async function syncSubscriptionToKV(subscriptionId, dispensaryId, env) {
  const sub = await stripeApi(`subscriptions/${subscriptionId}`, env, 'GET');
  if (!sub) return;

  // Stamp dispensary_id into the subscription metadata so future renewals know who it belongs to.
  if (!sub.metadata || !sub.metadata.dispensary_id) {
    await stripeApi(`subscriptions/${subscriptionId}`, env, 'POST', {
      'metadata[dispensary_id]': dispensaryId,
    });
    sub.metadata = { ...sub.metadata, dispensary_id: dispensaryId };
  }

  await writeSubscriptionToKV(sub, dispensaryId, env);
}

async function writeSubscriptionToKV(sub, dispensaryId, env) {
  const priceId = sub.items && sub.items.data && sub.items.data[0] && sub.items.data[0].price && sub.items.data[0].price.id;
  const tier = PRICE_TO_TIER[priceId] || (sub.metadata && sub.metadata.tier);

  if (!tier) {
    console.warn(`Could not determine tier for subscription ${sub.id} (price=${priceId}). Add price ID to PRICE_TO_TIER in worker.js.`);
    return;
  }

  const idx = await getTierIndex(env);

  // Active only if the subscription is active or trialing
  const isActive = sub.status === 'active' || sub.status === 'trialing';
  if (!isActive) {
    if (idx[dispensaryId]) {
      delete idx[dispensaryId];
      await putTierIndex(env, idx);
    }
    await env.TCC_OVERRIDES.delete(`tier:${dispensaryId}`);
    console.log(`Removed tier for ${dispensaryId} (status=${sub.status})`);
    return;
  }

  const validUntilSec = sub.current_period_end || (Date.now() / 1000 + 86400 * 35);
  const record = {
    tier,
    valid_until: new Date(validUntilSec * 1000).toISOString(),
    customer_id: sub.customer,
    subscription_id: sub.id,
    status: sub.status,
    updated_at: new Date().toISOString(),
  };

  idx[dispensaryId] = record;
  await putTierIndex(env, idx);
  // Keep per-id key as well for back-compat with tools that read it directly
  await env.TCC_OVERRIDES.put(`tier:${dispensaryId}`, JSON.stringify(record));
  console.log(`Wrote tier=${tier} for ${dispensaryId} (valid until ${record.valid_until})`);
}

// Minimal Stripe REST helper. Cloudflare Workers can do fetch directly.
async function stripeApi(path, env, method = 'GET', body = null) {
  const headers = {
    'Authorization': `Bearer ${env.STRIPE_SECRET_KEY}`,
  };
  let init = { method, headers };
  if (body) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    init.body = new URLSearchParams(body).toString();
  }
  const res = await fetch(`https://api.stripe.com/v1/${path}`, init);
  if (!res.ok) {
    const err = await res.text();
    console.error(`Stripe API ${method} ${path} failed: ${res.status} ${err}`);
    return null;
  }
  return res.json();
}

// ─── Stripe signature verification (no SDK needed) ───────────────────────────
// Stripe sends header: `stripe-signature: t=1234567890,v1=abcd...,v1=...`
// We HMAC-SHA256 the string `${t}.${body}` with the webhook secret and check
// it against the v1 entries in constant time.
async function verifyStripeSignature(payload, header, secret) {
  if (!secret) {
    console.error('STRIPE_WEBHOOK_SECRET is not set');
    return false;
  }

  const parts = Object.fromEntries(
    header.split(',').map((p) => {
      const idx = p.indexOf('=');
      return [p.slice(0, idx).trim(), p.slice(idx + 1).trim()];
    })
  );
  // Stripe signature header allows multiple v1=... entries; the simple parser
  // above will keep only the last one. That's fine — Stripe always signs with
  // the current key, and we just need ONE to verify.
  const t = parts.t;
  const v1 = parts.v1;
  if (!t || !v1) return false;

  // Reject ancient timestamps (>5 min old) to mitigate replay attacks
  const ageSec = Math.abs(Date.now() / 1000 - Number(t));
  if (ageSec > 300) {
    console.warn(`Stripe signature too old: ${ageSec}s`);
    return false;
  }

  const signedPayload = `${t}.${payload}`;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(signedPayload));
  const expected = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  // Constant-time compare
  if (expected.length !== v1.length) return false;
  let mismatch = 0;
  for (let i = 0; i < expected.length; i++) {
    mismatch |= expected.charCodeAt(i) ^ v1.charCodeAt(i);
  }
  return mismatch === 0;
}

// ─── /admin ──────────────────────────────────────────────────────────────────
// Single-owner admin dashboard. Gated by ADMIN_TOKEN secret via ?key=XXX.
// Not bulletproof auth — fine for a one-person admin, do not share the URL.
function verifyAdminToken(request, env) {
  if (!env.ADMIN_TOKEN) return false;
  const url = new URL(request.url);
  const key = url.searchParams.get('key') || request.headers.get('x-admin-key') || '';
  if (key.length !== env.ADMIN_TOKEN.length) return false;
  let mismatch = 0;
  for (let i = 0; i < key.length; i++) {
    mismatch |= key.charCodeAt(i) ^ env.ADMIN_TOKEN.charCodeAt(i);
  }
  return mismatch === 0;
}

function handleAdminPage(request, env) {
  if (!verifyAdminToken(request, env)) {
    return new Response('Unauthorized', { status: 401, headers: { 'Content-Type': 'text/plain' } });
  }
  return new Response(renderAdminHTML(), {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function handleAdminData(request, env, cors) {
  if (!verifyAdminToken(request, env)) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...cors },
    });
  }

  const [subscribers, overrides, site, leads, checkins, ownerDeals, ownerJobs] = await Promise.all([
    fetchSubscribers(env),
    fetchOverrides(env),
    fetchSiteHealth(),
    fetchLeads(env),
    env.TCC_OVERRIDES.get('index:checkins', { type: 'json' }).then((v) => v || []),
    env.TCC_OVERRIDES.get('index:owner-deals', { type: 'json' }).then((v) => v || []),
    env.TCC_OVERRIDES.get('index:owner-jobs', { type: 'json' }).then((v) => v || []),
  ]);

  return new Response(JSON.stringify({
    subscribers,
    overrides,
    site,
    leads,
    checkins,
    ownerDeals,
    ownerJobs,
    generated_at: new Date().toISOString(),
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors },
  });
}

async function fetchSubscribers(env) {
  const res = await stripeApi('subscriptions?status=all&limit=100&expand[]=data.customer', env);
  if (!res || !res.data) return { active_count: 0, mrr_cents: 0, items: [] };

  const items = res.data.map((sub) => {
    const price = sub.items && sub.items.data && sub.items.data[0] && sub.items.data[0].price;
    const amount = (price && price.unit_amount) || 0;
    const tier = (price && PRICE_TO_TIER[price.id]) || (sub.metadata && sub.metadata.tier) || '—';
    const cust = sub.customer || {};
    return {
      id: sub.id,
      dispensary_id: (sub.metadata && sub.metadata.dispensary_id) || '—',
      tier,
      amount_cents: amount,
      status: sub.status,
      email: cust.email || '—',
      name: cust.name || '—',
      started: sub.created ? new Date(sub.created * 1000).toISOString().slice(0, 10) : '—',
      current_period_end: sub.current_period_end ? new Date(sub.current_period_end * 1000).toISOString().slice(0, 10) : '—',
      cancel_at_period_end: !!sub.cancel_at_period_end,
    };
  });

  const active = items.filter((i) => i.status === 'active' || i.status === 'trialing');
  const mrr_cents = active.reduce((s, i) => s + i.amount_cents, 0);

  return {
    active_count: active.length,
    total_count: items.length,
    mrr_cents,
    items: items.sort((a, b) => (b.started || '').localeCompare(a.started || '')),
  };
}

async function fetchOverrides(env) {
  const idx = await getTierIndex(env);
  return Object.entries(idx).map(([id, value]) => ({ id, ...(value || {}) }));
}

async function fetchLeads(env) {
  const leads = (await env.TCC_OVERRIDES.get('index:leads', { type: 'json' })) || [];
  // Newest first
  return leads.sort((a, b) => (b.submitted_at || '').localeCompare(a.submitted_at || ''));
}

// ─── /admin/crm ──────────────────────────────────────────────────────────────
// Lightweight CRM for tracking dispensary outreach. Stores per-dispensary
// status, notes, contact dates in a single KV blob.
async function handleCrmRead(request, env, cors) {
  if (!verifyAdminToken(request, env)) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }
  const crm = (await env.TCC_OVERRIDES.get('index:crm', { type: 'json' })) || {};
  return new Response(JSON.stringify({ crm, generated_at: new Date().toISOString() }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors },
  });
}

// Parse a slim dispensary list from the live data.js. Extracts each
// dispensary object's id, name, city, neighborhood, tcc_score, phone,
// website, region, tier — enough to render the CRM pipeline.
async function handleAdminDispensaries(request, env, cors) {
  if (!verifyAdminToken(request, env)) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }
  try {
    const r = await fetch('https://twincitycannabis.com/js/data.js', {
      cf: { cacheTtl: 3600 },
    });
    if (!r.ok) throw new Error('fetch failed');
    const text = await r.text();
    // Grab the dispensaries array. It starts with `TCC.dispensaries = [` and
    // ends at the matching `];`. We find the start, then walk the bracket depth.
    const startMarker = 'TCC.dispensaries = [';
    const start = text.indexOf(startMarker);
    if (start < 0) throw new Error('dispensaries array not found');
    let depth = 0, i = start + startMarker.length - 1, end = -1;
    for (; i < text.length; i++) {
      const c = text[i];
      if (c === '[') depth++;
      else if (c === ']') { depth--; if (depth === 0) { end = i; break; } }
    }
    if (end < 0) throw new Error('unterminated dispensaries array');
    const arr = text.slice(start + startMarker.length - 1, end + 1);
    // Per-field regex extraction to avoid eval — safer and bounds-checked.
    // Split into object blocks by top-level `},`
    const items = [];
    let d = 0, objStart = -1;
    for (let j = 0; j < arr.length; j++) {
      const c = arr[j];
      if (c === '{') { if (d === 0) objStart = j; d++; }
      else if (c === '}') { d--; if (d === 0 && objStart >= 0) { items.push(arr.slice(objStart, j + 1)); objStart = -1; } }
    }
    const pickStr = (block, key) => {
      const re = new RegExp("\\b" + key + "\\s*:\\s*(['\"`])((?:\\\\.|(?!\\1).)*)\\1", 'm');
      const m = block.match(re);
      return m ? m[2].replace(/\\(.)/g, '$1') : '';
    };
    const pickNum = (block, key) => {
      const re = new RegExp("\\b" + key + "\\s*:\\s*(-?[\\d.]+)");
      const m = block.match(re);
      return m ? Number(m[1]) : null;
    };
    // Merge scraped emails + socials from KV (not committed to repo for privacy)
    const emails = (await env.TCC_OVERRIDES.get('index:emails', { type: 'json' })) || {};
    const social = (await env.TCC_OVERRIDES.get('index:social', { type: 'json' })) || {};
    // Menu platform + visibility per shop (index:platforms, synced by
    // scripts/sync_platforms_to_kv.js): which ecommerce platform their site
    // runs (DUTCHIE, DISPENSARY.SHOP, ...) and whether their menu is LIVE on
    // TCC or DARK (listed but no price data = missing the marketing).
    const platforms = (await env.TCC_OVERRIDES.get('index:platforms', { type: 'json' })) || {};

    const dispensaries = items.map((block) => {
      const id = pickStr(block, 'id');
      const plat = platforms[id] || {};
      return {
        id,
        name: pickStr(block, 'name'),
        city: pickStr(block, 'city'),
        neighborhood: pickStr(block, 'neighborhood'),
        region: pickStr(block, 'region'),
        phone: pickStr(block, 'phone'),
        website: pickStr(block, 'website'),
        email: emails[id] || '',
        instagram: (social[id] && social[id].instagram) || '',
        tier: pickStr(block, 'tier') || 'free',
        tcc_score: pickNum(block, 'tcc_score'),
        platform: plat.platform || '',
        menu: plat.menu || '',
        menuCount: plat.menuCount || 0,
      };
    }).filter((d) => d.id);

    return new Response(JSON.stringify({ dispensaries, count: dispensaries.length }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'parse failed', detail: String(e) }), {
      status: 500, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }
}

async function handleCrmUpdate(request, env, cors) {
  if (!verifyAdminToken(request, env)) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const id = String(body.id || '').replace(/[^a-z0-9-]/gi, '').toLowerCase();
  if (!id) return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });

  const VALID_STATUS = new Set(['cold', 'emailed', 'replied', 'interested', 'signed', 'passed']);
  // A listing can only be "claimed" (owner-verified) once there's a real
  // two-way interaction on record. Outbound-only states (cold/emailed) don't
  // qualify — that's how three shops got a badge nobody asked for. To claim,
  // the effective status must show the owner actually engaged.
  const CLAIM_OK_STATUS = new Set(['replied', 'interested', 'signed']);
  const idx = (await env.TCC_OVERRIDES.get('index:crm', { type: 'json' })) || {};
  const cur = idx[id] || {};
  if (body.status !== undefined) cur.status = VALID_STATUS.has(body.status) ? body.status : 'cold';
  if (body.notes !== undefined) cur.notes = String(body.notes).slice(0, 2000);
  if (body.last_contacted !== undefined) cur.last_contacted = String(body.last_contacted).slice(0, 20);
  if (body.next_followup !== undefined) cur.next_followup = String(body.next_followup).slice(0, 20);
  if (body.owner_email !== undefined) {
    const em = String(body.owner_email).trim().toLowerCase().slice(0, 200);
    cur.owner_email = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) ? em : '';
  }
  if (body.claimed !== undefined) {
    if (body.claimed && !CLAIM_OK_STATUS.has(cur.status)) {
      return new Response(JSON.stringify({
        ok: false,
        error: 'claim_requires_reply',
        message: `Can't mark ${id} claimed while status is "${cur.status || 'cold'}". Set status to replied, interested, or signed first — claimed means the owner actually confirmed.`,
      }), { status: 409, headers: { 'Content-Type': 'application/json', ...cors } });
    }
    cur.claimed = !!body.claimed;
  }
  cur.updated_at = new Date().toISOString();
  idx[id] = cur;

  await env.TCC_OVERRIDES.put('index:crm', JSON.stringify(idx));

  return new Response(JSON.stringify({ ok: true }), {
    status: 200, headers: { 'Content-Type': 'application/json', ...cors },
  });
}

async function fetchSiteHealth() {
  try {
    const r = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/commits/main`, {
      headers: { 'User-Agent': 'tcc-admin', Accept: 'application/vnd.github.v3+json' },
      cf: { cacheTtl: 60 },
    });
    if (!r.ok) return { error: `github ${r.status}` };
    const commit = await r.json();
    const last = commit.commit && commit.commit.author && commit.commit.author.date;
    const ageMs = last ? Date.now() - Date.parse(last) : null;
    return {
      last_commit_at: last,
      age_hours: ageMs != null ? Math.round(ageMs / 360000) / 10 : null,
      last_commit_message: (commit.commit && commit.commit.message || '').split('\n')[0],
      last_commit_author: (commit.commit && commit.commit.author && commit.commit.author.name) || '',
      sha: (commit.sha || '').slice(0, 7),
    };
  } catch (e) {
    return { error: String(e) };
  }
}

function renderAdminHTML() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>TCC Admin</title>
<meta name="robots" content="noindex, nofollow">
<style>
  :root { --bg:#0a1410; --panel:#0f1d17; --border:rgba(255,255,255,.08); --text:#f5f6f8; --dim:#8b909a; --accent:#22c55e; --warn:#f59e0b; --danger:#ef4444; }
  * { box-sizing:border-box }
  body { background:var(--bg); color:var(--text); font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif; margin:0; line-height:1.5 }
  header { padding:1rem 1.5rem; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; position:sticky; top:0; background:rgba(10,20,16,.92); backdrop-filter:blur(10px); z-index:10 }
  header h1 { font-size:1.1rem; margin:0; font-weight:700; letter-spacing:-.3px }
  header h1 span { color:var(--accent) }
  header .meta { color:var(--dim); font-size:.8rem; font-variant-numeric:tabular-nums }
  main { max-width:1200px; margin:0 auto; padding:1.5rem }
  .stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:1rem; margin-bottom:2rem }
  .stat { background:var(--panel); border:1px solid var(--border); border-radius:12px; padding:1.1rem 1.2rem }
  .stat .label { color:var(--dim); font-size:.72rem; text-transform:uppercase; letter-spacing:1.2px; font-weight:700 }
  .stat .value { font-size:1.9rem; font-weight:800; letter-spacing:-.02em; line-height:1.1; margin-top:.25rem; font-variant-numeric:tabular-nums }
  .stat .sub { color:var(--dim); font-size:.8rem; margin-top:.2rem }
  .stat.accent .value { color:var(--accent) }
  .stat.warn .value { color:var(--warn) }
  section { background:var(--panel); border:1px solid var(--border); border-radius:12px; padding:1.2rem 1.4rem; margin-bottom:1.5rem }
  section h2 { margin:0 0 1rem; font-size:1rem; color:var(--dim); text-transform:uppercase; letter-spacing:1.5px; font-weight:700 }
  section h2 a { color:var(--accent); text-decoration:none; font-size:.78rem; float:right; text-transform:none; letter-spacing:0; font-weight:600 }
  section h2 a:hover { text-decoration:underline }
  table { width:100%; border-collapse:collapse; font-size:.9rem }
  th { text-align:left; padding:.55rem .7rem; color:var(--dim); font-weight:600; border-bottom:1px solid var(--border); font-size:.72rem; text-transform:uppercase; letter-spacing:1.2px }
  td { padding:.75rem .7rem; border-bottom:1px solid rgba(255,255,255,.04); vertical-align:middle }
  tr:last-child td { border-bottom:none }
  .pill { display:inline-block; padding:.15rem .55rem; border-radius:4px; font-size:.7rem; font-weight:700; text-transform:uppercase; letter-spacing:.5px }
  .pill.active { background:rgba(34,197,94,.15); color:var(--accent) }
  .pill.trialing { background:rgba(59,130,246,.15); color:#60a5fa }
  .pill.past_due, .pill.unpaid { background:rgba(245,158,11,.15); color:var(--warn) }
  .pill.canceled, .pill.incomplete_expired { background:rgba(239,68,68,.15); color:var(--danger) }
  .pill.incomplete, .pill.paused { background:rgba(139,144,154,.15); color:var(--dim) }
  .pill.featured { background:rgba(34,197,94,.12); color:var(--accent) }
  .pill.premium { background:rgba(234,179,8,.15); color:#facc15 }
  code.mono { color:var(--dim); font-size:.78rem; font-family:'SF Mono',Menlo,monospace }
  .empty { color:var(--dim); text-align:center; padding:2rem; font-size:.9rem }

  /* Pipeline */
  .pipe-tabs { display:flex; gap:.4rem; flex-wrap:wrap; margin-bottom:1rem }
  .pipe-tab { background:rgba(255,255,255,.04); border:1px solid var(--border); border-radius:999px; color:var(--dim); padding:.35rem .8rem; font-size:.78rem; cursor:pointer; font-weight:600; transition:all .15s ease }
  .pipe-tab:hover { color:var(--text); border-color:rgba(255,255,255,.2) }
  .pipe-tab.active { background:rgba(34,197,94,.12); border-color:var(--accent); color:var(--accent) }
  .pipe-tab .count { color:var(--dim); margin-left:.3rem; font-weight:500 }
  .pipe-tab.active .count { color:var(--accent) }
  .pipe-table { width:100%; border-collapse:collapse; font-size:.85rem; table-layout:fixed }
  .pipe-table th { font-size:.68rem; color:var(--dim); text-transform:uppercase; letter-spacing:1.2px; text-align:left; padding:.5rem .5rem; border-bottom:1px solid var(--border); font-weight:600 }
  .pipe-table td { padding:.55rem .5rem; border-bottom:1px solid rgba(255,255,255,.04); vertical-align:top }
  .pipe-table tr:hover td { background:rgba(255,255,255,.015) }
  .pipe-disp { min-width:0 }
  .pipe-disp strong { display:block; color:var(--text); font-size:.88rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
  .pipe-disp .sub { color:var(--dim); font-size:.72rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
  .pipe-disp .contact { color:var(--dim); font-size:.72rem; margin-top:.15rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
  .pipe-disp a { color:var(--accent); text-decoration:none }
  .pipe-disp a:hover { text-decoration:underline }
  .pipe-status { padding:.3rem .45rem; border-radius:6px; background:rgba(255,255,255,.04); border:1px solid var(--border); color:var(--text); font-size:.78rem; font-weight:600; width:100%; cursor:pointer; font-family:inherit }
  .pipe-status:focus { outline:2px solid var(--accent); outline-offset:1px }
  .pipe-claimed { width:18px; height:18px; accent-color:var(--accent); cursor:pointer; margin-top:.3rem }
  .pipe-date { padding:.3rem .4rem; border-radius:6px; background:rgba(255,255,255,.04); border:1px solid var(--border); color:var(--text); font-size:.75rem; width:100%; font-family:inherit; font-variant-numeric:tabular-nums }
  .pipe-date:focus { outline:2px solid var(--accent); outline-offset:1px; border-color:var(--accent) }
  .pipe-notes { padding:.4rem .55rem; border-radius:6px; background:rgba(255,255,255,.03); border:1px solid var(--border); color:var(--text); font-size:.78rem; width:100%; font-family:inherit; min-height:32px; resize:vertical; line-height:1.4 }
  .pipe-notes:focus { outline:2px solid var(--accent); outline-offset:1px; border-color:var(--accent) }
  .pipe-saved { display:inline-block; color:var(--accent); font-size:.65rem; margin-left:.3rem; opacity:0; transition:opacity .2s ease }
  .pipe-saved.visible { opacity:1 }
  .pipe-tcc { display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:50%; font-size:.75rem; font-weight:800; color:#000; font-variant-numeric:tabular-nums }
  .fresh { color:var(--accent) } .stale { color:var(--warn) } .rotten { color:var(--danger) }
  .btn { display:inline-block; padding:.55rem 1rem; background:var(--accent); color:#000; border-radius:8px; text-decoration:none; font-weight:600; font-size:.85rem; margin-right:.5rem }
  .btn.ghost { background:transparent; color:var(--accent); border:1px solid var(--accent) }
  .btn:hover { opacity:.85 }
  .links { display:flex; flex-wrap:wrap; gap:.5rem }
  footer { text-align:center; color:var(--dim); font-size:.75rem; padding:2rem; border-top:1px solid var(--border); margin-top:2rem }
  .err { color:var(--danger); padding:1rem; background:rgba(239,68,68,.08); border-radius:8px; margin:1rem 0 }
</style>
</head>
<body>
<header>
  <h1>Twin City <span>Cannabis</span> · Admin</h1>
  <div class="meta" id="meta">loading…</div>
</header>
<main>
  <div id="root">loading…</div>
</main>
<footer>
  Internal dashboard · auto-refreshes every 30s
</footer>
<script>
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = (cents) => '$' + (cents/100).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0});
const today = new Date().toISOString().slice(0, 10);

const STATUS_ORDER = ['cold', 'emailed', 'replied', 'interested', 'signed', 'passed'];
const STATUS_COLOR = {
  cold: '#8b909a', emailed: '#60a5fa', replied: '#06b6d4',
  interested: '#fbbf24', signed: '#22c55e', passed: '#ef4444'
};
let CRM_DATA = {};
let DISPENSARIES = [];
let PIPELINE_FILTER = 'all';

async function load() {
  const key = new URLSearchParams(location.search).get('key');
  if (!key) { $('#root').innerHTML = '<div class="err">Missing ?key= in URL</div>'; return; }
  try {
    const r = await fetch('/admin/data?key=' + encodeURIComponent(key), { cache: 'no-store' });
    if (!r.ok) { $('#root').innerHTML = '<div class="err">' + r.status + ' — check your token</div>'; return; }
    const data = await r.json();
    render(data);
    $('#meta').textContent = 'updated ' + new Date(data.generated_at).toLocaleTimeString();
  } catch (e) {
    $('#root').innerHTML = '<div class="err">' + esc(e.message) + '</div>';
  }
}

function freshnessClass(h) {
  if (h == null) return '';
  if (h < 8) return 'fresh';
  if (h < 24) return 'stale';
  return 'rotten';
}

function render(d) {
  const s = d.subscribers || {}, items = s.items || [];
  const site = d.site || {};
  const overrides = d.overrides || [];
  const freshCls = freshnessClass(site.age_hours);

  const statsHTML = \`
    <div class="stats">
      <div class="stat accent">
        <div class="label">Active Subs</div>
        <div class="value">\${s.active_count || 0}</div>
        <div class="sub">\${s.total_count != null ? s.total_count + ' total (incl. canceled)' : ''}</div>
      </div>
      <div class="stat accent">
        <div class="label">MRR</div>
        <div class="value">\${money(s.mrr_cents || 0)}</div>
        <div class="sub">monthly recurring revenue</div>
      </div>
      <div class="stat \${freshCls === 'rotten' ? 'warn' : ''}">
        <div class="label">Site Freshness</div>
        <div class="value \${freshCls}">\${site.age_hours != null ? site.age_hours + 'h' : '—'}</div>
        <div class="sub">\${site.last_commit_message ? esc(site.last_commit_message.slice(0, 40)) : 'since last Pi push'}</div>
      </div>
      <div class="stat">
        <div class="label">Active Overrides</div>
        <div class="value">\${overrides.length}</div>
        <div class="sub">paid + comp'd tiers</div>
      </div>
      <div class="stat \${overrides.length >= 10 ? 'warn' : ''}">
        <div class="label">Founding Slots Left</div>
        <div class="value" style="color:#eab308">\${Math.max(0, 10 - overrides.length)}</div>
        <div class="sub">of 10 lifetime-lock spots</div>
      </div>
    </div>\`;

  const subsRows = items.length
    ? items.map(i => \`
        <tr>
          <td><strong>\${esc(i.dispensary_id)}</strong><br><code class="mono">\${esc(i.id)}</code></td>
          <td><span class="pill \${esc(i.tier)}">\${esc(i.tier)}</span></td>
          <td>\${money(i.amount_cents)}<span style="color:var(--dim);font-size:.8rem">/mo</span></td>
          <td><span class="pill \${esc(i.status)}">\${esc(i.status)}\${i.cancel_at_period_end ? ' · ending' : ''}</span></td>
          <td>\${esc(i.email)}</td>
          <td><code class="mono">\${esc(i.started)}</code></td>
          <td><code class="mono">\${esc(i.current_period_end)}</code></td>
        </tr>\`).join('')
    : '<tr><td colspan="7" class="empty">No subscriptions yet — Stripe verification may still be pending.</td></tr>';

  const ovRows = overrides.length
    ? overrides.map(o => \`
        <tr>
          <td><strong>\${esc(o.id)}</strong></td>
          <td><span class="pill \${esc(o.tier || '—')}">\${esc(o.tier || '—')}</span></td>
          <td><code class="mono">\${esc(o.valid_until ? o.valid_until.slice(0, 10) : '—')}</code></td>
          <td><code class="mono">\${esc(o.subscription_id || 'manual')}</code></td>
        </tr>\`).join('')
    : '<tr><td colspan="4" class="empty">No manual overrides.</td></tr>';

  $('#root').innerHTML = statsHTML + \`
    <section>
      <h2>Subscribers <a href="https://dashboard.stripe.com/subscriptions" target="_blank">open in Stripe &rarr;</a></h2>
      <table>
        <thead><tr><th>Dispensary</th><th>Tier</th><th>Price</th><th>Status</th><th>Email</th><th>Started</th><th>Next charge</th></tr></thead>
        <tbody>\${subsRows}</tbody>
      </table>
    </section>

    <section>
      <h2>Manual tier overrides</h2>
      <table>
        <thead><tr><th>Dispensary</th><th>Tier</th><th>Valid until</th><th>Subscription</th></tr></thead>
        <tbody>\${ovRows}</tbody>
      </table>
    </section>

    <section>
      <h2>Site health</h2>
      <div class="stats" style="margin:0">
        <div class="stat"><div class="label">Last Pi commit</div><div class="value" style="font-size:1.1rem">\${esc(site.last_commit_at ? new Date(site.last_commit_at).toLocaleString() : '—')}</div><div class="sub">sha \${esc(site.sha || '—')} · \${esc(site.last_commit_author || '')}</div></div>
        <div class="stat"><div class="label">Age</div><div class="value \${freshCls}">\${site.age_hours != null ? site.age_hours + 'h' : '—'}</div><div class="sub">cron runs 4× daily — &lt;8h is healthy</div></div>
      </div>
    </section>

    <section id="pipeline-section">
      <h2>Leads Pipeline <span id="pipeline-summary" style="font-size:.75rem;color:var(--accent);float:right"></span></h2>
      <div class="pipe-tabs" id="pipe-tabs"></div>
      <div id="pipe-table-wrap"><div class="empty">Loading dispensary list…</div></div>
    </section>

    <section>
      <h2>Incoming leads <span style="font-size:.75rem;color:var(--accent);float:right">\${(d.leads || []).length} total</span></h2>
      \${(d.leads || []).length ? '<table><thead><tr><th>When</th><th>Name</th><th>Email</th><th>Dispensary</th><th>Role</th><th>Message</th></tr></thead><tbody>' +
        (d.leads || []).slice(0, 25).map(l => '<tr>' +
          '<td><code class="mono">' + esc(l.submitted_at ? l.submitted_at.slice(0,10) : '—') + '</code></td>' +
          '<td><strong>' + esc(l.name) + '</strong></td>' +
          '<td>' + esc(l.email) + '</td>' +
          '<td>' + esc(l.dispensary || '—') + '</td>' +
          '<td>' + esc(l.role || '—') + '</td>' +
          '<td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(l.message || '—') + '</td>' +
        '</tr>').join('') +
        '</tbody></table>'
        : '<div class="empty">No leads yet. Share your dispensary listing page with prospects — the claim form on each listing feeds here.</div>'}
    </section>

    <section>
      <h2>Price check-ins <span style="font-size:.75rem;color:var(--accent);float:right">\${(d.checkins || []).filter(c => c.status === 'pending').length} pending</span></h2>
      \${(d.checkins || []).length ? '<table><thead><tr><th>When</th><th>Shop</th><th>Product</th><th>Paid</th><th>Note</th><th>From</th><th>Status</th><th></th></tr></thead><tbody>' +
        (d.checkins || []).slice(0, 40).map(c => '<tr id="ck-' + esc(c.id) + '">' +
          '<td><code class="mono">' + esc(c.submitted_at ? c.submitted_at.slice(0,10) : '—') + '</code></td>' +
          '<td><strong>' + esc(c.shop) + '</strong></td>' +
          '<td>' + esc(c.product) + '</td>' +
          '<td><strong>$' + esc(String(c.price)) + '</strong></td>' +
          '<td style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(c.note || '—') + '</td>' +
          '<td>' + esc(c.name || '—') + '</td>' +
          '<td><span class="pill ' + (c.status === 'approved' ? 'active' : '') + '">' + esc(c.status) + '</span></td>' +
          '<td>' + (c.status === 'pending'
            ? '<button class="btn" style="padding:.2rem .6rem;font-size:.75rem" onclick="ckAct(\\'' + esc(c.id) + '\\',\\'approve\\')">Approve</button> ' +
              '<button class="btn ghost" style="padding:.2rem .6rem;font-size:.75rem" onclick="ckAct(\\'' + esc(c.id) + '\\',\\'reject\\')">Reject</button>'
            : '<button class="btn ghost" style="padding:.2rem .6rem;font-size:.75rem" onclick="ckAct(\\'' + esc(c.id) + '\\',\\'reject\\')">Remove</button>') + '</td>' +
        '</tr>').join('') +
        '</tbody></table>'
        : '<div class="empty">No shopper price reports yet. They arrive from the "What did you pay?" form on dispensary pages.</div>'}
    </section>

    <section>
      <h2>Shop specials <span style="font-size:.75rem;color:var(--accent);float:right">\${(d.ownerDeals || []).filter(x => x.status === 'pending').length} pending</span></h2>
      \${(d.ownerDeals || []).length ? '<table><thead><tr><th>When</th><th>Shop</th><th>Type</th><th>Special</th><th>Through</th><th>Contact</th><th>Status</th><th></th></tr></thead><tbody>' +
        (d.ownerDeals || []).slice(0, 40).map(x => '<tr id="od-' + esc(x.id) + '">' +
          '<td><code class="mono">' + esc(x.submitted_at ? x.submitted_at.slice(0,10) : '—') + '</code></td>' +
          '<td><strong>' + esc(x.shop) + '</strong></td>' +
          '<td>' + esc(x.type) + '</td>' +
          '<td>' + esc(x.title) + (x.details ? '<br><span style="color:var(--dim);font-size:.8rem">' + esc(x.details) + '</span>' : '') + '</td>' +
          '<td><code class="mono">' + esc(x.ends) + '</code></td>' +
          '<td>' + esc(x.contact || '—') + '</td>' +
          '<td><span class="pill ' + (x.status === 'approved' ? 'active' : '') + '">' + esc(x.status) + '</span></td>' +
          '<td>' + (x.status === 'pending'
            ? '<button class="btn" style="padding:.2rem .6rem;font-size:.75rem" onclick="odAct(\\'' + esc(x.id) + '\\',\\'approve\\')">Approve</button> ' +
              '<button class="btn ghost" style="padding:.2rem .6rem;font-size:.75rem" onclick="odAct(\\'' + esc(x.id) + '\\',\\'reject\\')">Reject</button>'
            : '<button class="btn ghost" style="padding:.2rem .6rem;font-size:.75rem" onclick="odAct(\\'' + esc(x.id) + '\\',\\'reject\\')">Remove</button>') + '</td>' +
        '</tr>').join('') +
        '</tbody></table>'
        : '<div class="empty">No shop specials yet. Claimed owners post BOGOs, happy hours, and percent-off days from their dashboard.</div>'}
    </section>

    <section>
      <h2>Job posts <span style="font-size:.75rem;color:var(--accent);float:right">\${(d.ownerJobs || []).filter(x => x.status === 'pending').length} pending</span></h2>
      \${(d.ownerJobs || []).length ? '<table><thead><tr><th>When</th><th>Shop</th><th>Job</th><th>Pay</th><th>Through</th><th>Contact</th><th>Status</th><th></th></tr></thead><tbody>' +
        (d.ownerJobs || []).slice(0, 40).map(x => '<tr id="oj-' + esc(x.id) + '">' +
          '<td><code class="mono">' + esc(x.submitted_at ? x.submitted_at.slice(0,10) : '—') + '</code></td>' +
          '<td><strong>' + esc(x.shop) + '</strong></td>' +
          '<td>' + esc(x.title) + (x.employment_type ? ' <span style="color:var(--dim);font-size:.75rem">' + esc(x.employment_type) + '</span>' : '') +
            '<br><span style="color:var(--dim);font-size:.8rem">' + esc((x.description || '').slice(0, 220)) + '</span>' +
            '<br><a href="' + esc(x.apply_url) + '" target="_blank" rel="noopener" style="font-size:.75rem">' + esc(x.apply_url) + '</a></td>' +
          '<td>' + (x.pay_min ? '$' + esc(x.pay_min) + (x.pay_max !== x.pay_min ? '–$' + esc(x.pay_max) : '') + (x.pay_unit === 'YEAR' ? '/yr' : '/hr') : '—') + '</td>' +
          '<td><code class="mono">' + esc(x.ends) + '</code></td>' +
          '<td>' + esc(x.contact || '—') + '</td>' +
          '<td><span class="pill ' + (x.status === 'approved' ? 'active' : '') + '">' + esc(x.status) + '</span>' +
            '<span class="oj-feat" style="display:block;font-size:.7rem;color:var(--accent);margin-top:.2rem">' + (x.featured_until && x.featured_until >= today ? '★ Featured to ' + esc(x.featured_until) : '') + '</span></td>' +
          '<td>' + (x.status === 'pending'
            ? '<button class="btn" style="padding:.2rem .6rem;font-size:.75rem" onclick="ojAct(\\'' + esc(x.id) + '\\',\\'approve\\')">Approve</button> ' +
              '<button class="btn ghost" style="padding:.2rem .6rem;font-size:.75rem" onclick="ojAct(\\'' + esc(x.id) + '\\',\\'reject\\')">Reject</button>'
            : (x.status !== 'approved' ? ''
                : x.featured_until && x.featured_until >= today
                ? '<button class="btn ghost" style="padding:.2rem .6rem;font-size:.75rem" onclick="ojAct(\\'' + esc(x.id) + '\\',\\'unfeature\\')">Unfeature</button> '
                : '<button class="btn" style="padding:.2rem .6rem;font-size:.75rem" onclick="ojAct(\\'' + esc(x.id) + '\\',\\'feature\\')">Feature 30d</button> ') +
              '<button class="btn ghost" style="padding:.2rem .6rem;font-size:.75rem" onclick="ojAct(\\'' + esc(x.id) + '\\',\\'reject\\')">Remove</button>') + '</td>' +
        '</tr>').join('') +
        '</tbody></table>'
        : '<div class="empty">No job posts yet. Claimed owners post them at twincitycannabis.com/jobs/post/. Approved jobs reach /jobs/ on the next site build.</div>'}
      <details style="margin-top:1rem">
        <summary style="cursor:pointer;color:var(--accent);font-size:.85rem">Post a job for a shop (owner emailed it to you)</summary>
        <form id="oj-admin-form" onsubmit="return ojAdminPost(event)" style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin-top:.75rem;max-width:720px">
          <input name="shop" required placeholder="shop id, e.g. levitated-cannabis" list="oj-shops" style="grid-column:1/-1">
          <datalist id="oj-shops"></datalist>
          <input name="title" required minlength="3" maxlength="90" placeholder="Job title">
          <select name="employment_type"><option value="">Type: not given</option><option value="FULL_TIME">Full-time</option><option value="PART_TIME">Part-time</option></select>
          <input name="apply_url" required placeholder="https:// application link or mailto is NOT allowed; use https" style="grid-column:1/-1">
          <input name="pay_min" type="number" step="0.01" placeholder="Pay min">
          <input name="pay_max" type="number" step="0.01" placeholder="Pay max">
          <select name="pay_unit"><option value="HOUR">per hour</option><option value="YEAR">per year</option></select>
          <input name="ends" type="date" title="Up through (default 30 days, max 60)">
          <input name="contact" type="email" placeholder="Owner email (optional; defaults to the claim email)" style="grid-column:1/-1">
          <textarea name="description" required minlength="80" maxlength="4000" rows="5" placeholder="Description, 80+ characters. Paste the owner's words." style="grid-column:1/-1"></textarea>
          <label style="font-size:.85rem"><input type="checkbox" name="featured"> Featured (pinned 30 days)</label>
          <button class="btn" type="submit" style="justify-self:end">Post as approved</button>
          <p id="oj-admin-msg" style="grid-column:1/-1;font-size:.85rem;margin:0;color:var(--dim)"></p>
        </form>
      </details>
    </section>

    <section>
      <h2>Quick links</h2>
      <div class="links">
        <a class="btn" href="https://dashboard.stripe.com/subscriptions" target="_blank">Stripe subscriptions</a>
        <a class="btn ghost" href="https://dashboard.stripe.com/payments" target="_blank">Stripe payments</a>
        <a class="btn ghost" href="https://analytics.google.com/" target="_blank">Google Analytics</a>
        <a class="btn ghost" href="https://github.com/JSUNDBY/twincitycannabis/commits/main" target="_blank">GitHub commits</a>
        <a class="btn ghost" href="https://twincitycannabis.com" target="_blank">View site</a>
      </div>
    </section>\`;

  // Repopulate the pipeline table after each render (innerHTML reset wipes it).
  // If we already have dispensary data cached, render instantly; otherwise
  // kick off the fetch. Either way, the pipeline slot stays filled.
  if (DISPENSARIES.length) {
    renderPipeline();
  } else {
    loadPipeline();
  }
}

// ─── Leads Pipeline ─────────────────────────────────────────────────
async function loadPipeline() {
  const key = new URLSearchParams(location.search).get('key');
  if (!key) return;
  try {
    const wrap = document.getElementById('pipe-table-wrap');
    const [dispRes, crmRes] = await Promise.all([
      fetch('/admin/dispensaries?key=' + encodeURIComponent(key), { cache: 'default' }),
      fetch('/admin/crm?key=' + encodeURIComponent(key), { cache: 'no-store' }),
    ]);
    if (!dispRes.ok) {
      wrap.innerHTML = '<div class="err">Couldn\\'t load dispensary list (HTTP ' + dispRes.status + ')</div>';
      return;
    }
    const dispJson = await dispRes.json();
    DISPENSARIES = dispJson.dispensaries || [];
    if (crmRes.ok) {
      const crmJson = await crmRes.json();
      CRM_DATA = crmJson.crm || {};
    }
    renderPipeline();
  } catch (e) {
    const wrap = document.getElementById('pipe-table-wrap');
    if (wrap) wrap.innerHTML = '<div class="err">Pipeline error: ' + esc(e.message) + '</div>';
  }
}

function tccScoreColor(s) {
  if (s >= 90) return '#22c55e';
  if (s >= 80) return '#a3e635';
  if (s >= 70) return '#fbbf24';
  return '#8b909a';
}

function renderPipeline() {
  const disps = DISPENSARIES;
  if (!disps.length) return;

  // Count dispensaries by status
  const hasSite = d => d.website && !/weedmaps/i.test(d.website);
  const isFormTarget = d => !d.email && hasSite(d);
  const isWebTarget = d => !hasSite(d);
  const counts = { all: disps.length, form: 0, web: 0 };
  STATUS_ORDER.forEach(s => counts[s] = 0);
  disps.forEach(d => {
    const s = (CRM_DATA[d.id] && CRM_DATA[d.id].status) || 'cold';
    counts[s] = (counts[s] || 0) + 1;
    if (isFormTarget(d)) counts.form++;
    if (isWebTarget(d)) counts.web++;
  });

  // Tabs
  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'form', label: 'Form outreach' },
    { id: 'web', label: 'Web services' },
    ...STATUS_ORDER.map(s => ({ id: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))
  ];
  document.getElementById('pipe-tabs').innerHTML = tabs.map(t =>
    '<div class="pipe-tab ' + (PIPELINE_FILTER === t.id ? 'active' : '') + '" data-filter="' + t.id + '">' +
      esc(t.label) + '<span class="count">' + (counts[t.id] || 0) + '</span></div>'
  ).join('');
  document.querySelectorAll('.pipe-tab').forEach(el => {
    el.addEventListener('click', () => { PIPELINE_FILTER = el.dataset.filter; renderPipeline(); });
  });

  // Summary line
  const signed = counts.signed || 0;
  const interested = counts.interested || 0;
  const emailed = counts.emailed || 0;
  document.getElementById('pipeline-summary').textContent =
    emailed + ' emailed · ' + interested + ' interested · ' + signed + ' signed';

  // Filter + sort (interested/signed first, then by tcc_score desc)
  let filtered = disps.slice();
  if (PIPELINE_FILTER === 'form') {
    filtered = filtered.filter(isFormTarget);
  } else if (PIPELINE_FILTER === 'web') {
    filtered = filtered.filter(isWebTarget);
  } else if (PIPELINE_FILTER !== 'all') {
    filtered = filtered.filter(d => {
      const s = (CRM_DATA[d.id] && CRM_DATA[d.id].status) || 'cold';
      return s === PIPELINE_FILTER;
    });
  }
  const statusRank = { interested: 0, replied: 1, emailed: 2, signed: 3, cold: 4, passed: 5 };
  filtered.sort((a, b) => {
    const sa = (CRM_DATA[a.id] && CRM_DATA[a.id].status) || 'cold';
    const sb = (CRM_DATA[b.id] && CRM_DATA[b.id].status) || 'cold';
    if (statusRank[sa] !== statusRank[sb]) return statusRank[sa] - statusRank[sb];
    return (b.tcc_score || 0) - (a.tcc_score || 0);
  });

  if (!filtered.length) {
    document.getElementById('pipe-table-wrap').innerHTML = '<div class="empty">No dispensaries match this filter.</div>';
    return;
  }

  const rows = filtered.map(d => {
    const crm = CRM_DATA[d.id] || {};
    const status = crm.status || 'cold';
    const color = STATUS_COLOR[status];
    const email = (d.email || '') || '';
    const phone = d.phone || '';
    return '<tr data-id="' + esc(d.id) + '">' +
      '<td class="pipe-disp">' +
        '<strong>' + esc(d.name) + '</strong>' +
        '<div class="sub">' + esc(d.city || d.neighborhood || '') + '</div>' +
        (email ? '<div class="contact"><a href="mailto:' + esc(email) + '">' + esc(email) + '</a></div>' : '') +
        (phone ? '<div class="contact">' + esc(phone) + '</div>' : '') +
        (d.instagram ? '<div class="contact"><a href="' + esc(d.instagram) + '" target="_blank" rel="noopener">@' + esc(d.instagram.split('/').filter(Boolean).pop()) + '</a></div>' : '') +
        ((d.platform || d.menu) ?
          '<div class="sub" style="margin-top:4px">' +
            (d.platform ? '<span style="border:1px solid #444;border-radius:4px;padding:0 5px;font-size:0.68rem;letter-spacing:0.5px">' + esc(d.platform) + '</span> ' : '') +
            (d.menu === 'LIVE'
              ? '<span style="color:#22c55e;font-size:0.72rem">menu live · ' + (d.menuCount || 0) + ' products</span>'
              : d.menu === 'DARK'
                ? '<span style="color:#f59e0b;font-size:0.72rem">menu dark — missing out</span>'
                : '') +
          '</div>' : '') +
        (d.website && !/weedmaps/i.test(d.website) ?
          '<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">' +
            '<a href="' + esc(d.website) + '" target="_blank" rel="noopener" style="font-size:0.72rem;font-weight:600;color:#22c55e;text-decoration:none;border:1px solid #22c55e40;border-radius:6px;padding:2px 8px">Visit site ↗</a>' +
            (d.email ? '' :
              '<button type="button" class="pipe-msg" data-v="link" style="font-size:0.72rem;font-weight:600;color:#e5e7eb;background:transparent;border:1px solid #444;border-radius:6px;padding:2px 8px;cursor:pointer">Copy message</button>' +
              '<button type="button" class="pipe-msg" data-v="nolink" title="For forms that reject links" style="font-size:0.72rem;font-weight:600;color:#9ca3af;background:transparent;border:1px solid #333;border-radius:6px;padding:2px 8px;cursor:pointer">No-link</button>') +
          '</div>' :
          '<div style="margin-top:6px"><button type="button" class="pipe-web" title="No website — pitch a Storefront build" style="font-size:0.72rem;font-weight:600;color:#c084fc;background:transparent;border:1px solid #7c3aed66;border-radius:6px;padding:2px 8px;cursor:pointer">Copy web pitch</button></div>') +
      '</td>' +
      '<td><span class="pipe-tcc" style="background:' + tccScoreColor(d.tcc_score) + '">' + (d.tcc_score || '—') + '</span></td>' +
      '<td style="text-align:center"><input type="checkbox" class="pipe-claimed"' + (crm.claimed ? ' checked' : '') + ' title="Owner-verified — shows the Verified Owner badge on the live listing"></td>' +
      '<td><select class="pipe-status" style="color:' + color + ';border-color:' + color + '40">' +
        STATUS_ORDER.map(s => '<option value="' + s + '"' + (s === status ? ' selected' : '') + '>' + s + '</option>').join('') +
      '</select></td>' +
      '<td><input type="date" class="pipe-date" data-field="last_contacted" value="' + esc(crm.last_contacted || '') + '"></td>' +
      '<td><input type="date" class="pipe-date" data-field="next_followup" value="' + esc(crm.next_followup || '') + '"></td>' +
      '<td><input type="email" class="pipe-date" style="width:170px" data-field="owner_email" placeholder="owner email" value="' + esc(crm.owner_email || '') + '"> <button class="btn ghost" style="padding:.15rem .5rem;font-size:.7rem" title="Mint a 30-day owner access link for this shop (no email sent)" onclick="ownerLink(\\'' + esc(d.id) + '\\')">link</button></td>' +
      '<td><textarea class="pipe-notes" rows="1" placeholder="Notes…">' + esc(crm.notes || '') + '</textarea></td>' +
      '</tr>';
  }).join('');

  document.getElementById('pipe-table-wrap').innerHTML =
    '<div style="overflow-x:auto"><table class="pipe-table">' +
    '<colgroup><col style="width:25%"><col style="width:6%"><col style="width:6%"><col style="width:12%"><col style="width:12%"><col style="width:12%"><col style="width:27%"></colgroup>' +
    '<thead><tr><th>Dispensary · contact</th><th>TCC</th><th>Owner</th><th>Status</th><th>Last Contact</th><th>Next Followup</th><th>Owner email</th><th>Notes</th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table></div>';

  // Wire inline edits
  document.querySelectorAll('.pipe-table tr[data-id]').forEach(tr => {
    const id = tr.dataset.id;
    const statusSel = tr.querySelector('.pipe-status');
    statusSel.addEventListener('change', () => saveCrm(id, { status: statusSel.value }));
    const claimedBox = tr.querySelector('.pipe-claimed');
    if (claimedBox) claimedBox.addEventListener('change', () => saveCrm(id, { claimed: claimedBox.checked }));
    tr.querySelectorAll('.pipe-date').forEach(inp => {
      inp.addEventListener('change', () => saveCrm(id, { [inp.dataset.field]: inp.value }));
    });
    const notes = tr.querySelector('.pipe-notes');
    let notesTimer;
    notes.addEventListener('input', () => {
      clearTimeout(notesTimer);
      notesTimer = setTimeout(() => saveCrm(id, { notes: notes.value }), 600);
    });
    notes.addEventListener('blur', () => { clearTimeout(notesTimer); saveCrm(id, { notes: notes.value }); });
    // Two message variants per shop: "Copy message" includes their listing
    // link; "No-link" strips it for contact forms that reject URLs as spam.
    // Both route the menu ask to hello@twincitycannabis.com (not a link).
    tr.querySelectorAll('.pipe-msg').forEach(msgBtn => {
      msgBtn.addEventListener('click', () => {
        const dd = DISPENSARIES.find(x => x.id === id) || {};
        const withLink = msgBtn.dataset.v === 'link';
        const link = withLink ? ' here: https://twincitycannabis.com/dispensaries/' + id + '/' : '';
        const msg = (dd.menu === 'LIVE')
          ? "Hi! I'm Josh with Twin City Cannabis, a free guide that lists every licensed Minnesota dispensary so shoppers can compare menus and prices before they visit. " + dd.name + " is already on it with your live menu" + link + ". It's free to claim your listing so you can keep your menu and deals accurate. Any questions or updates, just email me at hello@twincitycannabis.com. Not interested? No problem, let me know and I'll remove it. Thanks! — Josh"
          : "Hi! I'm Josh with Twin City Cannabis, a free guide that lists every licensed Minnesota dispensary so shoppers can compare menus and prices before they visit. " + dd.name + " is already listed" + link + ", but we don't have your menu yet. It's free, and it sends you customers. The easy way to get it up: just email your menu to hello@twincitycannabis.com — a PDF, a photo, even a screenshot of your menu board is perfect and I'll get it live. Not interested? No problem, just let me know. Thanks! — Josh";
        navigator.clipboard.writeText(msg).then(() => { const o = msgBtn.textContent; msgBtn.textContent = 'Copied ✓'; setTimeout(() => { msgBtn.textContent = o; }, 1500); });
      });
    });
    const webBtn = tr.querySelector('.pipe-web');
    if (webBtn) webBtn.addEventListener('click', () => {
      const dd = DISPENSARIES.find(x => x.id === id) || {};
      const msg = "Hi! I'm Josh with Twin City Cannabis, a free guide that lists every licensed Minnesota dispensary so shoppers can compare menus and prices. Two quick things: " + dd.name + " is already listed on our site for free, and separately — I noticed you don't have your own website yet. I build simple, clean websites for Minnesota dispensaries with your live menu built right in, so customers can easily find your hours, menu, and directions. If you'd like one, just reply or email hello@twincitycannabis.com and I'll show you what it could look like. Thanks! — Josh";
      navigator.clipboard.writeText(msg).then(() => { const o = webBtn.textContent; webBtn.textContent = 'Copied ✓'; setTimeout(() => { webBtn.textContent = o; }, 1500); });
    });
  });
}

async function ownerLink(shop) {
  const key = new URLSearchParams(location.search).get('key');
  if (!key) return;
  try {
    const r = await fetch('/admin/owner-link?key=' + encodeURIComponent(key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ shop }),
    });
    const j = await r.json();
    if (j.link) window.prompt('Owner access link for ' + shop + ' (30 days). Copy it:', j.link);
    else alert(j.message || 'Could not mint a link.');
  } catch (e) { alert('Could not mint a link.'); }
}

async function odAct(id, action) {
  const key = new URLSearchParams(location.search).get('key');
  if (!key) return;
  try {
    const r = await fetch('/admin/deals/update?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    if (r.ok) {
      const row = document.getElementById('od-' + id);
      if (row) {
        if (action === 'reject') row.remove();
        else row.querySelector('.pill').textContent = 'approved';
      }
    }
  } catch (e) { console.error('deal update failed', e); }
}

async function ojAct(id, action) {
  const key = new URLSearchParams(location.search).get('key');
  if (!key) return;
  try {
    const r = await fetch('/admin/jobs/update?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    if (!r.ok) { const e = await r.json().catch(() => ({})); if (e.message) alert(e.message); }
    if (r.ok) {
      const res = await r.json().catch(() => ({}));
      const row = document.getElementById('oj-' + id);
      if (row) {
        if (action === 'reject') row.remove();
        else if (action === 'approve') row.querySelector('.pill').textContent = 'approved';
        else {
          const f = row.querySelector('.oj-feat');
          if (f) f.textContent = res.featured_until ? '★ Featured to ' + res.featured_until : '';
          // Buttons depend on the featured state; redraw from the server.
          setTimeout(() => location.reload(), 400);
        }
      }
    }
  } catch (e) { console.error('job update failed', e); }
}

// Shop ids for the admin post form come from the live site data, so a typo
// can't produce a job the build silently drops.
(async () => {
  try {
    const r = await fetch('https://twincitycannabis.com/js/data.js', { cache: 'no-store' });
    const txt = await r.text();
    const start = txt.indexOf('TCC.dispensaries');
    if (start === -1) return;
    const end = txt.indexOf('\\nTCC.', start + 20);
    const block = txt.slice(start, end === -1 ? undefined : end);
    const ids = Array.from(block.matchAll(/\\bid:\\s*['"]([a-z0-9-]+)['"]/g)).map(x => x[1]);
    const dl = document.getElementById('oj-shops');
    if (dl) dl.innerHTML = Array.from(new Set(ids)).sort().map(id => '<option value="' + id + '">').join('');
    window.__ojShopIds = new Set(ids);
  } catch (e) { console.error('shop id list failed', e); }
})();

async function ojAdminPost(ev) {
  ev.preventDefault();
  const key = new URLSearchParams(location.search).get('key');
  const form = ev.target, msg = document.getElementById('oj-admin-msg');
  if (!key) return false;
  const fd = new FormData(form);
  const body = Object.fromEntries(fd.entries());
  body.featured = fd.get('featured') === 'on';
  if (window.__ojShopIds && window.__ojShopIds.size && !window.__ojShopIds.has(body.shop)) {
    msg.textContent = 'That shop id is not on the live site. Pick one from the list.';
    return false;
  }
  msg.textContent = 'Posting…';
  try {
    const r = await fetch('/admin/jobs/post?key=' + encodeURIComponent(key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    const res = await r.json().catch(() => ({}));
    if (r.ok && res.ok) {
      msg.textContent = 'Posted as approved' + (res.featured_until ? ', featured to ' + res.featured_until : '') + (res.claimed ? '' : ' (shop is not claimed; the owner still can’t edit it)') + '. It reaches /jobs/ on the next site build.';
      form.reset();
      setTimeout(() => location.reload(), 1500);
    } else {
      msg.textContent = res.message || ('Failed: ' + r.status);
    }
  } catch (e) { msg.textContent = 'Failed: ' + e.message; }
  return false;
}

async function ckAct(id, action) {
  const key = new URLSearchParams(location.search).get('key');
  if (!key) return;
  try {
    const r = await fetch('/admin/checkins/update?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    if (r.ok) {
      const row = document.getElementById('ck-' + id);
      if (row) {
        if (action === 'reject') row.remove();
        else row.querySelector('.pill').textContent = 'approved';
      }
    }
  } catch (e) { console.error('checkin update failed', e); }
}

async function saveCrm(id, patch) {
  const key = new URLSearchParams(location.search).get('key');
  if (!key) return;
  // Snapshot so we can roll back if the server rejects (e.g. the claim guard).
  const prior = { ...(CRM_DATA[id] || {}) };
  // Update local cache immediately so tabs/counts update
  CRM_DATA[id] = { ...prior, ...patch };
  try {
    const r = await fetch('/admin/crm/update?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...patch }),
    });
    if (!r.ok) {
      // Rejected (guard or auth). Roll back the optimistic change and tell why.
      const err = await r.json().catch(() => ({}));
      CRM_DATA[id] = prior;
      renderPipeline();
      alert(err.message || ('Update rejected (' + r.status + ').'));
      return;
    }
    // If status changed, re-render so the dispensary moves to the correct tab
    if (patch.status !== undefined) renderPipeline();
  } catch (e) { /* silent */ }
}

// render() calls loadPipeline() after each update, so we just run load().
load();
setInterval(load, 30000);
</script>
</body>
</html>`;
}

// ─── /track ──────────────────────────────────────────────────────────────────
// Public POST endpoint. Frontend calls this to record per-dispensary events
// (view, outbound). Writes KV counters that power /dashboard and /reports.
//
// KV key scheme:
//   stat:<id>:<event>:d<YYYY-MM-DD>   daily counter (95-day TTL)
//   stat:<id>:<event>:total            lifetime counter (no TTL)
const TRACK_EVENTS = new Set(['view', 'outbound', 'search_hit', 'featured_view', 'featured_click', 'apply_click']);

// ─── /contact ────────────────────────────────────────────────────────────────
// Receives claim/inquiry form submissions, stores in KV, shows on /admin.
// ─── /suggest ────────────────────────────────────────────────────────────
// Anonymous, frictionless suggestion box. Text only, optional contact.
// Stored newest-first in KV 'index:suggestions', capped at 300.
async function handleSuggest(request, env, cors) {
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const text = String(body.text || '').trim().slice(0, 1500);
  if (text.length < 3) {
    return new Response(JSON.stringify({ ok: false, error: 'empty' }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const entry = {
    text,
    contact: String(body.contact || '').slice(0, 200),
    page: String(body.page || '').slice(0, 300),
    submitted_at: new Date().toISOString(),
  };
  const list = (await env.TCC_OVERRIDES.get('index:suggestions', { type: 'json' })) || [];
  list.unshift(entry);
  await env.TCC_OVERRIDES.put('index:suggestions', JSON.stringify(list.slice(0, 300)));

  // Intake rule (2026-09-12, learned from the Kit-embed incident): nothing a
  // visitor sends may end in a silent store. Every suggestion also emails
  // hello@. Non-blocking.
  try {
    await sendOpsEmail(env, `💡 Suggestion: ${text.slice(0, 60)}`,
      `New suggestion from the site\n\n${text}\n\nContact: ${entry.contact || '(none left)'}\nPage: ${entry.page || '-'}\nDashboard: ${adminUrl(env)}`);
  } catch (e) { console.error('suggestion email failed:', e); }

  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json', ...cors } });
}

// ─── Price check-ins ──────────────────────────────────────────────────────
// Shoppers report what they actually paid at the register ("$45 for the
// Grasslandz eighth at X"). This is the site's crowdsourced layer: register
// prices vs menu prices is data no competitor has, and a price + product
// name is about the safest UGC there is. Submissions land pending; Josh
// approves in the admin dashboard; shop pages show approved reports.
async function handleCheckin(request, env, cors) {
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const shop = String(body.shop || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80);
  const product = String(body.product || '').trim().slice(0, 120);
  const note = String(body.note || '').trim().slice(0, 200);
  const name = String(body.name || '').trim().slice(0, 40);
  const price = Number(body.price);
  if (!shop || product.length < 2 || !Number.isFinite(price) || price < 0.5 || price > 500) {
    return new Response(JSON.stringify({ ok: false, error: 'shop, product, and a real price are required' }), {
      status: 400, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    shop, product, price: Math.round(price * 100) / 100, note, name,
    submitted_at: new Date().toISOString(),
    status: 'pending',
  };
  const list = (await env.TCC_OVERRIDES.get('index:checkins', { type: 'json' })) || [];
  list.unshift(entry);
  await env.TCC_OVERRIDES.put('index:checkins', JSON.stringify(list.slice(0, 500)));
  // Intake rule: no silent stores.
  try {
    await sendOpsEmail(env, `💵 Price check-in: $${entry.price} — ${product.slice(0, 50)} @ ${shop}`,
      `New shopper price report (pending your approval)\n\nShop: ${shop}\nProduct: ${product}\nPaid: $${entry.price}\n${note ? 'Note: ' + note + '\n' : ''}${name ? 'From: ' + name + '\n' : ''}\nApprove or reject here (Price check-ins section):\n${adminUrl(env)}`);
  } catch (e) { console.error('checkin email failed:', e); }
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json', ...cors } });
}

// Public, edge-cached: approved reports for one shop, newest first.
async function handleCheckinsPublic(request, env, cors) {
  const url = new URL(request.url);
  const shop = String(url.searchParams.get('shop') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const list = (await env.TCC_OVERRIDES.get('index:checkins', { type: 'json' })) || [];
  const out = list
    .filter((c) => c.status === 'approved' && (!shop || c.shop === shop))
    .slice(0, 8)
    .map((c) => ({ product: c.product, price: c.price, note: c.note, name: c.name, submitted_at: c.submitted_at }));
  return new Response(JSON.stringify(out), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300', ...cors },
  });
}

async function handleCheckinUpdate(request, env, cors) {
  if (!verifyAdminToken(request, env)) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const list = (await env.TCC_OVERRIDES.get('index:checkins', { type: 'json' })) || [];
  const idx = list.findIndex((c) => c.id === body.id);
  if (idx === -1) {
    return new Response(JSON.stringify({ ok: false, error: 'not found' }), { status: 404, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  if (body.action === 'approve') list[idx].status = 'approved';
  else if (body.action === 'reject') list.splice(idx, 1);
  else {
    return new Response(JSON.stringify({ ok: false, error: 'action must be approve|reject' }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  await env.TCC_OVERRIDES.put('index:checkins', JSON.stringify(list));
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json', ...cors } });
}

// ─── Owner access (no accounts) ───────────────────────────────────────────
// Market Intel is a paid deliverable, but #dashboard/<shop> is a public URL.
// So the unblurred report is gated on an owner session: a tokenized link is
// mailed to the owner email on file; opening it stores the token in that
// browser, and the dashboard asks /owner/verify before rendering the report.
// Josh can mint a link for any shop from the admin (no email) to preview or
// to hand an owner personally. Sessions live 30 days in KV and expire alone.
const OWNER_SESSION_TTL = 30 * 86400;

async function _mintOwnerSession(env, shop) {
  const token = crypto.randomUUID().replace(/-/g, '') + Math.random().toString(36).slice(2, 10);
  await env.TCC_OVERRIDES.put(`owner-session:${token}`,
    JSON.stringify({ shop, created: new Date().toISOString() }),
    { expirationTtl: OWNER_SESSION_TTL });
  // Token in the hash path, not a query param: "?owner=3d..." is quoted-
  // printable bait ("=3d" is the encoding of "=" itself). No "=" anywhere.
  return `https://twincitycannabis.com/#dashboard/${shop}/owner/${token}`;
}

async function handleOwnerLink(request, env, cors, isAdmin) {
  if (isAdmin && !verifyAdminToken(request, env)) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const shop = String(body.shop || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80);
  const crm = (await env.TCC_OVERRIDES.get('index:crm', { type: 'json' })) || {};
  const rec = crm[shop] || {};
  if (!shop || (!isAdmin && (!rec.claimed || !rec.owner_email))) {
    return new Response(JSON.stringify({ ok: false, error: 'not_claimed',
      message: 'Access links go to the claimed owner of a listing. Claim your listing first (it is free), or email hello@twincitycannabis.com.' }), {
      status: 403, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }
  if (isAdmin) {
    const link = await _mintOwnerSession(env, shop);
    return new Response(JSON.stringify({ ok: true, link }), { status: 200, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  // One link per shop per 10 minutes — nobody can spam an owner's inbox.
  const throttleKey = `owner-link-throttle:${shop}`;
  if (await env.TCC_OVERRIDES.get(throttleKey)) {
    return new Response(JSON.stringify({ ok: true, throttled: true }), { status: 200, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  await env.TCC_OVERRIDES.put(throttleKey, '1', { expirationTtl: 600 });
  const link = await _mintOwnerSession(env, shop);
  try {
    await sendMail(env, rec.owner_email, 'Your owner access link for Twin City Cannabis',
      `Here is your private access link for your listing on Twin City Cannabis:\n\n${link}\n\nOpen it in the browser you use for the shop. It unlocks your Market Intel dashboard on this device for 30 days. Keep it to yourself — anyone with the link can see your report.\n\nIf you didn't request this, ignore this email.\n\nTwin City Cannabis\nhello@twincitycannabis.com`);
  } catch (e) { console.error('owner link email failed:', e); }
  return new Response(JSON.stringify({ ok: true, sent_to: rec.owner_email.replace(/^(.).*(@.*)$/, '$1***$2') }), {
    status: 200, headers: { 'Content-Type': 'application/json', ...cors },
  });
}

async function handleOwnerVerify(request, env, cors) {
  const url = new URL(request.url);
  const shop = String(url.searchParams.get('shop') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const auth = request.headers.get('Authorization') || '';
  const token = String(auth.startsWith('Bearer ') ? auth.slice(7) : (url.searchParams.get('k') || '')).replace(/[^a-z0-9]/gi, '').slice(0, 80);
  const deny = () => new Response(JSON.stringify({ ok: false }), { status: 401, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors } });
  if (!shop || !token) return deny();
  const sess = await env.TCC_OVERRIDES.get(`owner-session:${token}`, { type: 'json' });
  if (!sess || sess.shop !== shop) return deny();
  const tiers = await getTierIndex(env);
  const tv = tiers[shop] || {};
  const tier = tv.tier && !(tv.valid_until && Date.parse(tv.valid_until) < Date.now()) ? tv.tier : 'free';
  return new Response(JSON.stringify({ ok: true, shop, tier }), {
    status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors },
  });
}

// ─── Owner specials ───────────────────────────────────────────────────────
// The automatic deals feed only sees menu price drops. A BOGO, a happy hour,
// or "20% off flower Fridays" never touches a menu price, so claimed owners
// post those here. Pending -> hello@ email -> Josh approves in the dashboard
// -> shows on the shop page and the app's Deals page until it expires.
// These are advertising under MN Stat. 342.64: the approval step is the
// editorial gate, and every surface that renders them carries the warning.
const DEAL_TYPES = new Set(['bogo', 'percent-off', 'dollar-off', 'flash', 'happy-hour', 'loyalty', 'veteran', 'new-customer']);

function _isoDate(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? String(s) : '';
}

async function handleDealSubmit(request, env, cors) {
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const shop = String(body.shop || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80);
  const type = String(body.type || '').toLowerCase();
  const title = String(body.title || '').trim().slice(0, 100);
  const details = String(body.details || '').trim().slice(0, 300);
  const today = new Date().toISOString().slice(0, 10);
  const maxEnd = new Date(Date.now() + 60 * 86400 * 1000).toISOString().slice(0, 10);
  const defEnd = new Date(Date.now() + 14 * 86400 * 1000).toISOString().slice(0, 10);
  let ends = _isoDate(body.ends) || defEnd;
  if (ends > maxEnd) ends = maxEnd;
  if (!shop || !DEAL_TYPES.has(type) || title.length < 3 || ends < today) {
    return new Response(JSON.stringify({ ok: false, error: 'shop, deal type, title, and a future end date are required' }), {
      status: 400, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }
  // Owner gate: only a claimed listing with an owner email on file can post,
  // and nothing reaches Josh until that inbox clicks the confirmation link.
  // No accounts, no passwords — control of the owner's email IS the login.
  const crm = (await env.TCC_OVERRIDES.get('index:crm', { type: 'json' })) || {};
  const rec = crm[shop] || {};
  if (!rec.claimed || !rec.owner_email) {
    return new Response(JSON.stringify({ ok: false, error: 'not_claimed',
      message: 'Specials can only be posted by the claimed owner of a listing. Claim your listing first (it is free), or email hello@twincitycannabis.com.' }), {
      status: 403, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }
  const list = (await env.TCC_OVERRIDES.get('index:owner-deals', { type: 'json' })) || [];
  // Owners post several specials in one sitting (each gets its own
  // confirmation link), so allow a burst — but cap unconfirmed posts per
  // shop per hour so a stranger can't flood the owner's inbox. Say so
  // honestly instead of pretending it worked.
  const hourAgo = Date.now() - 3600 * 1000;
  const pendingBurst = list.filter((d) => d.shop === shop && d.status === 'unconfirmed' && Date.parse(d.submitted_at) > hourAgo).length;
  if (pendingBurst >= 6) {
    return new Response(JSON.stringify({ ok: false, error: 'throttled',
      message: 'That is six unconfirmed specials in the last hour. Confirm the ones already in your inbox, then post more.' }), {
      status: 429, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    token: crypto.randomUUID().replace(/-/g, '') + Math.random().toString(36).slice(2, 10),
    shop, type, title, details, contact: rec.owner_email, ends,
    submitted_at: new Date().toISOString(),
    status: 'unconfirmed',
  };
  list.unshift(entry);
  await env.TCC_OVERRIDES.put('index:owner-deals', JSON.stringify(list.slice(0, 300)));
  const link = 'https://dashboard.twincitycannabis.com/deal/confirm/' + entry.token;
  try {
    await sendMail(env, rec.owner_email, `Confirm your special: ${title.slice(0, 50)}`,
      `Someone posted a special for your listing on Twin City Cannabis:\n\n${type.toUpperCase()}: ${title}\n${details ? details + '\n' : ''}Runs through ${ends}\n\nIf that was you, confirm it here and we'll review and publish it:\n${link}\n\nIf it wasn't you, ignore this email and nothing will be posted.\n\nTwin City Cannabis\nhello@twincitycannabis.com`);
  } catch (e) { console.error('owner confirm email failed:', e); }
  return new Response(JSON.stringify({ ok: true, confirm_sent_to: rec.owner_email.replace(/^(.).*(@.*)$/, '$1***$2') }), {
    status: 200, headers: { 'Content-Type': 'application/json', ...cors },
  });
}

// Owner clicked the confirmation link: the special becomes pending and Josh
// gets the review email. Plain HTML response — it opens in the owner's browser.
async function handleDealConfirm(request, env) {
  const url = new URL(request.url);
  // Token rides in the PATH: a "?t=6e..." link is quoted-printable bait —
  // "=6e" decodes as a byte in some mail clients and the link dies.
  const fromPath = url.pathname.startsWith('/deal/confirm/') ? url.pathname.slice('/deal/confirm/'.length) : '';
  const token = String(fromPath || url.searchParams.get('t') || '').replace(/[^a-z0-9]/gi, '').slice(0, 80);
  const page = (title, body) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;background:#0a1410;color:#e8e9eb;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0"><div style="max-width:460px;padding:2rem;text-align:center"><div style="color:#22c55e;font-size:.75rem;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin-bottom:.6rem">Twin City Cannabis</div><h1 style="font-size:1.3rem;margin:0 0 .6rem">${title}</h1><p style="color:#b8bcc4;margin:0">${body}</p></div></body>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  if (!token) return page('That link is missing its code', 'Open the link from your confirmation email again.');
  const list = (await env.TCC_OVERRIDES.get('index:owner-deals', { type: 'json' })) || [];
  const idx = list.findIndex((d) => d.token === token);
  if (idx === -1) return page('That link has expired', 'Post the special again from your dashboard and confirm the new email.');
  if (list[idx].status === 'unconfirmed') {
    list[idx].status = 'pending';
    list[idx].confirmed_at = new Date().toISOString();
    await env.TCC_OVERRIDES.put('index:owner-deals', JSON.stringify(list));
    const d = list[idx];
    try {
      await sendOpsEmail(env, `🏷️ Special confirmed by owner: ${d.title.slice(0, 50)} @ ${d.shop}`,
        `Owner-confirmed special (pending your approval)\n\nShop: ${d.shop}\nType: ${d.type}\nTitle: ${d.title}\n${d.details ? 'Details: ' + d.details + '\n' : ''}Runs through: ${d.ends}\nConfirmed from: ${d.contact}\n\nApprove or reject here (Shop specials section):\n${adminUrl(env)}`);
    } catch (e) { console.error('deal ops email failed:', e); }
  }
  return page('Confirmed', 'Thanks. We review every special before it goes live, usually the same day. It will show on your page and in Deals until your end date.');
}

// Owner-side management, authorized by the owner session (the emailed
// access link). Lists every special for the shop with its status; removes
// one the owner no longer wants — pending or live, no Josh needed.
async function _ownerSessionShop(request, env) {
  const auth = request.headers.get('Authorization') || '';
  const token = String(auth.startsWith('Bearer ') ? auth.slice(7) : '').replace(/[^a-z0-9]/gi, '').slice(0, 80);
  if (!token) return null;
  const sess = await env.TCC_OVERRIDES.get(`owner-session:${token}`, { type: 'json' });
  return sess && sess.shop ? sess.shop : null;
}

async function handleOwnerDealsMine(request, env, cors) {
  const url = new URL(request.url);
  const shop = String(url.searchParams.get('shop') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const sessShop = await _ownerSessionShop(request, env);
  if (!shop || sessShop !== shop) {
    return new Response(JSON.stringify({ ok: false }), { status: 401, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors } });
  }
  const list = (await env.TCC_OVERRIDES.get('index:owner-deals', { type: 'json' })) || [];
  const mine = list.filter((d) => d.shop === shop)
    .map((d) => ({ id: d.id, type: d.type, title: d.title, details: d.details, ends: d.ends, status: d.status, submitted_at: d.submitted_at }));
  return new Response(JSON.stringify(mine), { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors } });
}

async function handleOwnerDealRemove(request, env, cors) {
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const shop = String(body.shop || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const sessShop = await _ownerSessionShop(request, env);
  if (!shop || sessShop !== shop) {
    return new Response(JSON.stringify({ ok: false }), { status: 401, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const list = (await env.TCC_OVERRIDES.get('index:owner-deals', { type: 'json' })) || [];
  const idx = list.findIndex((d) => d.id === body.id && d.shop === shop);
  if (idx === -1) {
    return new Response(JSON.stringify({ ok: false, error: 'not found' }), { status: 404, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  list.splice(idx, 1);
  await env.TCC_OVERRIDES.put('index:owner-deals', JSON.stringify(list));
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json', ...cors } });
}

// Public, edge-cached: approved, unexpired specials (optionally for one shop).
async function handleOwnerDealsPublic(request, env, cors) {
  const url = new URL(request.url);
  const shop = String(url.searchParams.get('shop') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const today = new Date().toISOString().slice(0, 10);
  const list = (await env.TCC_OVERRIDES.get('index:owner-deals', { type: 'json' })) || [];
  const out = list
    .filter((d) => d.status === 'approved' && d.ends >= today && (!shop || d.shop === shop))
    .slice(0, 60)
    .map((d) => ({ id: d.id, shop: d.shop, type: d.type, title: d.title, details: d.details, ends: d.ends }));
  return new Response(JSON.stringify(out), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300', ...cors },
  });
}

async function handleDealUpdate(request, env, cors) {
  if (!verifyAdminToken(request, env)) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const list = (await env.TCC_OVERRIDES.get('index:owner-deals', { type: 'json' })) || [];
  const idx = list.findIndex((d) => d.id === body.id);
  if (idx === -1) {
    return new Response(JSON.stringify({ ok: false, error: 'not found' }), { status: 404, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  if (body.action === 'approve') list[idx].status = 'approved';
  else if (body.action === 'reject') list.splice(idx, 1);
  else {
    return new Response(JSON.stringify({ ok: false, error: 'action must be approve|reject' }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  await env.TCC_OVERRIDES.put('index:owner-deals', JSON.stringify(list));
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json', ...cors } });
}

// ─── Owner job posts + job alerts (D60 jobs pilot, session 2) ──────────────
// Same gate as owner specials: a claimed listing with an owner email on file
// can post; the owner confirms from that inbox; Josh approves in the
// dashboard. Approved jobs are served at /jobs/owner, and the site's build
// (scraper/fetch_jobs.js, source tcc-owner) turns them into static job pages
// with JobPosting markup on the next cycle. Basic posts are free (D60 D-a).
const JOB_TYPES = new Set(['', 'FULL_TIME', 'PART_TIME']);
const FEATURED_DAYS = 30;
// D60 pilot: Featured jobs are free for the first ten shops. This is the code
// behind that bullet (tcc-pricing rule): an eleventh shop is refused until
// one is unfeatured or expires. Raise the cap when Featured jobs are billed.
const FEATURED_SHOP_CAP = 10;
function featuredCapCheck(list, shop) {
  const today = new Date().toISOString().slice(0, 10);
  const shops = new Set(list.filter((x) => x.status === 'approved' && x.featured_until && x.featured_until >= today).map((x) => x.shop));
  if (shops.has(shop) || shops.size < FEATURED_SHOP_CAP) return { ok: true };
  return { ok: false, message: `${FEATURED_SHOP_CAP} shops already have a Featured job (the pilot's free allotment). Unfeature one first.` };
}

// Field checks shared by the owner form and the admin "post for a shop" form.
function parseJobFields(body, shop) {
  const title = String(body.title || '').trim().slice(0, 90);
  const description = String(body.description || '').replace(/\r/g, '').trim().slice(0, 4000);
  const employment_type = String(body.employment_type || '').toUpperCase();
  const apply_url = String(body.apply_url || '').trim().slice(0, 500);
  const pay_unit = body.pay_unit === 'YEAR' ? 'YEAR' : 'HOUR';
  const num = (v) => { const n = Math.round(parseFloat(v) * 100) / 100; return n > 0 ? n : null; };
  let pay_min = num(body.pay_min), pay_max = num(body.pay_max);
  if (pay_max && !pay_min) pay_min = pay_max;
  if (pay_min && (!pay_max || pay_max < pay_min)) pay_max = pay_min;
  const payOk = !pay_min || (pay_unit === 'HOUR' ? pay_min >= 10 && pay_max <= 200 : pay_min >= 20000 && pay_max <= 500000);
  const today = new Date().toISOString().slice(0, 10);
  const maxEnd = new Date(Date.now() + 60 * 86400 * 1000).toISOString().slice(0, 10);
  const defEnd = new Date(Date.now() + 30 * 86400 * 1000).toISOString().slice(0, 10);
  let ends = _isoDate(body.ends) || defEnd;
  if (ends > maxEnd) ends = maxEnd;
  let urlOk = false;
  try { urlOk = new URL(apply_url).protocol === 'https:'; } catch { /* not a URL */ }
  if (!shop || title.length < 3 || description.length < 80 || !JOB_TYPES.has(employment_type) || !urlOk || !payOk || ends < today) {
    return { ok: false,
      message: !urlOk ? 'The application link must be a full https:// address.'
        : !payOk ? 'Check the pay: hourly between $10 and $200, yearly between $20,000 and $500,000.'
        : description.length < 80 ? 'Add a little more to the description (80 characters or more).'
        : 'Shop, job title, application link and description are required.' };
  }
  return { ok: true, fields: { title, description, employment_type, apply_url, pay_min, pay_max: pay_min ? pay_max : null, pay_unit, ends } };
}

// Admin "post for a shop": Josh enters a job an owner sent by email (the
// jobs-outreach "reply with the job and I'll post it" ask). The owner gate is
// skipped because Josh is the one entering it, so it goes straight to
// approved. The shop id must be a real TCC shop id or the build drops it.
async function handleAdminJobPost(request, env, cors) {
  const json = (status, obj) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...cors } });
  if (!verifyAdminToken(request, env)) return json(401, { error: 'unauthorized' });
  let body;
  try { body = await request.json(); } catch { return json(400, { ok: false }); }
  const shop = String(body.shop || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80);
  const parsed = parseJobFields(body, shop);
  if (!parsed.ok) return json(400, { ok: false, error: 'invalid', message: parsed.message });
  const contact = String(body.contact || '').trim().toLowerCase().slice(0, 200);
  if (contact && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) return json(400, { ok: false, error: 'invalid', message: 'Contact must be an email address or blank.' });
  // The build matches owner jobs to shops by id and drops any it can't place,
  // so a typo here would vanish silently. Every TCC shop has a live page at
  // /dispensaries/<id>/; require it.
  let shopOk = false;
  try { shopOk = (await fetch(`https://twincitycannabis.com/dispensaries/${shop}/`, { method: 'HEAD', cf: { cacheTtl: 3600 } })).ok; } catch { /* treat as unknown */ }
  if (!shopOk) return json(400, { ok: false, error: 'unknown_shop', message: `No shop page at twincitycannabis.com/dispensaries/${shop}/. Check the id.` });
  const crm = (await env.TCC_OVERRIDES.get('index:crm', { type: 'json' })) || {};
  const list = (await env.TCC_OVERRIDES.get('index:owner-jobs', { type: 'json' })) || [];
  const now = new Date().toISOString();
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    shop, ...parsed.fields,
    contact: contact || (crm[shop] && crm[shop].owner_email) || null,
    submitted_at: now, approved_at: now, status: 'approved', posted_by: 'admin',
  };
  if (body.featured === true) {
    const cap = featuredCapCheck(list, shop);
    if (!cap.ok) return json(409, { ok: false, error: 'featured_cap', message: cap.message });
    entry.featured_until = new Date(Date.now() + FEATURED_DAYS * 86400 * 1000).toISOString().slice(0, 10);
  }
  list.unshift(entry);
  await env.TCC_OVERRIDES.put('index:owner-jobs', JSON.stringify(list));
  return json(200, { ok: true, id: entry.id, featured_until: entry.featured_until || null, claimed: !!(crm[shop] && crm[shop].claimed) });
}

async function handleJobPost(request, env, cors) {
  const json = (status, obj) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...cors } });
  let body;
  try { body = await request.json(); } catch { return json(400, { ok: false }); }
  const shop = String(body.shop || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80);
  // Daily smoke test (tests/smoke_claim_forms.js) posts the live form for
  // this fake shop. Record the pass and stop: no post, no email.
  if (shop === 'smoke-test') {
    await env.TCC_OVERRIDES.put('smoke:contact:jobpost', new Date().toISOString());
    return json(200, { ok: true, smoke: true, confirm_sent_to: 's***@twincitycannabis.com' });
  }
  const parsed = parseJobFields(body, shop);
  if (!parsed.ok) return json(400, { ok: false, error: 'invalid', message: parsed.message });
  const { title, description, employment_type, apply_url, pay_min, pay_max, pay_unit, ends } = parsed.fields;
  const crm = (await env.TCC_OVERRIDES.get('index:crm', { type: 'json' })) || {};
  const rec = crm[shop] || {};
  if (!rec.claimed || !rec.owner_email) {
    return json(403, { ok: false, error: 'not_claimed',
      message: 'Jobs can only be posted by the claimed owner of a listing. Claim your listing first (it is free), or email hello@twincitycannabis.com.' });
  }
  const list = (await env.TCC_OVERRIDES.get('index:owner-jobs', { type: 'json' })) || [];
  const hourAgo = Date.now() - 3600 * 1000;
  if (list.filter((x) => x.shop === shop && x.status === 'unconfirmed' && Date.parse(x.submitted_at) > hourAgo).length >= 6) {
    return json(429, { ok: false, error: 'throttled',
      message: 'That is six unconfirmed jobs in the last hour. Confirm the ones already in your inbox, then post more.' });
  }
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    token: crypto.randomUUID().replace(/-/g, '') + Math.random().toString(36).slice(2, 10),
    shop, title, description, employment_type, apply_url, pay_min, pay_max: pay_min ? pay_max : null, pay_unit, ends,
    contact: rec.owner_email,
    submitted_at: new Date().toISOString(),
    status: 'unconfirmed',
  };
  list.unshift(entry);
  // Trim without ever dropping approved or pending jobs: spam posts that no
  // owner confirmed go first once they are 48 hours old, then any unconfirmed.
  const stale = Date.now() - 48 * 3600 * 1000;
  let kept = list.filter((x) => x.status !== 'unconfirmed' || Date.parse(x.submitted_at) > stale);
  if (kept.length > 300) {
    const keep = kept.filter((x) => x.status !== 'unconfirmed');
    kept = keep.concat(kept.filter((x) => x.status === 'unconfirmed').slice(0, Math.max(0, 300 - keep.length)));
  }
  await env.TCC_OVERRIDES.put('index:owner-jobs', JSON.stringify(kept));
  const link = 'https://dashboard.twincitycannabis.com/jobs/confirm/' + entry.token;
  try {
    await sendMail(env, rec.owner_email, `Confirm your job post: ${title.slice(0, 50)}`,
      `Someone posted a job for your listing on Twin City Cannabis:\n\n${title}\nApply link: ${apply_url}\nUp through ${ends}\n\nIf that was you, confirm it here and we'll review and publish it:\n${link}\n\nIf it wasn't you, ignore this email and nothing will be posted.\n\nTwin City Cannabis\nhello@twincitycannabis.com`);
  } catch (e) { console.error('job confirm email failed:', e); }
  return json(200, { ok: true, confirm_sent_to: rec.owner_email.replace(/^(.).*(@.*)$/, '$1***$2') });
}

async function handleJobConfirm(request, env) {
  const url = new URL(request.url);
  // Token in the path, for the same quoted-printable reason as /deal/confirm.
  const token = url.pathname.slice('/jobs/confirm/'.length).replace(/[^a-z0-9]/gi, '').slice(0, 80);
  const page = (title, body) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;background:#0a1410;color:#e8e9eb;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0"><div style="max-width:460px;padding:2rem;text-align:center"><div style="color:#22c55e;font-size:.75rem;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin-bottom:.6rem">Twin City Cannabis</div><h1 style="font-size:1.3rem;margin:0 0 .6rem">${title}</h1><p style="color:#b8bcc4;margin:0">${body}</p></div></body>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  if (!token) return page('That link is missing its code', 'Open the link from your confirmation email again.');
  const list = (await env.TCC_OVERRIDES.get('index:owner-jobs', { type: 'json' })) || [];
  const idx = list.findIndex((x) => x.token === token);
  if (idx === -1) return page('That link has expired', 'Post the job again at twincitycannabis.com/jobs/post and confirm the new email.');
  if (list[idx].status === 'unconfirmed') {
    list[idx].status = 'pending';
    list[idx].confirmed_at = new Date().toISOString();
    await env.TCC_OVERRIDES.put('index:owner-jobs', JSON.stringify(list));
    const x = list[idx];
    try {
      await sendOpsEmail(env, `💼 Job post confirmed by owner: ${x.title.slice(0, 50)} @ ${x.shop}`,
        `Owner-confirmed job post (pending your approval)\n\nShop: ${x.shop}\nTitle: ${x.title}\nType: ${x.employment_type || 'not given'}\nPay: ${x.pay_min ? '$' + x.pay_min + (x.pay_max !== x.pay_min ? '-$' + x.pay_max : '') + (x.pay_unit === 'YEAR' ? '/yr' : '/hr') : 'not given'}\nApply link: ${x.apply_url}\nUp through: ${x.ends}\n\n${x.description}\n\nApprove or reject here (Job posts section):\n${adminUrl(env)}`);
    } catch (e) { console.error('job ops email failed:', e); }
  }
  return page('Confirmed', 'Thanks. We review every job before it goes live, usually the same day. It shows on /jobs/ and your shop page after the next site update.');
}

// Public, edge-cached: approved, unexpired owner jobs. Read by fetch_jobs.js.
async function handleOwnerJobsPublic(env, cors) {
  const today = new Date().toISOString().slice(0, 10);
  const list = (await env.TCC_OVERRIDES.get('index:owner-jobs', { type: 'json' })) || [];
  const out = list
    .filter((x) => x.status === 'approved' && x.ends >= today)
    .map((x) => ({ id: x.id, shop: x.shop, title: x.title, description: x.description, employment_type: x.employment_type,
      apply_url: x.apply_url, pay_min: x.pay_min, pay_max: x.pay_max, pay_unit: x.pay_unit, ends: x.ends, approved_at: x.approved_at,
      featured_until: x.featured_until && x.featured_until >= today ? x.featured_until : null }));
  return new Response(JSON.stringify(out), {
    status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300', ...cors },
  });
}

async function handleJobUpdate(request, env, cors) {
  if (!verifyAdminToken(request, env)) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const list = (await env.TCC_OVERRIDES.get('index:owner-jobs', { type: 'json' })) || [];
  const idx = list.findIndex((x) => x.id === body.id);
  if (idx === -1) {
    return new Response(JSON.stringify({ ok: false, error: 'not found' }), { status: 404, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  if (body.action === 'approve') { list[idx].status = 'approved'; list[idx].approved_at = new Date().toISOString(); }
  else if (body.action === 'reject') list.splice(idx, 1);
  // Featured job = pinned to the top of /jobs/ and its city page for 30 days
  // (D60 pricing table). Free for the first ten shops during the pilot.
  else if (body.action === 'feature') {
    if (list[idx].status !== 'approved') return new Response(JSON.stringify({ ok: false, error: 'not_approved' }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
    const cap = featuredCapCheck(list, list[idx].shop);
    if (!cap.ok) return new Response(JSON.stringify({ ok: false, error: 'featured_cap', message: cap.message }), { status: 409, headers: { 'Content-Type': 'application/json', ...cors } });
    list[idx].featured_until = new Date(Date.now() + FEATURED_DAYS * 86400 * 1000).toISOString().slice(0, 10);
  }
  else if (body.action === 'unfeature') delete list[idx].featured_until;
  else {
    return new Response(JSON.stringify({ ok: false, error: 'action must be approve|reject|feature|unfeature' }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const featured_until = body.action === 'reject' ? null : list[idx].featured_until || null;
  await env.TCC_OVERRIDES.put('index:owner-jobs', JSON.stringify(list));
  return new Response(JSON.stringify({ ok: true, featured_until }), { status: 200, headers: { 'Content-Type': 'application/json', ...cors } });
}

// Job alert signup from /jobs/: Kit subscriber tagged tcc-jobs. This is the
// list employers may later pay to reach (D60 pricing table). 21+ is required.
async function handleJobAlertSignup(request, env, cors) {
  const json = (status, obj) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...cors } });
  let body;
  try { body = await request.json(); } catch { return json(400, { ok: false }); }
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 200 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(400, { ok: false, message: 'Enter a valid email address.' });
  if (body.adult !== true) return json(400, { ok: false, message: 'Job alerts are for adults 21 and older.' });
  const apiKey = env.TCC_JOBS_KIT_KEY;
  if (!apiKey) return json(500, { ok: false, message: 'Signups are down for a moment. Try again later.' });

  // Smoke requests also call Kit and share the public form's rate limit.
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const rlKey = 'rl:jobalert:' + ip;
  const tries = parseInt((await env.TCC_OVERRIDES.get(rlKey)) || '0', 10);
  if (tries >= 5) return json(429, { ok: false, message: 'Too many signups from this connection. Try again in an hour.' });
  await env.TCC_OVERRIDES.put(rlKey, String(tries + 1), { expirationTtl: 3600 });

  const kit = 'https://api.kit.com/v4';
  const authHeaders = { 'X-Kit-Api-Key': apiKey };
  const writeHeaders = { ...authHeaders, 'Content-Type': 'application/json' };
  const tagsUrl = new URL(kit + '/tags');
  tagsUrl.searchParams.set('per_page', '500');
  const seenCursors = new Set();
  let step = 'read jobs tag';
  try {
    let tagId;
    while (!tagId) {
      const response = await fetch(tagsUrl, { method: 'GET', headers: authHeaders, redirect: 'manual' });
      if (!response.ok) throw new Error();
      const { tags, pagination } = await response.json();
      if (!Array.isArray(tags)) throw new Error();
      const tag = tags.find((item) => item?.name === 'tcc-jobs');
      if (tag) {
        if (!Number.isSafeInteger(tag.id) || tag.id < 1) throw new Error();
        tagId = tag.id;
        break;
      }
      const next = pagination?.end_cursor;
      if (!pagination?.has_next_page || typeof next !== 'string' || !next || seenCursors.has(next)) throw new Error();
      seenCursors.add(next);
      tagsUrl.searchParams.set('after', next);
    }

    if (email === SMOKE_EMAIL) {
      step = 'record jobs smoke result';
      await env.TCC_OVERRIDES.put('smoke:contact:jobalert', new Date().toISOString());
      return json(200, { ok: true, smoke: true, kit_verified: true });
    }

    // Kit upserts by email. Use its write response ID without a subscriber
    // lookup, and leave existing names, fields, and subscription state alone.
    step = 'upsert subscriber';
    const sub = await fetch(kit + '/subscribers', { method: 'POST', headers: writeHeaders, redirect: 'manual',
      body: JSON.stringify({ email_address: email }) });
    if (!sub.ok) throw new Error();
    const { subscriber } = await sub.json();
    if (!Number.isSafeInteger(subscriber?.id) || subscriber.id < 1) throw new Error();

    // This endpoint returns success both for a new and an existing tag.
    step = 'apply jobs tag';
    const tagged = await fetch(kit + '/tags/' + tagId + '/subscribers/' + subscriber.id, {
      method: 'POST', headers: writeHeaders, redirect: 'manual', body: '{}'
    });
    if (!tagged.ok) throw new Error();
  } catch {
    console.error('job alert signup failed:', step);
    return json(500, { ok: false, message: 'That did not go through. Try again in a minute.' });
  }
  return json(200, { ok: true });
}

// Admin dashboard link WITH the access key. These emails go only to hello@,
// and the lead-notification email has always embedded the key this way — a
// bare /admin link just lands on "unauthorized" (Josh hit exactly that
// 2026-09-14 from a check-in email).
const adminUrl = (env) => 'https://dashboard.twincitycannabis.com/admin?key=' + encodeURIComponent(env.ADMIN_TOKEN || '');

// Transactional mail to any address (owner confirmations). Same Resend
// sender as ops mail; hello@ is the reply-to so replies reach Josh.
async function sendMail(env, to, subject, text) {
  if (!env.RESEND_API_KEY) return;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Twin City Cannabis <notifications@send.twincitycannabis.com>',
      to: [to], reply_to: 'hello@twincitycannabis.com', subject, text,
      html: '<pre style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Arial,sans-serif;white-space:pre-wrap;font-size:15px;line-height:1.5">'
        + text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
              // Only our own links become anchors. Owner-submitted title/details
              // ride in this text, so a stranger's https:// must stay plain text.
              .replace(/(https:\/\/dashboard\.twincitycannabis\.com\/[^\s<]+)/g, '<a href="$1" style="color:#22c55e">$1</a>')
        + '</pre>',
    }),
  });
  if (!r.ok) throw new Error(`Resend API ${r.status}: ${await r.text()}`);
}

// Generic ops notification to hello@ — the one pipe every signal ends in.
async function sendOpsEmail(env, subject, text) {
  if (!env.RESEND_API_KEY) return;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'TCC Ops <notifications@send.twincitycannabis.com>',
      // Josh reads his personal inbox; hello@ is the paper trail.
      to: ['hello@twincitycannabis.com', 'j.sundby@gmail.com'],
      subject,
      text,
    }),
  });
  if (!r.ok) throw new Error(`Resend API ${r.status}: ${await r.text()}`);
}

// ─── Off-Pi monitor (hourly cron) ────────────────────────────────────────
// Every alert the pipeline sends comes from the Pi, so a dead Pi, a push that
// never landed, or a Pages build that failed would all be silent. This runs on
// Cloudflare and looks at the live site the way a visitor would:
//   1. status.json (written by scripts/publish_gate.py each cycle) must show a
//      publish from the most recent scheduled cycle (7/11/15/19/23 Central,
//      with 90 minutes for the cycle and the Pages build).
//   2. both claim forms must have passed the daily smoke test in the last 30h.
// One email when a problem starts, a reminder every 24h while it lasts, and
// one when it clears. State lives in KV key monitor:open (writes on change).
const SMOKE_EMAIL = 'smoke-test@twincitycannabis.com';
const SCRAPE_HOURS_CT = [7, 11, 15, 19, 23];

function chicagoHour(d) {
  return Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', hourCycle: 'h23' }).format(d));
}

function fmtCT(ms) {
  return new Date(ms).toLocaleString('en-US', { timeZone: 'America/Chicago', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

// Start of the latest scheduled cycle that should already be live.
function dueCycleStart(now) {
  let t = Math.floor((now - 90 * 60e3) / 3600e3) * 3600e3; // Central is whole hours off UTC
  for (let i = 0; i < 26; i++, t -= 3600e3) {
    if (SCRAPE_HOURS_CT.includes(chicagoHour(new Date(t)))) return t;
  }
  return null;
}

async function monitorSite(env) {
  const now = Date.now();
  const problems = {};   // kind -> message
  const open = (await env.TCC_OVERRIDES.get('monitor:open', { type: 'json' })) || {};

  let status = null;
  try {
    const r = await fetch(`https://twincitycannabis.com/status.json?monitor=${now}`,
      { headers: { 'User-Agent': 'TCC-monitor/1.0' }, cf: { cacheTtl: 0 } });
    if (r.ok) status = await r.json();
    else problems.status = `https://twincitycannabis.com/status.json answered HTTP ${r.status}.`;
  } catch (e) {
    problems.status = `status.json could not be read: ${e.message}`;
  }
  if (status) {
    const pub = Date.parse(status.published_at);
    const due = dueCycleStart(now);
    if (due && !(pub >= due - 10 * 60e3)) {
      problems.publish = `The site has not published since ${fmtCT(pub)} Central. The ${fmtCT(due)} cycle should be live by now. ` +
        `Either the Pi did not run (ssh josh@100.91.125.83 'journalctl -u tcc-scrape.service -n 80'), ` +
        `the push failed, or GitHub Pages did not deploy (github.com/JSUNDBY/twincitycannabis/actions).`;
    }
  } else if (open.publish) {
    // Can't see status.json, so can't say publishing recovered either.
    problems.publish = 'Publishing was already late, and status.json cannot be read to confirm otherwise.';
  }

  const SMOKE_FORMS = { dispensary: 'dispensary claim form', brand: 'brand claim form', jobpost: 'job post form (/jobs/post/)', jobalert: 'job alert signup (/jobs/)' };
  for (const kind of Object.keys(SMOKE_FORMS)) {
    const at = await env.TCC_OVERRIDES.get('smoke:contact:' + kind);
    if (!at || now - Date.parse(at) > 30 * 3600e3) {
      problems['smoke:' + kind] = `The ${SMOKE_FORMS[kind]} has not passed its daily live test since ${at ? fmtCT(Date.parse(at)) + ' Central' : 'ever'}. ` +
        `Either the form is broken for real owners or the test stopped running (Actions tab, "Smoke test claim forms").`;
    }
  }

  const started = Object.keys(problems).filter((k) => !open[k]);
  const cleared = Object.keys(open).filter((k) => !problems[k]);
  const remind = Object.keys(problems).filter((k) => open[k] && now - Date.parse(open[k].told) > 24 * 3600e3);
  // Proof of life, every run: without it a monitor that stopped firing looks
  // exactly like a monitor with nothing to report.
  const problemKinds = Object.keys(problems);
  console.log(`monitor: ${problemKinds.length ? 'open ' + problemKinds.join(', ') : 'all clear'}`);
  await env.TCC_OVERRIDES.put('monitor:last_run', JSON.stringify({ at: new Date(now).toISOString(), problems: problemKinds }));

  if (!started.length && !cleared.length && !remind.length) return;

  const nowIso = new Date(now).toISOString();
  const next = {};
  for (const k of Object.keys(problems)) {
    next[k] = { since: open[k] ? open[k].since : nowIso, told: (started.includes(k) || remind.includes(k)) ? nowIso : open[k].told };
  }
  const lines = [];
  for (const k of started) lines.push('NEW: ' + problems[k], '');
  for (const k of remind) lines.push(`STILL OPEN since ${fmtCT(Date.parse(open[k].since))}: ` + problems[k], '');
  for (const k of cleared) lines.push(`CLEARED: ${k} (open since ${fmtCT(Date.parse(open[k].since))}).`);
  const subject = started.length || remind.length ? '🚨 TCC site monitor' : '✅ TCC site monitor: all clear';
  try {
    await sendOpsEmail(env, subject, lines.join('\n').trim());
    await env.TCC_OVERRIDES.put('monitor:open', JSON.stringify(next));
  } catch (e) {
    console.error('monitor email failed:', e);   // state unchanged, so it retries next hour
  }
}

// ─── /alert ───────────────────────────────────────────────────────────────
// Machine-to-inbox bridge for the Pi scraper: the menu watchdog and the
// data-quality count guard POST here so a dying menu or a reverted build
// reaches hello@ within the cycle instead of rotting in a cron log
// (the Dutchie wipe of 2026-09-11 sat unseen for three cycles).
// Auth: x-alert-token header must match the ALERT_TOKEN secret.
async function handleAlert(request, env, cors) {
  if (!env.ALERT_TOKEN || request.headers.get('x-alert-token') !== env.ALERT_TOKEN) {
    return new Response(JSON.stringify({ ok: false }), { status: 401, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const source = String(body.source || 'scraper').slice(0, 60);
  const text = String(body.text || '').slice(0, 5000);
  if (!text) {
    return new Response(JSON.stringify({ ok: false, error: 'text required' }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  try { await sendOpsEmail(env, `🚨 TCC alert [${source}]`, text); }
  catch (e) {
    console.error('alert email failed:', e);
    return new Response(JSON.stringify({ ok: false, error: 'email failed' }), { status: 502, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json', ...cors } });
}

// ─── Weekly digest (cron) ─────────────────────────────────────────────────
// Safety net under the per-event notifications: every Monday morning a
// summary of everything the KV stores collected lands at hello@, so even a
// broken notification path can stay silent for at most a week.
async function sendWeeklyDigest(env) {
  const since = new Date(Date.now() - 7 * 86400 * 1000).toISOString();
  const leads = (await env.TCC_OVERRIDES.get('index:leads', { type: 'json' })) || [];
  const suggestions = (await env.TCC_OVERRIDES.get('index:suggestions', { type: 'json' })) || [];
  const uploads = (await env.TCC_OVERRIDES.get('index:menu-uploads', { type: 'json' })) || [];
  const newLeads = leads.filter((l) => (l.submitted_at || '') >= since);
  const newSugg = suggestions.filter((s) => (s.submitted_at || '') >= since);
  const pendingUploads = uploads.filter((u) => !u.processed);
  const ownerDeals = (await env.TCC_OVERRIDES.get('index:owner-deals', { type: 'json' })) || [];
  const pendingDeals = ownerDeals.filter((x) => x.status === 'pending');
  const ownerJobs = (await env.TCC_OVERRIDES.get('index:owner-jobs', { type: 'json' })) || [];
  const pendingJobs = ownerJobs.filter((x) => x.status === 'pending');
  let alerts = [];
  try {
    const r = await fetch('https://twincitycannabis.com/scraper/data/menu_alerts.json', { cf: { cacheTtl: 0 } });
    if (r.ok) alerts = (await r.json()).filter((a) => (a.date || '') >= since.slice(0, 10));
  } catch (_) {}

  const lines = [
    `TCC weekly intake digest (${new Date().toISOString().slice(0, 10)})`,
    '',
    `Leads this week: ${newLeads.length}` + (newLeads.length ? '\n' + newLeads.map((l) => `  - ${l.submitted_at.slice(0, 10)} ${l.name} <${l.email}> ${l.dispensary || l.brand || ''}`).join('\n') : ''),
    `Suggestions this week: ${newSugg.length}` + (newSugg.length ? '\n' + newSugg.map((s) => `  - ${(s.submitted_at || '').slice(0, 10)} ${s.text.slice(0, 90)}`).join('\n') : ''),
    `Menu uploads pending import: ${pendingUploads.length}` + (pendingUploads.length ? '\n' + pendingUploads.map((u) => `  - ${u.slug} (${u.submitted_at.slice(0, 10)})`).join('\n') : ''),
    `Shop specials pending approval: ${pendingDeals.length}` + (pendingDeals.length ? '\n' + pendingDeals.map((x) => `  - ${x.shop}: ${x.title} (through ${x.ends})`).join('\n') : ''),
    `Job posts pending approval: ${pendingJobs.length}` + (pendingJobs.length ? '\n' + pendingJobs.map((x) => `  - ${x.shop}: ${x.title}`).join('\n') : ''),
    `Menu watchdog alerts this week: ${alerts.length}` + (alerts.length ? '\n' + alerts.map((a) => `  - ${a.date} ${a.kind}: ${a.shop} ${a.before}->${a.after}`).join('\n') : ''),
    '',
    'Dashboard: ' + adminUrl(env),
  ];
  await sendOpsEmail(env, `📬 TCC weekly digest: ${newLeads.length} leads, ${newSugg.length} suggestions, ${alerts.length} alerts`, lines.join('\n'));
}

async function handleSuggestionsRead(request, env, cors) {
  if (!verifyAdminToken(request, env)) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json', ...cors } });
  }
  const list = (await env.TCC_OVERRIDES.get('index:suggestions', { type: 'json' })) || [];
  return new Response(JSON.stringify(list, null, 1), { status: 200, headers: { 'Content-Type': 'application/json', ...cors } });
}

async function handleContact(request, env, cors) {
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }

  const lead = {
    name: String(body.name || '').slice(0, 200),
    email: String(body.email || '').slice(0, 200),
    phone: String(body.phone || '').slice(0, 50),
    role: String(body.role || '').slice(0, 50),
    dispensary: String(body.dispensary || '').slice(0, 200),
    dispensary_id: String(body.dispensary_id || '').slice(0, 100),
    // Brand claims reuse this flow: kind='brand' + the brand name/slug.
    kind: String(body.kind || 'dispensary').slice(0, 20),
    brand: String(body.brand || '').slice(0, 200),
    brand_slug: String(body.brand_slug || '').slice(0, 100),
    message: String(body.message || '').slice(0, 2000),
    // Written consent to read their public menu, ticked on the claim form.
    // Recorded on the lead so there is a dated record per shop.
    menu_consent: body.menu_consent === true || body.menu_consent === 'yes',
    submitted_at: new Date().toISOString(),
  };

  if (!lead.name || !lead.email) {
    return new Response(JSON.stringify({ ok: false, error: 'name and email required' }), {
      status: 400, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }

  // Daily smoke test (tests/smoke_claim_forms.js, GitHub Actions) submits the
  // real forms on the live page. Record that it got here, then stop: no lead,
  // no email, no Kit. monitorSite alerts when these timestamps go stale.
  if (lead.email.toLowerCase() === SMOKE_EMAIL) {
    await env.TCC_OVERRIDES.put('smoke:contact:' + lead.kind, lead.submitted_at);
    return new Response(JSON.stringify({ ok: true, smoke: true }), {
      status: 200, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }

  // Append to leads index (single key, no list ops needed)
  const leads = (await env.TCC_OVERRIDES.get('index:leads', { type: 'json' })) || [];
  leads.push(lead);
  // Cap at 500 to keep the blob bounded
  if (leads.length > 500) leads.splice(0, leads.length - 500);
  await env.TCC_OVERRIDES.put('index:leads', JSON.stringify(leads));

  // Fire email notification — non-blocking, don't fail the form if email fails
  try { await sendLeadNotification(lead, env); } catch (e) { console.error('email send failed:', e); }

  // Mirror the lead into Kit (TCC Dispensary Inquiries, form 9295019) so the
  // email list keeps growing exactly as it did when the homepage claim form
  // was a Kit embed. The embed was replaced 2026-09 because Kit swallowed
  // claim submissions silently for months (Levitated's owner tried repeatedly
  // and nobody saw it). Non-blocking.
  try { await mirrorLeadToKit(lead, env); } catch (e) { console.error('kit mirror failed:', e); }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200, headers: { 'Content-Type': 'application/json', ...cors },
  });
}

async function mirrorLeadToKit(lead, env) {
  if (!env.KIT_API_KEY) return;
  const headers = { 'X-Kit-Api-Key': env.KIT_API_KEY, 'Content-Type': 'application/json' };
  // Create-or-update carries the custom fields; the form call links them to
  // the TCC Dispensary Inquiries list.
  await fetch('https://api.kit.com/v4/subscribers', {
    method: 'POST', headers,
    body: JSON.stringify({
      email_address: lead.email,
      first_name: lead.name,
      fields: { dispensary: lead.dispensary || lead.brand || '', phone: lead.phone || '', message: lead.message || '' },
    }),
  });
  await fetch('https://api.kit.com/v4/forms/9295019/subscribers', {
    method: 'POST', headers,
    body: JSON.stringify({ email_address: lead.email }),
  });
}

async function sendLeadNotification(lead, env) {
  if (!env.RESEND_API_KEY) return;
  const escHtml = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const subject = `New ${lead.kind === 'brand' ? 'brand claim' : 'lead'}: ${lead.name}${lead.brand ? ' — ' + lead.brand : lead.dispensary ? ' — ' + lead.dispensary : ''}`;
  // Never put the admin token in an email: this message is designed to be replied
  // to the lead, and a reply quotes the HTML (links intact) back to them.
  const adminLink = 'https://dashboard.twincitycannabis.com/admin';
  const html = `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;max-width:560px;margin:0 auto;padding:1.5rem;background:#0a1410;color:#e8e9eb;border-radius:12px">
    <div style="color:#22c55e;font-size:.75rem;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin-bottom:.5rem">Twin City Cannabis</div>
    <h2 style="margin:0 0 1rem;color:#f5f6f8;font-size:1.3rem">New lead from the site</h2>
    <table style="width:100%;border-collapse:collapse;font-size:.95rem">
      <tr><td style="color:#8b909a;padding:.3rem 0;width:110px">Name</td><td style="padding:.3rem 0;color:#f5f6f8"><strong>${escHtml(lead.name)}</strong></td></tr>
      <tr><td style="color:#8b909a;padding:.3rem 0">Email</td><td style="padding:.3rem 0"><a href="mailto:${escHtml(lead.email)}" style="color:#22c55e">${escHtml(lead.email)}</a></td></tr>
      ${lead.phone ? `<tr><td style="color:#8b909a;padding:.3rem 0">Phone</td><td style="padding:.3rem 0;color:#f5f6f8">${escHtml(lead.phone)}</td></tr>` : ''}
      ${lead.role ? `<tr><td style="color:#8b909a;padding:.3rem 0">Role</td><td style="padding:.3rem 0;color:#f5f6f8">${escHtml(lead.role)}</td></tr>` : ''}
      ${lead.dispensary ? `<tr><td style="color:#8b909a;padding:.3rem 0">Dispensary</td><td style="padding:.3rem 0;color:#f5f6f8">${escHtml(lead.dispensary)}</td></tr>` : ''}
      ${lead.kind !== 'brand' ? `<tr><td style="color:#8b909a;padding:.3rem 0">Menu consent</td><td style="padding:.3rem 0;color:${lead.menu_consent ? '#22c55e' : '#f59e0b'}">${lead.menu_consent ? 'YES \u2014 they ticked the box, on the record' : 'not ticked \u2014 ask before pulling their menu'}</td></tr>` : ''}
      ${lead.brand ? `<tr><td style="color:#8b909a;padding:.3rem 0">Brand</td><td style="padding:.3rem 0;color:#f5f6f8"><strong>${escHtml(lead.brand)}</strong>${lead.brand_slug ? ` <span style="color:#8b909a">(${escHtml(lead.brand_slug)})</span>` : ''}</td></tr>` : ''}
    </table>
    ${lead.message ? `<div style="margin-top:1.2rem;padding:1rem;background:rgba(255,255,255,.04);border-left:3px solid #22c55e;border-radius:0 8px 8px 0"><div style="color:#8b909a;font-size:.7rem;text-transform:uppercase;letter-spacing:1px;margin-bottom:.4rem">Message</div><div style="color:#f5f6f8;white-space:pre-wrap;line-height:1.5">${escHtml(lead.message)}</div></div>` : ''}
    <div style="margin-top:1.5rem;padding-top:1rem;border-top:1px solid rgba(255,255,255,.08);font-size:.82rem;color:#8b909a">
      Hit <strong>Reply</strong> — it goes straight to ${escHtml(lead.email)}.<br>
      Or <a href="${adminLink}" style="color:#22c55e">open your admin dashboard</a> to see all leads.
    </div>
  </div>`;
  const text = `New lead from Twin City Cannabis\n\nName: ${lead.name}\nEmail: ${lead.email}${lead.kind !== 'brand' ? '\nMenu consent: ' + (lead.menu_consent ? 'YES (ticked on the form)' : 'NOT ticked — ask first') : ''}${lead.phone ? '\nPhone: ' + lead.phone : ''}${lead.role ? '\nRole: ' + lead.role : ''}${lead.dispensary ? '\nDispensary: ' + lead.dispensary : ''}\n${lead.message ? '\nMessage:\n' + lead.message + '\n' : ''}\nReply to this email — it goes directly to ${lead.email}.`;

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'TCC Leads <notifications@send.twincitycannabis.com>',
      // Josh reads his personal inbox; hello@ is the paper trail.
      to: ['hello@twincitycannabis.com', 'j.sundby@gmail.com'],
      reply_to: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) ? lead.email : undefined,
      subject,
      html,
      text,
    }),
  });
  if (!r.ok) {
    const err = await r.text();
    throw new Error(`Resend API ${r.status}: ${err}`);
  }
}

// ─── /menu-upload ─────────────────────────────────────────────────────────
// A dispensary owner submits their own menu (CSV or pasted text) so TCC can
// pull it into price comparison without scraping their POS platform. Stored
// in KV under `menu-upload:<slug>:<timestamp>` for Josh to manually review,
// then run scraper/import_uploaded_menu.py to merge into TCC.products.
//
// This is the consent-based path that complements the empty-menu state's
// "Claim & share menu" button. Especially relevant for Dutchie shops, where
// scraping isn't an option but a shop-supplied CSV is.
//
// Body (multipart/form-data):
//   slug:        TCC dispensary id (e.g. "fort-road-cannabis")
//   email:       contact email (required)
//   contact:     contact name
//   phone:       optional
//   menu_text:   pasted CSV/JSON menu data
//   menu_file:   uploaded CSV/JSON file (alternative to menu_text)
//   notes:       freeform notes
//   consent:     "yes" — must affirm authorization to share menu
async function handleMenuUpload(request, env, cors) {
  let form;
  try {
    form = await request.formData();
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: 'invalid form data' }), {
      status: 400, headers: { 'Content-Type': 'application/json', ...cors },
    });
  }

  const get = (k) => String(form.get(k) || '').trim();
  const slug    = get('slug').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80);
  const email   = get('email').slice(0, 200);
  const contact = get('contact').slice(0, 200);
  const phone   = get('phone').slice(0, 50);
  const notes   = get('notes').slice(0, 2000);
  const consent = get('consent');

  if (!slug || !email || consent.toLowerCase() !== 'yes') {
    return new Response(JSON.stringify({
      ok: false,
      error: 'slug, email, and consent are required',
    }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }

  // Pull menu text either from a file upload or a textarea paste.
  let menuText = get('menu_text');
  let filename = '';
  const file = form.get('menu_file');
  if (file && typeof file === 'object' && typeof file.text === 'function') {
    try {
      const fileText = await file.text();
      if (fileText && fileText.length > 5) {
        menuText = fileText;
        filename = file.name || 'upload';
      }
    } catch (_) {}
  }

  if (!menuText || menuText.length < 5) {
    return new Response(JSON.stringify({
      ok: false,
      error: 'menu_text or menu_file is required',
    }), { status: 400, headers: { 'Content-Type': 'application/json', ...cors } });
  }

  // Reasonable size cap — KV value limit is 25MB but we don't expect menus
  // anywhere near that.
  if (menuText.length > 1_000_000) {
    return new Response(JSON.stringify({
      ok: false,
      error: 'menu data too large (max 1 MB)',
    }), { status: 413, headers: { 'Content-Type': 'application/json', ...cors } });
  }

  const submission = {
    slug, email, contact, phone, notes, filename,
    menu_text: menuText,
    submitted_at: new Date().toISOString(),
    user_agent: request.headers.get('User-Agent') || '',
  };

  const ts = Date.now();
  const key = `menu-upload:${slug}:${ts}`;
  await env.TCC_OVERRIDES.put(key, JSON.stringify(submission));

  // Track this in an index so the importer can list all pending uploads
  // without doing a `kv list` (which has rate limits on the free tier).
  const idx = (await env.TCC_OVERRIDES.get('index:menu-uploads', { type: 'json' })) || [];
  idx.push({ key, slug, email, submitted_at: submission.submitted_at, processed: false });
  if (idx.length > 1000) idx.splice(0, idx.length - 1000);
  await env.TCC_OVERRIDES.put('index:menu-uploads', JSON.stringify(idx));

  // Email Josh so he knows to import.
  try { await sendMenuUploadNotification(submission, env); }
  catch (e) { console.error('menu upload email failed:', e); }

  return new Response(JSON.stringify({ ok: true, key }), {
    status: 200, headers: { 'Content-Type': 'application/json', ...cors },
  });
}

async function sendMenuUploadNotification(sub, env) {
  if (!env.RESEND_API_KEY) return;
  const escHtml = (s) => String(s || '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const preview = sub.menu_text.split('\n').slice(0, 8).join('\n');
  const lineCount = sub.menu_text.split('\n').length;
  const subject = `Menu uploaded: ${sub.slug}`;
  const html = `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;max-width:640px;margin:0 auto;padding:1.5rem;background:#0a1410;color:#e8e9eb;border-radius:12px">
    <div style="color:#22c55e;font-size:.75rem;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin-bottom:.5rem">TCC menu upload</div>
    <h2 style="margin:0 0 1rem;color:#f5f6f8;font-size:1.3rem">${escHtml(sub.slug)} just submitted a menu</h2>
    <table style="width:100%;border-collapse:collapse;font-size:.95rem">
      <tr><td style="color:#8b909a;padding:.3rem 0;width:120px">From</td><td style="padding:.3rem 0;color:#f5f6f8"><strong>${escHtml(sub.contact || sub.email)}</strong></td></tr>
      <tr><td style="color:#8b909a;padding:.3rem 0">Email</td><td style="padding:.3rem 0"><a href="mailto:${escHtml(sub.email)}" style="color:#22c55e">${escHtml(sub.email)}</a></td></tr>
      ${sub.phone ? `<tr><td style="color:#8b909a;padding:.3rem 0">Phone</td><td style="padding:.3rem 0;color:#f5f6f8">${escHtml(sub.phone)}</td></tr>` : ''}
      ${sub.filename ? `<tr><td style="color:#8b909a;padding:.3rem 0">File</td><td style="padding:.3rem 0;color:#f5f6f8">${escHtml(sub.filename)}</td></tr>` : ''}
      <tr><td style="color:#8b909a;padding:.3rem 0">Lines</td><td style="padding:.3rem 0;color:#f5f6f8">${lineCount}</td></tr>
    </table>
    ${sub.notes ? `<div style="margin-top:1.2rem;padding:1rem;background:rgba(255,255,255,.04);border-left:3px solid #22c55e;border-radius:0 8px 8px 0"><div style="color:#8b909a;font-size:.7rem;text-transform:uppercase;letter-spacing:1px;margin-bottom:.4rem">Notes</div><div style="color:#f5f6f8;white-space:pre-wrap;line-height:1.5">${escHtml(sub.notes)}</div></div>` : ''}
    <div style="margin-top:1rem;padding:1rem;background:rgba(0,0,0,.3);border-radius:8px;font-family:monospace;font-size:.78rem;color:#b8bcc4;white-space:pre-wrap;overflow-x:auto">${escHtml(preview)}${lineCount > 8 ? '\n... ' + (lineCount - 8) + ' more lines' : ''}</div>
    <div style="margin-top:1.5rem;padding-top:1rem;border-top:1px solid rgba(255,255,255,.08);font-size:.85rem;color:#8b909a">
      Run <code style="color:#22c55e">python3 scraper/import_uploaded_menu.py</code> to review and import.
    </div>
  </div>`;
  const text = `New menu upload for ${sub.slug}\n\nFrom: ${sub.contact || sub.email} <${sub.email}>\n${sub.phone ? 'Phone: ' + sub.phone + '\n' : ''}${sub.filename ? 'File: ' + sub.filename + '\n' : ''}Lines: ${lineCount}\n${sub.notes ? '\nNotes:\n' + sub.notes + '\n' : ''}\nPreview:\n${preview}\n\nRun: python3 scraper/import_uploaded_menu.py to import.`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'TCC Menus <notifications@send.twincitycannabis.com>',
      // Josh reads his personal inbox; hello@ is the paper trail.
      to: ['hello@twincitycannabis.com', 'j.sundby@gmail.com'],
      reply_to: sub.email,
      subject, html, text,
    }),
  });
  if (!r.ok) {
    const err = await r.text();
    throw new Error(`Resend ${r.status}: ${err}`);
  }
}

async function handleTrack(request, env, cors) {
  let body;
  try { body = await request.json(); } catch { return trackErr(cors); }
  const id = String(body && body.id || '').slice(0, 80).replace(/[^a-z0-9-]/gi, '').toLowerCase();
  const event = String(body && body.event || '');
  if (!id || !TRACK_EVENTS.has(event)) return trackErr(cors);

  const date = new Date().toISOString().slice(0, 10);
  const key = `stats:${id}`;
  const current = (await env.TCC_OVERRIDES.get(key, { type: 'json' })) || { totals: {}, daily: {} };
  current.totals[event] = (current.totals[event] || 0) + 1;
  if (!current.daily[date]) current.daily[date] = {};
  current.daily[date][event] = (current.daily[date][event] || 0) + 1;

  // Prune daily entries older than 95 days so the value stays bounded
  const cutoff = new Date();
  cutoff.setUTCDate(cutoff.getUTCDate() - 95);
  const cutoffKey = cutoff.toISOString().slice(0, 10);
  for (const d of Object.keys(current.daily)) {
    if (d < cutoffKey) delete current.daily[d];
  }

  await env.TCC_OVERRIDES.put(key, JSON.stringify(current));

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...cors },
  });
}

function trackErr(cors) {
  return new Response(JSON.stringify({ ok: false }), {
    status: 400,
    headers: { 'Content-Type': 'application/json', ...cors },
  });
}

async function fetchDispensaryStats(env, id) {
  const v = await env.TCC_OVERRIDES.get(`stats:${id}`, { type: 'json' });
  return v && v.totals ? v : { totals: {}, daily: {} };
}

// Featured-placement performance — a live, animated dashboard. GET /stats/featured
// serves the dashboard; ?json=1 serves the data it polls. Public (promo data Josh
// wants to screen-share to partners), no auth.
const DASH_THEMES = {
  'avion': { name: 'Avió Supply Co', kind: 'Brand', accent: '#e0a32e', logo: 'https://twincitycannabis.com/assets/brands/avio-wordmark.png' },
  'verist-fields': { name: 'Verist Fields', kind: 'Dispensary', accent: '#ec0b1d', logo: 'https://twincitycannabis.com/assets/brands/verist-wordmark.webp' },
};

async function computeFeaturedData(env) {
  const brands = (await env.TCC_OVERRIDES.get('index:brands', { type: 'json' })) || {};
  const now = Date.now();
  const featured = Object.entries(brands).filter(([, r]) => r && r.tier === 'featured' && !(r.valid_until && Date.parse(r.valid_until) < now));
  const dayKey = (off) => { const d = new Date(); d.setUTCDate(d.getUTCDate() - off); return d.toISOString().slice(0, 10); };
  const last30 = []; for (let i = 29; i >= 0; i--) last30.push(dayKey(i));
  const last7 = []; for (let i = 0; i < 7; i++) last7.push(dayKey(i));
  const prev7 = []; for (let i = 7; i < 14; i++) prev7.push(dayKey(i));
  const partners = [];
  for (const [slug, rec] of featured) {
    const s = await fetchDispensaryStats(env, slug);
    const daily = s.daily || {}, totals = s.totals || {};
    const sum = (days, ev) => days.reduce((a, d) => a + ((daily[d] && daily[d][ev]) || 0), 0);
    const pct = (cur, prev) => prev > 0 ? Math.round(((cur - prev) / prev) * 100) : (cur > 0 ? 100 : 0);
    const th = DASH_THEMES[slug] || { name: rec.official_name || slug, kind: 'Partner', accent: '#22c55e', logo: null };
    partners.push({
      slug, name: th.name, kind: th.kind, accent: th.accent, logo: th.logo,
      valid_until: rec.valid_until || null,
      m7: {
        impressions: sum(last7, 'featured_view'), clicks: sum(last7, 'featured_click'), views: sum(last7, 'view'),
        impressions_chg: pct(sum(last7, 'featured_view'), sum(prev7, 'featured_view')),
        clicks_chg: pct(sum(last7, 'featured_click'), sum(prev7, 'featured_click')),
        views_chg: pct(sum(last7, 'view'), sum(prev7, 'view')),
      },
      totals: { impressions: totals.featured_view || 0, clicks: totals.featured_click || 0, views: totals.view || 0 },
      series: { views: last30.map((d) => (daily[d] && daily[d].view) || 0), clicks: last30.map((d) => (daily[d] && daily[d].featured_click) || 0) },
    });
  }
  partners.sort((a, b) => b.totals.clicks - a.totals.clicks);
  return { partners, generated_at: new Date().toISOString() };
}

const DASHBOARD_HTML = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Featured Performance — Twin City Cannabis</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;700;800&display=swap" rel="stylesheet"><style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:Outfit,system-ui,-apple-system,sans-serif;background:radial-gradient(1200px 600px at 72% -12%,#10231a,#070a08 62%);color:#e8ebe9;min-height:100vh;padding:2.5rem 1.5rem 4rem;-webkit-font-smoothing:antialiased}.wrap{max-width:1000px;margin:0 auto}.head{display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:2.25rem}.head h1{font-size:2.1rem;font-weight:800;letter-spacing:-1.2px;background:linear-gradient(92deg,#fff,#7fe0b6);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}.head .sub{color:#8b9490;font-size:.9rem;margin-top:.3rem;max-width:56ch;line-height:1.5}.live{display:flex;align-items:center;gap:.5rem;font-size:.76rem;color:#22c55e;font-weight:600;white-space:nowrap}.live .dot{width:8px;height:8px;border-radius:50%;background:#22c55e;animation:pulse 2s infinite}@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(34,197,94,.5)}70%{box-shadow:0 0 0 7px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}.card{position:relative;border:1px solid rgba(255,255,255,.08);border-radius:20px;padding:1.7rem 1.85rem;margin-bottom:1.5rem;background:linear-gradient(160deg,rgba(255,255,255,.035),rgba(255,255,255,.006));overflow:hidden;opacity:0;transform:translateY(14px);animation:rise .55s cubic-bezier(.2,.7,.2,1) forwards}@keyframes rise{to{opacity:1;transform:none}}.card::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:var(--acc)}.card::after{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:var(--acc);opacity:.07;filter:blur(22px)}.chead{display:flex;align-items:center;gap:1rem;margin-bottom:1.5rem;flex-wrap:wrap;position:relative;z-index:1}.logo{max-height:38px;max-width:180px;width:auto}.nm{font-size:1.3rem;font-weight:700}.kind{font-size:.58rem;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#0a0d0a;background:var(--acc);padding:.28rem .6rem;border-radius:999px}.until{margin-left:auto;font-size:.74rem;color:#8b9490}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:1.1rem;margin-bottom:1.4rem;position:relative;z-index:1}@media(max-width:640px){.stats{grid-template-columns:repeat(2,1fr)}.head h1{font-size:1.7rem}}.stat .num{font-size:2.05rem;font-weight:800;letter-spacing:-1px;font-variant-numeric:tabular-nums;line-height:1}.stat .lbl{font-size:.66rem;text-transform:uppercase;letter-spacing:1px;color:#8b9490;margin-top:.4rem}.chg{display:inline-block;font-size:.66rem;font-weight:700;margin-top:.35rem}.chg.up{color:#4ade80}.chg.down{color:#f87171}.chg.flat{color:#6b7280}.chart{display:block;width:100%;height:88px;margin:.25rem 0 0}.foot{margin-top:1.1rem;font-size:.74rem;color:#6b7280;position:relative;z-index:1}.empty{text-align:center;color:#8b9490;padding:5rem 0;font-size:1rem}</style></head><body><div class="wrap"><div class="head"><div><h1>Featured Performance</h1><div class="sub">Live across the homepage banner, brands rail, and featured page. Impressions count once per visitor session; clicks count every tap.</div></div><div class="live"><span class="dot"></span><span id="upd">connecting</span></div></div><div id="app"><div class="empty">Loading</div></div></div><script>(function(){var first=true;function f(n){return (Number(n)||0).toLocaleString();}function chg(p){if(!p)return '<span class="chg flat">no change vs prior 7d</span>';var up=p>0;return '<span class="chg '+(up?'up':'down')+'">'+(up?String.fromCharCode(9650)+' ':String.fromCharCode(9660)+' ')+Math.abs(p)+'% vs prior 7d</span>';}function area(vals,acc){var w=600,h=88,max=1,i;for(i=0;i<vals.length;i++){if(vals[i]>max)max=vals[i];}var n=vals.length||1;var line='';for(i=0;i<vals.length;i++){var x=(n>1?(i/(n-1)):0)*w;var y=h-(vals[i]/max)*(h-12)-6;line+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)+' ';}var ar=line+'L'+w+' '+h+' L0 '+h+' Z';var id='g'+Math.floor(Math.random()*1e6);return '<svg class="chart" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+acc+'" stop-opacity="0.45"/><stop offset="1" stop-color="'+acc+'" stop-opacity="0"/></linearGradient></defs><path d="'+ar+'" fill="url(#'+id+')"/><path d="'+line+'" fill="none" stroke="'+acc+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></svg>';}function tile(lbl,val,ch,suf){return '<div class="stat"><div class="num" data-to="'+val+'"'+(suf?' data-suf="'+suf+'"':'')+'>0'+(suf||'')+'</div><div class="lbl">'+lbl+'</div>'+(ch===null?'':chg(ch))+'</div>';}function fmt(v,suf){return (suf?(Math.round(v*10)/10):Math.round(v)).toLocaleString()+suf;}function setNum(el){var to=parseFloat(el.getAttribute('data-to'))||0;el.textContent=fmt(to,el.getAttribute('data-suf')||'');}function anim(el){var to=parseFloat(el.getAttribute('data-to'))||0;var suf=el.getAttribute('data-suf')||'';var dur=950,st=null,done=false;function fin(){if(done)return;done=true;el.textContent=fmt(to,suf);}function tk(ts){if(done)return;if(!st)st=ts;var t=Math.min(1,(ts-st)/dur);var e=1-Math.pow(1-t,3);el.textContent=fmt(to*e,suf);if(t<1)requestAnimationFrame(tk);else fin();}requestAnimationFrame(tk);setTimeout(fin,dur+320);}function render(d){var app=document.getElementById('app');var ps=(d&&d.partners)||[];if(!ps.length){app.innerHTML='<div class="empty">No featured partners active right now.</div>';return;}var html='',i;for(i=0;i<ps.length;i++){var p=ps[i];var acc=p.accent||'#22c55e';var brand=p.logo?'<img class="logo" src="'+p.logo+'" alt="'+p.name+'">':'<span class="nm">'+p.name+'</span>';var until=p.valid_until?'<span class="until">Featured until '+p.valid_until.slice(0,10)+'</span>':'';var ctr=p.m7.impressions?Math.round((p.m7.clicks/p.m7.impressions)*1000)/10:0;html+='<div class="card" style="--acc:'+acc+';animation-delay:'+(i*0.09)+'s"><div class="chead">'+brand+'<span class="kind">'+p.kind+' '+String.fromCharCode(183)+' Featured</span>'+until+'</div><div class="stats">'+tile('Impressions 7d',p.m7.impressions,p.m7.impressions_chg,'')+tile('Clicks 7d',p.m7.clicks,p.m7.clicks_chg,'')+tile('Click rate',ctr,null,'%')+tile('Page views 7d',p.m7.views,p.m7.views_chg,'')+'</div>'+area(p.series.views,acc)+'<div class="foot">30-day page-view trend '+String.fromCharCode(183)+' all time: '+f(p.totals.impressions)+' impressions, '+f(p.totals.clicks)+' clicks, '+f(p.totals.views)+' page views</div></div>';}app.innerHTML=html;var ns=app.querySelectorAll('.num[data-to]');for(i=0;i<ns.length;i++){if(first)anim(ns[i]);else setNum(ns[i]);}first=false;}function load(){fetch('/stats/featured?json=1',{cache:'no-store'}).then(function(r){return r.json();}).then(function(d){render(d);document.getElementById('upd').textContent='live '+String.fromCharCode(183)+' updated just now';}).catch(function(){document.getElementById('upd').textContent='offline';});}load();setInterval(load,45000);})();</script></body></html>`;

async function handleFeaturedStats(env, cors, url) {
  if (url && url.searchParams.get('json') === '1') {
    const data = await computeFeaturedData(env);
    return new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=20', ...cors } });
  }
  return new Response(DASHBOARD_HTML, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=120', ...cors } });
}

// ─── /stats/:slug ────────────────────────────────────────────────────────────
// Public GET endpoint. Returns aggregate analytics for one dispensary:
//   - lifetime totals (views, outbound clicks)
//   - last 7 days + % change vs prior 7
//   - last 30 days as a daily series
// Data exposed is anonymous aggregate counts only — same in character as a
// shop's own Google Business profile visibility. Cached for 60s at the edge
// so a refresh storm on a popular page can't hammer KV.
async function handlePublicStats(env, cors, slug) {
  const id = String(slug || '').replace(/[^a-z0-9-]/gi, '').toLowerCase();
  if (!id) {
    return new Response(JSON.stringify({ error: 'missing slug' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...cors },
    });
  }

  const stats = await fetchDispensaryStats(env, id);

  const today = new Date();
  const series = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    const row = stats.daily[key] || {};
    series.push({
      date: key,
      view: row.view || 0,
      outbound: row.outbound || 0,
    });
  }

  const last7 = series.slice(-7);
  const prev7 = series.slice(-14, -7);
  const sum = (arr, k) => arr.reduce((s, x) => s + (x[k] || 0), 0);
  const pct = (a, b) => (b === 0 ? (a > 0 ? 100 : 0) : Math.round(((a - b) / b) * 100));

  // Earliest date in daily keys — when this shop started being tracked.
  const dailyKeys = Object.keys(stats.daily || {}).sort();
  const trackingStarted = dailyKeys.length ? dailyKeys[0] : null;

  return new Response(JSON.stringify({
    dispensary_id: id,
    totals: {
      view: stats.totals.view || 0,
      outbound: stats.totals.outbound || 0,
      featured_view: stats.totals.featured_view || 0,
      featured_click: stats.totals.featured_click || 0,
    },
    last_7_days: {
      view: sum(last7, 'view'),
      outbound: sum(last7, 'outbound'),
      featured_view: sum(last7, 'featured_view'),
      featured_click: sum(last7, 'featured_click'),
      view_change_pct: pct(sum(last7, 'view'), sum(prev7, 'view')),
      outbound_change_pct: pct(sum(last7, 'outbound'), sum(prev7, 'outbound')),
    },
    series_30d: series,
    tracking_started: trackingStarted,
    generated_at: new Date().toISOString(),
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=60',
      ...cors,
    },
  });
}

// ─── /stats/list?slugs=a,b,c ────────────────────────────────────────────────
// Lightweight bulk endpoint used by the homepage Shop Rotation and the
// detail-page "More shops to explore" widget. Returns last-7-day view counts
// and lifetime totals for each requested slug, in one round trip.
//
// Capped at 200 slugs per call to keep any single request bounded. KV reads
// are parallelized with Promise.all. The Cache-Control header gives a 5-min
// edge cache, so bursts hit CF's cache rather than KV.
async function handlePublicStatsList(request, env, cors) {
  const url = new URL(request.url);
  const raw = url.searchParams.get('slugs') || '';
  const slugs = Array.from(new Set(
    raw.split(',')
      .map(s => s.trim().replace(/[^a-z0-9-]/gi, '').toLowerCase())
      .filter(Boolean)
  )).slice(0, 200);

  if (slugs.length === 0) {
    return new Response(JSON.stringify({ shops: [], generated_at: new Date().toISOString() }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...cors },
    });
  }

  const today = new Date();
  const windowStart = new Date(today);
  windowStart.setUTCDate(windowStart.getUTCDate() - 6);
  const inWindow = (dateStr) => dateStr >= windowStart.toISOString().slice(0, 10);

  const rows = await Promise.all(slugs.map(async (slug) => {
    const v = await env.TCC_OVERRIDES.get(`stats:${slug}`, { type: 'json' });
    const daily = (v && v.daily) || {};
    let view7 = 0, outbound7 = 0;
    for (const date of Object.keys(daily)) {
      if (inWindow(date)) {
        view7 += daily[date].view || 0;
        outbound7 += daily[date].outbound || 0;
      }
    }
    return {
      slug,
      view_7d: view7,
      outbound_7d: outbound7,
      view_total: (v && v.totals && v.totals.view) || 0,
    };
  }));

  return new Response(JSON.stringify({ shops: rows, generated_at: new Date().toISOString() }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=300',
      ...cors,
    },
  });
}

// ─── /dashboard ──────────────────────────────────────────────────────────────
// Per-dispensary analytics. For v1 gated by ADMIN_TOKEN — once we have paying
// subs we'll generate per-dispensary HMAC tokens at checkout and email them.
function handleDispensaryDashboardPage(request, env) {
  if (!verifyAdminToken(request, env)) {
    return new Response('Unauthorized', { status: 401, headers: { 'Content-Type': 'text/plain' } });
  }
  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').replace(/[^a-z0-9-]/gi, '').toLowerCase();
  if (!id) {
    return new Response('Missing ?id=<dispensary-slug>', { status: 400, headers: { 'Content-Type': 'text/plain' } });
  }
  return new Response(renderDispensaryDashboardHTML(id), {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function handleDispensaryDashboardData(request, env, cors) {
  if (!verifyAdminToken(request, env)) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...cors },
    });
  }
  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').replace(/[^a-z0-9-]/gi, '').toLowerCase();
  if (!id) {
    return new Response(JSON.stringify({ error: 'missing id' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...cors },
    });
  }

  const [stats, overrideRaw] = await Promise.all([
    fetchDispensaryStats(env, id),
    env.TCC_OVERRIDES.get(`tier:${id}`, { type: 'json' }),
  ]);

  // Build last-30-day series
  const today = new Date();
  const series = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    const row = stats.daily[key] || {};
    series.push({
      date: key,
      view: row.view || 0,
      outbound: row.outbound || 0,
      search_hit: row.search_hit || 0,
    });
  }

  const last7 = series.slice(-7);
  const prev7 = series.slice(-14, -7);
  const sum = (arr, k) => arr.reduce((s, x) => s + (x[k] || 0), 0);
  const pct = (a, b) => (b === 0 ? (a > 0 ? 100 : 0) : Math.round(((a - b) / b) * 100));

  return new Response(JSON.stringify({
    dispensary_id: id,
    tier: (overrideRaw && overrideRaw.tier) || 'free',
    totals: stats.totals,
    last_7_days: {
      view: sum(last7, 'view'),
      outbound: sum(last7, 'outbound'),
      search_hit: sum(last7, 'search_hit'),
      view_change_pct: pct(sum(last7, 'view'), sum(prev7, 'view')),
      outbound_change_pct: pct(sum(last7, 'outbound'), sum(prev7, 'outbound')),
    },
    series_30d: series,
    generated_at: new Date().toISOString(),
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors },
  });
}

function renderDispensaryDashboardHTML(id) {
  const safeId = id.replace(/[^a-z0-9-]/gi, '');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Your Dashboard · Twin City Cannabis</title>
<meta name="robots" content="noindex, nofollow">
<style>
  :root { --bg:#0a1410; --panel:#0f1d17; --border:rgba(255,255,255,.08); --text:#f5f6f8; --dim:#8b909a; --accent:#22c55e; --gold:#eab308; --warn:#f59e0b; --danger:#ef4444; }
  * { box-sizing:border-box }
  body { background:var(--bg); color:var(--text); font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif; margin:0; line-height:1.5 }
  header { padding:1.2rem 1.5rem; border-bottom:1px solid var(--border); position:sticky; top:0; background:rgba(10,20,16,.92); backdrop-filter:blur(10px); z-index:10 }
  header .wrap { max-width:1100px; margin:0 auto; display:flex; justify-content:space-between; align-items:center }
  header .brand { font-size:.95rem; font-weight:700 }
  header .brand span { color:var(--accent) }
  header .id { color:var(--dim); font-size:.82rem; font-variant-numeric:tabular-nums }
  main { max-width:1100px; margin:0 auto; padding:1.5rem }
  h1 { font-size:1.7rem; margin:0 0 .3rem; letter-spacing:-.4px }
  .sub { color:var(--dim); margin-bottom:2rem; font-size:.9rem }
  .tier { display:inline-block; padding:.18rem .6rem; font-size:.7rem; font-weight:700; text-transform:uppercase; letter-spacing:1.2px; border-radius:4px; margin-left:.6rem }
  .tier.featured { background:rgba(34,197,94,.12); color:var(--accent) }
  .tier.premium { background:rgba(234,179,8,.15); color:var(--gold) }
  .tier.free { background:rgba(139,144,154,.15); color:var(--dim) }
  .stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:1rem; margin-bottom:2rem }
  .stat { background:var(--panel); border:1px solid var(--border); border-radius:12px; padding:1.2rem 1.3rem }
  .stat .label { color:var(--dim); font-size:.7rem; text-transform:uppercase; letter-spacing:1.2px; font-weight:700 }
  .stat .value { font-size:2rem; font-weight:800; letter-spacing:-.02em; line-height:1.1; margin-top:.3rem; font-variant-numeric:tabular-nums }
  .stat .accent { color:var(--accent) }
  .stat .sub { color:var(--dim); font-size:.8rem; margin-top:.25rem }
  .stat .trend { font-size:.78rem; font-weight:700; margin-top:.3rem }
  .trend.up { color:var(--accent) }
  .trend.down { color:var(--warn) }
  .trend.flat { color:var(--dim) }
  section { background:var(--panel); border:1px solid var(--border); border-radius:12px; padding:1.4rem 1.5rem; margin-bottom:1.5rem }
  section h2 { margin:0 0 1rem; font-size:.85rem; color:var(--dim); text-transform:uppercase; letter-spacing:1.5px; font-weight:700 }
  .chart-wrap { position:relative; height:220px; margin-top:.5rem }
  svg { width:100%; height:100%; display:block }
  .legend { display:flex; gap:1.5rem; margin-top:1rem; font-size:.85rem; color:var(--dim); flex-wrap:wrap }
  .legend-dot { display:inline-block; width:10px; height:10px; border-radius:50%; margin-right:.4rem; vertical-align:middle }
  .empty { color:var(--dim); text-align:center; padding:2rem; font-size:.9rem }
  .tip { background:rgba(234,179,8,.05); border:1px solid rgba(234,179,8,.2); border-radius:10px; padding:1rem 1.2rem; margin:1rem 0; font-size:.9rem; color:#fbd38d }
  footer { text-align:center; color:var(--dim); font-size:.75rem; padding:2rem; border-top:1px solid var(--border); margin-top:2rem }
  footer a { color:var(--accent) }
  .err { color:var(--danger); padding:1rem; background:rgba(239,68,68,.08); border-radius:8px; margin:1rem 0 }
</style>
</head>
<body>
<header>
  <div class="wrap">
    <div class="brand">Twin City <span>Cannabis</span> · Dashboard</div>
    <div class="id" id="meta">loading…</div>
  </div>
</header>
<main id="root">loading…</main>
<footer>
  Internal preview · data updates in real time<br>
  <a href="/">Main site</a>
</footer>
<script>
const DISPENSARY_ID = ${JSON.stringify(safeId)};
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function trendEl(pct) {
  if (pct === 0) return '<span class="trend flat">no change vs prior week</span>';
  const up = pct > 0;
  return '<span class="trend ' + (up ? 'up' : 'down') + '">' + (up ? '&uarr; +' : '&darr; ') + Math.abs(pct) + '% vs prior week</span>';
}

function renderChart(series) {
  if (!series || !series.length) return '<div class="empty">No data yet.</div>';
  const W = 900, H = 220, P = 30;
  const maxY = Math.max(1, ...series.flatMap(d => [d.view, d.outbound]));
  const xStep = (W - P * 2) / (series.length - 1);
  const yOf = (v) => H - P - (v / maxY) * (H - P * 2);
  const xOf = (i) => P + i * xStep;
  const path = (key) => series.map((d, i) => (i === 0 ? 'M' : 'L') + xOf(i).toFixed(1) + ' ' + yOf(d[key]).toFixed(1)).join(' ');
  const gridY = [0, 0.5, 1].map(p => {
    const y = H - P - p * (H - P * 2);
    return '<line x1="' + P + '" y1="' + y + '" x2="' + (W - P) + '" y2="' + y + '" stroke="rgba(255,255,255,.05)" />';
  }).join('');
  const xLabels = series.filter((_, i) => i % 5 === 0).map((d, i, arr) => {
    const idx = series.indexOf(d);
    return '<text x="' + xOf(idx) + '" y="' + (H - 8) + '" fill="rgba(255,255,255,.4)" font-size="10" text-anchor="middle">' + d.date.slice(5) + '</text>';
  }).join('');
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' +
    gridY +
    '<path d="' + path('view') + '" fill="none" stroke="#22c55e" stroke-width="2" />' +
    '<path d="' + path('outbound') + '" fill="none" stroke="#eab308" stroke-width="2" />' +
    xLabels +
    '</svg>';
}

async function load() {
  const key = new URLSearchParams(location.search).get('key');
  if (!key) { $('#root').innerHTML = '<div class="err">Missing ?key= in URL</div>'; return; }
  try {
    const r = await fetch('/dashboard/data?id=' + encodeURIComponent(DISPENSARY_ID) + '&key=' + encodeURIComponent(key), { cache: 'no-store' });
    if (!r.ok) { $('#root').innerHTML = '<div class="err">' + r.status + ' — check your token or dispensary id</div>'; return; }
    const d = await r.json();
    render(d);
    $('#meta').textContent = 'id: ' + DISPENSARY_ID + ' · updated ' + new Date(d.generated_at).toLocaleTimeString();
  } catch (e) {
    $('#root').innerHTML = '<div class="err">' + esc(e.message) + '</div>';
  }
}

function render(d) {
  const w = d.last_7_days || {};
  const totals = d.totals || {};
  $('#root').innerHTML = \`
    <h1>Your Twin City Cannabis listing<span class="tier \${esc(d.tier)}">\${esc(d.tier)}</span></h1>
    <div class="sub">Stats for <strong>\${esc(d.dispensary_id)}</strong>. Data captured server-side, no cookies.</div>

    <div class="stats">
      <div class="stat">
        <div class="label">Listing views (7d)</div>
        <div class="value accent">\${w.view || 0}</div>
        <div class="sub">\${totals.view || 0} all-time</div>
        \${trendEl(w.view_change_pct || 0)}
      </div>
      <div class="stat">
        <div class="label">Clicks to your site (7d)</div>
        <div class="value accent">\${w.outbound || 0}</div>
        <div class="sub">\${totals.outbound || 0} all-time</div>
        \${trendEl(w.outbound_change_pct || 0)}
      </div>
      <div class="stat">
        <div class="label">Appearances in search (7d)</div>
        <div class="value">\${w.search_hit || 0}</div>
        <div class="sub">\${totals.search_hit || 0} all-time</div>
      </div>
      <div class="stat">
        <div class="label">Click-through rate</div>
        <div class="value">\${w.view ? Math.round((w.outbound / w.view) * 100) : 0}%</div>
        <div class="sub">of viewers visit your site</div>
      </div>
    </div>

    <section>
      <h2>Last 30 days</h2>
      <div class="chart-wrap">\${renderChart(d.series_30d)}</div>
      <div class="legend">
        <span><span class="legend-dot" style="background:#22c55e"></span>Listing views</span>
        <span><span class="legend-dot" style="background:#eab308"></span>Clicks to your site</span>
      </div>
    </section>

    \${d.tier === 'free' ? '<div class="tip"><strong>&#11088; Upgrade to Featured</strong> to boost your listing visibility and add monthly email reports.</div>' : ''}

    <section>
      <h2>What's measured</h2>
      <div style="color:var(--dim);font-size:.88rem;line-height:1.7">
        <div><strong style="color:var(--text)">Listing views</strong> — every time a shopper opens your dispensary detail page.</div>
        <div><strong style="color:var(--text)">Clicks to your site</strong> — outbound clicks from your listing to your official website or menu.</div>
        <div><strong style="color:var(--text)">Search appearances</strong> — your listing showed up in a search result.</div>
        <div><strong style="color:var(--text)">Click-through rate</strong> — share of viewers who then clicked through to your site.</div>
      </div>
    </section>\`;
}

load();
setInterval(load, 60000);
</script>
</body>
</html>`;
}

// ─── /reports/monthly ────────────────────────────────────────────────────────
// Returns an email-ready HTML report for a given dispensary. Skeleton for now —
// will be triggered by monthly cron once Stripe verifies + subs exist.
async function handleMonthlyReport(request, env) {
  if (!verifyAdminToken(request, env)) {
    return new Response('Unauthorized', { status: 401, headers: { 'Content-Type': 'text/plain' } });
  }
  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').replace(/[^a-z0-9-]/gi, '').toLowerCase();
  if (!id) {
    return new Response('Missing ?id=', { status: 400, headers: { 'Content-Type': 'text/plain' } });
  }

  const stats = await fetchDispensaryStats(env, id);
  const today = new Date();
  const start = new Date(today); start.setUTCDate(today.getUTCDate() - 29);
  let monthViews = 0, monthOutbound = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date(start); d.setUTCDate(start.getUTCDate() + i);
    const k = d.toISOString().slice(0, 10);
    const row = stats.daily[k] || {};
    monthViews += row.view || 0;
    monthOutbound += row.outbound || 0;
  }
  const ctr = monthViews ? Math.round((monthOutbound / monthViews) * 100) : 0;

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Your TCC Monthly Report</title></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;background:#0a1410;color:#f5f6f8;margin:0;padding:2rem">
<div style="max-width:600px;margin:0 auto;background:#0f1d17;border-radius:12px;padding:2rem;border:1px solid rgba(255,255,255,.08)">
  <div style="color:#22c55e;font-size:.75rem;font-weight:700;letter-spacing:2px;margin-bottom:.5rem">TWIN CITY CANNABIS · MONTHLY REPORT</div>
  <h1 style="margin:0 0 .3rem">${id}</h1>
  <div style="color:#8b909a;margin-bottom:2rem">${start.toISOString().slice(0, 10)} → ${today.toISOString().slice(0, 10)}</div>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:2rem">
    <div style="background:rgba(34,197,94,.08);border:1px solid rgba(34,197,94,.25);border-radius:10px;padding:1.2rem">
      <div style="color:#8b909a;font-size:.75rem;text-transform:uppercase;letter-spacing:1.2px;font-weight:700">Listing views</div>
      <div style="font-size:2rem;font-weight:800;color:#22c55e">${monthViews}</div>
    </div>
    <div style="background:rgba(234,179,8,.08);border:1px solid rgba(234,179,8,.25);border-radius:10px;padding:1.2rem">
      <div style="color:#8b909a;font-size:.75rem;text-transform:uppercase;letter-spacing:1.2px;font-weight:700">Clicks to your site</div>
      <div style="font-size:2rem;font-weight:800;color:#eab308">${monthOutbound}</div>
    </div>
  </div>

  <div style="padding:1.2rem;background:rgba(255,255,255,.03);border-radius:10px;margin-bottom:1.5rem">
    <div style="color:#8b909a;font-size:.85rem;margin-bottom:.3rem">Click-through rate</div>
    <div style="font-size:1.4rem;font-weight:700">${ctr}%</div>
    <div style="color:#8b909a;font-size:.8rem;margin-top:.3rem">${monthOutbound} of ${monthViews} viewers clicked through to your website.</div>
  </div>

  <p style="color:#b8bcc4;font-size:.9rem;line-height:1.6">Want more detail? <a href="https://dashboard.twincitycannabis.com/dashboard?id=${id}" style="color:#22c55e">View your live dashboard &rarr;</a></p>

  <hr style="border:none;border-top:1px solid rgba(255,255,255,.08);margin:2rem 0">
  <p style="color:#8b909a;font-size:.78rem;line-height:1.5">Twin City Cannabis · Real prices, real reviews, every Twin Cities dispensary.<br>You received this because ${id} is subscribed to Twin City Cannabis.</p>
</div>
</body></html>`;

  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
