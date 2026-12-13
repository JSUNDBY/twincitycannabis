const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const origin = 'https://site.test';
const workerSource = readFile(path.join(root, 'sw.js'), 'utf8');
const shellCache = 'tcc-shell-v10';

function sameOriginResponse(body, init) {
    const response = new Response(body, init);
    function markBasic(copy) {
        const clone = copy.clone.bind(copy);
        Object.defineProperties(copy, {
            type: { value: 'basic' },
            clone: { value: () => markBasic(clone()) },
        });
        return copy;
    }
    return markBasic(response);
}

async function setup(network, beforePut = () => {}) {
    const handlers = new Map();
    const requests = [];
    const stores = new Map();
    const cacheKey = input => new URL(input.url || input, origin).href;
    let claimed = false;
    const caches = {
        async open(name) {
            if (!stores.has(name)) stores.set(name, new Map());
            const store = stores.get(name);
            return {
                async match(input) { return store.get(cacheKey(input))?.clone(); },
                async put(input, value) {
                    await beforePut(cacheKey(input));
                    store.set(cacheKey(input), value);
                },
                async delete(input) { return store.delete(cacheKey(input)); },
            };
        },
    };

    vm.runInNewContext(await workerSource, {
        self: {
            location: { origin },
            addEventListener: (name, callback) => handlers.set(name, callback),
            skipWaiting() {},
            clients: { async claim() { claimed = true; } },
        },
        caches,
        fetch: async (input, options) => {
            const url = new URL(cacheKey(input));
            requests.push(url.pathname + url.search);
            return network(url, options);
        },
        URL, Response,
    });

    function dispatch(name, options = {}) {
        const lifetime = [];
        let response;
        handlers.get(name)({
            ...options,
            waitUntil: promise => lifetime.push(promise),
            respondWith: promise => { response = promise; },
        });
        return { response, settled: Promise.all(lifetime) };
    }

    function fetchFromWorker(url, { method = 'GET', cache = 'default', mode = 'same-origin', headers = {} } = {}) {
        return dispatch('fetch', {
            request: { url: new URL(url, origin).href, method, cache, mode, headers: new Headers(headers) },
        });
    }

    return { requests, stores, caches, dispatch, fetchFromWorker, claimed: () => claimed };
}

test('installs the homepage and exact versioned assets from the real shell', async () => {
    let offline = false;
    const html = await readFile(path.join(root, 'index.html'), 'utf8');
    const assets = new Map();
    for (const [, file, hash] of html.matchAll(/(?:src|href)="((?:js|css)\/[^"?]+)\?v=([^"]+)"/g)) {
        const bytes = await readFile(path.join(root, file));
        assert.equal(hash, createHash('sha256').update(bytes).digest('hex').slice(0, 8), file);
        assets.set('/' + file + '?v=' + hash, bytes);
    }
    assert.ok([...assets.keys()].some(url => url.startsWith('/js/data.js?v=')));
    const consent = await readFile(path.join(root, 'consent.js'));
    const consentUrl = '/consent.js?v=' + createHash('sha256').update(consent).digest('hex').slice(0, 8);
    assert.ok(html.includes('src="' + consentUrl + '"'));
    assets.set(consentUrl, consent);
    const sw = await setup(async url => {
        if (offline) throw new Error('offline');
        if (url.pathname === '/') return sameOriginResponse(html);
        const bytes = assets.get(url.pathname + url.search);
        return bytes ? sameOriginResponse(bytes) : sameOriginResponse('asset');
    });

    const cache = await sw.caches.open(shellCache);
    await cache.put('/consent.js', sameOriginResponse('obsolete consent code'));
    await cache.put('/css/styles.css', sameOriginResponse('obsolete styling'));
    await cache.put('/js/app.js?v=old-tab', sameOriginResponse('previous app'));
    const sibling = await sw.caches.open('another-project');
    await sibling.put('/asset.js', sameOriginResponse('unrelated'));
    await sw.dispatch('install').settled;
    await sw.dispatch('activate').settled;

    const requests = sw.requests.slice();
    assert.equal(requests.filter(url => url === '/').length, 1);
    assert.deepEqual(requests.filter(url => /^\/(?:(?:js|css)\/|consent\.js)/.test(url)).sort(), [...assets.keys()].sort());
    assert.equal(sw.claimed(), true);
    assert.equal(await (await sibling.match('/asset.js')).text(), 'unrelated');

    offline = true;
    for (const [url, bytes] of assets) {
        const { response, settled } = sw.fetchFromWorker(url);
        assert.deepEqual(Buffer.from(await (await response).arrayBuffer()), bytes);
        await settled;
    }
    assert.equal(await (await sw.fetchFromWorker('/js/app.js?v=old-tab').response).text(), 'previous app');
    assert.deepEqual(sw.requests, requests);

    for (const url of ['/', '/index.html', '/unvisited/']) {
        const { response } = sw.fetchFromWorker(url, { mode: 'navigate' });
        assert.equal(await (await response).text(), html);
    }
});

