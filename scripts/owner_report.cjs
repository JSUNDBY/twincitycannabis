'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const vm = require('node:vm');

// Build from committed releases only, including when the checkout contains an
// in-progress scrape. Pass the checkout path when running outside scripts/.
const repo = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const market = require(path.join(repo, 'js/market.js'));
const { prepareCatalog } = require(path.join(repo, 'js/menu_coverage.js'));
const { offerEvidence } = require(path.join(repo, 'scripts/offer_evidence.js'));
const { normalized } = require(path.join(repo, 'scripts/index_history.js'));

const feeds = ['blaze', 'carrot', 'dispensary_shop', 'dutchie', 'jane',
  'meadow', 'nativecare', 'sweed', 'treez', 'full_menu'];
const feedPath = name => 'scraper/data/' + name + '_products.json';
const catalogPath = 'js/data.js';
const statePath = 'scraper/data/menu_observed.json';
const statusPath = 'status.json';
const slug = 'levitated-cannabis';
const fallbackName = 'Levitated Dispensaries';
const city = 'Minneapolis';
const clock = Date.now();
const hour = 3_600_000;
const day = 24 * hour;
const maxHistoryDays = 15;
// The scheduled Central-time runs can be nine hours apart over fall-back.
const overdueAfter = 11 * hour;
const minOffers = 3;
const minPeers = 3;
const categories = { ...market.categories, topical: 'Topicals', tincture: 'Tinctures' };

function git(args, input) {
  return execFileSync('git', args, {
    cwd: repo, input, stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 48 * 1024 * 1024,
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1', GIT_OPTIONAL_LOCKS: '0' },
  });
}

function readBlobs(refs) {
  if (!refs.length) return [];
  const result = git(['cat-file', '--batch'], refs.join('\n') + '\n');
  let offset = 0;
  return refs.map(ref => {
    const end = result.indexOf(10, offset);
    assert(end >= offset, 'Unexpected Git batch response');
    const header = result.toString('utf8', offset, end);
    offset = end + 1;
    if (header === ref + ' missing') return null;
    const match = header.match(/^[0-9a-f]+ blob (\d+)$/);
    assert(match, 'Expected a Git blob for ' + ref);
    const next = offset + Number(match[1]);
    assert.equal(result[next], 10, 'Truncated Git blob');
    const value = result.toString('utf8', offset, next);
    offset = next + 1;
    return value;
  });
}

function timestamp(value) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value || '')) return NaN;
  return Date.parse(value);
}

function statusCycles() {
  const log = git(['log', '-120', '--first-parent', '--format=%H%x09%cI', 'HEAD', '--', statusPath])
    .toString('utf8').trim();
  const commits = log ? log.split('\n').map(line => line.split('\t')) : [];
  const blobs = readBlobs(commits.map(([commit]) => commit + ':' + statusPath));
  const releases = commits.flatMap(([commit, committedAt], index) => {
    if (blobs[index] === null) return [];
    const record = JSON.parse(blobs[index]);
    const cycle = record?.cycle?.match(/^(\d{4}-\d\d-\d\d)T(\d{2})(\d{2})$/);
    if (!cycle || !Array.isArray(record.held)) return [];
    const cycleTime = timestamp(cycle[1] + 'T' + cycle[2] + ':' + cycle[3] + ':00Z');
    const publishedTime = timestamp(record.published_at);
    if (!(cycleTime <= publishedTime && publishedTime - cycleTime <= 2 * hour
        && publishedTime <= timestamp(committedAt) && timestamp(committedAt) <= clock)) return [];
    return [{ ...record, commit, cycleTime, publishedTime }];
  }).sort((a, b) => b.cycleTime - a.cycleTime || b.publishedTime - a.publishedTime);
  // Status edits and reruns can repeat a cycle. Use its newest release record.
  const seen = new Set();
  return releases.filter(status => {
    if (seen.has(status.cycle)) return false;
    seen.add(status.cycle);
    return true;
  });
}

function releaseState(status) {
  if (status.reverted === true) return 'reverted';
  if (status.reverted !== false || status.stamped !== true) return 'unstamped';
  return status.held.includes(slug) ? 'held' : 'candidate';
}

const validPrice = price => Number.isFinite(price) && price > 0
  && Math.abs(Math.round(price * 100) - price * 100) < 0.000001;
const categoryLabel = category => categories[category] ?? category;
const storeName = store => store.name?.trim() || store.id;

