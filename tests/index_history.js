'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { buildHistory } = require('../scripts/index_history');
const { prepareCatalog } = require('../js/menu_coverage');

const at = (day, time = '12:00:00') => `2026-12-${String(day).padStart(2, '0')}T${time}.000Z`;
const CHECKED = at(10, '02:00:00');
const NOW = at(10, '03:00:00');
const ITEM = {
  name: 'Sour Power | 3.5g', brand: 'Example Farms', category: 'flower',
  weight: '3.5g', thc: '25.0%', cbd: '0.10%',
};

function row(price, overrides = {}) {
  return { ...ITEM, platform: 'dutchie', shop: 'mpls', price, ...overrides };
}

function snapshot(captured_at, rows, metadata = {}) {
  return { header: { _schema: 1, captured_at, rows: rows.length, not_observed: [], ...metadata }, rows };
}

function reads() {
  return [
    snapshot(at(6), [row(40)]),
    snapshot(at(7), [row(40)]),
    snapshot(at(8), [row(35)]),
  ];
}

function catalog(overrides = {}) {
  return {
    dispensaries: [{ id: 'mpls', city: 'Minneapolis' }, { id: 'stp', city: 'Saint Paul' }],
    products: [{ ...ITEM, id: 'du123', prices: { mpls: 35 } }],
    menuObserved: { mpls: CHECKED, stp: CHECKED },
    uploadedShops: new Set(),
    ...overrides,
  };
}

const build = (data = catalog(), snapshots = reads(), options = {}) =>
  buildHistory(data, { now: NOW, snapshots, ...options });

test('recognizes repeated old and new prices and returns only measured points', () => {
  const snapshots = reads();
  snapshots[1].rows[0] = row(40, { name: 'SOUR POWER  |  3.5G', category: 'Flower', weight: '3.5 g', thc: '25%', cbd: '0.1%' });
  const history = build(catalog(), snapshots.reverse());
  assert.equal(history.days, 3);
  assert.equal(history.observations, 3);
  assert.equal(history.asOf, CHECKED);
  assert.equal(history.snapshotThrough, at(8));
  assert.equal(history.catalogStale, false);
  assert.deepEqual(history.changes, [{
    id: 'du123', shop: 'mpls', previous: 40, current: 35,
    previousAt: at(7), changedAt: at(8), checkedAt: CHECKED,
    history: [[at(6), 40], [at(7), 40], [at(8), 35], [CHECKED, 35]],
  }]);
});

test('counts Central observation days and rejects captures outside the catalog clock', () => {
  const history = build(catalog(), [
    ...reads(),
    snapshot('2026-11-12T05:59:00Z', [row(40)]), // Nov 11 CST
    snapshot('2026-11-12T06:01:00Z', [row(41)]), // Nov 12 CST
    snapshot(at(9, '01:00:00'), [row(35)]), // Dec 8 CST, second read on the same day
    snapshot(at(10, '02:01:00'), [row(60)]), // ahead of catalog
  ]);
  assert.equal(history.days, 4);
  assert.equal(history.observations, 4);
  assert.equal(history.snapshotThrough, at(9, '01:00:00'));
  assert.equal(history.changes[0].changedAt, at(8));
  assert.equal(history.changes[0].history[0][0], '2026-11-12T06:01:00.000Z');
  const withoutDistinctNewDay = build(catalog(), [
    ...reads().slice(0, 2), snapshot(at(9, '23:00:00'), [row(35)]),
  ]);
  assert.equal(withoutDistinctNewDay.changes.length, 0);
});

