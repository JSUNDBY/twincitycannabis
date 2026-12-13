'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { gunzipSync } = require('node:zlib');

const DATA = path.join(__dirname, '..', 'scraper', 'data');
const DAY = 86_400_000;
const FRESH = 2 * DAY;
const WINDOW_DAYS = 28;
const RECENT_DAYS = 7;
const MAX_GAP_DAYS = 3;
const central = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit',
});

const PREFIXES = {
  c: 'carrot', du: 'dutchie', j: 'jane', bz: 'blaze', tz: 'treez',
  ds: 'dispensary.shop', sw: 'sweed', m: 'meadow', p: 'weedmaps',
};
// Schema 1 omitted menu_type. These scrapers explicitly emit rec only.
// Jane, in particular, combines two shelves in the same feed.
const REC_ONLY = new Set(['carrot', 'dutchie', 'blaze', 'treez', 'dispensary.shop', 'sweed', 'meadow']);
const CATEGORIES = new Map([
  ['flower', 'flower'], ['pre-roll', 'pre-roll'], ['preroll', 'pre-roll'],
  ['pre-rolls', 'pre-roll'], ['pre rolls', 'pre-roll'],
  ['cartridge', 'cartridge'], ['vapes', 'cartridge'], ['carts', 'cartridge'],
  ['vapes/carts', 'cartridge'], ['concentrate', 'concentrate'], ['concentrates', 'concentrate'],
  ['edible', 'edible'], ['edibles', 'edible'], ['beverage', 'beverage'],
  ['beverages', 'beverage'], ['drinks', 'beverage'], ['drinks!', 'beverage'],
  ['tincture', 'tincture'], ['tinctures', 'tincture'], ['topical', 'topical'], ['topicals', 'topical'],
]);
// Floors follow the app's display checks, including its storefront drink exception.
const PRICE_RANGES = {
  flower: [12, 500], 'pre-roll': [5, 250], cartridge: [20, 250], concentrate: [18, 500],
  edible: [4, 250], beverage: [3, 150], tincture: [15, 250], topical: [8, 250],
};
const WEIGHTED = new Set(['flower', 'pre-roll', 'cartridge', 'concentrate']);
const MASS = /(?<![\d.])(?:[1-9]\d*(?:\.\d+)?|0?\.\d*[1-9]\d*)\s*(?:g|grams?|oz|ounces?)\b|\b(?:1\/[248]|eighth|quarter ounce|half ounce)\b/;
const SIZE = /(?<![\d.])(?:[1-9]\d*(?:\.\d+)?|0?\.\d*[1-9]\d*)\s*(?:fl\s*\.?\s*oz|oz|ounces?|ml|millilit(?:er|re)s?|g|grams?)\b/;
const COUNT = /\b[1-9]\d*\s*-?\s*(?:pk|packs?|ct|count|cans?|pcs?|pieces?|units?)\b|\b\d+(?:\.\d+)?\s*mg\s*[x×]\s*[1-9]\d*\b|\b[1-9]\d*\s*[x×]\s*\d+(?:\.\d+)?\s*mg\b/;
const DOSE = /(?<![\d.])(?:[1-9]\d*(?:\.\d+)?|0?\.\d*[1-9]\d*)\s*mg\b/;

function normalized(value) {
  return String(value ?? '').normalize('NFKC').toLowerCase()
    .replace(/[‘’]/g, "'").replace(/[‐‑–—]/g, '-').replace(/\s+/g, ' ').trim();
}

const normalizedWeight = value => normalized(value).replace(/(\d)\s+(?=(?:g|mg|oz|ml)\b)/g, '$1');

function timeOf(value) {
  const time = typeof value === 'number' || value instanceof Date
    ? Number(value)
    : /T\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value || '')
      ? Date.parse(value)
      : NaN;
  return Number.isFinite(time) && time > 0 ? time : null;
}

const iso = time => new Date(time).toISOString();
const centralDay = time => Date.parse(central.format(time)) / DAY;

function potency(value) {
  const raw = normalized(value);
  if (!raw || raw === 'n/a') return '';
  const parts = raw.match(/^(\d+(?:\.\d+)?)\s*(%|mg|mg\/g)$/);
  if (!parts) return null;
  const dose = Number(parts[1]);
  if (!Number.isFinite(dose) || (parts[2] === '%' && dose > 100)) return null;
  return `${dose}${parts[2]}`;
}

function identity(row) {
  const name = normalized(row.name);
  const brand = normalized(row.brand);
  const category = CATEGORIES.get(normalized(row.category));
  if (!name || !brand || /^(?:house|unknown|unbranded|none|n\/a|other|various|no brand)$/.test(brand) || !category) return null;
  const weight = normalizedWeight(row.weight);
  const thc = potency(row.thc);
  const cbd = potency(row.cbd);
  if (thc === null || cbd === null) return null;
  const label = `${name} ${weight}`;
  const hasThc = parseFloat(thc) > 0;
  if (WEIGHTED.has(category)) {
    if (!MASS.test(label) || !hasThc) return null;
  } else {
    const namedThc = DOSE.test(name) && (/\bthc\b/.test(name) || !/\b(?:cbd|cbg|cbn|cbc)\b/.test(name));
    if (!(namedThc || (hasThc && thc.endsWith('mg')))) return null;
    if (!(COUNT.test(label) || (category !== 'edible' && SIZE.test(label)))) return null;
  }
  return {
    category,
    key: JSON.stringify([name, brand, category, weight, thc, cbd]),
  };
}

