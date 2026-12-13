'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const menuPath = path.join(__dirname, '../js/store_menus.js');
const serverMenus = require(menuPath);
const menuScript = fs.readFileSync(menuPath, 'utf8');
const fiveD = '5d-dispensary-llc';
const verifiedAt = Date.parse('2026-12-13T12:13:16-06:00');
const loadedAt = Date.parse('2026-12-13T18:15:00Z');
const expiresAt = verifiedAt + 24 * 60 * 60 * 1000;

function placeholder(slug) {
    const markup = serverMenus.html(slug);
    assert.match(markup, new RegExp(`data-tcc-store-prices="${slug}" hidden></div>`));
    return {
        innerHTML: '',
        hidden: true,
        getAttribute: (attribute) => attribute === 'data-tcc-store-prices' ? slug : null,
        set textContent(value) {
            this.innerHTML = value;
        },
    };
}

function loadBrowser({
    now = loadedAt,
    readyState = 'complete',
    placeholders = [placeholder(fiveD)],
    script = menuScript,
    fetch,
    location,
} = {}) {
    const timers = new Map();
    const events = new Map();
    let timerId = 0;

    class BrowserDate extends Date {
        static now() {
            return now;
        }
    }

    const window = {
        fetch,
        location,
        document: {
            readyState,
            addEventListener: (event, listener) => events.set(event, listener),
            querySelectorAll(selector) {
                assert.equal(selector, '[data-tcc-store-prices]');
                return placeholders;
            },
        },
        addEventListener: (event, listener) => events.set(event, listener),
        clearTimeout: (id) => timers.delete(id),
        setTimeout(listener, delay) {
            const id = ++timerId;
            timers.set(id, { listener, due: now + delay });
            return id;
        },
    };

    vm.runInNewContext(script, { window, Date: BrowserDate }, { filename: menuPath });

    return {
        menus: window.TCCStoreMenus,
        placeholders,
        timers,
        advanceTo(timestamp, runTimers = true) {
            now = timestamp;
            if (!runTimers) return;

            for (const [id, timer] of [...timers]) {
                if (timer.due <= now) {
                    timers.delete(id);
                    timer.listener();
                }
            }
        },
        dispatch(event) {
            assert.ok(events.has(event), `${event} listener was installed`);
            events.get(event)();
        },
    };
}

test('only the eligible stores have HTTPS menu links and price-free static markup', () => {
    assert.equal(serverMenus.ids.length, 49);
    assert.equal(new Set(serverMenus.ids).size, 49);
    for (const slug of serverMenus.ids) {
        const menu = serverMenus.get(slug);
        const { protocol, username, password, search, hash } = new URL(menu.url);
        assert.deepEqual([protocol, username, password, search, hash], ['https:', '', '', '', '']);
        assert.match(menu.label, /^(?:View (?:store|flower) menu|Menu on (?:Weedmaps|Leafly))$/);

        const markup = serverMenus.html(slug);
        assert.ok(markup.includes(`href="${menu.url}">${menu.label}</a>`));
        placeholder(slug);
        assert.doesNotMatch(markup, /Example prices|\$\d|<time|<li>/);
    }
    assert.equal(serverMenus.get('legacy-cannabis-duluth').label, 'View flower menu');
    assert.equal(serverMenus.get('minne-organix').label, 'View store menu');
    assert.equal(serverMenus.get('constructor'), null);
    assert.equal(serverMenus.html('unknown-store'), '');
    assert.equal(serverMenus.html('<img>'), '');
    assert.doesNotThrow(() => serverMenus.refresh());
});

function settle() {
    return new Promise(resolve => setImmediate(resolve));
}

const source = serverMenus.get(fiveD).url;
const row = { name: '<Flower & leaf>', size: '3.5 g', category: 'Flower', cents: 2000, tax: 'before tax' };
const checkedAt = '2026-12-13T12:14:00-06:00';
const feed = (value = {}, disabled = []) => ({
    ok: true,
    json: async () => ({
        version: 1, disabled,
        shops: { [fiveD]: { url: source, checkedAt, rows: [row], ...value } },
    }),
});

