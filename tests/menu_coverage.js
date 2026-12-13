'use strict';
const assert = require('node:assert/strict');
const { menuCoverage, prepareCatalog } = require('../js/menu_coverage');
const now = Date.parse('2026-12-13T02:30:00Z');
const data = {
  dispensaries: ['seen', 'held', 'empty', 'bad', 'future', 'hidden'].map(id => ({id})),
  products: [
    { prices: { seen: 10, held: 20, empty: 0, orphan: 5 } },
    { prices: { seen: 12, bad: 30, future: 15 } },
    { hidden: true, prices: { hidden: 10 } },
  ],
  menuObserved: {
    seen: '2026-12-13T01:11:57Z', held: '2026-12-12T21:11:53Z',
    empty: '2026-12-13T02:00:00Z', orphan: '2026-12-13T02:00:00Z',
    bad: 'invalid', future: '2027-01-01T00:00:00Z', hidden: '2026-12-13T02:05:00Z',
  },
};
const build = (d = data, t = now) => menuCoverage(d, p => !p.hidden, t);
const c = build();
assert.equal(c.products, 2);
assert.equal(c.menus.size, 4);
assert.equal(c.menus.get('seen').count, 2);
assert.equal(c.isoDay, '2026-12-12');
assert.equal(c.day, 'December 12, 2026');
assert.match(c.label, /7:11 PM CST/);
assert.match(c.menus.get('held').label, /3:11 PM CST/);
assert.equal(c.menus.get('held').previous, true);
assert.equal(c.menus.get('future').label, null);
assert.equal(c.menus.get('bad').at, null);
assert.equal(build({ ...data, menuObserved: {} }).latest, null);
assert.equal(build({ ...data, products: [] }).day, null);
assert.equal(build(data, now + 48 * 3600e3).menus.get('seen').stale, true);
assert.match(build({ ...data, menuObserved: { seen: '2026-06-15T17:00:00Z' } }).label, /CDT/);
console.log('Menu coverage, held, missing, future, stale, and Central time checks passed');

const example = { name: 'Sample', brand: 'B', weight: '1g', category: 'sample' };
const prepared = prepareCatalog({
  products: [
    { ...example, id: 'ds001h2', prices: {a: 5, b: 8} },
    { ...example, id: 'ds041', prices: {a: 7} },
    { ...example, id: 'ds002h', weight: '2g', prices: {a: 10} },
    { ...example, id: 'c111h', menu_type: 'med', prices: {a: 11} },
    { ...example, id: 'u001', prices: {c: 3, d: 4} },
    { ...example, id: 'u002', prices: {e: 5} },
    { ...example, id: 'ds003h', prices: {a: 5} },
  ],
  uploadMenuObserved: {c: '2026-12-12T02:00:00Z', d: '2026-12-01T00:00:00Z'},
  menuObserved: {a: '2026-12-13T01:00:00Z', c:'2026-12-13T01:00:00Z', e:'2026-12-13T01:00:00Z'},
}, now);
assert.deepEqual(prepared.products.map(p => p.prices), [{b:8},{a:7},{a:10},{a:11},{c:3}]);
assert.equal(prepared.menuObserved.c, '2026-12-12T02:00:00Z');
assert.equal(prepared.uploadedShops.has('e'), false);
console.log('Restored rows, distinct sizes, medical separation, and upload clocks passed');

const overlap = prepareCatalog({
  products: [
    { ...example, id: 'du01h', prices: {expired: 5, bad: 6, future: 4, missing: 7} },
    { ...example, id: 'du02', prices: {newer: 9, older: 8, tie: 11} },
    { ...example, id: 'u0001', prices: {expired: 15, bad: 16, future: 14, missing: 17, newer: 20, older: 21, tie: 22} },
  ],
  uploadMenuObserved: {
    expired:'2026-12-10T02:30:00Z', bad:'invalid', future:'2026-12-14T02:00:00Z',
    newer:'2026-12-13T02:00:00Z', older:'2026-12-12T10:00:00Z', tie:'2026-12-12T12:00:00Z',
  },
  menuObserved: Object.fromEntries(['expired','bad','future','missing','newer','older','tie']
      .map(id=>[id, '2026-12-12T12:00:00Z'])),
}, now);
assert.deepEqual(overlap.products.map(p => p.prices), [
  {expired: 5, bad: 6, future: 4, missing: 7}, {older: 8}, {newer: 20, tie: 22},
]);
assert.equal(overlap.menuObserved.newer, '2026-12-13T02:00:00Z');
assert.equal(overlap.menuObserved.older, '2026-12-12T12:00:00Z');
console.log('Conflicting uploads, expiry boundary and backup fallback passed');