function cents(value, category) {
  const price = Number(value);
  const [min, max] = PRICE_RANGES[category];
  const amount = Math.round(price * 100);
  return price >= min && price <= max && Math.abs(amount - price * 100) < 1e-6 ? amount : null;
}

// Older headers omitted holds. Check the release made in the same commit
// as each snapshot during the transition to self-contained archives.
const priorHolds = require('./legacy_snapshot_holds.json');
function readSnapshot(file) {
  try {
    const lines = gunzipSync(fs.readFileSync(file)).toString('utf8').trimEnd().split('\n');
    const header = JSON.parse(lines.shift());
    if (!Array.isArray(header.held)) {
      const state = priorHolds[header.captured_at];
      if (!state) return null;
      header.held = state.held;
    }
    if (header.reverted) return null;
    const rows = lines.map(line => JSON.parse(line));
    return { header, rows };
  } catch {
    // The product promises observed history, so a corrupted file is a gap.
    return null;
  }
}

function loadSnapshots(dir, firstDay, asOf) {
  let files;
  try {
    files = fs.readdirSync(dir);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  // The daily copy is named for UTC. Only captured_at determines its Central
  // date and admission to the history window.
  const earliestFile = iso(firstDay * DAY).slice(0, 10);
  const lastFile = iso(asOf).slice(0, 10);
  return files.filter(file => {
    if (!/^\d{4}-\d{2}-\d{2}\.jsonl\.gz$/.test(file)) return false;
    const date = file.slice(0, 10);
    return date >= earliestFile && date <= lastFile;
  }).map(file => readSnapshot(path.join(dir, file)));
}

function eligibleSnapshots(input, firstDay, asOf) {
  const snapshots = [];
  for (const snapshot of input) {
    const header = snapshot?.header;
    const at = timeOf(header?.captured_at);
    if (!at || at > asOf || header._schema !== 1 || !Array.isArray(header.not_observed)) continue;
    const day = centralDay(at);
    if (day < firstDay || !Array.isArray(snapshot.rows) || !snapshot.rows.length
      || header.rows !== snapshot.rows.length) continue;
    snapshots.push({ ...snapshot, at, day });
  }
  return snapshots.sort((a, b) => a.at - b.at);
}

function readShopState() {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA, 'menu_observed.json'), 'utf8')).shops || {};
  } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw error;
  }
}

function makeCandidates(catalog, shopTimes, shopState, now) {
  const byShop = new Map();
  const candidates = [];
  for (const product of catalog.products) {
    const item = identity(product);
    if (!item) continue;
    const platform = PREFIXES[product.id?.match(/^([a-z]+)\d+$/)?.[1]];
    const channel = product.menu_type ?? 'rec';
    for (const [shop, price] of Object.entries(product.prices || {})) {
      const checkedAt = shopTimes.get(shop);
      if (!checkedAt || now - checkedAt >= FRESH || catalog.uploadedShops?.has(shop)) continue;
      const gate = shopState[shop];
      if (gate?.held_since && timeOf(gate.observed_at) === checkedAt) continue;
      if (!byShop.has(shop)) byShop.set(shop, new Map());
      const items = byShop.get(shop);
      const key = channel + ':' + item.key;
      if (items.has(key)) {
        const duplicate = items.get(key);
        duplicate.conflict = true;
        continue;
      }
      const current = cents(price, item.category);
      const offer = {
        id: product.id, shop, checkedAt, current, platform, category: item.category,
        conflict: !platform || channel !== 'rec' || current === null,
        archive: new Map(),
      };
      items.set(key, offer);
      candidates.push(offer);
    }
  }
  return { byShop, candidates };
}