test('shop-only feed requests render validated partial prices and a native disclosure', async () => {
    const requests = [];
    const targets = [];
    const browser = loadBrowser({
        placeholders: targets,
        fetch: async (url, options) => {
            requests.push([url, { ...options }]);
            return feed({ rows: [
                row, row, row, row, row,
                { ...row, tax: 'tax included' }, { ...row, tax: 'unknown' },
                { ...row, size: '' }, { ...row, cents: 20.5 }, { ...row, tax: 'unsupported' },
            ] });
        },
    });
    await settle();
    assert.equal(requests.length, 0);
    const target = placeholder(fiveD);
    targets.push(target);
    browser.menus.refresh();
    await settle();

    assert.deepEqual(requests, [['/store-prices.json', { cache: 'no-store', credentials: 'omit' }]]);
    assert.equal(target.hidden, false);
    assert.match(target.innerHTML, /Partial store prices/);
    assert.match(target.innerHTML, /Checked Dec 13, 2026, 12:14 PM Central/);
    assert.match(target.innerHTML, /&lt;Flower &amp; leaf&gt;[\s\S]*3\.5 g · Flower[\s\S]*\$20\.00[\s\S]*Before tax/);
    assert.match(target.innerHTML, /<details[^>]*><summary>Show 2 more prices<\/summary>[\s\S]*Tax included[\s\S]*Tax status unavailable/);
    assert.equal(target.innerHTML.match(/<li /g).length, 7);
    assert.doesNotMatch(target.innerHTML, /Example prices|<Flower/);

    browser.advanceTo(Date.parse(checkedAt) + 24 * 60 * 60 * 1000);
    assert.equal(target.hidden, true);
    assert.equal(target.innerHTML, '');
});

test('suppression takes precedence over samples and bad feeds use the existing fallback', async () => {
    const invalidResponses = [
        () => feed({ url: source + '?elsewhere' }),
        () => feed({ checkedAt: '2026-12-12T12:15:00-06:00' }),
        () => feed({ checkedAt: '2026-12-13T12:16:00-06:00' }),
        () => feed({ rows: [{ ...row, cents: '2000' }] }),
        () => ({ ok: false }),
        () => { throw new Error('Offline'); },
    ];
    for (const fetch of invalidResponses) {
        const browser = loadBrowser({ fetch });
        await settle();
        assert.match(browser.placeholders[0].innerHTML, /Example prices/);
    }

    let offline = false;
    const browser = loadBrowser({
        fetch: async () => offline ? { ok: false } : feed({}, [fiveD]),
    });
    assert.equal(browser.placeholders[0].hidden, true);
    await settle();
    assert.equal(browser.placeholders[0].hidden, true);
    offline = true;
    browser.dispatch('visibilitychange');
    await settle();
    assert.equal(browser.placeholders[0].hidden, true);
});

test('visibility expiry and navigation during a shared pending fetch do not show stale prices', async () => {
    let resolve;
    let calls = 0;
    const location = { hash: `#dispensary/${fiveD}` };
    const target = placeholder(fiveD);
    target.closest = () => ({ classList: { contains: () => true } });
    const browser = loadBrowser({
        location,
        placeholders: [target],
        fetch: () => {
            calls++;
            return new Promise(done => { resolve = done; });
        },
    });
    await settle();
    browser.menus.refresh();
    location.hash = '#home';
    browser.dispatch('hashchange');
    browser.dispatch('visibilitychange');
    resolve(feed());
    await settle();
    assert.equal(target.hidden, true);
    assert.equal(calls, 1);

    location.hash = `#dispensary/${fiveD}`;
    browser.menus.refresh();
    assert.match(target.innerHTML, /Partial store prices/);
    browser.advanceTo(Date.parse(checkedAt) + 24 * 60 * 60 * 1000, false);
    browser.dispatch('visibilitychange');
    assert.equal(target.hidden, true);
    assert.equal(target.innerHTML, '');
});

test('deferred browser hydration shows 45 reviewed rows and the relevant caveats', () => {
    const placeholders = serverMenus.ids.map(placeholder);
    const browser = loadBrowser({ readyState: 'loading', placeholders });
    assert.ok(placeholders.every((target) => target.hidden && !target.innerHTML));
    browser.dispatch('DOMContentLoaded');

    const visible = placeholders.filter((target) => !target.hidden);
    assert.equal(visible.length, 15);
    for (const target of visible) {
        assert.equal(target.innerHTML.match(/<li /g).length, 3);
        assert.match(target.innerHTML, /Example prices/);
        assert.match(target.innerHTML, /Checked Dec 13, 2026, (?:3:29 AM|12:13 PM) Central/);
        assert.match(target.innerHTML, /Prices and availability may change/);
    }
    assert.ok(placeholders.filter((target) => target.hidden).every((target) => !target.innerHTML));

    const shown = Object.fromEntries(visible.map((target) => [
        target.getAttribute('data-tcc-store-prices'),
        target.innerHTML,
    ]));
    assert.match(shown[fiveD], /Candy Blues[\s\S]*\$62\.00/);
    assert.match(shown['loonatixz-genetixz'], /Tax included/);
    assert.match(shown['lucid-leaf-2'], /Before tax/);
    assert.match(shown['legacy-cannabis-1'], /Concentrates/);
    assert.match(shown['minne-organix'], /Vapes[\s\S]*Tax status unavailable[\s\S]*&amp;Shine/);
    assert.match(shown['farmer-s-cannabis-company'], /href="https:\/\/shop\.farmerscannabisco\.com\/menu\/categories\/flower\/">Price source/);
});