test('does not substitute or extrapolate from unmatched, stale, or incomplete observations', () => {
  assert.equal(build(catalog(), reads().slice(1)).changes.length, 0);
  const absent = build(catalog(), []);
  assert.equal(absent.days, 0);
  assert.equal(absent.catalogStale, false);
  assert.equal(absent.changes.length, 0);
  const stale = build(catalog(), reads(), { now: at(12, '02:00:00') });
  assert.equal(stale.catalogStale, true);
  assert.equal(stale.asOf, CHECKED);
  assert.equal(stale.days, 3);
  assert.equal(stale.changes.length, 0);
  const stillOld = build(catalog({ menuObserved: { mpls: at(16) } }), [
    ...reads(), ...[10, 12, 14].map(day => snapshot(at(day), [row(35)])),
  ], { now: at(16, '13:00:00') });
  assert.equal(stillOld.changes.length, 0);
  const tooWide = build(catalog({ menuObserved: { mpls: at(14) } }), [
    ...reads().slice(0, 2), snapshot(at(12), [row(35)]),
  ], { now: at(14, '13:00:00') });
  assert.equal(tooWide.changes.length, 0);
  const priorCatalog = catalog({
    products: [{ ...ITEM, id: 'du123', prices: { mpls: 35, stp: 35 } }],
    menuObserved: { mpls: at(9), stp: CHECKED },
  });
  assert.equal(build(priorCatalog, [...reads(), snapshot(at(9, '13:00:00'), [row(40)])]).changes.length, 0);
});

test('matches the same shop, source, brand, category, package and potency', () => {
  for (const overrides of [
    { shop: 'stp' }, { platform: 'carrot' }, { brand: 'Another Farm' }, { name: 'Sour Diesel | 3.5g' },
    { category: 'concentrate' }, { weight: '7g' }, { thc: '26%' }, { cbd: '0.50%' }, { menu_type: 'med' },
  ]) {
    const snapshots = [...reads().slice(0, 2), snapshot(at(8), [row(35, overrides)])];
    assert.equal(build(catalog(), snapshots).changes.length, 0, JSON.stringify(overrides));
  }
  const gummy = { brand: 'Example Farms', category: 'edible', name: 'Gummis 10mg THC - 10pk', weight: '', thc: '10mg', cbd: '' };
  const gummyData = catalog({ products: [{ ...gummy, id: 'du123', prices: { mpls: 15 } }] });
  const gummyBase = [snapshot(at(6), [row(20, gummy)]), snapshot(at(7), [row(20, gummy)])];
  assert.equal(build(gummyData, [...gummyBase, snapshot(at(8), [row(15, gummy)])]).changes.length, 1);
  assert.equal(build(gummyData, [...gummyBase, snapshot(at(8), [row(15, { ...gummy, name: 'Gummis 10mg THC - 20pk' })])]).changes.length, 0);
  assert.equal(build(gummyData, [...gummyBase, snapshot(at(8), [row(15, { ...gummy, thc: '5mg' })])]).changes.length, 0);
});

test('ignores held, unobserved, and unsupported channel observations', () => {
  const oldUnobserved = [...reads().slice(1), snapshot(at(6), [row(40)], { not_observed: ['mpls'] })];
  assert.equal(build(catalog(), oldUnobserved).changes.length, 0);
  const oldHeld = [...reads().slice(1), snapshot(at(6), [row(40)], { held: ['mpls'] })];
  assert.equal(build(catalog(), oldHeld).changes.length, 0);
  const shopState = { mpls: { held_since: at(10, '02:30:00'), observed_at: CHECKED } };
  assert.equal(build(catalog(), reads(), { shopState }).changes.length, 0);
  const withId = id => catalog({ products: [{ ...ITEM, id, prices: { mpls: 35 } }] });
  assert.equal(build(withId('du123h2')).changes.length, 0);
  assert.equal(build(withId('u123')).changes.length, 0);
  const uploads = catalog({ uploadedShops: new Set(['mpls']), uploadMenuObserved: { mpls: CHECKED } });
  assert.equal(build(uploads).changes.length, 0);
  const jane = (menu_type) => [
    snapshot(at(6), [row(40, { platform: 'jane', menu_type })]),
    snapshot(at(7), [row(40, { platform: 'jane', menu_type })]),
    snapshot(at(8), [row(35, { platform: 'jane', menu_type })]),
  ];
  assert.equal(build(withId('j123'), jane(undefined)).changes.length, 0);
  assert.equal(build(withId('j123'), jane('med')).changes.length, 0);
  assert.equal(build(withId('j123'), jane('rec')).changes.length, 1);
});