function load(status) {
  const { commit, publishedTime: now } = status;
  const files = [catalogPath, statePath, ...feeds.map(feedPath)];
  const [source, state, ...platforms] = readBlobs(files.map(file => commit + ':' + file));
  if (!source || !state) return null;

  const context = vm.createContext({ window: {} }, { codeGeneration: { strings: false, wasm: false } });
  vm.runInContext(source, context, { timeout: 4500, filename: catalogPath });
  const catalog = context.window.TCC;
  if (!Array.isArray(catalog?.dispensaries) || !Array.isArray(catalog.products) || !catalog.menuObserved) return null;
  const local = catalog.dispensaries.filter(s => market.cityKey(s.city) === market.cityKey(city));
  const shops = new Map(local.map(s => [s.id, s]));
  const shop = shops.get(slug);
  if (!shop) return null;

  prepareCatalog(catalog, now);
  const shopState = JSON.parse(state)?.shops || {};
  const observedAt = catalog.menuObserved[slug];
  // A gate may retain an older menu, or stamp a partial menu after the hold
  // expires. Neither is evidence of a fully read shop in this cycle.
  const held = new Set(status.held);
  const current = new Set(local.filter(({ id }) => {
    const gate = shopState[id];
    return !held.has(id) && !catalog.uploadedShops.has(id) && !gate?.held_since
      && timestamp(gate?.expired_at) !== now && timestamp(gate?.observed_at) === now
      && timestamp(catalog.menuObserved[id]) === now;
  }).map(s => s.id));
  if (!current.has(slug)) return null;

  const localCatalog = { ...catalog,
    dispensaries: local.filter(s => current.has(s.id)),
    products: catalog.products.filter(p => Object.keys(p.prices || {}).some(id => current.has(id))),
  };
  // The legacy array feeds lack capture timestamps. Require their blob to
  // have changed in this release as well as a matching per-shop gate stamp.
  const changed = new Set(git(['diff-tree', '--root', '-m', '--first-parent',
    '--no-commit-id', '--name-only', '-r', commit, '--', ...feeds.map(feedPath)])
    .toString('utf8').trim().split('\n'));
  const sourceFeeds = Object.fromEntries(feeds.map((name, index) => {
    if (!platforms[index]) return [name, null];
    const data = JSON.parse(platforms[index]);
    if (Array.isArray(data)) return [name, changed.has(feedPath(name)) ? data : null];
    const captured = timestamp(data?.scraped_at);
    return [name, captured >= status.cycleTime && captured <= now ? data : null];
  }));

  const evidence = offerEvidence(localCatalog, { now, feeds: sourceFeeds, shopState });
  if (!Object.values(evidence).some(ids => ids.includes(slug))) return null;
  return { catalog, localCatalog, evidence, now, observedAt, shop, shops, current, status };
}

function packFor(p) {
  let weight = normalized(p.weight);
  const label = normalized(p.name);
  if (['flower', 'pre-roll', 'cartridge', 'concentrate'].includes(p.category)) {
    const fractions = { '1/8': 3.5, '1/4': 7, '1/2': 14, '1': 28 };
    const oz = weight.match(/^(1\/[248]|1)\s*(?:oz|ounces?)$/);
    const grams = weight.match(/^(\d*\.?\d+)\s*(?:g|grams?)$/);
    if (oz) weight = fractions[oz[1]] + ' g';
    else if (grams && Number(grams[1]) > 0) weight = Number(grams[1]) + ' g';
    else return null;
    if (p.category === 'pre-roll') {
      const count = label.match(/\b(\d+)\s*[- ]?\s*(?:pk|pack|ct|count)\b/);
      if (count && Number(count[1]) > 1) weight += ' · ' + Number(count[1]) + '-pack';
      else if (/\bmultipack\b/.test(label)) return null;
    }
    if (p.category === 'cartridge') {
      const type = normalized(p.name + ' ' + (p.type || ''));
      if (/\b(?:disposable|disposables|aio|all[- ]in[- ]one)\b/.test(type)) weight += ' · disposable';
      else if (/\b(?:pod|pods|pax)\b/.test(type)) weight += ' · pod';
      else if (/\b(?:cartridge|cartridges|cart|carts|510)\b/.test(type)) weight += ' · cartridge';
      else return null;
    }
    return weight;
  }
  const full = label + ' ' + weight;
  const quantity = weight.match(/^(\d*\.?\d+)\s*(mg|ml|fl\s*oz|oz|g)$/);
  const count = full.match(/\b(\d+)\s*[- ]?\s*(?:pk|pack|ct|count|cans?|pieces?)\b/);
  if (p.category === 'edible' && count) {
    const thc = label.match(/(?<![\d.])(\d+(?:\.\d+)?)\s*mg\s*thc\b/);
    const doses = [...label.matchAll(/(?<![\d.])(\d+(?:\.\d+)?)\s*mg\b/g)];
    const dose = thc || (doses.length === 1 && !/\b(?:cbd|cbg|cbn|cbc)\b/.test(label) ? doses[0] : null);
    if (dose && Number(dose[1]) > 0) return Number(dose[1]) + ' mg labeled · ' + Number(count[1]) + '-pack';
    return null;
  }
  if (quantity && count) return Number(quantity[1]) + ' ' + quantity[2] + ' · ' + Number(count[1]) + '-pack';
  if (quantity && ['tincture', 'topical'].includes(p.category)) return Number(quantity[1]) + ' ' + quantity[2];
  return null;
}

