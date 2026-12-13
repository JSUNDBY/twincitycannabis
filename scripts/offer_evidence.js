'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { identity, cents, normalized, normalizedWeight } = require('./index_history');
const { currentShops } = require('../js/market');

const DATA = path.join(__dirname, '..', 'scraper', 'data');
const FEEDS = [
  'blaze', 'carrot', 'dispensary_shop', 'dutchie', 'jane',
  'meadow', 'nativecare', 'sweed', 'treez', 'full_menu',
];
const PLATFORM_PREFIX = /^(?:bz|c|ds|du|j|m|n|sw|tz|p)\d+$/;
const VAPE_FORMATS = [
  /\b(?:disposables?|aio|all[- ]in[- ]one)\b/,
  /\b(?:pods?|pax)\b/,
  /\b(?:cartridges?|carts?|510)\b/,
];
const TYPES = [
  ['pre-roll', /\b(?:pre[- ]?rolls?|joints?)\b/],
  ['cartridge', /\b(?:vapes?|cartridges?|carts?|pods?|disposables?|aio|all[- ]in[- ]one)\b/],
  ['edible', /\b(?:edibles?|gumm(?:y|ies)|chocolates?|capsules?|softgels?|troches?|pretzels?)\b/],
  ['beverage', /\b(?:beverages?|drinks?|sodas?|seltzers?)\b/],
  ['concentrate', /\b(?:concentrates?|live rosin|live resin|cured resin)\b/],
  ['flower', /\b(?:flower|buds?|smalls|deli)\b/],
  ['topical', /\btopicals?\b/],
  ['tincture', /\btinctures?\b/],
];
const DETAILS = {
  flower: [
    /\b(?:deli|bulk)\b/, /\b(?:smalls|popcorn)\b/, /\b(?:shake|ground|milled|trim)\b/,
    /\bpre[- ]?pack(?:aged|ed)?\b/, /\binfused\b/,
  ],
  'pre-roll': [/\binfused\b/],
  cartridge: [/\bdistillate\b/, /\b(?:rosin|live rosin)\b/, /\b(?:resin|live resin)\b/],
  concentrate: [/\blive rosin\b/, /\blive resin\b/, /\bcured resin\b/, /\bdistillate\b/,
    /\b(?:badder|batter)\b/, /\bhash\b/, /\bsugar\b/, /\bshatter\b/, /\bwax\b/],
  edible: [/\bgumm(?:y|ies)\b/, /\bchocolate\b/, /\b(?:capsules?|softgels?)\b/, /\btroches?\b/],
  beverage: [/\bseltzers?\b/, /\bsodas?\b/, /\b(?:shots?)\b/],
};
const UNIT_PATTERN = /(?<![\d./])(\d+(?:\.\d+)?|\.\d+)\s*-?\s*(fl\s*oz|ounces?|oz|mg|grams?|g|ml|pks?|packs?|ct|count|cans?|pcs?|pieces?|units?)\b/g;
const UNITS = [
  ['g', /^(?:g|grams?)$/], ['oz', /^(?:fl\s*oz|ounces?|oz)$/],
  ['count', /^(?:pks?|packs?|ct|count|cans?|pcs?|pieces?|units?)$/],
];

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT' || error instanceof SyntaxError) return null;
    throw error;
  }
}

function quantities(text) {
  return new Set([...text.matchAll(UNIT_PATTERN)].map(([, amount, unit]) => {
    const kind = UNITS.find(([, pattern]) => pattern.test(unit))?.[0] ?? unit;
    return Number(amount) + kind;
  }));
}

function compatibleType(raw, product, category) {
  const sourceType = normalized(raw.type);
  const catalogType = normalized(product.type);
  if (catalogType && catalogType !== sourceType) return false;
  const typedCategory = TYPES.find(([, pattern]) => pattern.test(sourceType))?.[0];
  if (typedCategory && typedCategory !== category) return false;
  const sourceStrain = normalized(raw.strain_type);
  const productStrain = normalized(product.strainType);
  if (sourceStrain && productStrain && sourceStrain !== productStrain) return false;

  const label = [product.name, product.type].map(normalized).join(' ');
  if (category === 'cartridge') {
    const form = VAPE_FORMATS.find(pattern => pattern.test(label));
    const sourceForm = VAPE_FORMATS.find(pattern => pattern.test(sourceType));
    if (!form || (sourceForm && sourceForm !== form)) return false;
  }
  if (/\b(?:batteries|battery|vaporizers?|accessories|grinders?)\b/.test(sourceType)) return false;
  for (const detail of DETAILS[category] ?? []) {
    if (detail.test(sourceType) && !detail.test(label)) return false;
  }
  const proven = quantities([label, product.weight, product.thc, product.cbd].map(normalized).join(' '));
  return [...quantities(sourceType)].every(quantity => proven.has(quantity));
}

