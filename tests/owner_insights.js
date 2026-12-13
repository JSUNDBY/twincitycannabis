'use strict';
const assert = require('node:assert/strict');
const { menuSnapshot, activitySummary, nextAction } = require('../js/owner_insights');

const now = Date.parse('2026-12-13T02:30:00Z');
const shop = { id: 'tested-shop' };
const other = 'other-shop';
const products = [
    { id: 'ai1', category: 'flower', prices: { [shop.id]: 16, [other]: 18 } },
    { id: 'ai2', category: 'flower', prices: { [shop.id]: 26 } },
    { id: 'ai3h2', category: 'pre-roll', prices: { [shop.id]: 12 } },
    { id: 'ai4h', category: 'edible', prices: { [shop.id]: 0, [other]: 12 } },
    { id: 'ai5', category: 'tincture', prices: { [other]: 5 } },
];
const catalog = { products, menuObserved: { [shop.id]: '2026-12-12T02:30:00Z' } };
const recent = menuSnapshot(shop, { ...catalog, products: products.slice(0, 2) }, now);
const held = menuSnapshot(shop, catalog, now);
const empty = menuSnapshot(shop, { ...catalog, products: products.slice(3) }, now);

assert.equal(recent.count, 2);
assert.equal(recent.status.text, 'Recently observed');
assert.equal(menuSnapshot(shop, {products: products.slice(0, 2), menuObserved: {
    ...catalog.menuObserved, [other]: new Date(now).toISOString()
}}, now).held, true);
assert.equal(held.count, 3);
assert.equal(held.observed, Date.parse(catalog.menuObserved[shop.id]));
assert.equal(held.status.text, 'Earlier prices retained');
assert.deepEqual(held.categories, [['Flower', 2], ['Pre-rolls', 1]]);
assert.equal(empty.count, 0);
assert.equal(empty.observed, null);
assert.equal(empty.held, false);
assert.equal(empty.status.text, 'No prices listed');
assert.equal(menuSnapshot(shop, {
    ...catalog,
    products: products.slice(0, 2),
}, now + 24 * 3600e3).status.text, 'Older snapshot');

for (const value of [undefined, 'invalid', '2027-01-01T00:00:00Z']) {
    const unknown = menuSnapshot(shop, {
        products: products.slice(0, 2),
        menuObserved: { [shop.id]: value },
    }, now);
    assert.equal(unknown.observed, null);
    assert.equal(unknown.status.text, 'Check date unavailable');
    assert.match(nextAction(shop, unknown).href, /^#dispensary\//);
}

assert.equal(nextAction(shop, recent).href, '#dispensary/tested-shop');
assert.equal(nextAction(shop, held).href, '#menu-upload?slug=tested-shop');
assert.equal(nextAction(shop, empty).href, '#menu-upload?slug=tested-shop');
assert.notEqual(nextAction(shop, held).label, nextAction(shop, empty).label);

const week = (last_7_days, id = shop.id) => ({ dispensary_id: id, last_7_days });
const zeros = { view: 0, outbound: 0, menu_open: 0, nearby_menu: 0 };
const summarize = (stats, menu = recent, loading = false) => activitySummary(shop, stats, loading, menu);
assert.match(summarize(null, recent, true)[0], /Checking/);
assert.match(summarize(null)[0], /unavailable/);
assert.match(summarize(week(zeros))[0], /No activity recorded/);
assert.match(summarize(week({ view: 0 }))[0], /unavailable/);
assert.match(summarize(week({ ...zeros, view: '0' }))[0], /unavailable/);
assert.match(summarize(week({ ...zeros, nearby_menu: -1 }))[0], /unavailable/);
assert.match(summarize(week({ ...zeros, view: 3 }))[1], /Zero menu clicks/);
assert.match(summarize(week({ view: 3 }))[1], /unavailable/);
assert.match(summarize(week({ menu_open: 7 }))[0], /Your menu drew clicks/);
assert.match(summarize(week({ menu_open: 7, nearby_menu: 9 }), empty)[0], /Nearby menus drew clicks/);
assert.match(summarize(week({ outbound: 7 }))[0], /Outbound clicks/);
assert.match(summarize(week({ menu_open: 7 }, other))[0], /unavailable/);

console.log('Owner report coverage, timestamps, next actions, and activity checks passed');