function benchmarks(cycle) {
  const groups = new Map();
  for (const p of cycle.localCatalog.products) {
    const ids = cycle.evidence[p.id] || [];
    if (!ids.length) continue;
    const pack = packFor(p);
    if (!pack) continue;
    const key = p.category + '|' + pack;
    const group = groups.get(key) || { key, category: p.category, categoryLabel: categoryLabel(p.category), pack, offers: new Map() };
    groups.set(key, group);
    for (const id of ids) {
      const price = p.prices[id];
      assert(validPrice(price) && cycle.current.has(id) && (p.menu_type || 'rec') === 'rec');
      if (!group.offers.has(id)) group.offers.set(id, []);
      group.offers.get(id).push({ id: p.id, name: market.displayName(p), price });
    }
  }
  const rows = [];
  for (const { offers, ...group } of groups.values()) {
    const own = offers.get(slug) || [];
    if (!own.length) continue;
    const peers = [...offers.entries()].filter(([id, sample]) => id !== slug && sample.length >= minOffers)
      .map(([shopId, sample]) => ({
        shopId, shopName: storeName(cycle.shops.get(shopId)), median: market.median(sample.map(p => p.price)),
        count: sample.length, offers: sample,
      })).sort((a, b) => a.median - b.median || a.shopName.localeCompare(b.shopName));
    rows.push({ ...group, shopOffers: own, shopMedian: market.median(own.map(p => p.price)), shopCount: own.length,
      peerMedian: peers.length >= minPeers ? market.median(peers.map(s => s.median)) : null,
      peerCount: peers.length, peers });
  }
  return rows.sort((a, b) => Number(b.peerMedian !== null) - Number(a.peerMedian !== null)
    || b.shopCount - a.shopCount || a.key.localeCompare(b.key));
}

function currentItems(cycle) {
  const matches = new Map();
  for (const group of market.pairs(market.comparisons(cycle.localCatalog, cycle.now, cycle.evidence))) {
    const own = group.offers.find(p => p.shop === slug);
    if (!own) continue;
    const peerOffers = group.offers.filter(p => p.shop !== slug).map(p => ({
      shopId: p.shop, shopName: storeName(cycle.shops.get(p.shop)), price: p.price,
    }));
    matches.set(own.id, peerOffers);
  }
  return cycle.catalog.products.filter(p => validPrice(p.prices?.[slug]) && p.name?.trim() && p.category)
    .map(p => ({
      id: p.id, name: market.displayName(p), brand: p.brand || '', category: p.category, categoryLabel: categoryLabel(p.category),
      pack: p.weight || packFor(p) || '', price: p.prices[slug], menuType: p.menu_type || 'rec',
      verified: cycle.evidence[p.id]?.includes(slug) === true,
      peerOffers: matches.get(p.id) || [],
    })).sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name) || a.price - b.price);
}

function attempt(status, state) {
  if (!status) return null;
  const summary = { cycle: status.cycle, publishedAt: status.published_at, commit: status.commit, state };
  if (state !== 'held') return summary;
  const [record] = readBlobs([status.commit + ':' + statePath]);
  const gate = record ? JSON.parse(record)?.shops?.[slug] : null;
  const reasons = { 'fetch failed': 'failed', 'fetch partial': 'partial' };
  return { ...summary, reason: reasons[gate?.reason] ?? 'coverage', heldSince: gate?.held_since ?? null };
}