test('HTML is network-first and waitUntil keeps cache writes alive', async () => {
    let networkDown = false;
    let release;
    const putGate = new Promise(resolve => { release = resolve; });
    const sw = await setup(async () => {
        if (networkDown) throw new Error('offline');
        return sameOriginResponse('fresh');
    }, async url => {
        if (url.endsWith('/article/')) await putGate;
    });
    const navigation = sw.fetchFromWorker('/article/', { mode: 'navigate' });
    assert.equal(await (await navigation.response).text(), 'fresh');
    const cache = await sw.caches.open(shellCache);
    assert.equal(await cache.match('/article/'), undefined);
    release();
    await navigation.settled;
    networkDown = true;
    assert.equal(await (await sw.fetchFromWorker('/article/', { mode: 'navigate' }).response).text(), 'fresh');
    assert.deepEqual(sw.requests, ['/article/', '/article/']);
});

test('no-store responses and private requests stay out of the cache', async () => {
    const sw = await setup(async () => sameOriginResponse('private', {
        headers: { 'Cache-Control': 'private, no-store' },
    }));
    const cache = await sw.caches.open(shellCache);
    await cache.put('/article/', sameOriginResponse('previously cacheable'));
    await sw.dispatch('install').settled;
    assert.equal(await cache.match('/'), undefined);
    const response = sw.fetchFromWorker('/article/', { mode: 'navigate' });
    assert.equal(await (await response.response).text(), 'private');
    await response.settled;
    assert.equal(await cache.match('/article/'), undefined);

    for (const request of [
        sw.fetchFromWorker('/owner-menu', { mode: 'navigate' }),
        sw.fetchFromWorker('/owner-menu/?token=placeholder', { mode: 'navigate' }),
        sw.fetchFromWorker('/v1/shops'),
        sw.fetchFromWorker('/v1/shops/example/menu'),
        sw.fetchFromWorker('/owner%2Dmenu%2F', { mode: 'navigate' }),
        sw.fetchFromWorker('/api/', { cache: 'no-store' }),
        sw.fetchFromWorker('/api/', { headers: { 'Cache-Control': 'no-store' } }),
        sw.fetchFromWorker('/api/', { headers: { Authorization: 'Bearer placeholder' } }),
        sw.fetchFromWorker('https://external.test/elsewhere', { mode: 'navigate' }),
        sw.fetchFromWorker('/api/', { method: 'POST' }),
    ]) {
        assert.equal(request.response, undefined);
        await request.settled;
    }
    assert.deepEqual(sw.requests, ['/', '/article/']);
});

test('generated featured tracking waits for consent before recording or deduplicating', async () => {
    for (const route of ['brands', 'featured']) {
        const html = await readFile(path.join(root, route, 'index.html'), 'utf8');
        const body = html.match(/function fpTrack\([\s\S]*?catch\(e\)\{\}\}/)?.[0];
        assert.ok(body, route);
        let accepted = false;
        const sent = [], stored = new Map(), ready = [];
        const context = {
            window: {siteConsent: {allowsAnalytics: () => accepted},
                addEventListener: (name, fn) => { if (name === 'tcc-analytics-ready') ready.push(fn); }},
            sessionStorage: {getItem: k => stored.get(k), setItem: (k, v) => stored.set(k, v)},
            fetch: async (url, opts) => sent.push(JSON.parse(opts.body).event),
            _tk: 'mock',
        };
        const track = vm.runInNewContext(body + '; fpTrack', context);
        track('demo', 'featured_view', true);
        track('demo', 'featured_click', false);
        assert.deepEqual(sent, []);
        assert.equal(stored.size, 0);
        accepted = true;
        ready.forEach(fn => fn());
        track('demo', 'featured_view', true);
        track('demo', 'featured_click', false);
        accepted = false;
        track('demo', 'featured_click', false);
        assert.deepEqual(sent, ['featured_view', 'featured_click']);
    }
});