function collectSnapshot(snapshot, byShop) {
  const held = Array.isArray(snapshot.header.held) ? snapshot.header.held : [];
  const blocked = new Set([...snapshot.header.not_observed, ...held]);
  for (const shop of blocked) {
    for (const offer of byShop.get(shop)?.values() ?? []) {
      if (snapshot.at > offer.checkedAt) offer.conflict = true;
    }
  }
  const seen = new Map();
  const sources = new Map();
  for (const row of snapshot.rows) {
    if (!row || blocked.has(row.shop) || !byShop.has(row.shop)) continue;
    if (!sources.has(row.shop)) sources.set(row.shop, new Set());
    sources.get(row.shop).add(row.platform);
    const item = identity(row);
    if (!item) continue;
    const channel = row.menu_type ?? (REC_ONLY.has(row.platform) ? 'rec' : null);
    if (channel && channel !== 'rec') continue;
    const offer = byShop.get(row.shop).get('rec:' + item.key);
    if (!offer || offer.conflict || row.platform !== offer.platform) continue;
    if (!channel || seen.has(offer)) {
      // Archive rows lack a stable SKU. Two matching rows in one capture
      // cannot establish which price belongs to this listing.
      offer.conflict = true;
      continue;
    }
    seen.set(offer, cents(row.price, offer.category));
  }
  for (const [offer, price] of seen) {
    // Schema 1's failed list is shop-wide. For a shop with several feeds we
    // cannot rule out that one platform's rows survived a partial fetch.
    if (sources.get(offer.shop).size !== 1) continue;
    // A later archive can disprove a stale current price. It cannot count
    // toward confirmation as of that shop's catalog read.
    if (snapshot.at > offer.checkedAt) {
      if (price !== offer.current) offer.conflict = true;
      continue;
    }
    const prev = offer.archive.get(snapshot.day);
    if (price === null || (prev && prev.price !== price)) offer.conflict = true;
    else offer.archive.set(snapshot.day, {
      at: snapshot.at, firstAt: prev?.firstAt ?? snapshot.at, price, day: snapshot.day,
    });
  }
}

function measureChange(offer, lastDay) {
  const { current, checkedAt } = offer;
  const readings = new Map(offer.archive);
  const day = centralDay(checkedAt);
  if (readings.has(day) && readings.get(day).price !== current) return null;
  readings.set(day, { at: checkedAt, price: current, day });
  const history = [...readings.values()].sort((a, b) => a.at - b.at);
  let firstNew = history.length - 1;
  while (firstNew > 0 && history[firstNew - 1].price === current
    && history[firstNew].day - history[firstNew - 1].day <= MAX_GAP_DAYS) firstNew--;
  if (history.length - firstNew < 2 || firstNew < 2) return null;
  const changed = history[firstNew], previous = history[firstNew - 1], confirmedOld = history[firstNew - 2];
  if (changed.day < lastDay - RECENT_DAYS + 1 || changed.day - previous.day > MAX_GAP_DAYS
    || confirmedOld.price !== previous.price || previous.day - confirmedOld.day > MAX_GAP_DAYS) return null;
  if (Math.max(current, previous.price) > 2.5 * Math.min(current, previous.price)) return null;
  return {
    id: offer.id, shop: offer.shop,
    previous: previous.price / 100, current: current / 100,
    previousAt: iso(previous.at), changedAt: iso(changed.firstAt), checkedAt: iso(checkedAt),
    history: history.map((reading, index) => [
      iso(index === firstNew ? reading.firstAt : reading.at), reading.price / 100,
    ]),
  };
}

/**
 * Build same-shop adult-use price changes from a prepared, display-filtered
 * catalog. `days` counts unique Central archive dates and `observations`
 * counts usable matched archive reads, before filtering for a recent change.
 * `now` controls staleness. Synthetic inputs may supply `snapshots` as
 * {header, rows} records, `snapshotDir` for a disk fixture, or `shopState`.
 */
function buildHistory(catalog, options = {}) {
  const now = timeOf(options.now ?? Date.now());
  if (!now) throw new TypeError('Invalid price history clock');
  const pricedShops = new Set(catalog.products.flatMap(product =>
    Object.keys(product.prices || {}).filter(shop => product.prices[shop] > 0)));
  const shopTimes = new Map();
  for (const { id } of catalog.dispensaries) {
    const checkedAt = timeOf(catalog.menuObserved?.[id]);
    if (pricedShops.has(id) && checkedAt && checkedAt <= now) shopTimes.set(id, checkedAt);
  }
  const latest = Math.max(0, ...shopTimes.values());
  const asOf = latest || now;
  const lastDay = centralDay(asOf);
  const firstDay = lastDay - WINDOW_DAYS + 1;
  const input = options.snapshots ?? loadSnapshots(options.snapshotDir ?? path.join(DATA, 'snapshots'), firstDay, asOf);
  const snapshots = eligibleSnapshots(input, firstDay, asOf);
  const catalogStale = !latest || now - latest >= FRESH;
  const result = {
    asOf: iso(asOf), catalogStale,
    days: new Set(snapshots.map(snapshot => snapshot.day)).size,
    snapshotThrough: snapshots.length ? iso(snapshots.at(-1).at) : null,
    observations: 0, changes: [],
  };
  if (catalogStale) return result;

  const shopState = options.shopState ?? (options.snapshotDir || options.snapshots ? {} : readShopState());
  const { byShop, candidates } = makeCandidates(catalog, shopTimes, shopState, now);
  for (const snapshot of snapshots) collectSnapshot(snapshot, byShop);
  for (const offer of candidates) {
    if (offer.conflict) continue;
    result.observations += offer.archive.size;
    const change = measureChange(offer, lastDay);
    if (change) result.changes.push(change);
  }
  result.changes.sort((a, b) => b.changedAt.localeCompare(a.changedAt)
    || a.shop.localeCompare(b.shop) || a.id.localeCompare(b.id));
  return result;
}

module.exports = { buildHistory, identity, cents, normalized, normalizedWeight };
