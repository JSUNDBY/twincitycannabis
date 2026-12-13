'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { prepareCatalog } = require('../js/menu_coverage');
const { changes, comparisons } = require('../js/market');
const { buildHistory } = require('../scripts/index_history');
const { offerEvidence } = require('../scripts/offer_evidence');

const CHECKED = '2026-12-09T18:00:00.000Z';
const NOW = Date.parse(CHECKED) + 1000;
const FLOWER = {
  id: 'du1234', name: 'Purple Punch | 3.5g', brand: 'Example Farm',
  category: 'flower', weight: '3.5g', thc: '25.0%', cbd: '0.02%',
  prices: { mpls: 35, stp: 38 },
};

function catalog(product = FLOWER, overrides = {}) {
  return {
    dispensaries: [{ id: 'mpls', city: 'Minneapolis' }, { id: 'stp', city: 'Saint Paul' }],
    products: [product],
    menuObserved: { mpls: CHECKED, stp: CHECKED },
    uploadedShops: new Set(),
    ...overrides,
  };
}

function row(shop, price, changes = {}, product = FLOWER) {
  const { name, brand, category, weight, thc, cbd } = product;
  return { name, brand, category, weight, thc, cbd, dispensary_id: shop, price, menu_type: 'rec', ...changes };
}

const verified = (data, rows, options = {}) => offerEvidence(data, { now: NOW, feeds: { dutchie: rows }, ...options });

test('verifies only separately observed shop offers already present in the catalog', () => {
  const data = catalog({
    ...FLOWER, prices: { ...FLOWER.prices, hidden: 33, expired: 30 },
  });
  const original = structuredClone(data);
  const rows = [
    row('mpls', 35, { name: 'Purple Punch | 3.5G', thc: '25%', brand: 'EXAMPLE FARM', weight: '3.5 g' }),
    row('stp', 38), row('hidden', 33), row('expired', 30),
  ];
  assert.deepEqual(verified(data, rows), { du1234: ['mpls', 'stp'] });
  assert.deepEqual(data, original);
});

test('rejects a shop with conflicting catalog grouping attributes or a different raw price', () => {
  for (const change of [
    { brand: 'Different Farm' }, { name: 'Purple Dream | 3.5g' }, { weight: '7g' }, { thc: '26%' },
    { cbd: '0.20%' }, { category: 'concentrate' }, { type: 'gummy' }, { type: 'deli flower' },
    { menu_type: 'med' }, { menu_type: undefined }, { price: 39 },
  ]) {
    assert.deepEqual(verified(catalog(), [row('mpls', 35), row('stp', 38, change)]),
      { du1234: ['mpls'] }, JSON.stringify(change));
  }
  for (const badPrice of [0.99, 35.001, 1000, Infinity]) {
    const data = catalog({ ...FLOWER, prices: { mpls: badPrice } });
    assert.deepEqual(verified(data, [row('mpls', badPrice)]), {});
  }
});

test('verifies explicit vape form and package size without treating cartridge and disposable as interchangeable', () => {
  const vape = { ...FLOWER, category: 'cartridge', name: 'Granddaddy Purple Distillate 1g Cartridge', weight: '1g' };
  const offer = changes => row('mpls', 35, changes, vape);
  assert.deepEqual(verified(catalog(vape), [offer({ type: '1 gram distillate cart' })]), { du1234: ['mpls'] });
  for (const type of ['.5g cartridge', '1g all-in-one vape', '1g pod', '1g live resin cartridge', '510 battery']) {
    assert.deepEqual(verified(catalog(vape), [offer({ type })]), {}, type);
  }
  const gummy = {
    ...FLOWER, category: 'edible', name: 'Cherry Gummy 10mg THC 10-pack', weight: '',
    thc: '10mg', cbd: '',
  };
  assert.deepEqual(verified(catalog(gummy), [row('mpls', 35, { type: 'Gummy 10ct' }, gummy)]), { du1234: ['mpls'] });
  assert.deepEqual(verified(catalog(gummy), [row('mpls', 35, { type: 'Gummy 20ct' }, gummy)]), {});
});