function earlierDate(date, numDays) {
  return new Date(Date.parse(date) - numDays * day).toISOString().slice(0, 10);
}

function build() {
  const statuses = statusCycles();
  const latest = statuses[0];
  const updates = [];
  let latestAttempt = null;
  let selected;

  for (const status of statuses) {
    const state = releaseState(status);
    if (state === 'candidate') selected = load(status);
    const update = attempt(status, state === 'candidate' ? selected ? 'published' : 'unverified' : state);
    if (!latestAttempt) latestAttempt = update;
    if (updates.length < 4 || selected) updates.push(update);
    if (selected) break;
  }

  if (selected) {
    // Keep the most recent prior hold visible after a recovery.
    const priorHold = statuses.find(s => s.cycleTime < selected.status.cycleTime && releaseState(s) === 'held');
    if (priorHold && !updates.some(s => s.state === 'held')) updates.push(attempt(priorHold, 'held'));
  }

  const asOf = selected?.observedAt ?? null;
  const observedDate = selected ? market.day.format(selected.now) : null;
  const isOverdue = selected ? clock - selected.now >= overdueAfter : null;
  let state = 'unavailable';
  if (selected) {
    if (isOverdue) state = 'stale';
    else if (latest === selected.status) state = 'fresh';
    else state = latestAttempt.state === 'held' ? 'held' : 'incomplete';
  }
  const source = {
    cycle: selected?.status.cycle ?? null,
    observedAt: asOf,
    publishedAt: selected?.status.published_at ?? null,
    commit: selected?.status.commit ?? null,
    generatedAt: new Date(clock).toISOString(),
    scope: city,
    state,
    latestAttempt,
    laterHold: updates.find(s => s.state === 'held' && (!asOf || timestamp(s.publishedAt) > timestamp(asOf))) ?? null,
    updates,
    observedDate,
    comparisonDate: observedDate ? earlierDate(observedDate, 7) : null,
    trendDays: 0,
    minOffersPerPeer: minOffers,
    minPeers,
    timeZone: 'America/Chicago',
  };
  const shop = { id: slug, name: selected ? storeName(selected.shop) : fallbackName, city };
  if (!selected) {
    return { shop, asOf, currency: 'USD', source, counts: { listed: 0, verified: 0, exactMatches: 0 },
      categoryCounts: {}, items: [], benchmarks: [] };
  }

  const rows = benchmarks(selected);
  const trends = new Map(rows.map(r => [r.key, []]));
  // Use the latest supported release on each Central date. Missing dates
  // remain gaps, and no offer is joined to a product ID from a later release.
  const firstDate = earlierDate(observedDate, maxHistoryDays - 1);
  const days = new Set();
  for (const status of statuses) {
    const date = market.day.format(status.publishedTime);
    if (date < firstDate) break;
    if (status.cycleTime > selected.status.cycleTime || days.has(date) || releaseState(status) !== 'candidate') continue;
    const archive = status === selected.status ? selected : load(status);
    if (!archive) continue;
    days.add(date);
    for (const row of archive === selected ? rows : benchmarks(archive)) {
      if (!trends.has(row.key)) continue;
      trends.get(row.key).push({ date, observedAt: archive.observedAt,
        shopMedian: row.shopMedian, shopCount: row.shopCount, peerMedian: row.peerMedian, peerCount: row.peerCount });
    }
  }
  for (const row of rows) row.trend = trends.get(row.key).reverse();
  source.trendDays = days.size;

  const items = currentItems(selected);
  const counts = { listed: items.length, verified: items.filter(p => p.verified).length,
    exactMatches: items.filter(p => p.peerOffers.length).length };
  const categoryCounts = Object.fromEntries([...new Set(items.map(p => p.category))].map(category => {
    const sample = items.filter(p => p.category === category);
    return [category, { listed: sample.length, verified: sample.filter(p => p.verified).length }];
  }));
  assert(items.length && counts.verified && counts.verified <= counts.listed);
  assert.equal(new Set(items.map(p => p.id)).size, items.length, 'Duplicate menu item IDs');
  assert(rows.every(row => (row.peerMedian === null) === (row.peerCount < minPeers)));
  assert(items.every(item => item.verified || item.peerOffers.length === 0));
  return { shop, asOf, currency: 'USD', source, counts, categoryCounts, items, benchmarks: rows };
}

process.stdout.write(JSON.stringify(build()) + '\n');
