import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../cloudflare/worker.js';

const kitOrigin = 'https://api.kit.com';
const smokeEmail = 'smoke-test@twincitycannabis.com';
const email = 'applicant@example.test';
const smokeKey = 'smoke:contact:jobalert';

function setup(t, replies = [], extraEnv = {}) {
  const calls = [];
  const kv = new Map();
  const env = {
    TCC_JOBS_KIT_KEY: 'test-jobs-key',
    KIT_API_KEY: 'test-leads-key',
    TCC_OVERRIDES: {
      get: async (key) => kv.get(key),
      put: async (key, value) => kv.set(key, value)
    },
    ...extraEnv
  };
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push({ url: new URL(url), ...init });
    const reply = replies.shift();
    assert.ok(reply, 'Unexpected network call');
    const [status, result] = reply;
    return new Response(JSON.stringify(result), { status });
  });
  function post(body = { email, adult: true }) {
    const request = new Request('https://dashboard.twincitycannabis.com/jobs/alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.10' },
      body: JSON.stringify(body)
    });
    return worker.fetch(request, env, {});
  }
  return { calls, kv, post };
}

const tagReply = [200, { tags: [{ id: 30, name: 'tcc-jobs' }] }];
const subReply = (status) => [status, { subscriber: { id: 52 } }];

test('new and repeated signups use the existing tag and the upsert response ID', async (t) => {
  const { calls, post } = setup(t, [
    tagReply, subReply(201), [201, {}],
    tagReply, subReply(200), [200, {}]
  ]);
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await post({ email: ' APPLICANT@example.test ', adult: true });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  }
  for (let i = 0; i < calls.length; i += 3) {
    assert.deepEqual(calls.slice(i, i + 3).map(({ method, url }) => [method, url.origin, url.pathname]), [
      ['GET', kitOrigin, '/v4/tags'],
      ['POST', kitOrigin, '/v4/subscribers'],
      ['POST', kitOrigin, '/v4/tags/30/subscribers/52']
    ]);
    assert.deepEqual(JSON.parse(calls[i + 1].body), { email_address: email });
    assert.deepEqual(JSON.parse(calls[i + 2].body), {});
  }
  for (const call of calls) assert.equal(call.headers['X-Kit-Api-Key'], 'test-jobs-key');
});

test('smoke verifies a paginated existing tag with reads only and stamps success', async (t) => {
  const { calls, kv, post } = setup(t, [
    [200, { tags: [{ id: 3, name: 'tcc-jobs-old' }], pagination: { has_next_page: true, end_cursor: 'next+/=' } }],
    tagReply
  ]);
  const res = await post({ email: smokeEmail, adult: true });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, smoke: true, kit_verified: true });
  assert.ok(Number.isFinite(Date.parse(kv.get(smokeKey))));
  assert.deepEqual(calls.map(({ method, url }) => [method, url.pathname, url.searchParams.get('after')]), [
    ['GET', '/v4/tags', null],
    ['GET', '/v4/tags', 'next+/=']
  ]);
  assert.ok(calls.every((call) => !call.body && call.headers['X-Kit-Api-Key'] === 'test-jobs-key'));
});

test('missing, denied and malformed tag reads block both writes and smoke success', async (t) => {
  const { calls, kv, post } = setup(t, [
    [401, { errors: ['denied'] }],
    [200, { tags: [{ id: 8, name: 'wrong-tag' }] }],
    [200, { tags: [{ id: 'unknown', name: 'tcc-jobs' }] }]
  ]);
  for (const target of [smokeEmail, email, email]) {
    const res = await post({ email: target, adult: true });
    assert.equal(res.status, 500);
    assert.equal((await res.json()).ok, false);
  }
  assert.ok(calls.every((call) => call.method === 'GET'));
  assert.equal(kv.has(smokeKey), false);
});

test('tag failure is retriable without recreating a subscriber or another tag', async (t) => {
  const { calls, post } = setup(t, [tagReply, subReply(201), [429, {}], tagReply, subReply(200), [201, {}]]);
  assert.equal((await post()).status, 500);
  assert.equal((await post()).status, 200);
  assert.equal(calls[2].url.pathname, '/v4/tags/30/subscribers/52');
  assert.equal(calls[5].url.pathname, calls[2].url.pathname);
});

test('an invalid subscriber response cannot cause a tag write', async (t) => {
  const { calls, post } = setup(t, [tagReply, [200, { subscriber: {} }]]);
  assert.equal((await post()).status, 500);
  assert.equal(calls.length, 2);
});

test('validation and missing jobs key stop before network; leads key does not substitute', async (t) => {
  const { calls, post } = setup(t, [], { TCC_JOBS_KIT_KEY: undefined });
  assert.equal((await post(null)).status, 400);
  assert.equal((await post({ email, adult: false })).status, 400);
  assert.equal((await post()).status, 500);
  assert.equal((await post({ email: smokeEmail, adult: true })).status, 500);
  assert.equal(calls.length, 0);
});

test('smoke reads are included in the existing request rate limit', async (t) => {
  const { calls, kv, post } = setup(t);
  kv.set('rl:jobalert:192.0.2.10', '5');
  assert.equal((await post({ email: smokeEmail, adult: true })).status, 429);
  assert.equal((await post()).status, 429);
  assert.equal(calls.length, 0);
});