const nameWeight = row => JSON.stringify([normalized(row.name), normalizedWeight(row.weight)]);

function indexFeeds(feeds, current) {
  const shops = new Map();
  function sourceFor(shop, source) {
    if (!shops.has(shop)) shops.set(shop, { sources: new Set(), rows: new Map() });
    const entry = shops.get(shop);
    entry.sources.add(source);
    return entry;
  }
  for (const [source, data] of Object.entries(feeds)) {
    const rows = Array.isArray(data) ? data : data?.products;
    if (!Array.isArray(rows)) continue;
    for (const raw of rows) {
      // Flat rows are the individual observations. Grouped price maps apply
      // one set of attributes to several shops, which cannot verify each shop.
      if (raw?.prices && typeof raw.prices === 'object') {
        for (const shop of Object.keys(raw.prices)) {
          if (current.has(shop)) sourceFor(shop, source);
        }
        continue;
      }
      const shop = raw?.dispensary_id || raw?.dispensary;
      if (!current.has(shop) || typeof raw.name !== 'string' || !raw.name) continue;
      const entry = sourceFor(shop, source);
      if (raw.menu_type === 'med') continue;
      const key = nameWeight(raw);
      // Match within the same grouping key used by menu imports. When this
      // key has duplicate or unknown-channel rows, the offer is ambiguous.
      if (!entry.rows.has(key)) entry.rows.set(key, { raw, captured: data.scraped_at });
      else entry.rows.set(key, null);
    }
  }
  return shops;
}

function collectVerified(catalog, current, sourceShops) {
  const found = new Map();
  for (const product of catalog.products) {
    if (!PLATFORM_PREFIX.test(product.id) || (product.menu_type ?? 'rec') !== 'rec'
      || /^(?:generic|not specified)$/.test(normalized(product.brand))) continue;
    const item = identity(product);
    if (!item) continue;
    for (const [shop, amount] of Object.entries(product.prices || {})) {
      if (!current.has(shop)) continue;
      const entry = sourceShops.get(shop);
      if (!entry || entry.sources.size !== 1) continue;
      const evidence = entry.rows.get(nameWeight(product));
      if (!evidence || evidence.raw.menu_type !== 'rec') continue;
      const { raw, captured } = evidence;
      if (captured !== undefined) {
        const age = Date.parse(catalog.menuObserved[shop]) - Date.parse(captured);
        if (!Number.isFinite(age) || age < 0 || age > 8 * 3600e3) continue;
      }
      if (identity(raw)?.key !== item.key || !compatibleType(raw, product, item.category)) continue;
      const price = cents(amount, item.category);
      if (price === null || cents(raw.price, item.category) !== price) continue;
      const key = JSON.stringify([shop, item.key]);
      if (found.has(key)) found.set(key, null);
      else found.set(key, { id: product.id, shop });
    }
  }
  return found;
}

// Only IDs and shop slugs already visible in the prepared catalog leave this
// module. Raw attributes, files, and prices stay on the build side.
function offerEvidence(catalog, options = {}) {
  const current = currentShops(catalog, options.now ?? Date.now());
  if (!current.size) return {};
  const dir = options.dataDir ?? DATA;
  const shopState = options.shopState ?? (options.feeds ? {} : readJson(path.join(dir, 'menu_observed.json'))?.shops) ?? {};
  for (const shop of current) {
    const gate = shopState[shop];
    if (gate?.held_since && Date.parse(gate.observed_at) === Date.parse(catalog.menuObserved[shop])) current.delete(shop);
  }
  if (!current.size) return {};
  const feeds = options.feeds ?? Object.fromEntries(
    FEEDS.map(name => [name, readJson(path.join(dir, name + '_products.json'))]),
  );
  const sourceShops = indexFeeds(feeds, current);
  const verified = collectVerified(catalog, current, sourceShops);
  const offers = new Map();
  for (const match of verified.values()) {
    if (!match) continue;
    if (!offers.has(match.id)) offers.set(match.id, []);
    offers.get(match.id).push(match.shop);
  }
  return Object.fromEntries([...offers].map(([id, shops]) => [id, shops.sort()]));
}

module.exports = { offerEvidence };
