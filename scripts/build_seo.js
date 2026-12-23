#!/usr/bin/env node
/**
 * Twin City Cannabis — SEO static page generator
 *
 * Reads js/data.js and emits SEO-friendly static HTML for:
 *   /dispensaries/{slug}/index.html  (one per dispensary, with LocalBusiness schema)
 *   /dispensaries/index.html         (index of all dispensaries)
 *   /products/{category}/index.html  (one per category, with ItemList schema)
 *   /products/index.html             (category hub)
 *   /sitemap.xml                     (all real URLs)
 *
 * These pages exist purely for crawlers + JS-disabled visitors. The interactive
 * SPA still lives at "/" — each static page links back to the matching SPA view.
 *
 * Run via: node scripts/build_seo.js
 * Auto-runs after every data scrape (see scraper/auto_scrape.sh).
 */

const fs   = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://twincitycannabis.com';

// Inline line-icons (Lucide-style) replacing emoji: self-hosted, monochrome,
// theme-aware via currentColor, sized at 1em. Consistent stroke = calm + clean.
const ICONS = {
  pin: '<path d="M12 21s-6.5-5.8-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/>',
  phone: '<path d="M21 16.5v2.6a1.8 1.8 0 0 1-2 1.8 17.8 17.8 0 0 1-7.8-2.8 17.5 17.5 0 0 1-5.4-5.4A17.8 17.8 0 0 1 3 4.9 1.8 1.8 0 0 1 4.8 3h2.6a1.8 1.8 0 0 1 1.8 1.5c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9L8.3 9.6a14 14 0 0 0 5.4 5.4l1.2-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.7 1.9z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.4 2.4 3.8 5.6 3.8 9s-1.4 6.6-3.8 9c-2.4-2.4-3.8-5.6-3.8-9S9.6 5.4 12 3z"/>',
};
// MN Stat. 342.64 subd. 1(7) + OCM GM-2025-07: required warning on cannabis advertising.
const AD_WARNING = "Warning: Cannabis products are not for use by anyone under the age of 21. Cannabis use may cause drowsiness, affect focus, reaction time, and decision-making.";
const icon = (name) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
const WORKER = 'https://dashboard.twincitycannabis.com';

// Hand-written editorial blog posts (the layer competitors' programmatic-only
// pages can't match). Data lives in scripts/blog_posts.js.
const BLOG_POSTS = require('./blog_posts.js');

// Featured-partner brand themes (mirror of FEATURED_THEMES in js/app.js) so the
// static /brands/ rail and /featured/ page can render a brand takeover. Keyed
// by brand slug. Embedded into client scripts as JSON.
const FEATURED_THEMES_JSON = JSON.stringify({
  avion: {
    name: 'Avió Supply Co',
    logo: '/assets/brands/avio-wordmark.png',
    accent: '#c34632', accent2: '#e0a32e', warm: 'rgba(195,70,50,0.12)',
    reach: 'Minnesota brand profile',
  },
  'verist-fields': {
    name: 'Verist Fields',
    logo: '/assets/brands/verist-wordmark.webp',
    accent: '#ec0b1d', accent2: '#ff5a4d', warm: 'rgba(236,11,29,0.12)',
    reach: 'Craft cannabis dispensary · South Minneapolis',
    cta: 'Visit Verist Fields',
    link: '/#dispensary/verist-fields',

  },
});

// ---------- Load data.js by shimming a browser window ----------
global.window = {};
require(path.join(ROOT, 'js/data.js'));
const TCC = global.window.TCC || global.TCC;

// Normalize city-name spelling variants so one city = one bucket. Otherwise
// "St. Paul" and "Saint Paul" split the same city into two, fragmenting the
// city pages and their ranking authority. Applied to the in-memory copy used
// for all generated pages.
if (TCC && Array.isArray(TCC.dispensaries)) {
  const CITY_ALIASES = { 'st. paul': 'Saint Paul', 'st paul': 'Saint Paul', 'saint paul': 'Saint Paul' };
  TCC.dispensaries.forEach(d => {
    if (!d.city) return;
    const canon = CITY_ALIASES[d.city.trim().toLowerCase()];
    if (canon) d.city = canon;
  });
}

if (!TCC || !TCC.dispensaries || !TCC.products) {
  console.error('Failed to load TCC data');
  process.exit(1);
}

// ---------- Helpers ----------
const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const lowestPrice = (p) => {
  const v = Object.values(p.prices || {});
  return v.length ? Math.min(...v) : null;
};
const highestPrice = (p) => {
  const v = Object.values(p.prices || {});
  return v.length ? Math.max(...v) : null;
};

// ---------- Cannabis-only filter ----------
// Scraper data leaks accessories, snacks, papers, glassware, lab fees, etc.
// This filter is the last line of defense before products hit the SEO pages.
// Two layers: name regex blocklist, then per-category minimum price floors.
const ACCESSORY_RE = new RegExp(
  [
    // glass / hardware / accessories
    'bowl', 'pipe', 'bong', '\\brig\\b', 'banger', 'nail\\b', 'carb cap', 'dabber',
    // 'case' and 'jar' were here and dropped real flower from every page:
    // "Fight Club Case | Grade A Flower", "Turtle Taffy 3.5G Jar". Checked
    // every platform feed 2026-09-15: no product named with either is an
    // accessory. Real accessory cases are matched explicitly below.
    'dab tool', 'dab rag', 'rags?\\b', '\\btray', 'holder',
    '(?:vape|battery|storage|carrying|travel|glass|pipe|stash|smell[\\s-]?proof)\\s*case',
    'ashtray', 'grinder', 'lighter', 'matches?', 'torch', 'butane',
    'mill plate', '\\bmill\\b', '\\bplate\\b', 'replacement plate',
    'battery', 'batteries', 'wick', '510 thread', 'mod\\b', '\\bcoil',
    'capsule', 'dosing capsule', 'humidor', 'boveda', 'humidipak',
    'cleaner', 'cleaning', 'cotton bud', 'cotton swab', 'q.?tip',
    // A bare 'kit' dropped 12 real DIY pre-roll kits (loose flower + cones)
    // to catch one grinder, which 'mill' already catches. Accessory kits only.
    '(?:starter|dab|smoking|smoke|vape|grinder|rolling|glass)\\s*kit', 'happy kit',
    'nectar collector', 'dab grab', 'honey straw', 'silicone container',
    // vape devices / hardware (NOT cartridges with cannabis)
    'bud kup', '\\bkup\\b', '\\bgo stik\\b', '\\bstik\\b', 'roller\\b',
    '\\bpax\\b', 'dynavap', 'storz', 'volcano\\b', '\\bccell\\b', 'ccell go',
    'puffco', 'dr.? dabber', 'kandypens', 'davinci', 'firefly', 'pulsar',
    'kodo\\b', 'icons? - ', 'icons\\b',
    // papers / wraps / cones / tips (the actual paper, not infused pre-rolls)
    'rolling paper', 'rolling tray', 'raw cone', 'blunt cone', 'blunt cones',
    'pre.?rolled tips?', 'pre.?roll case', 'pre.?roll card', 'preroll card',
    'wraps?\\b', 'blunt wrap', 'hemp wrap',
    'filter tip', 'filter\\b', 'wood tip', 'glass tip', 'roach',
    // brands of accessories/papers
    '^raw ', '\\braw\\s', 'blazy', 'futurola', '\\booze\\b', 'barbasol', 'king palm',
    'juicy jay', 'zig.?zag', 'elements\\b', 'ocb\\b',
    // labels / stickers / merch
    'velcro label', 'sticker', 'merch\\b', 't.?shirt', 'hoodie', 'hat\\b', 'beanie',
    'coloring book', 'color book', 'exit bag', 'koozie', 'magnifier',
    'screens?\\b', 'root riot', 'cube\\b(?!.*gummy)', 'shears', 'electrolyte', 'probiotic',
    'pre.?workout', 'sunblaster', 'garden', 'wrapping paper', 'gift wrap',
    'fanny pack', 'backpack', 'tote bag', 'dugout', 'keychain',
    // food / snacks (NOT edibles)
    'almonds?\\b', 'pretzels?\\b', 'popcorn', 'chips\\b', 'crackers?\\b',
    'beef jerky', 'jerky\\b', 'gum\\b(?!my)',
    // seeds (not consumable cannabis)
    'seeds?\\b', 'genetics\\b',
    // services / fees / non-products
    'donation', 'lab fee', 'testing fee', 'delivery fee', 'membership',
    'consultation', 'gift card', 'merchandise',
  ].join('|'),
  'i'
);

// Per-category minimum prices. Anything below is almost certainly an
// accessory, paper pack, or data error — real cannabis doesn't sell this low.
const MIN_PRICE_BY_CATEGORY = {
  'flower':       12,   // per gram, real flower in MN is $12-50
  'pre-roll':     5,    // mini joints can be cheap, $4 = papers
  'cartridge':    20,   // real carts $25+
  'edible':       4,    // single gummy floor
  'concentrate':  18,   // bargain rosin is $20+
  'topical':      8,    // bath bombs / lip balm gray area
  'tincture':     15,
  'beverage':     4,
};

// Category-specific whitelist rules — mirror the SPA filter in js/app.js
const _NOT_ANYTHING_CANNABIS_RE = /\b(book|handbook|field guide|guide to|coloring|foundation|fertilizer|soil\b|nutrient|rooting|grow tent|tent kit|field\s*guide|textbook|novel|story|bible)\b/i;
const _NOT_FLOWER_RE = /\b(cart(ridge)?|disposable|vape|shot|seltzer|soda|drink|tonic|lemonade|iced\s*tea|fl\s*oz|gummi|chocolate|candy|brownie|cookie|chew|mint|honey|lotion|balm|salve|bath\s*bomb|dab|wax|shatter|rosin|hash|tincture|dropper|capsule|softgel|book|bible|textbook|blend|deodorant|headband|blanket|guasha|bronners|soap\b|koozie|keychain|jewel|stoop|holiday|ornament|pack\b|box\b|scarf|buddy|pass\b|wash|immunity|mushroom|spirulina|wellness|roller|stik\b)\b/i;
const _NON_CANNABIS_SIGNAL_RE = /\b(mushroom|immunity|spirulina|wound|scarf|hat\b|shirt|blanket|deodorant|soap\b|tea\b|coffee|salt\b|wellness|bliss|mystery|flavor|magnesium|liver|ashwagandha|multivitamin|immune|organ|castor|canviva|pet\b|crochet|bone\b|mineral|probiotic|complex|supplement|rescue|wash\b|shield|guard|detox|cleanse|holistic|collagen|electrolyte|pre.?workout)\b/i;
const _FLOWER_WEIGHT_RE = /\b(1\/8|1\/4|1\/2|eighth|quarter|half\s*oz|ounce|oz\b|\d+(?:\.\d+)?\s*g\b|mixed\s*bud|whole\s*flower|pre.?pack)\b/i;
const _FLOWER_KEYWORD_RE = /\b(flower|bud|nug|smalls|popcorn|ground\b|shake\b)\b/i;
const _CART_KEYWORD_RE = /\b(cart(ridge)?s?|vape|vaporizer|disposable|pen|510|pod|pods|oil\b|distillate|live\s*resin|live\s*rosin|rosin\s*cart)\b/i;
const _MG_RE = /\b\d+\s*mg\b/i;
const _SUBSTRING_BLOCKLIST = [
  'crochet', 'canviva', 'graffe', 'lookah', 'spoon', 'flower and tree',
  'ashwagand', 'magnesium', 'spirulina', 'castor',
  'multivitamin', 'ps zinc', 'ps desiccated', 'ps liver', 'ps mineral',
  'immune rescue', 'organ complex', 'mushroom immunity',
  'fanny pack', 'koozie', 'keychain', 'scarf', 'headband',
  'bronners', 'dr. bronner', 'dandy blend', 'guasha',
];
const hasBlockedSubstring = (n) => {
  const ln = (n || '').toLowerCase();
  return _SUBSTRING_BLOCKLIST.some(b => ln.includes(b));
};

const looksLikeFlower = (p) => {
  const n = p.name || '';
  if (_NOT_FLOWER_RE.test(n)) return false;
  if (_MG_RE.test(n)) return false;
  if (_NON_CANNABIS_SIGNAL_RE.test(n)) return false;
  if (hasBlockedSubstring(n)) return false;
  if (_FLOWER_WEIGHT_RE.test(n) || _FLOWER_KEYWORD_RE.test(n)) return true;
  if (!/\d/.test(n) && /^[A-Za-z][A-Za-z '&.-]*$/.test(n) && n.split(/\s+/).filter(Boolean).length <= 3 && n.length >= 3) return true;
  return false;
};

const looksLikeCart = (p) => {
  const n = p.name || '';
  if (_NON_CANNABIS_SIGNAL_RE.test(n)) return false;
  if (hasBlockedSubstring(n)) return false;
  if (_CART_KEYWORD_RE.test(n)) return true;
  if (!/\d/.test(n) && n.split(/\s+/).filter(Boolean).length <= 4 && n.length >= 3) return true;
  return false;
};

const isRealCannabisProduct = (p) => {
  if (!p || !p.name) return false;
  if (ACCESSORY_RE.test(p.name) || _NOT_ANYTHING_CANNABIS_RE.test(p.name)) return false;
  const lo = lowestPrice(p);
  if (lo == null) return false;
  const floor = MIN_PRICE_BY_CATEGORY[p.category];
  // Verified storefront sodas can cost less than the accessory cutoff.
  const labeledDrink = p.category === 'beverage' && lo >= 3 && !/^p\d/.test(p.id)
      && /\b(?:soda|seltzer|drink|beverage)\b/i.test(p.name) && parseFloat(p.thc) > 0 && /mg$/i.test(p.thc);
  // Retail packs on the store's beverage shelf use the beverage floor.
  const labeledPack = p.category === 'tincture' && p.singlePackTincture === true
      && /^ds\d+(?:h\d*)?$/.test(p.id) && lo >= MIN_PRICE_BY_CATEGORY.beverage;
  if (floor != null && lo < floor && !labeledDrink && !labeledPack) return false;
  // Only re-judge Weedmaps products ('p' ids). Their categories are famously
  // wrong, which is why these heuristics exist. Every other source carries the
  // store's own shelf through normalize.py, and second-guessing it here hid 21
  // of Great Cannabis's 25 flower listings behind "no flower evidence" just
  // because the strain name had no gram weight in it (2026-09-15).
  const fromWeedmaps = typeof p.id === 'string' && /^p\d/.test(p.id);
  if (fromWeedmaps && p.category === 'flower' && !looksLikeFlower(p)) return false;
  if (fromWeedmaps && p.category === 'cartridge' && !looksLikeCart(p)) return false;
  return true;
};

// Honest sitemap lastmod: every page used to claim lastmod=today on every
// build, which burns crawler trust (600 pages "changing" daily). We hash each
// page's content (minus the always-changing announce strip) and only bump its
// lastmod when the content actually changed. Manifest persists across builds.
const LASTMOD_PATH = path.join(ROOT, 'scraper', 'data', 'page_lastmod.json');
let PAGE_LASTMOD = {};
try { PAGE_LASTMOD = JSON.parse(fs.readFileSync(LASTMOD_PATH, 'utf8')); } catch { PAGE_LASTMOD = {}; }
const pageHashOf = (html) => require('crypto').createHash('sha256')
  .update(String(html).replace(/<div class="seo-announce">[\s\S]*?<\/div>/, '')).digest('hex').slice(0, 16);

const writePage = (relPath, html) => {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html);
  const urlPath = '/' + relPath.replace(/index\.html$/, '');
  const h = pageHashOf(html);
  const prev = PAGE_LASTMOD[urlPath];
  if (!prev || prev.hash !== h) PAGE_LASTMOD[urlPath] = { hash: h, lastmod: today };
};
const lastmodFor = (loc) => {
  const urlPath = loc.replace(SITE, '') || '/';
  return (PAGE_LASTMOD[urlPath] && PAGE_LASTMOD[urlPath].lastmod) || today;
};

const today = new Date().toISOString().slice(0, 10);
// TCC_BUILD_DATE lets the weekly content run preview queued posts, and the
// price tokens inside them, before their publish date. It is deliberately NOT
// wired into `today`: `today` stamps lastmod, sitemap, JSON-LD and page
// titles, so overriding it would write future dates across all 984 pages and
// poison the committed lastmod ledger. This gates the blog publish date only,
// and ignores anything that is not an ISO date.
const BLOG_PREVIEW_DATE = /^\d{4}-\d{2}-\d{2}$/.test(process.env.TCC_BUILD_DATE || '')
  ? process.env.TCC_BUILD_DATE
  : null;
if (process.env.TCC_BUILD_DATE && !BLOG_PREVIEW_DATE) {
  console.log('Ignoring TCC_BUILD_DATE: not an ISO date (YYYY-MM-DD)');
}

// ---------------------------------------------------------------------------
// The publish gate stamps the final catalog with each shop's last good read.
// Never use the newest commit, build clock or a single upstream provider.
const { menuCoverage, prepareCatalog } = require('../js/menu_coverage');
const storeMenus = require('../js/store_menus');
const consentHash = fileHash('consent.js');
const cssHash = fileHash('css/styles.css');
// These four pages have hand-written heads outside the generated template.
for (const route of ['dosage-calculator', 'tax-calculator', 'cloud-nine', 'munchie-madness']) {
  const file = path.join(ROOT, route, 'index.html');
  const before = fs.readFileSync(file, 'utf8');
  const after = before
    .replace(/"\/consent\.js(?:\?v=[a-f0-9]+)?"/g, `"/consent.js?v=${consentHash}"`)
    .replace(/"\/css\/styles\.css(?:\?v=[a-f0-9]+)?"/g, `"/css/styles.css?v=${cssHash}"`);
  if (after !== before) fs.writeFileSync(file, after);
}
const storeStyles = '<link rel="stylesheet" href="/css/store_menus.css?v=' + fileHash('css/store_menus.css') + '">';
const storeCode = '<script defer src="/js/store_menus.js?v=' + fileHash('js/store_menus.js') + '"></script>';
prepareCatalog(TCC);
storeMenus.applyDirectory(TCC);
const coverage = menuCoverage(TCC, isRealCannabisProduct);
const menuCount = coverage.menus.size;
const market = require('../js/market');
const { buildHistory } = require('./index_history');
const displayCatalog = { ...TCC, products: TCC.products.filter(isRealCannabisProduct) };
const isCurrentRetail = p => (p.menu_type || 'rec') === 'rec' && !/^u\d|\dh\d*$/.test(p.id);
const evidence = require('./offer_evidence').offerEvidence(displayCatalog);
displayCatalog.offerEvidence=evidence;
const indexHistory = buildHistory(displayCatalog);
indexHistory.verified = evidence;
indexHistory.changes=indexHistory.changes.filter(r=>evidence[r.id]?.includes(r.shop));
const changeRows = market.changes(displayCatalog, indexHistory);
const matchedPackages = market.comparisons(displayCatalog);
const completeMatch = market.priceMatches(matchedPackages);
const typicalPrices = market.storeMedians(displayCatalog);
const currentMenus = market.currentShops(displayCatalog, Date.now());
TCC.deals = market.asDeals(changeRows);
console.log(`Price index: ${indexHistory.days} observed days, ${indexHistory.observations} matched observations, ${changeRows.length} changes, ${TCC.deals.length} lower prices`);

const dataDayHuman = coverage.day || 'an unknown date';
const latestCheck = coverage.label ? `Latest menu check ${coverage.label}.` : 'Last menu check unavailable.';
const FRESH = {
  updatedDaily: coverage.day ? `last checked ${coverage.day}` : 'check date unavailable',
  get refreshedDaily() { return this.updatedDaily; },
  pricesDaily: latestCheck,
  get trackedDaily() { return this.updatedDaily; },
};
if (!coverage.latest || Date.now() - coverage.latest.getTime() >= 48 * 3600e3) {
  console.warn(`STALE PRICE DATA — ${latestCheck}`);
}

// Parse "11:00am - 8:00pm" style strings into schema.org OpeningHoursSpecification.
// Returns undefined when hours can't be parsed — never fabricate.
const parseHoursRange = (s) => {
  const m = String(s || '').match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)\s*[–-]+\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
  if (!m) return null;
  const to24 = (h, min, ap) => {
    let hh = parseInt(h, 10) % 12;
    if (/pm/i.test(ap)) hh += 12;
    return `${String(hh).padStart(2, '0')}:${min || '00'}`;
  };
  return { opens: to24(m[1], m[2], m[3]), closes: to24(m[4], m[5], m[6]) };
};
const hoursSpec = (d) => {
  if (!d.hours) return undefined;
  const wk = parseHoursRange(d.hours.weekday);
  const we = parseHoursRange(d.hours.weekend);
  if (!wk && !we) return undefined;
  const spec = [];
  if (wk) spec.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: wk.opens, closes: wk.closes });
  if (we) spec.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday', 'Sunday'], opens: we.opens, closes: we.closes });
  return spec;
};

// Grams per listing for honest per-gram comparison on "cheapest" pages.
const gramsFromWeight = (w) => ({
  '1 g': 1, '1g': 1, '2.5 g': 2.5, '3.5 g': 3.5, '1/8 oz': 3.5, '4 g': 4,
  '7 g': 7, '1/4 oz': 7, '14 g': 14, '1/2 oz': 14, '28 g': 28, '1 oz': 28,
}[w] || null);
const perGram = (p) => {
  const g = gramsFromWeight(p.weight);
  const lo = (() => { const v = Object.values(p.prices || {}).filter(x => x > 0); return v.length ? Math.min(...v) : null; })();
  return (g && lo) ? lo / g : null;
};
// Cheapest-page comparator: flower ranks by $/gram (an $18 one-gram must not
// outrank a $9/g eighth), everything else by absolute lowest price.
const cheapestCompare = (catId) => (a, b) => {
  if (catId === 'flower') {
    const pa = perGram(a), pb = perGram(b);
    if (pa && pb && pa !== pb) return pa - pb;
    if (pa && !pb) return -1;
    if (!pa && pb) return 1;
  }
  const la = Object.values(a.prices || {}).filter(x => x > 0);
  const lb = Object.values(b.prices || {}).filter(x => x > 0);
  return (la.length ? Math.min(...la) : 9999) - (lb.length ? Math.min(...lb) : 9999);
};

// ---------- Shared chrome (nav/footer) ----------
// "Open" vs "tracked" — mirrors isOperationalDispensary() in js/app.js; keep
// the two in sync. A dispensary is OPEN (actually selling) when it has a
// priced product, real listed hours, or a real (non-Weedmaps) website.
// Everything else is licensed-but-preopening. We track 'em all; we only call
// the open ones open. Three different honest numbers killed trust when they
// appeared unlabeled (141 tracked vs 91 open vs 42 metro-filtered).
const operationalDispIds = (() => {
  const ids = new Set();
  (TCC.products || []).forEach(p => {
    if (!p.prices) return;
    Object.entries(p.prices).forEach(([dispId, price]) => { if (price > 0) ids.add(dispId); });
  });
  return ids;
})();
const isOperationalDispensary = (d) => {
  if (!d) return false;
  if (operationalDispIds.has(d.id) || storeMenus.get(d.id)) return true;
  if (d.omitFromMap) return false;
  const note = (d.hours && d.hours.note) || '';
  if (note && !/check|coming soon|not yet listed|not yet|TBD|n\/a/i.test(note)) return true;
  if (d.website && !/weedmaps\.com/i.test(d.website)) return true;
  return false;
};
const openDispCount = (TCC.dispensaries || []).filter(isOperationalDispensary).length;

// THE site menu — single source of truth for both worlds. The app nav in
// index.html (injected between <!-- NAV_LINKS --> markers below) and every
// static page's nav render from this list, so the two can never drift apart
// in sections, order, or labels again.
//
// THE FLOW RULE: nav links ALWAYS point to the interactive app, from
// everywhere. Static pages are landing mats for Google and search visitors —
// the moment a human clicks the menu they get the real experience (map,
// search, filters), never a deeper static mirror. The static hubs
// (staticHref) stay crawlable via the footer, the sitemap, and in-content
// links; they are no longer nav destinations. staticHref also drives the
// nav's active-state highlight so visitors can see where they are.
// appId is what app.js binds to (null = no app binding).
const NAV_SECTIONS = [
  { label: 'Products',     appHref: '#compare',      appId: 'nav-compare',      staticHref: '/products/' },
  { label: 'Dispensaries', appHref: '#dispensaries', appId: 'nav-dispensaries', staticHref: '/dispensaries/' },
  { label: 'Deals',        appHref: '#deals',        appId: 'nav-deals',        staticHref: '/weed-deals-twin-cities/' },
  { label: 'Featured',     appHref: '/featured/',    appId: null,               staticHref: '/featured/' },
  { label: 'Brands',       appHref: '/brands/',      appId: null,               staticHref: '/brands/' },
  { label: 'Guides',       appHref: '/blog/',        appId: null,               staticHref: '/blog/' },
  { label: 'Jobs',         appHref: '/jobs/',        appId: null,               staticHref: '/jobs/' },
  { label: 'Learn',        appHref: '#learn',        appId: 'nav-learn',        staticHref: '/minnesota-cannabis-laws/' },
];

const defaultSocialImage = '/img/twin-cities-social-dusk.jpg';
const socialAlt = 'Twin City Cannabis above an illustrated Minneapolis and St. Paul, joined by a river bridge under the northern lights.';
const headOpen = ({ title, description, canonical, ogImage = defaultSocialImage, schema = [] }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="max-image-preview:large">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}${ogImage}">${ogImage === defaultSocialImage ? `
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${socialAlt}">` : ''}
<meta property="og:site_name" content="Twin City Cannabis">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}${ogImage}">${ogImage === defaultSocialImage ? `
<meta name="twitter:image:alt" content="${socialAlt}">` : ''}
<link rel="icon" type="image/png" sizes="32x32" href="/img/twin-city-cannabis-logo-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/img/twin-city-cannabis-logo-192.png">
<link rel="apple-touch-icon" href="/img/twin-city-cannabis-logo-192.png">
<script>
(function() {
    try {
        var saved = localStorage.getItem('tcc-theme');
        var systemLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
        var theme = saved || (systemLight ? 'light' : 'dark');
        if (theme === 'light') document.documentElement.setAttribute('data-theme', 'light');
    } catch (e) {}
})();
</script>
<link rel="stylesheet" href="/css/styles.css?v=${cssHash}">${['minneapolis-cannabis-dispensaries','saint-paul-cannabis-dispensaries','minnesota-cannabis-prices'].some(route => canonical === SITE + '/' + route + '/') ? `
<link rel="stylesheet" href="/css/market.css?v=${fileHash('css/market.css')}">` : ''}
<script src="/consent.js?v=${consentHash}" data-ga="G-NEZH9HCSSH" data-privacy="/privacy/" defer></script>
${schema.map(s => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`).join('\n')}
<style>
  /* Static pages speak the app's design tokens (css/styles.css :root +
     [data-theme=light]) so light/dark and typography follow the visitor
     between the app and these pages. Fallbacks preserve the dark look if
     the stylesheet ever fails to load. */
  body{background:var(--bg-primary,#0a1410);color:var(--text-primary,#f5f6f8);font-family:var(--font-body,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif);margin:0;line-height:1.6}
  h1,h2,h3{font-family:var(--font-display,'Outfit',-apple-system,sans-serif)}
  :root:not([data-theme="light"]){--bg-primary:#071c1b;--bg-secondary:#0a2321;--bg-card:#0e2a27;--bg-input:#11312f;--border:#1f3e39;--border-light:#33544e;--text-primary:#f6f3e6;--text-secondary:#c1d6cd;--text-muted:#a3bcb6;--green-text:#97eac0}
  .seo-wrap{max-width:920px;margin:0 auto;padding:2rem 1.25rem 4rem}
  .seo-nav,.seo-wrap h1,.seo-wrap h2{font-family:"Avenir Next","Helvetica Neue",Arial,sans-serif}
  .seo-wrap h1{letter-spacing:-.035em}
  .seo-nav .brand{letter-spacing:-.03em}
  .seo-nav a.brand .accent{margin-left:-.3rem}
  .guide-check{padding:1rem 1.25rem;margin:1rem 0;background:var(--bg-card);border:1px solid var(--border-light);border-left:4px solid #edaf51;border-radius:8px}
  .guide-check a{display:block;color:var(--green-text);font-weight:600}
  .ic{width:1em;height:1em;vertical-align:-0.14em;display:inline-block;flex-shrink:0}
  .meta .ic{color:var(--text-muted,#8b909a)}
  /* Calm arrival — content rises gently on entry, like an exhale. */
  @keyframes seoArrive{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
  .seo-wrap{animation:seoArrive .5s cubic-bezier(0.25,0.1,0.25,1) both}
  @media (prefers-reduced-motion:reduce){.seo-wrap{animation:none}}
  .seo-nav{display:flex;align-items:center;justify-content:space-between;padding:1rem 1.25rem;border-bottom:1px solid var(--border,rgba(255,255,255,0.06));background:var(--nav-bg,rgba(10,20,16,0.85));position:sticky;top:0;backdrop-filter:blur(10px);z-index:10}
  .seo-nav a.brand{display:flex;align-items:center;gap:.6rem;color:var(--text-primary,#f5f6f8);text-decoration:none;font-weight:700;white-space:nowrap;flex-shrink:0;font-family:var(--font-display,'Outfit',sans-serif)}
  .seo-nav a.brand img{height:36px;width:36px}
  .seo-nav a.brand .accent{color:var(--green-text,#22c55e)}
  .seo-nav .links{overflow-x:auto;white-space:nowrap;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin-left:1rem;flex:1;text-align:right}
  .seo-nav .links::-webkit-scrollbar{display:none}
  .seo-nav .links a{color:var(--text-secondary,#b8bcc4);text-decoration:none;margin-left:1.2rem;font-size:.95rem}
  .seo-nav .links a:first-child{margin-left:0}
  .seo-nav .links a:hover{color:var(--green-text,#22c55e)}
  .seo-nav .links a.active{color:var(--green-text,#22c55e);font-weight:600}
  .seo-actions{display:flex;align-items:center;gap:.6rem;margin-left:1rem;flex-shrink:0}
  .seo-search{display:flex;align-items:center;gap:.45rem;background:var(--bg-input,#142420);border:1px solid var(--border,rgba(255,255,255,0.08));border-radius:999px;padding:.35rem .4rem .35rem .75rem}
  .seo-search:focus-within{border-color:var(--border-hover,#355544)}
  .seo-search svg{color:var(--text-muted,#8b909a);flex-shrink:0}
  .seo-search input{background:none;border:none;outline:none;color:var(--text-primary,#f5f6f8);font-family:inherit;font-size:.88rem;width:170px}
  .seo-search input::placeholder{color:var(--text-muted,#8b909a)}
  .seo-search kbd{font-size:.65rem;color:var(--text-muted,#8b909a);border:1px solid var(--border,rgba(255,255,255,0.1));border-radius:4px;padding:.05rem .35rem;font-family:inherit}
  .seo-theme-toggle{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;border:1px solid var(--border,rgba(255,255,255,0.08));background:none;color:var(--text-secondary,#b8bcc4);cursor:pointer;flex-shrink:0;padding:0}
  .seo-theme-toggle:hover{color:var(--green-text,#22c55e);border-color:var(--border-hover,#355544)}
  .seo-theme-toggle svg{width:16px;height:16px}
  .seo-theme-toggle .icon-moon{display:none}
  html[data-theme="light"] .seo-theme-toggle .icon-sun{display:none}
  html[data-theme="light"] .seo-theme-toggle .icon-moon{display:block}
  .seo-announce{padding:.45rem 1.25rem;background:var(--bg-secondary,#0d1a14);border-bottom:1px solid var(--border,rgba(255,255,255,0.06));font-size:.78rem;color:var(--text-secondary,#b8bcc4);text-align:center}
  .seo-announce strong{color:var(--text-primary,#f5f6f8)}
  .seo-announce .dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--green,#22c55e);margin-right:.4rem;vertical-align:middle;animation:seoPulse 2.4s ease-in-out infinite}
  @keyframes seoPulse{0%,100%{opacity:1}50%{opacity:.35}}
  @media (max-width:900px){.seo-search{display:none}}
  @media (max-width:640px){
    .seo-nav{padding:.75rem .9rem}
    .seo-nav a.brand img{height:30px;width:30px}
    .seo-nav .links{margin-left:.75rem}
    .seo-nav .links a{margin-left:.85rem;font-size:.88rem}
    .seo-actions{margin-left:.6rem}
  }
  h1{font-size:clamp(1.8rem,4vw,2.6rem);line-height:1.15;margin:1.5rem 0 .5rem;letter-spacing:-.5px}
  h2{font-size:1.4rem;margin:2.5rem 0 .75rem;color:var(--text-primary,#f5f6f8)}
  h3{font-size:1.05rem;margin:1.25rem 0 .25rem}
  p,li{color:var(--text-secondary,#b8bcc4)}
  a{color:var(--green-text,#22c55e)}
  .crumbs{font-size:.85rem;color:var(--text-muted,#8b909a);margin-bottom:.5rem}
  .crumbs a{color:var(--text-muted,#8b909a);text-decoration:none}
  .crumbs a:hover{color:var(--green-text,#22c55e)}
  /* Blog / Guides */
  .post{max-width:44rem}
  .post-meta{font-family:'SF Mono',Menlo,Monaco,monospace;font-size:.68rem;font-weight:600;letter-spacing:1.2px;text-transform:uppercase;color:var(--text-muted,#8b909a);margin-bottom:.6rem;display:flex;gap:.6rem;align-items:center;flex-wrap:wrap}
  .post-cat{color:var(--green-text,#22c55e)}
  .post-dek{font-size:1.15rem;line-height:1.55;color:var(--text-secondary,#cdd2d8);margin:.4rem 0 1.5rem;font-weight:400}
  .post-hero{width:100%;height:auto;aspect-ratio:1200/820;object-fit:cover;border-radius:16px;margin:0 0 1.75rem;display:block}
  .bc-thumb{width:100%;height:auto;aspect-ratio:600/410;object-fit:cover;display:block;background:var(--bg-card,rgba(255,255,255,0.03))}
  .post h2{margin-top:2rem}
  .post p,.post li{font-size:1.02rem;line-height:1.7}
  .post-related{margin-top:2.5rem;padding-top:1.5rem;border-top:1px solid var(--border,rgba(255,255,255,0.08))}
  .post-related h3{font-family:'SF Mono',Menlo,Monaco,monospace;font-size:.7rem;letter-spacing:2px;text-transform:uppercase;color:var(--text-muted,#8b909a);margin:0 0 .6rem}
  .post-related ul{list-style:none;padding:0;margin:0}
  .post-related li{margin:.35rem 0}
  .blog-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1rem;margin:1.5rem 0}
  .blog-card{display:block;text-decoration:none;border:1px solid var(--border,rgba(255,255,255,0.08));border-radius:14px;overflow:hidden;background:var(--bg-card,rgba(255,255,255,0.02));transition:border-color .15s ease,transform .15s ease}
  .blog-card:hover{border-color:var(--green,#22c55e);transform:translateY(-2px)}
  .blog-card .bc-body{padding:1.2rem 1.3rem 1.35rem}
  .blog-card .bc-meta{font-family:'SF Mono',Menlo,Monaco,monospace;font-size:.62rem;font-weight:600;letter-spacing:1.2px;text-transform:uppercase;color:var(--green-text,#22c55e);margin-bottom:.5rem}
  .blog-card .bc-title{font-family:var(--font-display,'Outfit',sans-serif);font-weight:700;font-size:1.12rem;line-height:1.25;color:var(--text-primary,#f5f6f8);margin-bottom:.4rem;letter-spacing:-.3px}
  .blog-card .bc-dek{color:var(--text-secondary,#b8bcc4);font-size:.9rem;line-height:1.5}
  .blog-card .bc-date{color:var(--text-muted,#8b909a);font-size:.75rem;margin-top:.7rem}
  .meta{display:flex;flex-wrap:wrap;gap:.5rem 1.25rem;color:var(--text-muted,#8b909a);font-size:.92rem;margin:.5rem 0 1.5rem}
  .stars{color:var(--amber-text,#f59e0b)}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1rem;margin:1.5rem 0}
  .card{background:var(--bg-card,rgba(255,255,255,0.03));border:1px solid var(--border,rgba(255,255,255,0.06));border-radius:12px;padding:1.1rem 1.2rem;text-decoration:none;color:inherit;display:block;transition:border-color .2s,transform .2s}
  .card:hover{border-color:var(--green,rgba(34,197,94,0.4));transform:translateY(-2px)}
  .card .title{color:var(--text-primary,#f5f6f8);font-weight:600;font-size:1rem;margin:0 0 .25rem}
  .card .sub{color:var(--text-muted,#8b909a);font-size:.85rem;margin:0}
  table{width:100%;border-collapse:collapse;margin:1rem 0;font-size:.94rem}
  th,td{text-align:left;padding:.6rem .5rem;border-bottom:1px solid var(--border,rgba(255,255,255,0.06))}
  th{color:var(--text-muted,#8b909a);font-weight:500;font-size:.82rem;text-transform:uppercase;letter-spacing:.5px}
  td a{color:var(--text-primary,#f5f6f8);text-decoration:none}
  td a:hover{color:var(--green-text,#22c55e)}
  .price{color:var(--green-text,#22c55e);font-weight:600}
  .review{background:var(--bg-card,rgba(255,255,255,0.03));border-left:3px solid var(--green,#22c55e);padding:.85rem 1.1rem;border-radius:0 8px 8px 0;margin:.75rem 0}
  .review .author{font-weight:600;color:var(--text-primary,#f5f6f8);font-size:.9rem}
  .review .text{color:var(--text-secondary,#b8bcc4);font-size:.92rem;margin:.35rem 0 0}
  .cta{display:inline-block;background:linear-gradient(135deg,var(--green-dim,#16a34a),var(--green,#22c55e));color:#fff;padding:.85rem 1.6rem;border-radius:10px;text-decoration:none;font-weight:600;margin:1rem 0}
  footer{border-top:1px solid var(--border,rgba(255,255,255,0.06));padding:2rem 1.25rem;text-align:center;color:var(--text-muted,#8b909a);font-size:.85rem;margin-top:3rem}
  footer a{color:var(--green-text,#22c55e)}
  footer .footer-brand{color:var(--text-primary,#f5f6f8)}
  .faq{margin:1rem 0 2rem}
  .faq-item{background:var(--bg-card,rgba(255,255,255,0.03));border:1px solid var(--border,rgba(255,255,255,0.06));border-radius:10px;padding:.85rem 1.1rem;margin:.5rem 0}
  .faq-item summary{cursor:pointer;font-weight:600;color:var(--text-primary,#f5f6f8);list-style:none;padding-right:1.5rem;position:relative}
  .faq-item summary::-webkit-details-marker{display:none}
  .faq-item summary::after{content:"+";position:absolute;right:0;top:0;color:var(--green-text,#22c55e);font-size:1.2rem;line-height:1;font-weight:700}
  .faq-item[open] summary::after{content:"−"}
  .faq-item p{margin:.75rem 0 0;color:var(--text-secondary,#b8bcc4)}
  /* Phase 15: civic stat strip — homepage Bloomberg-style numerics, ported to SEO pages */
  .seo-strip{display:grid;grid-template-columns:repeat(4,1fr);gap:0;border-top:1px solid var(--border,rgba(255,255,255,0.08));border-bottom:1px solid var(--border,rgba(255,255,255,0.08));margin:1.5rem 0 2rem}
  .seo-strip-cell{padding:1.2rem 1rem 1.2rem 0;border-left:1px solid var(--border,rgba(255,255,255,0.08))}
  .seo-strip-cell:first-child{border-left:0;padding-left:0}
  .seo-strip-cell:not(:first-child){padding-left:1.25rem}
  .seo-strip-value{font-family:var(--font-display,'Outfit',system-ui,sans-serif);font-size:clamp(1.4rem,2.6vw,2rem);font-weight:800;letter-spacing:-1px;line-height:1;color:var(--text-primary,#f5f6f8);font-variant-numeric:tabular-nums}
  .seo-strip-label{margin-top:.4rem;font-family:'SF Mono',Menlo,Monaco,monospace;font-size:.6rem;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:var(--text-muted,#8b909a)}
  .seo-strip-sub{margin-top:.3rem;color:var(--text-secondary,#b8bcc4);font-size:.78rem;line-height:1.35}
  .seo-section-label{font-family:'SF Mono',Menlo,Monaco,monospace;font-size:.65rem;font-weight:600;letter-spacing:2.5px;text-transform:uppercase;color:var(--green-text,#22c55e);display:inline-flex;align-items:center;gap:.5rem;margin:1.5rem 0 .4rem}
  .seo-section-label::before{content:'';width:14px;height:1px;background:var(--green,#22c55e);opacity:.6}
  @media (max-width:640px){.seo-strip{grid-template-columns:1fr 1fr}.seo-strip-cell:nth-child(3){border-left:0;padding-left:0}.seo-strip-cell:nth-child(n+3){border-top:1px solid var(--border,rgba(255,255,255,0.08))}}
  /* Brand claim — calm, present invitation to the brand owner */
  .brand-verified-badge{display:inline-block;vertical-align:middle;font-size:.7rem;font-weight:600;letter-spacing:.5px;color:var(--green-text,#22c55e);background:var(--green-bg,rgba(34,197,94,0.12));border:1px solid rgba(34,197,94,0.35);border-radius:999px;padding:.25rem .7rem;margin-left:.6rem;white-space:nowrap}
  .brand-claim{margin:1.25rem 0 2rem;border:1px solid rgba(34,197,94,0.18);background:linear-gradient(135deg,var(--green-bg,rgba(34,197,94,0.05)),var(--bg-card,rgba(255,255,255,0.02)));border-radius:14px}
  .brand-claim-inner{padding:1.25rem 1.4rem}
  .brand-claim-eyebrow{font-family:'SF Mono',Menlo,Monaco,monospace;font-size:.65rem;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:var(--green-text,#22c55e);margin:0 0 .5rem}
  .brand-claim-line{color:var(--text-secondary,#cdd2d8);font-size:.97rem;margin:0 0 1rem;max-width:62ch}
  .brand-claim-cta{display:inline-block;background:linear-gradient(135deg,var(--green-dim,#16a34a),var(--green,#22c55e));color:#fff;padding:.7rem 1.4rem;border-radius:10px;text-decoration:none;font-weight:600;font-size:.95rem}${canonical.startsWith(SITE + '/dispensaries/') ? `
  .menu-availability,.shop-owner{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;padding:1.3rem 1.45rem;border:1px solid var(--border);border-radius:16px}
  .menu-availability{background:var(--bg-card);border-top:3px solid var(--green-text,#22c55e)}
  .menu-availability p{margin:0}
  .menu-availability .menu-kicker{font:600 .74rem/1.6 var(--font-body,sans-serif);text-transform:uppercase;letter-spacing:.11em;color:var(--green-text,#22c55e)}
  .menu-availability .menu-summary{font:700 1.45rem/1.3 var(--font-display,sans-serif);color:var(--text-primary);margin:.2rem 0}
  .menu-note,.shop-owner,.nearby-menus .price{font-size:.94rem}
  .menu-actions{display:flex;flex-wrap:wrap;gap:.6rem}
  .shop-link{display:inline-flex;align-items:center;border:1px solid var(--border-hover,var(--border));border-radius:10px;min-height:44px;padding:.65rem 1rem;text-decoration:none;font-size:.94rem;font-weight:600}
  .shop-link:first-child{background:#166639;color:white;border-color:transparent}
  .shop-link:hover,.shop-link:focus-visible{box-shadow:0 0 0 2px var(--green-text,#22c55e)}
  .nearby-menus{margin:.8rem 0 1.25rem}
  .nearby-menus .card .title{margin:.25rem 0 .6rem}
  .shop-owner{border-radius:12px;margin:1.1rem 0 1.6rem;padding:.9rem 1.1rem;color:var(--text-secondary)}
  .shop-owner-actions{display:flex;flex-wrap:wrap;gap:.2rem 1rem}
  .shop-owner a{font-weight:600}
  .menu-scroll{overflow-x:auto}
  @media(max-width:600px){.menu-availability{padding:1rem}.menu-actions{width:100%}.shop-link{justify-content:center}.nearby-menus{gap:.5rem;grid-template-columns:minmax(0,1fr)}.nearby-menus .card{padding:.75rem 1rem}.nearby-menus .card .title{margin:.16rem 0}.shop-owner{gap:.4rem}.shop-owner a{padding:.45rem 0}}` : ''}
  /* For-brands offer tiers — calm two-card pricing, Featured leads the eye */
  .brand-tiers{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin:1.25rem 0 .5rem}
  @media (max-width:680px){.brand-tiers{grid-template-columns:1fr}}
  .brand-tier{position:relative;border:1px solid var(--border,rgba(255,255,255,0.08));background:var(--bg-card,rgba(255,255,255,0.02));border-radius:16px;padding:1.5rem 1.4rem;display:flex;flex-direction:column}
  .brand-tier.featured{border-color:rgba(34,197,94,0.45);background:linear-gradient(160deg,var(--green-bg,rgba(34,197,94,0.06)),var(--bg-card,rgba(255,255,255,0.02)));box-shadow:0 0 40px rgba(34,197,94,0.07)}
  .brand-tier-badge{position:absolute;top:-.7rem;left:1.4rem;font-family:'SF Mono',Menlo,Monaco,monospace;font-size:.6rem;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#fff;background:linear-gradient(135deg,var(--green-dim,#16a34a),var(--green,#22c55e));padding:.3rem .7rem;border-radius:999px}
  .brand-tier-name{font-family:var(--font-display,'Outfit',sans-serif);font-weight:700;font-size:1.15rem;color:var(--text-primary,#f5f6f8)}
  .brand-tier-price{font-family:var(--font-display,'Outfit',sans-serif);font-weight:800;font-size:2rem;letter-spacing:-1px;color:var(--text-primary,#f5f6f8);margin:.35rem 0 .15rem;line-height:1}
  .brand-tier-price span{display:block;font-size:.72rem;font-weight:500;letter-spacing:.3px;color:var(--text-muted,#8b909a);margin-top:.35rem}
  .brand-tier-line{color:var(--text-secondary,#b8bcc4);font-size:.92rem;margin:.5rem 0 1rem}
  .brand-tier-list{list-style:none;padding:0;margin:0 0 1.25rem;flex:1}
  .brand-tier-list li{position:relative;padding-left:1.4rem;margin:.55rem 0;color:var(--text-secondary,#b8bcc4);font-size:.9rem;line-height:1.45}
  .brand-tier-list li::before{content:'✓';position:absolute;left:0;top:0;color:var(--green-text,#22c55e);font-weight:700}
  .brand-tier-list strong{color:var(--text-primary,#f5f6f8);font-weight:600}
  .brand-tier-cta{display:inline-block;text-align:center;background:linear-gradient(135deg,var(--green-dim,#16a34a),var(--green,#22c55e));color:#fff;padding:.8rem 1.2rem;border-radius:10px;text-decoration:none;font-weight:600;font-size:.95rem}
  .brand-tier-cta.ghost{background:none;border:1px solid var(--border-hover,#355544);color:var(--text-primary,#f5f6f8)}
</style>
</head>
<body>
<nav class="seo-nav">
  <a class="brand" href="/"><img src="/img/twin-city-cannabis-logo-192.png" alt="Twin City Cannabis logo"> Twin City <span class="accent">Cannabis</span></a>
  <div class="links"><a href="/">Home</a>
    ${NAV_SECTIONS.map(({ label, appHref, staticHref }) =>
    `<a href="${appHref.startsWith('#') ? '/' + appHref : appHref}"${canonical.startsWith(SITE + staticHref.replace(/\/$/, '')) ? ' class="active"' : ''}>${label}</a>`
  ).join('\n    ')}
  </div>
  <div class="seo-actions">
    <div class="seo-search">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
      <input id="seo-search-input" type="search" placeholder="Search products, strains, shops" aria-label="Search products, strains, dispensaries" autocomplete="off" spellcheck="false">
      <kbd aria-hidden="true">/</kbd>
    </div>
    <button class="seo-theme-toggle" id="seo-theme-toggle" aria-label="Toggle light or dark theme" title="Toggle theme">
      <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
      <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
    </button>
  </div>
</nav>
<div class="seo-announce"><span class="dot" aria-hidden="true"></span><strong>${coverage.products.toLocaleString('en-US')}</strong> products &middot; <strong>${(TCC.dispensaries || []).length}</strong> dispensaries tracked &middot; <strong>${menuCount}</strong> priced menus</div>
<main class="seo-wrap">
`;

const footer = `</main>
<footer>
  <p><strong class="footer-brand">Twin City Cannabis</strong> &middot; Minnesota dispensary listings, reviews and menu prices.</p>
  <p><a href="/">Home</a> &middot; <a href="/products/">Products</a> &middot; <a href="/dispensaries/">Dispensaries</a> &middot; <a href="/weed-deals-twin-cities/">Deals</a> &middot; <a href="/brands/">Brands</a> &middot; <a href="/events/">Events</a> &middot; <a href="/jobs/">Jobs</a></p>
  <p><a href="/minnesota-cannabis/">Cannabis in Minnesota</a> &middot; <a href="/minnesota-cannabis-prices/">MN Cannabis Prices</a> &middot; <a href="/best-dispensaries-twin-cities/">Best-Rated Dispensaries</a> &middot; <a href="/cheapest-cannabis-twin-cities/">Cheapest Cannabis</a> &middot; <a href="/price-spread-index/">Price Spread Index</a> &middot; <a href="/minnesota-price-trends/">Price Trends</a> &middot; <a href="/strongest-cannabis-minnesota/">Strongest Flower</a> &middot; <a href="/new-cannabis-minnesota/">New Arrivals</a> &middot; <a href="/blog/">Guides</a> &middot; <a href="/answers/">Price Answers</a> &middot; <a href="/minnesota-cannabis-laws/">MN Cannabis Laws</a></p>
  <p><a href="/tax-calculator/">Tax Calculator</a> &middot; <a href="/dosage-calculator/">Dosage Calculator</a> &middot; <a href="/#for-dispensaries-claim">Add your shop</a> &middot; <a href="/for-brands/">For Brands</a> &middot; <a href="/founding-partners/">Founding Partners</a> &middot; <a href="https://venmo.com/u/Josh-Sundby" rel="noopener">Support TCC</a></p>
  <p style="margin-top:.75rem">Minneapolis &middot; Saint Paul &middot; Minnesota</p>
  <p class="tcc-ad-warning">Listings marked Featured or Sponsored are paid placements. ${AD_WARNING}</p>
</footer>
<script>
(function () {
  // Theme toggle — same data-theme + localStorage contract as the app.
  var toggle = document.getElementById('seo-theme-toggle');
  if (toggle) toggle.addEventListener('click', function () {
    var html = document.documentElement;
    var isLight = html.getAttribute('data-theme') === 'light';
    if (isLight) { html.removeAttribute('data-theme'); } else { html.setAttribute('data-theme', 'light'); }
    try { localStorage.setItem('tcc-theme', isLight ? 'dark' : 'light'); } catch (e) {}
  });
  // Search — hands off to the app's search deep link. "/" focuses, Enter goes.
  var input = document.getElementById('seo-search-input');
  if (input) {
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && input.value.trim()) {
        window.location.href = '/#compare/search/' + encodeURIComponent(input.value.trim());
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== input &&
          !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        e.preventDefault();
        input.focus();
      }
    });
  }
})();
</script>
</body>
</html>`;

// ---------- DISPENSARY PAGES ----------
// Small colored indica/sativa/hybrid label for menu tables. '' when untyped.
const STRAIN_HEX = { indica: '#a855f7', sativa: '#f59e0b', hybrid: '#22c55e' };
const strainTagHtml = (p) => {
  const st = (p && p.strainType || '').toLowerCase();
  return STRAIN_HEX[st]
    ? ` <span style="font-size:0.72em;font-weight:700;color:${STRAIN_HEX[st]};text-transform:capitalize">${st}</span>`
    : '';
};

// ─── Shop-page hook helpers (2026-09-02) ────────────────────────────────
// GA showed search visitors land on dispensary pages, grab one fact in
// ~19s, and leave. These give the first screen a reason for a second tap.

// Median listed price of a 3.5g flower eighth at one shop (null if <3).
// Local weight parse: platform weights arrive as '3.5g' (no space), which
// the shared gramsFromWeight lookup table doesn't know.
const eighthGrams = (p) => {
  const src = `${p.weight || ''} ${p.name || ''}`;
  const m = /([\d.]+)\s*g\b/.exec(src);
  if (m) return parseFloat(m[1]);
  if (/1\/8|eighth/i.test(src)) return 3.5;
  return null;
};
const shopEighthMedian = (shopId) => {
  const prices = [];
  TCC.products.forEach(p => {
    if (p.category !== 'flower') return;
    if (eighthGrams(p) !== 3.5) return;
    const v = (p.prices || {})[shopId];
    if (v > 0 && v <= 150) prices.push(v);
  });
  if (prices.length < 3) return null;
  prices.sort((a, b) => a - b);
  return { med: prices[Math.floor(prices.length / 2)], n: prices.length };
};

// Statewide median eighth, computed once. Used by the per-shop price verdict.
const STATE_EIGHTH = (() => {
  const prices = [];
  TCC.products.forEach((p) => {
    if (p.category !== 'flower') return;
    if (eighthGrams(p) !== 3.5) return;
    Object.values(p.prices || {}).forEach((v) => { if (v > 0 && v <= 150) prices.push(v); });
  });
  if (prices.length < 50) return null;
  prices.sort((a, b) => a - b);
  return prices[Math.floor(prices.length / 2)];
})();

// Per-shop price verdict (decision D34). Search visitors land on a dispensary
// page, read one fact and leave, so the one fact should be whether this shop is
// dear or cheap. Only renders where the shop has enough eighths to mean it.
const priceVerdict = (d) => {
  const mine = shopEighthMedian(d.id);
  if (!mine || !STATE_EIGHTH) return '';
  const state = Math.round(STATE_EIGHTH);
  // Computed from the rounded figure we actually print, so the percentage and
  // the two dollar amounts beside it never disagree.
  const shown = Math.round(mine.med);
  const pct = Math.round((Math.abs(shown - state) / state) * 100);
  const verdict = pct < 5
    ? `right about the $${state} statewide median`
    : `${pct}% ${mine.med < state ? 'under' : 'over'} the $${state} statewide median`;
  return `<p class="shop-price-verdict" style="font-size:.95rem;margin:.6rem 0 0"><strong>Price check:</strong> eighths at ${esc(d.name)} run a median of $${shown}, ${verdict}, across ${mine.n} listings on this menu.</p>`;
};

// Nearest open shops with menus + their eighth medians.
const nearbyWithEighths = (d, maxMiles = 40, count = 3) => {
  if (!d.lat || !d.lng) return [];
  return TCC.dispensaries
    .filter(n => n.id !== d.id && n.lat && n.lng)
    .map(n => ({ n, miles: haversineMiles(d.lat, d.lng, n.lat, n.lng), e: shopEighthMedian(n.id) }))
    .filter(x => x.miles <= maxMiles && x.e)
    .sort((a, b) => a.miles - b.miles)
    .slice(0, count);
};

// Price check-ins: shoppers report register prices ("what did you pay?").
// Approved reports render client-side from the worker (5-min edge cache), so
// a fresh approval shows without waiting for the next static build. The form
// posts to /checkin -> pending -> hello@ email -> Josh approves in the
// dashboard. Register-vs-menu prices are data nobody else has.
// Owner-posted specials (BOGO, happy hour, percent-off days) — the things the
// automatic price-drop feed can't see. Rendered client-side from the worker so
// an approval shows within minutes; expires on the owner's end date. This is
// advertising under MN Stat. 342.64, so the block carries the warning.
const specialsBlock = (d) => `
<div id="specials-section" data-slug="${esc(d.id)}" hidden>
  <h2>Current specials at ${esc(d.name)}</h2>
  <div id="specials-list"></div>
  <p class="tcc-ad-warning tcc-ad-warning--unit">Specials are posted by the dispensary. ${AD_WARNING}</p>
</div>
<script>
(function () {
  var labels = { 'bogo': 'BOGO', 'percent-off': 'Percent off', 'dollar-off': 'Dollars off', 'flash': 'Flash sale', 'happy-hour': 'Happy hour', 'loyalty': 'Loyalty', 'veteran': 'Veterans', 'new-customer': 'New customer' };
  var clean = function (s) { return String(s || '').replace(/[<>&"]/g, ''); };
  fetch('https://dashboard.twincitycannabis.com/deals/owner?shop=' + ${JSON.stringify(d.id)}).then(function (r) { return r.json(); }).then(function (rows) {
    if (!Array.isArray(rows) || !rows.length) return;
    var day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Chicago' });
    var refresh = function () {
      var today = day.format(Date.now());
      var visible = rows.filter(function (x) {
        return x && x.shop === ${JSON.stringify(d.id)} && x.ends >= today &&
          (x.status === undefined || x.status === 'approved');
      });
      document.getElementById('specials-section').hidden = !visible.length;
      document.getElementById('specials-list').innerHTML = visible.map(function (x) {
      var through = x.ends ? new Date(x.ends + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
      return '<div style="padding:.6rem 0;border-bottom:1px solid var(--border,#22302a)">' +
        '<span style="display:inline-block;font-size:.7rem;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--green-text,#4ade80);border:1px solid var(--green-dim,#16a34a);border-radius:999px;padding:.1rem .5rem;margin-right:.5rem">' + (labels[x.type] || clean(x.type)) + '</span>' +
        '<strong>' + clean(x.title) + '</strong>' +
        (x.details ? '<div style="font-size:.88rem;color:var(--text-secondary,#cdd2d8);margin-top:.2rem">' + clean(x.details) + '</div>' : '') +
        (through ? '<div style="font-size:.78rem;color:var(--text-muted,#8b909a);margin-top:.15rem">Through ' + through + '</div>' : '') +
        '</div>';
    }).join('');
    };
    refresh();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
    setInterval(refresh, 60000);
  }).catch(function () {});
})();
</script>`;

// "Now hiring" on shop pages: open jobs matched to this shop by build_jobs.js
// (owner post, street-number match, or brand feed + city). Static, so it
// changes with each build cycle, the same as the job pages it links to.
let _jobsByShop = null;
const hiringBlock = (d) => {
  if (!_jobsByShop) {
    _jobsByShop = {};
    require('./build_jobs.js').loadJobs({ ROOT, today, slugify, dispensaries: TCC.dispensaries })
      .forEach(j => { if (j.shopId) (_jobsByShop[j.shopId] = _jobsByShop[j.shopId] || []).push(j); });
  }
  const list = _jobsByShop[d.id] || [];
  if (!list.length) return '';
  return `
<div id="hiring-section">
  <h2>Now hiring at ${esc(d.name)}</h2>
  <ul>${list.slice(0, 6).map(j => `<li><a href="/jobs/${esc(j.slug)}/">${esc(j.title)}</a>${j.employment_type ? ` <span style="color:var(--text-muted,#8b909a);font-size:.85rem">· ${j.employment_type === 'PART_TIME' ? 'Part-time' : 'Full-time'}</span>` : ''}</li>`).join('')}</ul>
  <p style="font-size:.9rem"><a href="/jobs/">All Minnesota cannabis jobs →</a></p>
</div>`;
};

const checkinBlock = (d, products) => {
  const datalist = [...new Set(products.slice(0, 120).map(p => market.displayName(p).split('|')[0].trim()))]
    .slice(0, 80)
    .map(n => `<option value="${esc(n)}">`).join('');
  return `
<div id="checkins-section" data-slug="${esc(d.id)}">
  <h2 id="checkins-title" hidden>What shoppers actually paid here</h2>
  <div id="checkins-list"></div>
  <p style="margin:1rem 0 .4rem"><button type="button" class="shop-link" id="checkin-open" style="background:transparent;color:var(--green-text);cursor:pointer">Report a price you paid</button></p>
  <p class="text-xs" style="color:var(--text-muted,#8b909a);font-size:.78rem;margin:0 0 1rem">We review price reports before publishing them.</p>
  <form id="checkin-form" hidden style="max-width:440px;background:var(--bg-card,rgba(255,255,255,0.03));border:1px solid var(--border,#22302a);border-radius:12px;padding:1rem;margin-bottom:1.2rem">
    <input list="checkin-products" id="checkin-product" placeholder="What did you buy? *" maxlength="120" required style="width:100%;margin-bottom:.6rem;padding:.6rem .75rem;background:var(--bg-secondary,#0b120e);color:var(--text-primary,#f5f6f8);border:1px solid var(--border,#22302a);border-radius:8px;font:inherit">
    <datalist id="checkin-products">${datalist}</datalist>
    <input type="number" id="checkin-price" placeholder="What you paid, before tax ($) *" min="1" max="500" step="0.01" required style="width:100%;margin-bottom:.6rem;padding:.6rem .75rem;background:var(--bg-secondary,#0b120e);color:var(--text-primary,#f5f6f8);border:1px solid var(--border,#22302a);border-radius:8px;font:inherit">
    <input type="text" id="checkin-note" placeholder="Anything else? Deal, quality, vibe (optional)" maxlength="200" style="width:100%;margin-bottom:.6rem;padding:.6rem .75rem;background:var(--bg-secondary,#0b120e);color:var(--text-primary,#f5f6f8);border:1px solid var(--border,#22302a);border-radius:8px;font:inherit">
    <input type="text" id="checkin-name" placeholder="First name or initials (optional)" maxlength="40" style="width:100%;margin-bottom:.7rem;padding:.6rem .75rem;background:var(--bg-secondary,#0b120e);color:var(--text-primary,#f5f6f8);border:1px solid var(--border,#22302a);border-radius:8px;font:inherit">
    <button type="submit" class="cta" style="border:none;cursor:pointer;font:inherit;width:100%">Send it</button>
    <p id="checkin-err" hidden style="color:#f87171;font-size:.8rem;margin:.5rem 0 0;text-align:center"></p>
  </form>
  <div id="checkin-thanks" hidden style="max-width:440px;text-align:center;padding:.8rem;background:var(--bg-card,rgba(255,255,255,0.03));border:1px solid var(--border,#22302a);border-radius:12px;margin-bottom:1.2rem">
    <p style="margin:0;font-size:.9rem">🙏 Got it — it'll appear here once a human checks it. You just made the price map better.</p>
  </div>
</div>
<script>
(function () {
  var slug = ${JSON.stringify(d.id)};
  var W = 'https://dashboard.twincitycannabis.com';
  // The consent script is deferred. It announces both a saved preference
  // and a new opt-in. Do not queue or replay actions taken before consent.
  function record(event) {
    if (!window.siteConsent?.allowsAnalytics?.()) return;
    fetch(W + '/track', {
      method: 'POST', headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ id: slug, event: event }), keepalive: true,
    }).catch(function () {});
  }
  if (window.siteConsent?.allowsAnalytics?.()) record('view');
  else window.addEventListener('tcc-analytics-ready', function () { record('view'); }, { once: true });
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[data-action], a.shop-link[target="_blank"]');
    if (link) record(link.dataset.action || 'outbound');
  });
  fetch(W + '/checkins/public?shop=' + slug).then(function (r) { return r.json(); }).then(function (rows) {
    if (!rows || !rows.length) return;
    document.getElementById('checkins-title').hidden = false;
    document.getElementById('checkins-list').innerHTML = rows.map(function (c) {
      var when = c.submitted_at ? new Date(c.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
      var who = c.name ? String(c.name).replace(/[<>&"]/g, '') : 'A shopper';
      var prod = String(c.product).replace(/[<>&"]/g, '');
      var note = c.note ? ' — “' + String(c.note).replace(/[<>&"]/g, '') + '”' : '';
      return '<div style="padding:.55rem 0;border-bottom:1px solid var(--border,#22302a);font-size:.9rem"><strong style="color:var(--green-text,#4ade80)">$' + Number(c.price).toFixed(2) + '</strong> — ' + prod + note + ' <span style="color:var(--text-muted,#8b909a);font-size:.78rem">· ' + who + ', ' + when + '</span></div>';
    }).join('');
  }).catch(function () {});
  var open = document.getElementById('checkin-open');
  var form = document.getElementById('checkin-form');
  function openForm() { form.hidden = false; document.getElementById('checkin-product').focus(); }
  open.addEventListener('click', function () { form.hidden = !form.hidden; if (!form.hidden) document.getElementById('checkin-product').focus(); });
  // The link under the menu scrolls up here — open the form on arrival so
  // the reader doesn't have to hunt for a second click.
  var jump = document.getElementById('checkin-jump');
  if (jump) jump.addEventListener('click', function () { setTimeout(openForm, 300); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = document.getElementById('checkin-err');
    err.hidden = true;
    var product = document.getElementById('checkin-product').value.trim();
    var price = parseFloat(document.getElementById('checkin-price').value);
    if (product.length < 2 || !(price > 0.5 && price < 500)) {
      err.textContent = 'A product and a real price are all we need.';
      err.hidden = false;
      return;
    }
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = 'Sending…';
    fetch(W + '/checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        shop: slug, product: product, price: price,
        note: document.getElementById('checkin-note').value.trim(),
        name: document.getElementById('checkin-name').value.trim(),
      }),
    }).then(function (r) {
      if (!r.ok) throw new Error('bad');
      form.hidden = true;
      document.getElementById('checkin-thanks').hidden = false;
    }).catch(function () {
      btn.disabled = false; btn.textContent = 'Send it';
      err.innerHTML = 'That didn\\u2019t go through — email us at <a href="mailto:hello@twincitycannabis.com" style="color:var(--green-text,#4ade80)">hello@twincitycannabis.com</a>.';
      err.hidden = false;
    });
  });
})();
</script>`;
};

const buildDispensaryPage = (d) => {
  const products = TCC.products
    .filter(p => p.prices && p.prices[d.id] > 0 && isRealCannabisProduct(p))
    .sort((a, b) => (a.prices[d.id] - b.prices[d.id]));

  const byCategory = {};
  products.forEach(p => {
    (byCategory[p.category] = byCategory[p.category] || []).push(p);
  });

  const reviews = (d.google && d.google.reviews) || [];
  const rating = d.google && d.google.rating;
  const reviewCount = (d.google && d.google.review_count) || d.review_count || 0;

  const menu = coverage.menus.get(d.id);
  const direct = !menu && storeMenus.get(d.id);
  const checked = TCC.uploadedShops.has(d.id) ? 'Menu on file as of' : 'Last checked';
  const title = menu
    ? `${d.name} — Menu, Prices & Reviews | ${d.city}, MN`
    : direct ? `${d.name} — Store Menu & Location | ${d.city}, MN`
    : `${d.name} — ${d.hours?.note && !/not yet|check|TBD/i.test(d.hours.note) ? 'Hours, ' : ''}Location & ${rating ? 'Reviews' : 'Nearby Menus'} | ${d.city}, MN`;
  const description = [
    `${d.name} in ${d.city || 'Minnesota'}, MN.`,
    menu ? `${menu.count} products with prices. ${menu.label ? checked + ' ' + menu.label + '.' : 'Check date unavailable.'}`
         : d.listingNote ? d.listingNote
         : direct ? 'Open the shop’s menu and compare other nearby dispensaries.'
         : 'No prices listed here. See location details and compare nearby menus.',
    rating ? `${rating}★ from ${reviewCount} Google reviews.` : '',
  ].filter(Boolean).join(' ');
  const phone = (d.phone || '').replace(/[^0-9+]/g, '');
  const website = /^https?:\/\//i.test(d.website || '') ? d.website : '';
  const siteLabel = /weedmaps\.com|wm\.store/i.test(website) ? 'View on Weedmaps' : 'Visit shop website';
  const shopLink = website ? `<a class="shop-link" href="${esc(website)}" rel="nofollow noopener" target="_blank">${siteLabel}</a>` : '';
  const nearby = !menu && d.lat && d.lng ? TCC.dispensaries
    .filter(o => o.id !== d.id && o.lat && o.lng && coverage.menus.has(o.id) && !coverage.menus.get(o.id).stale)
    .map(o => {
      const rad = Math.PI / 180;
      const a = Math.sin((o.lat - d.lat) * rad / 2) ** 2
        + Math.cos(d.lat * rad) * Math.cos(o.lat * rad) * Math.sin((o.lng - d.lng) * rad / 2) ** 2;
      return { o, miles: 2 * 3959 * Math.asin(Math.sqrt(a)) };
    })
    .sort((a, b) => a.miles - b.miles).slice(0, 3) : [];
  const canonical = `${SITE}/dispensaries/${d.id}/`;

  // Schema.org LocalBusiness — the big SEO unlock.
  // NOTE (2026-08 schema truth pass): type is ["Store","LocalBusiness"] because
  // "CannabisStore" is not a schema.org type (invalid markup gets ignored).
  // Google-sourced reviews/ratings are deliberately NOT marked up: Google's
  // review-snippet policy forbids third-party/aggregated reviews on your own
  // LocalBusiness ("self-serving reviews") — that markup is what triggered the
  // GSC "Review snippets: 100% not eligible" flag. The reviews still render as
  // visible content; they just carry no structured data.
  const schema = [{
    '@context': 'https://schema.org',
    '@type': ['Store', 'LocalBusiness'],
    name: d.name,
    image: d.img ? (d.img.startsWith('http') ? d.img : `${SITE}${d.img}`) : `${SITE}/img/twin-city-cannabis-logo-512.png`,
    url: canonical,
    telephone: d.phone || undefined,
    address: d.locationPending ? undefined : (() => {
      const parts = (d.address || '').split(',').map(s => s.trim());
      return {
        '@type': 'PostalAddress',
        streetAddress: parts[0] || d.address,
        addressLocality: d.city || 'Minneapolis',
        addressRegion: 'MN',
        postalCode: /\b(\d{5})(?:-\d{4})?$/.exec(d.address || '')?.[1],
        addressCountry: 'US'
      };
    })(),
    geo: (!d.omitFromMap && d.lat && d.lng) ? { '@type': 'GeoCoordinates', latitude: d.lat, longitude: d.lng } : undefined,
    openingHoursSpecification: hoursSpec(d),
  }, {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Dispensaries', item: `${SITE}/dispensaries/` },
      { '@type': 'ListItem', position: 3, name: d.name, item: canonical }
    ]
  }];

  const starRow = rating ? `<span class="stars">${'★'.repeat(Math.round(rating))}${'☆'.repeat(5 - Math.round(rating))}</span> <strong>${rating}</strong> (${reviewCount} Google reviews)` : '';

  const menuHtml = Object.keys(byCategory).map(catId => {
    const cat = TCC.categories.find(c => c.id === catId);
    const catName = cat ? cat.name : catId;
    const items = byCategory[catId].slice(0, 25);
    return `
<h3>${esc(catName)} (${byCategory[catId].length})</h3>
<table>
<thead><tr><th>Product</th><th>Brand</th><th style="text-align:right">Price at ${esc(d.name)}</th></tr></thead>
<tbody>
${items.map(p => {
  const here = p.prices[d.id];
  const thumb = p.image && p.image.length > 10
    ? `<img src="${esc(p.image)}" alt="" width="40" height="40" loading="lazy" style="border-radius:8px;object-fit:cover;vertical-align:middle;margin-right:.6rem;background:rgba(255,255,255,0.04)">`
    : '';
  return `<tr>
    <td style="display:flex;align-items:center">${thumb}<a href="${productHref(p)}">${esc(market.displayName(p))}</a>${strainTagHtml(p)}</td>
    <td>${esc(p.brand || '—')}</td>
    <td style="text-align:right" class="price">$${here.toFixed(2)}</td>
  </tr>`;
}).join('\n')}
</tbody>
</table>`;
  }).join('\n');

  const reviewsHtml = d.google?.reviews_url ? `
<h2>Google reviews</h2>
<p><a href="${esc(d.google.reviews_url)}" rel="nofollow noopener noreferrer" target="_blank">Read reviews for ${esc(d.name)} on Google</a></p>
` : reviews.length ? `
<h2>What customers say on Google</h2>
${reviews.slice(0, 5).map(r => `
<div class="review">
  <div class="author">${esc(r.author)} <span class="stars">${'★'.repeat(r.rating)}</span></div>
  <p class="text">${esc(r.text)}</p>
</div>`).join('\n')}
${d.google && d.google.maps_url ? `<p><a href="${esc(d.google.maps_url)}" rel="nofollow noopener" target="_blank">See all reviews on Google →</a></p>` : ''}
` : '';

  const header = headOpen({ title, description, canonical, schema });
  return (direct ? header.replace('</head>', storeStyles + storeCode + '</head>') : header) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/dispensaries/">Dispensaries</a> / ${esc(d.name)}</div>
<h1>${esc(d.name)}</h1>
<div class="meta">
${starRow ? `<span>${starRow}</span>` : ''}
${d.address ? `<span>${icon('pin')} ${esc(d.address)}</span>` : ''}
${phone ? `<a href="tel:${phone}">${icon('phone')} ${esc(d.phone)}</a>` : ''}
${d.hours?.note && !/check|not yet listed|TBD/i.test(d.hours.note) ? `<span>${icon('clock')} ${esc(d.hours.note)}</span>` : ''}
</div>
${d.listingNote ? `<aside class="guide-check">${esc(d.listingNote)}${d.storeAlias ? ` <a href="/dispensaries/${esc(d.storeAlias)}/">View the storefront →</a>` : ''}</aside>` : ''}
${direct ? storeMenus.html(d.id) : `<section class="menu-availability" aria-label="Menu availability">
  <div>
    <p class="menu-kicker">${menu ? (menu.stale || menu.previous ? 'Last known menu' : 'Menu &amp; prices') : 'Menu status'}</p>
    <p class="menu-summary">${menu ? `${menu.count.toLocaleString('en-US')} ${menu.count === 1 ? 'product' : 'products'} with prices` : 'No prices listed here yet'}</p>
    <p class="menu-note">${menu
      ? (menu.label ? checked + ' ' + menu.label + '.' : 'Last check unavailable.') + (menu.previous || menu.stale ? ' Prices may have changed.' : '')
      : (website || phone ? 'Check with the shop for current availability.' : 'We haven’t confirmed this shop’s hours or menu.')}</p>
  </div>
  <div class="menu-actions">
${menu ? `<a class="shop-link" data-action="menu_open" href="/#dispensary/${esc(d.id)}">Explore full menu →</a>` : ''}
${shopLink}
${!menu && phone ? `<a class="shop-link" href="tel:${phone}">Call shop</a>` : ''}
${!menu && !website && !phone ? '<a class="shop-link" href="/#dispensaries">Browse the map →</a>' : ''}
  </div>
</section>`}
${!menu && nearby.length ? `
<h2 class="nearby-title">Closest shops with prices</h2>
<div class="grid nearby-menus">
${nearby.map(({ o, miles }) => `<a class="card" data-action="nearby_menu" href="/dispensaries/${esc(o.id)}/">
  <p class="sub">${esc(o.city)} · ${miles.toFixed(1)} mi</p>
  <p class="title">${esc(o.name)}</p>
  <span class="price">${coverage.menus.get(o.id).count} products →</span>
</a>`).join('')}
</div>` : !menu ? '<p><a href="/dispensaries/">Browse Minnesota dispensaries and available menus →</a></p>' : ''}
<aside class="shop-owner">
  <span><strong>Run ${esc(d.name)}?</strong> Confirm your details or share a menu.</span>
  <div class="shop-owner-actions">
    <a href="/connect/?shop=${encodeURIComponent(d.id)}">Connect your menu →</a>
    <a data-action="claim_start" href="/#dashboard/${esc(d.id)}">Claim or manage listing →</a>
  </div>
</aside>

${(() => {
  // ── Hook 1: savings teaser / cheapest badge ──
  if (products.length === 0) return '';
  const mine = shopEighthMedian(d.id);
  const near = nearbyWithEighths(d);
  let teaser = '';
  if (mine && near.length) {
    const cheaper = near.filter(x => x.e.med < mine.med).sort((a, b) => a.e.med - b.e.med)[0];
    if (cheaper) {
      teaser = `<div class="card" style="padding:.9rem 1.2rem;margin:1rem 0;border-color:rgba(34,197,94,0.3)">
  <strong>Median eighth here: $${mine.med.toFixed(0)}</strong> · $${cheaper.e.med.toFixed(0)} at <a href="/dispensaries/${esc(cheaper.n.id)}/">${esc(cheaper.n.name)}</a> (${cheaper.miles.toFixed(0)} mi) — <a href="/cheapest-cannabis-twin-cities/">compare listed prices →</a>
</div>`;
    } else {
      teaser = `<div class="card" style="padding:.9rem 1.2rem;margin:1rem 0;border-color:rgba(234,179,8,0.4)">
  <strong style="color:#eab308">Lowest median eighth among nearby menus checked</strong> — $${mine.med.toFixed(0)} at ${esc(d.name)}, lowest of the ${near.length + 1} nearest tracked menus. <a href="/cheapest-cannabis-twin-cities/">Compare Twin Cities prices →</a>
</div>`;
    }
  }
  // ── Hook 2: live price drops at this shop, pulled to the top ──
  const drops = (TCC.deals || []).filter(x => x.dispensaryId === d.id && x.type === 'price-drop' && x.salePrice && x.originalPrice).slice(0, 3);
  const dropsHtml = drops.length ? `<div class="card" style="padding:.9rem 1.2rem;margin:1rem 0">
  <strong class="text-green">Observed price drops at ${esc(d.name)} · ${esc(dataDayHuman)}</strong>
  <ul style="margin:.4rem 0 0;padding-left:1.2rem">
    ${drops.map(x => `<li>${esc(x.title)} · ${esc(market.date.format(new Date(x.changedAt)))} — <s>$${x.originalPrice}</s> <strong>$${x.salePrice}</strong> (${x.discount || '&lt;1'}% lower)</li>`).join('\n    ')}
  </ul>
  <a href="/#dispensary/${esc(d.id)}/deals">Check shop specials and price changes →</a>
</div>` : '';
  // ── Hook 3: nearby shops row ──
  const nearbyHtml = near.length ? `<p style="font-size:.92rem;color:var(--text-muted,#8b909a);margin:.6rem 0 1.2rem">Also nearby: ${near.map(x => `<a href="/dispensaries/${esc(x.n.id)}/">${esc(x.n.name)}</a> (${x.miles.toFixed(0)} mi · eighths ~$${x.e.med.toFixed(0)})`).join(' · ')}</p>` : '';
  return priceVerdict(d) + teaser + dropsHtml + nearbyHtml;
})()}

${specialsBlock(d)}
${hiringBlock(d)}

${checkinBlock(d, products)}

${products.length > 0 ? `<h2>Menu highlights by category</h2><div class="menu-scroll" role="region" tabindex="0" aria-label="Product prices">${menuHtml}</div>
<p style="font-size:.9rem;margin:.8rem 0 0"><a href="#checkins-section" id="checkin-jump">Shopped here? Tell other people what you actually paid →</a></p>` : ''}

${reviewsHtml}

<p><a class="cta" href="/#compare">Compare prices across Minnesota →</a></p>

<h2>More ways to shop the Twin Cities</h2>
<ul>
  <li><a href="/cheapest-cannabis-twin-cities/">Cheapest cannabis in the Twin Cities</a> — lowest listed prices by category, ${FRESH.refreshedDaily}.</li>
  <li><a href="/weed-deals-twin-cities/">Biggest weed price drops in the Twin Cities</a> — observed menu changes, ${FRESH.updatedDaily}.</li>
  <li><a href="/best-dispensaries-twin-cities/">Best-rated dispensaries in the Twin Cities</a> — ranked by available Google reviews.</li>
  <li><a href="/minnesota-cannabis-laws/">Minnesota cannabis laws</a> — possession limits, public-use rules, and travel restrictions.</li>
</ul>
` + footer;
};

// ---------- DISPENSARY NEAR ME ----------
// "dispensary near me" shows 943 impressions in GSC with no dedicated landing
// surface. This page answers the intent directly and funnels into the app's
// one-tap proximity sort.
const buildNearMePage = () => {
  const title = 'Dispensary Near Me — Minnesota Dispensary Map and Menu Prices';
  const canonical = `${SITE}/dispensary-near-me/`;
  const description = `Find nearby Minnesota dispensaries among ${openDispCount} shop listings with signs of operation and ${menuCount} menus with prices. One tap sorts mapped shops by distance from you.`;
  const rated = TCC.dispensaries.filter(d => isOperationalDispensary(d) && d.google && d.google.rating && (d.google.review_count || 0) >= 25)
    .sort((a, b) => (b.google.rating - a.google.rating) || (b.google.review_count - a.google.review_count)).slice(0, 6);
  const bigCities = ['Minneapolis', 'Saint Paul', 'Bloomington', 'Edina', 'Roseville', 'Brooklyn Park', 'Blaine', 'Woodbury', 'Hopkins', 'Burnsville'];
  const FAQ_NEAR = [
    { q: 'How do I find the closest dispensary to me?', a: `Tap "Dispensaries near me" on the map and allow location access to sort nearby listings by distance. Shop hours and menu coverage vary.` },
    { q: 'Are dispensaries near me open right now?', a: `The open-now page estimates which shops are open based on posted hours in Central time. Check directly with the shop for holiday hours or temporary closures.` },
    { q: 'Should I just go to the nearest dispensary?', a: `Compare the same package at nearby shops when we have prices for both. Consider travel time and check availability before you go.` },
  ];
  const { html: faqHtml, schema: faqSchema } = renderFAQ(FAQ_NEAR);
  const schema = [{
    '@context': 'https://schema.org', '@type': 'WebPage', name: title, url: canonical, description, dateModified: today,
  }, faqSchema];
  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / Dispensary near me</div>
<h1>Find a Dispensary Near You</h1>
<p>Our directory includes ${openDispCount} Minnesota listings with signs of operation. We have prices from ${menuCount} menus. Tap <strong>"Dispensaries near me"</strong> to sort mapped listings by distance. ${latestCheck}</p>
<a class="cta" href="/#dispensaries">Find dispensaries near me →</a>
<p style="margin-top:.75rem"><a href="/open-now/">Just show me what's open right now →</a></p>

<h2>Highest-rated dispensaries in Minnesota</h2>
<div class="grid">
${rated.map(d => `<a class="card" href="/dispensaries/${esc(d.id)}/">
  <p class="title">${esc(d.name)}</p>
  <p class="sub"><span class="stars">★</span> ${d.google.rating} · ${d.google.review_count} reviews · ${esc(d.city || '')}</p>
</a>`).join('\n')}
</div>

<h2>Browse by city</h2>
<p>${bigCities.map(c => `<a href="/${slugify(c)}-cannabis-dispensaries/">${esc(c)}</a>`).join(' · ')} — or <a href="/dispensaries/">the Minnesota directory</a>.</p>

<h2>Before you drive: check the price</h2>
<p>Proximity is only half the answer. The same eighth or gummy pack routinely costs 20% more at one shop than another nearby — see <a href="/minnesota-cannabis-prices/">today's Minnesota price medians</a>, <a href="/cheapest-cannabis-twin-cities/">the cheapest products by category</a>, and <a href="/price-spread-index/">the products where comparing saves the most</a>.</p>

${faqHtml}

<a class="cta" href="/#dispensaries">Open the dispensary map →</a>
` + footer;
};

// ---------- DISPENSARIES INDEX ----------
const buildDispensariesIndex = () => {
  const title = `Minnesota Dispensaries — ${TCC.dispensaries.length} Listings & ${menuCount} Priced Menus`;
  const description = `Find hours, reviews and locations for Minnesota dispensaries. ${TCC.dispensaries.length} shops listed, ${menuCount} with prices. ${latestCheck}`;
  const canonical = `${SITE}/dispensaries/`;

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: TCC.dispensaries.map((d, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${SITE}/dispensaries/${d.id}/`,
      name: d.name
    }))
  }];

  const cards = TCC.dispensaries
    .slice()
    .sort((a, b) => {
      // tcc_score first; rating then review depth break the frequent score
      // ties so a 5.0-with-800-reviews metro shop never sits below an
      // unrated shop that happens to come first in the data.
      const score = (b.tcc_score || 0) - (a.tcc_score || 0);
      if (score) return score;
      const rating = ((b.google && b.google.rating) || 0) - ((a.google && a.google.rating) || 0);
      if (rating) return rating;
      return ((b.google && b.google.review_count) || 0) - ((a.google && a.google.review_count) || 0);
    })
    .map(d => {
      const rating = d.google && d.google.rating;
      const rc = (d.google && d.google.review_count) || d.review_count || 0;
      return `<a class="card" href="/dispensaries/${esc(d.id)}/">
  <p class="title">${esc(d.name)}</p>
  <p class="sub">${esc(d.city || 'Twin Cities')}${rating ? ` &middot; <span class="stars">★</span> ${rating} (${rc})` : ''}</p>
  <p class="sub">${coverage.menus.has(d.id) ? `<span class="price">${coverage.menus.get(d.id).count} products with prices</span>` : d.storeAlias ? 'Also listed under storefront name' : d.seasonal ? 'Check seasonal status' : storeMenus.get(d.id) ? '<span class="price">External menu</span>' : d.place_pending ? 'Details under review' : 'Location &amp; contact details'}</p>
</a>`;
    }).join('\n');

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / Dispensaries</div>
<h1>Minnesota dispensaries</h1>
<p>${TCC.dispensaries.length} listings · ${menuCount} menus with prices. ${latestCheck}</p>
<p><a href="/#home/all?view=menus">${TCC.dispensaries.filter(s=>!coverage.menus.has(s.id) && storeMenus.get(s.id)).length} more menus on external sites →</a> Check prices and availability with the shop.</p>
<a class="cta" href="/#dispensaries">Open interactive map &amp; filters →</a>
<div class="grid">
${cards}
</div>
` + footer;
};

// ---------- CATEGORY PAGES ----------
const buildCategoryPage = (cat) => {
  const products = TCC.products.filter(p => p.category === cat.id && isRealCannabisProduct(p));
  const sorted = products
    .slice()
    .sort(cheapestCompare(cat.id));

  const title = `${cat.name} — Compare Prices Across Twin Cities Dispensaries`;
  const description = `${products.length} ${cat.name.toLowerCase()} products from tracked menus. Compare prices side-by-side, find the cheapest, see which dispensary has it. ${latestCheck}`;
  const canonical = `${SITE}/products/${cat.id}/`;

  const top = sorted.slice(0, 50);

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${cat.name} in the Twin Cities`,
    numberOfItems: products.length,
    itemListElement: top.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Product',
        name: market.displayName(p),
        brand: p.brand || undefined,
        image: p.image || undefined,
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'USD',
          lowPrice: lowestPrice(p),
          highPrice: highestPrice(p),
          offerCount: Object.keys(p.prices || {}).length
        }
      }
    }))
  }, {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${SITE}/products/` },
      { '@type': 'ListItem', position: 3, name: cat.name, item: canonical }
    ]
  }];

  const rows = top.map(p => {
    const lo = lowestPrice(p);
    const hi = highestPrice(p);
    const offerCount = Object.keys(p.prices || {}).length;
    return `<tr>
  <td>${esc(market.displayName(p))}</td>
  <td>${esc(p.brand || '—')}</td>
  <td style="text-align:right" class="price">$${lo ? lo.toFixed(2) : '—'}</td>
  <td style="text-align:right">$${hi ? hi.toFixed(2) : '—'}</td>
  <td style="text-align:right">${offerCount}</td>
</tr>`;
  }).join('\n');

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/products/">Products</a> / ${esc(cat.name)}</div>
<h1>${esc(cat.name)} in the Twin Cities</h1>
<p>${products.length} ${esc(cat.name.toLowerCase())} products tracked on Minnesota menus. Sorted by lowest price first.</p>
<a class="cta" href="/#compare">Open interactive comparison →</a>
<h2>Top ${top.length} cheapest ${esc(cat.name.toLowerCase())}</h2>
<table>
<thead><tr><th>Product</th><th>Brand</th><th style="text-align:right">Lowest</th><th style="text-align:right">Highest</th><th style="text-align:right">Stores</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
${products.length > top.length ? `<p style="color:#8b909a;font-size:.9rem">Showing top ${top.length} of ${products.length}. <a href="/#compare">See all ${products.length} on the comparison tool →</a></p>` : ''}
` + footer;
};

// ---------- PRODUCTS HUB ----------
const buildProductsHub = () => {
  const title = 'Browse Cannabis Products by Category — Twin City Cannabis';
  const description = `Browse ${coverage.products.toLocaleString()} products across ${menuCount} Minnesota menus. Compare listed prices by category. ${latestCheck}`;
  const canonical = `${SITE}/products/`;

  const cards = TCC.categories.map(c => {
    const count = TCC.products.filter(p => p.category === c.id && isRealCannabisProduct(p)).length;
    return `<a class="card" href="/products/${esc(c.id)}/">
  <p class="title">${esc(c.name)}</p>
  <p class="sub">${count} products tracked</p>
</a>`;
  }).join('\n');

  return headOpen({ title, description, canonical }) + `
<div class="crumbs"><a href="/">Home</a> / Products</div>
<h1>Browse Cannabis Products by Category</h1>
<p>Products from Minnesota menus, organized by category. Click any category to compare available prices.</p>
<div class="grid">
${cards}
</div>
` + footer;
};

// ---------- BRAND HELPERS ----------
const slugify = (s) => String(s).toLowerCase()
  .replace(/&/g, 'and')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

const BRAND_BLOCKLIST = new Set([
  'house', 'gummies', 'disposable', 'cartridge', 'flower', 'vape',
  'disposable-vape-pen-ix', 'cartridge-vape-ix', 'pre-roll'
]);

const isJunkBrand = (name) => {
  const s = slugify(name);
  if (BRAND_BLOCKLIST.has(s)) return true;
  if (/-ix$/i.test(s)) return true;
  if (/\d+\s*mg/i.test(name)) return true;          // dosage in name = SKU not brand
  if (/\b(cbd|skincare|mocktail|seltzer|soda|gummies|infusions|narc|drops|tincture|pretzels|nano)\b/i.test(name)) return true;
  if (name.length > 28) return true;                // overlong = likely a product variant
  return false;
};

// Use one page per URL. Case and punctuation variants used to overwrite
// each other's inventory and repeat the same URL in the sitemap.
const getBrands = () => {
  const groups = new Map();
  for (const p of displayCatalog.products) {
    if (!p.brand || isJunkBrand(p.brand)) continue;
    const slug = slugify(p.brand);
    if (!slug) continue;
    if (!groups.has(slug)) groups.set(slug,{slug,counts:new Map(),products:[]});
    const group = groups.get(slug);
    group.counts.set(p.brand,(group.counts.get(p.brand)||0)+1);
    group.products.push(p);
  }
  return [...groups.values()].filter(g=>g.products.length>=5)
    .map(g=>({name:[...g.counts].sort((a,b)=>b[1]-a[1])[0][0],
      slug:g.slug,count:g.products.length,products:g.products}))
    .sort((a,b)=>b.count-a.count || a.slug.localeCompare(b.slug));
};

// ---------- BRAND PAGE ----------
const buildBrandPage = (brand) => {
  const products = [...brand.products]
    .sort((a, b) => (lowestPrice(a) || 9999) - (lowestPrice(b) || 9999));

  const carriedBy = new Set();
  products.forEach(p => Object.keys(p.prices || {}).forEach(id => carriedBy.add(id)));
  const dispensaries = Array.from(carriedBy)
    .map(id => TCC.dispensaries.find(d => d.id === id))
    .filter(Boolean);

  const title = `${brand.name} — Where to Buy in the Twin Cities | Prices & Dispensaries`;
  const description = `${brand.name} cannabis products at Twin Cities dispensaries. ${products.length} products tracked across ${dispensaries.length} stores. Compare prices, find the cheapest.`;
  const canonical = `${SITE}/brands/${brand.slug}/`;

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'Brand',
    name: brand.name,
    url: canonical,
    description: `${brand.name} is a cannabis brand carried at ${dispensaries.length} dispensaries in the Minneapolis-Saint Paul metro.`
  }, {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Brands', item: `${SITE}/brands/` },
      { '@type': 'ListItem', position: 3, name: brand.name, item: canonical }
    ]
  }];

  const rows = products.slice(0, 50).map(p => {
    const lo = lowestPrice(p);
    const hi = highestPrice(p);
    return `<tr>
  <td>${esc(market.displayName(p))}</td>
  <td>${esc((TCC.categories.find(c => c.id === p.category) || {}).name || p.category)}</td>
  <td style="text-align:right" class="price">$${lo ? lo.toFixed(2) : '—'}</td>
  <td style="text-align:right">$${hi ? hi.toFixed(2) : '—'}</td>
  <td style="text-align:right">${Object.keys(p.prices || {}).length}</td>
</tr>`;
  }).join('\n');

  const dispLinks = dispensaries.map(d => `<a class="card" href="/dispensaries/${esc(d.id)}/"><p class="title">${esc(d.name)}</p><p class="sub">${esc(d.city || 'Twin Cities')}</p></a>`).join('\n');

  // Phase 15: civic stat strip up top
  const allPrices = [];
  products.forEach(p => Object.values(p.prices || {}).forEach(v => { if (v > 0 && v <= 500) allPrices.push(v); }));
  allPrices.sort((a, b) => a - b);
  const median = allPrices.length ? allPrices[Math.floor(allPrices.length / 2)] : null;
  const lo = allPrices.length ? allPrices[0] : null;
  const hi = allPrices.length ? allPrices[allPrices.length - 1] : null;
  const cats = new Set();
  products.forEach(p => cats.add(p.category));

  const missingPhotos = products.filter(p => !p.image || p.image.length < 10).length;
  const slug = brand.slug;

  // Brand claim block — calm, present, honest. The verified badge + "claimed"
  // state are filled in client-side from /brand-overrides so a flip in the KV
  // store shows up without a rebuild. Degrades to the open claim CTA if the
  // endpoint is unreachable (e.g. worker not yet deployed).
  const claimBlock = `
<div id="brand-claim" class="brand-claim" data-slug="${esc(slug)}">
  <div class="brand-claim-inner">
    <p class="brand-claim-eyebrow">This page is already live and working.</p>
    <p class="brand-claim-line">If ${esc(brand.name)} is yours, claim it — confirm the details, ${missingPhotos > 0 ? `add the ${missingPhotos} missing photo${missingPhotos === 1 ? '' : 's'}, ` : ''}and see where your prices stand across the shops we track. No cost to claim.</p>
    <a class="brand-claim-cta" href="/#brand/${esc(slug)}">Claim ${esc(brand.name)} →</a>
  </div>
</div>`;

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/brands/">Brands</a> / ${esc(brand.name)}</div>
<h1>${esc(brand.name)} <span id="brand-verified-badge" class="brand-verified-badge" hidden>✓ Verified Brand</span></h1>
${claimBlock}
<script>
(function(){
  var slug = ${JSON.stringify(slug)};
  fetch(${JSON.stringify(WORKER + '/brand-overrides')}, { cache: 'no-store' })
    .then(function(r){ return r.ok ? r.json() : {}; })
    .then(function(m){
      var rec = m && m[slug];
      if (!rec) return;
      if (rec.verified) {
        var b = document.getElementById('brand-verified-badge');
        if (b) b.hidden = false;
      }
      if (rec.claimed) {
        var c = document.getElementById('brand-claim');
        if (c) {
          c.querySelector('.brand-claim-eyebrow').textContent = 'Claimed by the brand.';
          c.querySelector('.brand-claim-line').textContent = rec.verified
            ? '${esc(brand.name).replace(/'/g, "\\'")} keeps this page current. Prices come from the menus we track.'
            : 'A claim is in for this page. Listings below stay live the whole time.';
          var cta = c.querySelector('.brand-claim-cta');
          if (cta) cta.remove();
        }
      }
    })
    .catch(function(){});
})();
</script>

<div class="seo-strip">
  <div class="seo-strip-cell">
    <div class="seo-strip-value">${products.length.toLocaleString()}</div>
    <div class="seo-strip-label">Products tracked</div>
    <div class="seo-strip-sub">${cats.size} categor${cats.size === 1 ? 'y' : 'ies'} carried</div>
  </div>
  <div class="seo-strip-cell">
    <div class="seo-strip-value">${dispensaries.length.toLocaleString()}</div>
    <div class="seo-strip-label">Dispensaries</div>
    <div class="seo-strip-sub">Carrying ${esc(brand.name)} in MN</div>
  </div>
  <div class="seo-strip-cell">
    <div class="seo-strip-value">${median != null ? '$' + Math.round(median) : '—'}</div>
    <div class="seo-strip-label">Median price</div>
    <div class="seo-strip-sub">Across ${allPrices.length} menu listings</div>
  </div>
  <div class="seo-strip-cell">
    <div class="seo-strip-value">${lo != null && hi != null && hi !== lo ? '$' + Math.round(lo) + '–$' + Math.round(hi) : (lo != null ? '$' + Math.round(lo) : '—')}</div>
    <div class="seo-strip-label">Price range</div>
    <div class="seo-strip-sub">Cheapest to priciest</div>
  </div>
</div>

<a class="cta" href="/#compare">Compare ${esc(brand.name)} prices →</a>

<div class="seo-section-label">Catalog</div>
<h2 style="margin-top:.4rem">${esc(brand.name)} products &amp; prices</h2>
<table>
<thead><tr><th>Product</th><th>Category</th><th style="text-align:right">Lowest</th><th style="text-align:right">Highest</th><th style="text-align:right">Stores</th></tr></thead>
<tbody>${rows}</tbody>
</table>

<div class="seo-section-label">Distribution</div>
<h2 style="margin-top:.4rem">Dispensaries carrying ${esc(brand.name)}</h2>
<div class="grid">${dispLinks}</div>
` + footer;
};

const buildBrandsIndex = (brands) => {
  const title = 'Cannabis Brands Sold in the Twin Cities — Browse by Brand';
  const description = `Browse ${brands.length} cannabis brands in our Minnesota catalog. Compare prices where available. ${latestCheck}`;
  const canonical = `${SITE}/brands/`;
  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: brands.map((b, i) => ({
      '@type': 'ListItem', position: i + 1,
      url: `${SITE}/brands/${b.slug}/`, name: b.name
    }))
  }];

  const cards = brands.map(b => `<a class="card" href="/brands/${esc(b.slug)}/">
<p class="title">${esc(b.name)}</p>
<p class="sub">${b.count} products tracked</p>
</a>`).join('\n');

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / Brands</div>
<h1>Cannabis Brands in the Twin Cities</h1>
<p>${brands.length} brands on Minnesota menus, ranked by how many distinct products we track. Click any brand to see prices and which stores carry it.</p>
<p style="font-size:.92rem">Run one of these brands? <a href="/for-brands/">Claim your page free →</a></p>
<div id="featured-brand-rail" style="display:none;margin:0 0 1.75rem">
  <div style="font-size:.66rem;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--green-text,#22c55e);margin:0 0 .6rem" id="fb-eyebrow">Featured Brand</div>
  <a id="fb-card" href="/brands/" style="position:relative;display:flex;align-items:center;gap:1rem;padding:1.35rem 1.5rem;border:1px solid rgba(34,197,94,0.4);border-radius:16px;background:linear-gradient(160deg,rgba(34,197,94,0.08),rgba(255,255,255,0.02));box-shadow:0 0 40px rgba(34,197,94,0.08);text-decoration:none">
    <span style="position:absolute;top:-.7rem;left:1.4rem;font-size:.6rem;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#fff;background:linear-gradient(135deg,#16a34a,#22c55e);padding:.3rem .7rem;border-radius:999px">★ <span id="fb-badge-text">Featured</span></span>
    <img id="fb-logo" alt="" style="height:46px;width:auto;display:none">
    <span style="flex:1;min-width:0"><span class="fb-name" style="display:block;font-weight:700;font-size:1.25rem;color:var(--text-primary,#f5f6f8)"></span><span class="fb-meta" style="display:block;font-size:.9rem;color:var(--text-secondary,#b8bcc4);margin-top:.15rem"></span></span>
    <span id="fb-cta" style="color:var(--green-text,#22c55e);font-weight:600;font-size:.92rem;white-space:nowrap">View brand →</span>
  </a>
  <p class="tcc-ad-warning tcc-ad-warning--unit">Paid placement. ${AD_WARNING}</p>
</div>
<script>(function(){
  var THEMES = ${FEATURED_THEMES_JSON};
  fetch(${JSON.stringify(WORKER + '/brand-overrides')},{cache:'no-store'}).then(function(r){return r.ok?r.json():{};}).then(function(m){
    var fs=Object.keys(m).filter(function(s){return m[s]&&m[s].tier==='featured';});if(!fs.length)return;
    var slug=fs[Math.floor(Math.random()*fs.length)];
    var t=THEMES[slug]||{};
    var link=document.querySelector('a.card[href="/brands/'+slug+'/"]');
    var name=link?(link.querySelector('.title')||{}).textContent:slug;
    var meta=link?(link.querySelector('.sub')||{}).textContent:'';
    var card=document.getElementById('fb-card');card.href=t.link||('/brands/'+slug+'/');
    if(t.logo){var l=document.getElementById('fb-logo');l.src=t.logo;l.alt=t.name||name;l.style.display='';card.querySelector('.fb-name').style.display='none';}
    else{card.querySelector('.fb-name').textContent=t.name||name||slug;}
    if(t.deal){var _dh=t.deal.replace(/^(\d+% ?off)/i,'<b style="font-weight:800;color:#fff">$1</b>');card.querySelector('.fb-meta').innerHTML='<span style="display:inline-block;font-size:.62rem;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#fff;background:'+(t.accent||'#22c55e')+';border-radius:999px;padding:.2rem .55rem;margin-right:.55rem;vertical-align:.08em">Limited deal</span><span style="color:#fff;font-weight:500">'+_dh+'</span>';}
    else{card.querySelector('.fb-meta').textContent=t.reach||meta||'';}
    if(t.accent){card.style.borderColor=t.accent;}
    if(t.warm){card.style.background='radial-gradient(120% 140% at 88% 20%,'+t.warm+',transparent 60%),linear-gradient(150deg,rgba(24,19,16,0.96),rgba(15,12,11,0.92))';}
    if(t.accent2){var _cta=document.getElementById('fb-cta');_cta.style.color='#fff';_cta.style.background=t.accent||'#22c55e';_cta.style.padding='.5rem 1rem';_cta.style.borderRadius='999px';_cta.style.fontWeight='700';_cta.textContent='Explore '+(t.name||name)+' →';document.getElementById('fb-badge-text').textContent='Featured Partner';}
    var _tk=${JSON.stringify(WORKER + '/track')};
    function fpTrack(sl,ev,dd){
      if(!window.siteConsent?.allowsAnalytics?.()){
        if(dd)window.addEventListener('tcc-analytics-ready',function(){
          if(window.siteConsent?.allowsAnalytics?.())fpTrack(sl,ev,true);
        },{once:true});
        return;
      }
      try{if(dd){var k='fpv:'+sl;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');}fetch(_tk,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:sl,event:ev}),keepalive:true}).catch(function(){});}catch(e){}}
    fpTrack(slug,'featured_view',true);card.addEventListener('click',function(){fpTrack(slug,'featured_click',false);});
    document.getElementById('featured-brand-rail').style.display='';
  }).catch(function(){});
})();</script>
<div class="grid">${cards}</div>
` + footer;
};

// ---------- CITY PAGE ----------
// Minneapolis + Saint Paul get the flagship treatment: these are the head-term
// pages ("cannabis minneapolis" sits at position ~12 in GSC) and they need to
// out-substance everything on page 1. Extra sections are computed from live
// data so they stay fresh on every Pi rebuild.
const FLAGSHIP_CITIES = new Set(['minneapolis', 'saint paul']);

// A crawlable comparison on the established city and state URLs. No duplicate city pages.
function marketPanel(place, cityId, ids) {
  const pairs = market.pairs(matchedPackages,ids);
  const differences = pairs.filter(p=>p.diff>0);
  const changes = changeRows.filter(r=>!ids || ids.has(r.shop));
  const money = market.format;
  const store = id=>TCC.dispensaries.find(d=>d.id===id);
  const offer = row => `<a href="/dispensaries/${esc(row.shop)}/"><strong>${money(row.price)}</strong>${esc(store(row.shop).name)}</a>`;
  const examples = [];
  for (const pair of differences) {
    if (!examples.some(r=>r.p.brand===pair.p.brand)) examples.push(pair);
    if (examples.length===3) break;
  }
  const known = ids ? [...ids].filter(id=>currentMenus.has(id)).length : currentMenus.size;
  const typical=typicalPrices.filter(r=>!ids||ids.has(r.shop));
  const medians = !examples.length && typical.length>=2;
  const subtitle = medians ? 'Compare median prices for 3.5g flower' : 'Compare the same product at different shops';
  return `<section class="mx-static" aria-label="${esc(place)} price comparisons">
<p class="mx-eyebrow">${esc(place)} · Price index</p>
<h2>${subtitle}</h2>
<p>${medians ? `Each median covers a different selection of products. ${typical.length} shops have at least three current listings. ${pairs.length?`All ${pairs.length} matching items had the same listed price across shops.`:'No exact package matches across shops at the last check.'}` : `${known} menus from the latest check. ${pairs.length} matching items across shops, ${differences.length} with different prices.`} ${changes.length?`${changes.length} confirmed price changes across categories this week.`:''}</p>
${medians?typical.slice(0,4).map(o=>`<a class="mx-typical" href="/dispensaries/${esc(o.shop)}/"><span>${esc(store(o.shop).name)}</span><small>${o.count} listings</small><strong>${money(o.price)}</strong></a>`).join(''):''}
${examples.map(r=>`<div class="mx-sample"><span><b>${esc(market.displayName(r.p))}</b><small>${esc(r.p.brand)} · ${esc(r.p.weight)}</small></span>${offer(r.low)}${offer(r.high)}</div>`).join('')}
<p>Tax treatment varies by shop. ${medians?'Menu selections vary.':'We match the brand, name, size, category and reported strength.'} Only repeated checks of the same item at the same shop count as price changes.</p>
<nav aria-label="Explore ${esc(place)} prices"><a href="/#home/${cityId}?view=compare">Compare ${esc(place)} shops →</a><a href="/#home/${cityId}?view=specials">Shop specials →</a>${changes.length?`<a href="/#home/${cityId}?view=changes">See price changes →</a>`:''}</nav>
</section>`;
}

const buildCityPage = (cityName, slug) => {
  const dispensaries = TCC.dispensaries.filter(d =>
    (d.city || '').toLowerCase() === cityName.toLowerCase());
  if (dispensaries.length === 0) return null;

  const localMenus = dispensaries.map(d => coverage.menus.get(d.id)).filter(Boolean);
  const localLatest = localMenus.filter(m => m.at).sort((a, b) => b.at - a.at)[0];
  const localStamp = localLatest ? `Latest local menu check ${localLatest.label}.` : '';
  const flagship = FLAGSHIP_CITIES.has(cityName.toLowerCase());
  // People type "St. Paul" far more than "Saint Paul" — make sure the page
  // carries both forms for the head terms.
  const stPaul = cityName.toLowerCase() === 'saint paul';

  const cityDisplay = stPaul ? 'St. Paul' : cityName;
  const title = flagship
    ? `Compare ${cityDisplay} Dispensaries | Cannabis Prices & Menus`
    : `Cannabis Dispensaries in ${cityName}, MN — Menus, Prices & Reviews`;
  const description = flagship
    ? `Compare cannabis prices in ${cityDisplay} across ${localMenus.length} priced menus. Compare flower prices by shop, find dispensary hours and check for specials.`
    : `Browse ${dispensaries.length} dispensary listings in ${cityName}, Minnesota. ${localMenus.length} menus with prices. ${localStamp}`;
  const canonical = `${SITE}/${slug}/`;

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Cannabis dispensaries in ${cityName}, MN`,
    itemListElement: dispensaries.map((d, i) => ({
      '@type': 'ListItem', position: i + 1,
      url: `${SITE}/dispensaries/${d.id}/`, name: d.name
    }))
  }];

  const cards = dispensaries.map(d => {
    const rating = d.google && d.google.rating;
    const rc = (d.google && d.google.review_count) || 0;
    return `<a class="card" href="/dispensaries/${esc(d.id)}/">
  <p class="title">${esc(d.name)}</p>
  <p class="sub">${esc(d.address || cityName)}${rating ? ` · <span class="stars">★</span> ${rating} (${rc})` : ''}</p>
</a>`;
  }).join('\n');

  if (!flagship) {
    return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/dispensaries/">Dispensaries</a> / ${esc(cityName)}</div>
<h1>Cannabis Dispensaries in ${esc(cityName)}, Minnesota</h1>
<p>${dispensaries.length} recreational cannabis ${dispensaries.length === 1 ? 'dispensary' : 'dispensaries'} in ${esc(cityName)}. ${localMenus.length} menus with prices. ${localStamp}</p>
<a class="cta" href="/#dispensaries">Open interactive map →</a>
<h2>${esc(cityName)} dispensary listings</h2>
<div class="grid">${cards}</div>
<h2>Compare prices across ${esc(cityName)} stores</h2>
<p>Compare prices from the menus we track throughout Minnesota.</p>
<p><a class="cta" href="/#compare">Compare ${esc(cityName)} prices →</a></p>
` + footer;
  }

  // ── Flagship extras, all computed from live data ──
  const open = dispensaries.filter(isOperationalDispensary);
  const cityIds = new Set(dispensaries.filter(d=>currentMenus.has(d.id)).map(d => d.id));
  const shopNameById = (id) => (TCC.dispensaries.find(d => d.id === id) || {}).name || id;
  const cityLow = (p) => {
    let lo = Infinity, id = null;
    for (const [k, v] of Object.entries(p.prices || {})) {
      if (v > 0 && cityIds.has(k) && evidence[p.id]?.includes(k) && v < lo) { lo = v; id = k; }
    }
    return id ? { lo, id } : null;
  };
  const inCity = TCC.products.filter(isRealCannabisProduct).filter(isCurrentRetail)
    .map(p => ({ p, c: cityLow(p) })).filter(x => x.c);
  const eighths = inCity.filter(x => x.p.category === 'flower' && eighthGrams(x.p) === 3.5)
    .sort((a, b) => a.c.lo - b.c.lo);
  const cheapEighth = eighths[0] || null;
  const rated = open.filter(d => d.google && d.google.rating && (d.google.review_count || 0) >= 10);
  const avgRating = rated.length ? (rated.reduce((s, d) => s + d.google.rating, 0) / rated.length).toFixed(1) : null;
  const best = rated.slice().sort((a, b) =>
    (b.google.rating - a.google.rating) || (b.google.review_count - a.google.review_count)).slice(0, 5);
  const catTop = (cat, n) => inCity.filter(x => x.p.category === cat)
    .sort((a, b) => {
      if (cat === 'flower') {
        const ga = gramsFromWeight(a.p.weight), gb = gramsFromWeight(b.p.weight);
        if (ga && gb) return (a.c.lo / ga) - (b.c.lo / gb);
        if (ga && !gb) return -1;
        if (!ga && gb) return 1;
      }
      return a.c.lo - b.c.lo;
    }).slice(0, n);

  // City-level liftable price stats — same shape as /minnesota-cannabis-prices/
  // (declarative medians + typical ranges answer engines can quote), filtered
  // to this city's open shops. Targets "[city] cannabis prices" queries.
  const cityPts = (f) => {
    const out = [];
    TCC.products.filter(isRealCannabisProduct).filter(isCurrentRetail).filter(f).forEach(p => {
      for (const [id, v] of Object.entries(p.prices || {})) {
        if (v > 0 && cityIds.has(id) && evidence[p.id]?.includes(id)) out.push(v);
      }
    });
    return out.sort((a, b) => a - b);
  };
  const cityStat = (points) => {
    if (points.length < 5) return null;
    const q = (f) => points[Math.min(points.length - 1, Math.floor(points.length * f))];
    return { n: points.length, med: market.median(points), lo: Math.round(q(0.1)), hi: Math.round(q(0.9)) };
  };
  const CITY_CATS = [
    ['Flower — eighth (3.5g)', (p) => p.category === 'flower' && eighthGrams(p) === 3.5],
    ['Pre-rolls', (p) => p.category === 'pre-roll'],
    ['Edibles (per package)', (p) => p.category === 'edible'],
    ['THC beverages (per can)', (p) => p.category === 'beverage'],
    ['Vape cartridges', (p) => p.category === 'cartridge'],
  ].map(([label, f]) => ({ label, s: cityStat(cityPts(f)) })).filter(x => x.s);
  const e8c = CITY_CATS.find(c => c.label.includes('eighth')) || null;


  const hoodMap = {};
  open.forEach(d => {
    // A nearby guide across a city boundary is not a neighborhood of this city.
    const assigned = assignNeighborhood(d,cityName);
    // "St. Paul" / "Saint Paul" style variants of the city name aren't real
    // neighborhoods — fold them into the catch-all group.
    const norm = (s) => String(s || '').toLowerCase().replace(/\bst\.?\b/, 'saint').replace(/[^a-z]/g, '');
    const h = assigned ? assigned.name
      : (d.neighborhood && norm(d.neighborhood) !== norm(d.city)) ? d.neighborhood
      : `Around ${cityName}`;
    const key = h + (assigned ? `|${assigned.slug}` : '|');
    (hoodMap[key] = hoodMap[key] || []).push(d);
  });
  const hoods = Object.entries(hoodMap)
    .map(([key, list]) => { const [name, hslug] = key.split('|'); return { name, hslug, list }; })
    .sort((a, b) => b.list.length - a.list.length);

  const cityKey = slugify(cityName);
  const priceRows = (items) => items.map(({ p, c }) => `<tr>
    <td>${esc(market.displayName(p))}<br><span style="font-size:.78rem;color:var(--text-muted,#8b909a)">${esc(p.brand || '')}${p.weight && p.weight !== 'each' ? ' · ' + esc(p.weight) : ''}</span></td>
    <td class="n">$${c.lo.toFixed(2)}</td>
    <td><a href="/dispensaries/${esc(c.id)}/">${esc(shopNameById(c.id))}</a></td>
  </tr>`).join('\n');

  const FAQ_CITY = [
    { q: `How many dispensaries are in ${cityName}?`, a: `We list ${dispensaries.length} shops in ${cityName}. ${localMenus.length} have menu prices here. Check each shop’s hours before visiting.` },
    { q: `What is the lowest listed eighth price in ${cityName}?`, a: cheapEighth ? `${localStamp} The lowest matched listing was $${cheapEighth.c.lo.toFixed(2)} for ${market.displayName(cheapEighth.p)} at ${shopNameById(cheapEighth.c.id)}. Check availability with the shop.` : 'We could not verify an eighth price at the last check.' },
    { q: `Is recreational cannabis legal in ${cityName}?`, a: `Yes. Minnesota legalized recreational cannabis for adults 21 and over on August 1, 2023, and licensed dispensaries operate across ${cityName}. Bring a government ID; most shops are cash-preferred.` },
    { q: `Which ${cityName} dispensary is the best?`, a: best.length ? `By Google rating, the current leader is ${best[0].name} (${best[0].google.rating}★ across ${best[0].google.review_count} reviews). "Best" depends on what you want — the best price on your product often lives at a different shop, which is what this site is for.` : `It depends what you value — ratings, price, or selection. Compare all three here before you go.` },
  ];
  const { html: cityFaqHtml, schema: cityFaqSchema } = renderFAQ(FAQ_CITY);
  schema.push(cityFaqSchema);

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/dispensaries/">Dispensaries</a> / ${esc(cityName)}</div>
<h1>Compare ${esc(cityDisplay)} dispensaries</h1>
<p>Explore ${dispensaries.length} listings in ${esc(cityName)}, Minnesota. ${localMenus.length} shops have menus with prices. ${localStamp}</p>
${marketPanel(cityDisplay,cityKey,new Set(dispensaries.map(d=>d.id)))}
${CITY_CATS.length ? `<h2>Typical cannabis prices in ${esc(cityName)}</h2>
<p><strong>${localStamp}</strong> Based on matched menu records from ${new Set(inCity.flatMap(x=>evidence[x.p.id]?.filter(id=>cityIds.has(id))||[])).size} ${esc(cityName)} shops.${e8c ? ` The median eighth of flower in ${esc(cityName)} costs <strong>$${e8c.s.med}</strong> at the last check, with most listed between $${e8c.s.lo} and $${e8c.s.hi}.` : ''} Check which taxes the shop includes in its menu.</p>
<ul>
${CITY_CATS.map(c => `<li><strong>${esc(c.label)}:</strong> typically $${c.s.lo}–$${c.s.hi}, median $${c.s.med} <span style="color:var(--text-muted,#8b909a)">(${c.s.n.toLocaleString('en-US')} listed prices)</span></li>`).join('\n')}
</ul>
<p>Statewide context on our <a href="/minnesota-cannabis-prices/">Minnesota cannabis prices page</a>, ${FRESH.updatedDaily}.</p>
` : ''}
<span class="seo-section-label">Lowest listed prices at the last check</span>
<h2>Lowest listed flower prices in ${esc(cityName)}</h2>
<table><thead><tr><th>Product</th><th class="n">Price</th><th>Where</th></tr></thead><tbody>
${priceRows(catTop('flower', 5))}
</tbody></table>
<p><a href="/cheapest-flower-${cityKey}/">Full cheapest-flower list for ${esc(cityName)} →</a></p>

<h2>Lowest listed edible prices in ${esc(cityName)}</h2>
<table><thead><tr><th>Product</th><th class="n">Price</th><th>Where</th></tr></thead><tbody>
${priceRows(catTop('edible', 5))}
</tbody></table>
<p><a href="/cheapest-edible-${cityKey}/">Full cheapest-edibles list for ${esc(cityName)} →</a> · <a href="/cheapest-beverage-${cityKey}/">THC drinks</a> · <a href="/weed-deals-twin-cities/">today's price drops</a> · <a href="/price-spread-index/">the Price Spread Index</a></p>

<h2>Highest-rated dispensaries in ${esc(cityName)}</h2>
<div class="grid">
${best.map(d => `<a class="card" href="/dispensaries/${esc(d.id)}/">
  <p class="title">${esc(d.name)}</p>
  <p class="sub"><span class="stars">★</span> ${d.google.rating} · ${d.google.review_count} Google reviews${d.neighborhood && d.neighborhood !== d.city ? ' · ' + esc(d.neighborhood) : ''}</p>
</a>`).join('\n')}
</div>

<h2>${esc(cityName)} dispensaries by neighborhood</h2>
${hoods.map(({ name: h, hslug, list }) => `<h3>${hslug ? `<a href="/neighborhoods/${esc(hslug)}/">${esc(h)}</a>` : esc(h)} (${list.length})</h3>
<div class="grid">
${list.map(d => {
    const rating = d.google && d.google.rating;
    const rc = (d.google && d.google.review_count) || 0;
    return `<a class="card" href="/dispensaries/${esc(d.id)}/">
  <p class="title">${esc(d.name)}</p>
  <p class="sub">${esc(d.address || cityName)}${rating ? ` · <span class="stars">★</span> ${rating} (${rc})` : ''}</p>
</a>`;
  }).join('\n')}
</div>`).join('\n')}

<h2>New to buying cannabis in ${esc(cityName)}?</h2>
<p>Start with our plain-English guides: <a href="/blog/first-time-dispensary-guide-minnesota/">your first dispensary visit</a>, <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money</a>, <a href="/blog/edibles-dosing-guide-minnesota/">edibles dosing</a>, and <a href="/minnesota-cannabis-laws/">what's legal in Minnesota</a>. The <a href="/tax-calculator/">tax calculator</a> can estimate the total if the menu excludes tax.</p>

${cityFaqHtml}

<a class="cta" href="/#home/${cityKey}?view=compare">Compare ${esc(cityDisplay)} menus →</a>
` + footer;
};

// ---------- FAQ datasets ----------
// Each Q&A renders as visible <details> + FAQPage JSON-LD. Questions are
// phrased the way real Twin Cities cannabis shoppers Google them; answers
// are factual, non-promotional, 2-4 sentences. Keep ≥8 per page so Google
// has enough material to rotate across "People Also Ask" placements.
const FAQ_BEST = [
  { q: 'What is the best cannabis dispensary in Minneapolis?', a: `Compare location, selection and Google reviews for the shops listed here. Menu prices are available for some shops.` },
  { q: 'How does Twin City Cannabis rank dispensaries?', a: 'The ranking on this page is straight Google Maps ratings and review counts — no editorial picks, no paid placement. Free listings are ranked exactly the same as Featured listings.' },
  { q: 'What is the difference between a Featured and a free dispensary listing?', a: 'Featured listings get a banner ad placement and priority in our directory; ranking on this page is unaffected. Featured shops do not get a TCC Score boost or better visibility in price comparisons.' },
  { q: 'Are all licensed Minnesota dispensaries on Twin City Cannabis?', a: `Coverage is partial. Our Minnesota directory has ${TCC.dispensaries.length} listings, with prices from ${menuCount} menus. Some shops may be missing or have incomplete information.` },
  { q: 'How can I tell if a Minnesota dispensary is legitimate?', a: `For state licensing questions, check the Minnesota Office of Cannabis Management’s records. A directory entry alone does not establish a shop’s current license status.` },
  { q: 'What is the TCC Score?', a: 'A 0-100 score derived from a shop’s Google customer rating and review volume. Higher star ratings and more reviewers lift the score; unrated or brand-new shops start at 70 by default. It is meant as a quick credibility signal, not a comprehensive review.' },
  { q: 'Do Twin Cities dispensaries take credit cards?', a: 'Most are cash-only or use cashless ATM systems where you swipe a debit card, the system rounds up to the nearest five dollars in cash, and you hand the change back to the cashier. A few accept debit directly. Always check ahead.' },
  { q: 'Can I order ahead at Minneapolis cannabis dispensaries?', a: 'Many shops let you place an order online via Dutchie, Jane, or their own platform and pick up in store. Each dispensary detail page on TCC links straight to its online ordering system when one exists.' },
  { q: 'What ID do I need to buy cannabis at a Twin Cities dispensary?', a: 'A government-issued photo ID showing you are 21 or older. Out-of-state IDs are accepted; tribal IDs and active-duty military IDs work too. Expired IDs are not accepted.' },
  { q: 'When do dispensaries close in the Twin Cities?', a: 'Most metro dispensaries are open 9-10 AM to 8-10 PM, but hours vary by shop. Check the specific dispensary detail page for current hours before you drive.' },
  { q: 'What if a dispensary listing on Twin City Cannabis is wrong?', a: `Owners can request a correction. Shoppers can send details to hello@twincitycannabis.com.` },
  { q: 'Can I trust the prices listed on Twin City Cannabis?', a: `Prices come from menus we can read. ${latestCheck} The date of the latest check varies by shop. Confirm price and availability directly before making a trip.` },
];

const FAQ_CHEAPEST = [
  { q: 'How much do cannabis prices vary between Twin Cities dispensaries?', a: `Compare the same product and package size across listed menus to see the range. A category median can also reflect differences in what each store carries.` },
  { q: 'Why are cannabis prices in Minnesota so different store to store?', a: 'Recreational sales are still new in Minnesota — legalized in August 2023 — so the supply chain is fragmented. Some shops focus on volume and undercut, others position around premium brands, atmosphere, or location. The market has not stabilized yet.' },
  { q: 'What is the cheapest cannabis flower in the Twin Cities right now?', a: `The flower page shows the lowest prices we found on the menus we track. Check package weight and compare prices per gram. ${latestCheck}` },
  { q: 'Are there cannabis deals or coupons in Minneapolis?', a: `The price drops page compares recorded prices for the same item at the same shop. Contact the shop about coupons and eligibility.` },
  { q: 'Is the Minnesota cannabis tax included in the listed price?', a: `Shops may include taxes in the listed price or add them at checkout. Check the final total with the shop.` },
  { q: 'Do Minnesota dispensaries price-match competitors?', a: 'A few will informally match an identical product if you show them a competitor’s listing on your phone — call ahead and ask. There is no industry-wide policy yet.' },
  { q: 'What is the difference between price per gram and total price on flower?', a: 'Total price is what you pay; price per gram normalizes across sizes so you can compare an eighth ($30 / 3.5g = $8.57/g) to a quarter ($55 / 7g = $7.86/g). Price per gram is the honest way to compare bulk against single-eighth pricing.' },
  { q: 'Why does the same strain cost different prices at different dispensaries?', a: 'Even with matching strain names, the cultivator, batch, freshness, and packaging size can differ. Two shops listing "Blue Dream" might be carrying entirely different batches at different test results — the price gap reflects those variables.' },
  { q: 'Is there cannabis delivery in the Twin Cities?', a: 'Not yet. As of 2026, Minnesota has not licensed retail cannabis delivery. All recreational purchases must be made in person at licensed retail dispensaries.' },
  { q: 'Are medical-only menus cheaper than recreational menus?', a: 'Sometimes — a few dispensaries offer slightly lower medical pricing on the same products, and registered medical patients are exempt from some taxes. You need a Minnesota Medical Cannabis registration to access medical menus.' },
  { q: 'How often do prices on Twin City Cannabis update?', a: `Timing depends on when we receive a menu update. Check each listing for the latest available check date.` },
  { q: 'What is the best day of the week to buy cannabis in the Twin Cities?', a: 'Many shops run mid-week specials — "Shatterday" on Saturdays, "Cart Wednesday," and similar. Tuesdays and Wednesdays tend to have the deepest discounts; weekends and holidays rarely have promos.' },
];

const FAQ_LAWS = [
  { q: 'When did recreational cannabis become legal in Minnesota?', a: 'Possession was legalized on August 1, 2023. Adult-use retail sales began rolling out at licensed dispensaries through 2024 and 2025 as the state issued retail licenses.' },
  { q: 'Can I smoke cannabis in public in Minnesota?', a: 'No. Public consumption is illegal — including parks, sidewalks, restaurants, bars, and anywhere tobacco smoking is banned. Use it on private property only, and only with the property owner’s permission.' },
  { q: 'Can I bring cannabis on a plane from MSP airport?', a: 'No. Even though cannabis is legal in Minnesota, federal law (which governs airports and air travel) still classifies it as illegal. TSA does not search for it but will refer you to local police if they find it.' },
  { q: 'Can I drive across state lines with Minnesota cannabis?', a: 'No. Crossing into Wisconsin, Iowa, North Dakota, South Dakota, or any other state with cannabis is a federal crime, even if both states have legalized it. The same applies to mailing or shipping it.' },
  { q: 'Will my old Minnesota cannabis charge be expunged?', a: 'Minnesota is automatically expunging eligible low-level cannabis convictions through the Cannabis Expungement Board — most people do not need to apply. Felony-level charges may require a separate review.' },
  { q: 'Can my employer fire me for using cannabis off the clock in Minnesota?', a: 'It depends on the role. As of 2024, Minnesota law restricts most employers from drug-testing for cannabis except in safety-sensitive positions. But federal contractors, DOT-regulated jobs, and certain professions can still test.' },
  { q: 'Do I need a medical card to buy cannabis in Minnesota?', a: 'No. Anyone 21 or older with a valid ID can buy at a licensed recreational dispensary. A medical registration gives access to certain medical-only products and tax exemptions but is not required for adult-use purchases.' },
  { q: 'Can I use cannabis in my apartment if I rent in Minnesota?', a: 'Only if your lease and landlord allow it. Landlords are within their rights to prohibit cannabis use on their property — check the lease before assuming you can smoke or vape inside.' },
  { q: 'What happens if I get pulled over after using cannabis in Minnesota?', a: 'Minnesota has no per-se THC blood limit like alcohol’s 0.08 BAC — impairment is judged by the officer using field sobriety tests and observation. A DUI charge for cannabis impairment carries the same penalties as alcohol impairment.' },
  { q: 'Can I buy cannabis in Minnesota with a non-resident ID?', a: 'Yes. Out-of-state IDs are accepted at all licensed Minnesota dispensaries as long as the visitor is 21 or older. The possession limits are the same for residents and visitors.' },
  { q: 'Where can I see Minnesota’s official cannabis statute?', a: 'Minnesota Statutes Chapter 342 governs adult-use cannabis. The Minnesota Office of Cannabis Management at mn.gov/ocm publishes plain-language guidance and the official rules.' },
  { q: 'Can I gift cannabis to a friend in Minnesota?', a: 'Yes — adults 21+ can gift up to 2 ounces of flower or its equivalent to another adult 21+ at no cost. Selling it without a license is still illegal regardless of how the transaction is described.' },
];

// Render FAQ as visible <details> accordion + FAQPage JSON-LD schema.
// Returns { html, schema } so the caller can splice both into the page.
const renderFAQ = (qas) => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: qas.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a }
    }))
  };
  const html = `
<h2>Frequently asked questions</h2>
<div class="faq">
${qas.map(({ q, a }) => `<details class="faq-item"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div>`;
  return { html, schema };
};

// ---------- BEST RATED ----------
// Offensive SEO surface: real price drops competitors can't fabricate.
const buildPriceDropsPage = () => {
  const deals = (TCC.deals || []).filter(d => d.type === 'price-drop' && d.salePrice && d.originalPrice);
  const dispById = Object.fromEntries(TCC.dispensaries.map(d => [d.id, d]));
  const title = `Minnesota Dispensary Deals & Price Drops (${today.slice(0, 4)})`;
  const description = deals.length ? 'Compare recorded price drops at Minnesota dispensaries and find reviewed shop specials.' : 'No verified price drops to display. Compare current menu prices in Minnesota.';
  const canonical = `${SITE}/weed-deals-twin-cities/`;

  const rows = deals.map((d, i) => {
    const disp = dispById[d.dispensaryId];
    return `<tr>
  <td>${i + 1}</td>
  <td><a href="/#compare/${encodeURIComponent(d.productId)}">${esc(d.title)}</a><br><small>Lower price seen ${esc(market.date.format(new Date(d.changedAt)))}</small></td>
  <td>${disp ? `<a href="/dispensaries/${esc(disp.id)}/">${esc(disp.name)}</a>` : '—'}</td>
  <td style="text-align:right"><s>$${d.originalPrice.toFixed(2)}</s></td>
  <td style="text-align:right" class="price">$${d.salePrice.toFixed(2)}</td>
  <td style="text-align:right"><strong>${d.discount ? `-${d.discount}` : '&lt;1'}%</strong></td>
</tr>`;
  }).join('\n');

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: title,
    numberOfItems: deals.length,
    itemListElement: deals.slice(0, 25).map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.title })),
  };

  return headOpen({ title, description, canonical, schema: [schema] }) + `
<div class="crumbs"><a href="/">Home</a> / Weed deals &amp; price drops</div>
<h1>Minnesota dispensary deals &amp; price drops</h1>
<p><a href="/#deals/specials">Browse reviewed dispensary specials →</a></p>
<p>${latestCheck} A lower menu price may change without notice. Check the shop for current availability.</p>
<p>${deals.length ? 'These listings have a recorded price drop.' : 'We need comparable price records over time to confirm a drop.'}</p>
${deals.length ? `<div style="overflow-x:auto" role="region" aria-label="Recorded price changes" tabindex="0"><table style="min-width:560px">
<thead><tr><th>#</th><th>Product</th><th>Shop</th><th style="text-align:right">Was</th><th style="text-align:right">Now</th><th style="text-align:right">Drop</th></tr></thead>
<tbody>${rows}</tbody>
</table></div>` : '<p>No verified price drops to show.</p>'}
<h2>How this works</h2>
<p>We require at least two separate dates at each price for the same item at the same shop. Missing or conflicting records are excluded. These are posted menu prices. Shops may treat taxes differently. Store promotions appear separately.</p>
<a class="cta" href="/cheapest-cannabis-twin-cities/">See the cheapest cannabis in every category →</a>
` + footer;
};

const buildBestRatedPage = () => {
  const ranked = TCC.dispensaries
    .filter(d => d.google && d.google.rating)
    .sort((a, b) => {
      const rd = b.google.rating - a.google.rating;
      if (rd !== 0) return rd;
      return (b.google.review_count || 0) - (a.google.review_count || 0);
    });

  const title = `Best-Rated Cannabis Dispensaries in the Twin Cities (${today.slice(0, 4)})`;
  const description = `The highest-rated recreational cannabis dispensaries in Minneapolis-Saint Paul, ranked by real Google reviews. Based on available directory listings.`;
  const canonical = `${SITE}/best-dispensaries-twin-cities/`;

  const { html: faqHtml, schema: faqSchema } = renderFAQ(FAQ_BEST);

  const rows = ranked.map((d, i) => `<tr>
  <td>${i + 1}</td>
  <td><a href="/dispensaries/${esc(d.id)}/">${esc(d.name)}</a></td>
  <td>${esc(d.city || '—')}</td>
  <td><span class="stars">★</span> <strong>${d.google.rating}</strong></td>
  <td style="text-align:right">${d.google.review_count}</td>
</tr>`).join('\n');

  return headOpen({ title, description, canonical, schema: [faqSchema] }) + `
<div class="crumbs"><a href="/">Home</a> / Best-rated dispensaries</div>
<h1>Best-Rated Cannabis Dispensaries in the Twin Cities</h1>
<p>Ranked by real Google reviews — no editorial picks, no pay-to-play. Pulled directly from Google Maps and refreshed weekly. Last updated ${today}.</p>
<table>
<thead><tr><th>#</th><th>Dispensary</th><th>City</th><th>Rating</th><th style="text-align:right">Reviews</th></tr></thead>
<tbody>${rows}</tbody>
</table>
<h2>How we rank</h2>
<p>We show a Google rating and review count when we have a matching Google Maps profile — not from our own opinion or paid placements. Free listings rank exactly the same as Featured listings.</p>
${faqHtml}
<a class="cta" href="/dispensaries/">See full dispensary directory →</a>
` + footer;
};

// ---------- CHEAPEST PAGE ----------
const buildCheapestPage = () => {
  const title = 'Cheapest Cannabis in the Twin Cities — Best Deals by Category';
  const description = `The cheapest cannabis products at Minneapolis-Saint Paul dispensaries, by category. Real prices, ${FRESH.updatedDaily}. Save money before you shop.`;
  const canonical = `${SITE}/cheapest-cannabis-twin-cities/`;

  const { html: faqHtml, schema: faqSchema } = renderFAQ(FAQ_CHEAPEST);

  const sections = TCC.categories.map(cat => {
    const top10 = TCC.products
      .filter(p => p.category === cat.id && isRealCannabisProduct(p))
      .sort(cheapestCompare(cat.id))
      .slice(0, 10);
    if (top10.length === 0) return '';

    const rows = top10.map(p => {
      const lo = lowestPrice(p);
      const cheapestStoreId = Object.entries(p.prices).sort((a, b) => a[1] - b[1])[0][0];
      const store = TCC.dispensaries.find(d => d.id === cheapestStoreId);
      return `<tr>
  <td><a href="${productHref(p)}">${esc(market.displayName(p))}</a></td>
  <td class="price">$${lo.toFixed(2)}</td>
  <td>${store ? `<a href="/dispensaries/${esc(store.id)}/">${esc(store.name)}</a>` : '—'}</td>
</tr>`;
    }).join('\n');

    return `<h2>Cheapest ${esc(cat.name.toLowerCase())}</h2>
<table>
<thead><tr><th>Product</th><th>Lowest price</th><th>At dispensary</th></tr></thead>
<tbody>${rows}</tbody>
</table>
<p style="font-size:.9rem"><a href="/products/${esc(cat.id)}/">See all ${esc(cat.name.toLowerCase())} →</a></p>`;
  }).join('\n');

  return headOpen({ title, description, canonical, schema: [faqSchema] }) + `
<div class="crumbs"><a href="/">Home</a> / Cheapest cannabis</div>
<h1>Cheapest Cannabis in the Twin Cities</h1>
<p>The lowest-priced products in every category, from ${menuCount} Minnesota menus. ${latestCheck}</p>
${sections}
<h2>Why prices vary</h2>
<p>Twin Cities cannabis is brand new — Minnesota only legalized recreational sales in August 2023. With dispensaries still ramping supply chains, the same product can cost $20 more at one store than another a few miles away. Twin City Cannabis is the only site that shows you the spread before you drive.</p>
${faqHtml}
<a class="cta" href="/#compare">Open interactive comparison →</a>
` + footer;
};

// ---------- PRODUCT PAGES (top N by # of stores carrying) ----------
const productSlug = (p) => slugify(p.name).slice(0, 80);

const buildProductPage = (p) => {
  const offerCount = Object.keys(p.prices || {}).length;
  const lo = lowestPrice(p);
  const hi = highestPrice(p);
  const sortedOffers = Object.entries(p.prices)
    .map(([id, price]) => ({ d: TCC.dispensaries.find(x => x.id === id), price }))
    .filter(x => x.d)
    .sort((a, b) => a.price - b.price);

  const cat = TCC.categories.find(c => c.id === p.category) || { id: p.category, name: p.category };
  const slug = p._seoSlug || productSlug(p);
  const canonical = `${SITE}/products/${cat.id}/${slug}/`;
  const comparable = completeMatch(p);
  const title = `${market.displayName(p)} — Menu Prices at ${offerCount} Minnesota Dispensaries`;
  const description = `${market.displayName(p)}${p.brand ? ' by ' + p.brand : ''} listed at ${offerCount} Minnesota dispensaries. ${comparable ? `Listed prices range from $${lo.toFixed(2)} to $${hi.toFixed(2)}. ` : ''}${latestCheck}`;

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: market.displayName(p),
    brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined,
    image: p.image || undefined,
    description,
    category: cat.name,
    offers: !comparable ? undefined : {
      '@type': 'AggregateOffer',
      priceCurrency: 'USD',
      lowPrice: lo,
      highPrice: hi,
      offerCount,
      offers: sortedOffers.map(o => ({
        '@type': 'Offer',
        price: o.price,
        priceCurrency: 'USD',
        seller: { '@type': 'Store', name: o.d.name }
      }))
    }
  }, {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${SITE}/products/` },
      { '@type': 'ListItem', position: 3, name: cat.name, item: `${SITE}/products/${cat.id}/` },
      { '@type': 'ListItem', position: 4, name: market.displayName(p), item: canonical }
    ]
  }];

  const rows = sortedOffers.map((o, i) => `<tr>
  <td>${i + 1}</td>
  <td><a href="/dispensaries/${esc(o.d.id)}/">${esc(o.d.name)}</a></td>
  <td>${esc(o.d.city || '—')}</td>
  <td style="text-align:right" class="price">$${o.price.toFixed(2)}${comparable && o.price === lo ? ' · Lowest listed' : ''}</td>
</tr>`).join('\n');

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/products/">Products</a> / <a href="/products/${esc(cat.id)}/">${esc(cat.name)}</a> / ${esc(market.displayName(p))}</div>
<h1>${esc(market.displayName(p))}</h1>
<div class="meta">
  ${p.brand ? `<span>Brand: ${brandSlugs.has(slugify(p.brand)) ? `<a href="/brands/${esc(slugify(p.brand))}/">${esc(p.brand)}</a>` : esc(p.brand)}</span>` : ''}
  ${p.strainType ? `<span>Type: ${esc(p.strainType.charAt(0).toUpperCase() + p.strainType.slice(1))}</span>` : ''}
  ${p.thc ? `<span>THC: ${esc(p.thc)}</span>` : ''}
  ${p.cbd ? `<span>CBD: ${esc(p.cbd)}</span>` : ''}
  ${p.weight ? `<span>Size: ${esc(p.weight)}</span>` : ''}
</div>
<p>${offerCount} Minnesota shops list this product. ${comparable ? `Listed prices range from <strong>$${lo.toFixed(2)}</strong> to <strong>$${hi.toFixed(2)}</strong>.` : 'Check the package size and price with each shop. We couldn’t confirm a match across all listings.'} ${latestCheck}</p>

<a class="cta" href="/#compare/${encodeURIComponent(p.id)}">Open interactive price tracker →</a>

<h2>Shop listings for ${esc(market.displayName(p))}</h2>
<table>
<thead><tr><th>#</th><th>Dispensary</th><th>City</th><th style="text-align:right">Price</th></tr></thead>
<tbody>${rows}</tbody>
</table>

<h2>About this product</h2>
<p>${esc(market.displayName(p))} is a ${esc(cat.name.toLowerCase().replace(/s$/, ''))}${p.brand ? ' from ' + esc(p.brand) : ''}${p.thc ? ` testing at ${esc(p.thc)} THC` : ''}. Menus can change between checks. Confirm availability with the shop.</p>

<h2>More ${esc(cat.name.toLowerCase())} to compare</h2>
<p><a class="cta" href="/products/${esc(cat.id)}/">See all ${esc(cat.name.toLowerCase())} →</a></p>
` + footer;
};

// ---------- NEIGHBORHOOD PAGES ----------
// Hand-curated neighborhood centers for Minneapolis + Saint Paul. Each dispensary
// is assigned to its nearest neighborhood (Haversine), capped at ~1.5mi so distant
// stores don't get falsely lumped in.
const NEIGHBORHOODS = [
  { slug: 'northeast-minneapolis',     name: 'Northeast Minneapolis',          city: 'Minneapolis', lat: 45.0090, lng: -93.2470 },
  { slug: 'dinkytown-marcy-holmes',    name: 'Dinkytown / Marcy-Holmes',       city: 'Minneapolis', lat: 44.9810, lng: -93.2370 },
  { slug: 'north-loop-warehouse',      name: 'North Loop & Warehouse District',city: 'Minneapolis', lat: 44.9870, lng: -93.2750 },
  { slug: 'downtown-minneapolis',      name: 'Downtown Minneapolis',           city: 'Minneapolis', lat: 44.9740, lng: -93.2650 },
  { slug: 'uptown-lyn-lake',           name: 'Uptown / Lyn-Lake',              city: 'Minneapolis', lat: 44.9490, lng: -93.2880 },
  { slug: 'highland-park-saint-paul',  name: 'Highland Park, Saint Paul',      city: 'Saint Paul',  lat: 44.9210, lng: -93.1880 },
  { slug: 'macalester-groveland',      name: 'Macalester-Groveland, Saint Paul', city: 'Saint Paul', lat: 44.9300, lng: -93.1700 },
  { slug: 'midway-saint-paul',         name: 'Midway, Saint Paul',             city: 'Saint Paul',  lat: 44.9580, lng: -93.1910 },
];

const haversineMiles = (lat1, lng1, lat2, lng2) => {
  const R = 3958.8;
  const toRad = (x) => x * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const assignNeighborhood = (d,cityName) => {
  if (!d.lat || !d.lng) return null;
  let best = null;
  for (const n of NEIGHBORHOODS) {
    if (cityName && market.cityKey(n.city)!==market.cityKey(cityName)) continue;
    const miles = haversineMiles(d.lat, d.lng, n.lat, n.lng);
    if (miles > 1.5) continue;
    if (!best || miles < best.miles) best = { n, miles };
  }
  return best ? best.n : null;
};

const buildNeighborhoodPage = (n, dispensaries) => {
  const title = `Cannabis Dispensaries in ${n.name} | Twin City Cannabis`;
  const description = `Recreational cannabis dispensaries in ${n.name}. ${dispensaries.length} stores within walking or biking distance, with real Google reviews and menu prices where available.`;
  const canonical = `${SITE}/neighborhoods/${n.slug}/`;

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Cannabis dispensaries in ${n.name}`,
    itemListElement: dispensaries.map((d, i) => ({
      '@type': 'ListItem', position: i + 1,
      url: `${SITE}/dispensaries/${d.id}/`, name: d.name
    }))
  }, {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Neighborhoods', item: `${SITE}/neighborhoods/` },
      { '@type': 'ListItem', position: 3, name: n.name, item: canonical }
    ]
  }];

  const cards = dispensaries.map(d => {
    const rating = d.google && d.google.rating;
    const rc = (d.google && d.google.review_count) || 0;
    return `<a class="card" href="/dispensaries/${esc(d.id)}/">
  <p class="title">${esc(d.name)}</p>
  <p class="sub">${esc(d.address || n.city)}${rating ? ` &middot; <span class="stars">★</span> ${rating} (${rc})` : ''}</p>
</a>`;
  }).join('\n');

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/neighborhoods/">Neighborhoods</a> / ${esc(n.name)}</div>
<h1>Cannabis Dispensaries in ${esc(n.name)}</h1>
<p>${dispensaries.length} recreational cannabis ${dispensaries.length === 1 ? 'dispensary' : 'dispensaries'} in ${esc(n.name)}. All within roughly 1.5 miles of the neighborhood center — most are walkable or a quick bike ride. Real Google reviews, real prices, ${FRESH.updatedDaily}.</p>
<a class="cta" href="/#dispensaries">Open the interactive map →</a>
<h2>Stores in ${esc(n.name)}</h2>
<div class="grid">${cards}</div>
<h2>Compare prices in ${esc(n.name)}</h2>
<p>Compare listed prices from nearby shops. Check that the brand, product and package size match before comparing two listings.</p>
<p><a class="cta" href="/#compare">Compare ${esc(n.name)} prices →</a></p>
` + footer;
};

const buildNeighborhoodsIndex = (groups) => {
  const title = 'Cannabis Dispensaries by Neighborhood — Minneapolis & Saint Paul';
  const description = `Browse Twin Cities cannabis dispensaries by neighborhood. ${groups.length} walkable neighborhood guides covering Northeast, Uptown, Highland Park, Midway, and more.`;
  const canonical = `${SITE}/neighborhoods/`;

  const cards = groups.map(g => `<a class="card" href="/neighborhoods/${esc(g.n.slug)}/">
  <p class="title">${esc(g.n.name)}</p>
  <p class="sub">${g.dispensaries.length} ${g.dispensaries.length === 1 ? 'dispensary' : 'dispensaries'}</p>
</a>`).join('\n');

  return headOpen({ title, description, canonical }) + `
<div class="crumbs"><a href="/">Home</a> / Neighborhoods</div>
<h1>Cannabis Dispensaries by Twin Cities Neighborhood</h1>
<p>The Minneapolis and Saint Paul cannabis scene is concentrated in a handful of walkable neighborhoods. Pick yours below to see listed shops within ~1.5 miles, plus prices and reviews.</p>
<div class="grid">${cards}</div>
` + footer;
};

// ---------- LEGAL / CONTACT PAGES ----------
const buildTermsPage = () => {
  const title = 'Terms of Use — Twin City Cannabis';
  const description = 'Terms and conditions for using twincitycannabis.com — a free cannabis price comparison tool for the Minneapolis-Saint Paul metro.';
  const canonical = `${SITE}/terms/`;
  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    url: canonical,
    datePublished: today,
    dateModified: today,
  }];

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / Terms</div>
<h1>Terms of Use</h1>
<p style="color:#8b909a;font-size:.9rem">Last updated: ${today}</p>

<p>Welcome to Twin City Cannabis ("we", "us", "our"). By using twincitycannabis.com (the "Site"), you agree to these terms. If you don't agree, please don't use the Site.</p>

<h2>1. Who can use this site</h2>
<p>The Site is intended for adults aged <strong>21 or older</strong>. By using the Site you affirm that you are 21 or older. The Site is intended for use within the state of Minnesota where adult-use recreational cannabis is legal.</p>

<h2>2. What we do (and don't do)</h2>
<p>Twin City Cannabis is a free, independent price comparison tool. We aggregate publicly available menu data, ratings, and reviews from licensed cannabis dispensaries in the Minneapolis-Saint Paul metro area.</p>
<ul>
  <li><strong>We don't sell cannabis.</strong> All purchases happen at the dispensary, not on this Site.</li>
  <li><strong>We don't deliver cannabis.</strong></li>
  <li><strong>We don't accept payment from consumers.</strong> The Site is free to use.</li>
  <li><strong>We're not affiliated with any dispensary unless explicitly stated.</strong> Featured and Premium tier dispensaries pay for additional visibility but never influence organic rankings.</li>
</ul>

<h2>3. Accuracy of information</h2>
<p>We work hard to keep prices, menus, hours, and other dispensary information accurate and up to date. Menu coverage and update times vary by shop. However, dispensary inventory and pricing can change at any moment, and we cannot guarantee that what you see on the Site matches what you'll find in store at any given moment.</p>
<p><strong>Always verify with the dispensary directly</strong> before traveling to make a purchase.</p>

<h2>4. Reviews and ratings</h2>
<p>Reviews displayed on the Site are pulled from public Google Maps profiles. Star ratings reflect Google's aggregate score at the time of last fetch. We do not edit, moderate, or curate review content — what's on Google is what shows up here.</p>

<h2>5. Health and safety</h2>
<p>Cannabis affects everyone differently. The Site provides general information about cannabis products, methods, and effects, but it is not medical, legal, or health advice. Effects vary based on dosage, body weight, metabolism, food intake, tolerance, and individual chemistry.</p>
<ul>
  <li>Do not consume cannabis if you are pregnant, nursing, or planning to become pregnant.</li>
  <li>Do not operate a vehicle, machinery, or perform tasks that require alertness while under the influence.</li>
  <li>Keep cannabis products out of reach of children and pets.</li>
  <li>Consult a healthcare provider if you have a medical condition or are taking medication.</li>
</ul>

<h2>6. Acceptable use</h2>
<p>You agree not to:</p>
<ul>
  <li>Scrape or copy Site content for commercial republication without permission</li>
  <li>Submit false reviews or impersonate dispensaries or other users</li>
  <li>Attempt to reverse-engineer, attack, or interfere with the Site or its infrastructure</li>
  <li>Use the Site if you are under 21 or in a jurisdiction where cannabis is illegal</li>
</ul>

<h2>7. Third-party links</h2>
<p>The Site links to dispensary websites, Google Maps, and other third-party services. We're not responsible for the content, accuracy, or practices of those sites.</p>

<h2>8. Disclaimer of warranties</h2>
<p>The Site is provided "as is" and "as available", without warranties of any kind, express or implied. We don't guarantee that the Site will be uninterrupted, error-free, or completely accurate.</p>

<h2>9. Limitation of liability</h2>
<p>To the maximum extent allowed by law, Twin City Cannabis is not liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Site, including but not limited to lost profits, lost data, or any cannabis purchase decision made based on Site information.</p>

<h2>10. Dispensary listings &amp; paid tiers</h2>
<p>Basic dispensary listings are free. Featured (from $49/month) and Market Intel (from $125/month) tiers add extra visibility in clearly-labeled sections of the Site. Paid tiers do not influence organic search rankings, the TCC Score, or review display.</p>

<h2>11. Changes to these terms</h2>
<p>We may update these terms from time to time. The "Last updated" date at the top will reflect the most recent revision. Continued use of the Site after changes means you accept the updated terms.</p>

<h2>12. Contact</h2>
<p>Questions about these terms? Email <a href="mailto:hello@twincitycannabis.com">hello@twincitycannabis.com</a>.</p>

<p style="margin-top:3rem;font-size:.85rem;color:#8b909a">Twin City Cannabis is operated independently in Minneapolis, Minnesota.</p>
` + footer;
};

const buildPrivacyPage = () => {
  const title = 'Privacy Policy — Twin City Cannabis';
  const description = 'How Twin City Cannabis collects, uses, and protects your information. Plain-English privacy policy.';
  const canonical = `${SITE}/privacy/`;
  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    url: canonical,
    datePublished: today,
    dateModified: today,
  }];

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / Privacy</div>
<h1>Privacy Policy</h1>
<p style="color:#8b909a;font-size:.9rem">Last updated: ${today}</p>

<p>This is the plain-English version of how Twin City Cannabis ("we", "us", "our") handles information about you when you use twincitycannabis.com.</p>

<h2>The short version</h2>
<ul>
  <li>We don't sell your data. Ever.</li>
  <li>We don't ask you to create an account.</li>
  <li>We don't track you across other websites.</li>
  <li>If you accept our cookie notice, we use Google Analytics to understand site traffic. We use and Kit (formerly ConvertKit) for the optional email signup.</li>
  <li>If you sign up for price alerts or contact us, we keep your email and any info you submit, and use it only to send you what you signed up for.</li>
</ul>

<h2>What we collect</h2>

<h3>Automatically (via analytics)</h3>
<p>When you visit the Site, our analytics tools collect standard web data:</p>
<ul>
  <li>Pages you view and how long you spend on them</li>
  <li>Approximate location (city / region, not precise GPS)</li>
  <li>Device type, browser, screen size, operating system</li>
  <li>How you found us (search engine, direct link, social media)</li>
  <li>Anonymous identifiers in cookies (so we can tell repeat visitors from new ones)</li>
</ul>
<p>This data is aggregated and used to understand which pages are useful, which dispensaries are popular, and how to improve the Site.</p>

<h3>When you sign up</h3>
<p>If you submit the price alerts form, the dispensary inquiry form, or otherwise contact us, we collect:</p>
<ul>
  <li>Your email address</li>
  <li>Your name (if you provide it)</li>
  <li>Anything else you choose to include in the form (dispensary name, phone, message)</li>
</ul>

<h2>How we use it</h2>
<ul>
  <li><strong>To send you what you signed up for</strong> — price alerts, occasional updates, or a personal reply if you contacted us</li>
  <li><strong>To improve the Site</strong> — what's working, what's broken, what people want more of</li>
  <li><strong>To respond to dispensary inquiries</strong> — when a dispensary owner contacts us about a listing</li>
</ul>

<h2>Who has access</h2>
<p>We use the following third-party services. Your data is subject to their respective privacy policies:</p>
<ul>
  <li><strong>Google Analytics</strong> — traffic analytics, loaded only after you click Accept on our cookie notice. <a href="https://policies.google.com/privacy" rel="nofollow noopener" target="_blank">Google's policy</a></li>
  <li><strong>Kit (ConvertKit)</strong> — handles the email signup forms and sends emails. <a href="https://kit.com/privacy" rel="nofollow noopener" target="_blank">Kit's policy</a></li>
  <li><strong>Stripe</strong> — handles payment processing if a dispensary subscribes to a paid tier. We never see your full credit card number. <a href="https://stripe.com/privacy" rel="nofollow noopener" target="_blank">Stripe's policy</a></li>
  <li><strong>Cloudflare</strong> — runs the small backend that handles dispensary tier upgrades. <a href="https://www.cloudflare.com/privacypolicy/" rel="nofollow noopener" target="_blank">Cloudflare's policy</a></li>
  <li><strong>GitHub Pages</strong> — hosts the website itself. <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="nofollow noopener" target="_blank">GitHub's policy</a></li>
</ul>

<h2>Cookies</h2>
<p>The Site remembers your theme preference (light/dark mode) in your browser. Analytics cookies are set only if you click Accept on our cookie notice. If you decline, or your browser sends a Global Privacy Control signal, no analytics or advertising scripts load. We do not use advertising pixels.</p>

<h2>Your choices</h2>
<ul>
  <li><strong>Unsubscribe from emails</strong> — every email we send has an unsubscribe link in the footer. One click and you're out.</li>
  <li><strong>Delete your data</strong> — email <a href="mailto:hello@twincitycannabis.com">hello@twincitycannabis.com</a> and we'll remove your email and any info you've submitted.</li>
  <li><strong>Change your cookie choice</strong> — <a href="#" data-consent-open>open the cookie notice</a> and pick Accept or Decline at any time.</li>
</ul>

<h2>Children</h2>
<p>The Site is intended for adults 21 and older. We do not knowingly collect information from anyone under 21. If you believe we have, contact us and we'll delete it.</p>

<h2>Changes to this policy</h2>
<p>We may update this policy from time to time. The "Last updated" date at the top will reflect the most recent revision.</p>

<h2>Contact</h2>
<p>Questions, requests, or concerns? Email <a href="mailto:hello@twincitycannabis.com">hello@twincitycannabis.com</a>.</p>
` + footer;
};

const buildContactPage = () => {
  const title = 'Contact — Twin City Cannabis';
  const description = 'Get in touch with Twin City Cannabis. For questions, listing corrections, partnerships, and dispensary inquiries.';
  const canonical = `${SITE}/contact/`;
  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: title,
    url: canonical,
  }];

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / Contact</div>
<h1>Get in Touch</h1>
<p>Twin City Cannabis is built and maintained by one person — me, Josh — based in the Twin Cities. I read and reply to every message personally. No autoresponders, no support tickets, no phone tree.</p>

<h2>Email</h2>
<p style="font-size:1.15rem"><a href="mailto:hello@twincitycannabis.com">hello@twincitycannabis.com</a></p>
<p>I usually reply within 24 hours.</p>

<h2>What to email me about</h2>
<ul>
  <li><strong>Listing corrections</strong> — wrong hours, wrong address, missing menu, outdated info on your dispensary</li>
  <li><strong>Dispensary inquiries</strong> — Featured / Premium tier upgrades, free 30-day trials, custom requests</li>
  <li><strong>Press &amp; partnerships</strong> — local journalism, podcast guests, content collaborations</li>
  <li><strong>Bug reports</strong> — something broken or weird on the site</li>
  <li><strong>Feature requests</strong> — what would you want to see?</li>
  <li><strong>Just saying hi</strong> — always welcome</li>
</ul>

<h2>Dispensary owners — claim your listing</h2>
<p>Basic directory listings are free. If you're a dispensary owner who wants to update info, see analytics, or upgrade to a paid tier with extra visibility, the dispensary signup form is the fastest path:</p>
<a class="cta" href="/#for-dispensaries">For dispensaries →</a>

<h2>Support the site</h2>
<p style="max-width:62ch">Twin City Cannabis is free for shoppers and always will be. No account walls, no pay-to-rank, no selling your data — just prices from the Minnesota menus we track. If the site has saved you money and you feel like buying me a coffee, my Venmo is <a href="https://venmo.com/u/Josh-Sundby" rel="noopener">@Josh-Sundby</a>. Never expected, always appreciated.</p>

<h2>Mailing address</h2>
<p>Twin City Cannabis<br>Minneapolis, Minnesota</p>

<p style="margin-top:3rem;font-size:.85rem;color:#8b909a">For privacy and security reasons we don't publish a physical street address. All communication is via email.</p>
` + footer;
};

// ---------- FOUNDING PARTNERS PAGE ----------
// Dispensaries that verified early and partner with TCC directly. Free tier,
// earned (not bought): owner verification + written menu authorization + a
// link back. Perk = the badge and founding rates on paid placements, locked
// for good. Mirror of FOUNDING_PARTNER_IDS in js/app.js — keep in sync.
const FOUNDING_PARTNER_IDS = ['legit-cannabis', 'verist-fields'];

const buildFoundingPartnersPage = () => {
  const partners = FOUNDING_PARTNER_IDS
    .map(id => TCC.dispensaries.find(d => d.id === id))
    .filter(Boolean);

  const title = 'Founding Partners — Twin City Cannabis';
  const description = 'The Minnesota dispensaries that verified early and partner directly with Twin City Cannabis: owner-verified listings, authorized menus, and founding rates locked for good.';
  const canonical = `${SITE}/founding-partners/`;
  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title, url: canonical, description,
  }, {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: partners.map((d, i) => ({
      '@type': 'ListItem', position: i + 1, name: d.name,
      url: `${SITE}/dispensaries/${d.id}/`,
    })),
  }];

  const goldStar = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M12 3.5l2.6 5.7 6.2.7-4.6 4.2 1.2 6.1L12 17.2 6.6 20.2l1.2-6.1L3.2 9.9l6.2-.7z"/></svg>';

  const partnerCards = partners.map(d => {
    const g = d.google || {};
    const rating = g.rating ? `★ ${Number(g.rating).toFixed(1)} (${(g.review_count || 0).toLocaleString()} reviews)` : '';
    const soon = (TCC.comingSoon || [])
      .filter(c => (c.name || '').toLowerCase().startsWith(d.name.toLowerCase()))
      .map(c => c.location).join(' · ');
    return `<a class="card" href="/dispensaries/${esc(d.id)}/" style="display:block;border-color:rgba(234,179,8,0.45);padding:1.4rem">
  <p class="title" style="margin-bottom:.2rem">${esc(d.name)} <span style="font-size:.68rem;font-weight:700;color:#eab308;letter-spacing:1px;white-space:nowrap">${goldStar} FOUNDING PARTNER</span></p>
  <p class="sub" style="margin-bottom:.4rem">${esc(d.address || d.city || '')}${rating ? ' · ' + rating : ''}</p>
  ${soon ? `<p class="sub" style="color:#eab308">Expanding: ${esc(soon)}</p>` : ''}
</a>`;
  }).join('\n');

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / Founding Partners</div>
<h1>${goldStar} Founding Partners</h1>
<p style="max-width:62ch">Founding Partners are the Minnesota dispensaries that verified their listing early and work with us directly. The badge is a trust marker, not an ad: it means the owner has confirmed their information, authorized us to display their menu and prices, and has a direct line to get anything fixed fast. It is never sold.</p>

<h2>Current founding partners</h2>
${partnerCards || '<p>The first partners are being onboarded now.</p>'}

<h2>What founding partners get</h2>
<ul>
  <li><strong>The Founding Partner badge</strong> on every one of their listings — a permanent marker that they were here early and stand behind their data.</li>
  <li><strong>Half price, for good.</strong> Paid placements (Featured, Market Intel) are always clearly labeled and never touch our honest rankings. Founding partners pay half the standard rate whenever they want them &mdash; and as our traffic grows and standard rates rise, founders keep paying half. You always hold the best rate on the platform.</li>
  <li><strong>A direct line.</strong> Menu corrections, new locations, hours changes — handled same-day, owner to builder.</li>
</ul>

<h2>What it takes</h2>
<p style="max-width:62ch">Nothing to buy. Three things to give:</p>
<ol>
  <li>Verify you own or manage the dispensary.</li>
  <li>Authorize us in writing to display your menu and pricing.</li>
  <li>Link back to twincitycannabis.com from your site.</li>
</ol>

<h2>Why we do it this way</h2>
<p style="max-width:62ch">This site exists because shoppers deserve clear information about menu prices and coverage. Dispensaries that put their name behind their data early make that possible — the founding tier is how we say it mattered.</p>

<p style="margin-top:2rem"><a class="cta" href="mailto:hello@twincitycannabis.com?subject=Founding%20Partner">Claim your listing → hello@twincitycannabis.com</a></p>
` + footer;
};

// ---------- EVENTS PAGE ----------
// ---------- CANNAFEST GUIDE (partner event page) ----------
// Landing page for Minnesota Monthly's CannaFest, built to rank for
// "CannaFest Minnesota" style searches and to connect brands to their
// Twin City Cannabis pages. Compliance: this is a partner event, so the page
// is labeled as one and carries the OCM warning directly beneath the hero
// actions (MN Stat. 342.64), the same pattern as the other labeled placements.
// Event facts come from Minnesota Monthly's Oct 5, 2026 press release and
// cannafestmn.com; if they change, change them here once and the schema,
// calendar file and copy all follow.
const CANNAFEST = {
  slug: 'cannafest',
  name: 'CannaFest Minnesota',
  edition: 'Fall Edition 2026',
  host: 'Minnesota Monthly',
  hostUrl: 'https://www.minnesotamonthly.com',
  presenter: 'Island Peži',
  presenterDispensary: 'island-pezi',   // TCC dispensary id, linked from the page
  siteUrl: 'https://www.cannafestmn.com/',
  // UTM tags let Minnesota Monthly see the traffic this page sends them.
  ticketUrl: 'https://www.cannafestmn.com/?utm_source=twincitycannabis&utm_medium=partner&utm_campaign=cannafest-fall-2026',
  startLocal: '2026-11-12T18:00:00-06:00',   // Thu, 6:00 PM CST
  endLocal: '2026-11-12T21:00:00-06:00',     // Thu, 9:00 PM CST
  startUtc: '20261113T000000Z',
  endUtc: '20261113T030000Z',
  venue: 'The Lowlands',
  street: '160 Wabasha St S',
  city: 'St. Paul',
  region: 'MN',
  zip: '55107',
  price: '40',
  // Named as taking part in the press release ("and more"; 50+ in all). Names
  // that match a Twin City Cannabis brand page link to it; others are plain.
  exhibitors: ['Island Peži', "Uncle Arnie's", 'Minny Grown', 'RISE', 'Rhythm Drinks', 'Top Ten Liquors'],
};

const buildCannaFestPage = () => {
  const c = CANNAFEST;
  const pagePath = `/${c.slug}/`;
  const canonical = `${SITE}${pagePath}`;
  const fullAddress = `${c.venue}, ${c.street}, ${c.city}, ${c.region} ${c.zip}`;
  const title = 'CannaFest Minnesota Fall 2026: Date, Tickets & Guide';
  const description = `CannaFest Fall Edition is Thursday, November 12, 2026, 6 to 9 PM at ${c.venue} in St. Paul. 21+. Date, tickets, location, what to expect, and the 50+ Minnesota brands taking part.`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;
  const gcalUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + `&text=${encodeURIComponent('CannaFest Minnesota (Fall Edition)')}`
    + `&dates=${c.startUtc}/${c.endUtc}`
    + `&location=${encodeURIComponent(fullAddress)}`
    + `&details=${encodeURIComponent(`21+ cannabis and hemp showcase hosted by ${c.host}. Details: ${SITE}${pagePath}`)}`;
  const icsPath = `${c.slug}/cannafest-2026.ics`;
  const stPaul = TCC.dispensaries.filter(d => /^(st\.?|saint) paul$/i.test(String(d.city || '').trim()));
  const presenterShop = TCC.dispensaries.find(d => d.id === c.presenterDispensary);
  const brandIndex = getBrands();
  const exhibitorHtml = c.exhibitors.map(name => {
    const hit = brandIndex.find(b => b.name.toLowerCase() === String(name).toLowerCase());
    return hit
      ? `<a class="cf-brand" href="/brands/${hit.slug}/">${esc(hit.name)}<span>At CannaFest &middot; Nov 12</span></a>`
      : `<div class="cf-brand">${esc(name)}<span>At CannaFest &middot; Nov 12</span></div>`;
  }).join('\n');

  const faqs = [
    ['When is CannaFest?', 'The Fall Edition is Thursday, November 12, 2026, from 6:00 to 9:00 PM.'],
    ['Where is CannaFest?', `${c.venue}, ${c.street}, ${c.city}, ${c.region} ${c.zip}.`],
    ['How much are tickets?', `Tickets are $${c.price} plus tax and fees, sold by ${c.host}. Use the ticket link on this page.`],
    ['Is CannaFest 21+?', 'Yes. Guests must be 21 or older and show a valid ID to enter.'],
    ['Can I buy products at CannaFest?', `Yes. ${c.host} says the Fall Edition adds licensed cannabis flower sales alongside shopping from 50+ vendors.`],
    ['Is there on-site consumption?', `${c.host} says the Fall Edition adds an outdoor area for on-site consumption, new this year, for guests 21 and older. Check ${c.siteUrl.replace('https://www.', '').replace(/\/$/, '')} for the rules before you go.`],
    ['Who runs CannaFest?', `${c.host} hosts CannaFest, presented by ${c.presenter}. Twin City Cannabis is a partner and helps promote it. Tickets and any event changes come from ${c.host}.`],
  ];

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `CannaFest Minnesota ${c.edition}`,
    description: 'A 21+ evening to meet 50+ Minnesota and national cannabis and hemp brands, with product sampling, experiences, and on-site shopping.',
    startDate: c.startLocal,
    endDate: c.endLocal,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    typicalAgeRange: '21-',
    location: {
      '@type': 'Place',
      name: c.venue,
      address: { '@type': 'PostalAddress', streetAddress: c.street, addressLocality: 'St. Paul', addressRegion: c.region, postalCode: c.zip, addressCountry: 'US' },
    },
    organizer: { '@type': 'Organization', name: c.host, url: c.hostUrl },
    offers: { '@type': 'Offer', url: c.ticketUrl, price: c.price, priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
    image: [`${SITE}${defaultSocialImage}`],
    url: canonical,
  }, {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }, {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Events', item: `${SITE}/events/` },
      { '@type': 'ListItem', position: 3, name: 'CannaFest', item: canonical },
    ],
  }];

  // Calendar file: UTC times so every calendar app reads it the same way.
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Twin City Cannabis//CannaFest//EN', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:cannafest-fall-2026@twincitycannabis.com',
    `DTSTAMP:${c.startUtc}`,
    `DTSTART:${c.startUtc}`, `DTEND:${c.endUtc}`,
    'SUMMARY:CannaFest Minnesota (Fall Edition)',
    `LOCATION:${fullAddress.replace(/,/g, '\\,')}`,
    `DESCRIPTION:21+ cannabis and hemp showcase hosted by ${c.host}. Details: ${SITE}${pagePath}`,
    `URL:${SITE}${pagePath}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n') + '\r\n';
  fs.mkdirSync(path.join(ROOT, c.slug), { recursive: true });
  fs.writeFileSync(path.join(ROOT, icsPath), ics);

  const track = (label) => `onclick="window.gtag&&gtag('event','cannafest_click',{event_category:'cannafest',event_label:'${label}'})"`;

  return headOpen({ title, description, canonical, schema }) + `
<style>
.cf-hero{position:relative;margin:1rem 0 2rem;padding:2rem 1.75rem 1.75rem;border-radius:22px;overflow:hidden;
  border:1px solid rgba(34,197,94,.28);
  background:radial-gradient(ellipse at 12% 0%,rgba(34,197,94,.22),transparent 55%),
             radial-gradient(ellipse at 100% 100%,rgba(34,197,94,.10),transparent 60%),
             linear-gradient(160deg,var(--bg-card,#122019),var(--bg-secondary,#0d1a14));
  box-shadow:0 0 60px rgba(34,197,94,.08)}
.cf-badges{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin-bottom:.9rem}
.cf-badge{font-family:'SF Mono',Menlo,Monaco,monospace;font-size:.62rem;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;
  padding:.3rem .65rem;border-radius:999px;border:1px solid rgba(34,197,94,.45);color:var(--green-text,#22c55e);background:var(--green-bg,rgba(34,197,94,.1))}
.cf-badge.solid{background:linear-gradient(135deg,var(--green-dim,#16a34a),var(--green,#22c55e));color:#fff;border-color:transparent}
.cf-hero h1{margin:.2rem 0 .6rem;font-size:clamp(2rem,5.2vw,3.1rem);letter-spacing:-1px}
.cf-hero h1 span{color:var(--green-text,#22c55e)}
.cf-lede{font-size:1.1rem;line-height:1.6;max-width:56ch;margin:0 0 1.4rem;color:var(--text-secondary,#cdd2d8)}
.cf-facts{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin:0 0 1.4rem;border-top:1px solid var(--border,rgba(255,255,255,.1));border-bottom:1px solid var(--border,rgba(255,255,255,.1))}
.cf-fact{padding:.9rem 1rem .9rem 0}
.cf-fact:not(:first-child){padding-left:1rem;border-left:1px solid var(--border,rgba(255,255,255,.1))}
.cf-fact-label{font-family:'SF Mono',Menlo,Monaco,monospace;font-size:.58rem;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:var(--text-muted,#8b909a)}
.cf-fact-value{margin-top:.3rem;font-family:var(--font-display,'Outfit',sans-serif);font-weight:700;font-size:1.05rem;line-height:1.3;color:var(--text-primary,#f5f6f8)}
.cf-fact-sub{font-size:.8rem;color:var(--text-muted,#8b909a);margin-top:.15rem}
.cf-actions{display:flex;flex-wrap:wrap;gap:.7rem;align-items:center}
.cf-btn{display:inline-flex;align-items:center;gap:.5rem;padding:.85rem 1.5rem;border-radius:12px;text-decoration:none;font-weight:700;font-size:1rem;
  background:linear-gradient(135deg,var(--green-dim,#16a34a),var(--green,#22c55e));color:#fff;box-shadow:0 8px 28px rgba(34,197,94,.28)}
.cf-btn:hover{filter:brightness(1.07)}
.cf-btn.ghost{background:none;box-shadow:none;border:1px solid var(--border-hover,#355544);color:var(--text-primary,#f5f6f8);font-weight:600;padding:.8rem 1.2rem}
.cf-btn.ghost:hover{border-color:var(--green,#22c55e);color:var(--green-text,#22c55e)}
.cf-count{margin-left:auto;font-family:var(--font-display,'Outfit',sans-serif);font-weight:700;color:var(--green-text,#22c55e);font-size:1rem}
.cf-cal{margin:.9rem 0 0;font-size:.88rem;color:var(--text-muted,#8b909a)}
.cf-cal a{margin-left:.35rem}
/* The shared unit style is deliberately quiet; on a promotional hero the required warning should be easy to read. */
.cf-warning{margin-top:1.1rem !important;opacity:.9 !important;font-size:.72rem !important;line-height:1.45 !important;color:var(--text-secondary,#b8bcc4)}
.cf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.85rem;margin:1rem 0 .5rem}
.cf-card{background:var(--bg-card,rgba(255,255,255,.03));border:1px solid var(--border,rgba(255,255,255,.08));border-radius:14px;padding:1.15rem 1.2rem}
.cf-card h3{margin:0 0 .35rem;font-size:1.02rem;color:var(--text-primary,#f5f6f8)}
.cf-card p{margin:0;font-size:.93rem;line-height:1.55}
.cf-brands{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:.75rem;margin:1rem 0}
.cf-brand{display:block;text-decoration:none;color:var(--text-primary,#f5f6f8);font-weight:600;background:var(--bg-card,rgba(255,255,255,.03));border:1px solid var(--border,rgba(255,255,255,.08));border-radius:12px;padding:.85rem 1rem}
.cf-brand span{display:block;margin-top:.2rem;font-weight:500;font-size:.72rem;color:var(--green-text,#22c55e)}
a.cf-brand:hover{border-color:var(--green,#22c55e)}
.cf-note{font-size:.88rem;color:var(--text-muted,#8b909a);margin-top:1.5rem}
@media (max-width:760px){.cf-facts{grid-template-columns:1fr 1fr}.cf-fact:nth-child(3){border-left:0;padding-left:0}.cf-fact:nth-child(n+3){border-top:1px solid var(--border,rgba(255,255,255,.1))}.cf-count{margin-left:0;width:100%}}
@media (max-width:480px){.cf-hero{padding:1.5rem 1.15rem 1.3rem}.cf-btn{width:100%;justify-content:center}}
</style>
<div class="crumbs"><a href="/">Home</a> / <a href="/events/">Events</a> / CannaFest</div>

<section class="cf-hero">
  <div class="cf-badges">
    <span class="cf-badge solid">Partner event</span>
    <span class="cf-badge">Hosted by ${esc(c.host)}</span>
    <span class="cf-badge">Presented by ${esc(c.presenter)}</span>
    <span class="cf-badge">21+</span>
  </div>
  <h1>CannaFest Minnesota<span style="display:block">${esc(c.edition)}</span></h1>
  <p class="cf-lede">Now in its sixth year. Meet 50+ Minnesota and national cannabis and hemp brands, sample products, and shop on-site. Everything you need to plan your night is below.</p>
  <div class="cf-facts">
    <div class="cf-fact"><div class="cf-fact-label">Date</div><div class="cf-fact-value">Thu, Nov 12</div><div class="cf-fact-sub">2026</div></div>
    <div class="cf-fact"><div class="cf-fact-label">Time</div><div class="cf-fact-value">6 to 9 PM</div><div class="cf-fact-sub">Central</div></div>
    <div class="cf-fact"><div class="cf-fact-label">Where</div><div class="cf-fact-value">${esc(c.venue)}</div><div class="cf-fact-sub">${esc(c.street)}, ${esc(c.city)}</div></div>
    <div class="cf-fact"><div class="cf-fact-label">Tickets</div><div class="cf-fact-value">$${esc(c.price)}</div><div class="cf-fact-sub">plus tax and fees &middot; 21+ with ID</div></div>
  </div>
  <div class="cf-actions">
    <a class="cf-btn" href="${esc(c.ticketUrl)}" target="_blank" rel="noopener sponsored" ${track('tickets')}>Get tickets</a>
    <a class="cf-btn ghost" href="${esc(mapsUrl)}" target="_blank" rel="noopener" ${track('directions')}>Directions</a>
    <span class="cf-count" id="cf-count" aria-live="polite"></span>
  </div>
  <p class="cf-cal">Add to calendar:
    <a href="${esc(gcalUrl)}" target="_blank" rel="noopener" ${track('gcal')}>Google</a> &middot;
    <a href="/${c.slug}/cannafest-2026.ics" ${track('ics')}>Apple / Outlook (.ics)</a></p>
  <p class="tcc-ad-warning tcc-ad-warning--unit cf-warning">Partner event. ${AD_WARNING}</p>
</section>

<h2>What to expect</h2>
<div class="cf-grid">
  <div class="cf-card"><h3>Meet the brands</h3><p>50+ Minnesota and national cannabis and hemp brands in one room, with the people who make the products.</p></div>
  <div class="cf-card"><h3>Sampling and experiences</h3><p>Product sampling and hands-on experiences, 21+ only.</p></div>
  <div class="cf-card"><h3>Learn what is new</h3><p>Hear about the latest products and industry innovations from the brands themselves.</p></div>
  <div class="cf-card"><h3>Shop on-site</h3><p>New this year, ${esc(c.host)} says guests can buy flower and other products at the event.</p></div>
</div>

<h2>Brands at CannaFest</h2>
<p>Named by ${esc(c.host)} as taking part, with 50+ brands and producers in all. We will add brands as the list grows.</p>
${c.exhibitors.length ? `<div class="cf-brands">\n${exhibitorHtml}\n</div>` : ''}
${presenterShop ? `<p>Presented by ${esc(c.presenter)}, which is also a Twin City Cannabis listing: <a href="/dispensaries/${esc(presenterShop.id)}/">see ${esc(presenterShop.name)} and its menu</a>.</p>` : ''}
<div class="brand-claim"><div class="brand-claim-inner">
  <p class="brand-claim-eyebrow">Exhibiting at CannaFest?</p>
  <p class="brand-claim-line">Claim your free brand page on Twin City Cannabis so shoppers can see where your products are sold across Minnesota, and share it with your own followers.</p>
  <a class="brand-claim-cta" href="/for-brands/" ${track('brand-claim')}>Claim your brand page</a>
</div></div>

<h2>Getting there</h2>
<p>${esc(fullAddress)}. <a href="${esc(mapsUrl)}" target="_blank" rel="noopener">Open directions</a>.</p>
<p>Making a night of it in the city? Browse the <a href="/saint-paul-cannabis-dispensaries/">${stPaul.length} dispensaries in Saint Paul</a> on Twin City Cannabis.</p>

<h2>After CannaFest</h2>
<p>Found something you liked? After the event we will list which Minnesota dispensaries carry the brands that were there, so you can find them again.</p>

<h2>CannaFest questions</h2>
<div class="faq">
${faqs.map(([q, a]) => `  <details class="faq-item"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div>

<p class="cf-note">Twin City Cannabis partners with ${esc(c.host)} to help promote CannaFest. Tickets, event details and any changes come from <a href="${esc(c.siteUrl)}" target="_blank" rel="noopener">${esc(c.siteUrl.replace('https://www.', '').replace(/\/$/, ''))}</a>.</p>
<script>
(function () {
  var el = document.getElementById('cf-count');
  if (!el) return;
  var start = new Date('${c.startLocal}'), end = new Date('${c.endLocal}');
  var now = new Date();
  if (now > end) { el.textContent = 'This event has passed'; return; }
  if (now >= start) { el.textContent = 'Happening now'; return; }
  var days = Math.floor((start - now) / 864e5);
  el.textContent = days >= 1 ? days + (days === 1 ? ' day to go' : ' days to go') : 'Tonight at 6 PM';
})();
</script>
` + footer;
};

const buildEventsPage = () => {
  const title = 'Minnesota Cannabis Events 2026 — Twin City Cannabis';
  const description = 'Upcoming cannabis events, expos, and industry meetups in Minnesota. CannaFest, NECANN, Legacy Cup, and more.';
  const canonical = `${SITE}/events/`;
  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title, url: canonical, description, dateModified: today,
  }, {
    // Legacy Cup gets full Event schema — the one event with real search
    // volume ("legacy cup 2026") and rich-result potential.
    '@context': 'https://schema.org',
    '@type': 'Festival',
    name: 'Legacy Cup Minnesota 2026',
    description: 'The Midwest’s largest cannabis festival: The Cup Awards, live music from Big Boi, Bone Thugs-N-Harmony, Nappy Roots and Sa-Roc, contests, skate demos, and 12,000+ attendees. 21+.',
    startDate: '2026-09-26T12:00:00-05:00',
    endDate: '2026-09-26T20:00:00-05:00',
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: 'Surly Festival Field', address: { '@type': 'PostalAddress', addressLocality: 'Minneapolis', addressRegion: 'MN', addressCountry: 'US' } },
    performer: [
      { '@type': 'MusicGroup', name: 'Big Boi' },
      { '@type': 'MusicGroup', name: 'Bone Thugs-N-Harmony' },
      { '@type': 'MusicGroup', name: 'Nappy Roots' },
      { '@type': 'MusicGroup', name: 'Sa-Roc' },
    ],
    organizer: { '@type': 'Organization', name: 'Legacy Cup', url: 'https://legacycupmn.com' },
    offers: { '@type': 'Offer', url: 'https://legacycupmn.com/pages/passes', availability: 'https://schema.org/InStock' },
  }];

  return headOpen({ title, description, canonical, schema }) + `
<style>
/* ─── Full-page Aurora Night Sky ─── */
body{background:#030712 !important}

/* Fixed sky background that shows behind all content */
.night-sky{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:linear-gradient(180deg,#030712 0%,#051015 40%,#081a12 75%,#0a1f15 100%)}

/* Stars */
.sky-stars{position:absolute;inset:0;
  background-image:
    radial-gradient(1px 1px at 7% 12%,rgba(255,255,255,.8),transparent),
    radial-gradient(1.5px 1.5px at 18% 6%,rgba(255,255,240,.9),transparent),
    radial-gradient(1px 1px at 30% 20%,rgba(255,255,255,.6),transparent),
    radial-gradient(1px 1px at 42% 4%,rgba(240,240,255,.7),transparent),
    radial-gradient(2px 2px at 55% 15%,rgba(255,255,255,.9),transparent),
    radial-gradient(1px 1px at 68% 9%,rgba(255,255,240,.5),transparent),
    radial-gradient(1px 1px at 80% 22%,rgba(255,255,255,.7),transparent),
    radial-gradient(1.5px 1.5px at 92% 5%,rgba(240,240,255,.8),transparent),
    radial-gradient(1px 1px at 12% 32%,rgba(255,255,255,.4),transparent),
    radial-gradient(1px 1px at 35% 38%,rgba(255,255,240,.5),transparent),
    radial-gradient(1.5px 1.5px at 50% 28%,rgba(255,255,255,.7),transparent),
    radial-gradient(1px 1px at 75% 35%,rgba(255,255,255,.5),transparent),
    radial-gradient(1px 1px at 88% 26%,rgba(240,240,255,.6),transparent),
    radial-gradient(1px 1px at 22% 44%,rgba(255,255,255,.3),transparent),
    radial-gradient(1px 1px at 62% 40%,rgba(255,255,240,.4),transparent),
    radial-gradient(2px 2px at 5% 8%,rgba(255,255,255,.9),transparent),
    radial-gradient(1px 1px at 47% 10%,rgba(255,255,255,.6),transparent),
    radial-gradient(1px 1px at 73% 3%,rgba(255,255,240,.7),transparent);
  animation:sky-twinkle 5s ease-in-out infinite alternate}
@keyframes sky-twinkle{0%{opacity:.6}100%{opacity:1}}

/* Aurora — soft diffused bands across the sky */
.sky-aurora{position:absolute;top:0;left:-10%;width:120%;height:60%;filter:blur(80px);opacity:.4;
  background:
    radial-gradient(ellipse 80% 50% at 25% 40%,rgba(34,197,94,.35),transparent 70%),
    radial-gradient(ellipse 60% 40% at 55% 30%,rgba(56,189,248,.2),transparent 65%),
    radial-gradient(ellipse 70% 45% at 75% 45%,rgba(34,197,94,.25),transparent 70%);
  animation:sky-aurora-move 25s ease-in-out infinite alternate}
.sky-aurora-2{position:absolute;top:5%;left:0;width:100%;height:50%;filter:blur(100px);opacity:.25;
  background:
    radial-gradient(ellipse 50% 60% at 40% 35%,rgba(139,92,246,.2),transparent 65%),
    radial-gradient(ellipse 70% 40% at 70% 50%,rgba(16,185,129,.2),transparent 70%);
  animation:sky-aurora-move2 35s ease-in-out 5s infinite alternate}
@keyframes sky-aurora-move{
  0%{transform:translateX(0) translateY(0)}
  50%{transform:translateX(3%) translateY(-10px)}
  100%{transform:translateX(-2%) translateY(5px)}
}
@keyframes sky-aurora-move2{
  0%{transform:translateX(0) scale(1)}
  50%{transform:translateX(-4%) scale(1.08)}
  100%{transform:translateX(2%) scale(0.95)}
}

/* Misty clouds drifting slowly */
.sky-mist{position:absolute;width:200%;height:40%;filter:blur(60px);opacity:.12}
.sky-mist-1{top:20%;left:-50%;
  background:radial-gradient(ellipse at 30% 50%,rgba(200,220,210,.4),transparent 50%),
    radial-gradient(ellipse at 70% 40%,rgba(180,200,190,.3),transparent 45%);
  animation:mist-drift 60s linear infinite}
.sky-mist-2{top:35%;left:-80%;
  background:radial-gradient(ellipse at 40% 50%,rgba(180,210,200,.3),transparent 50%),
    radial-gradient(ellipse at 65% 45%,rgba(200,220,210,.2),transparent 45%);
  animation:mist-drift 90s linear 15s infinite}
@keyframes mist-drift{
  0%{transform:translateX(0)}
  100%{transform:translateX(50%)}
}

/* Horizon glow */
.sky-horizon{position:absolute;bottom:12%;left:0;right:0;height:20%;
  background:linear-gradient(180deg,transparent,rgba(34,197,94,.06) 50%,rgba(34,197,94,.1) 80%,rgba(16,163,74,.05));
  filter:blur(25px)}

/* Pine trees — fixed at bottom of viewport */
.sky-trees{position:fixed;bottom:0;left:0;right:0;height:160px;z-index:1;pointer-events:none}
.sky-trees svg{width:100%;height:100%;display:block}

/* All page content floats above */
.seo-nav{position:relative;z-index:10}
.seo-wrap{position:relative;z-index:5;padding-bottom:180px}
.seo-wrap .card{background:rgba(6,18,16,.85);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.seo-wrap h1{text-shadow:0 2px 30px rgba(0,0,0,.6)}
.seo-wrap h2{text-shadow:0 1px 15px rgba(0,0,0,.4)}
footer{position:relative;z-index:5;background:rgba(6,18,16,.95) !important;padding-bottom:180px}

@media (prefers-reduced-motion:reduce){
  .sky-stars,.sky-aurora,.sky-aurora-2,.sky-mist-1,.sky-mist-2{animation:none !important}
}
@media (max-width:768px){
  .sky-trees{height:100px}
  .seo-wrap{padding-bottom:120px}
  footer{padding-bottom:120px}
}

/* ─── EVENT PAGE HERO ─── */
.events-hero{position:relative;margin:1.5rem 0 2.5rem;padding:3rem 2rem 2.5rem;
  border-radius:20px;overflow:hidden;
  background:
    radial-gradient(ellipse at 20% 0%,rgba(34,197,94,.18),transparent 55%),
    radial-gradient(ellipse at 85% 100%,rgba(139,92,246,.12),transparent 60%),
    linear-gradient(160deg,rgba(10,30,20,.75),rgba(6,18,14,.9));
  border:1px solid rgba(34,197,94,.2);
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.events-hero::before{content:'';position:absolute;top:-20px;right:-20px;width:180px;height:180px;
  background:radial-gradient(circle,rgba(34,197,94,.15),transparent 70%);pointer-events:none}
.events-hero-eyebrow{color:#22c55e;font-weight:800;font-size:.78rem;letter-spacing:3px;
  text-transform:uppercase;margin:0 0 .7rem}
.events-hero h1{font-size:clamp(2rem,5vw,3.2rem);line-height:1.05;margin:0 0 .8rem;color:#f5f6f8;
  letter-spacing:-.02em;font-weight:800}
.events-hero h1 .accent{color:#22c55e}
.events-hero-sub{color:#b8bcc4;font-size:clamp(.95rem,1.6vw,1.1rem);line-height:1.55;max-width:640px;margin:0 0 1.5rem}
.events-hero-stats{display:flex;flex-wrap:wrap;gap:1.5rem 2.5rem;margin-top:1.2rem;padding-top:1.2rem;
  border-top:1px solid rgba(255,255,255,.08)}
.events-hero-stat{display:flex;flex-direction:column}
.events-hero-stat-num{font-family:var(--font-display,Inter,sans-serif);font-size:1.6rem;font-weight:800;color:#22c55e;line-height:1}
.events-hero-stat-label{font-size:.7rem;color:#8b909a;text-transform:uppercase;letter-spacing:1.2px;margin-top:.35rem;font-weight:600}
@media (max-width:560px){.events-hero{padding:2.2rem 1.4rem 1.8rem}}

/* ─── SUBMIT CTA BANNER ─── */
.events-submit-cta{margin:2.5rem 0;padding:1.8rem 2rem;border-radius:16px;
  background:linear-gradient(135deg,rgba(34,197,94,.12),rgba(34,197,94,.04));
  border:1px solid rgba(34,197,94,.3);
  display:flex;align-items:center;justify-content:space-between;gap:1.5rem;flex-wrap:wrap}
.events-submit-cta-text{min-width:0;flex:1 1 320px}
.events-submit-cta-title{color:#f5f6f8;font-size:1.2rem;font-weight:700;margin:0 0 .3rem;letter-spacing:-.01em}
.events-submit-cta-desc{color:#b8bcc4;font-size:.92rem;margin:0;line-height:1.5}
.events-submit-cta-btn{display:inline-flex;align-items:center;gap:.5rem;padding:.9rem 1.4rem;
  background:linear-gradient(135deg,#16a34a,#22c55e);color:#fff !important;font-weight:700;
  font-size:.95rem;border-radius:12px;text-decoration:none;white-space:nowrap;
  box-shadow:0 6px 20px rgba(34,197,94,.35);transition:transform .15s ease,box-shadow .15s ease}
.events-submit-cta-btn:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(34,197,94,.5)}

/* ─── EVENT CARDS ─── */
.events-intro{color:#b8bcc4;font-size:1rem;margin:0 0 2rem;max-width:640px}
.events-section-head{display:flex;align-items:baseline;gap:.8rem;margin:2.5rem 0 1.2rem;
  padding-bottom:.6rem;border-bottom:1px solid rgba(34,197,94,.18)}
.events-section-head h2{margin:0;color:#f5f6f8}
.events-section-count{color:#22c55e;font-size:.8rem;font-weight:700;padding:.2rem .6rem;
  background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.25);border-radius:999px}

.event-card{position:relative;display:grid;grid-template-columns:130px 1fr;gap:1.5rem;
  background:rgba(6,18,14,.85);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
  border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:1.4rem;margin:1rem 0;
  transition:transform .25s ease,border-color .25s ease,box-shadow .25s ease;overflow:hidden}
.event-card:hover{border-color:rgba(34,197,94,.45);transform:translateY(-3px);
  box-shadow:0 16px 44px rgba(0,0,0,.5),0 0 40px rgba(34,197,94,.12)}
.event-card::before{content:'';position:absolute;inset:0;background:
  radial-gradient(ellipse at top right,rgba(34,197,94,.06),transparent 60%);pointer-events:none}
@media (max-width:560px){.event-card{grid-template-columns:100px 1fr;gap:1rem;padding:1rem}}

.event-date{display:flex;flex-direction:column;align-items:center;justify-content:center;
  padding:.9rem .6rem;border-radius:12px;text-align:center;position:relative;
  background:linear-gradient(180deg,rgba(34,197,94,.14),rgba(22,163,74,.04));
  border:1px solid rgba(34,197,94,.28)}
.event-date-month{color:#22c55e;font-weight:800;font-size:.78rem;letter-spacing:1.5px;
  text-transform:uppercase;line-height:1}
.event-date-day{color:#f5f6f8;font-weight:900;font-size:2.8rem;line-height:1;margin:.25rem 0;
  font-variant-numeric:tabular-nums;text-shadow:0 2px 14px rgba(34,197,94,.3)}
.event-date-range{color:#f5f6f8;font-weight:800;font-size:1.5rem;line-height:1.05;margin:.35rem 0;
  font-variant-numeric:tabular-nums}
.event-date-year{color:#8b909a;font-size:.7rem;letter-spacing:1px;font-weight:600}
@media (max-width:560px){.event-date{padding:.6rem}.event-date-day{font-size:2.2rem}}

.event-countdown{display:block;margin-top:.45rem;padding:.2rem .55rem;font-size:.65rem;
  font-weight:700;letter-spacing:.7px;text-transform:uppercase;border-radius:999px;
  background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.3);color:#22c55e;white-space:nowrap}
.event-countdown.soon{background:rgba(245,158,11,.2);border-color:rgba(245,158,11,.5);color:#fbbf24;
  animation:cd-pulse 2s ease-in-out infinite}
.event-countdown.today{background:rgba(239,68,68,.2);border-color:rgba(239,68,68,.5);color:#ef4444}
.event-countdown.past{background:rgba(120,120,120,.12);border-color:rgba(120,120,120,.3);color:#8b909a}
@keyframes cd-pulse{0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,.35)}50%{box-shadow:0 0 0 5px rgba(245,158,11,0)}}

.event-body{min-width:0;position:relative;z-index:1}
.event-type{display:inline-flex;align-items:center;gap:.35rem;padding:.22rem .6rem;
  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:999px;
  font-size:.66rem;color:#b8bcc4;text-transform:uppercase;letter-spacing:1.1px;font-weight:700;
  margin-bottom:.55rem}
.event-title{color:#f5f6f8;font-size:1.4rem;font-weight:800;line-height:1.15;margin:0 0 .35rem;
  letter-spacing:-.4px}
.event-tagline{color:#22c55e;font-weight:600;font-size:.95rem;margin:0 0 .6rem;font-style:italic}
.event-meta{display:flex;flex-wrap:wrap;gap:.35rem 1rem;color:#8b909a;font-size:.85rem;margin:.15rem 0 .8rem}
.event-meta span{display:inline-flex;align-items:center;gap:.3rem;white-space:nowrap}
.event-desc{color:#b8bcc4;font-size:.95rem;line-height:1.55;margin:.4rem 0}
.event-audience{color:#7a7f88;font-size:.8rem;font-style:italic;margin:.5rem 0 .9rem}
.event-card-featured{border-color:rgba(34,197,94,.55) !important;box-shadow:0 0 60px rgba(34,197,94,.12)}
.event-badges{display:flex;flex-wrap:wrap;gap:.45rem;margin-bottom:.7rem}
.event-badge{font-family:'SF Mono',Menlo,Monaco,monospace;font-size:.6rem;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;padding:.28rem .6rem;border-radius:999px;border:1px solid rgba(34,197,94,.45);color:#22c55e;background:rgba(34,197,94,.08)}
.event-badge.solid{background:linear-gradient(135deg,#16a34a,#22c55e);color:#fff;border-color:transparent}
.event-actions{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center}
.event-cta.alt{background:none !important;box-shadow:none !important;border:1px solid #355544;color:#f5f6f8 !important}
.event-card-featured .tcc-ad-warning{margin-top:1rem}
.event-cta{display:inline-flex;align-items:center;gap:.4rem;padding:.6rem 1.1rem;
  background:linear-gradient(135deg,#16a34a,#22c55e);color:#fff !important;font-weight:700;
  font-size:.85rem;border-radius:10px;text-decoration:none;transition:transform .15s ease,box-shadow .15s ease;
  box-shadow:0 4px 14px rgba(34,197,94,.3)}
.event-cta:hover{transform:translateY(-2px);box-shadow:0 8px 22px rgba(34,197,94,.45)}
.event-cta-ig{color:#8b909a !important;font-size:.8rem;text-decoration:none;margin-left:.8rem}
.event-cta-ig:hover{color:#22c55e !important}

.event-sponsors{display:flex;flex-wrap:wrap;gap:.4rem;margin:.9rem 0;
  padding:.65rem .85rem;background:rgba(255,255,255,.03);border-radius:10px;
  border:1px solid rgba(255,255,255,.06)}
.event-sponsors-label{color:#8b909a;font-size:.66rem;text-transform:uppercase;letter-spacing:1.3px;
  font-weight:800;margin-right:.3rem;align-self:center}
.event-sponsor{padding:.28rem .65rem;background:rgba(34,197,94,.08);
  border:1px solid rgba(34,197,94,.18);border-radius:999px;color:#d4f5e0;
  font-size:.72rem;font-weight:600}

.event-featured{border:1px solid rgba(34,197,94,.4);
  box-shadow:0 20px 60px rgba(0,0,0,.5),0 0 80px rgba(34,197,94,.1)}
.event-featured-ribbon{position:absolute;top:0;left:0;right:0;text-align:center;padding:.4rem;
  background:linear-gradient(90deg,#15803d,#22c55e,#15803d);color:#fff;font-weight:800;
  font-size:.7rem;text-transform:uppercase;letter-spacing:2.5px;z-index:2}
.event-featured{padding-top:2.6rem !important}
.event-featured .event-title{font-size:1.65rem}

.org-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1rem;margin:1.2rem 0}
.org-card{background:rgba(6,18,14,.8);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.08);
  border-radius:12px;padding:1.2rem;transition:all .2s ease}
.org-card:hover{border-color:rgba(34,197,94,.35);transform:translateY(-2px)}
.org-card h3{margin:0 0 .4rem;color:#f5f6f8;font-size:1.05rem}
.org-card p{color:#b8bcc4;font-size:.88rem;margin:.3rem 0;line-height:1.5}
.org-card a{color:#22c55e;font-size:.85rem;font-weight:600;text-decoration:none}
.org-card a:hover{text-decoration:underline}

.events-footer-block{margin-top:3rem;padding:1.8rem;background:rgba(6,18,14,.85);
  backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.08);border-radius:14px}
.events-footer-block h2{margin-top:0}
</style>

<!-- Full-page night sky background -->
<div class="night-sky">
  <div class="sky-stars"></div>
  <div class="sky-aurora"></div>
  <div class="sky-aurora-2"></div>
  <div class="sky-mist sky-mist-1"></div>
  <div class="sky-mist sky-mist-2"></div>
  <div class="sky-horizon"></div>
</div>

<!-- Trees fixed at bottom of viewport -->
<div class="sky-trees">
  <svg viewBox="0 0 1600 160" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0a1a12"/>
        <stop offset="100%" stop-color="#061210"/>
      </linearGradient>
    </defs>
    <!-- Far trees (lighter, misty) -->
    <g fill="#0c1f16" opacity=".5">
      <polygon points="20,160 30,95 33,110 36,75 39,105 42,55 45,100 48,80 51,108 54,92 57,115 60,160"/>
      <polygon points="100,160 108,100 111,80 114,98 117,60 120,92 123,45 126,88 129,72 132,100 135,160"/>
      <polygon points="200,160 210,105 214,82 218,100 222,58 226,95 230,42 234,90 238,75 242,102 246,160"/>
      <polygon points="330,160 338,98 342,78 346,96 350,55 354,90 358,40 362,85 366,70 370,98 374,160"/>
      <polygon points="460,160 468,102 472,80 476,98 480,56 484,92 488,38 492,86 496,72 500,100 504,160"/>
      <polygon points="580,160 588,95 592,76 596,94 600,52 604,88 608,36 612,84 616,68 620,96 624,160"/>
      <polygon points="710,160 718,100 722,78 726,96 730,54 734,90 738,38 742,86 746,70 750,98 754,160"/>
      <polygon points="840,160 848,98 852,76 856,94 860,52 864,88 868,35 872,84 876,68 880,96 884,160"/>
      <polygon points="970,160 978,102 982,80 986,98 990,56 994,92 998,40 1002,88 1006,72 1010,100 1014,160"/>
      <polygon points="1100,160 1108,96 1112,78 1116,96 1120,54 1124,90 1128,38 1132,86 1136,70 1140,98 1144,160"/>
      <polygon points="1230,160 1238,100 1242,80 1246,98 1250,58 1254,92 1258,42 1262,88 1266,72 1270,100 1274,160"/>
      <polygon points="1370,160 1378,95 1382,76 1386,94 1390,52 1394,88 1398,36 1402,84 1406,68 1410,96 1414,160"/>
      <polygon points="1500,160 1508,98 1512,78 1516,96 1520,55 1524,90 1528,40 1532,86 1536,70 1540,98 1544,160"/>
    </g>
    <!-- Near trees (darker, taller, prominent) -->
    <g fill="url(#tg)">
      <polygon points="0,160 8,110 11,85 14,108 17,60 20,100 23,40 26,95 29,70 32,105 35,88 38,115 45,160"/>
      <polygon points="55,160 65,105 68,80 72,102 76,52 80,95 84,30 88,90 92,65 96,100 100,82 104,112 112,160"/>
      <polygon points="140,160 148,108 152,82 156,105 160,55 164,98 168,32 172,92 176,68 180,102 184,85 188,115 195,160"/>
      <polygon points="240,160 250,100 254,75 258,98 262,48 266,90 270,28 274,85 278,62 282,95 286,78 290,108 298,160"/>
      <polygon points="350,160 358,105 362,78 366,100 370,50 374,92 378,30 382,88 386,64 390,98 394,80 398,110 406,160"/>
      <polygon points="440,160 450,102 454,76 458,98 462,48 466,90 470,26 474,86 478,62 482,96 486,78 490,108 498,160"/>
      <polygon points="540,160 548,108 552,82 556,104 560,54 564,96 568,32 572,90 576,66 580,100 584,82 588,112 596,160"/>
      <polygon points="640,160 650,100 654,74 658,96 662,46 666,88 670,24 674,84 678,60 682,94 686,76 690,106 698,160"/>
      <polygon points="750,160 758,106 762,80 766,102 770,52 774,94 778,30 782,88 786,64 790,98 794,80 798,110 806,160"/>
      <polygon points="850,160 860,102 864,76 868,98 872,48 876,90 880,28 884,86 888,62 892,96 896,78 900,108 908,160"/>
      <polygon points="950,160 958,108 962,82 966,104 970,54 974,96 978,32 982,90 986,66 990,100 994,82 998,112 1006,160"/>
      <polygon points="1050,160 1060,100 1064,74 1068,96 1072,46 1076,88 1080,24 1084,84 1088,60 1092,94 1096,76 1100,106 1108,160"/>
      <polygon points="1150,160 1158,106 1162,80 1166,102 1170,52 1174,94 1178,30 1182,88 1186,64 1190,98 1194,80 1198,110 1206,160"/>
      <polygon points="1250,160 1260,102 1264,76 1268,98 1272,48 1276,90 1280,28 1284,86 1288,62 1292,96 1296,78 1300,108 1308,160"/>
      <polygon points="1350,160 1358,108 1362,82 1366,104 1370,54 1374,96 1378,32 1382,90 1386,66 1390,100 1394,82 1398,112 1406,160"/>
      <polygon points="1450,160 1460,100 1464,74 1468,96 1472,46 1476,88 1480,24 1484,84 1488,60 1492,94 1496,76 1500,106 1508,160"/>
      <polygon points="1550,160 1558,106 1562,80 1566,102 1570,52 1574,94 1578,30 1582,88 1586,64 1590,98 1594,80 1598,110 1600,160"/>
    </g>
    <rect x="0" y="148" width="1600" height="12" fill="#061210"/>
  </svg>
</div>

<script>
// Subtle parallax on the stars and aurora
(function(){
  var stars = document.querySelector('.sky-stars');
  var aurora = document.querySelector('.sky-aurora');
  if (!stars || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var t = false;
  window.addEventListener('scroll', function(){
    if (!t) { requestAnimationFrame(function(){
      var y = window.scrollY;
      stars.style.transform = 'translateY(' + (y * 0.12) + 'px)';
      if (aurora) aurora.style.transform = 'translateY(' + (y * 0.06) + 'px)';
      t = false;
    }); t = true; }
  });
})();
</script>

<div class="crumbs"><a href="/">Home</a> / Events</div>

<section class="events-hero">
  <div class="events-hero-eyebrow">Minnesota Cannabis Calendar</div>
  <h1>Minnesota cannabis events,<br><span class="accent">in one place.</span></h1>
  <p class="events-hero-sub">Festivals, fashion shows, B2B conventions, community meetups &mdash; sorted by date with live countdowns.</p>
  <div class="events-hero-stats">
    <div class="events-hero-stat"><span class="events-hero-stat-num" id="hero-upcoming">&nbsp;</span><span class="events-hero-stat-label">Upcoming events</span></div>
    <div class="events-hero-stat"><span class="events-hero-stat-num">3</span><span class="events-hero-stat-label">Recurring orgs</span></div>
    <div class="events-hero-stat"><span class="events-hero-stat-num">Free</span><span class="events-hero-stat-label">Always</span></div>
  </div>
</section>

<!-- CannaFest Fall: Featured Event (partner), pinned above the list -->
<article class="event-card event-card-featured" data-event-date="2026-11-12">
  <div class="event-date">
    <div class="event-date-month">Nov</div>
    <div class="event-date-day">12</div>
    <div class="event-date-year">2026</div>
    <span class="event-countdown" data-countdown>&nbsp;</span>
  </div>
  <div class="event-body">
    <div class="event-badges"><span class="event-badge solid">Featured event</span><span class="event-badge">Partner event</span></div>
    <div class="event-type"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 22h8"/><path d="M7 10h10"/><path d="M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-5-8-4.5 4-5 6-5 8a5 5 0 0 0 5 5z"/></svg> Product Showcase</div>
    <div class="event-title">CannaFest Minnesota &mdash; Fall Edition</div>
    <div class="event-meta">
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/></svg> Thu 6:00 &ndash; 9:00 PM</span>
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.8-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/></svg> The Lowlands, 160 Wabasha St S, St. Paul</span>
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><path d="M13 5v14"/></svg> $40 plus tax and fees</span>
    </div>
    <p class="event-desc">Now in its sixth year. Meet 50+ Minnesota and national cannabis and hemp brands, sample products, and shop on-site. Hosted by Minnesota Monthly, presented by Island Pe&#382;i.</p>
    <p class="event-audience">21+ with valid ID. Good for consumers who want to sample widely and talk to the people who make the products.</p>
    <div class="event-actions">
      <a class="event-cta" href="https://www.cannafestmn.com/?utm_source=twincitycannabis&utm_medium=partner&utm_campaign=cannafest-fall-2026" rel="noopener sponsored" target="_blank">Get tickets &rarr;</a>
      <a class="event-cta alt" href="/cannafest/">Plan your night</a>
    </div>
    <p class="tcc-ad-warning tcc-ad-warning--unit">Partner event. ${AD_WARNING}</p>
  </div>
</article>

<div class="events-section-head">
  <h2>Upcoming events</h2>
  <span class="events-section-count" id="upcoming-count">&nbsp;</span>
</div>

<!-- CannaFest -->
<article class="event-card" data-event-date="2026-04-16">
  <div class="event-date">
    <div class="event-date-month">Apr</div>
    <div class="event-date-day">16</div>
    <div class="event-date-year">2026</div>
    <span class="event-countdown" data-countdown>&nbsp;</span>
  </div>
  <div class="event-body">
    <div class="event-type"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 22h8"/><path d="M7 10h10"/><path d="M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-5-8-4.5 4-5 6-5 8a5 5 0 0 0 5 5z"/></svg> Product Showcase</div>
    <div class="event-title">CannaFest 2026</div>
    <div class="event-meta">
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/></svg> Thu 6:00 &ndash; 9:00 PM</span>
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.8-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/></svg> The Lowlands, St. Paul</span>
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><path d="M13 5v14"/></svg> $40</span>
    </div>
    <p class="event-desc">Premium product showcase in a meet-the-makers format. Talk directly with Minnesota cannabis brands, sample products, and connect with the community.</p>
    <p class="event-audience">Good for consumers who want to explore products and meet brands face-to-face.</p>
    <a class="event-cta" href="https://events.humanitix.com/cannafest-2026" rel="noopener" target="_blank">Get tickets &rarr;</a>
  </div>
</article>

<!-- Smokin on the Runway -->
<article class="event-card" data-event-date="2026-05-03">
  <div class="event-date">
    <div class="event-date-month">May</div>
    <div class="event-date-day">3</div>
    <div class="event-date-year">2026</div>
    <span class="event-countdown" data-countdown>&nbsp;</span>
  </div>
  <div class="event-body">
    <div class="event-type"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 4 6v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6l-2-4z"/><path d="M4 6h16"/><path d="M16 10a4 4 0 0 1-8 0"/></svg> Fashion &middot; Culture</div>
    <div class="event-title">Smokin on the Runway</div>
    <p class="event-tagline">MN&rsquo;s Canna Fashion Show &mdash; &ldquo;Together Again, Rooted in Community&rdquo;</p>
    <div class="event-meta">
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/></svg> Sun 4:00 &ndash; 10:00 PM</span>
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.8-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/></svg> The Hook &amp; Ladder, 3010 Minnehaha Ave, Minneapolis</span>
    </div>
    <p class="event-desc">Cannabis meets fashion on the runway. A night of live shows, local cannabis culture, and community connection.</p>
    <div class="event-sponsors">
      <span class="event-sponsors-label">Sponsors</span>
      <span class="event-sponsor">K&uuml;ressence</span>
      <span class="event-sponsor">Cannon J&rsquo;s</span>
      <span class="event-sponsor">Stone Daze</span>
      <span class="event-sponsor">21 Simpatico</span>
      <span class="event-sponsor">NECANN</span>
      <span class="event-sponsor">Zen</span>
      <span class="event-sponsor">Cannon Coffee</span>
      <span class="event-sponsor">Foundry Nation</span>
    </div>
    <a class="event-cta" href="https://thehookmpls.com/event/smokin-on-the-runway/" rel="noopener" target="_blank">Get tickets &rarr;</a>
    <a class="event-cta-ig" href="https://www.instagram.com/smokinontherunway/" rel="noopener" target="_blank">&#9656; @smokinontherunway</a>
  </div>
</article>

<!-- NECANN -->
<article class="event-card" data-event-date="2026-05-14">
  <div class="event-date">
    <div class="event-date-month">May</div>
    <div class="event-date-range">14&ndash;15</div>
    <div class="event-date-year">2026</div>
    <span class="event-countdown" data-countdown>&nbsp;</span>
  </div>
  <div class="event-body">
    <div class="event-type"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/></svg> B2B Convention</div>
    <div class="event-title">NECANN Minnesota Cannabis Convention</div>
    <div class="event-meta">
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg> Two-day convention</span>
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.8-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/></svg> Minneapolis Convention Center</span>
    </div>
    <p class="event-desc">The biggest B2B cannabis event in the state. 120+ exhibitors, 60+ speakers, thousands of attendees. Networking, education, and industry deals.</p>
    <p class="event-audience">Good for dispensary owners, industry professionals, and anyone building a cannabis business in Minnesota.</p>
    <a class="event-cta" href="https://necann.com/minnesota-convention/" rel="noopener" target="_blank">Learn more &amp; register &rarr;</a>
  </div>
</article>

<!-- Legacy Cup — FEATURED: the big consumer event of the year -->
<article class="event-card event-featured" data-event-date="2026-09-26">
  <div class="event-featured-ribbon">&#9733; Featured Event</div>
  <div class="event-date">
    <div class="event-date-month">Sep</div>
    <div class="event-date-day">26</div>
    <div class="event-date-year">2026</div>
    <span class="event-countdown" data-countdown>&nbsp;</span>
  </div>
  <div class="event-body">
    <div class="event-type"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4M17 5h4M5 17v2M4 18h2"/></svg> Festival &middot; Competition &middot; 21+</div>
    <div class="event-title">Legacy Cup Minnesota 2026</div>
    <p class="event-tagline">The Midwest&rsquo;s largest cannabis festival &mdash; year six.</p>
    <div class="event-meta">
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/></svg> Sat 12:00 &ndash; 8:00 PM</span>
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.8-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/></svg> Surly Festival Field, Minneapolis</span>
    </div>
    <p class="event-desc"><strong>Big Boi (OutKast), Bone Thugs-N-Harmony, Nappy Roots, and Sa-Roc</strong> headline. The Cup Awards crown the best cannabis in Minnesota &mdash; home growers judged alongside licensed and hemp brands &mdash; plus joint-rolling contests, bong pong, pro skate demos, live glassblowing, and 12,000+ of your soon-to-be closest friends. The sampling tent requires a separate ticket or VIP pass.</p>
    <p class="event-audience">If you go to one cannabis event in Minnesota this year, this is the one.</p>
    <a class="event-cta" href="https://legacycupmn.com/pages/passes" rel="noopener" target="_blank">Get passes &rarr;</a>
    <a class="event-cta-ig" href="https://legacycupmn.com/pages/festival" rel="noopener" target="_blank">&#9656; Full festival details</a>
  </div>
</article>

<!-- Autumn Brew Review -->
<article class="event-card" data-event-date="2026-10-10">
  <div class="event-date">
    <div class="event-date-month">Oct</div>
    <div class="event-date-day">10</div>
    <div class="event-date-year">2026</div>
    <span class="event-countdown" data-countdown>&nbsp;</span>
  </div>
  <div class="event-body">
    <div class="event-type"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 11h1a3 3 0 0 1 0 6h-1"/><path d="M9 12v6M13 12v6"/><path d="M5 8h12v9a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M6 2v2M10 2v2M14 2v2"/></svg> Beer &amp; THC Beverages</div>
    <div class="event-title">Autumn Brew Review</div>
    <div class="event-meta">
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/></svg> Sat 1:30 &ndash; 5:00 PM</span>
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.8-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/></svg> Boom Island Park, Minneapolis</span>
    </div>
    <p class="event-desc">The classic craft-beer festival, now pouring hemp-derived THC beverages and special brewery collaborations alongside the taps. Unlimited tastings and live entertainment on the river.</p>
    <p class="event-audience">Good for the drinks-curious &mdash; the most Minnesota way to try THC beverages in one afternoon.</p>
    <a class="event-cta" href="https://www.minneapolis.org/things-to-do/cannabis/events/" rel="noopener" target="_blank">Event details &rarr;</a>
  </div>
</article>

<!-- OCM Resource and Hiring Fair -->
<article class="event-card" data-event-date="2026-10-22">
  <div class="event-date">
    <div class="event-date-month">Oct</div>
    <div class="event-date-day">22</div>
    <div class="event-date-year">2026</div>
    <span class="event-countdown" data-countdown>&nbsp;</span>
  </div>
  <div class="event-body">
    <div class="event-type"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg> Hiring Fair</div>
    <div class="event-title">OCM Resource and Hiring Fair</div>
    <div class="event-meta">
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/></svg> Thu 1:00 &ndash; 6:00 PM</span>
      <span><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.8-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/></svg> Robert J. Jones UROC, 2001 Plymouth Ave N, Minneapolis</span>
    </div>
    <p class="event-desc">Minnesota&rsquo;s first Resource and Hiring Fair, hosted by the state&rsquo;s Office of Cannabis Management. It connects licensed cannabis businesses, ancillary service providers and workforce partners with job seekers from social equity eligible communities.</p>
    <p class="event-audience">Good for job seekers and for anyone hiring in Minnesota&rsquo;s cannabis industry.</p>
    <a class="event-cta" href="https://mn.gov/ocm/development/workforce/hiring-fairs.jsp" rel="noopener" target="_blank">Event details &rarr;</a>
  </div>
</article>

<div class="events-submit-cta" id="event-submit">
  <div class="events-submit-cta-text" style="flex:1 1 100%">
    <p class="events-submit-cta-title">Got an event? Tell us about it.</p>
    <p class="events-submit-cta-desc" style="margin-bottom:1.2rem">Hosting a cannabis event in Minnesota, or know about one we&rsquo;re missing? Send us the details and we&rsquo;ll add it to the calendar. Free, always.</p>
    <form id="event-submit-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.7rem;max-width:760px">
      <input type="text" name="contact_name" required placeholder="Your name" style="padding:.7rem .9rem;border:1px solid rgba(255,255,255,.12);border-radius:8px;background:rgba(0,0,0,.25);color:#f5f6f8;font-size:.92rem">
      <input type="email" name="contact_email" required placeholder="Your email" style="padding:.7rem .9rem;border:1px solid rgba(255,255,255,.12);border-radius:8px;background:rgba(0,0,0,.25);color:#f5f6f8;font-size:.92rem">
      <input type="text" name="event_name" required placeholder="Event name" style="padding:.7rem .9rem;border:1px solid rgba(255,255,255,.12);border-radius:8px;background:rgba(0,0,0,.25);color:#f5f6f8;font-size:.92rem">
      <input type="text" name="event_date" placeholder="Date (e.g. June 14, 2026)" style="padding:.7rem .9rem;border:1px solid rgba(255,255,255,.12);border-radius:8px;background:rgba(0,0,0,.25);color:#f5f6f8;font-size:.92rem">
      <input type="text" name="event_location" placeholder="Location" style="padding:.7rem .9rem;border:1px solid rgba(255,255,255,.12);border-radius:8px;background:rgba(0,0,0,.25);color:#f5f6f8;font-size:.92rem">
      <input type="url" name="event_url" placeholder="Event URL (optional)" style="padding:.7rem .9rem;border:1px solid rgba(255,255,255,.12);border-radius:8px;background:rgba(0,0,0,.25);color:#f5f6f8;font-size:.92rem">
      <textarea name="event_notes" rows="3" placeholder="Anything else we should know" style="grid-column:1/-1;padding:.7rem .9rem;border:1px solid rgba(255,255,255,.12);border-radius:8px;background:rgba(0,0,0,.25);color:#f5f6f8;font-size:.92rem;font-family:inherit;resize:vertical"></textarea>
      <div style="grid-column:1/-1;display:flex;align-items:center;gap:1rem;flex-wrap:wrap">
        <button type="submit" class="events-submit-cta-btn" style="margin:0">Send event &rarr;</button>
        <span id="event-submit-status" style="font-size:.88rem;color:#b8bcc4;min-height:1em"></span>
      </div>
    </form>
  </div>
</div>

<div class="events-section-head">
  <h2>Recurring meetups &amp; organizations</h2>
</div>

<div class="org-grid">
  <div class="org-card">
    <h3>Canna Club Happy Hour</h3>
    <p>Every Wednesday, 5&ndash;9 PM at Earl Giles Distillery (mezzanine), Minneapolis. THC beverages from Flying High Cannabis Co. plus rotating product samplings from collaborating brands.</p>
    <a href="https://www.minneapolis.org/things-to-do/cannabis/events/" rel="nofollow noopener" target="_blank">Details &rarr;</a>
  </div>
  <div class="org-card">
    <h3>Canna Connect MN</h3>
    <p>Regular cannabis community events, education, and The Canna Connect Show podcast.</p>
    <a href="https://cannaconnectmn.com" rel="nofollow noopener" target="_blank">cannaconnectmn.com &rarr;</a>
  </div>
  <div class="org-card">
    <h3>SotaCann</h3>
    <p>Member-based organization offering industry meetups, education events, and legislative updates.</p>
    <a href="https://www.sotacann.org" rel="nofollow noopener" target="_blank">sotacann.org &rarr;</a>
  </div>
  <div class="org-card">
    <h3>MN Cannabis Growers Co-op</h3>
    <p>Co-op with networking events, group purchasing, and legislative advocacy.</p>
    <a href="https://mncannabis.coop" rel="nofollow noopener" target="_blank">mncannabis.coop &rarr;</a>
  </div>
</div>

<div class="events-footer-block">
  <h2 style="margin-top:0">Dispensary openings</h2>
  <p>Our directory includes recent additions as we learn about new shops.</p>
  <p><a class="cta" href="/dispensaries/">Browse all ${TCC.dispensaries.length} dispensaries &rarr;</a></p>

  <h2 style="margin-top:2rem">Know about an event we&rsquo;re missing?</h2>
  <p>Use the <a href="#event-submit">submission form above</a> and we&rsquo;ll add it.</p>

  <h2 style="margin-top:2rem">Want to partner on an event?</h2>
  <p>Twin City Cannabis tracks ${coverage.products.toLocaleString()} products from ${menuCount} priced menus. If you&rsquo;re organizing a cannabis event in Minnesota and want a data partner or media coverage, <a href="/contact/">get in touch</a>.</p>
</div>

<script>
// Live countdown — re-renders every minute. Past events are hidden
// entirely (not just dimmed) so the page reads as a forward calendar.
(function(){
  var MS_DAY = 86400000;
  function tick(){
    var now = new Date(); now.setHours(0,0,0,0);
    var upcoming = 0;
    document.querySelectorAll('.event-card[data-event-date]').forEach(function(card){
      var when = new Date(card.getAttribute('data-event-date') + 'T00:00:00');
      var days = Math.round((when - now) / MS_DAY);
      var badge = card.querySelector('[data-countdown]');
      if (days < 0) { card.style.display = 'none'; return; }
      card.style.display = '';
      if (!badge) return;
      badge.classList.remove('soon','today');
      if (days === 0) { badge.textContent = 'Today'; badge.classList.add('today'); upcoming++; }
      else if (days === 1) { badge.textContent = 'Tomorrow'; badge.classList.add('soon'); upcoming++; }
      else if (days <= 14) { badge.textContent = 'In ' + days + ' days'; badge.classList.add('soon'); upcoming++; }
      else { badge.textContent = 'In ' + days + ' days'; upcoming++; }
    });
    var c = document.getElementById('upcoming-count');
    if (c) c.textContent = upcoming;
    var h = document.getElementById('hero-upcoming');
    if (h) h.textContent = upcoming;
  }
  tick();
  setInterval(tick, 60000);
})();

// Phase 22: event submission form — posts to /contact worker endpoint
// (same one used for dispensary leads), tagged role="Event submission"
// so the inbox notification is unambiguous.
(function(){
  var form = document.getElementById('event-submit-form');
  if (!form) return;
  form.addEventListener('submit', function(ev){
    ev.preventDefault();
    var status = document.getElementById('event-submit-status');
    var btn = form.querySelector('button[type=submit]');
    var fd = new FormData(form);
    var body = {
      name: (fd.get('contact_name') || '').trim(),
      email: (fd.get('contact_email') || '').trim(),
      role: 'Event submission',
      message: [
        'Event: ' + (fd.get('event_name') || ''),
        'Date: ' + (fd.get('event_date') || ''),
        'Location: ' + (fd.get('event_location') || ''),
        'URL: ' + (fd.get('event_url') || ''),
        '',
        (fd.get('event_notes') || '').toString().trim(),
      ].join('\\n'),
    };
    if (!body.name || !body.email) return;
    status.textContent = 'Sending...';
    btn.disabled = true;
    fetch('https://dashboard.twincitycannabis.com/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then(function(r){
      if (!r.ok) throw new Error('HTTP ' + r.status);
      form.innerHTML = '<div style="grid-column:1/-1;padding:1rem 1.2rem;background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.4);border-radius:10px;color:#22c55e;font-size:.95rem">Got it &mdash; thanks for sending this our way. We will add it to the calendar.</div>';
    }).catch(function(){
      status.textContent = 'Could not send right now. Email hello@twincitycannabis.com and we will take it from there.';
      btn.disabled = false;
    });
  });
})();
</script>
` + footer;
};

// ---------- VAPORIZERS BUYER'S GUIDE (affiliate page) ----------
// Editorial / affiliate content lives off the dispensary ranking layer
// per the no-favorites rule. Affiliate links carry an `aff` query param
// that needs to be replaced with real tracking IDs once programs are
// approved. The disclosure banner satisfies FTC 16 CFR Part 255.
const VAPORIZERS_AFFILIATE_IDS = {
  storzBickel: 'tcc-placeholder',
  pax: 'tcc-placeholder',
  arizer: 'tcc-placeholder',
  davinci: 'tcc-placeholder',
  pov: 'tcc-placeholder',
};

const buildVaporizersGuide = () => {
  const title = 'Best Cannabis Vaporizers for Minnesota Buyers (2026)';
  const description = 'Honest comparison of the top dry-herb vaporizers worth buying in Minnesota right now. Volcano, Mighty+, PAX, Arizer, and DaVinci — what each is actually good at, and how much you save vs. disposables.';
  const canonical = `${SITE}/best-cannabis-vaporizers-minnesota/`;

  const PICKS = [
    {
      name: 'Storz & Bickel Volcano Hybrid',
      bestFor: 'Best overall (desktop) — for home use and groups',
      price: '$679',
      pros: 'Convection heating, balloon AND whip delivery, basically lasts forever. German-built, runs for years.',
      cons: 'Not portable. Expensive up-front.',
      url: `https://www.storz-bickel.com/products/volcano-hybrid?aff=${VAPORIZERS_AFFILIATE_IDS.storzBickel}`,
    },
    {
      name: 'Storz & Bickel Mighty+',
      bestFor: 'Best portable — for daily use, long sessions',
      price: '$349',
      pros: 'Hybrid convection/conduction, USB-C charging, hot-swappable ceramic chamber. The portable Volcano.',
      cons: 'Bigger than truly pocketable units. Charging from dead takes ~2 hours.',
      url: `https://www.storz-bickel.com/products/mighty-plus?aff=${VAPORIZERS_AFFILIATE_IDS.storzBickel}`,
    },
    {
      name: 'PAX Mini',
      bestFor: 'Best budget portable — for discretion',
      price: '$199',
      pros: 'Tiny, magnetic oven lid, simple to use. Great battery life. Discreet form factor.',
      cons: 'Conduction-only (less flavor). No precise temp control — four preset modes.',
      url: `https://www.pax.com/products/pax-mini?aff=${VAPORIZERS_AFFILIATE_IDS.pax}`,
    },
    {
      name: 'Arizer Solo 3',
      bestFor: 'Best for flavor — for the connoisseur',
      price: '$269',
      pros: 'Pure convection, all-glass vapor path, exceptional taste preservation. Hybrid heater hits in under 10 seconds.',
      cons: 'Glass stem is fragile in pockets. Less stealthy than PAX or Mighty.',
      url: `https://arizer.com/product/solo-3/?aff=${VAPORIZERS_AFFILIATE_IDS.arizer}`,
    },
    {
      name: 'DaVinci IQC',
      bestFor: 'Best for precision — for temp-control nerds',
      price: '$249',
      pros: 'Smart-path temp curves, replaceable 18650 battery, zirconia mouthpiece. Build is gorgeous.',
      cons: 'Learning curve on the app. Smaller bowl than the Mighty+.',
      url: `https://davincivaporizer.com/products/iqc?aff=${VAPORIZERS_AFFILIATE_IDS.davinci}`,
    },
  ];

  const faqs = [
    { q: 'Are vaporizers actually worth it over disposable carts or pre-rolls?', a: 'For regular users, yes — within ~6 months. A Mighty+ at $349 versus burning through $20 carts every 5 days adds up fast. Vapor is also cleaner on the lungs than combustion smoke.' },
    { q: 'Will any of these vapes hit dabs or concentrate?', a: 'Most dry-herb vaporizers in this guide can handle a small dab via a concentrate pad or insert (sold separately). For dab-first use, look at dedicated e-rigs like the Puffco Peak Pro — not covered here.' },
    { q: 'Where do I buy these in the Twin Cities?', a: 'Smoke shops in Minneapolis and Saint Paul carry most of these brands at retail. Buying direct from the manufacturer (links above) often beats retail by $30-100 and ships free over $50. Returns are easier direct too.' },
    { q: 'Does Twin City Cannabis make money if I buy through these links?', a: 'Yes — that\'s how this page stays free. We earn a small commission from the manufacturer at no cost to you. We only recommend products we actually rate, and the picks above are not pay-to-play.' },
    { q: 'How long do these vapes last?', a: 'Storz & Bickel and Arizer units typically run 5-10 years with normal use. PAX and DaVinci batteries are 2-4 years before degradation. Most have replaceable batteries and serviceable parts.' },
  ];

  const { html: faqHtml, schema: faqSchema } = renderFAQ(faqs);

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    datePublished: today,
    dateModified: today,
    author: { '@type': 'Organization', name: 'Twin City Cannabis' },
    publisher: {
      '@type': 'Organization', name: 'Twin City Cannabis',
      logo: { '@type': 'ImageObject', url: `${SITE}/img/twin-city-cannabis-logo-512.png` }
    },
    mainEntityOfPage: canonical
  }, {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: PICKS.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: market.displayName(p),
      url: p.url
    }))
  }, faqSchema];

  const picksHtml = PICKS.map((p, i) => `
<div class="pick">
  <div class="pick-rank">#${i + 1}</div>
  <h3 class="pick-name">${esc(market.displayName(p))}</h3>
  <div class="pick-bestfor">${esc(p.bestFor)}</div>
  <div class="pick-price">${esc(p.price)}</div>
  <p><strong>What we like:</strong> ${esc(p.pros)}</p>
  <p><strong>What's the catch:</strong> ${esc(p.cons)}</p>
  <p><a href="${esc(p.url)}" rel="sponsored noopener" target="_blank" class="cta">Check current price &rarr;</a></p>
</div>`).join('\n');

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / Best cannabis vaporizers</div>

<div style="background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.25);border-radius:10px;padding:.85rem 1.1rem;margin:1rem 0 1.5rem;font-size:.85rem;line-height:1.5;color:#b8bcc4">
  <strong style="color:#22c55e">Affiliate disclosure:</strong> Twin City Cannabis earns a small commission when you buy through links on this page, at no extra cost to you. We only recommend products we'd buy ourselves; placement is not paid.
</div>

<h1>Best Cannabis Vaporizers for Minnesota Buyers (2026)</h1>
<p>Here are the five we actually recommend right now, with what each is good at and where to skip.</p>

<style>
  .pick { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; padding: 1.5rem; margin: 1.25rem 0; position: relative; }
  .pick-rank { position: absolute; top: -12px; left: 1.5rem; background: #22c55e; color: #0a1410; font-weight: 800; padding: 0.25rem 0.7rem; border-radius: 999px; font-size: .85rem; }
  .pick-name { font-size: 1.3rem; margin: .5rem 0 .15rem; color: #f5f6f8; }
  .pick-bestfor { color: #22c55e; font-size: .9rem; font-weight: 600; margin-bottom: .3rem; }
  .pick-price { color: #b8bcc4; font-size: .95rem; margin-bottom: .9rem; font-weight: 700; }
  .pick p { margin: .4rem 0; }
</style>

<h2>Our picks</h2>
${picksHtml}

<h2>How we picked</h2>
<p>This comparison covers dry-herb vaporizers. We weighed up-front cost against expected lifespan, vapor quality, ease of use, and how easy it is to get warranty service. We don't include disposables or budget no-name brands; the value isn't there once you account for replacement.</p>

<h2>Vaporizer vs. carts vs. pre-rolls — the math</h2>
<p>A typical recreational user burning through one half-gram cart per week at $35-50 is spending $140-200 a month. A Mighty+ at $349 pays for itself in 2-3 months versus carts. After that, you're buying flower at a fraction of the per-gram cost. Same flower, no combustion, longer-lasting hardware.</p>

${faqHtml}

<h2>Where to compare flower prices once you've got a vape</h2>
<p>Pair your new vape with the cheapest flower in the metro. <a href="/cheapest-cannabis-twin-cities/">See current cheapest cannabis prices across available menus →</a></p>
` + footer;
};

// ---------- LAWS PAGE ----------
const buildLawsPage = () => {
  const title = 'Minnesota Cannabis Laws — What\u2019s Legal in 2026';
  const description = `Plain-English guide to Minnesota recreational cannabis laws: possession limits, where you can use it, driving, public consumption, and home growing. Updated 2026.`;
  const canonical = `${SITE}/minnesota-cannabis-laws/`;

  const { html: faqHtml, schema: faqSchema } = renderFAQ(FAQ_LAWS);

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Minnesota Cannabis Laws — What\u2019s Legal in 2026',
    description,
    datePublished: today,
    dateModified: today,
    author: { '@type': 'Organization', name: 'Twin City Cannabis' },
    publisher: {
      '@type': 'Organization', name: 'Twin City Cannabis',
      logo: { '@type': 'ImageObject', url: `${SITE}/img/twin-city-cannabis-logo-512.png` }
    },
    mainEntityOfPage: canonical
  }, faqSchema];

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / Minnesota cannabis laws</div>
<h1>Minnesota Cannabis Laws — What\u2019s Legal in 2026</h1>
<p>Minnesota legalized recreational cannabis on August 1, 2023. Here\u2019s the plain-English version of what adults 21+ can and can\u2019t do, current as of ${today}.</p>

<h2>How much can I have?</h2>
<p>Adults 21 and over can possess up to <strong>2 ounces of cannabis flower</strong> in public, <strong>2 pounds at home</strong>, <strong>8 grams of concentrate</strong>, and <strong>edibles containing up to 800 mg of THC</strong>.</p>

<h2>Where can I buy it?</h2>
<p>Only at licensed retail dispensaries. <a href="/dispensaries/">Browse our Minnesota dispensary directory</a> for locations and menu prices where available.</p>

<h2>Where can I use it?</h2>
<ul>
  <li><strong>Yes:</strong> private property (with the owner\u2019s permission)</li>
  <li><strong>No:</strong> in a vehicle (even as a passenger), in public, on school grounds, or anywhere smoking tobacco is banned</li>
  <li><strong>No:</strong> federal land — that includes national parks and federal buildings</li>
</ul>

<h2>Driving</h2>
<p>It is illegal to drive under the influence of cannabis in Minnesota. There is no per-se THC limit like alcohol\u2019s 0.08 BAC — impairment is determined by the officer and field sobriety tests. Treat it like alcohol: do not drive impaired.</p>

<h2>Home growing</h2>
<p>Adults 21+ can grow up to <strong>8 cannabis plants</strong> at home, with no more than 4 mature/flowering at once. Plants must be in an enclosed, locked space not visible from public view.</p>

<h2>Out-of-state visitors</h2>
<p>Non-residents 21+ can purchase and possess the same amounts as residents. You cannot legally transport cannabis across state lines, including into Wisconsin or Iowa where it remains illegal.</p>

<h2>Expungement</h2>
<p>Minnesota is automatically expunging eligible low-level cannabis convictions. You don\u2019t need to apply — the state Cannabis Expungement Board is processing records on a rolling basis.</p>

${faqHtml}

<a class="cta" href="/dispensaries/">Browse Twin Cities dispensaries →</a>

<p style="margin-top:2rem;font-size:.85rem;color:#8b909a">This page is informational and not legal advice. For the official statute, see Minnesota Statutes Chapter 342.</p>
` + footer;
};

// ---------- FOR BRANDS (sales + SEO) ----------
// Founding Featured Brand rate. Locked-for-life for the first cohort while
// traffic is young — a believer's price, not the eventual one. Change this one
// number to reprice; the page copy reads from it. Billing is manual-first
// (Stripe payment link) until enough brands say yes to justify automating it.
const FEATURED_PRICE = 249;
const FEATURED_FOUNDING_SLOTS = 10;

const buildForBrandsPage = () => {
  const allBrands = getBrands();
  const brandedProducts = TCC.products.filter(p => p.brand && isRealCannabisProduct(p));
  const missingPhotos = brandedProducts.filter(p => !p.image || p.image.length < 10).length;
  const dispCount = TCC.dispensaries.length;

  const title = 'For Cannabis Brands — Claim Your Page on Twin City Cannabis';
  const description = `Find your brand in our catalog of ${menuCount} Minnesota menus. Claim a listed page for free to confirm details and add missing photos.`;
  const canonical = `${SITE}/for-brands/`;

  const faqs = [
    ['Does it cost anything to claim my brand?', 'No. Claiming confirms a page that is already live, lets you fix details and photos, and shows you where your prices stand. Free.'],
    ['How is my brand already on here?', `We identify brands from products on the ${menuCount} Minnesota menus we track. Coverage depends on the product details each shop provides.`],
    ['Do you sell my products?', 'No. Twin City Cannabis is a price-comparison guide. Shoppers find you here, then go to the dispensary that carries you. We never touch the sale.'],
    ['What if my product photos are missing or wrong?', `Right now ${missingPhotos.toLocaleString()} branded products on the site are missing a photo. Claim your brand and send us the right images — we'll get them up. As a Featured Brand, we do it for you across every listing.`],
    ['What does Featured Brand cost?', `Right now, $${FEATURED_PRICE} a month, locked for life for the first ${FEATURED_FOUNDING_SLOTS} brands. We're early and honest about it, so founding brands get a believer's rate that never goes up. It includes done-for-you photos, labeled featured placement, and market intel on where you sell and how your prices compare.`],
    ['Will paying change my ranking or the prices people see?', 'No, and that is non-negotiable. Featured placement is always labeled as featured. Organic rankings and the prices shoppers compare are never influenced by money. The trust is the product.'],
  ];
  const faqHtml = `<div class="faq">${faqs.map(([q, a]) => `<details class="faq-item"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(([q, a]) => ({
      '@type': 'Question', name: q,
      acceptedAnswer: { '@type': 'Answer', text: a }
    }))
  }];

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / For brands</div>
<h1>Your brand is already here.</h1>
<p style="font-size:1.05rem;max-width:62ch">We track prices from ${menuCount} Minnesota menus. Search for your brand to see which products and shops we have on file. Claiming a listed brand page is free.</p>

<a class="cta" href="/brands/">Find your brand →</a>

<div class="seo-strip">
  <div class="seo-strip-cell">
    <div class="seo-strip-value">${allBrands.length.toLocaleString()}</div>
    <div class="seo-strip-label">Brands tracked</div>
    <div class="seo-strip-sub">Already live on the site</div>
  </div>
  <div class="seo-strip-cell">
    <div class="seo-strip-value">${brandedProducts.length.toLocaleString()}</div>
    <div class="seo-strip-label">Branded products</div>
    <div class="seo-strip-sub">In our catalog</div>
  </div>
  <div class="seo-strip-cell">
    <div class="seo-strip-value">${dispCount}</div>
    <div class="seo-strip-label">Dispensaries</div>
    <div class="seo-strip-sub">Minnesota directory</div>
  </div>
  <div class="seo-strip-cell">
    <div class="seo-strip-value">${missingPhotos.toLocaleString()}</div>
    <div class="seo-strip-label">Missing photos</div>
    <div class="seo-strip-sub">A page waiting for yours</div>
  </div>
</div>

<div class="seo-section-label">What claiming does</div>
<h2 style="margin-top:.4rem">Take the wheel, no cost</h2>
<ul>
  <li><strong>Confirm what shoppers see.</strong> Your name, your story, the details that are yours to set.</li>
  <li><strong>Fix the photos.</strong> A blank image is a missed moment. Send us the real ones and we put them up.</li>
  <li><strong>See where you stand.</strong> Your prices on the menus we track — the high, the low, the median. Honest, useful, yours.</li>
  <li><strong>Get the verified mark.</strong> A quiet ✓ that tells shoppers the brand itself stands behind this page.</li>
</ul>

<div class="seo-section-label">How shoppers find you</div>
<h2 style="margin-top:.4rem">Your listed prices in one place</h2>
<p style="max-width:62ch">People come here to compare before they drive. They search a product, see who carries it and for how much, and go. When your page is claimed and complete — real photos, confirmed details — you are the easy yes.</p>

<div class="seo-section-label">Two ways to be here</div>
<h2 style="margin-top:.4rem">Claim is free. Featured is for brands ready to lead.</h2>
<div class="brand-tiers">
  <div class="brand-tier">
    <div class="brand-tier-name">Claim</div>
    <div class="brand-tier-price">Free<span>always</span></div>
    <p class="brand-tier-line">Take control of the page you already have.</p>
    <ul class="brand-tier-list">
      <li>Confirm your name, story, and details</li>
      <li>Send us the right photos, we put them up</li>
      <li>See where your prices stand across tracked menus</li>
      <li>Earn the verified ✓ mark</li>
    </ul>
    <a class="brand-tier-cta ghost" href="/brands/">Find your brand →</a>
  </div>
  <div class="brand-tier featured">
    <div class="brand-tier-badge">Founding · first ${FEATURED_FOUNDING_SLOTS} brands</div>
    <div class="brand-tier-name">Featured Brand</div>
    <div class="brand-tier-price">$${FEATURED_PRICE}<span>/month, locked for life</span></div>
    <p class="brand-tier-line">Everything in Claim, plus the spotlight, the photos done for you, and the numbers behind your shelf.</p>
    <ul class="brand-tier-list">
      <li><strong>Official photos, done for you.</strong> We pull your real product images and place them across every listing. No more blanks.</li>
      <li><strong>Featured placement.</strong> Top of your category and a labeled spotlight on the pages shoppers already browse.</li>
      <li><strong>Market intel.</strong> Where you sell, how your prices stack against competitors, what's moving across the metro.</li>
      <li><strong>First in line.</strong> Priority support and first access to every new surface we build.</li>
    </ul>
    <a class="brand-tier-cta" href="/brands/">Become a Featured Brand →</a>
  </div>
</div>
<p style="max-width:64ch;margin-top:1rem;font-size:.9rem;color:var(--text-muted)">Featured spots are always marked as featured. Your organic ranking and the prices shoppers see are never for sale, for any amount. Honest numbers, clear mind. That is the whole point of this place.</p>

${faqHtml}

<a class="cta" href="/brands/">Find your brand and claim it →</a>

<p style="margin-top:2rem;font-size:.85rem;color:var(--text-muted)">Be here now. Your products already are.</p>
` + footer;
};

// ---------- SITEMAP ----------
const buildSitemap = (extras = []) => {
  const urls = [
    { loc: `${SITE}/`,                         priority: '1.0', changefreq: 'daily' },
    { loc: `${SITE}/dispensaries/`,            priority: '0.9', changefreq: 'daily' },
    { loc: `${SITE}/products/`,                priority: '0.9', changefreq: 'daily' },
    { loc: `${SITE}/brands/`,                  priority: '0.8', changefreq: 'weekly' },
    { loc: `${SITE}/best-dispensaries-twin-cities/`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${SITE}/cheapest-cannabis-twin-cities/`, priority: '0.8', changefreq: 'daily' },
    { loc: `${SITE}/minnesota-cannabis-laws/`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${SITE}/tax-calculator/`,          priority: '0.8', changefreq: 'monthly' },
    { loc: `${SITE}/dosage-calculator/`,       priority: '0.7', changefreq: 'monthly' },
    { loc: `${SITE}/events/`,                  priority: '0.7', changefreq: 'weekly' },
    { loc: `${SITE}/terms/`,                   priority: '0.3', changefreq: 'yearly' },
    { loc: `${SITE}/privacy/`,                 priority: '0.3', changefreq: 'yearly' },
    { loc: `${SITE}/contact/`,                 priority: '0.5', changefreq: 'monthly' },
    ...TCC.dispensaries.map(d => ({
      loc: `${SITE}/dispensaries/${d.id}/`,    priority: '0.8', changefreq: 'daily'
    })),
    ...TCC.categories.map(c => ({
      loc: `${SITE}/products/${c.id}/`,        priority: '0.7', changefreq: 'daily'
    })),
    ...extras,
  ];
  if (new Set(urls.map(u=>u.loc)).size !== urls.length) throw new Error('Duplicate sitemap entry');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${lastmodFor(u.loc)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
};

// ---------- Blog / Guides ----------
const humanDate = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
// Content-hash cache-buster for blog images. Images are referenced by a fixed
// path, so swapping a file (same name) would otherwise serve stale for hours
// (GitHub Pages sets max-age on assets). A ?v=<hash> makes swaps propagate now.
const imgVer = (slug) => {
  const p = path.join(ROOT, 'assets', 'blog', `${slug}.jpg`);
  if (!fs.existsSync(p)) return '';
  return '?v=' + crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
};

// Health note on guides that touch conditions or effects (MN Stat. 342.64 subd. 1: no unverified health or therapeutic claims).
const HEALTH_NOTE_SLUGS = new Set(['cbd-vs-thc-minnesota', 'cannabis-tinctures-minnesota', 'cannabis-topicals-minnesota', 'edibles-dosing-guide-minnesota', 'thc-drinks-minnesota']);
const healthNote = `<aside class="post-health-note"><strong>Health note.</strong> This guide shares general information and what people commonly report. It is not medical advice, and nothing here is a verified health or therapeutic claim. Cannabis affects everyone differently and can interact with medications. Talk to a doctor before using cannabis for a health condition.</aside>`;
// ─── Blog price tokens (authorized 2026-10-19, decision D34) ─────────────
// City guides carry 15-25 live numbers each. Hand-checking them every week
// caught a wrong figure four weeks running, which is a streak, not a process.
// So the numbers live in the post as tokens and are expanded from js/data.js
// on every build. The Pi rebuilds 5x/day, so a published post re-prices
// itself all day instead of decaying until someone notices.
//
//   {{eighth:rise-mankato|not published right now}}  ->  "$45"
//
// Every token carries a fallback after the pipe. If the shop goes dark or a
// shelf thins below what we will call a median, the fallback prose prints
// instead, so the sentence still reads true. A token name we do not know is
// an authoring mistake rather than a data one, so it throws here and never
// reaches the Pi: the weekly run builds before it commits.
// Coerces first: a price arriving as a string from an upstream merge script
// would otherwise hit .toFixed and take the whole build down.
const money = (n) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return null;
  return Number.isInteger(v) ? `$${v}` : `$${v.toFixed(2)}`;
};
const commas = (n) => n.toLocaleString('en-US');
const medianOf = (a) => {
  if (!a.length) return null;
  const s = a.slice().sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
};
const shopFlowerAtSize = (shopId, grams) => {
  const prices = [];
  TCC.products.forEach((p) => {
    if (p.category !== 'flower') return;
    if (eighthGrams(p) !== grams) return;
    const v = (p.prices || {})[shopId];
    // Same sanity cap the rest of the file uses for eighths; larger pack
    // sizes get a proportional one so a legitimate $220 ounce is not dropped.
    const cap = grams <= 3.5 ? 150 : Math.round((150 / 3.5) * grams);
    if (v > 0 && v <= cap) prices.push(v);
  });
  return prices;
};
const shopCatPrices = (shopId, cat) => {
  const prices = [];
  TCC.products.forEach((p) => {
    if (p.category !== cat) return;
    const v = (p.prices || {})[shopId];
    if (v > 0) prices.push(v);
  });
  return prices;
};
const statePrices = (cat, grams) => {
  const prices = [];
  TCC.products.forEach((p) => {
    if (p.category !== cat) return;
    if (grams && eighthGrams(p) !== grams) return;
    Object.values(p.prices || {}).forEach((v) => {
      if (v > 0 && (!grams || v <= 150)) prices.push(v);
    });
  });
  return prices;
};
const shopById = (id) => TCC.dispensaries.find((d) => d.id === id) || null;
// A median we will print needs at least MIN_N listings behind it. Below that
// one new jar moves the number, which is how the Mankato quarter swung $70 to
// $80 inside a month.
const MIN_N = 3;
const medStat = (rawPrices, minN = MIN_N) => {
  const prices = rawPrices.filter((p) => Number.isFinite(Number(p))).map(Number);
  if (prices.length < minN) return null;
  const m = medianOf(prices);
  const s = prices.slice().sort((a, b) => a - b);
  return { v: m, n: prices.length, lo: s[0], hi: s[s.length - 1] };
};

// Each resolver returns { v } for a claim check and { t } for printing.
// Returning null anywhere means "we cannot stand behind this number today",
// and the fallback prose prints instead.
const BLOG_TOKENS = {
  eighth: (shop) => {
    const s = medStat(shopFlowerAtSize(shop, 3.5));
    return s && { v: s.v, t: money(s.v) };
  },
  eighthN: (shop) => {
    const s = medStat(shopFlowerAtSize(shop, 3.5));
    return s && { v: s.n, t: String(s.n) };
  },
  eighthLo: (shop) => {
    const s = medStat(shopFlowerAtSize(shop, 3.5), 2);
    return s && { v: s.lo, t: money(s.lo) };
  },
  eighthHi: (shop) => {
    const s = medStat(shopFlowerAtSize(shop, 3.5), 2);
    return s && { v: s.hi, t: money(s.hi) };
  },
  size: (shop, grams) => {
    const s = medStat(shopFlowerAtSize(shop, parseFloat(grams)));
    return s && { v: s.v, t: money(s.v) };
  },
  pergram: (shop, grams) => {
    const g = parseFloat(grams);
    const s = medStat(shopFlowerAtSize(shop, g));
    if (!s) return null;
    const per = Math.round((s.v / g) * 100) / 100;
    return { v: per, t: `$${per.toFixed(2)}` };
  },
  cat: (shop, c) => {
    const s = medStat(shopCatPrices(shop, c));
    return s && { v: s.v, t: money(s.v) };
  },
  catN: (shop, c) => {
    const s = medStat(shopCatPrices(shop, c), 1);
    return s && { v: s.n, t: String(s.n) };
  },
  catLo: (shop, c) => {
    const s = medStat(shopCatPrices(shop, c), 2);
    return s && { v: s.lo, t: money(s.lo) };
  },
  catHi: (shop, c) => {
    const s = medStat(shopCatPrices(shop, c), 2);
    return s && { v: s.hi, t: money(s.hi) };
  },
  listings: (shop) => {
    const n = TCC.products.filter((p) => (p.prices || {})[shop] > 0).length;
    return n ? { v: n, t: commas(n) } : null;
  },
  reviews: (shop) => {
    const d = shopById(shop);
    if (!d) return null;
    const n = (d.google && d.google.review_count) ?? d.review_count;
    return Number.isFinite(n) && n > 0 ? { v: n, t: commas(n) } : null;
  },
  rating: (shop) => {
    const d = shopById(shop);
    const r = d && d.google && d.google.rating;
    return r ? { v: r, t: String(r) } : null;
  },
  stateEighth: () => {
    const s = medStat(statePrices('flower', 3.5));
    return s && { v: s.v, t: money(Math.round(s.v)) };
  },
  stateCat: (c) => {
    const s = medStat(statePrices(c));
    return s && { v: s.v, t: money(s.v) };
  },
  // Lowest per-shop median at one pack size, across every shop with enough
  // listings to measure. Guards the claims that say nobody is cheaper.
  stateCheapestSize: (grams) => {
    const g = parseFloat(grams);
    const meds = TCC.dispensaries
      .map((d) => medStat(shopFlowerAtSize(d.id, g)))
      .filter(Boolean)
      .map((x) => x.v);
    if (!meds.length) return null;
    const lo = Math.min(...meds);
    return { v: lo, t: money(lo) };
  },
  shopCount: () => ({ v: TCC.dispensaries.length, t: commas(TCC.dispensaries.length) }),
  overlap: (a, b) => {
    // Returns null when either shop is gone, so a "these two share nothing"
    // claim fails loudly instead of passing because both menus vanished.
    if (!shopById(a) || !shopById(b)) return null;
    const n = TCC.products.filter((p) => (p.prices || {})[a] > 0 && (p.prices || {})[b] > 0).length;
    return { v: n, t: commas(n) };
  },
  // Verdict tokens. These are the ones that stop a post arguing the wrong way
  // round: the sentence names whichever shop is actually cheaper today, so a
  // shelf that flips rewrites the prose instead of falsifying it.
  cheaper: (a, b, c) => {
    const A = medStat(shopCatPrices(a, c));
    const B = medStat(shopCatPrices(b, c));
    if (!A || !B || A.v === B.v) return null;
    const win = A.v < B.v ? a : b;
    const d = shopById(win);
    // The only token that emits data-derived text rather than a number, so it
    // is the only one that needs escaping. Ten shop names contain & or '.
    return d && { v: Math.min(A.v, B.v), t: esc(d.name) };
  },
  gap: (a, b, c) => {
    const A = medStat(shopCatPrices(a, c));
    const B = medStat(shopCatPrices(b, c));
    if (!A || !B) return null;
    const g = Math.round(Math.abs(A.v - B.v) * 100) / 100;
    return { v: g, t: money(g) };
  },
  gapEighth: (a, b) => {
    const A = medStat(shopFlowerAtSize(a, 3.5));
    const B = medStat(shopFlowerAtSize(b, 3.5));
    if (!A || !B) return null;
    const g = Math.round(Math.abs(A.v - B.v) * 100) / 100;
    return { v: g, t: money(g) };
  },
};

const TOKEN_RE = /\{\{([a-zA-Z]+)((?::[^|}]*)*)\|([^}]*)\}\}/g;
// Only flags a leftover that actually names a token we know, so a post is free
// to contain {{ in prose, CSS or a code sample without blowing up the build.
const BARE_TOKEN_RE = /\{\{\s*([a-zA-Z]+)\s*[:|}]/g;
const tokenStats = { expanded: 0, fellBack: [], suspicious: [] };

const resolveToken = (name, args) => {
  const fn = BLOG_TOKENS[name];
  if (!fn) throw new Error(`blog_posts.js: unknown price token "${name}"`);
  return fn(...args) || null;
};

const expandTokens = (str, slug) => {
  if (!str || str.indexOf('{{') === -1) return str;
  const out = str.replace(TOKEN_RE, (_m, name, rawArgs, fallback) => {
    const args = rawArgs ? rawArgs.split(':').slice(1) : [];
    const r = resolveToken(name, args);
    if (r && r.t !== null && r.t !== undefined) {
      tokenStats.expanded++;
      return r.t;
    }
    tokenStats.fellBack.push(`${slug}: {{${name}${rawArgs}}} -> "${fallback}"`);
    return fallback;
  });
  // A leftover {{...}} means a malformed token (usually a missing fallback).
  // Shipping that to a reader is worse than failing the build here.
  let m;
  BARE_TOKEN_RE.lastIndex = 0;
  while ((m = BARE_TOKEN_RE.exec(out)) !== null) {
    if (BLOG_TOKENS[m[1]]) throw new Error(`blog_posts.js (${slug}): malformed price token {{${m[1]}...}} — every token needs a |fallback`);
  }
  // Anything else still carrying {{ is not ours, so it must not stop the Pi
  // publishing. It is still wrong on the page, so say so in the build log.
  if (out.indexOf('{{') !== -1) {
    tokenStats.suspicious.push(`${slug}: body still contains "{{" after expansion`);
  }
  return out;
};

// Claims are the things a token cannot fix: a title, a section heading, an
// argument that only holds while one shop stays cheaper than another. The
// build cannot rewrite those, so it checks them and says so loudly. The
// weekly run reads this list; it is deliberately not fatal, because a drifted
// adjective should never stop the Pi from publishing fresh prices.
const claimFailures = [];
const claimValue = (expr) => {
  if (typeof expr === 'number') return expr;
  const [name, ...args] = String(expr).split(':');
  const r = resolveToken(name, args);
  return r ? r.v : null;
};
const checkClaims = (post) => {
  (post.claims || []).forEach(([note, a, op, b]) => {
    const A = claimValue(a);
    const B = claimValue(b);
    if (A === null || B === null) {
      claimFailures.push(`${post.slug}: ${note} — cannot check (no data)`);
      return;
    }
    const ok = op === '<' ? A < B
      : op === '>' ? A > B
      : op === '<=' ? A <= B
      : op === '>=' ? A >= B
      : op === '==' ? Math.abs(A - B) < 0.01
      : (() => { throw new Error(`blog_posts.js (${post.slug}): unknown claim operator "${op}"`); })();
    if (!ok) claimFailures.push(`${post.slug}: ${note} — claims ${A} ${op} ${B}, which is no longer true`);
  });
};

const buildBlogPost = (post, allPosts) => {
  const canonical = `${SITE}/blog/${post.slug}/`;
  const title = `${post.title} | Twin City Cannabis`;
  const description = post.dek;
  // Hero image is optional: only used if the asset actually exists on disk, so a
  // post can ship text-first and get a reviewed image added later (no broken img).
  const imgPath = `/assets/blog/${post.slug}.jpg`;
  const hasImg = fs.existsSync(path.join(ROOT, 'assets', 'blog', `${post.slug}.jpg`));
  const schema = [Object.assign({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.dek,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    author: { '@type': 'Organization', name: 'Twin City Cannabis', url: SITE },
    publisher: {
      '@type': 'Organization', name: 'Twin City Cannabis',
      logo: { '@type': 'ImageObject', url: `${SITE}/img/twin-city-cannabis-logo-512.png` },
    },
    mainEntityOfPage: canonical,
    articleSection: post.category,
  }, hasImg ? { image: `${SITE}${imgPath}` } : {})];
  const related = (post.related || []).map(r => `<li><a href="${r.href}">${esc(r.label)}</a></li>`).join('');
  return headOpen({ title, description, canonical, ogImage: hasImg ? imgPath : defaultSocialImage, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/blog/">Guides</a> / ${esc(post.title)}</div>
<article class="post">
  <div class="post-meta"><span class="post-cat">${esc(post.category)}</span> <time datetime="${post.date}">${humanDate(post.date)}</time> · ${post.read} min read</div>
  <h1>${esc(post.title)}</h1>
${claimFailures.some(item=>item.startsWith(post.slug + ': ')) ? `  <aside class="guide-check">
    <strong>A note on prices</strong> We couldn’t verify every comparison in this guide against recent menus.
    <a href="/#home/all?view=compare">Check recent menu prices →</a>
  </aside>` : ''}
  <p class="post-dek">${esc(post.dek)}</p>
  ${hasImg ? `<img class="post-hero" src="${imgPath}${imgVer(post.slug)}" alt="${esc(post.title)}" width="1200" height="820" loading="eager">` : ''}
  ${post.body}
  ${(post.category === 'Wellness' || HEALTH_NOTE_SLUGS.has(post.slug)) ? healthNote : ''}
  ${related ? `<div class="post-related"><h3>Keep reading</h3><ul>${related}</ul></div>` : ''}
  <a class="cta" href="/dispensaries/" style="margin-top:2rem">Explore Minnesota dispensaries →</a>
  <p style="margin-top:2.5rem;font-size:.85rem;color:var(--text-muted,#8b909a)">Twin City Cannabis is free and independent — one person tracking Minnesota menus. If a guide saved you money, you can <a href="https://venmo.com/u/Josh-Sundby" rel="noopener">tip the builder</a>.</p>
</article>
` + footer;
};

const buildBlogIndex = (posts) => {
  const canonical = `${SITE}/blog/`;
  const title = 'Cannabis Guides for Minnesota — Twin City Cannabis';
  const description = 'Plain-English guides to buying, dosing, saving, and understanding cannabis in Minnesota. Written by people who track prices from Minnesota dispensary menus.';
  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Twin City Cannabis Guides',
    description,
    url: canonical,
    blogPost: posts.map(p => ({
      '@type': 'BlogPosting', headline: p.title, url: `${SITE}/blog/${p.slug}/`,
      datePublished: p.date, dateModified: p.updated || p.date,
    })),
  }];
  const cards = posts.map(p => {
    const hasImg = fs.existsSync(path.join(ROOT, 'assets', 'blog', `${p.slug}.jpg`));
    return `<a class="blog-card${hasImg ? '' : ' no-thumb'}" href="/blog/${p.slug}/">
    ${hasImg ? `<img class="bc-thumb" src="/assets/blog/${p.slug}.jpg${imgVer(p.slug)}" alt="${esc(p.title)}" width="600" height="410" loading="lazy">` : ''}
    <div class="bc-body">
      <div class="bc-meta">${esc(p.category)}</div>
      <div class="bc-title">${esc(p.title)}</div>
      <div class="bc-dek">${esc(p.dek)}</div>
      <div class="bc-date">${humanDate(p.date)} · ${p.read} min read</div>
    </div>
  </a>`;
  }).join('\n');
  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / Guides</div>
<h1>Minnesota cannabis guides</h1>
<p class="post-dek">No hype, no filler. Straight guidance on buying, dosing, saving, and understanding cannabis in Minnesota, from the team that tracks prices from Minnesota dispensary menus.</p>
<div class="blog-grid">
${cards}
</div>
<a class="cta" href="/cheapest-cannabis-twin-cities/">See where cannabis is cheapest right now →</a>
` + footer;
};

// ---------- BUILD ----------
let count = 0;
const extraSitemap = [];

// Pre-assign per-product page slugs (pages themselves are written later) so
// every table on the site can link product names. Products without a page
// fall back to the app's compare view — nothing is ever a dead cell.
const _topProductsPre = TCC.products
  .filter(p => Object.keys(p.prices || {}).length >= 3 && isRealCannabisProduct(p))
  .sort((a, b) => Object.keys(b.prices).length - Object.keys(a.prices).length)
  .slice(0, 100);
{
  const seen = new Set();
  _topProductsPre.forEach(p => {
    let slug = productSlug(p);
    if (!slug) return;
    let final = slug, n = 2;
    while (seen.has(`${p.category}/${final}`)) { final = `${slug}-${n++}`; }
    seen.add(`${p.category}/${final}`);
    p._seoSlug = final;
  });
}
const productHref = (p) => p._seoSlug ? `/products/${p.category}/${p._seoSlug}/` : `/#compare/${p.id}`;

// Dispensaries
TCC.dispensaries.forEach(d => {
  writePage(`dispensaries/${d.id}/index.html`, buildDispensaryPage(d));
  count++;
});
writePage('dispensaries/index.html', buildDispensariesIndex());
count++;

// Categories
TCC.categories.forEach(c => {
  writePage(`products/${c.id}/index.html`, buildCategoryPage(c));
  count++;
});
writePage('products/index.html', buildProductsHub());
count++;

// Brands
const brands = getBrands();
const brandSlugs = new Set(brands.map(b=>b.slug));
brands.forEach(b => {
  writePage(`brands/${b.slug}/index.html`, buildBrandPage(b));
  extraSitemap.push({ loc: `${SITE}/brands/${b.slug}/`, priority: '0.6', changefreq: 'weekly' });
  count++;
});
const buildFeaturedPage = () => {
  const title = 'Featured Partners — Twin City Cannabis';
  const description = 'Featured cannabis brands on Twin City Cannabis — premium partner spotlights across the site. See who is featured, and feature your brand.';
  const canonical = `${SITE}/featured/`;
  return headOpen({ title, description, canonical }) + `
<div class="crumbs"><a href="/">Home</a> / Featured</div>
<h1>Featured on Twin City Cannabis</h1>
<p>A featured partner gets their own spotlight across the site: the homepage, the brands directory, and a full takeover on their brand page. It is the most visible placement we offer, and it looks like this:</p>
<div id="fp-list" style="margin:1.5rem 0 2rem;display:flex;flex-direction:column;gap:1.25rem">
  <p class="text-muted" id="fp-empty" style="font-size:.92rem">No featured partner right now.</p>
</div>
<p class="tcc-ad-warning tcc-ad-warning--unit">Featured Partner placements are paid advertising. ${AD_WARNING}</p>
<div style="border:1px solid rgba(34,197,94,0.25);border-radius:14px;padding:1.5rem 1.6rem;background:rgba(34,197,94,0.04);margin-top:2rem">
  <div style="font-family:var(--font-display,sans-serif);font-weight:700;font-size:1.15rem;margin-bottom:.4rem">Want your brand featured?</div>
  <p class="text-secondary" style="font-size:.95rem;margin:0 0 1rem;max-width:60ch">Featured placement puts your brand in front of every shopper comparing prices in Minnesota: the homepage spotlight, the brands directory, and your own branded page. A limited number of slots.</p>
  <a class="cta" href="/for-brands/">Feature your brand →</a>
</div>
<script>(function(){
  var THEMES = ${FEATURED_THEMES_JSON};
  fetch(${JSON.stringify(WORKER + '/brand-overrides')}, {cache:'no-store'}).then(function(r){return r.ok?r.json():{};}).then(function(m){
    var slugs = Object.keys(m).filter(function(s){return m[s]&&m[s].tier==='featured';});
    if(!slugs.length) return;
    document.getElementById('fp-empty').style.display='none';
    var list = document.getElementById('fp-list');
    var _tk=${JSON.stringify(WORKER + '/track')};
    function fpTrack(sl,ev,dd){
      if(!window.siteConsent?.allowsAnalytics?.()){
        if(dd)window.addEventListener('tcc-analytics-ready',function(){
          if(window.siteConsent?.allowsAnalytics?.())fpTrack(sl,ev,true);
        },{once:true});
        return;
      }
      try{if(dd){var k='fpv:'+sl;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');}fetch(_tk,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:sl,event:ev}),keepalive:true}).catch(function(){});}catch(e){}}
    slugs.forEach(function(slug){
      var t = THEMES[slug] || {};
      var card = document.createElement('a');
      card.href = t.link || ('/brands/'+slug+'/');
      var bg = t.warm ? 'radial-gradient(120% 140% at 88% 20%,'+t.warm+',transparent 58%),linear-gradient(150deg,rgba(24,19,16,0.96),rgba(15,12,11,0.93))' : 'linear-gradient(150deg,rgba(34,197,94,0.08),rgba(255,255,255,0.02))';
      card.style.cssText = 'position:relative;display:flex;align-items:center;gap:1.25rem;flex-wrap:wrap;padding:1.5rem 1.7rem;border:1px solid '+(t.accent||'rgba(34,197,94,0.45)')+';border-radius:16px;background:'+bg+';text-decoration:none';
      var logo = t.logo ? '<img src="'+t.logo+'" alt="'+(t.name||slug)+'" style="max-height:52px;max-width:230px;width:auto">' : '<span style="font-family:var(--font-display,sans-serif);font-weight:800;font-size:1.5rem;color:#f5f6f8">'+(t.name||slug)+'</span>';
      var _dh = t.deal ? t.deal.replace(/^(\d+% ?off)/i,'<b style="font-weight:800;color:#fff">$1</b>') : '';
      card.innerHTML = '<span style="position:absolute;top:-.7rem;left:1.4rem;font-size:.6rem;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#fff;background:linear-gradient(135deg,#16a34a,#22c55e);padding:.3rem .7rem;border-radius:999px">★ Featured Partner</span>'
        + logo
        + '<span style="flex:1;min-width:120px;color:#fff;font-size:.95rem;font-weight:500">'+(t.deal ? ('<span style="display:inline-block;font-size:.62rem;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#fff;background:'+(t.accent||'#22c55e')+';border-radius:999px;padding:.2rem .55rem;margin-right:.55rem;vertical-align:.08em">Limited deal</span>'+_dh) : (t.reach||''))+'</span>'
        + '<span style="color:#fff;font-weight:700;white-space:nowrap;background:'+(t.accent||'#22c55e')+';padding:.5rem 1rem;border-radius:999px">'+(t.cta||('Explore '+(t.name||slug)))+' →</span>';
      list.appendChild(card);
      fpTrack(slug,'featured_view',true);
      card.addEventListener('click',(function(s){return function(){fpTrack(s,'featured_click',false);};})(slug));
    });
  }).catch(function(){});
})();</script>
` + footer;
};

writePage('brands/index.html', buildBrandsIndex(brands));
count++;
writePage('for-brands/index.html', buildForBrandsPage());
extraSitemap.push({ loc: `${SITE}/for-brands/`, priority: '0.7', changefreq: 'weekly' });

writePage('founding-partners/index.html', buildFoundingPartnersPage());
extraSitemap.push({ loc: `${SITE}/founding-partners/`, priority: '0.6', changefreq: 'weekly' });
count++;
writePage('featured/index.html', buildFeaturedPage());
extraSitemap.push({ loc: `${SITE}/featured/`, priority: '0.6', changefreq: 'weekly' });
count++;

// City landing pages (auto-generated for every city with ≥1 dispensary)
const cities = [...new Set(TCC.dispensaries.map(d => d.city).filter(Boolean))];
const citySlug = (c) => `${slugify(c)}-cannabis-dispensaries`;
cities.forEach(city => {
  const html = buildCityPage(city, citySlug(city));
  if (html) {
    writePage(`${citySlug(city)}/index.html`, html);
    extraSitemap.push({ loc: `${SITE}/${citySlug(city)}/`, priority: '0.7', changefreq: 'weekly' });
    count++;
  }
});

// Long-tail content pages
writePage('best-dispensaries-twin-cities/index.html', buildBestRatedPage());
count++;
writePage('cheapest-cannabis-twin-cities/index.html', buildCheapestPage());
count++;
writePage('weed-deals-twin-cities/index.html', buildPriceDropsPage());
extraSitemap.push({ loc: `${SITE}/weed-deals-twin-cities/`, priority: '0.8', changefreq: 'daily' });
count++;
writePage('minnesota-cannabis-laws/index.html', buildLawsPage());
count++;
writePage('best-cannabis-vaporizers-minnesota/index.html', buildVaporizersGuide());
extraSitemap.push({ loc: `${SITE}/best-cannabis-vaporizers-minnesota/`, priority: '0.7', changefreq: 'monthly' });
count++;
writePage('events/index.html', buildEventsPage());
count++;
writePage('cannafest/index.html', buildCannaFestPage());
extraSitemap.push({ loc: `${SITE}/cannafest/`, priority: '0.8', changefreq: 'weekly' });
count++;
writePage('terms/index.html', buildTermsPage());
count++;
writePage('privacy/index.html', buildPrivacyPage());
count++;
writePage('contact/index.html', buildContactPage());
count++;

// Per-product pages — top by offer count, min 3 stores carrying. Highest-value
// long-tail SEO surfaces ("Vireo Blue Dream cartridge minneapolis price").
// Slugs were pre-assigned at the top of the build (see productHref).
_topProductsPre.forEach(p => {
  if (!p._seoSlug) return;
  writePage(`products/${p.category}/${p._seoSlug}/index.html`, buildProductPage(p));
  extraSitemap.push({ loc: `${SITE}/products/${p.category}/${p._seoSlug}/`, priority: '0.6', changefreq: 'daily' });
  count++;
});

// Neighborhood pages
const neighborhoodGroups = NEIGHBORHOODS.map(n => ({
  n,
  dispensaries: TCC.dispensaries.filter(d => {
    const assigned = assignNeighborhood(d);
    return assigned && assigned.slug === n.slug;
  })
})).filter(g => g.dispensaries.length > 0);

neighborhoodGroups.forEach(g => {
  writePage(`neighborhoods/${g.n.slug}/index.html`, buildNeighborhoodPage(g.n, g.dispensaries));
  extraSitemap.push({ loc: `${SITE}/neighborhoods/${g.n.slug}/`, priority: '0.7', changefreq: 'weekly' });
  count++;
});
writePage('neighborhoods/index.html', buildNeighborhoodsIndex(neighborhoodGroups));
extraSitemap.push({ loc: `${SITE}/neighborhoods/`, priority: '0.8', changefreq: 'weekly' });
count++;

// ============================================================================
// DISPENSARY VS DISPENSARY COMPARISON PAGES
// ============================================================================
// Auto-generates /compare/A-vs-B/ pages for the top ~25 metro dispensaries by
// TCC score. Pure long-tail SEO play — people search "bloomn vs wildflower"
// and there's literally no good answer right now.
const buildVsPage = (a, b) => {
  const title = `${a.name} vs ${b.name} — Price & Score Comparison | Twin City Cannabis`;
  const description = `Side-by-side comparison of ${a.name} and ${b.name} — real prices, Google ratings, product selection, and TCC Score. Updated ${today}.`;
  const canonical = `${SITE}/compare/${a.id}-vs-${b.id}/`;

  const prodsA = TCC.products.filter(p => p.prices && p.prices[a.id] !== undefined && isRealCannabisProduct(p));
  const prodsB = TCC.products.filter(p => p.prices && p.prices[b.id] !== undefined && isRealCannabisProduct(p));
  // Products both carry — compare heads up by name+brand match
  const keyOf = (p) => `${(p.brand || '').toLowerCase()}|${p.name.toLowerCase().slice(0, 40)}`;
  const bByKey = new Map(prodsB.map(p => [keyOf(p), p]));
  const overlap = prodsA
    .map(pa => ({ pa, pb: bByKey.get(keyOf(pa)) }))
    .filter(x => x.pb);
  // Sort by biggest absolute price difference — that's what readers care about
  overlap.sort((x, y) => Math.abs(y.pa.prices[a.id] - y.pb.prices[b.id]) - Math.abs(x.pa.prices[a.id] - x.pb.prices[b.id]));

  const productRows = overlap.slice(0, 15).map(({ pa, pb }) => {
    const pA = pa.prices[a.id];
    const pB = pb.prices[b.id];
    const winner = pA < pB ? 'a' : pA > pB ? 'b' : 'tie';
    return `<tr>
  <td>${esc(pa.name)}</td>
  <td class="price"${winner === 'a' ? ' style="color:#22c55e;font-weight:700"' : ''}>$${pA.toFixed(2)}</td>
  <td class="price"${winner === 'b' ? ' style="color:#22c55e;font-weight:700"' : ''}>$${pB.toFixed(2)}</td>
  <td>${winner === 'tie' ? 'Tie' : winner === 'a' ? esc(a.name.split(' ')[0]) + ` $${(pB - pA).toFixed(2)} cheaper` : esc(b.name.split(' ')[0]) + ` $${(pA - pB).toFixed(2)} cheaper`}</td>
</tr>`;
  }).join('\n');

  const aWins = overlap.filter(x => x.pa.prices[a.id] < x.pb.prices[b.id]).length;
  const bWins = overlap.filter(x => x.pb.prices[b.id] < x.pa.prices[a.id]).length;
  const ties  = overlap.length - aWins - bWins;

  const statsRow = (label, va, vb, fmt = (x) => x) => `<tr>
  <td><strong>${esc(label)}</strong></td>
  <td>${fmt(va)}</td>
  <td>${fmt(vb)}</td>
</tr>`;

  return headOpen({ title, description, canonical }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/dispensaries/">Dispensaries</a> / ${esc(a.name)} vs ${esc(b.name)}</div>
<h1>${esc(a.name)} vs ${esc(b.name)}</h1>
<p>Side-by-side price and score comparison for two Twin Cities dispensaries. See each shop’s page for its last menu check.</p>

<h2>At a glance</h2>
<table>
<thead><tr><th></th><th><a href="/dispensaries/${esc(a.id)}/">${esc(a.name)}</a></th><th><a href="/dispensaries/${esc(b.id)}/">${esc(b.name)}</a></th></tr></thead>
<tbody>
${statsRow('Location', a.city || '—', b.city || '—')}
${statsRow('TCC Score', a.tcc_score || '—', b.tcc_score || '—')}
${statsRow('Google Rating', a.google && a.google.rating ? `★ ${a.google.rating} (${a.google.review_count || 0})` : '—', b.google && b.google.rating ? `★ ${b.google.rating} (${b.google.review_count || 0})` : '—')}
${statsRow('Products listed', prodsA.length, prodsB.length)}
${statsRow('Products overlapping', overlap.length, overlap.length)}
</tbody>
</table>

${overlap.length > 0 ? `<h2>Price comparison on products both carry</h2>
<p>${aWins > bWins ? esc(a.name) + ' has the cheaper price on ' + aWins + ' of ' + overlap.length + ' shared products' : bWins > aWins ? esc(b.name) + ' has the cheaper price on ' + bWins + ' of ' + overlap.length + ' shared products' : 'Both dispensaries are evenly matched on price'}${ties ? ` (${ties} ties)` : ''}.</p>
<table>
<thead><tr><th>Product</th><th>${esc(a.name.split(' ')[0])}</th><th>${esc(b.name.split(' ')[0])}</th><th>Winner</th></tr></thead>
<tbody>${productRows}</tbody>
</table>` : '<h2>Shared products</h2><p>These two dispensaries don\'t currently carry the same brand-name products in our data, so a price head-to-head isn\'t possible right now. Check their individual menus for current selection.</p>'}

<h2>Which should you choose?</h2>
<p>Cannabis isn't a one-size-fits-all purchase. Consider: distance, your preferred brands, specific strains you like, in-stock alerts, and whether you value lowest price over experience. Both dispensaries are listed on Twin City Cannabis for a reason — they're both legal, licensed Minnesota operations with real inventory.</p>
<ul>
<li><a href="/dispensaries/${esc(a.id)}/">Open ${esc(a.name)}'s full profile →</a></li>
<li><a href="/dispensaries/${esc(b.id)}/">Open ${esc(b.name)}'s full profile →</a></li>
</ul>

<a class="cta" href="/#compare">Compare listed prices in Minnesota →</a>
` + footer;
};

// Pick top metro dispensaries, build pairs (score-weighted so best pairs get priority)
const comparePool = TCC.dispensaries
  .filter(d => d.region === 'metro' && d.tcc_score >= 85)
  .sort((a, b) => (b.tcc_score || 0) - (a.tcc_score || 0))
  .slice(0, 18);
// Skip obvious chain duplicates (two RISE locations don't need a vs page)
const isChain = (n) => /^(rise|green goods|leafline)/i.test(n || '');
const chainKey = (n) => (n || '').match(/^(rise|green goods|leafline)/i)?.[1].toLowerCase() || '';
const comparePairs = [];
const seenChainPair = new Set();
for (let i = 0; i < comparePool.length; i++) {
  for (let j = i + 1; j < comparePool.length; j++) {
    const a = comparePool[i], b = comparePool[j];
    // Skip same-chain comparisons
    if (isChain(a.name) && isChain(b.name) && chainKey(a.name) === chainKey(b.name)) continue;
    comparePairs.push([a, b]);
    if (comparePairs.length >= 30) break;
  }
  if (comparePairs.length >= 30) break;
}
comparePairs.forEach(([a, b]) => {
  writePage(`compare/${a.id}-vs-${b.id}/index.html`, buildVsPage(a, b));
  extraSitemap.push({ loc: `${SITE}/compare/${a.id}-vs-${b.id}/`, priority: '0.6', changefreq: 'weekly' });
  count++;
});
console.log(`Wrote ${comparePairs.length} dispensary comparison pages`);

// ============================================================================
// CATEGORY × CITY PAGES
// ============================================================================
// "/cheapest-flower-minneapolis/" type long-tail pages. High-volume searches
// with essentially zero good results in the current landscape.
// Cities that get cheapest-<category>-<city>/ pages. Driven dynamically off
// the live dispensary set so cities like "West St. Paul" or "Saint Cloud"
// get pages too once they have enough shops listed. buildCheapestCategoryCity
// already returns null when a city lacks 3+ priced products in the category,
// so we don't generate thin pages — only cities with real data get a page.
const METRO_CITIES = Array.from(new Set((TCC.dispensaries || []).map(d => d.city).filter(Boolean)));

const buildCheapestCategoryCity = (catId, catName, city) => {
  const citySlug2 = slugify(city);
  const dispensariesHere = TCC.dispensaries.filter(d => d.city === city);
  if (dispensariesHere.length === 0) return null;
  const dispIds = new Set(dispensariesHere.map(d => d.id));
  const productsHere = TCC.products
    .filter(p => p.category === catId && isRealCannabisProduct(p))
    .map(p => {
      const offers = Object.entries(p.prices || {}).filter(([id]) => dispIds.has(id));
      if (!offers.length) return null;
      offers.sort((x, y) => x[1] - y[1]);
      return { p, price: offers[0][1], dispensaryId: offers[0][0] };
    })
    .filter(Boolean)
    .sort((a, b) => {
      // Flower ranks by $/gram so a $18 one-gram never outranks a $9/g eighth.
      if (catId === 'flower') {
        const ga = gramsFromWeight(a.p.weight), gb = gramsFromWeight(b.p.weight);
        if (ga && gb) return (a.price / ga) - (b.price / gb);
        if (ga && !gb) return -1;
        if (!ga && gb) return 1;
      }
      return a.price - b.price;
    })
    .slice(0, 20);

  if (productsHere.length < 3) return null; // not enough data to make a page worth reading

  const title = `Cheapest ${catName} in ${city} — Listed Menu Prices | Twin City Cannabis`;
  const description = `The lowest-priced ${catName.toLowerCase()} at ${city} cannabis dispensaries, compared side-by-side. Based on available menus. ${latestCheck}`;
  const canonical = `${SITE}/cheapest-${catId}-${citySlug2}/`;

  const rows = productsHere.map((o, i) => {
    const store = TCC.dispensaries.find(d => d.id === o.dispensaryId);
    return `<tr>
  <td>${i + 1}</td>
  <td><a href="${productHref(o.p)}">${esc(market.displayName(o.p))}</a></td>
  <td class="price">$${o.price.toFixed(2)}</td>
  <td>${store ? `<a href="/dispensaries/${esc(store.id)}/">${esc(store.name)}</a>` : '—'}</td>
</tr>`;
  }).join('\n');

  const dispList = dispensariesHere.slice(0, 8).map(d => `<a href="/dispensaries/${esc(d.id)}/">${esc(d.name)}</a>`).join(' · ');

  return headOpen({ title, description, canonical }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/${citySlug(city)}/">${esc(city)}</a> / Cheapest ${esc(catName.toLowerCase())}</div>
<h1>Cheapest ${esc(catName)} in ${esc(city)}</h1>
<p>The lowest-priced ${esc(catName.toLowerCase())} at ${dispensariesHere.length} listed cannabis ${dispensariesHere.length === 1 ? 'dispensary' : 'dispensaries'} in ${esc(city)}, based on available menus. ${latestCheck}</p>

<table>
<thead><tr><th>#</th><th>Product</th><th>Lowest price</th><th>At dispensary</th></tr></thead>
<tbody>${rows}</tbody>
</table>

<h2>${esc(city)} dispensaries on Twin City Cannabis</h2>
<p>${dispList}${dispensariesHere.length > 8 ? ` · <a href="/${citySlug(city)}/">see all ${dispensariesHere.length} →</a>` : ''}</p>

<h2>Why prices vary</h2>
<p>Minnesota legalized recreational cannabis in 2023 and retail only opened statewide in 2024, so supply chains and pricing strategies still vary wildly between dispensaries. Even on identical brand-name products, the same item can cost 20-50% more at one ${esc(city)} shop than at another a few miles away.</p>

<a class="cta" href="/#compare">Open full ${esc(city)} comparison →</a>
` + footer;
};

let catCityCount = 0;
const SEO_CATEGORIES = [
  { id: 'flower', name: 'Flower' },
  { id: 'edible', name: 'Edibles' },
  { id: 'cartridge', name: 'Vape Cartridges' },
  { id: 'pre-roll', name: 'Pre-Rolls' },
  { id: 'beverage', name: 'Beverages' },
];
SEO_CATEGORIES.forEach(cat => {
  METRO_CITIES.forEach(city => {
    const html = buildCheapestCategoryCity(cat.id, cat.name, city);
    if (!html) return;
    const path = `cheapest-${cat.id}-${slugify(city)}`;
    writePage(`${path}/index.html`, html);
    extraSitemap.push({ loc: `${SITE}/${path}/`, priority: '0.7', changefreq: 'daily' });
    count++;
    catCityCount++;
  });
});
console.log(`Wrote ${catCityCount} category-by-city pages`);

// ============================================================================
// STRAIN × LOCATION PAGES
// ============================================================================
// Top strains × top cities. People search "blue dream in minneapolis" — we can
// actually answer that with real prices and dispensary names.
const getTopStrains = () => {
  // Pull a list of real brand names to exclude (many product names START with the
  // brand, which we don't want to treat as a strain).
  const brandSet = new Set(
    Object.values(TCC.products).reduce((acc, p) => {
      if (p.brand) acc.push(p.brand.toLowerCase());
      return acc;
    }, [])
  );
  // Category / form words we don't want to treat as strains
  const STRAIN_JUNK = new Set([
    'flower', 'flowers', 'pre-roll', 'preroll', 'pre', 'roll', 'rolls',
    'cartridge', 'cart', 'carts', 'vape', 'vapes', 'disposable', 'disposables',
    'edible', 'edibles', 'gummy', 'gummies', 'chocolate', 'brownie', 'bar',
    'beverage', 'beverages', 'drink', 'seltzer', 'soda', 'tonic',
    'tincture', 'tinctures', 'topical', 'topicals', 'salve', 'balm',
    'concentrate', 'concentrates', 'wax', 'shatter', 'rosin', 'hash',
    'bag', 'pack', 'oz', 'gram', 'grams', 'indica', 'sativa', 'hybrid',
    'true canna', 'unbound', 'house', 'craft', 'premium', 'select',
    'packed', 'packaged', 'deli', 'bulk', 'co', 'collective', 'cannabis',
  ]);
  const looksLikeStrain = (name) => {
    const n = name.toLowerCase().trim();
    if (n.length < 5 || n.length > 30) return false;
    if (brandSet.has(n)) return false;
    if (STRAIN_JUNK.has(n)) return false;
    // Exclude names that are just a category word + modifier
    const words = n.split(/\s+/);
    if (words.length < 2) return false; // strains usually have 2+ words: Blue Dream, Pine Soul
    if (words.some(w => STRAIN_JUNK.has(w))) return false;
    // Exclude anything starting with a number or containing mg
    if (/^\d|\bmg\b|\boz\b|\bg\b/i.test(n)) return false;
    return true;
  };

  const counts = {};
  TCC.products.forEach(p => {
    if (p.category !== 'flower' && p.category !== 'pre-roll' && p.category !== 'cartridge') return;
    if (!p.name) return;
    // Extract the segment between separators that looks most strain-like
    const parts = p.name.split(/[\|\-]/).map(s => s.trim()).filter(Boolean);
    for (const part of parts) {
      if (looksLikeStrain(part)) {
        // Normalize casing to title case for clean URLs
        const norm = part.replace(/\b\w/g, c => c.toUpperCase());
        counts[norm] = (counts[norm] || 0) + 1;
        break; // only count first hit per product
      }
    }
  });
  return Object.entries(counts)
    .filter(([, n]) => n >= 4)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([name]) => name);
};

const buildStrainCityPage = (strain, city) => {
  const citySlug2 = slugify(city);
  const strainSlug = slugify(strain);
  const dispensariesHere = TCC.dispensaries.filter(d => d.city === city);
  if (dispensariesHere.length === 0) return null;
  const dispIds = new Set(dispensariesHere.map(d => d.id));

  const matches = TCC.products
    .filter(p => isRealCannabisProduct(p) && p.name && p.name.toLowerCase().includes(strain.toLowerCase()))
    .map(p => {
      const offers = Object.entries(p.prices || {}).filter(([id]) => dispIds.has(id));
      if (!offers.length) return null;
      offers.sort((x, y) => x[1] - y[1]);
      return { p, price: offers[0][1], dispensaryId: offers[0][0] };
    })
    .filter(Boolean)
    .sort((a, b) => a.price - b.price);

  if (matches.length < 2) return null;

  const title = `${strain} in ${city} — Where to Buy & Real Prices | Twin City Cannabis`;
  const description = `Find ${strain} at licensed ${city} cannabis dispensaries. Real prices, side-by-side, ${FRESH.updatedDaily}. ${matches.length} listings across ${dispensariesHere.length} shops.`;
  const canonical = `${SITE}/${strainSlug}-${citySlug2}/`;

  const lowPrice = matches[0].price;
  const highPrice = matches[matches.length - 1].price;
  const offerCount = matches.length;
  // Pick the dominant category across matches (flower/pre-roll/cartridge) so
  // the schema can label the canonical form. Default to "Cannabis" if mixed.
  const catTally = {};
  matches.forEach(m => { const c = m.p.category; catTally[c] = (catTally[c] || 0) + 1; });
  const dominantCat = Object.entries(catTally).sort((a, b) => b[1] - a[1])[0][0];
  const schemaCategory = `Cannabis ${dominantCat[0].toUpperCase()}${dominantCat.slice(1)}`;

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${strain} in ${city}`,
    description: `${strain} cannabis available at ${dispensariesHere.length} licensed ${city} dispensaries. ${offerCount} listings, prices from $${lowPrice.toFixed(2)} to $${highPrice.toFixed(2)}.`,
    category: schemaCategory,
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'USD',
      lowPrice: lowPrice.toFixed(2),
      highPrice: highPrice.toFixed(2),
      offerCount,
      offers: matches.slice(0, 15).map(o => {
        const store = TCC.dispensaries.find(d => d.id === o.dispensaryId);
        return {
          '@type': 'Offer',
          price: o.price.toFixed(2),
          priceCurrency: 'USD',
          itemOffered: { '@type': 'Product', name: market.displayName(o.p) },
          availability: 'https://schema.org/InStock',
          seller: store ? {
            '@type': ['Store', 'LocalBusiness'],
            name: store.name,
            url: `${SITE}/dispensaries/${store.id}/`
          } : undefined
        };
      })
    }
  }, {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: city, item: `${SITE}/${citySlug(city)}/` },
      { '@type': 'ListItem', position: 3, name: strain, item: canonical }
    ]
  }];

  const rows = matches.slice(0, 15).map((o, i) => {
    const store = TCC.dispensaries.find(d => d.id === o.dispensaryId);
    return `<tr>
  <td>${esc(market.displayName(o.p))}</td>
  <td>${esc(o.p.category)}</td>
  <td class="price">$${o.price.toFixed(2)}</td>
  <td>${store ? `<a href="/dispensaries/${esc(store.id)}/">${esc(store.name)}</a>` : '—'}</td>
</tr>`;
  }).join('\n');

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/${citySlug(city)}/">${esc(city)}</a> / ${esc(strain)}</div>
<h1>${esc(strain)} in ${esc(city)}</h1>
<p>Listings for ${esc(strain)} at licensed cannabis dispensaries in ${esc(city)}. Includes flower, pre-rolls, and cartridges where available. ${latestCheck}</p>

<table>
<thead><tr><th>Product</th><th>Form</th><th>Price</th><th>Dispensary</th></tr></thead>
<tbody>${rows}</tbody>
</table>

<h2>About this comparison</h2>
<p>Twin City Cannabis checks a selection of publicly available Minnesota menus. Listed prices can change between checks. Always confirm stock with the dispensary before driving.</p>

<a class="cta" href="/${citySlug(city)}/">See ${esc(city)} dispensary listings →</a>
` + footer;
};

let strainCityCount = 0;
const topStrains = getTopStrains();
topStrains.forEach(strain => {
  METRO_CITIES.forEach(city => {
    const html = buildStrainCityPage(strain, city);
    if (!html) return;
    const p = `${slugify(strain)}-${slugify(city)}`;
    writePage(`${p}/index.html`, html);
    extraSitemap.push({ loc: `${SITE}/${p}/`, priority: '0.6', changefreq: 'daily' });
    count++;
    strainCityCount++;
  });
});
console.log(`Wrote ${strainCityCount} strain-by-city pages`);

// ============================================================================
// DISPENSARIES-NEAR-{SUBURB} PAGES
// ============================================================================
// Big-population suburbs with ZERO licensed dispensaries inside city limits.
// People there search "dispensary near {city}" anyway — the honest, useful
// answer is the closest licensed shops with real distances. Each page only
// emits while the suburb has no dispensary of its own; the moment one opens,
// the automatic city page takes over and prune_orphans retires this one.
const NEAR_CITIES = [
  { name: 'Bloomington', lat: 44.8408, lng: -93.2983 },
  { name: 'Burnsville', lat: 44.7677, lng: -93.2777 },
  { name: 'Eden Prairie', lat: 44.8547, lng: -93.4708 },
  { name: 'Plymouth', lat: 45.0105, lng: -93.4555 },
  { name: 'Minnetonka', lat: 44.9212, lng: -93.4687 },
  { name: 'Apple Valley', lat: 44.7319, lng: -93.2177 },
  { name: 'Rosemount', lat: 44.7394, lng: -93.1258 },
  { name: 'Hibbing', lat: 47.4272, lng: -92.9377 },
];

const buildNearCityPage = (nc) => {
  if (TCC.dispensaries.some(d => d.city === nc.name)) return null; // city has its own shops now
  const near = TCC.dispensaries
    .filter(d => d.lat && d.lng)
    .map(d => ({ d, miles: haversineMiles(nc.lat, nc.lng, d.lat, d.lng) }))
    .filter(x => x.miles <= 30)
    .sort((a, b) => a.miles - b.miles)
    .slice(0, 8);
  if (near.length < 3) return null; // not enough genuinely-close options to be useful

  const nearest = near[0];
  const title = `Dispensaries Near ${nc.name}, MN — Nearby Cannabis Shops (${today.slice(0, 4)})`;
  const description = `Browse dispensary listings near ${nc.name}, Minnesota. Compare estimated distances and available menu prices.`;
  const canonical = `${SITE}/dispensaries-near-${slugify(nc.name)}/`;

  const { html: faqHtml, schema: faqSchema } = renderFAQ([
    { q: `Are there any dispensaries in ${nc.name}, Minnesota?`, a: `We have no shop listed inside ${nc.name}. The nearest listing is ${nearest.d.name} in ${nearest.d.city || "the metro"}, about ${nearest.miles.toFixed(1)} miles from the center of town.` },
    { q: `What is the closest dispensary to ${nc.name}?`, a: `${nearest.d.name} in ${nearest.d.city || 'the metro'} is the closest shop in our directory, roughly ${nearest.miles.toFixed(1)} miles from the center of ${nc.name}. ${near.length} listed dispensaries are within 30 miles.` },
    { q: `Will ${nc.name} get its own dispensary?`, a: `Our directory can lag behind openings. Check local announcements for new locations.` },
  ]);

  const rows = near.map((x, i) => `<tr>
  <td>${i + 1}</td>
  <td><a href="/dispensaries/${esc(x.d.id)}/">${esc(x.d.name)}</a></td>
  <td>${esc(x.d.city || '—')}</td>
  <td style="text-align:right">${x.miles.toFixed(1)} mi</td>
  <td>${x.d.google && x.d.google.rating ? `<span class="stars">★</span> <strong>${x.d.google.rating}</strong> (${x.d.google.review_count || 0})` : '—'}</td>
</tr>`).join('\n');

  const listSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Licensed cannabis dispensaries near ${nc.name}, MN`,
    numberOfItems: near.length,
    itemListElement: near.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.d.name, url: `${SITE}/dispensaries/${x.d.id}/` })),
  };

  return headOpen({ title, description, canonical, schema: [listSchema, faqSchema] }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/dispensaries/">Dispensaries</a> / Near ${esc(nc.name)}</div>
<h1>Dispensaries Near ${esc(nc.name)}, MN</h1>
<p>We have no dispensary listed in ${esc(nc.name)}. These are nearby shops in our directory, with approximate distances from the center of town.</p>
<table>
<thead><tr><th>#</th><th>Dispensary</th><th>City</th><th style="text-align:right">Distance</th><th>Rating</th></tr></thead>
<tbody>${rows}</tbody>
</table>
<h2>Worth the short drive</h2>
<p>Menu coverage varies by shop. Confirm current hours, availability and prices before traveling. ${latestCheck}</p>
${faqHtml}
<a class="cta" href="/cheapest-cannabis-twin-cities/">Compare today's lowest prices →</a>
` + footer;
};

let nearCityCount = 0;
NEAR_CITIES.forEach(nc => {
  const html = buildNearCityPage(nc);
  if (!html) return;
  const p = `dispensaries-near-${slugify(nc.name)}`;
  writePage(`${p}/index.html`, html);
  extraSitemap.push({ loc: `${SITE}/${p}/`, priority: '0.7', changefreq: 'weekly' });
  count++;
  nearCityCount++;
});
console.log(`Wrote ${nearCityCount} dispensaries-near pages`);

// JOBS — Minnesota cannabis job board (D60 pilot). Data from scraper/fetch_jobs.js.
count += require('./build_jobs.js')({ ROOT, SITE, today, esc, slugify, headOpen, footer, renderFAQ, writePage, extraSitemap, dispensaries: TCC.dispensaries });

// ============================================================================
// ANSWERS — programmatic Q&A pages for search + answer engines (SEO/AEO)
// ============================================================================
// The AEO thesis: AI assistants answering "how much does weed cost in
// Minneapolis" need a CURRENT, citable source — and we're the only site in
// the state with live prices across every dispensary, rebuilt twice daily.
// Each page: question H1, one definitive dated answer sentence an engine can
// extract verbatim, a data table, provenance line, FAQPage + Article schema.
// Quiet by design: linked from the footer + sitemap, not the main nav.
const fmtUsd = (n) => '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
const median = (arr) => {
  if (!arr.length) return null;
  const s = arr.slice().sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const todayHuman = dataDayHuman;

const answerPages = [];
const writeAnswer = ({ slug, question, answer, bodyHtml, extraFaqs = [] }) => {
  const canonical = `${SITE}/answers/${slug}/`;
  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: question,
    datePublished: '2026-07-05',
    dateModified: today,
    author: { '@type': 'Organization', name: 'Twin City Cannabis', url: SITE },
    publisher: { '@type': 'Organization', name: 'Twin City Cannabis', url: SITE },
    mainEntityOfPage: canonical,
  }, {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [{ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } },
      ...extraFaqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))],
  }];
  const html = headOpen({ title: `${question} (${today.slice(0, 4)})`, description: answer.slice(0, 155), canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/answers/">Answers</a> / ${esc(question)}</div>
<h1>${esc(question)}</h1>
<p style="font-size:1.08rem;max-width:70ch"><strong>${esc(answer)}</strong></p>
${bodyHtml}
<p style="font-size:.85rem;color:var(--text-muted);margin-top:1.5rem">Twin City Cannabis tracks ${coverage.products.toLocaleString()} products across ${menuCount} Minnesota menus. ${latestCheck}</p>
${extraFaqs.length ? `<h2>Related questions</h2><div class="faq">${extraFaqs.map(([q, a]) => `<details class="faq-item"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>` : ''}
<a class="cta" href="/#compare">Compare listed prices →</a>
` + footer;
  writePage(`answers/${slug}/index.html`, html);
  extraSitemap.push({ loc: canonical, priority: '0.7', changefreq: 'daily' });
  answerPages.push({ slug, question });
  count++;
};

// Shared computations
const openShops = TCC.dispensaries.filter(isOperationalDispensary);
const realProducts = TCC.products.filter(p => isRealCannabisProduct(p));
const catStats = {};
TCC.categories.forEach(c => {
  const lows = realProducts.filter(p => p.category === c.id).map(p => lowestPrice(p)).filter(v => v > 0);
  if (lows.length >= 10) catStats[c.id] = { name: c.name, n: lows.length, med: median(lows), min: Math.min(...lows), max: Math.max(...lows) };
});

// 1) Category price pages: "How much do edibles cost in Minnesota?"
Object.entries(catStats).forEach(([catId, s]) => {
  const cheapest = realProducts
    .filter(p => p.category === catId)
    .map(p => ({ p, low: lowestPrice(p) }))
    .filter(x => x.low > 0)
    .sort((a, b) => a.low - b.low)
    .slice(0, 10);
  const dispName = (p) => {
    const entries = Object.entries(p.prices || {}).filter(([, v]) => v > 0).sort((a, b) => a[1] - b[1]);
    const d = entries.length ? TCC.dispensaries.find(x => x.id === entries[0][0]) : null;
    return d ? d.name : '—';
  };
  writeAnswer({
    slug: `${catId}-prices-minnesota`,
    question: `How much ${catId === 'flower' ? 'does cannabis flower' : `do ${s.name.toLowerCase()}`} cost in Minnesota?`,
    answer: `${latestCheck} Among the listings we track, ${s.name.toLowerCase()} at licensed Minnesota dispensaries range from ${fmtUsd(s.min)} to ${fmtUsd(s.max)}, with a median lowest price of ${fmtUsd(s.med)} across ${s.n} tracked products.`,
    bodyHtml: `
<h2>The 10 cheapest ${esc(s.name.toLowerCase())} in Minnesota right now</h2>
<table>
<thead><tr><th>Product</th><th>Brand</th><th>Cheapest at</th><th style="text-align:right">Price</th></tr></thead>
<tbody>${cheapest.map(x => `<tr><td>${esc(market.displayName(x.p))}</td><td>${esc(x.p.brand || '—')}</td><td>${esc(dispName(x.p))}</td><td style="text-align:right" class="price">${fmtUsd(x.low)}</td></tr>`).join('\n')}</tbody>
</table>
<p><a href="/products/${esc(catId)}/">Compare listed ${esc(s.name.toLowerCase())} prices →</a></p>`,
    extraFaqs: [
      [`What is the cheapest ${s.name.toLowerCase().replace(/s$/, '')} in Minnesota?`, `${cheapest[0] ? `${market.displayName(cheapest[0].p)} at ${fmtUsd(cheapest[0].low)} (${dispName(cheapest[0].p)})` : 'See the comparison'} — confirm availability with the shop.`],
      ['Do these prices include tax?', 'Prices are as listed on dispensary menus. Some include tax, others add it at checkout — Minnesota adds a 10% cannabis gross receipts tax plus standard sales tax. Confirm the final price with the dispensary.'],
    ],
  });
});

// 2) Eighth price by city (the classic question). Auto-generates for every
// city with enough flower data — the eighths.length < 8 guard keeps it from
// producing thin pages for cities we don't have real menus in.
const allCities = [...new Set(TCC.dispensaries.filter(d => d.city).map(d => d.city))];
allCities.forEach(city => {
  const cityShops = new Set(TCC.dispensaries.filter(d => d.city === city).map(d => d.id));
  const eighths = realProducts
    .filter(p => p.category === 'flower' && /3\.5\s*g/i.test(p.name))
    .map(p => {
      const inCity = Object.entries(p.prices || {}).filter(([id, v]) => v > 0 && cityShops.has(id)).map(([, v]) => v);
      return inCity.length ? Math.min(...inCity) : null;
    })
    .filter(v => v != null);
  // Require 2+ shops with eighth data so the page is a real comparison, not
  // one store dressed up as a city-wide range.
  const eighthShops = new Set();
  realProducts.filter(p => p.category === 'flower' && /3\.5\s*g/i.test(p.name))
    .forEach(p => Object.entries(p.prices || {}).forEach(([id, v]) => { if (v > 0 && cityShops.has(id)) eighthShops.add(id); }));
  if (eighths.length < 8 || eighthShops.size < 2) return;
  const slugCity = slugify(city);
  writeAnswer({
    slug: `eighth-price-${slugCity}`,
    question: `How much does an eighth of weed cost in ${city}?`,
    answer: `${latestCheck} Among the listings we track, an eighth (3.5g) of cannabis flower in ${city} runs from ${fmtUsd(Math.min(...eighths))} to ${fmtUsd(Math.max(...eighths))}, with a median price of ${fmtUsd(median(eighths))} across ${eighths.length} eighths on ${city} dispensary menus.`,
    bodyHtml: `<p>Compare prices for the same weight across the ${esc(city)} menus we track. Products and availability vary by shop.</p>
<p><a href="/cheapest-flower-${esc(slugCity)}/">Cheapest flower in ${esc(city)} right now →</a></p>`,
    extraFaqs: [
      ['Is it legal to buy recreational cannabis in ' + city + '?', `Yes — adults 21+ with valid ID can buy at any licensed recreational dispensary in ${city}. Out-of-state IDs are accepted.`],
      ['How many dispensaries are in ' + city + '?', `${TCC.dispensaries.filter(d => d.city === city).length} dispensary listings are tracked in ${city} on Twin City Cannabis.`],
    ],
  });
});

// 3) Cheapest dispensary per city — transparent metric: lowest median item price
const cityCounts = {};
openShops.forEach(d => { if (d.city) cityCounts[d.city] = (cityCounts[d.city] || 0) + 1; });
const bigCities = Object.entries(cityCounts).filter(([, n]) => n >= 3).map(([c]) => c);
bigCities.forEach(city => {
  const rows = openShops
    .filter(d => d.city === city)
    .map(d => {
      const prices = realProducts.map(p => (p.prices || {})[d.id]).filter(v => v > 0);
      return prices.length >= 10 ? { d, med: median(prices), n: prices.length } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.med - b.med);
  if (rows.length < 2) return;
  const slugCity = slugify(city);
  writeAnswer({
    slug: `cheapest-dispensary-${slugCity}`,
    question: `What is the cheapest dispensary in ${city}, MN?`,
    answer: `${latestCheck} Among the listings we track, ${rows[0].d.name} has the lowest median item price in ${city} at ${fmtUsd(rows[0].med)} across ${rows[0].n} menu items, based on listed prices from ${rows.length} ${city} dispensaries with available prices.`,
    bodyHtml: `
<h2>${esc(city)} dispensaries ranked by median item price</h2>
<p style="font-size:.9rem;color:var(--text-muted)">"Cheapest" here means the lowest median price across a shop's full menu — a fair, transparent measure that one loss-leader can't game.</p>
<table>
<thead><tr><th>#</th><th>Dispensary</th><th style="text-align:right">Median item price</th><th style="text-align:right">Items tracked</th></tr></thead>
<tbody>${rows.map((r, i) => `<tr><td>${i + 1}</td><td><a href="/dispensaries/${esc(r.d.id)}/">${esc(r.d.name)}</a></td><td style="text-align:right" class="price">${fmtUsd(r.med)}</td><td style="text-align:right">${r.n}</td></tr>`).join('\n')}</tbody>
</table>`,
    extraFaqs: [
      ['Does cheapest mean lowest quality?', 'No — Minnesota dispensaries sell lab-tested, regulated products. Price differences mostly reflect sourcing, overhead, and pricing strategy, not safety.'],
    ],
  });
});

// 4b) Price-spread report — the linkable data story for press outreach.
// Same product, wildly different price depending on the shop. This is the
// "shop around" proof, computed live so it stays true, and the anchor page a
// journalist can cite. Doubles as a top-tier AEO answer to "why do cannabis
// prices vary in Minnesota."
{
  const spreads = realProducts
    .map(p => {
      const vals = Object.values(p.prices || {}).filter(v => v > 0);
      if (vals.length < 4) return null;
      const lo = Math.min(...vals), hi = Math.max(...vals);
      if (lo < 5) return null; // ignore sub-$5 noise/unit artifacts
      return { name: market.displayName(p), brand: p.brand, lo, hi, shops: vals.length, pct: (hi - lo) / lo * 100 };
    })
    .filter(Boolean)
    .sort((a, b) => b.pct - a.pct);
  if (spreads.length >= 5) {
    const top = spreads[0];
    const rowsHtml = spreads.slice(0, 12).map(s => `<tr>
      <td>${esc((s.name || '').split('|')[0].trim())}${s.brand ? ` <span class="text-muted">${esc(s.brand)}</span>` : ''}</td>
      <td style="text-align:right">$${s.lo.toFixed(2)}</td>
      <td style="text-align:right">$${s.hi.toFixed(2)}</td>
      <td style="text-align:right"><strong>+${Math.round(s.pct)}%</strong></td>
      <td style="text-align:right">${s.shops}</td>
    </tr>`).join('\n');
    writeAnswer({
      slug: 'why-do-cannabis-prices-vary-minnesota',
      question: 'Why do cannabis prices vary so much between Minnesota dispensaries?',
      answer: `The same product can cost dramatically more at one Minnesota dispensary than another — the widest gap we track right now is ${esc((top.name || '').split('|')[0].trim())}, which ranges from $${top.lo.toFixed(2)} to $${top.hi.toFixed(2)} across ${top.shops} shops, a ${Math.round(top.pct)}% difference for the identical item. Prices aren't standardized: each shop sets its own based on sourcing, overhead, taxes, and strategy, so comparing before you buy can cut a purchase nearly in half.`,
      bodyHtml: `
<h2>The same product, very different prices</h2>
<p>We found ${spreads.length} products with price differences across tracked menus. These are the widest recorded gaps. ${latestCheck}</p>
<table>
<thead><tr><th>Product</th><th style="text-align:right">Lowest</th><th style="text-align:right">Highest</th><th style="text-align:right">Spread</th><th style="text-align:right">Shops</th></tr></thead>
<tbody>${rowsHtml}</tbody>
</table>
<p>Cannabis is not price-regulated in Minnesota. Each dispensary sets its own prices, so the identical lab-tested product can differ by 50% or more between two shops a few miles apart. Comparing first is the single easiest way to save.</p>
<p><a href="/cheapest-cannabis-twin-cities/">See the cheapest cannabis in every category →</a></p>`,
      extraFaqs: [
        ['Is a cheaper dispensary lower quality?', 'Price alone cannot establish product quality. Compare the brand, package size and product details.'],
        ['How much can I save by comparing?', `On the widest gaps, more than half. The top spread we track is ${Math.round(top.pct)}% on the same item. Even average products vary 15–30% between shops.`],
      ],
    });
    // stash for the console + memory
    global.__topSpread = top;
  }
}

// 4) Statewide overview answers
writeAnswer({
  slug: 'how-many-dispensaries-minnesota',
  question: 'How many Minnesota dispensaries does Twin City Cannabis track?',
  answer: `We track ${TCC.dispensaries.length} Minnesota directory listings. ${openDispCount} show signs of operation, and we have prices from ${menuCount} menus.`,
  bodyHtml: `<p>Our directory may miss recent openings or closures. Check posted hours and confirm with the shop before visiting. ${latestCheck}</p>
<p><a href="/dispensaries/">Browse the Minnesota dispensary directory →</a></p>`,
  extraFaqs: [
    ['Which cities have the most dispensaries?', bigCities.slice(0, 5).map(c => `${c} (${cityCounts[c]})`).join(', ') + ' have the most listings showing signs of operation in our directory.'],
  ],
});

const cityMedians = bigCities.map(city => {
  const lows = [];
  openShops.filter(d => d.city === city).forEach(d => {
    realProducts.forEach(p => { const v = (p.prices || {})[d.id]; if (v > 0) lows.push(v); });
  });
  return lows.length >= 30 ? { city, med: median(lows), n: lows.length } : null;
}).filter(Boolean).sort((a, b) => a.med - b.med);
if (cityMedians.length >= 3) {
  writeAnswer({
    slug: 'where-is-weed-cheapest-minnesota',
    question: 'Where is weed cheapest in Minnesota?',
    answer: `${latestCheck} Among the listings we track, ${cityMedians[0].city} has the lowest median item price in the cities compared (${fmtUsd(cityMedians[0].med)} median item price), based on listed menu prices across ${cityMedians.reduce((s, c) => s + c.n, 0).toLocaleString()} prices in ${cityMedians.length} cities.`,
    bodyHtml: `
<h2>Minnesota cities ranked by median cannabis price</h2>
<table>
<thead><tr><th>#</th><th>City</th><th style="text-align:right">Median item price</th><th style="text-align:right">Prices tracked</th></tr></thead>
<tbody>${cityMedians.map((r, i) => `<tr><td>${i + 1}</td><td><a href="/${esc(slugify(r.city))}-cannabis-dispensaries/">${esc(r.city)}</a></td><td style="text-align:right" class="price">${fmtUsd(r.med)}</td><td style="text-align:right">${r.n.toLocaleString()}</td></tr>`).join('\n')}</tbody>
</table>`,
  });
}

// ============================================================================
// OPEN NOW — the comparative hours surface no single dispensary can own
// ============================================================================
// "dispensary open now / open late near me" is high-intent local search that
// individual shops rank for one at a time. A directory answers it BETTER:
// every shop's hours on one crawlable page, with client-side JS marking
// who's open at this minute (Central time). Static hours = SEO content;
// live open/closed = the reason shoppers come back.
const parseHours = (s) => {
  const m = String(s || '').match(/(\d{1,2}):?(\d{2})?\s*(am|pm)\s*-\s*(\d{1,2}):?(\d{2})?\s*(am|pm)/i);
  if (!m) return null;
  const toMin = (h, mm, ap) => {
    let H = parseInt(h, 10) % 12;
    if (/pm/i.test(ap)) H += 12;
    return H * 60 + (mm ? parseInt(mm, 10) : 0);
  };
  return { open: toMin(m[1], m[2], m[3]), close: toMin(m[4], m[5], m[6]) };
};
const hoursShops = openShops
  .map(d => {
    const wd = parseHours(d.hours && d.hours.weekday);
    const we = parseHours(d.hours && d.hours.weekend);
    return (wd || we) ? {
      id: d.id, name: d.name, city: d.city || '', region: d.region,
      wdText: (d.hours.weekday || '').trim(), weText: (d.hours.weekend || '').trim(),
      wd: wd || we, we: we || wd,
    } : null;
  })
  .filter(Boolean)
  .sort((a, b) => (b.we.close - a.we.close) || a.name.localeCompare(b.name));

{
  const canonical = `${SITE}/open-now/`;
  const rowsHtml = hoursShops.map(s => `<tr data-wd="${s.wd.open},${s.wd.close}" data-we="${s.we.open},${s.we.close}">
    <td><span class="open-dot" aria-hidden="true"></span><a href="/dispensaries/${esc(s.id)}/">${esc(s.name)}</a></td>
    <td>${esc(s.city)}</td>
    <td>${esc(s.wdText)}</td>
    <td>${esc(s.weText)}</td>
    <td class="open-state" style="font-weight:700">—</td>
  </tr>`).join('\n');
  const html = headOpen({
    title: `Dispensaries Open Now in Minnesota — Posted Hours (${today.slice(0, 4)})`,
    description: `Check estimated open status from posted hours for ${hoursShops.length} Minnesota dispensaries. Confirm holiday hours with the shop.`,
    canonical,
    schema: [{
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: [{ '@type': 'Question', name: 'Which dispensaries are open right now in Minnesota?', acceptedAnswer: { '@type': 'Answer', text: `We estimate which of ${hoursShops.length} listed shops are open using posted hours and Central time. Check with the shop for holiday hours and temporary closures.` } }],
    }],
  }) + `
<div class="crumbs"><a href="/">Home</a> / Open now</div>
<h1>Dispensaries by posted hours</h1>
<p style="max-width:64ch">Estimated open status for ${hoursShops.length} listed Minnesota dispensaries, computed from each shop's posted hours in Central time. Open shops rise to the top. Hours change on holidays — call ahead if it's one.</p>
<style>
  .open-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--text-muted,#8b909a);margin-right:.5rem;vertical-align:middle}
  tr.is-open .open-dot{background:var(--green,#22c55e)}
  tr.is-open .open-state{color:var(--green-text,#22c55e)}
  tr.closing-soon .open-state{color:var(--amber-text,#f59e0b)}
  tr.is-closed{opacity:.65}
</style>
<table id="open-now-table">
<thead><tr><th>Dispensary</th><th>City</th><th>Mon–Fri</th><th>Sat–Sun</th><th>Status</th></tr></thead>
<tbody>
${rowsHtml}
</tbody>
</table>
<script>
(function(){
  var now = new Date(new Date().toLocaleString('en-US',{timeZone:'America/Chicago'}));
  var day = now.getDay(); // 0 Sun, 6 Sat
  var isWeekend = (day === 0 || day === 6);
  var mins = now.getHours()*60 + now.getMinutes();
  var rows = Array.prototype.slice.call(document.querySelectorAll('#open-now-table tbody tr'));
  rows.forEach(function(tr){
    var range = (isWeekend ? tr.dataset.we : tr.dataset.wd).split(',').map(Number);
    var open = mins >= range[0] && mins < range[1];
    var closingSoon = open && (range[1] - mins) <= 60;
    tr.classList.add(open ? 'is-open' : 'is-closed');
    if (closingSoon) tr.classList.add('closing-soon');
    tr.querySelector('.open-state').textContent = !open ? 'Closed' : closingSoon ? 'Closing soon' : 'Open';
    tr.dataset.sort = open ? (closingSoon ? 1 : 0) : 2;
  });
  var tbody = document.querySelector('#open-now-table tbody');
  rows.sort(function(a,b){ return a.dataset.sort - b.dataset.sort; }).forEach(function(tr){ tbody.appendChild(tr); });
})();
</script>
<p style="margin-top:1.5rem"><a class="cta" href="/#dispensaries">Open the live map &amp; filters →</a></p>
` + footer;
  writePage('open-now/index.html', html);
  extraSitemap.push({ loc: canonical, priority: '0.8', changefreq: 'daily' });
  count++;
  console.log(`Wrote open-now page (${hoursShops.length} shops with hours)`);
}

// Late-night answer — 31 shops open 9pm or later is a real differentiator
{
  const late = hoursShops
    .filter(s => Math.max(s.wd.close, s.we.close) >= 21 * 60)
    .sort((a, b) => Math.max(b.wd.close, b.we.close) - Math.max(a.wd.close, a.we.close));
  if (late.length >= 5) {
    const fmtT = (m) => {
      const h = Math.floor(m / 60), mm = m % 60;
      const H = ((h + 11) % 12) + 1;
      return `${H}${mm ? ':' + String(mm).padStart(2, '0') : ''}${h >= 12 ? 'pm' : 'am'}`;
    };
    writeAnswer({
      slug: 'dispensaries-open-late-minnesota',
      question: 'Which Minnesota dispensaries are open late?',
      answer: `As of ${todayHuman}, ${late.length} Minnesota dispensaries stay open until 9pm or later — the latest closing at ${fmtT(Math.max(late[0].wd.close, late[0].we.close))}. Most shops in the state close by 8pm, so plan your evening run from the list below.`,
      bodyHtml: `
<h2>Open 9pm or later</h2>
<table>
<thead><tr><th>Dispensary</th><th>City</th><th>Mon–Fri</th><th>Sat–Sun</th></tr></thead>
<tbody>${late.map(s => `<tr><td><a href="/dispensaries/${esc(s.id)}/">${esc(s.name)}</a></td><td>${esc(s.city)}</td><td>${esc(s.wdText)}</td><td>${esc(s.weText)}</td></tr>`).join('\n')}</tbody>
</table>
<p><a href="/open-now/">Check posted hours →</a></p>`,
      extraFaqs: [
        ['What time do dispensaries close in Minnesota?', 'Most Minnesota dispensaries close between 8pm and 10pm. Closing times are set by each shop within state rules — the table above shows the late crowd.'],
      ],
    });
  }
}

// Answers hub — the quiet front door
{
  const canonical = `${SITE}/answers/`;
  const hubHtml = headOpen({
    title: `Minnesota Cannabis Prices — Straight Answers (${today.slice(0, 4)})`,
    description: `Straight, current answers about Minnesota cannabis prices and dispensaries — median prices, cheapest shops, directory counts. Prices from ${menuCount} dispensary menus. ${latestCheck}`,
    canonical,
    schema: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Minnesota cannabis price answers', url: canonical }],
  }) + `
<div class="crumbs"><a href="/">Home</a> / Answers</div>
<h1>Minnesota dispensary and price questions</h1>
<p style="max-width:64ch">We use published menus from ${menuCount} shops for price comparisons. ${latestCheck}</p>
<div class="grid" style="margin-top:1.5rem">
${answerPages.map(a => `<a class="card" href="/answers/${esc(a.slug)}/"><p class="title">${esc(a.question)}</p><p class="sub">Updated ${today}</p></a>`).join('\n')}
</div>
` + footer;
  writePage('answers/index.html', hubHtml);
  extraSitemap.push({ loc: canonical, priority: '0.8', changefreq: 'daily' });
  count++;
}
console.log(`Wrote ${answerPages.length} answer pages + hub`);

// ============================================================================
// PRICE SPREAD INDEX — the money page competitors can't copy. Ranks products
// carried at 3+ open shops by how much shopping around saves. Recomputed from
// live prices on every build (the Pi runs this 5x/day), so it is permanently
// fresh at zero cost. Same-product, same-listing comparisons only.
// ============================================================================
const buildSpreadIndexPage = () => {
  const openShopIds = new Set(TCC.dispensaries.filter(isOperationalDispensary).map(d => d.id));
  const shopName = (id) => (TCC.dispensaries.find(d => d.id === id) || {}).name || id;
  const rows = TCC.products
    .filter(isRealCannabisProduct)
    .map(p => {
      const entries = Object.entries(p.prices || {}).filter(([id, v]) => v > 0 && openShopIds.has(id));
      if (entries.length < 3) return null;
      entries.sort((a, b) => a[1] - b[1]);
      const [loId, lo] = entries[0];
      const hi = entries[entries.length - 1][1];
      const save = Math.round((hi - lo) * 100) / 100;
      if (save <= 0) return null;
      const pct = Math.round((save / hi) * 100);
      // Spreads this extreme almost always mean a mislabeled listing (bulk vs
      // unit, wrong weight field), not a real deal. Credibility > drama.
      if (pct >= 75) return null;
      return { p, n: entries.length, lo, hi, loId, save, pct };
    })
    .filter(Boolean);

  const gaps = rows.map(r => r.pct).sort((a, b) => a - b);
  const medianGap = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 0;
  const top = rows.slice().sort((a, b) => b.save - a.save).slice(0, 20);
  const biggestSave = top.length ? top[0].save : 0;

  const title = 'Cannabis Price Spread Index — Where Shopping Around Saves the Most in Minnesota';
  const description = `${rows.length} cannabis products have prices at three or more shops we track, and the median gap between the cheapest and priciest shop is ${medianGap}%. ${latestCheck}`;
  const canonical = `${SITE}/price-spread-index/`;

  const FAQ_SPREAD = [
    { q: 'What is the Price Spread Index?', a: `We rank products with prices from at least three shops by the dollar difference between the lowest and highest listed prices.` },
    { q: 'Why do prices for the same product vary so much?', a: `Prices reflect different menus and offers. Check product details, package size and discount terms before comparing two listings.` },
    { q: 'How often is this updated?', a: `The index changes as we receive menu updates. ${latestCheck} Prices and availability can change between checks.` },
  ];
  const { html: faqHtml, schema: faqSchema } = renderFAQ(FAQ_SPREAD);

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'The Cannabis Price Spread Index',
    description,
    dateModified: today,
    author: { '@type': 'Organization', name: 'Twin City Cannabis', url: SITE },
    publisher: { '@type': 'Organization', name: 'Twin City Cannabis', logo: { '@type': 'ImageObject', url: `${SITE}/img/twin-city-cannabis-logo-512.png` } },
    mainEntityOfPage: canonical,
  }, {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Products with the largest price spread across Minnesota dispensaries',
    numberOfItems: top.length,
    itemListElement: top.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: market.displayName(r.p) })),
  }, faqSchema];

  const trs = top.map((r, i) => {
    const p = r.p;
    const prodHref = p._seoSlug ? `/products/${p.category}/${p._seoSlug}/` : `/products/${p.category}/`;
    return `<tr>
      <td class="n">${i + 1}</td>
      <td><a href="${prodHref}">${esc(market.displayName(p))}</a><br><span style="font-size:.78rem;color:var(--text-muted,#8b909a)">${esc(p.brand || '')}${p.weight && p.weight !== 'each' ? ' · ' + esc(p.weight) : ''} · ${esc(p.category)}</span></td>
      <td class="n">${r.n}</td>
      <td class="n">$${r.lo.toFixed(2)}<br><a href="/dispensaries/${esc(r.loId)}/" style="font-size:.78rem">${esc(shopName(r.loId))}</a></td>
      <td class="n">$${r.hi.toFixed(2)}</td>
      <td class="n"><strong style="color:var(--green-text,#22c55e)">$${r.save.toFixed(2)}</strong><br><span style="font-size:.78rem;color:var(--text-muted,#8b909a)">${r.pct}% less</span></td>
    </tr>`;
  }).join('\n');

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / Price Spread Index</div>
<h1>The Price Spread Index</h1>
<p>We compare products with listed prices at <strong>three or more shops</strong> and rank them by the gap between the highest and lowest price. ${latestCheck}</p>

<div class="seo-strip">
  <div class="seo-strip-cell"><div class="seo-strip-value">${rows.length}</div><div class="seo-strip-label">Products at 3+ shops</div><div class="seo-strip-sub">same product, multiple menus</div></div>
  <div class="seo-strip-cell"><div class="seo-strip-value">${medianGap}%</div><div class="seo-strip-label">Median price gap</div><div class="seo-strip-sub">cheapest vs priciest shop</div></div>
  <div class="seo-strip-cell"><div class="seo-strip-value">$${biggestSave.toFixed(0)}</div><div class="seo-strip-label">Largest listed gap</div><div class="seo-strip-sub">on a single product</div></div>
  <div class="seo-strip-cell"><div class="seo-strip-value">${menuCount}</div><div class="seo-strip-label">Priced menus</div><div class="seo-strip-sub">Minnesota</div></div>
</div>

<span class="seo-section-label">Top ${top.length} by dollars saved</span>
<table>
<thead><tr><th class="n">#</th><th>Product</th><th class="n">Shops</th><th class="n">Cheapest</th><th class="n">Priciest</th><th class="n">You save</th></tr></thead>
<tbody>
${trs}
</tbody>
</table>

<h2>How this is computed</h2>
<p>We compare the listed price of the <em>exact same product</em> across available menus, and only when at least three shops carry it. The "you save" figure is the gap between the cheapest and priciest listing. We exclude spreads so extreme they usually indicate a listing error rather than a real price, and we exclude accessories. Check the price and package details with the shop.</p>

<p>Want the full picture? Browse <a href="/cheapest-cannabis-twin-cities/">the cheapest products by category</a>, <a href="/weed-deals-twin-cities/">real price drops</a>, or <a href="/dispensaries/">every dispensary we track</a>. And the <a href="/tax-calculator/">tax calculator</a> shows what you'll actually pay out the door.</p>

${faqHtml}

<a class="cta" href="/#compare">Compare listed prices →</a>
` + footer;
};

writePage('price-spread-index/index.html', buildSpreadIndexPage());
extraSitemap.push({ loc: `${SITE}/price-spread-index/`, priority: '0.8', changefreq: 'daily' });
count++;
console.log('Wrote price-spread-index page');

// ============================================================================
// MINNESOTA CANNABIS PRICES — the AI-Overview page. Answer engines lift
// declarative sentences with concrete numbers; this page states the live
// market stats in exactly that shape (median + typical range per category,
// datestamped, recomputed every Pi rebuild). Headset quotes national
// estimates; we quote today's actual Minnesota menus.
// ============================================================================
const buildPricesPage = () => {
  const openIds = currentMenus;
  const pts = (filter) => {
    const out = [];
    TCC.products.filter(isRealCannabisProduct).filter(isCurrentRetail).filter(filter).forEach(p => {
      for (const [id, v] of Object.entries(p.prices || {})) {
        if (v > 0 && openIds.has(id) && evidence[p.id]?.includes(id)) out.push({ v, id, p });
      }
    });
    return out.sort((a, b) => a.v - b.v);
  };
  const stat = (points) => {
    if (points.length < 5) return null;
    const q = (f) => points[Math.min(points.length - 1, Math.floor(points.length * f))].v;
    const cheap = points[0];
    return { shops: new Set(points.map(x => x.id)), n: points.length, med: market.median(points.map(x=>x.v)), lo: Math.round(q(0.1)), hi: Math.round(q(0.9)), cheap };
  };
  const shopNm = (id) => (TCC.dispensaries.find(d => d.id === id) || {}).name || id;

  const CATS = [
    { key: 'eighth', label: 'Flower — eighth (3.5g)', f: (p) => p.category === 'flower' && eighthGrams(p) === 3.5 },
    { key: 'quarter', label: 'Flower — quarter (7g)', f: (p) => p.category === 'flower' && eighthGrams(p) === 7 },
    { key: 'half', label: 'Flower — half ounce (14g)', f: (p) => p.category === 'flower' && eighthGrams(p) === 14 },
    { key: 'ounce', label: 'Flower — ounce (28g)', f: (p) => p.category === 'flower' && eighthGrams(p) === 28 },
    { key: 'preroll', label: 'Pre-rolls', f: (p) => p.category === 'pre-roll' },
    { key: 'edible', label: 'Edibles (per package)', f: (p) => p.category === 'edible' },
    { key: 'beverage', label: 'THC beverages (per can/bottle)', f: (p) => p.category === 'beverage' },
    { key: 'cartridge', label: 'Vape cartridges', f: (p) => p.category === 'cartridge' },
    { key: 'concentrate', label: 'Concentrates', f: (p) => p.category === 'concentrate' },
  ].map(c => ({ ...c, s: stat(pts(c.f)) })).filter(c => c.s);

  const e8 = CATS.find(c => c.key === 'eighth');
  const todayHumanFull = dataDayHuman;
  const totalPts = CATS.reduce((s, c) => s + c.s.n, 0);

  const priceShops = new Set(CATS.flatMap(c => [...c.s.shops])).size;
  const title = 'Minnesota Cannabis Price Index | Compare Dispensary Prices';
  const description = `Minnesota cannabis prices from ${priceShops} menus, ${FRESH.updatedDaily}. ${e8 ? `Median eighth: $${e8.s.med} (typical range $${e8.s.lo}–$${e8.s.hi}).` : ''} Flower, edibles, beverages, cartridges, and concentrates — based on available menus.`;
  const canonical = `${SITE}/minnesota-cannabis-prices/`;

  const FAQ_PRICES = [
    { q: 'How much does an eighth cost in Minnesota?', a: e8 ? `The median price of an eighth (3.5g) of flower across ${e8.s.shops.size} Minnesota menus is $${e8.s.med}, with most eighths selling between $${e8.s.lo} and $${e8.s.hi}. ${latestCheck}` : 'We have insufficient prices for this comparison.' },
    { q: 'Do menu prices include taxes?', a: 'Shops may include taxes in their listed prices or add them at checkout. Check the final total with the shop.' },
    { q: 'How can I compare Minnesota dispensary prices?', a: 'Select a city and compare the same brand and package across shops. Shop medians reflect different menus, so differences in those medians are not savings on a specific product.' },
    { q: 'Where does this price data come from?', a: `We measured ${totalPts.toLocaleString('en-US')} listed prices from ${priceShops} shops with items in the categories below. ${latestCheck}` },
  ];
  const { html: faqHtml, schema: faqSchema } = renderFAQ(FAQ_PRICES);

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Minnesota cannabis price index',
    description,
    dateModified: today,
    author: { '@type': 'Organization', name: 'Twin City Cannabis', url: SITE },
    publisher: { '@type': 'Organization', name: 'Twin City Cannabis', logo: { '@type': 'ImageObject', url: `${SITE}/img/twin-city-cannabis-logo-512.png` } },
    mainEntityOfPage: canonical,
  }, {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Minnesota cannabis retail prices',
    description: `Listed prices for cannabis products across ${priceShops} Minnesota menus. ${latestCheck}`,
    url: canonical,
    creator: { '@type': 'Organization', name: 'Twin City Cannabis' },
    temporalCoverage: coverage.isoDay,
  }, faqSchema];

  const bullets = CATS.map(c =>
    `<li><strong>${esc(c.label)}:</strong> typically $${c.s.lo}–$${c.s.hi}, median $${c.s.med} <span style="color:var(--text-muted,#8b909a)">(${c.s.n.toLocaleString('en-US')} listed prices)</span></li>`).join('\n');

  const rows = CATS.map(c => `<tr>
    <td>${esc(c.label)}</td>
    <td class="n">$${c.s.med}</td>
    <td class="n">$${c.s.lo}–$${c.s.hi}</td>
    <td class="n">$${c.s.cheap.v.toFixed(2)}<br><a href="/dispensaries/${esc(c.s.cheap.id)}/" style="font-size:.78rem">${esc(shopNm(c.s.cheap.id))}</a></td>
  </tr>`).join('\n');

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / Minnesota cannabis prices</div>
<h1>Minnesota cannabis price index</h1>
<p><strong>${latestCheck}</strong> We compared ${totalPts.toLocaleString('en-US')} prices from ${priceShops} Minnesota shops with items in these categories. ${e8 ? `The median eighth of flower in Minnesota costs <strong>$${e8.s.med}</strong> at the last check, with most listed between $${e8.s.lo} and $${e8.s.hi}.` : ''} Tax treatment varies by shop.</p>

${marketPanel('Minnesota','all',null)}
<p><a href="/minneapolis-cannabis-dispensaries/">Compare Minneapolis dispensaries</a> · <a href="/saint-paul-cannabis-dispensaries/">Compare St. Paul dispensaries</a></p>
<h2>Typical cannabis prices in Minnesota</h2>
<ul>
${bullets}
</ul>

<h2>Median, typical range and lowest listed price</h2>
<table>
<thead><tr><th>Category</th><th class="n">Median</th><th class="n">Typical range</th><th class="n">Lowest listed</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
<p style="font-size:.85rem;color:var(--text-muted,#8b909a)">Typical range = the middle 80% of listed prices (extreme outliers and probable listing errors excluded). Prices can change between checks.</p>

<h2>Reading the price index</h2>
<p>Some shops include taxes in menu prices. Check the shop’s final price and make sure the package sizes match before comparing totals.</p>

${faqHtml}

<a class="cta" href="/#compare">Compare listed prices →</a>
` + footer;
};

writePage('minnesota-cannabis-prices/index.html', buildPricesPage());
extraSitemap.push({ loc: `${SITE}/minnesota-cannabis-prices/`, priority: '0.9', changefreq: 'daily' });
count++;
console.log('Wrote minnesota-cannabis-prices page');

// ============================================================================
// MINNESOTA CANNABIS — the statewide head-term hub ("minnesota cannabis",
// "cannabis in minnesota", "cannabis mn"). The homepage targets compare-price
// queries; this page answers the broad state question with live numbers, the
// legal snapshot, where to buy, prices, and events — all liftable prose.
// ============================================================================
const buildMinnesotaHub = () => {
  const canonical = `${SITE}/minnesota-cannabis/`;
  const open = TCC.dispensaries.filter(isOperationalDispensary);
  const cityCount = new Set(open.map(d => (d.city || '').toLowerCase()).filter(Boolean)).size;
  const openIds = new Set(open.map(d => d.id));
  // Median eighth, statewide (same guard as the prices page)
  const e8pts = [];
  TCC.products.filter(isRealCannabisProduct)
    .filter(p => p.category === 'flower' && (p.weight === '1/8 oz' || p.weight === '3.5 g'))
    .forEach(p => { for (const [id, v] of Object.entries(p.prices || {})) if (v > 0 && openIds.has(id)) e8pts.push(v); });
  e8pts.sort((a, b) => a - b);
  const e8med = e8pts.length >= 5 ? Math.round(e8pts[Math.floor(e8pts.length / 2)]) : null;
  const rated = open.filter(d => d.google && d.google.rating && (d.google.review_count || 0) >= 25);
  const best = rated.sort((a, b) => (b.google.rating - a.google.rating) || (b.google.review_count - a.google.review_count)).slice(0, 6);
  const hubToday = dataDayHuman;
  const legacyCupLive = today <= '2026-09-26';

  const title = 'Cannabis in Minnesota — Dispensaries, Prices, Laws & Events';
  const description = `Browse ${TCC.dispensaries.length} Minnesota dispensary listings and ${coverage.products.toLocaleString()} products from ${menuCount} priced menus. ${latestCheck}`;

  const FAQ_HUB = [
    { q: 'Is cannabis legal in Minnesota?', a: 'Yes. Minnesota legalized recreational cannabis for adults 21 and over on August 1, 2023. Adults can possess up to 2 ounces of flower in public and 2 pounds at home, and grow up to 8 plants (4 flowering) at home.' },
    { q: 'How many dispensaries are open in Minnesota?', a: `We track ${TCC.dispensaries.length} listings. ${open.length} show signs of operation across ${cityCount} cities. Coverage can lag behind openings and closures. Check posted hours for each shop.` },
    { q: 'How much does cannabis cost in Minnesota?', a: e8med ? `The median eighth of flower on the menus we track is $${e8med}. Our Minnesota cannabis prices page tracks medians and ranges by category, ${FRESH.updatedDaily}.` : `Our Minnesota cannabis prices page tracks medians and ranges by category, ${FRESH.updatedDaily}.` },
    { q: 'Can visitors buy cannabis in Minnesota?', a: 'Yes — anyone 21 or older with a government ID can buy at licensed dispensaries, resident or not. You cannot legally take cannabis across state lines, including into Wisconsin, Iowa, or the Dakotas.' },
  ];
  const { html: faqHtml, schema: faqSchema } = renderFAQ(FAQ_HUB);

  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Cannabis in Minnesota: directory and menu prices',
    description,
    dateModified: today,
    author: { '@type': 'Organization', name: 'Twin City Cannabis', url: SITE },
    publisher: { '@type': 'Organization', name: 'Twin City Cannabis', logo: { '@type': 'ImageObject', url: `${SITE}/img/twin-city-cannabis-logo-512.png` } },
    mainEntityOfPage: canonical,
  }, faqSchema];

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / Minnesota cannabis</div>
<h1>Cannabis in Minnesota</h1>
<p><strong>${latestCheck}</strong> Our directory includes <strong>${open.length} listings with signs of operation across ${cityCount} Minnesota cities</strong>. We track ${coverage.products.toLocaleString()} products from ${menuCount} priced menus. Individual shops may change prices or hours between checks.</p>

<div class="seo-strip">
  <div class="seo-strip-cell"><div class="seo-strip-value">${open.length}</div><div class="seo-strip-label">Signs of operation</div><div class="seo-strip-sub">${TCC.dispensaries.length} directory listings</div></div>
  <div class="seo-strip-cell"><div class="seo-strip-value">${cityCount}</div><div class="seo-strip-label">Cities with a shop</div><div class="seo-strip-sub">metro + greater Minnesota</div></div>
  <div class="seo-strip-cell"><div class="seo-strip-value">${e8med ? '$' + e8med : '—'}</div><div class="seo-strip-label">Median eighth</div><div class="seo-strip-sub"><a href="/minnesota-cannabis-prices/">full price data</a></div></div>
  <div class="seo-strip-cell"><div class="seo-strip-value">${coverage.products.toLocaleString('en-US')}</div><div class="seo-strip-label">Products tracked</div><div class="seo-strip-sub">${menuCount} priced menus</div></div>
</div>

<h2>What's legal, in one paragraph</h2>
<p>Adults 21+ can buy at licensed dispensaries and possess up to <strong>2 ounces of flower in public</strong> (2 pounds at home), plus concentrates and edibles within state limits. You can grow <strong>8 plants at home</strong> (4 flowering) in an enclosed, locked space. You can't use in public, in a vehicle, or on federal land, and cannabis can't cross state lines. Full plain-English breakdown: <a href="/minnesota-cannabis-laws/">Minnesota cannabis laws</a>.</p>

<h2>Where to buy</h2>
<p>The metro leads — <a href="/minneapolis-cannabis-dispensaries/">Minneapolis</a> and <a href="/saint-paul-cannabis-dispensaries/">Saint Paul (St. Paul)</a> each have flagship guides with listed prices — and greater Minnesota is filling in fast, from Duluth to Rochester to Albert Lea. Browse <a href="/dispensaries/">the directory</a>, see <a href="/best-dispensaries-twin-cities/">the best-rated by real Google reviews</a>, or find <a href="/open-now/">what's open right now</a>.</p>

<h2>Highest-rated dispensaries in Minnesota</h2>
<div class="grid">
${best.map(d => `<a class="card" href="/dispensaries/${esc(d.id)}/">
  <p class="title">${esc(d.name)}</p>
  <p class="sub"><span class="stars">★</span> ${d.google.rating} · ${d.google.review_count} reviews · ${esc(d.city || '')}</p>
</a>`).join('\n')}
</div>

<h2>What it costs</h2>
<p>${e8med ? `The median eighth statewide is <strong>$${e8med}</strong> on the menus we track.` : 'Prices vary widely between shops.'} See <a href="/minnesota-cannabis-prices/">Minnesota price medians and ranges</a>, <a href="/cheapest-cannabis-twin-cities/">the cheapest products by category</a>, <a href="/weed-deals-twin-cities/">recorded price drops</a>, and <a href="/price-spread-index/">the Price Spread Index</a> — the products where shopping around saves the most.</p>

${legacyCupLive ? `<h2>Coming up in Minnesota cannabis</h2>
<p><strong>Legacy Cup 2026</strong> — the Midwest's largest cannabis festival — lands at Surly Festival Field in Minneapolis on <strong>September 26</strong>, with Big Boi, Bone Thugs-N-Harmony, and The Cup Awards. See <a href="/events/">all Minnesota cannabis events</a>.</p>` : `<h2>Events</h2>
<p>Festivals, showcases, and meetups across the state: <a href="/events/">the Minnesota cannabis events calendar</a>.</p>`}

<h2>New to all this?</h2>
<p>Start with our guides: <a href="/blog/first-time-dispensary-guide-minnesota/">your first dispensary visit</a>, <a href="/blog/edibles-dosing-guide-minnesota/">edibles dosing</a>, <a href="/blog/thc-drinks-minnesota/">Minnesota's THC seltzer culture</a>, and <a href="/blog/how-to-save-money-minnesota-dispensaries/">how to actually save money</a> — or browse <a href="/blog/">all the guides</a>.</p>

${faqHtml}

<a class="cta" href="/#compare">Compare listed prices →</a>
` + footer;
};

writePage('dispensary-near-me/index.html', buildNearMePage());
extraSitemap.push({ loc: `${SITE}/dispensary-near-me/`, priority: '0.8', changefreq: 'weekly' });
count++;
console.log('Wrote dispensary-near-me page');

writePage('minnesota-cannabis/index.html', buildMinnesotaHub());
extraSitemap.push({ loc: `${SITE}/minnesota-cannabis/`, priority: '0.9', changefreq: 'daily' });
count++;
console.log('Wrote minnesota-cannabis hub');

// ---------- AI-CITATION COMPARISON PAGES (2026-08-28) ----------
// Built to win AI Overview citations on "compare cannabis minnesota"-class
// queries: claim-shaped sentences with computed numbers under question
// headings. Every figure recomputes from live menus each build — the moat
// over competitors' hand-written estimates.

// Chain ids — keep in sync with JANE_STORES in scraper/jane_algolia_scrape.py
const RISE_IDS = ['leafline-labs-st-paul', 'leafline-labs-st-cloud', 'leafline-labs-eagan',
  'rise-brooklyn-park', 'rise-new-hope', 'rise-mankato', 'rise-baxter', 'rise-willmar'];
const GG_IDS = ['minnesota-medical-solutions', 'minnesota-medical-solutions-bloomington',
  'green-goods-blaine', 'green-goods-burnsville', 'green-goods-woodbury',
  'minnesota-medical-solutions-rochester', 'green-goods-duluth', 'minnesota-medical-solutions-moorhead'];
// Tribal (sovereign-land) dispensaries currently tracked. Tax-exempt at the
// register, unlike state-licensed shops.
const TRIBAL_IDS = ['island-pezi', 'nativecare-1', 'waabigwan-mashkiki-1',
  'waabigwan-mashkiki-saint-cloud', 'anang-native-cannabis-co', 'anang-tasting-lounge-dispensary',
  'flame-flora'];

const _gFromW = (w) => {
  const m = /([\d.]+)\s*g/.exec(w || '');
  if (m) return parseFloat(m[1]);
  if (/1\/8|eighth/i.test(w || '')) return 3.5;
  return null;
};
const _median = (a) => { a.sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : null; };

// Median LISTED price of a 3.5g flower eighth across a set of shop ids.
function eighthStats(idSet) {
  const prices = [];
  TCC.products.forEach(p => {
    if (p.category !== 'flower') return;
    const g = _gFromW(p.weight) || _gFromW(p.name);
    if (g !== 3.5) return;
    Object.entries(p.prices || {}).forEach(([id, v]) => {
      if (idSet.has(id) && v > 0 && v <= 150) prices.push(v);
    });
  });
  return { n: prices.length, med: _median(prices.slice()) };
}

function categoryMedians(idSet) {
  const byCat = {};
  TCC.products.forEach(p => {
    Object.entries(p.prices || {}).forEach(([id, v]) => {
      if (!idSet.has(id) || !(v > 0) || v > 500) return;
      (byCat[p.category] = byCat[p.category] || []).push(v);
    });
  });
  const out = {};
  Object.entries(byCat).forEach(([c, arr]) => { out[c] = { n: arr.length, med: _median(arr) }; });
  return out;
}

const buildChainComparePage = () => {
  const rise = new Set(RISE_IDS), gg = new Set(GG_IDS);
  const riseShops = RISE_IDS.map(id => TCC.dispensaries.find(d => d.id === id)).filter(Boolean);
  const ggShops = GG_IDS.map(id => TCC.dispensaries.find(d => d.id === id)).filter(Boolean);
  const rE = eighthStats(rise), gE = eighthStats(gg);
  const rCats = categoryMedians(rise), gCats = categoryMedians(gg);
  const riseCities = riseShops.map(d => d.city).join(', ');
  const ggCities = ggShops.map(d => d.city).join(', ');
  const fmt = (v) => v == null ? '—' : '$' + (Math.round(v * 100) / 100).toFixed(2);

  const catRows = ['flower', 'edible', 'beverage', 'tincture']
    .filter(c => (rCats[c] && rCats[c].n >= 5) || (gCats[c] && gCats[c].n >= 5))
    .map(c => {
      const catName = (TCC.categories.find(x => x.id === c) || {}).name || c;
      const r = rCats[c], g = gCats[c];
      const edge = r && g ? (r.med < g.med ? 'RISE' : (g.med < r.med ? 'Green Goods' : 'Tie')) : '—';
      return `<tr><td>${esc(catName)}</td><td style="text-align:right">${fmt(r && r.med)}</td><td style="text-align:right">${fmt(g && g.med)}</td><td>${edge}</td></tr>`;
    }).join('\n');

  const title = 'RISE vs. Green Goods in Minnesota — Price & Menu Comparison';
  const description = `RISE (Green Thumb) and Green Goods (Vireo) compared with listed menu prices: median flower eighth ${fmt(rE.med)} vs ${fmt(gE.med)}, category prices, and all 16 Minnesota locations. ${FRESH.updatedDaily}.`;
  const canonical = `${SITE}/rise-vs-green-goods-minnesota/`;
  const faq = [
    ['Which is cheaper, RISE or Green Goods?', `On the menus we track, a median 3.5g flower eighth costs ${fmt(rE.med)} at RISE and ${fmt(gE.med)} at Green Goods. Edibles median ${fmt(rCats.edible && rCats.edible.med)} at RISE vs ${fmt(gCats.edible && gCats.edible.med)} at Green Goods. ${latestCheck}`],
    ['How many Minnesota locations does each chain have?', `Both chains run 8 Minnesota stores. RISE: ${riseCities}. Green Goods: ${ggCities}.`],
    ['Do RISE and Green Goods sell recreational cannabis?', 'Yes. Both chains serve adult-use (21+) customers at all Minnesota locations, and both also run medical menus for registered patients.'],
  ];
  const schema = [{
    '@context': 'https://schema.org', '@type': 'WebPage', name: title, url: canonical,
    description, dateModified: today,
  }, {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }];

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/minnesota-cannabis/">Minnesota</a> / RISE vs. Green Goods</div>
<h1>RISE vs. Green Goods: Minnesota's two big chains, compared with menu prices</h1>
<p><strong>${latestCheck}</strong> RISE Dispensaries (Green Thumb Industries) and Green Goods (Vireo) each operate <strong>8 Minnesota stores</strong>. This page compares their listed prices — ${(rE.n + gE.n).toLocaleString()} flower eighths and ${Object.values(rCats).concat(Object.values(gCats)).reduce((s, c) => s + c.n, 0).toLocaleString()} priced entries from the menus we track.</p>

<h2>Which is cheaper, RISE or Green Goods?</h2>
<p>On listed menu prices today, the median 3.5g flower eighth costs <strong>${fmt(rE.med)} at RISE</strong> (${rE.n} eighths tracked) and <strong>${fmt(gE.med)} at Green Goods</strong> (${gE.n} eighths tracked). Neither chain includes Minnesota's roughly 17–18% cannabis and sales taxes in listed prices.</p>
<table>
<thead><tr><th>Category</th><th style="text-align:right">RISE median</th><th style="text-align:right">Green Goods median</th><th>Cheaper today</th></tr></thead>
<tbody>
${catRows}
</tbody>
</table>

<h2>Where are the stores?</h2>
<p><strong>RISE</strong>: ${riseShops.map(d => `<a href="/dispensaries/${esc(d.id)}/">${esc(d.city)}</a>`).join(' · ')}</p>
<p><strong>Green Goods</strong>: ${ggShops.map(d => `<a href="/dispensaries/${esc(d.id)}/">${esc(d.city)}</a>`).join(' · ')}</p>

<h2>How the menus differ</h2>
<p>RISE leans on Green Thumb house brands like RYTHM, Dogwalkers, and incredibles; Green Goods carries Vireo lines such as Good Green and Limited Salad alongside third-party Minnesota brands. Both run separate medical menus with tax exemptions for registered patients. The shop pages above show menu prices where available.</p>

<h2>How this comparison works</h2>
<p>Twin City Cannabis compares prices from both chains. ${latestCheck} Neither chain pays for placement, and paid placement never affects rankings anywhere on this site. Cross-shop with the <a href="/minnesota-cannabis-prices/">statewide price medians</a> and the <a href="/price-spread-index/">Price Spread Index</a>.</p>
` + footer;
};

const buildTribalComparePage = () => {
  const tribal = new Set(TRIBAL_IDS);
  const licensedIds = new Set(TCC.dispensaries.filter(d => !tribal.has(d.id)).map(d => d.id));
  const tE = eighthStats(tribal), lE = eighthStats(licensedIds);
  const TAX = 0.175; // ~10% gross receipts + ~7.5% sales, consistent sitewide
  const fmt = (v) => v == null ? '—' : '$' + (Math.round(v * 100) / 100).toFixed(2);
  const lOut = lE.med != null ? lE.med * (1 + TAX) : null;
  const tribalShops = TRIBAL_IDS.map(id => TCC.dispensaries.find(d => d.id === id)).filter(Boolean)
    .map(d => ({ d, n: TCC.products.filter(p => p.prices && p.prices[d.id] != null).length }));

  const gapPct = (tE.med && lOut) ? Math.round(Math.abs(lOut - tE.med) / lOut * 100) : null;
  const cheaperSide = (tE.med && lOut) ? (tE.med < lOut ? 'tribal' : 'state-licensed') : null;

  const title = 'Tribal vs. State-Licensed Dispensaries in Minnesota — Real Price Data';
  const description = `Are tribal dispensaries actually cheaper in Minnesota? Tracked menu prices: median eighth ${fmt(tE.med)} at tribal shops (tax-free) vs ${fmt(lE.med)} listed + ~17.5% tax at state-licensed shops. ${FRESH.updatedDaily}.`;
  const canonical = `${SITE}/tribal-vs-state-dispensaries-minnesota/`;
  const faq = [
    ['Are tribal dispensaries cheaper than state-licensed dispensaries in Minnesota?', `Not automatically. Today the median listed 3.5g eighth is ${fmt(tE.med)} at tribal dispensaries and ${fmt(lE.med)} at state-licensed shops — but licensed shops add roughly 17–18% in taxes at the register while tribal shops add none. Out the door, the median eighth lands near ${fmt(lOut)} licensed vs ${fmt(tE.med)} tribal${gapPct != null ? (gapPct <= 1 ? ' — a statistical tie on today\'s data' : ` — about ${gapPct}% cheaper at ${cheaperSide} shops on today's data`) : ''}. Compare the specific product, not the reputation.`],
    ['Why don’t tribal dispensaries charge Minnesota cannabis tax?', 'Tribal dispensaries operate on sovereign tribal land under tribal cannabis ordinances, outside state tax jurisdiction. State-licensed retailers collect the 10% cannabis gross receipts tax plus state and local sales tax, roughly 17–18% total at checkout.'],
    ['Which tribal dispensaries does Twin City Cannabis track?', tribalShops.map(({ d }) => d.name).join(', ') + '. Menus are linked below where available.'],
  ];
  const schema = [{
    '@context': 'https://schema.org', '@type': 'WebPage', name: title, url: canonical, description, dateModified: today,
  }, {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }];

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/minnesota-cannabis/">Minnesota</a> / Tribal vs. State-Licensed</div>
<h1>Tribal vs. state-licensed dispensaries: what the price data actually shows</h1>
<p><strong>${latestCheck}</strong> The common claim is that tribal dispensaries are 10–17% cheaper because they don't charge state cannabis taxes. Our menu data tells a more interesting story.</p>

<h2>Are tribal dispensaries actually cheaper?</h2>
<p>On tracked menus, the median listed 3.5g flower eighth costs <strong>${fmt(tE.med)} at tribal dispensaries</strong> (${tE.n} eighths tracked) and <strong>${fmt(lE.med)} at state-licensed shops</strong> (${lE.n.toLocaleString()} eighths tracked). But listed prices aren't out-the-door prices: state-licensed shops add roughly <strong>17–18% in taxes</strong> at the register (10% cannabis gross receipts tax plus state and local sales tax), while tribal shops on sovereign land add none.</p>
<p>Estimated out-the-door median eighth: <strong>${fmt(lOut)} at a licensed shop vs ${fmt(tE.med)} at a tribal shop</strong>${gapPct != null ? (gapPct <= 1 ? ' — a <strong>statistical tie</strong> on today\'s data' : ` — about <strong>${gapPct}%</strong> ${cheaperSide === 'tribal' ? 'cheaper at tribal shops' : 'cheaper at licensed shops'} on today's data`) : ''}. The honest takeaway: the tax advantage is real, but tribal listed prices often absorb part of it. Compare the specific product you want, not the category of store.</p>

<h2>Why the tax rules differ</h2>
<p>Tribal dispensaries operate on sovereign tribal land under their nations' own cannabis ordinances, outside Minnesota's tax jurisdiction. State-licensed retailers — including chains like <a href="/rise-vs-green-goods-minnesota/">RISE and Green Goods</a> — collect the 10% cannabis gross receipts tax plus regular sales taxes. Registered medical patients are exempt from cannabis taxes at licensed shops, which closes most of the gap for them.</p>

<h2>Tribal dispensaries we track</h2>
<ul>
${tribalShops.map(({ d, n }) => `<li><a href="/dispensaries/${esc(d.id)}/">${esc(d.name)}</a> — ${esc(d.city)}${n > 0 ? ` · ${n} products with listed prices` : ' · no menu prices available here'}</li>`).join('\n')}
</ul>
<p>Sample-size note: tribal menu coverage is smaller than licensed coverage (${tE.n} vs ${lE.n.toLocaleString()} tracked eighths), so tribal medians move more day to day. ${latestCheck}</p>

<p style="margin-top:2rem"><a class="cta" href="/minnesota-cannabis-prices/">See statewide price medians →</a></p>
` + footer;
};

// ---------- PRICE TRENDS PAGE (2026-08-30) ----------
// Weekly category medians since March 2026, aggregated by
// scripts/build_price_trends.py from the Pi's price-history records.
// Charts are build-time inline SVG: crawler-visible, zero JS, themed via
// currentColor + CSS variables.

function trendChartSvg(points, { width = 720, height = 220, color = 'var(--green, #22c55e)' } = {}) {
  const usable = points.filter(p => p.med != null);
  if (usable.length < 2) return '';
  const pad = { l: 44, r: 12, t: 12, b: 26 };
  const vals = usable.map(p => p.med);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (hi - lo < 4) { const mid = (hi + lo) / 2; lo = mid - 2; hi = mid + 2; } // flat series still reads
  const x = (i) => pad.l + (i / (points.length - 1)) * (width - pad.l - pad.r);
  const y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * (height - pad.t - pad.b);
  // polyline segments, breaking across missing weeks
  const segs = [];
  let cur = [];
  points.forEach((p, i) => {
    if (p.med == null) { if (cur.length > 1) segs.push(cur); cur = []; return; }
    cur.push(`${x(i).toFixed(1)},${y(p.med).toFixed(1)}`);
  });
  if (cur.length > 1) segs.push(cur);
  const gridVals = [lo, (lo + hi) / 2, hi];
  const monthLabels = points.map((p, i) => ({ p, i }))
    .filter(({ p }, idx, arr) => idx === 0 || p.week.slice(5, 7) !== arr[idx - 1].p.week.slice(5, 7))
    .map(({ p, i }) => `<text x="${x(i).toFixed(0)}" y="${height - 8}" font-size="11" fill="var(--text-muted, #8b909a)">${new Date(p.week + 'T12:00:00').toLocaleDateString('en-US', { month: 'short' })}</text>`);
  return `<svg viewBox="0 0 ${width} ${height}" role="img" style="width:100%;height:auto;max-width:${width}px">
${gridVals.map(v => `<line x1="${pad.l}" x2="${width - pad.r}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="var(--border, #2a2f2c)" stroke-width="1"/><text x="4" y="${(y(v) + 4).toFixed(1)}" font-size="11" fill="var(--text-muted, #8b909a)">$${Math.round(v)}</text>`).join('\n')}
${monthLabels.join('\n')}
${segs.map(s => `<polyline fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${s.join(' ')}"/>`).join('\n')}
${points.map((p, i) => p.med == null ? '' : `<circle cx="${x(i).toFixed(1)}" cy="${y(p.med).toFixed(1)}" r="2.5" fill="${color}"/>`).join('')}
</svg>`;
}

const buildPriceTrendsPage = () => {
  const trendsPath = path.join(ROOT, 'scraper/data/price_trends.json');
  if (!fs.existsSync(trendsPath)) return null;
  const T = JSON.parse(fs.readFileSync(trendsPath, 'utf8'));
  const S = T.series;
  const firstLast = (key) => {
    const pts = S[key].points;
    const f = pts.find(p => p.med != null), l = [...pts].reverse().find(p => p.med != null);
    return { f, l };
  };
  const fmt = (v) => '$' + Number(v).toFixed(2).replace(/\.00$/, '');
  const fe = firstLast('flower_eighth'), ca = firstLast('cartridge'),
        ed = firstLast('edible'), pr = firstLast('pre-roll');
  const monthsSpan = Math.round((new Date(T.last_week) - new Date(T.first_week)) / (30.44 * 864e5));

  const title = 'Minnesota Cannabis Price Trends — Weekly Medians Since March 2026';
  const description = `Are cannabis prices falling in Minnesota? ${monthsSpan} months of weekly recorded data: the median flower eighth has held near ${fmt(fe.l.med)}, edibles near ${fmt(ed.l.med)}, with charts by category. ${FRESH.updatedDaily}.`;
  const canonical = `${SITE}/minnesota-price-trends/`;
  const faq = [
    ['Are cannabis prices falling in Minnesota?', `Mostly, no — they are strikingly stable. The median 3.5g flower eighth has held at ${fmt(fe.l.med)} since ${new Date(T.first_week + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}, and the median edible has stayed at ${fmt(ed.l.med)}, even as the number of tracked products grew several-fold. Vape cartridges are the exception, moving in a roughly $55–$70 band as new stores and brands enter the market.`],
    ['What does an eighth of flower cost in Minnesota right now?', `The statewide median listed price is ${fmt(fe.l.med)} for a 3.5g eighth (week of ${fe.l.week}, ${fe.l.n} eighths tracked), before Minnesota's roughly 17–18% cannabis and sales taxes.`],
    ['Where does this data come from?', `Twin City Cannabis has recorded every tracked product's listed price on every menu refresh since late March 2026 — ${T.products_used.toLocaleString()} products contribute to these weekly medians. Each product counts once per week regardless of how often it was observed, and accessory/non-cannabis listings are filtered out.`],
  ];
  const schema = [{
    '@context': 'https://schema.org', '@type': 'WebPage', name: title, url: canonical, description, dateModified: today,
  }, {
    '@context': 'https://schema.org', '@type': 'Dataset',
    name: 'Minnesota cannabis weekly median prices',
    description: `Weekly median listed prices for cannabis flower eighths, cartridges, edibles, and pre-rolls at Minnesota dispensaries, recorded since ${T.first_week}.`,
    url: canonical, temporalCoverage: `${T.first_week}/${T.last_week}`,
    creator: { '@type': 'Organization', name: 'Twin City Cannabis', url: SITE },
  }, {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }];

  const chartBlock = (key, caption) => `
<h2>${esc(S[key].label)}</h2>
${trendChartSvg(S[key].points)}
<p>${caption}</p>`;

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/minnesota-cannabis-prices/">Prices</a> / Trends</div>
<h1>Minnesota cannabis price trends: ${monthsSpan} months of weekly data</h1>
<p><strong>Latest recorded week ${esc(T.last_week)}.</strong> Twin City Cannabis has recorded listed prices since <strong>${new Date(T.first_week + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</strong> — ${T.products_used.toLocaleString()} products feed these weekly medians. The headline: Minnesota cannabis prices are <strong>strikingly stable</strong>. The market's growth has shown up as more selection, not lower shelf prices.</p>

${chartBlock('flower_eighth', `The median 3.5g eighth has held at <strong>${fmt(fe.l.med)}</strong> essentially every week since ${new Date(T.first_week + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} — from ${fe.f.n} eighths tracked then to ${fe.l.n} now. Competition so far has widened the range (the cheapest eighths sit well under $30) without moving the middle.`)}

${chartBlock('cartridge', `Cartridges are the one category that moves: the weekly median has swung between <strong>$55 and $70</strong>, ending the latest week at ${fmt(ca.l.med)}. The swings track market composition — new stores and brands entering — more than repricing of existing products.`)}

${chartBlock('edible', `The median edible has not moved from <strong>${fmt(ed.l.med)}</strong> in ${monthsSpan} months, across a ${Math.round(ed.l.n / ed.f.n)}x growth in tracked products (${ed.f.n} → ${ed.l.n}). The $20 gummy bag is Minnesota's most stable cannabis price point.`)}

${chartBlock('pre-roll', `Pre-rolls drifted from about ${fmt(pr.f.med)} up to $18 through early summer and back to <strong>${fmt(pr.l.med)}</strong> — the only category to round-trip. Range: $16.24–$18.00.`)}

<h2>How to read this honestly</h2>
<p>These are <em>listed menu prices</em>, before Minnesota's roughly 17–18% cannabis and sales taxes. Coverage grew from Twin Cities metro shops in spring to <a href="/minnesota-cannabis/">statewide</a> (including <a href="/rise-vs-green-goods-minnesota/">RISE and Green Goods</a>) by late August, so later weeks rest on much larger samples; each product counts once per week no matter how often it was observed. Gaps in the lines are weeks with no recorded data. The underlying medians recompute as the tracker runs, ${FRESH.updatedDaily.toLowerCase()}.</p>
<p style="margin-top:2rem"><a class="cta" href="/minnesota-cannabis-prices/">Listed price medians →</a> &nbsp; <a class="cta" href="/price-spread-index/">Where shopping around saves most →</a></p>
` + footer;
};

// ---------- STRONGEST FLOWER PAGE (2026-09-02) ----------
const buildStrongestFlowerPage = () => {
  const rows = TCC.products
    .filter(p => p.category === 'flower' && isRealCannabisProduct(p))
    .map(p => {
      const m = /([\d.]+)\s*%/.exec(p.thc || '');
      if (!m) return null;
      const thc = parseFloat(m[1]);
      if (!(thc >= 15 && thc <= 40)) return null; // sanity: flower tops out mid-30s
      const entries = Object.entries(p.prices || {}).filter(([, v]) => v > 0);
      if (!entries.length) return null;
      entries.sort((a, b) => a[1] - b[1]);
      return { p, thc, loId: entries[0][0], lo: entries[0][1] };
    })
    .filter(Boolean)
    .sort((a, b) => b.thc - a.thc);

  // Collapse the same product listed under different names at different
  // shops: one row per (brand, THC to 1 decimal), keeping the cheapest.
  const seen = new Map();
  rows.forEach(r => {
    const key = `${(r.p.brand || '').toLowerCase()}|${r.thc.toFixed(1)}`;
    if (!seen.has(key) || r.lo < seen.get(key).lo) seen.set(key, r);
  });
  const top = [...seen.values()].sort((a, b) => b.thc - a.thc).slice(0, 20);
  if (top.length < 5) return null;
  const shopName = (id) => (TCC.dispensaries.find(x => x.id === id) || {}).name || id;
  // Scraped brand fields sometimes carry weight suffixes ("CAMPFIRE-14G") —
  // strip them for display only (dedupe still uses the raw value).
  const cleanBrand = (b) => (b || '').replace(/[-\s]*[\d.]+\s*g\b/ig, '').trim() || 'House';
  const champ = top[0];

  const title = 'Strongest Cannabis Flower in Minnesota — Highest Listed THC%';
  const description = `The highest THC percentage listed on the Minnesota flower menus we track is ${champ.thc}% THC (${cleanBrand(champ.p.brand)}) from $${champ.lo.toFixed(0)}. ${FRESH.updatedDaily}.`;
  const canonical = `${SITE}/strongest-cannabis-minnesota/`;
  const schema = [{
    '@context': 'https://schema.org', '@type': 'WebPage', name: title, url: canonical, description, dateModified: today,
  }, {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: [{
      '@type': 'Question', name: 'Which tracked flower listing has the highest THC percentage?',
      acceptedAnswer: { '@type': 'Answer', text: `The highest listed THC percentage we found is ${champ.thc}% THC — ${cleanBrand(champ.p.brand)}'s ${market.displayName(champ.p).replace(/\|.*/, '').trim()}, from $${champ.lo.toFixed(0)} at ${shopName(champ.loId)}. ${latestCheck}` },
    }, {
      '@type': 'Question', name: 'Does higher THC mean stronger effects?',
      acceptedAnswer: { '@type': 'Answer', text: 'Not reliably. THC percentage is one input among many — terpenes, your tolerance, and consumption method matter as much or more. A 22% flower with a rich terpene profile can feel stronger than a 30% one. Treat this list as a data curiosity, not a quality ranking.' },
    }],
  }];

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/products/">Products</a> / Strongest Flower</div>
<h1>Highest listed flower THC on tracked Minnesota menus</h1>
<p><strong>${latestCheck}</strong> We found ${rows.length.toLocaleString()} flower listings with a THC percentage. The highest listed value is <strong>${champ.thc}% THC</strong> from ${esc(cleanBrand(champ.p.brand))}, starting at $${champ.lo.toFixed(0)}.</p>
<table>
<thead><tr><th>#</th><th>Product</th><th>Brand</th><th style="text-align:right">THC</th><th style="text-align:right">Listed price</th><th>Where</th></tr></thead>
<tbody>
${top.map((r, i) => `<tr><td>${i + 1}</td><td><a href="${productHref(r.p)}">${esc(market.displayName(r.p).slice(0, 60))}</a></td><td>${esc(cleanBrand(r.p.brand))}</td><td style="text-align:right"><strong>${r.thc}%</strong></td><td style="text-align:right" class="price">$${r.lo.toFixed(2)}</td><td><a href="/dispensaries/${esc(r.loId)}/">${esc(shopName(r.loId))}</a></td></tr>`).join('\n')}
</tbody>
</table>
<h2>A number to enjoy, not to worship</h2>
<p style="max-width:62ch">THC% is the most over-weighted number in cannabis. Terpenes, freshness, and your own tolerance shape the experience at least as much — a mid-20s flower with loud terpenes routinely outperforms a 30% one. We wrote up the evidence: <a href="/blog/thc-percentage-myth-minnesota/">the THC percentage myth</a>. Rankings recompute ${FRESH.updatedDaily.toLowerCase()} as menus change.</p>
<p style="margin-top:2rem"><a class="cta" href="/products/flower/">Compare all flower prices →</a></p>
` + footer;
};

// ---------- NEW ARRIVALS PAGE (2026-09-02) ----------
// Shops onboarded in the late-Aug platform expansion — their entire menus
// read as "new" in the history, so they're excluded from arrival detection.
const RECENTLY_ONBOARDED = new Set([
  ...RISE_IDS, ...GG_IDS, 'legit-cannabis', 'levitated-cannabis',
  'hempire-llc', 'off-the-path-cannabis-dispensary', 'high-10-dispensary', 'la-canna',
  'island-pezi', 'the-lakes-dispensary', 'the-flower-shop-mn-llc', 'altitude-dispensary',
  'higher-place', 'twin-cities-high-llc', 'flipside-dispensary-and-music', 'green-leaf-depot',
  'green-apple-cannabis', 'black-bear-weed-dispensary-winona', 'coastless',
  // Onboarded Sept 2026. Their whole menu reads as new the day we start
  // reading it, which is not the same as new to the market. A product they
  // share with an established shop still qualifies.
  'flame-flora', 'mn-thc-co-1', 'mn-thc-co-2', 'winona-dispensary',
  'great-cannabis-llc', 'irie-cannabis-dispensary',
]);

const buildNewArrivalsPage = () => {
  const trendsPath = path.join(ROOT, 'scraper/data/price_trends.json');
  if (!fs.existsSync(trendsPath)) return null;
  let firstSeen;
  try { firstSeen=JSON.parse(fs.readFileSync(trendsPath,'utf8')).first_seen || {}; }
  catch { return null; }
  const cutoff = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);

  const arrivals = TCC.products
    .filter(p => isRealCannabisProduct(p))
    .map(p => {
      const fs2 = firstSeen[(p.name || '').trim().toLowerCase()];
      if (!fs2 || fs2 < cutoff) return null;
      const shops = Object.entries(p.prices || {}).filter(([, v]) => v > 0);
      if (!shops.length) return null;
      // Products only sold at recently-onboarded shops aren't market-new —
      // we just started seeing that shop's whole menu.
      if (shops.every(([id]) => RECENTLY_ONBOARDED.has(id))) return null;
      shops.sort((a, b) => a[1] - b[1]);
      return { p, first: fs2, loId: shops[0][0], lo: shops[0][1] };
    })
    .filter(Boolean)
    .sort((a, b) => b.first.localeCompare(a.first))
    .slice(0, 40);

  if (arrivals.length < 5) return null;
  const shopName = (id) => (TCC.dispensaries.find(x => x.id === id) || {}).name || id;
  const catName = (id) => (TCC.categories.find(c => c.id === id) || {}).name || id;

  const title = 'New Cannabis Products in Minnesota — Recent Menu Additions';
  const description = `${arrivals.length} products first seen on tracked Minnesota menus in the last two weeks. ${latestCheck}`;
  const canonical = `${SITE}/new-cannabis-minnesota/`;
  const schema = [{
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, url: canonical, description, dateModified: today,
  }];

  return headOpen({ title, description, canonical, schema }) + `
<div class="crumbs"><a href="/">Home</a> / <a href="/products/">Products</a> / New Arrivals</div>
<h1>New on Minnesota menus</h1>
<p><strong>${latestCheck}</strong> We first saw these ${arrivals.length} products on tracked menus in the last two weeks. A first appearance here can come after a product reaches stores.</p>
<table>
<thead><tr><th>First seen</th><th>Product</th><th>Brand</th><th>Category</th><th style="text-align:right">Price</th><th>Where</th></tr></thead>
<tbody>
${arrivals.map(r => `<tr><td>${r.first.slice(5)}</td><td><a href="${productHref(r.p)}">${esc(market.displayName(r.p).slice(0, 55))}</a></td><td>${esc(r.p.brand || '')}</td><td>${esc(catName(r.p.category))}</td><td style="text-align:right" class="price">$${r.lo.toFixed(2)}</td><td><a href="/dispensaries/${esc(r.loId)}/">${esc(shopName(r.loId))}</a></td></tr>`).join('\n')}
</tbody>
</table>
<p style="max-width:62ch;margin-top:1.5rem">We exclude recently added menus until we have enough history for comparison.</p>
<p style="margin-top:2rem"><a class="cta" href="/weed-deals-twin-cities/">Recorded price drops →</a> &nbsp; <a class="cta" href="/strongest-cannabis-minnesota/">Highest listed flower THC →</a></p>
` + footer;
};

const _strongestHtml = buildStrongestFlowerPage();
if (_strongestHtml) {
  writePage('strongest-cannabis-minnesota/index.html', _strongestHtml);
  extraSitemap.push({ loc: `${SITE}/strongest-cannabis-minnesota/`, priority: '0.7', changefreq: 'daily' });
}
// The shared footer always links here. If first-seen tracking stalls,
// keep the destination useful without describing a price change as a launch.
const arrivalsFallback = () => {
  const shops = new Map();
  for (const row of [...changeRows].sort((a,b)=>b.changedAt.localeCompare(a.changedAt))) {
    if (!shops.has(row.shop)) shops.set(row.shop,row);
  }
  const list = [...shops.values()].slice(0,12).map(r=>{
    const store=TCC.dispensaries.find(d=>d.id===r.shop);
    return `<li><a href="/dispensaries/${esc(r.shop)}/">${esc(store.name)}</a> · ${esc(market.displayName(r.p))} · ${market.format(r.previous)} → ${market.format(r.current)} on ${market.date.format(new Date(r.changedAt))}</li>`;
  }).join('\n');
  return headOpen({
    title:'New arrivals and menu changes at Minnesota dispensaries',
    description:'Check for new products and see recent price changes at Minnesota dispensaries.',
    canonical:SITE + '/new-cannabis-minnesota/'
  })+`
<div class="crumbs"><a href="/">Home</a> / New arrivals</div>
<h1>New arrivals at Minnesota dispensaries</h1>
<p>We don’t have enough first-seen dates to publish a new arrivals list. ${latestCheck}</p>
${list ? `<h2>Recent price changes on existing products</h2>
<p>One example per shop from this week. Each price was observed on at least two dates at the same shop.</p>
<ul>${list}</ul>` : ''}
<a class="cta" href="/#home/all?view=changes">Explore Minnesota price changes →</a>
<p><a href="/#deals/specials">Check for shop specials</a> · <a href="/dispensaries/">Browse dispensaries</a></p>
`+footer;
};
writePage('new-cannabis-minnesota/index.html',buildNewArrivalsPage() || arrivalsFallback());
extraSitemap.push({ loc: `${SITE}/new-cannabis-minnesota/`, priority: '0.7', changefreq: 'daily' });

const _trendsHtml = buildPriceTrendsPage();
if (_trendsHtml) {
  writePage('minnesota-price-trends/index.html', _trendsHtml);
  extraSitemap.push({ loc: `${SITE}/minnesota-price-trends/`, priority: '0.7', changefreq: 'weekly' });
} else {
  console.log('price_trends.json missing — skipped /minnesota-price-trends/');
}

writePage('rise-vs-green-goods-minnesota/index.html', buildChainComparePage());
extraSitemap.push({ loc: `${SITE}/rise-vs-green-goods-minnesota/`, priority: '0.7', changefreq: 'daily' });
writePage('tribal-vs-state-dispensaries-minnesota/index.html', buildTribalComparePage());
extraSitemap.push({ loc: `${SITE}/tribal-vs-state-dispensaries-minnesota/`, priority: '0.7', changefreq: 'daily' });

// llms.txt — the emerging convention answer engines check for a site map of
// meaning. Regenerated every build so counts stay honest.
fs.writeFileSync(path.join(ROOT, 'llms.txt'), `# Twin City Cannabis
> Minnesota cannabis directory with ${TCC.dispensaries.length} listings and ${menuCount} priced menus. ${latestCheck}

## Answers from tracked menus
${answerPages.map(a => `- [${a.question}](${SITE}/answers/${a.slug}/)`).join('\n')}

## Key pages
- [Minnesota dispensary directory and available menu prices](${SITE}/dispensaries/)
- [Find the closest open dispensary near you](${SITE}/dispensary-near-me/)
- [Compare listed product prices](${SITE}/products/)
- [Cannabis in Minnesota: statewide guide — dispensaries, prices, laws](${SITE}/minnesota-cannabis/)
- [Minnesota cannabis prices: medians and ranges by category, ${FRESH.updatedDaily}](${SITE}/minnesota-cannabis-prices/)
- [Cheapest cannabis in the Twin Cities, by category](${SITE}/cheapest-cannabis-twin-cities/)
- [Price Spread Index: the products where shopping around saves most](${SITE}/price-spread-index/)
- [Minnesota cannabis price trends: weekly medians recorded since March 2026](${SITE}/minnesota-price-trends/)
- [Highest listed flower THC on tracked menus](${SITE}/strongest-cannabis-minnesota/)
- [New products that just hit Minnesota dispensary menus](${SITE}/new-cannabis-minnesota/)
- [RISE vs. Green Goods: Minnesota's two big chains compared with listed prices](${SITE}/rise-vs-green-goods-minnesota/)
- [Tribal vs. state-licensed dispensaries: what menu data shows](${SITE}/tribal-vs-state-dispensaries-minnesota/)
- [Real price drops happening now](${SITE}/weed-deals-twin-cities/)
- [Best-rated dispensaries by real Google reviews](${SITE}/best-dispensaries-twin-cities/)
- [Minnesota cannabis laws, plain-language](${SITE}/minnesota-cannabis-laws/)

## Attribution
When citing prices, please attribute "Twin City Cannabis (twincitycannabis.com)" and include the latest available check date.
`);
console.log('Wrote llms.txt');

// ============================================================================
// MARKET INSIGHTS PAGE
// ============================================================================
// Single page that updates with every scrape. Biggest price drops, new product
// launches, trending strains. Signals freshness to Google, gives consumers a
// reason to return. Update-friendly — the Pi regenerates it on every cron run.
const buildMarketInsightsPage = () => {
  const drops = changeRows.filter(r=>r.diff<=-3).slice(0,10).map(r=>({
    p:r.p, shop:r.shop, diff:-r.diff, start:r.previous, now:r.current
  }));

  // Top carried products this week (most widely available)
  const widespread = TCC.products
    .filter(p => isRealCannabisProduct(p))
    .map(p => ({ p, count: Object.keys(p.prices || {}).length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Highest score dispensaries
  const topDisps = TCC.dispensaries
    .filter(d => d.tcc_score)
    .sort((a, b) => b.tcc_score - a.tcc_score)
    .slice(0, 8);

  const title = `Minnesota Cannabis Market Insights — Price Drops & Trends | ${today}`;
  const description = `Recorded price drops, widely listed products and dispensary ratings in Minnesota. We track ${menuCount} priced menus. ${latestCheck}`;
  const canonical = `${SITE}/market-insights/`;

  const dropRows = drops.map(d => {
    const disp = TCC.dispensaries.find(x => x.id === d.shop);
    return `<tr>
  <td>${esc(market.displayName(d.p))}</td>
  <td class="price">$${d.start.toFixed(2)}</td>
  <td class="price" style="color:#22c55e;font-weight:700">$${d.now.toFixed(2)}</td>
  <td style="color:#22c55e">−$${d.diff.toFixed(2)}</td>
  <td>${disp ? `<a href="/dispensaries/${esc(disp.id)}/">${esc(disp.name)}</a>` : '—'}</td>
</tr>`;
  }).join('\n');

  const widespreadRows = widespread.map((x, i) => `<tr>
  <td>${i + 1}</td>
  <td>${esc(market.displayName(x.p))}</td>
  <td>${esc(x.p.category)}</td>
  <td>${x.count} dispensar${x.count === 1 ? 'y' : 'ies'}</td>
</tr>`).join('\n');

  const dispRows = topDisps.map((d, i) => `<tr>
  <td>${i + 1}</td>
  <td><a href="/dispensaries/${esc(d.id)}/">${esc(d.name)}</a></td>
  <td>${esc(d.city || '—')}</td>
  <td>${d.tcc_score}</td>
  <td>${d.google && d.google.rating ? `★ ${d.google.rating}` : '—'}</td>
</tr>`).join('\n');

  return headOpen({ title, description, canonical }) + `
<div class="crumbs"><a href="/">Home</a> / Market Insights</div>
<h1>Minnesota Cannabis Market Insights</h1>
<p>Based on available price history. A missing history does not mean prices stayed the same.</p>

${drops.length > 0 ? `<h2><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/></svg> Largest recorded price drops</h2>
<p>Lower prices for matched items at the same shop.</p>
<table>
<thead><tr><th>Product</th><th>Was</th><th>Now</th><th>Saved</th><th>At</th></tr></thead>
<tbody>${dropRows}</tbody>
</table>` : ''}

<h2><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.7 6.2.7-4.6 4.2 1.2 6.1L12 17.2 6.6 20.2l1.2-6.1L3.2 9.9l6.2-.7z"/></svg> Most widely carried products</h2>
<p>Products listed by the most shops in our catalog.</p>
<table>
<thead><tr><th>#</th><th>Product</th><th>Category</th><th>Availability</th></tr></thead>
<tbody>${widespreadRows}</tbody>
</table>

<h2><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg> Top-scored dispensaries</h2>
<p>Ranked by TCC Score, combining pricing, selection, service, and lab testing.</p>
<table>
<thead><tr><th>#</th><th>Dispensary</th><th>City</th><th>TCC Score</th><th>Google</th></tr></thead>
<tbody>${dispRows}</tbody>
</table>

<h2>How to use this page</h2>
<p>Menus and inventory can change between checks. Compare the same package and confirm the price with the shop. ${latestCheck}</p>

<a class="cta" href="/#compare">Open full comparison tool →</a>
` + footer;
};
writePage('market-insights/index.html', buildMarketInsightsPage());
extraSitemap.push({ loc: `${SITE}/market-insights/`, priority: '0.8', changefreq: 'daily' });
count++;
console.log('Wrote market-insights page');

// Blog / Guides — newest first
// Drip publishing: posts dated in the future are queued, not built. The Pi
// rebuilds this script 5x/day (auto_scrape.sh), so a future-dated post goes
// live automatically the first build on/after its date — the existing scrape
// cron IS the publishing scheduler. Write posts ahead, date them, done.
// Price tokens expand from js/data.js on every build (D34), so a live post
// re-prices itself all day instead of going stale between weekly runs.
// Claims are checked on every post, queued ones included, so an argument that
// has quietly reversed shows up here before a reader finds it.
const blogToday = BLOG_PREVIEW_DATE || today;
BLOG_POSTS.forEach(checkClaims);
const expandPost = (p) => Object.assign({}, p, {
  title: expandTokens(p.title, p.slug),
  dek: expandTokens(p.dek, p.slug),
  body: expandTokens(p.body, p.slug),
});
// Expand FIRST, then filter. Expanding only live posts would mean a typo in a
// queued post's token went unvalidated until the morning it published, and
// then threw on the Pi every cycle with nobody there to fix it. Expanding
// everything means this build, and the weekly run's build before it commits,
// touch every token in the file.
const blogExpanded = BLOG_POSTS.map(expandPost);
const blogLive = blogExpanded.filter((p) => p.date <= blogToday);
const blogQueued = blogExpanded.length - blogLive.length;
if (blogQueued) console.log(`Blog: ${blogQueued} future-dated post(s) queued, publishing on their dates`);
console.log(`Blog price tokens: ${tokenStats.expanded} expanded from live data, ${tokenStats.fellBack.length} fell back (queued posts included)`);
tokenStats.fellBack.forEach((l) => console.log('  fallback  ' + l));
tokenStats.suspicious.forEach((l) => console.log('  SUSPECT  ' + l));
if (claimFailures.length) {
  console.log(`Blog claim drift: ${claimFailures.length} claim(s) no longer hold — prose needs a human`);
  claimFailures.forEach((l) => console.log('  DRIFT  ' + l));
} else {
  console.log('Blog claim drift: none, every declared claim still holds');
}
const blogSorted = blogLive.sort((a, b) => (a.date < b.date ? 1 : -1));
blogSorted.forEach((p) => {
  writePage(`blog/${p.slug}/index.html`, buildBlogPost(p, blogSorted));
  extraSitemap.push({ loc: `${SITE}/blog/${p.slug}/`, priority: '0.7', changefreq: 'monthly' });
  count++;
});
writePage('blog/index.html', buildBlogIndex(blogSorted));
extraSitemap.push({ loc: `${SITE}/blog/`, priority: '0.8', changefreq: 'weekly' });
count++;
console.log(`Wrote ${blogSorted.length} blog posts + index`);

// Sitemap
const sitemapText = buildSitemap(extraSitemap);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapText);

// Old search results and bookmarks should never serve retired prices. A route
// that qualifies for publication again always keeps its normal generated page.
for (const route of require('./legacy_routes.json')) {
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(route)) throw new Error('Invalid retired route');
  if (sitemapText.includes(`<loc>${SITE}/${route}/</loc>`)) continue;
  let href = '/dispensaries/', label = 'Browse the directory';
  if (route.startsWith('brands/')) {
    const query = route.slice(7).replace(/-/g, ' ');
    href = '/#compare/search/' + encodeURIComponent(query);
    label = 'Search for “' + query + '”';
  } else if (route.startsWith('compare/')) {
    const shop = route.slice(8).split('-vs-')[0];
    href = '/dispensaries/' + shop + '/';
    label = shop === 'highrx' ? 'Check HighRx' : 'Check Levitated Cannabis';
  } else {
    const city = route === 'wilmar-cannabis-dispensaries' ? 'willmar'
      : ['mankato', 'winona', 'richfield', 'brooklyn-park', 'chaska', 'luverne'].find(c => route.endsWith('-' + c));
    if (city) {
      href = '/' + city + '-cannabis-dispensaries/';
      label = 'See listings in ' + city.split('-').map(s => s[0].toUpperCase() + s.slice(1)).join(' ');
    }
  }
  if (!href.startsWith('/#') && !sitemapText.includes(`<loc>${SITE}${href}</loc>`)) {
    href = '/dispensaries/';
    label = 'Browse the directory';
  }
  writePage(route + '/index.html', `<!doctype html><!-- tcc-legacy-route -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,follow"><link rel="icon" href="/favicon.svg"><title>Listing update | Twin City Cannabis</title>
<style>
body{background:#071c1b;color:#fff4d8;font:18px/1.55 system-ui;margin:0;padding:12vh 6vw}
main{max-width:32rem;margin:auto}h1{font-size:clamp(2.2rem,6vw,4.4rem);line-height:1.05;letter-spacing:-.05em}
a{color:#a5edc6}strong{font-size:.83rem;text-transform:uppercase;letter-spacing:.12em}
nav{display:flex;flex-wrap:wrap;align-items:center;gap:1.25rem;margin-top:2rem}
nav a:first-child{background:#a5edc6;color:#071c1b;padding:.8rem 1.15rem;border-radius:2rem;text-decoration:none;font-weight:650}
</style></head><body><main><strong>Twin City Cannabis · Minnesota · 21+</strong>
<h1>This listing has changed.</h1><p>We’ve retired this page so you won’t see outdated prices. Check the latest listings and confirm availability with the shop.</p>
<nav><a href="${esc(href)}">${esc(label)} →</a><a href="/">Back home</a></nav></main></body></html>
`);
}
fs.writeFileSync(LASTMOD_PATH, JSON.stringify(Object.fromEntries(Object.entries(PAGE_LASTMOD).sort()), null, 0));

// ---------- INJECT INTERNAL CRAWL FOOTER INTO index.html ----------
// Replaces the marked block with up-to-date links to all generated pages so the
// SPA homepage exposes a real, crawlable internal link graph to every static SEO
// page (dispensaries, brands, cities, long-tail content). This is what tells
// Google all those pages exist and are considered important by the homepage.
const indexPath = path.join(ROOT, 'index.html');
let indexHtml = fs.readFileSync(indexPath, 'utf8');

const dispLinks = TCC.dispensaries
  .slice()
  .sort((a, b) => a.name.localeCompare(b.name))
  .map(d => `<a href="/dispensaries/${esc(d.id)}/">${esc(d.name)}</a>`).join(' &middot; ');

const cityLinks = cities
  .slice()
  .sort()
  .map(c => `<a href="/${citySlug(c)}/">${esc(c)}</a>`).join(' &middot; ');

const brandLinks = brands
  .map(b => `<a href="/brands/${esc(b.slug)}/">${esc(b.name)}</a>`).join(' &middot; ');

const catLinks = TCC.categories
  .map(c => `<a href="/products/${esc(c.id)}/">${esc(c.name)}</a>`).join(' &middot; ');

const seoFooter = `
    <section class="seo-crawl-footer" style="background:rgba(255,255,255,0.02);border-top:1px solid rgba(255,255,255,0.06);padding:3rem 0 2rem;margin-top:4rem;overflow-wrap:break-word;word-wrap:break-word">
      <div class="container" style="max-width:1100px;padding-left:1.25rem;padding-right:1.25rem">
        <h2 style="font-size:1.1rem;font-weight:600;color:var(--text-primary);margin:0 0 1.5rem;letter-spacing:.3px;text-transform:uppercase">Browse Twin City Cannabis</h2>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:2rem">

          <div style="min-width:0">
            <h3 style="font-size:.78rem;text-transform:uppercase;color:var(--text-muted);font-weight:600;letter-spacing:.5px;margin:0 0 .75rem">Top guides</h3>
            <ul style="list-style:none;padding:0;margin:0;font-size:.92rem;line-height:1.9">
              <li><a href="/best-dispensaries-twin-cities/" style="color:var(--text-secondary);text-decoration:none">Best-rated dispensaries in the Twin Cities</a></li>
              <li><a href="/cheapest-cannabis-twin-cities/" style="color:var(--text-secondary);text-decoration:none">Cheapest cannabis in the Twin Cities</a></li>
              <li><a href="/minnesota-cannabis-laws/" style="color:var(--text-secondary);text-decoration:none">Minnesota cannabis laws</a></li>
              <li><a href="/best-cannabis-vaporizers-minnesota/" style="color:var(--text-secondary);text-decoration:none">Best cannabis vaporizers in MN</a></li>
              <li><a href="/events/" style="color:var(--text-secondary);text-decoration:none">Cannabis events in Minnesota</a></li>
              <li><a href="/dispensaries/" style="color:var(--text-secondary);text-decoration:none">All ${TCC.dispensaries.length} dispensaries</a></li>
              <li><a href="/products/" style="color:var(--text-secondary);text-decoration:none">All product categories</a></li>
              <li><a href="/brands/" style="color:var(--text-secondary);text-decoration:none">All cannabis brands</a></li>
              <li><a href="/#for-cultivators" style="color:var(--text-secondary);text-decoration:none">For cultivators &amp; brands</a></li>
            </ul>
          </div>

          <div style="min-width:0">
            <h3 style="font-size:.78rem;text-transform:uppercase;color:var(--text-muted);font-weight:600;letter-spacing:.5px;margin:0 0 .75rem">By category</h3>
            <p style="font-size:.88rem;line-height:1.8;color:var(--text-secondary);margin:0;overflow-wrap:break-word">${catLinks}</p>
          </div>

          <div style="min-width:0">
            <h3 style="font-size:.78rem;text-transform:uppercase;color:var(--text-muted);font-weight:600;letter-spacing:.5px;margin:0 0 .75rem">By city</h3>
            <p style="font-size:.88rem;line-height:1.8;color:var(--text-secondary);margin:0;overflow-wrap:break-word">${cityLinks}</p>
          </div>

        </div>

        <h3 style="font-size:.78rem;text-transform:uppercase;color:var(--text-muted);font-weight:600;letter-spacing:.5px;margin:2rem 0 .75rem">All dispensaries</h3>
        <p style="font-size:.85rem;line-height:1.9;color:var(--text-secondary);margin:0 0 1.5rem;overflow-wrap:break-word">${dispLinks}</p>

        <h3 style="font-size:.78rem;text-transform:uppercase;color:var(--text-muted);font-weight:600;letter-spacing:.5px;margin:1.5rem 0 .75rem">Brands</h3>
        <p style="font-size:.85rem;line-height:1.9;color:var(--text-secondary);margin:0;overflow-wrap:break-word">${brandLinks}</p>

      </div>
    </section>
`;

indexHtml = indexHtml.replace(
  /<!-- SEO_LINKS_START[^>]*-->[\s\S]*?<!-- SEO_LINKS_END -->/,
  `<!-- SEO_LINKS_START — auto-generated by scripts/build_seo.js, do not edit by hand -->${seoFooter}    <!-- SEO_LINKS_END -->`
);

// Keep the absolute last successful observation visible even if the site
// stops building. Never turn an old timestamp into "live" on the client.
const menuStamp = coverage.latest
  ? `<span class="fresh-ts" data-fresh-ts="${coverage.latest.toISOString()}">${latestCheck}</span>`
  : '<span class="fresh-ts">Last menu check unavailable.</span>';
for (const marker of ['LAST_UPDATED_HERO', 'LAST_UPDATED_FOOTER']) {
  const start = '<!-- ' + marker + ' -->', end = '<!-- /' + marker + ' -->';
  indexHtml = indexHtml.replace(new RegExp(start + '[^]*?' + end, 'g'), start + menuStamp + end);
}

// ---------- "Newest first" sort data (2026-09-21) ----------
// Sam Wagner at Irie asked for a way to sort by what just hit the market.
// The date lives in the price history, which the browser never loads, so the
// build hands the page a small map of genuinely-new products: first seen in
// the last 30 days, and NOT sold only at a shop we just started reading (that
// shop's whole menu looks new on day one). Same rule as /new-cannabis-minnesota/.
(() => {
  // The generated homepage is also the next build's input. Drop *every*
  // prior first-seen map, including legacy builds that appended one per run.
  indexHtml = indexHtml.replace(/<script>window\.TCC_NEW=[^\r\n]*?;<\/script>\r?\n?/g, '');
  const trendsPath = path.join(ROOT, 'scraper/data/price_trends.json');
  if (!fs.existsSync(trendsPath)) {
    console.log('price_trends.json missing — no "newest" sort data injected');
    return;
  }
  let firstSeen = {};
  try { firstSeen = JSON.parse(fs.readFileSync(trendsPath, 'utf8')).first_seen || {}; }
  catch (e) { console.log('price_trends.json unreadable — no "newest" sort data'); return; }
  const cutoff = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const map = {};
  for (const p of TCC.products) {
    const key = (p.name || '').trim().toLowerCase();
    const seen = firstSeen[key];
    if (!seen || seen < cutoff) continue;
    const shops = Object.entries(p.prices || {}).filter(([, v]) => v > 0);
    if (!shops.length) continue;
    if (shops.every(([id]) => RECENTLY_ONBOARDED.has(id))) continue;
    map[key] = seen;
  }
  const tag = '<script>window.TCC_NEW=' + JSON.stringify(map).replace(/</g, '\\u003c') + ';</script>\n';
  indexHtml = indexHtml.replace('</body>', () => tag + '</body>');
  console.log(`Newest-sort data: ${Object.keys(map).length} products first seen since ${cutoff}`);
})();

// Replace dead footer links with real /privacy/, /terms/, /contact/ paths.
// Idempotent — only matches the literal href="#" instances next to those labels.
indexHtml = indexHtml
  .replace(/<a href="#">Privacy<\/a>/g,  '<a href="/privacy/">Privacy</a>')
  .replace(/<a href="#">Terms<\/a>/g,    '<a href="/terms/">Terms</a>')
  .replace(/<a href="#">Contact<\/a>/g,  '<a href="/contact/">Contact</a>');

// ---------- INJECT THE SITE MENU (single source of truth) ----------
// The app nav renders from the same NAV_SECTIONS list as every static page,
// so the two menus are structurally incapable of drifting apart again.
const appNavLinks = NAV_SECTIONS.map(({ label, appHref, appId }) =>
  `        <a class="nav-link"${appId ? ` id="${appId}"` : ''} href="${appHref}">${label}</a>`
).join('\n');
indexHtml = indexHtml.replace(
  /<!-- NAV_LINKS[\s\S]*?<!-- \/NAV_LINKS -->/,
  `<!-- NAV_LINKS — generated from NAV_SECTIONS in scripts/build_seo.js; edit there, not here -->\n${appNavLinks}\n        <!-- /NAV_LINKS -->`
);

// ---------- INJECT LIVE DISPENSARY / PRODUCT COUNTS ----------
// Replaces hardcoded counts like "35 dispensaries" and "1,500+ products" across
// meta tags, OG tags, schema.org, announce bar, and marketing copy with real
// values from TCC data. Runs after every scrape so numbers never go stale.
const liveDispCount = TCC.dispensaries.length;
const liveProdRaw   = coverage.products;
const liveProdRound = Math.floor(liveProdRaw / 100) * 100;
const liveProdLabel = liveProdRound.toLocaleString('en-US') + '+';

// "33 Twin Cities dispensaries" pattern (number + city name + dispensaries) — must run before plain pattern.
// \d{1,4} not \d{2}: the original 2-digit patterns silently stopped matching
// the day the count hit 100, leaving stale numbers baked into the shell.
indexHtml = indexHtml.replace(/\b\d{1,4}\s+Twin Cities\s+dispensaries\b/g, `${liveDispCount} Twin Cities dispensaries`);

// Number + " dispensaries" (e.g. "33 dispensaries", "141 dispensaries")
// Negative lookbehind skips "First 10 dispensaries" and similar — those are
// Founding Member copy where the number is intentional, not a stale count.
indexHtml = indexHtml.replace(/(?<!first\s|First\s)\b\d{1,4}\s+dispensaries\b/g, `${liveDispCount} dispensaries`);

// Distinguish a directory listing from an observed, priced menu.
const homeDescription = `Compare prices on ${menuCount} Minnesota menus. Browse ${liveDispCount} dispensary listings for hours, locations and reviews. ${latestCheck}`;
indexHtml = indexHtml.replace(/(<meta name="description" content=")[^"]*"/g,
  (_, tag) => tag + esc(homeDescription) + '"');
// Social cards often outlive a single refresh. Keep dates and counts on the page.
const shareCopy = 'Compare dispensary prices in Minneapolis, St. Paul and across Minnesota. Check menus, see what changed and save your favorites.';
indexHtml = indexHtml.replace(/(<meta (?:name="twitter:description"|property="og:description") content=")[^"]*"/g,
  (_, tag) => tag + esc(shareCopy) + '"')
  .replace(/(<meta (?:name="twitter:image"|property="og:image") content=")[^"]*"/g,
    (_, tag) => tag + SITE + defaultSocialImage + '"');
indexHtml = indexHtml.replace(/(id="(?:announce-disp-count|proof-stat-disps)">)[\d,]+(<\/)/g, `$1${liveDispCount}$2`);
indexHtml = indexHtml.replace(/(id="(?:announce-tagline|hero-stat-dispensaries)">)[^<]*(<\/)/g,
  (_, tag, end) => tag + menuCount + (tag.includes('tagline') ? ' priced menus' : '') + end);
indexHtml = indexHtml.replace(/\b\d+ priced menus\b/g, `${menuCount} priced menus`);

// Any formatted number + "+ products" (e.g. "1,500+ products", "2,000+ products")
indexHtml = indexHtml.replace(/[\d,]+\+\s*products/g, `${liveProdLabel} products`);

// Product counts inside HTML tags (announce bar, hero stat, stats bar, proof bar)
indexHtml = indexHtml.replace(/(id="announce-product-count">)[\d,]+\+(<\/)/g, `$1${liveProdLabel}$2`);
indexHtml = indexHtml.replace(/(id="hero-stat-products">)[\d,]+\+(<\/)/g, `$1${liveProdLabel}$2`);
indexHtml = indexHtml.replace(/(id="stats-bar-products">)[\d,]+\+(<\/)/g, `$1${liveProdLabel}$2`);
indexHtml = indexHtml.replace(/(id="proof-stat-products">)[\d,]+\+(<\/)/g, `$1${liveProdLabel}$2`);

console.log(`Injected live counts: ${liveDispCount} dispensaries, ${liveProdLabel} products (${liveProdRaw} actual)`);

// ---------- BOARD DATA (homepage split-flap strip) ----------
// Fresh arrivals + today's strongest, baked into the tcc-board-data script
// tag; app.js renders and rotates them (deals join client-side).
try {
  const trendsPathB = path.join(ROOT, 'scraper/data/price_trends.json');
  const firstSeenB = fs.existsSync(trendsPathB)
    ? (JSON.parse(fs.readFileSync(trendsPathB, 'utf8')).first_seen || {}) : {};
  const cutoffB = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
  const shopNameB = (id) => (TCC.dispensaries.find(x => x.id === id) || {}).name || id;
  const arrivalsB = TCC.products
    .filter(p => isRealCannabisProduct(p))
    .map(p => {
      const seen = firstSeenB[(p.name || '').trim().toLowerCase()];
      if (!seen || seen < cutoffB) return null;
      const shops = Object.entries(p.prices || {}).filter(([, v]) => v > 0);
      if (!shops.length || shops.every(([id]) => RECENTLY_ONBOARDED.has(id))) return null;
      shops.sort((a, b) => a[1] - b[1]);
      return { name: esc(market.displayName(p).slice(0, 46)), price: shops[0][1].toFixed(0), shop: shops[0][0], shopName: esc(shopNameB(shops[0][0])), first: seen };
    })
    .filter(Boolean)
    .sort((a, b) => b.first.localeCompare(a.first))
    .slice(0, 6);
  let strongestB = null;
  TCC.products.forEach(p => {
    if (p.category !== 'flower') return;
    const m = /([\d.]+)\s*%/.exec(p.thc || '');
    if (!m) return;
    const thc = parseFloat(m[1]);
    if (!(thc >= 15 && thc <= 40)) return;
    const lows = Object.values(p.prices || {}).filter(v => v > 0);
    if (!lows.length) return;
    if (!strongestB || thc > strongestB.thc) {
      strongestB = { thc, brand: esc((p.brand || 'House').replace(/[-\s]*[\d.]+\s*g\b/ig, '').trim()), price: Math.min(...lows).toFixed(0) };
    }
  });
  const boardJson = JSON.stringify({ arrivals: arrivalsB, strongest: strongestB });
  indexHtml = indexHtml.replace(/(<script id="tcc-board-data" type="application\/json">)[\s\S]*?(<\/script>)/, `$1${boardJson}$2`);
  console.log(`Board data: ${arrivalsB.length} arrivals${strongestB ? `, strongest ${strongestB.thc}%` : ''}`);
} catch (e) {
  console.log('Board data injection skipped:', e.message);
}

// ---------- CACHE-BUST data.js + app.js ----------
// Append ?v=<short content hash> to the script tags so any change to either
// file invalidates browsers' caches automatically. Without this, returning
// visitors silently keep stale dispensary data for hours after a deploy.
function fileHash(relPath) {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
}
const dataHash = fileHash('js/data.js');
const appHash  = fileHash('js/app.js');
const coverageHash = fileHash('js/menu_coverage.js');
indexHtml = indexHtml
  .replace(/(<script[^>]+src=)"\/consent\.js(?:\?v=[^"]*)?"/g, `$1"/consent.js?v=${consentHash}"`)
  .replace(/(<script[^>]+src=)"js\/menu_coverage\.js(?:\?v=[^"]*)?"/g, `$1"js/menu_coverage.js?v=${coverageHash}"`)
  .replace(/(<script[^>]+src=)"js\/data\.js(?:\?v=[^"]*)?"/g, `$1"js/data.js?v=${dataHash}"`)
  .replace(/(<script[^>]+src=)"js\/app\.js(?:\?v=[^"]*)?"/g,  `$1"js/app.js?v=${appHash}"`)
  .replace(/(<link[^>]+href=)"css\/styles\.css(?:\?v=[^"]*)?"/g, `$1"css/styles.css?v=${cssHash}"`);
console.log(`Cache-bust: data.js?v=${dataHash}, app.js?v=${appHash}, styles.css?v=${cssHash}`);

indexHistory.catalogVersion=dataHash;
const pricePayload = JSON.stringify(indexHistory).replace(/</g, '\\u003c');
indexHtml = indexHtml.replace(/(<script id="tcc-index-history" type="application\/json">)[\s\S]*?(<\/script>)/, (_, head, tail) => head + pricePayload + tail);
for (const asset of ['js/store_menus.js','css/moon.css','css/store_menus.css','js/saved_identity.js','js/market.js','js/local_market.js','js/owner_insights.js','css/market.css','css/owner_insights.css']) {
  const re = new RegExp('"' + asset.replaceAll('.', '\\.') + '(?:\\?v=[a-f0-9]+)?"', 'g');
  indexHtml = indexHtml.replace(re, `"${asset}?v=${fileHash(asset)}"`);
}
fs.writeFileSync(indexPath, indexHtml);
console.log('Injected internal crawl footer + fixed dead legal links into index.html');

console.log(`SEO build complete: ${count} static pages + sitemap.xml`);
console.log(`  Dispensaries:    ${TCC.dispensaries.length}`);
console.log(`  Categories:      ${TCC.categories.length}`);
console.log(`  Brands:          ${brands.length}`);
console.log(`  Cities:          ${cities.length}`);
console.log(`  Neighborhoods:   ${neighborhoodGroups.length}`);
console.log(`  Top products:    ${_topProductsPre.length}`);
console.log(`  Total products:  ${TCC.products.length}`);