test('rejects conflicting duplicate items, mixed platform reads, and implausible prices', () => {
  const firstTwo = reads().slice(0, 2);
  for (const rows of [[row(35), row(35)], [row(35), row(39)], [row(35), row(30, { platform: 'carrot' })]]) {
    assert.equal(build(catalog(), [...firstTwo, snapshot(at(8), rows)]).changes.length, 0);
  }
  assert.equal(build(catalog(), [...reads(), snapshot(at(8, '18:00:00'), [row(39)])]).changes.length, 0);
  const malformedFile = [...firstTwo, snapshot(at(8), [row(35)], { rows: 2 })];
  assert.equal(build(catalog(), malformedFile).days, 2);
  const product = catalog().products[0];
  const duplicate = catalog({ products: [product, { ...product, id: 'du124' }] });
  assert.equal(build(duplicate).changes.length, 0);
  for (const badPrice of [0.99, 10, 35.001, 1000, Infinity]) {
    const dubious = catalog({ products: [{ ...product, prices: { mpls: badPrice } }] });
    assert.equal(build(dubious, [...firstTwo, snapshot(at(8), [row(badPrice)])]).changes.length, 0);
  }
  const highJump = catalog({ products: [{ ...product, prices: { mpls: 125 } }] });
  assert.equal(build(highJump, [...firstTwo, snapshot(at(8), [row(125)])]).changes.length, 0);
});

test('verifies the local gzip archive against the visitor app catalog', () => {
  global.window = {};
  require('../js/data.js');
  const raw = window.TCC;
  const now = Math.max(...Object.values(raw.menuObserved).map(Date.parse)) + 1;
  const data = prepareCatalog(raw, now);
  const app = fs.readFileSync(path.resolve(__dirname, '..', 'js/app.js'), 'utf8');
  const start = app.indexOf('const ACCESSORY_RE = new RegExp([');
  const end = app.indexOf('// Prune TCC.products on load', start);
  assert.ok(start >= 0 && end > start);
  const visible = new Function(app.slice(start, end) + '\nreturn isRealCannabisProduct;')();
  data.products = data.products.filter(visible);
  const history = buildHistory(data, { now });
  assert.ok(history.days > 0 && history.days <= 28);
  assert.ok(history.observations > 0);
  assert.ok(Date.parse(history.snapshotThrough) <= Date.parse(history.asOf));
  const products = new Map(data.products.map(product => [product.id, product]));
  const shops = new Map(data.dispensaries.map(shop => [shop.id, shop]));
  const found = new Set();
  for (const change of history.changes) {
    const key = change.shop + '|' + change.id;
    assert.ok(!found.has(key) && shops.has(change.shop));
    found.add(key);
    assert.equal(products.get(change.id).prices[change.shop], change.current);
    assert.equal(new Date(data.menuObserved[change.shop]).toISOString(), change.checkedAt);
    assert.ok(change.previousAt < change.changedAt && change.changedAt < change.checkedAt);
    assert.ok(change.previous !== change.current && change.history.length >= 4);
    assert.ok(change.history.some(([at, price]) => at === change.previousAt && price === change.previous));
    assert.equal(change.history.at(-1)[1], change.current);
  }
  const minneapolis = history.changes.filter(change => shops.get(change.shop).city === 'Minneapolis').length;
  console.log('Archive evidence', {
    asOf: history.asOf, snapshotThrough: history.snapshotThrough, days: history.days,
    observations: history.observations, minneapolis, statewide: history.changes.length,
  });
});