test('withholds duplicate variants and multiple raw sources at the same shop', () => {
  for (const duplicate of [row('stp', 38), row('stp', 38, { brand: 'Different Farm' }),
    row('stp', 38, { menu_type: undefined })]) {
    assert.deepEqual(verified(catalog(), [row('mpls', 35), row('stp', 38), duplicate]), { du1234: ['mpls'] });
  }
  const currentRows = [row('mpls', 35), row('stp', 38), row('stp', 28, { menu_type: 'med' })];
  assert.deepEqual(verified(catalog(), currentRows), { du1234: ['mpls', 'stp'] });
  const grouped = { ...FLOWER, prices: { stp: 38 } };
  assert.deepEqual(verified(catalog(), [], { feeds: { full_menu: [grouped] } }), {});
  assert.deepEqual(verified(catalog(), [], { feeds: { dutchie: currentRows, full_menu: [grouped] } }), { du1234: ['mpls'] });
  const duplicateCatalog = catalog(FLOWER, { products: [FLOWER, { ...FLOWER, id: 'j1000', prices: { stp: 38 } }] });
  assert.deepEqual(verified(duplicateCatalog, currentRows), { du1234: ['mpls'] });
});

test('requires a recent, unheld catalog feed read for supported adult-use IDs', () => {
  const rows = [row('mpls', 35), row('stp', 38)];
  for (const id of ['du1234h2', 'u2345']) assert.deepEqual(verified(catalog({ ...FLOWER, id }), rows), {});
  assert.deepEqual(verified(catalog({ ...FLOWER, menu_type: 'med' }), rows), {});
  assert.deepEqual(verified(catalog(FLOWER, { uploadedShops: new Set(['stp']) }), rows), { du1234: ['mpls'] });
  const shopState = { stp: { held_since: '2026-12-09T18:01:00.000Z', observed_at: CHECKED } };
  assert.deepEqual(verified(catalog(), rows, { shopState }), { du1234: ['mpls'] });
  assert.deepEqual(verified(catalog(), rows, { now: NOW + 48 * 3600e3 }), {});
  const captured = scraped_at => ({ products: rows, scraped_at });
  assert.deepEqual(verified(catalog(), captured('2026-12-09T17:50:00.000Z')), { du1234: ['mpls', 'stp'] });
  assert.deepEqual(verified(catalog(), captured('2026-12-09T09:30:00.000Z')), {});
  assert.deepEqual(verified(catalog(), captured('2026-12-09T18:10:00.000Z')), {});
});

test('checks local raw feeds against the app-filtered offers used by the price index', () => {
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

  const evidence = offerEvidence(data, { now });
  assert.ok(Object.keys(evidence).length > 0);
  assert.deepEqual(JSON.parse(JSON.stringify(evidence)), evidence);
  const shops = new Map(data.dispensaries.map(shop => [shop.id, shop]));
  const products = new Map(data.products.map(product => [product.id, product]));
  for (const [id, shopIds] of Object.entries(evidence)) {
    assert.ok(products.has(id));
    assert.deepEqual(shopIds, [...new Set(shopIds)].sort());
    for (const shop of shopIds) assert.ok(shops.has(shop) && products.get(id).prices[shop] > 0);
  }
  const groups = comparisons(data, now, evidence);
  for (const group of groups) {
    assert.ok(group.offers.every(offer => evidence[offer.id]?.includes(offer.shop)));
  }
  const moves = changes(data, { ...buildHistory(data, { now }), verified: evidence }, now);
  const inMinneapolis = shop => shops.get(shop).city === 'Minneapolis';
  console.log('Verified raw offer evidence', {
    statewideOffers: Object.values(evidence).flat().length,
    minneapolisOffers: Object.values(evidence).flat().filter(inMinneapolis).length,
    statewideGroups: groups.length,
    minneapolisGroups: groups.filter(group => group.offers.filter(offer => inMinneapolis(offer.shop)).length > 1).length,
    statewideMoves: moves.length,
    minneapolisMoves: moves.filter(change => inMinneapolis(change.shop)).length,
  });
});