test('a page left open clears a sample exactly 24 hours after its second check', () => {
    const browser = loadBrowser();
    const [target] = browser.placeholders;
    browser.advanceTo(expiresAt - 1);
    assert.equal(target.hidden, false);
    assert.equal([...browser.timers.values()][0].due, expiresAt);

    browser.advanceTo(expiresAt);
    assert.equal(target.hidden, true);
    assert.equal(target.innerHTML, '');
    assert.equal(browser.timers.size, 0);
});

test('SPA refresh, visibility changes and restored pages respect freshness', () => {
    const target = placeholder(fiveD);
    const placeholders = [];
    const browser = loadBrowser({ placeholders });

    placeholders.push(target);
    browser.menus.refresh();
    assert.equal(target.hidden, false);
    browser.advanceTo(expiresAt, false);
    browser.dispatch('visibilitychange');
    assert.equal(target.hidden, true);
    assert.equal(target.innerHTML, '');

    const restored = loadBrowser();
    restored.advanceTo(expiresAt, false);
    restored.dispatch('pageshow');
    assert.equal(restored.placeholders[0].hidden, true);
});

test('stale, future, malformed, impossible and reversed check dates fail closed', () => {
    const variants = [
        { now: expiresAt },
        { now: verifiedAt - 1 },
        {
            script: menuScript.replaceAll('2026-12-13T12:13:16-06:00', 'not-a-date'),
        },
        {
            now: Date.parse('2026-12-01T10:00:00Z'),
            script: menuScript
                .replace('2026-12-13T02:05:29-06:00', '2026-11-30T02:05:29-06:00')
                .replaceAll('2026-12-13T12:13:16-06:00', '2026-11-31T03:29:16-06:00'),
        },
        {
            script: menuScript.replace('2026-12-13T02:05:29-06:00', '2026-12-13T12:13:17-06:00'),
        },
    ];
    for (const variant of variants) {
        const browser = loadBrowser(variant);
        assert.equal(browser.placeholders[0].hidden, true);
        assert.equal(browser.placeholders[0].innerHTML, '');
        assert.equal(browser.timers.size, 0);
    }
});

test('aliases, uncertain addresses and a seasonal closure do not create menu feeds', () => {
    const ids=['gopher-state-ganja-llc','hastings-consulting-llc','green-grass-llc','high-fidelity',
      'lake-leaf-dispensary-1','mn-roots-alexandria','hometown-grown-dba-mn-roots',
      'litt-dispensaries-llc','lake-of-the-woods-cannabis-company','midway-cannabis'];
    const catalog={dispensaries:ids.map(id=>({id})),products:[{prices:{'high-fidelity':25}}]};
    serverMenus.applyDirectory(catalog,loadedAt);
    const get=id=>catalog.dispensaries.find(d=>d.id===id);
    for(const id of ids.slice(0,3)){
        assert.ok(get(id).storeAlias);
        assert.equal(serverMenus.get(id),null);
    }
    assert.match(get('lake-leaf-dispensary-1').listingNote,/closure/);
    assert.equal(get('lake-leaf-dispensary-1').omitFromMap,true);
    assert.equal(get('lake-of-the-woods-cannabis-company').lat,null);
    assert.match(get('litt-dispensaries-llc').address,/14029/);
    assert.equal(get('midway-cannabis').website,'');
    assert.equal(serverMenus.get('mary-jane-hut'),null);
    assert.equal(serverMenus.get('splitrock-farms-1'),null);
    assert.equal(serverMenus.get('mn-roots-alexandria').url,'https://mnrootsdispensary.com/stores/mn-roots-alexandria');
});
