// ============================================================
// Twin City Cannabis — App Logic
// Hash routing, page rendering, search, filters, interactivity
// ============================================================

(function() {
    'use strict';

    // ─── HTML escape — prevents XSS from scraped data in innerHTML ──────────
    const _escMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    const esc = (s) => s == null ? '' : String(s).replace(/[&<>"']/g, c => _escMap[c]);

    // ─── Geolocation for "Near me" sorting ───────────────────────────────
    let _userLat = null, _userLng = null;
    function _haversine(lat1, lng1, lat2, lng2) {
        const R = 3959; // miles
        const toRad = d => d * Math.PI / 180;
        const dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1);
        const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng/2)**2;
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
    function _getDistanceMi(d) {
        if (_userLat == null || !d.lat || !d.lng) return null;
        return Math.round(_haversine(_userLat, _userLng, d.lat, d.lng) * 10) / 10;
    }
    function _requestLocation() {
        return new Promise((resolve) => {
            if (_userLat != null) return resolve(true);
            if (!navigator.geolocation) return resolve(false);
            navigator.geolocation.getCurrentPosition(
                (pos) => { _userLat = pos.coords.latitude; _userLng = pos.coords.longitude; resolve(true); },
                () => resolve(false),
                { timeout: 8000, maximumAge: 300000 }
            );
        });
    }

    // ─── Cannabis-only filter — keep this in sync with build_seo.js ─────────
    // Scraper data leaks humidity packs, rolling papers, electrolyte sticks,
    // glass bowls, kits, etc. all mis-tagged as "flower". We apply two layers:
    // a name regex blocklist + per-category minimum price floors.
    const ACCESSORY_RE = new RegExp([
        'bowl', 'pipe', 'bong', '\\brig\\b', 'banger', 'nail\\b', 'carb cap', 'dabber',
        // 'case' and 'jar' are how flower is sold, not accessories. Real
        // accessory cases are matched explicitly below. (2026-09-15)
        'dab tool', 'dab rag', 'rags?\\b', '\\btray', 'holder',
        '(?:vape|battery|storage|carrying|travel|glass|pipe|stash|smell[\\s-]?proof)\\s*case',
        'ashtray', 'grinder', 'lighter', 'matches?', 'torch', 'butane',
        'mill plate', '\\bmill\\b', '\\bplate\\b', 'replacement plate',
        'battery', 'batteries', 'wick', '510 thread', 'mod\\b', '\\bcoil',
        'capsule', 'dosing capsule', 'humidor', 'boveda', 'humidipak',
        'cleaner', 'cleaning', 'cotton bud', 'cotton swab', 'q.?tip',
        // A bare 'kit' dropped DIY pre-roll kits, which are loose flower.
        '(?:starter|dab|smoking|smoke|vape|grinder|rolling|glass)\\s*kit', 'happy kit',
        'nectar collector', 'dab grab', 'honey straw', 'silicone container',
        'bud kup', '\\bkup\\b', '\\bgo stik\\b', '\\bstik\\b', 'roller\\b',
        '\\bpax\\b', 'dynavap', 'storz', 'volcano\\b', '\\bccell\\b', 'ccell go',
        'puffco', 'dr.? dabber', 'kandypens', 'davinci', 'firefly', 'pulsar',
        'kodo\\b', 'icons? - ', 'icons\\b',
        'rolling paper', 'rolling tray', 'raw cone', 'blunt cone', 'blunt cones',
        'pre.?rolled tips?', 'pre.?roll case', 'pre.?roll card', 'preroll card',
        'wraps?\\b', 'blunt wrap', 'hemp wrap',
        'filter tip', 'filter\\b', 'wood tip', 'glass tip', 'roach',
        '^raw ', '\\braw\\s', 'blazy', 'futurola', '\\booze\\b', 'barbasol', 'king palm',
        'juicy jay', 'zig.?zag', 'elements\\b', 'ocb\\b',
        'velcro label', 'sticker', 'merch\\b', 't.?shirt', 'hoodie', 'hat\\b', 'beanie',
        'coloring book', 'color book', 'exit bag', 'koozie', 'magnifier',
        'screens?\\b', 'root riot', 'cube\\b(?!.*gummy)', 'shears', 'electrolyte', 'probiotic',
        'pre.?workout', 'sunblaster', 'garden', 'wrapping paper', 'gift wrap',
        'fanny pack', 'backpack', 'tote bag', 'dugout', 'keychain',
        'on a stoop', 'holiday elf', 'christmas', 'ornament',
        'almonds?\\b', 'pretzels?\\b', 'popcorn', 'chips\\b', 'crackers?\\b',
        'beef jerky', 'jerky\\b', 'gum\\b(?!my)',
        'seeds?\\b', 'genetics\\b',
        'donation', 'lab fee', 'testing fee', 'delivery fee', 'membership',
        'consultation', 'gift card', 'merchandise',
    ].join('|'), 'i');

    const MIN_PRICE_BY_CATEGORY = {
        'flower':      12,
        'pre-roll':    5,
        'cartridge':   20,
        'edible':      4,
        'concentrate': 18,
        'topical':     8,
        'tincture':    15,
        'beverage':    4,
    };

    const _lowestPriceOf = (p) => {
        const v = Object.values(p.prices || {});
        return v.length ? Math.min(...v) : null;
    };

    // Category-specific sanity: does the name actually look like its category?
    const _NOT_ANYTHING_CANNABIS_RE = /\b(book|handbook|field guide|guide to|coloring|foundation|fertilizer|soil\b|nutrient|rooting|grow tent|tent kit|field\s*guide|textbook|novel|story|bible)\b/i;

    const _FLOWER_WEIGHT_RE = /\b(1\/8|1\/4|1\/2|eighth|quarter|half\s*oz|ounce|oz\b|\d+(?:\.\d+)?\s*g(?:rams?)?\b|mixed\s*bud|whole\s*flower|pre.?pack)\b/i;
    const _FLOWER_KEYWORD_RE = /\b(flower|bud|nug|smalls|popcorn|ground\b|shake\b)\b/i;
    const _NOT_FLOWER_RE = /\b(cart(ridge)?|disposable|vape|shot|seltzer|soda|drink|tonic|lemonade|iced\s*tea|fl\s*oz|gummi|chocolate|candy|brownie|cookie|chew|mint|honey|lotion|balm|salve|bath\s*bomb|dab|wax|shatter|rosin|hash|tincture|dropper|capsule|softgel|book|bible|textbook|blend|deodorant|headband|blanket|guasha|bronners|soap\b|koozie|keychain|jewel|stoop|holiday|ornament|pack\b|box\b|scarf|buddy|pass\b|wash|immunity|mushroom|spirulina|wellness|roller|stik\b)\b/i;
    const _MG_RE = /\b\d+\s*mg\b/i;
    // Obviously not-cannabis words — supplements, household, pet products,
    // merchandise, etc. that get mistakenly tagged with a cannabis category.
    const _NON_CANNABIS_SIGNAL_RE = /\b(mushroom|immunity|spirulina|wound|scarf|hat\b|shirt|blanket|deodorant|soap\b|tea\b|coffee|salt\b|wellness|bliss|mystery|flavor|magnesium|liver|ashwagandha|multivitamin|immune|organ|castor|canviva|pet\b|crochet|bone\b|mineral|probiotic|complex|supplement|rescue|wash\b|shield|guard|detox|cleanse|balance(?!\s*point)|clarity(?!\s*gumm)|focus(?!\s*gumm)|energy(?!\s*drink)|sleep\s*aid|anxiety|recovery(?!\s*gumm)|blend(?!ed)|holistic|ashwaganda|essential\s*oil|fish\s*oil|flax|turmeric|collagen|electrolyte|pre.?workout|protein\s*powder)\b/i;

    const _CART_KEYWORD_RE = /\b(cart(ridge)?s?|vape|vaporizer|disposable|pen|510|pod|pods|oil\b|distillate|live\s*resin|live\s*rosin|rosin\s*cart)\b/i;

    // Case-insensitive substring blocklist — catches prefix/suffix variants
    // (crochet / crocheted / crocheting) that regex \b\b misses.
    const _SUBSTRING_BLOCKLIST = [
        'crochet', 'canviva', 'graffe', 'lookah', 'spoon', 'flower and tree',
        'ashwagand', 'ashwaganda', 'magnesium', 'spirulina', 'castor',
        'multivitamin', 'ps zinc', 'ps desiccated', 'ps liver', 'ps mineral',
        'immune rescue', 'organ complex', 'mushroom immunity',
        'fanny pack', 'koozie', 'keychain', 'scarf', 'headband',
        'bronners', 'dr. bronner', 'dandy blend', 'guasha',
        'nf1 - 3.5g', // crochet art named NF1
    ];

    const hasBlockedSubstring = (name) => {
        const ln = name.toLowerCase();
        return _SUBSTRING_BLOCKLIST.some(b => ln.includes(b));
    };

    const looksLikeFlower = (p) => {
        const n = p.name || '';
        const w = p.weight || '';
        if (_NOT_FLOWER_RE.test(n)) return false;
        if (_MG_RE.test(n)) return false;
        if (_NON_CANNABIS_SIGNAL_RE.test(n)) return false;
        if (hasBlockedSubstring(n)) return false;
        // Whitelist: explicit flower weight (in name OR weight field) or flower keyword
        if (_FLOWER_WEIGHT_RE.test(n) || _FLOWER_WEIGHT_RE.test(w) || _FLOWER_KEYWORD_RE.test(n)) return true;
        // Bare strain names: 1-3 words, letters only, no digits, no red flags.
        // Strip parenthetical suffixes ("ZestyParm (Phylos)") before checking,
        // since dispensary.shop wraps the genetics provider in parens.
        const bare = n.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
        if (!/\d/.test(bare)
            && /^[A-Za-z][A-Za-z '&.-]*$/.test(bare)
            && bare.split(/\s+/).filter(Boolean).length <= 3
            && bare.length >= 3) {
            return true;
        }
        return false;
    };

    const looksLikeCart = (p) => {
        const n = p.name || '';
        if (_NON_CANNABIS_SIGNAL_RE.test(n)) return false;
        if (hasBlockedSubstring(n)) return false;
        if (_CART_KEYWORD_RE.test(n)) return true;
        if (!/\d/.test(n)
            && n.split(/\s+/).filter(Boolean).length <= 4
            && n.length >= 3) return true;
        return false;
    };

    const looksLikeEdible = (p) => {
        // Edibles should smell like food/dose, not flower strains sold by the gram
        const n = p.name || '';
        if (/\b\d+(?:\.\d+)?\s*g\b/i.test(n) && !/gumm|chocolate|candy|brownie|cookie|bar\b|chew|mint/i.test(n)) return false;
        return true;
    };

    const isRealCannabisProduct = (p) => {
        if (!p || !p.name) return false;
        if (ACCESSORY_RE.test(p.name)) return false;
        if (_NOT_ANYTHING_CANNABIS_RE.test(p.name)) return false;
        const lo = _lowestPriceOf(p);
        if (lo == null) return false;
        const floor = MIN_PRICE_BY_CATEGORY[p.category];
        // Verified storefront sodas can cost less than the accessory cutoff.
        const labeledDrink = p.category === 'beverage' && lo >= 3 && !/^p\d/.test(p.id)
            && /\b(?:soda|seltzer|drink|beverage)\b/i.test(p.name) && parseFloat(p.thc) > 0 && /mg$/i.test(p.thc);
        // Retail packs on the store's beverage shelf use the beverage floor.
        const labeledPack = p.category === 'tincture' && p.singlePackTincture === true
            && /^ds\d+(?:h\d*)?$/.test(p.id) && lo >= MIN_PRICE_BY_CATEGORY.beverage;
        if (floor != null && lo < floor && !labeledDrink && !labeledPack) return false;
        // Category-specific sanity checks, but only for Weedmaps products
        // ('p' ids). Their categories are famously wrong, which is why these
        // heuristics exist. Every other source carries the store's own shelf
        // through normalize.py, and second-guessing it here hid 21 of Great
        // Cannabis's 25 flower listings from the app (2026-09-15).
        const fromWeedmaps = typeof p.id === 'string' && /^p\d/.test(p.id);
        if (fromWeedmaps && p.category === 'flower' && !looksLikeFlower(p)) return false;
        if (fromWeedmaps && p.category === 'edible' && !looksLikeEdible(p)) return false;
        if (fromWeedmaps && p.category === 'cartridge' && !looksLikeCart(p)) return false;
        return true;
    };

    // Prune TCC.products on load so every renderer sees only real cannabis.
    // Keep the original array count available for any stats that want it.
    const savedCatalog = typeof TCC !== 'undefined' ? TCC.products : [];
    if (typeof TCC !== 'undefined' && Array.isArray(TCC.products)) {
        const originalLen = TCC.products.length;
        TCC.products = TCC.products.filter(isRealCannabisProduct);
        if (originalLen !== TCC.products.length) {
            console.log(`[TCC] Filtered ${originalLen - TCC.products.length} non-cannabis products (kept ${TCC.products.length})`);
        }
        // Parse TOTAL mg dosage from edible/beverage names for comparison.
        // Handles both "50mg" (total) and "5mg × 10ct" (per-piece × count).
        function _parseTotalMg(name) {
            const n = name || '';
            const allMg = [...n.matchAll(/(\d+(?:\.\d+)?)\s*mg/gi)].map(m => Number(m[1]));
            if (!allMg.length) return null;
            const countMatch = n.match(/(\d+)\s*(?:ct|pk|pcs?|pack|count|per\s*bag)/i);
            const count = countMatch ? Number(countMatch[1]) : 1;
            const maxMg = Math.max(...allMg);
            // If any mg value > 10, it's likely the total package mg
            if (maxMg > 10) return maxMg;
            // All mg values ≤ 10 = per-piece; multiply by count
            return maxMg * count;
        }
        // Parse grams + $/g for flower
        const _gramsRe = /\b(\d+(?:\.\d+)?)\s*g\b/i;
        const _ozFractions = { '1/8': 3.5, '1/4': 7, '1/2': 14, '1': 28 };
        function _parseGrams(name, weight) {
            // Try name first
            const m = (name || '').match(_gramsRe);
            if (m) return Number(m[1]);
            // Fallback: weight field
            if (!weight) return null;
            const w = String(weight).trim();
            // "4 g", "3.5g", "14g"
            const gMatch = w.match(/^(\d+(?:\.\d+)?)\s*g$/i);
            if (gMatch) return Number(gMatch[1]);
            // "1/8 oz", "1/4 oz", "1/2 oz", "1 oz"
            const ozMatch = w.match(/^(1(?:\/[248])?)?\s*oz$/i);
            if (ozMatch) return _ozFractions[ozMatch[1] || '1'] || 28;
            return null;
        }
        TCC.products.forEach(p => {
            if (p.category === 'flower') {
                const grams = _parseGrams(p.name, p.weight);
                if (grams && grams > 0 && grams <= 56) {
                    p.grams = grams;
                    const lo = _lowestPriceOf(p);
                    if (lo) p.pricePerGram = Math.round((lo / grams) * 100) / 100;
                }
            }
        });

        TCC.products.forEach(p => {
            if (p.category !== 'edible' && p.category !== 'beverage') return;
            let totalMg = _parseTotalMg(p.name);
            // Fallback: use the THC field if the name didn't have mg
            if (!totalMg && p.thc) {
                const thcMatch = String(p.thc).match(/(\d+(?:\.\d+)?)\s*mg/i);
                if (thcMatch) totalMg = Number(thcMatch[1]);
            }
            if (totalMg && totalMg > 0) {
                p.mg = totalMg;
                const lo = _lowestPriceOf(p);
                if (lo) p.pricePerMg = Math.round((lo / totalMg) * 100) / 100;
            }
        });
    }

    // ─── Stripe / Cloudflare config ──────────────────────────────────────────
    // Worker URL deployed from /cloudflare. Returns tier overrides as JSON.
    const TCC_WORKER_URL = 'https://dashboard.twincitycannabis.com';

    let openedOwnerToken = '';
    function captureOwnerToken() {
        // Preferred form: #dashboard/<shop>/owner/<token> (no "=" for mail
        // clients to mangle). Legacy ?owner=<token> still accepted.
        const hm = location.hash.match(/^#dashboard\/([a-z0-9-]+)\/owner\/([a-z0-9]{20,80})$/i);
        const qp = new URLSearchParams(location.search);
        const ot = (hm && hm[2]) || qp.get('owner');
        if (!ot || !/^[a-z0-9]{20,80}$/i.test(ot)) return;
        openedOwnerToken = ot;
        try { localStorage.setItem('tcc-owner-token', ot); } catch (_) {}
        qp.delete('owner');
        const search = qp.size ? '?' + qp.toString() : '';
        const hash = hm ? `#dashboard/${hm[1]}` : location.hash;
        history.replaceState(null, '', location.pathname + search + hash);
    }
    captureOwnerToken();
    const ownerToken = () => {
        if (openedOwnerToken) return openedOwnerToken;
        try { return localStorage.getItem('tcc-owner-token') || ''; } catch (_) { return ''; }
    };
    // KV is eventually consistent, so an owner clicking the link in their email
    // within a few seconds can read a miss on a session that genuinely exists.
    // Without the retry they're told the dashboard isn't theirs AND the resend
    // button is throttled for 10 minutes — the worst first impression we have.
    async function verifyOwner(shopId) {
        const tok = ownerToken();
        if (!tok) return null;
        const ask = async () => {
            try {
                const r = await fetch(`${TCC_WORKER_URL}/owner/verify?shop=${encodeURIComponent(shopId)}&_=${Date.now()}`, {
                    headers: { Authorization: 'Bearer ' + tok }, cache: 'no-store',
                });
                if (!r.ok) return r.status === 401 ? null : undefined;
                return await r.json();
            } catch (_) { return undefined; }
        };
        for (let attempt = 0; attempt < 3; attempt++) {
            const v = await ask();
            if (v) return v;
            if (attempt < 2) await new Promise(r => setTimeout(r, 1200 * (attempt + 1)));
        }
        return null;
    }

    // Founding Partners — dispensaries that verified early and partner with
    // TCC directly (free, earned tier; see /founding-partners/). Mirror of
    // FOUNDING_PARTNER_IDS in scripts/build_seo.js — keep in sync.
    const FOUNDING_PARTNER_IDS = new Set(['legit-cannabis', 'verist-fields']);

    // Stripe Payment Link URLs. Replace these with the real URLs after creating
    // the products in Stripe (see /cloudflare/README.md step 3).
    // The Subscribe button appends ?client_reference_id=<dispensary_id> so the
    // worker can identify which dispensary is paying.
    window.TIER_PAYMENT_LINKS = {
        featured: 'https://buy.stripe.com/eVq5k0aRJblmetM7xGbQY80',
        premium:  'https://buy.stripe.com/7sYaEX39hdtuclzdW4bQY01',
    };
    // ─────────────────────────────────────────────────────────────────────────

    const App = {
        currentPage: 'home',
        currentDispensary: null,
        currentStrain: null,
        mapInstance: null,
        mapMarkers: [],
    };

    // ---- ICONS (inline SVG paths) ----
    // ============================================================
    // Dispensary website resolution
    // All dispensaries now have real websites from the Google Places
    // integration (see scraper/google_places.py). The fallback below
    // uses Google Maps if for any reason a website is missing.
    // ============================================================
    function getDispensaryWebsite(d) {
        if (!d) return '#';
        if (d.website && !d.website.includes('weedmaps.com')) return d.website;
        if (d.google && d.google.maps_url) return d.google.maps_url;
        const query = encodeURIComponent(`${d.name} ${d.address || d.city || ''}`.trim());
        return `https://www.google.com/maps/search/?api=1&query=${query}`;
    }

    function linkedReviews(d) {
        const url = d.google?.reviews_url;
        if (!/^https:\/\/search\.google\.com\/local\/reviews\?placeid=[A-Za-z0-9_-]+$/.test(url || '')) return '';
        return `<div class="reviews-google-header" style="flex-wrap:wrap;gap:1rem">
            <span class="text-secondary text-sm">Choose “Highest rating” or “Newest” on Google to sort the reviews.</span>
            <a class="btn btn-sm btn-secondary" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Read Google reviews for ${esc(d.name)} (opens separately)">Read Google reviews</a>
        </div>`;
    }

    function isOfficialWebsite(d) {
        if (!d) return false;
        return !!(d.website && !d.website.includes('weedmaps.com'));
    }

    // Identify the menu platform a shop uses, so the empty-menu state can
    // label its outbound link more usefully. Returns one of:
    //   'dutchie' | 'leafly' | 'weedmaps' | null
    // Pulled from the shop's website URL — if the shop website itself is on
    // a known platform's domain, that's a strong signal.
    function detectMenuPlatform(d) {
        const url = (d && d.website) || '';
        if (!url) return null;
        const u = url.toLowerCase();
        if (u.includes('dutchie.com')) return 'dutchie';
        if (u.includes('leafly.com')) return 'leafly';
        if (u.includes('weedmaps.com')) return 'weedmaps';
        return null;
    }

    // Indica / sativa / hybrid badge. Returns '' when the product has no
    // strain type (most edibles, beverages, topicals — and any flower a menu
    // didn't tag), so nothing is shown rather than a guess.
    const STRAIN_COLORS = { indica: '#a855f7', sativa: '#f59e0b', hybrid: '#22c55e' };
    function strainBadge(p) {
        const st = (p && p.strainType || '').toLowerCase();
        const c = STRAIN_COLORS[st];
        if (!c) return '';
        const label = st.charAt(0).toUpperCase() + st.slice(1);
        return `<span class="tag tag-sm" style="background:${c}26;color:${c};font-weight:600">${label}</span>`;
    }

    // Format Google rating as "★ 4.7 (234)" — shown on dispensary cards
    function googleRatingHtml(d) {
        if (!d || !d.google || !d.google.rating) return '';
        const r = d.google.rating;
        const c = d.google.review_count || 0;
        return `<span class="google-rating" title="${c} Google reviews">
            <span class="google-rating-star">★</span>
            <span class="google-rating-num">${r.toFixed(1)}</span>
            <span class="google-rating-count">(${c.toLocaleString()})</span>
        </span>`;
    }

    // Custom SVG icon system - all icons inherit currentColor for theming
    const svgIcon = (size, body) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

    // Category icon — flat single-color silhouette in currentColor.
    // Clean, obvious, no ornament. Inherits parent color for theming.
    const catIcon = (body) => `<svg width="48" height="48" viewBox="0 0 40 40" fill="currentColor" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
    const Icons = {
        search: svgIcon(16, '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>'),
        pin: svgIcon(14, '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'),
        clock: svgIcon(14, '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
        star: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
        phone: svgIcon(14, '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>'),
        check: svgIcon(14, '<path d="M20 6L9 17l-5-5"/>'),
        arrow: svgIcon(14, '<path d="M5 12h14M12 5l7 7-7 7"/>'),
        trending: svgIcon(14, '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>'),
        tag: svgIcon(14, '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>'),
        verified: '<svg width="14" height="14" viewBox="0 0 24 24" fill="var(--blue)" stroke="white" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/></svg>',
        ownerVerified: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
        foundingStar: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l2.6 5.7 6.2.7-4.6 4.2 1.2 6.1L12 17.2 6.6 20.2l1.2-6.1L3.2 9.9l6.2-.7z"/></svg>',

        // ===== CATEGORY ICONS =====
        // Flat silhouettes, single color (currentColor), bold and obvious.

        // Cannabis leaf — 7 lanceolate leaflets radiating from a center base.
        // Outer wrapper has class="leaf-fan" so it can be swayed on hover.
        leaf: catIcon(`
          <g class="leaf-fan" transform="translate(20 22.5)">
            <path d="M-0.7 0 C -1.4 -4 -1.9 -10 -1.2 -15 L 0 -20 L 1.2 -15 C 1.9 -10 1.4 -4 0.7 0 Z"/>
            <g transform="rotate(-34)"><path d="M-0.7 0 C -1.3 -4 -1.8 -9 -1.1 -13 L 0 -18 L 1.1 -13 C 1.8 -9 1.3 -4 0.7 0 Z"/></g>
            <g transform="rotate(34)"><path d="M-0.7 0 C -1.3 -4 -1.8 -9 -1.1 -13 L 0 -18 L 1.1 -13 C 1.8 -9 1.3 -4 0.7 0 Z"/></g>
            <g transform="rotate(-66)"><path d="M-0.7 0 C -1.2 -3 -1.6 -7 -1 -10 L 0 -14 L 1 -10 C 1.6 -7 1.2 -3 0.7 0 Z"/></g>
            <g transform="rotate(66)"><path d="M-0.7 0 C -1.2 -3 -1.6 -7 -1 -10 L 0 -14 L 1 -10 C 1.6 -7 1.2 -3 0.7 0 Z"/></g>
            <g transform="rotate(-96)"><path d="M-0.6 0 C -1 -2 -1.3 -5 -0.9 -7 L 0 -10 L 0.9 -7 C 1.3 -5 1 -2 0.6 0 Z"/></g>
            <g transform="rotate(96)"><path d="M-0.6 0 C -1 -2 -1.3 -5 -0.9 -7 L 0 -10 L 0.9 -7 C 1.3 -5 1 -2 0.6 0 Z"/></g>
          </g>
          <rect x="19.3" y="22.5" width="1.4" height="12" rx="0.7"/>`),

        // Pre-roll — clean angled joint, darker filter tip, one subtle ember
        joint: catIcon(`
          <path d="M6.5 27 L25 12.5 L28.5 15.5 L10 30 Z"/>
          <path d="M6.5 27 L11 23.5 L14.5 26 L10 30 Z" fill-opacity="0.45"/>
          <circle cx="26.5" cy="14" r="2.2"/>
          <circle cx="26.5" cy="14" r="3.5" fill-opacity="0.2"/>`),

        // Cart — cartridge outline with mouthpiece and pill shape
        cart: catIcon(`
          <rect x="16" y="3" width="8" height="5" rx="1.2"/>
          <path d="M13 10 L27 10 L27 27 C27 28 26 29 25 29 L15 29 C14 29 13 28 13 27 Z"/>
          <rect x="14.5" y="30" width="11" height="7" rx="1.5" fill-opacity="0.65"/>
          <circle cx="20" cy="33.5" r="1.2" fill-opacity="1"/>`),

        // Edible — wrapped candy, twist ends
        cookie: catIcon(`
          <ellipse cx="20" cy="20" rx="7.5" ry="5.5"/>
          <path d="M12.5 20 L5 15 L5 25 Z"/>
          <path d="M27.5 20 L35 15 L35 25 Z"/>
          <line x1="8" y1="17" x2="10" y2="20" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
          <line x1="8" y1="23" x2="10" y2="20" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
          <line x1="32" y1="17" x2="30" y2="20" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
          <line x1="32" y1="23" x2="30" y2="20" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>`),

        // Concentrate — bold diamond silhouette
        diamond: catIcon(`
          <path d="M20 4 L8 15 L20 36 L32 15 Z"/>
          <path d="M8 15 L32 15" stroke="currentColor" stroke-width="1.2" fill-opacity="0" opacity="0.35"/>`),

        // Topical — clean tube with cap
        drop: catIcon(`
          <rect x="14" y="3" width="12" height="4" rx="1.5" fill-opacity="0.5"/>
          <path d="M11 9 L29 9 L27 35 C26.5 36.5 25.5 37 24 37 L16 37 C14.5 37 13.5 36.5 13 35 Z"/>
          <rect x="14" y="18" width="12" height="8" rx="1" fill-opacity="0" stroke="currentColor" stroke-width="1.3"/>`),

        // Tincture — dropper bottle
        bottle: catIcon(`
          <rect x="15" y="3" width="10" height="5" rx="1" fill-opacity="0.55"/>
          <rect x="18" y="8" width="4" height="5" fill-opacity="0.4"/>
          <path d="M11 13 L29 13 L29 34 C29 35.5 27.5 37 26 37 L14 37 C12.5 37 11 35.5 11 34 Z"/>
          <rect x="14" y="20" width="12" height="8" rx="1" fill-opacity="0" stroke="currentColor" stroke-width="1.3"/>`),

        // Beverage — can with pull tab
        beverage: catIcon(`
          <ellipse cx="20" cy="7" rx="8.5" ry="2.5" fill-opacity="0.55"/>
          <path d="M11.5 7 L11.5 33 C11.5 34.5 15.5 37 20 37 C24.5 37 28.5 34.5 28.5 33 L28.5 7 Z"/>
          <path d="M17 6 L21 6 L20.5 8 L17.5 8 Z" fill-opacity="0" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>
          <rect x="11.5" y="15" width="17" height="11" rx="0.5" fill-opacity="0" stroke="currentColor" stroke-width="1.1" opacity="0.4"/>`),

        fire: svgIcon(14, '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
        sparkle: svgIcon(14, '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>'),
        deal: svgIcon(14, '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>'),
        chart: svgIcon(14, '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="14 7 21 7 21 14"/>'),
        globe: svgIcon(14, '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
        leafLine: svgIcon(48, '<path d="M12 2c-.5 2.5-1.5 4.5-3 6 1.5.5 2.5 1.5 3 3 .5-1.5 1.5-2.5 3-3-1.5-1.5-2.5-3.5-3-6z"/><path d="M12 11c-2-1.5-4-2-6.5-2 1 2 2.5 3.5 4.5 4.5-2 .5-4 .5-6 0 2 2 4.5 3 7 3-1 1.5-2 2.5-3.5 3 2 .5 4 0 5.5-1.5"/><path d="M12 11c2-1.5 4-2 6.5-2-1 2-2.5 3.5-4.5 4.5 2 .5 4 .5 6 0-2 2-4.5 3-7 3 1 1.5 2 2.5 3.5 3-2 .5-4 0-5.5-1.5"/><line x1="12" y1="14" x2="12" y2="22"/>'),
    };

    const catIcons = { flower: Icons.leaf, 'pre-roll': Icons.joint, cartridge: Icons.cart, edible: Icons.cookie, concentrate: Icons.diamond, topical: Icons.drop, tincture: Icons.bottle, beverage: Icons.beverage };

    const optionalAssets = new Map();

    function loadOptionalAsset(url, stylesheet = false) {
        if (!optionalAssets.has(url)) {
            const asset = document.createElement(stylesheet ? 'link' : 'script');
            if (stylesheet) {
                asset.rel = 'stylesheet';
                asset.href = url;
            } else {
                asset.src = url;
            }
            asset.crossOrigin = 'anonymous';
            const ready = new Promise((resolve, reject) => {
                const timeout = setTimeout(() => reject(new Error('Optional asset timed out: ' + url)), 8000);
                asset.onload = () => { clearTimeout(timeout); resolve(); };
                asset.onerror = () => { clearTimeout(timeout); reject(new Error('Optional asset failed: ' + url)); };
                document.head.append(asset);
            }).catch(error => {
                asset.remove();
                optionalAssets.delete(url);
                throw error;
            });
            optionalAssets.set(url, ready);
        }
        return optionalAssets.get(url);
    }

    async function loadLeaflet() {
        const base = 'https://unpkg.com/leaflet@1.9.4/dist/';
        await Promise.all([
            loadOptionalAsset(base + 'leaflet.css', true),
            loadOptionalAsset(base + 'leaflet.js'),
        ]);
        return window.L;
    }

    function showMapStatus(container, message, listLink = '') {
        container.innerHTML = `<div class="text-sm text-secondary" role="status" style="padding:2rem;text-align:center">${message}${listLink}</div>`;
    }

    // ---- ROUTING ----
    function route() {
        captureOwnerToken();
        const hashRaw = window.location.hash.slice(1) || 'home';
        // Strip ?query suffix and any trailing #fragment so deep-linked
        // anchors like #menu-upload?slug=foo route correctly.
        const hashClean = hashRaw.split('?')[0].split('#')[0];
        const parts = hashClean.split('/');
        let page = parts[0];
        const param = parts[1] || null;

        // Anchor handling: if hash isn't a known page but matches an element ID,
        // find the page that contains it, navigate there, then scroll to the anchor.
        // (This makes #for-dispensaries-claim work — the form lives inside the
        // for-dispensaries page.)
        const knownPages = new Set(['home','dispensaries','dispensary','dispensary-detail','deals','strains','strain','strain-detail','compare','learn','for-dispensaries','for-cultivators','dashboard','welcome','map','watchlist','brand']);
        let anchorId = null;
        if (!knownPages.has(page)) {
            const anchorEl = document.getElementById(hashClean);
            if (anchorEl) {
                const parentPage = anchorEl.closest('.page');
                if (parentPage) {
                    page = parentPage.id.replace(/^page-/, '');
                    anchorId = hashClean;
                }
            }
        }

        if (App.currentPage === 'dashboard' && page !== 'dashboard') {
            dashboardRender = null;
            destroyDashboardChart();
        }
        App.currentPage = page;

        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

        const navMap = { home: 'nav-home', dispensaries: 'nav-dispensaries', deals: 'nav-deals', strains: 'nav-strains', compare: 'nav-compare', learn: 'nav-learn', 'for-dispensaries': 'nav-for-dispensaries', 'for-cultivators': 'nav-for-cultivators' };

        switch (page) {
            case 'dispensary':
                App.currentDispensary = param;
                showPage('dispensary-detail');
                renderDispensaryDetail(param);
                if (parts[2]==='deals') anchorId='detail-tab-deals';
                break;
            case 'strain':
                App.currentStrain = param;
                showPage('strain-detail');
                renderStrainDetail(param);
                break;
            case 'dashboard':
                App.currentDashboard = param;
                showPage('dashboard');
                renderDashboard(param);
                break;
            case 'brand':
                showPage('brand');
                renderBrand(param);
                break;
            case 'compare':
                // Handle #compare, #compare/<productId>, and #compare/cat/<category>
                showPage('compare');
                if (navMap[page]) {
                    const navEl = document.getElementById(navMap[page]);
                    if (navEl) navEl.classList.add('active');
                }
                if (parts[1] === 'cat' && parts[2]) {
                    Browse.category = parts[2];
                    Browse.watchlistOnly = false;
                    Browse.page = 1;
                    renderCompare();
                } else if (parts[1] === 'search' && parts[2]) {
                    Browse.query = decodeURIComponent(parts.slice(2).join('/'));
                    Browse.category = 'all';
                    Browse.watchlistOnly = false;
                    Browse.page = 1;
                    renderCompare();
                    // Sync the visible Browse search input on next tick
                    setTimeout(() => {
                        const input = document.getElementById('browse-search-input');
                        if (input) input.value = Browse.query;
                    }, 0);
                } else if (parts[1] === 'watchlist') {
                    // Import stable identities before showing the watchlist.
                    maybeImportWatchlist();
                    Browse.watchlistOnly = true;
                    Browse.category = 'all';
                    Browse.query = '';
                    Browse.page = 1;
                    renderCompare();
                    // Phase 12: visiting the watchlist resets each item's "last
                    // seen" price so the drop banner only surfaces NEW movement.
                    Watchlist.markSeen(lowestSavedPrice);
                    renderWatchlistBanner();
                } else if (parts[1] === 'new') {
                    // #compare/new — every category, newest first. Linked from
                    // /new-cannabis-minnesota/ and the Browse "New arrivals" pill.
                    Browse.watchlistOnly = false;
                    Browse.category = 'all';
                    Browse.query = '';
                    Browse.page = 1;
                    if (hasNewArrivals()) Browse.sort = 'newest';
                    renderCompare();
                    setTimeout(() => {
                        const sel = document.getElementById('browse-sort');
                        if (sel) sel.value = Browse.sort;
                        const cat = document.getElementById('browse-category');
                        if (cat) cat.value = 'all';
                        const input = document.getElementById('browse-search-input');
                        if (input) input.value = '';
                    }, 0);
                } else if (parts[1]) {
                    Browse.watchlistOnly = false;
                    renderCompare(parts[1]);
                } else {
                    Browse.watchlistOnly = false;
                    renderCompare();
                }
                break;
            case 'deals': {
                // #deals or #deals/<filter> — deep-linkable, reload-safe filters
                showPage('deals');
                if (navMap[page]) {
                    const navEl = document.getElementById(navMap[page]);
                    if (navEl) navEl.classList.add('active');
                }
                const dealFilter = param || 'all';
                renderDeals(dealFilter);
                document.querySelectorAll('.deal-filter-tab').forEach(t =>
                    t.classList.toggle('active', t.dataset.filter === dealFilter));
                break;
            }
            case 'map':
                showPage('map');
                renderMapPage();
                break;
            case 'watchlist':
                // Phase 23: clean top-level alias for #compare/watchlist
                showPage('compare');
                maybeImportWatchlist();
                Browse.watchlistOnly = true;
                Browse.category = 'all';
                Browse.query = '';
                Browse.page = 1;
                renderCompare();
                Watchlist.markSeen(lowestSavedPrice);
                renderWatchlistBanner();
                break;
            default:
                showPage(page);
                if (navMap[page]) {
                    const navEl = document.getElementById(navMap[page]);
                    if (navEl) navEl.classList.add('active');
                }
        }

        // Scroll to anchor if one was specified, otherwise to top
        const indexLink = page === 'home' && /^home\/[\w-]+\?view=/.test(hashRaw);
        const destination = anchorId || (indexLink && 'market-index');
        if (destination) {
            requestAnimationFrame(() => {
                if (window.location.hash.slice(1) !== hashRaw) return;
                const target = document.getElementById(destination);
                if (anchorId === 'for-dispensaries-claim') target?.focus({preventScroll:true});
                target?.scrollIntoView({ behavior:'instant', block:'start' });
            });
        } else {
            window.scrollTo({top:0, behavior:'instant'});
        }

        closeSearchDropdown();
        closeMobileMenu();

        // After page change, force-visible any animation elements on the now-active page
        // so users never see invisible content gaps after navigation
        setTimeout(() => {
            document.querySelectorAll('.page.active .fade-in, .page.active .stagger').forEach(el => el.classList.add('visible'));
        }, 50);

        if (page === 'dispensaries') applyDispFilters();
    }

    function showPage(id) {
        const el = document.getElementById('page-' + id);
        if (el) el.classList.add('active');
    }

    function navigate(hash) {
        window.location.hash = hash;
    }

    // ---- RENDER: HOME ----
    function renderHome() {
        renderWatchlistBanner();  // Phase 12
        renderLiveMetrics();
        renderPriceByCity();
        renderShopRotation();
        renderFeaturedDispensaries();
        renderFeaturedBrand();
        renderRecentlyOpened();
        renderTrendingProducts();
        renderPopularStrains();
        renderMNBrands();
        // Phase 2 removed: renderTodaysDeals, renderComingSoon, renderShop —
        // their DOM containers no longer exist on the homepage.
    }

    // ─── Phase 7c: Live market metrics ──────────────────────────────────
    // Civic, Bloomberg-style strip of four big numerics positioned between
    // hero and the first content section. Pulled from real data:
    //   1. Median flower 1/8 oz price (the canonical price anchor)
    //   2. Biggest weekly drop in dollars (proves liveness)
    //   3. Open dispensary count (proves scale, honest after Phase 7a)
    //   4. Last refresh time (proves it's actually live)
    function renderLiveMetrics() {
        const container = document.getElementById('live-metrics');
        if (!container || !TCC.products) return;

        // 1. Median flower 1/8 oz price
        const eighthPrices = [...window.TCCMarket.eighths(TCC).values()].flat();
        const median = window.TCCMarket.median(eighthPrices);

        // Show only same-shop, confirmed observations from the current index.
        const drop = window.TCCMarket.moves.find(r=>r.diff<0);
        const biggestDrop = drop ? -drop.diff : 0;
        const biggestDropProduct = drop?.p;

        // 3. Open dispensary count
        const openCount = operationalDispensaryCount();

        const freshLabel = menuTime(document.querySelector('.fresh-ts[data-fresh-ts]')?.dataset.freshTs);

        const tiles = [
            {
                value: median != null ? '$' + Math.round(median) : '—',
                label: 'Median eighth',
                sub: median != null ? `Across ${eighthPrices.length.toLocaleString()} flower listings` : 'Awaiting current prices',
            },
            {
                value: biggestDrop >= 1 ? '▼ $' + Math.round(biggestDrop) : '—',
                label: 'Biggest weekly drop',
                sub: biggestDropProduct ? esc(biggestDropProduct.name.split('|')[0].trim().slice(0, 32)) : 'No recent movement',
                tone: biggestDrop >= 1 ? 'down' : 'flat',
            },
            {
                value: openCount.toLocaleString(),
                label: 'Open dispensaries',
                sub: getOperationalDispIds().size + ' with prices',
            },
            {
                value: freshLabel,
                label: 'Latest menu check',
                sub: 'Central time',
                live: freshLabel !== 'Unknown',
            },
        ];

        container.innerHTML = `
            <div class="container">
                <div class="live-metrics-header">
                    <span class="section-label">Live market · Minnesota</span>
                </div>
                <div class="live-metrics-grid">
                    ${tiles.map(t => `
                        <div class="live-metric${t.tone === 'down' ? ' live-metric--down' : ''}${t.live ? ' live-metric--live' : ''}">
                            <div class="live-metric-value">${t.value}</div>
                            <div class="live-metric-label">${t.label}</div>
                            <div class="live-metric-sub">${t.sub}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // ─── Phase 12: Watchlist banner — surfaces drops since last seen ────
    // When any of the visitor's saved products has dropped in price since
    // they last opened the watchlist (per Watchlist.getSeen), show a small
    // banner above the homepage content. Civic, not pushy — single line,
    // single CTA.
    function renderWatchlistBanner() {
        const container = document.getElementById('watchlist-banner');
        if (!container) return;
        const savedIds = Watchlist.all();
        // Phase 22: threshold hits also count, even if the product wasn't starred
        const thresholdHits = getThresholdHits();
        if (savedIds.length === 0 && thresholdHits.length === 0) {
            container.style.display = 'none';
            container.innerHTML = '';
            return;
        }
        let dropCount = 0;
        savedIds.forEach(id => {
            const seen = Watchlist.getSeen(id);
            if (!seen || typeof seen.price !== 'number') return;
            const currentLow = lowestSavedPrice(id);
            if (typeof currentLow !== 'number') return;
            if (currentLow < seen.price - 0.5) {
                dropCount++;
            }
        });
        const totalSignals = dropCount + thresholdHits.length;
        if (totalSignals === 0) {
            container.style.display = 'none';
            container.innerHTML = '';
            return;
        }
        // Build a single sentence reflecting both signals
        let parts = [];
        if (dropCount > 0) parts.push(`<strong>${dropCount}</strong> with lower listed prices`);
        if (thresholdHits.length > 0) parts.push(`<strong>${thresholdHits.length}</strong> hit your target`);
        container.style.display = '';
        container.innerHTML = `
            <div class="container">
                <a class="watchlist-banner-inner" href="#watchlist">
                    <span class="watchlist-banner-dot"></span>
                    <span class="watchlist-banner-text">
                        ${parts.join(' · ')}.
                    </span>
                    <span class="watchlist-banner-cta">See your watchlist &rarr;</span>
                </a>
            </div>
        `;
    }

    // ─── Phase 9: Avg flower 1/8 oz price by city (regional viz) ────────
    // Horizontal bar chart of the top 8 cities by flower-eighth listing
    // count. Each row: city name, bar scaled to relative price, dollar
    // value. Surfaces geographic price variation at a glance.
    function renderPriceByCity() {
        const container = document.getElementById('price-by-city');
        if (!container || !TCC.products || !TCC.dispensaries) return;

        // Map dispensary id → city for fast lookup
        const cityOf = {};
        TCC.dispensaries.forEach(d => { cityOf[d.id] = d.city || 'Other'; });

        // Collect all flower 1/8 oz prices by city
        const byCity = {};
        TCC.products.forEach(p => {
            if (p.category !== 'flower') return;
            const w = (p.weight || '').toLowerCase();
            const isEighth = /1\/8|3\.5\s*g|3\.5g/.test(w) || p.grams === 3.5;
            if (!isEighth) return;
            Object.entries(p.prices || {}).forEach(([dispId, v]) => {
                if (v <= 5 || v > 100) return;
                const city = cityOf[dispId];
                if (!city) return;
                (byCity[city] = byCity[city] || []).push(v);
            });
        });

        // Sort by sample count, top 8 with at least 4 listings
        const rows = Object.entries(byCity)
            .filter(([, prices]) => prices.length >= 4)
            .map(([city, prices]) => {
                const sorted = prices.slice().sort((a, b) => a - b);
                const median = sorted[Math.floor(sorted.length / 2)];
                return { city, median, count: prices.length };
            })
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        if (rows.length === 0) {
            container.innerHTML = '';
            return;
        }

        // Scale bars relative to the highest median price in the set
        const maxMedian = Math.max(...rows.map(r => r.median));
        const minMedian = Math.min(...rows.map(r => r.median));

        container.innerHTML = `
            <div class="container">
                <div class="section-label fade-in">Regional pricing · Median eighth</div>
                <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:1.5rem">
                    <h2 class="section-title fade-in">Where flower is cheapest right now.</h2>
                    <a href="#compare/cat/flower" class="btn btn-ghost text-sm">All flower &rarr;</a>
                </div>
                <div class="price-by-city-list">
                    ${rows.sort((a, b) => a.median - b.median).map(r => {
                        const pct = ((r.median - minMedian) / (maxMedian - minMedian || 1)) * 100;
                        const widthPct = 25 + (pct * 0.7); // 25–95% range so the cheapest still shows visible bar
                        const isLowest = r.median === minMedian;
                        // Slugify identically to scripts/build_seo.js so links land on
                        // generated /cheapest-flower-<slug>/ pages. The builder strips
                        // non-alphanumerics including periods.
                        const slug = String(r.city).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
                        return `
                            <a class="price-by-city-row${isLowest ? ' is-lowest' : ''}" href="/cheapest-flower-${slug}/">
                                <span class="price-by-city-name">${esc(r.city)}</span>
                                <span class="price-by-city-bar-wrap"><span class="price-by-city-bar" style="width:${widthPct}%"></span></span>
                                <span class="price-by-city-value">$${Math.round(r.median)}</span>
                                <span class="price-by-city-count">${r.count} listings</span>
                            </a>`;
                    }).join('')}
                </div>
            </div>
        `;
    }

    // ─── Shop Rotation ──────────────────────────────────────────────────────
    // Surfaces three shops per visit on the homepage, weighted INVERSELY to
    // last-7-day view counts so under-seen shops get airtime. The same
    // picker powers the "More shops to explore" footer on dispensary detail
    // pages. Honest distribution mechanism — we're not inflating metrics,
    // we're rebalancing attention across every licensed shop in the state.
    App._viewCountsCache = null;
    App._viewCountsPromise = null;
    async function fetchViewCounts() {
        if (App._viewCountsCache) return App._viewCountsCache;
        if (App._viewCountsPromise) return App._viewCountsPromise;
        const slugs = (TCC.dispensaries || []).map(d => d.id).filter(Boolean);
        if (slugs.length === 0) return {};
        App._viewCountsPromise = (async () => {
            try {
                const url = `${TCC_WORKER_URL}/stats/list?slugs=${encodeURIComponent(slugs.join(','))}`;
                const res = await fetch(url, { cache: 'no-store' });
                if (!res.ok) throw new Error('stats/list ' + res.status);
                const data = await res.json();
                const map = {};
                for (const row of (data.shops || [])) {
                    map[row.slug] = { view_7d: row.view_7d || 0, view_total: row.view_total || 0 };
                }
                App._viewCountsCache = map;
                return map;
            } catch (_) {
                App._viewCountsCache = {};
                return {};
            } finally {
                App._viewCountsPromise = null;
            }
        })();
        return App._viewCountsPromise;
    }

    function pickShopsWeightedFair(count, opts) {
        opts = opts || {};
        const exclude = new Set(opts.exclude || []);
        const viewMap = opts.viewMap || {};
        let pool = (TCC.dispensaries || []).filter(d => d && d.id && !exclude.has(d.id));

        // Same-city preference (used on detail page): if at least `count`
        // shops share the city, restrict the pool to them. Otherwise fall
        // back to statewide so the widget always fills.
        if (opts.preferCity) {
            const cityPool = pool.filter(d => d.city === opts.preferCity);
            if (cityPool.length >= count) pool = cityPool;
        }

        if (pool.length === 0) return [];
        if (pool.length <= count) return pool.slice();

        // Weight inversely by last-7-day views (+1 to avoid divide-by-zero).
        // Newer/under-seen shops get larger weights; high-traffic shops get
        // small weights. A shop with 0 views in 7 days has weight 1.0;
        // a shop with 100 views has weight 0.0099.
        const weights = pool.map(d => 1 / (((viewMap[d.id] && viewMap[d.id].view_7d) || 0) + 1));
        const picked = [];
        const usedIdx = new Set();
        for (let n = 0; n < count; n++) {
            let totalW = 0;
            for (let i = 0; i < pool.length; i++) if (!usedIdx.has(i)) totalW += weights[i];
            if (totalW <= 0) break;
            let r = Math.random() * totalW;
            for (let i = 0; i < pool.length; i++) {
                if (usedIdx.has(i)) continue;
                r -= weights[i];
                if (r <= 0) {
                    usedIdx.add(i);
                    picked.push(pool[i]);
                    break;
                }
            }
        }
        return picked;
    }

    function rotationCardHTML(d) {
        const hasImg = d.img && d.img.length > 10 && !d.img.includes('placeholder');
        const avatar = hasImg
            ? `<img src="${esc(d.img)}" alt="" loading="lazy">`
            : esc(d.initial || (d.name || '?').slice(0, 1));
        const avatarStyle = hasImg ? '' : `background:${d.gradient || 'linear-gradient(135deg,#22c55e,#16a34a)'}`;
        const loc = d.neighborhood && d.neighborhood !== d.city
            ? `${esc(d.neighborhood)} · ${esc(d.city)}`
            : esc(d.city || '');
        const gRating = d.google?.rating || 0;
        const gCount = d.google?.review_count || 0;
        const reviewBadge = gRating > 0
            ? `<span class="rotation-card-rating">&#9733; ${gRating.toFixed(1)} <span class="rotation-card-rating-count">(${gCount.toLocaleString()})</span></span>`
            : '';
        return `<a class="rotation-card" href="#dispensary/${esc(d.id)}">
            <span class="rotation-card-avatar" style="${avatarStyle}">${avatar}</span>
            <span class="rotation-card-body">
                <span class="rotation-card-name">${esc(d.name)}</span>
                <span class="rotation-card-meta">${loc}</span>
            </span>
            ${reviewBadge}
        </a>`;
    }

    async function renderShopRotation() {
        const grid = document.getElementById('shop-rotation-grid');
        if (!grid || !TCC.dispensaries) return;
        const viewMap = await fetchViewCounts();
        const picks = pickShopsWeightedFair(3, { viewMap });
        if (picks.length === 0) {
            const section = document.getElementById('shop-rotation-section');
            if (section) section.style.display = 'none';
            return;
        }
        grid.innerHTML = picks.map(rotationCardHTML).join('');
    }

    async function renderMoreShops(currentId, currentCity) {
        const grid = document.getElementById('detail-more-shops');
        const wrap = document.getElementById('detail-more-shops-wrap');
        if (!grid || !wrap) return;
        const viewMap = await fetchViewCounts();
        const picks = pickShopsWeightedFair(3, {
            exclude: [currentId],
            viewMap,
            preferCity: currentCity,
        });
        if (picks.length === 0) {
            wrap.style.display = 'none';
            return;
        }
        grid.innerHTML = picks.map(rotationCardHTML).join('');
        wrap.style.display = '';
    }

    function renderRecentlyOpened() {
        const container = document.getElementById('recently-opened-dispensaries');
        const section = document.getElementById('recently-opened-section');
        if (!container || !TCC.dispensaries) return;

        // Find dispensaries that opened in the last 60 days, sorted by most recent first
        const recent = TCC.dispensaries
            .filter(d => isRecentlyOpened(d))
            .sort((a, b) => new Date(b.opened_at) - new Date(a.opened_at));

        if (recent.length === 0) {
            // Hide the section entirely if there are no recent openings
            if (section) section.style.display = 'none';
            return;
        }

        if (section) section.style.display = '';
        container.innerHTML = recent.map(d => dispensaryCard(d)).join('');
    }

    function renderFeaturedDispensaries() {
        const grid = document.getElementById('featured-dispensaries');
        const ctaEl = document.getElementById('featured-cta');
        const activeEl = document.getElementById('featured-active');
        const pitchEl = document.getElementById('featured-pitch');

        const paid = TCC.dispensaries
            .filter(d => d.tier !== 'free')
            .sort((a, b) => {
                const tierOrder = { platinum: 0, premium: 1, featured: 2 };
                return (tierOrder[a.tier] || 3) - (tierOrder[b.tier] || 3) || b.tcc_score - a.tcc_score;
            })
            .slice(0, 6);

        if (grid) {
            grid.innerHTML = paid.map(d => dispensaryCard(d, 'grid')).join('');
        }

        // Show real grid OR the "be the first" pitch — never both
        if (activeEl && pitchEl) {
            activeEl.style.display = paid.length > 0 ? '' : 'none';
            pitchEl.style.display = paid.length > 0 ? 'none' : '';
        }

        if (ctaEl) {
            ctaEl.style.display = paid.length > 0 ? '' : 'none';
        }
    }

    function renderTodaysDeals() {
        const container = document.getElementById('todays-deals');
        // Sort by dispensary tier so Premium/Featured deals surface first.
        // Within the same tier, original deal order is preserved.
        const tierRank = { premium: 0, featured: 1, free: 2 };
        const today = new Date().toISOString().slice(0, 10);
        const deals = TCC.deals
            .filter(d => d.featured && (!d.expires || d.expires >= today))
            .slice()
            .sort((a, b) => {
                const da = TCC.dispensaries.find(x => x.id === a.dispensaryId);
                const db = TCC.dispensaries.find(x => x.id === b.dispensaryId);
                return (tierRank[da && da.tier] ?? 2) - (tierRank[db && db.tier] ?? 2);
            })
            .slice(0, 6);
        container.innerHTML = deals.map(d => dealCard(d)).join('');
    }

    // ─── Today's Picks ────────────────────────────────────────────────────
    // Auto-rotated daily. No editorial favoritism: products are scored by the
    // dollar spread between the cheapest and most expensive dispensary, so
    // every pick highlights real comparison value. One flower + one edible.
    function pickTodaysProducts() {
        const today = new Date();
        const dayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
        let dailySeed = 0;
        for (let i = 0; i < dayKey.length; i++) {
            dailySeed = ((dailySeed << 5) - dailySeed + dayKey.charCodeAt(i)) | 0;
        }
        dailySeed = Math.abs(dailySeed);

        const pool = (category) => TCC.products
            .map(p => {
                if (p.category !== category) return null;
                if (!p.image || p.image.length < 10) return null;
                const validPrices = Object.entries(p.prices || {})
                    .filter(([d, v]) => v > 0 && v <= 500 && TCC.dispensaries.find(x => x.id === d));
                if (validPrices.length < 2) return null;
                const prices = validPrices.map(([, v]) => v);
                const lo = Math.min(...prices);
                const hi = Math.max(...prices);
                const spread = hi - lo;
                if (spread < 5) return null;
                return { product: p, lo, hi, spread, dispCount: validPrices.length };
            })
            .filter(Boolean)
            .sort((a, b) => b.spread - a.spread)
            .slice(0, 30);

        const flowerPool = pool('flower');
        const ediblePool = pool('edible');
        const picks = [];
        if (flowerPool.length) picks.push({ ...flowerPool[dailySeed % flowerPool.length], label: 'Flower' });
        if (ediblePool.length) picks.push({ ...ediblePool[(dailySeed + 1) % ediblePool.length], label: 'Edible' });
        return picks;
    }

    function renderStaffPick() {
        const section = document.getElementById('staff-pick-section');
        const container = document.getElementById('staff-pick-card');
        if (!section || !container) return;

        const picks = pickTodaysProducts();
        const cards = picks.map(({ product, lo, hi, spread, dispCount, label }) => {
            const locations = Object.entries(product.prices || {})
                .filter(([d, v]) => v > 0 && v <= 500)
                .map(([dispId, price]) => {
                    const disp = TCC.dispensaries.find(x => x.id === dispId);
                    return disp ? { disp, price } : null;
                })
                .filter(Boolean)
                .sort((a, b) => a.price - b.price);
            if (!locations.length) return '';

            const priceRange = lo === hi ? `$${lo}` : `$${lo} – $${hi}`;
            const savingsLabel = `Save up to $${spread.toFixed(2).replace(/\.00$/, '')}`;

            return `
                <div class="card" style="display:grid;grid-template-columns:auto 1fr;gap:1.2rem;padding:1.3rem;border-color:rgba(234,179,8,0.25);background:linear-gradient(135deg,rgba(234,179,8,0.04),transparent 60%);cursor:pointer" onclick="window.location.hash='compare/${esc(product.id)}'">
                    <div style="width:120px;height:120px;border-radius:12px;overflow:hidden;background:var(--bg-secondary);flex-shrink:0;display:flex;align-items:center;justify-content:center">
                        <img src="${esc(product.image)}" alt="${esc(window.TCCMarket.displayName(product))}" style="width:100%;height:100%;object-fit:cover">
                    </div>
                    <div style="min-width:0">
                        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.3rem;flex-wrap:wrap">
                            <span style="font-size:0.6rem;font-weight:700;color:#eab308;background:rgba(234,179,8,0.12);padding:0.15rem 0.55rem;border-radius:var(--radius-full);letter-spacing:1.2px"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.7 6.2.7-4.6 4.2 1.2 6.1L12 17.2 6.6 20.2l1.2-6.1L3.2 9.9l6.2-.7z"/></svg> TODAY'S PICK</span>
                            <span class="tag tag-sm" style="background:rgba(34,197,94,0.1);color:var(--green)">${esc(label)}</span>
                        </div>
                        <div class="font-display font-bold" style="font-size:1.1rem;margin-bottom:0.3rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(window.TCCMarket.displayName(product))}</div>
                        <p class="text-sm text-secondary" style="margin-bottom:0.7rem;line-height:1.5">${savingsLabel} by comparing prices across ${dispCount} dispensaries.</p>
                        <div style="font-size:1.15rem;font-weight:800;color:var(--green);margin-bottom:0.6rem">${priceRange}</div>
                        <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:0.4rem">At ${locations.length} dispensar${locations.length === 1 ? 'y' : 'ies'}:</div>
                        <div style="display:flex;flex-wrap:wrap;gap:0.35rem">
                            ${locations.slice(0, 5).map(l => `
                                <a href="#dispensary/${esc(l.disp.id)}" class="tag tag-sm" style="text-decoration:none;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);cursor:pointer" onclick="event.stopPropagation()">
                                    ${esc(l.disp.name)} <span style="color:var(--green);font-weight:700;margin-left:0.25rem">$${l.price}</span>
                                </a>
                            `).join('')}
                            ${locations.length > 5 ? `<span class="tag tag-sm" style="color:var(--text-muted)">+${locations.length - 5} more</span>` : ''}
                        </div>
                    </div>
                </div>`;
        }).filter(Boolean);

        if (!cards.length) return;
        section.style.display = '';
        container.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:1rem">${cards.join('')}</div>`;
    }

    function renderTrendingProducts() {
        const container = document.getElementById('trending-products');
        const recent=TCC.deals.slice(0,6);
        container.closest('section').hidden=!recent.length;
        container.innerHTML=recent.map(dealCard).join('');
    }

    function renderPopularStrains() {
        const container = document.getElementById('popular-strains');
        if (!container || !TCC.strains) return;

        // Sort strains by real product count (from installStrainMatching)
        // and take the top 8 with at least one product. Strains with 0
        // products are hidden so we never show "0 products available".
        const popular = TCC.strains
            .map(s => ({ strain: s, count: TCC.getStrainProductCount(s.id) }))
            .filter(x => x.count > 0)
            .sort((a, b) => b.count - a.count)
            .slice(0, 8)
            .map(x => x.strain);

        if (popular.length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="empty-state-desc">No strain data yet — check back soon.</div></div>';
            return;
        }

        container.innerHTML = popular.map(s => strainCard(s)).join('');
    }

    function renderMNBrands() {
        const container = document.getElementById('mn-brands');
        if (!container || !TCC.mnBrands) return;
        container.innerHTML = TCC.mnBrands.map(b => `
            <div class="card">
                <div class="card-body-sm">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.4rem">
                        <div>
                            <div class="font-display font-semibold" style="font-size:0.95rem">${esc(b.name)}</div>
                            <div class="text-xs text-secondary">${esc(b.location)}</div>
                        </div>
                        <span class="tag tag-sm tag-green">${esc(b.type)}</span>
                    </div>
                    <div class="text-sm text-secondary" style="line-height:1.5;margin-bottom:0.5rem">${esc(b.desc)}</div>
                    <span class="tag tag-sm">${esc(b.specialty)}</span>
                </div>
            </div>
        `).join('');
    }

    // Featured brand — one paid/trial brand promoted on the homepage. Slug +
    // tier come from the worker's /brand-overrides (tier=featured, auto-expires
    // via valid_until). Cached so the brands page + brand page reuse one fetch.
    let _brandOverridesCache = null;
    async function getBrandOverrides() {
        if (_brandOverridesCache) return _brandOverridesCache;
        try {
            const r = await fetch(`${TCC_WORKER_URL}/brand-overrides`, { cache: 'no-store' });
            _brandOverridesCache = r.ok ? await r.json() : {};
        } catch (_) { _brandOverridesCache = {}; }
        return _brandOverridesCache;
    }
    // Per-brand takeover themes: a featured brand can bring its own identity
    // (logo, accent colors, art) so the slot feels like a premium partner, not
    // a green card. Keyed by brand slug. Add an entry to feature a new brand rich.
    const FEATURED_THEMES = {
        avion: {
            name: 'Avió Supply Co',
            logo: 'assets/brands/avio-wordmark.png',
            plane: 'assets/brands/avio-plane.png',
            accent: '#c34632', accent2: '#e0a32e', warm: 'rgba(195,70,50,0.10)',
            cta: 'Explore Avió',
            reach: 'Minnesota brand profile',
        },
        'verist-fields': {
            name: 'Verist Fields',
            logo: 'assets/brands/verist-wordmark.webp',
            accent: '#ec0b1d', accent2: '#ff5a4d', warm: 'rgba(236,11,29,0.10)',
            cta: 'Visit Verist Fields',
            reach: 'Craft cannabis dispensary · South Minneapolis',
            // They're a dispensary — send shoppers to their store page, not the
            // brand page. Overrides the default #brand/<slug> link.
            link: '#dispensary/verist-fields',
        },
        'levitated-cannabis': {
            name: 'Levitated Dispensaries',
            // Owner-supplied wordmark with the green plate removed: white mark +
            // text sit on the banner's own tint, so nothing crops or double-boxes.
            logo: 'assets/brands/levitated-wordmark-knockout.svg',
            accent: '#559563', accent2: '#8fcb9a', warm: 'rgba(85,149,99,0.14)',
            cta: 'See the menu',
            reach: 'Adult-use dispensary · 4145 Hiawatha Ave, Minneapolis',
            link: '#dispensary/levitated-cannabis',
        },
    };
    // Render ALL active featured partners as stacked slim banners — featured =
    // always visible, not rotated. Each carries its own brand takeover theme.
    async function renderFeaturedBrand() {
        const section = document.getElementById('featured-brand-section');
        const list = document.getElementById('featured-brand-list');
        if (!section || !list) return;
        const ov = await getBrandOverrides();
        const slugs = Object.keys(ov).filter(s => ov[s] && ov[s].tier === 'featured');
        const star = '<svg viewBox="0 0 24 24" fill="currentColor" style="width:.85em;height:.85em;vertical-align:-0.1em" aria-hidden="true"><path d="M12 3.5l2.6 5.7 6.2.7-4.6 4.2 1.2 6.1L12 17.2 6.6 20.2l1.2-6.1L3.2 9.9l6.2-.7z"/></svg>';
        list.innerHTML = '';
        let shown = 0;
        slugs.forEach((slug) => {
            const b = _getBrandIndex().find(x => x.slug === slug);
            const theme = FEATURED_THEMES[slug];
            if (!b && !theme) return;
            let meta = (theme && theme.reach) ? theme.reach : '';
            if (!meta && b) {
                const carriers = new Set();
                TCC.products.forEach(p => { if (brandSlugify(p.brand || '') === slug) Object.entries(p.prices || {}).forEach(([id, v]) => { if (v > 0) carriers.add(id); }); });
                meta = `${b.count} product${b.count === 1 ? '' : 's'} · ${carriers.size} shop${carriers.size === 1 ? '' : 's'}`;
            }
            const a = document.createElement('a');
            a.className = 'featured-brand-card featured-brand-card--slim fade-in' + (theme ? ' is-takeover' : '');
            if (theme) { a.style.setProperty('--fb-accent', theme.accent); a.style.setProperty('--fb-accent2', theme.accent2); a.style.setProperty('--fb-warm', theme.warm); }
            a.href = (theme && theme.link) ? theme.link : `#brand/${slug}`;
            const brandLabel = (theme && theme.logo)
                ? `<img class="featured-brand-logo" src="${theme.logo}" alt="${esc(theme.name || '')}">`
                : `<span class="featured-brand-name font-display font-bold">${esc((theme && theme.name) || (b && b.name) || slug)}</span>`;
            const dealHtml = (theme && theme.deal)
                ? esc(theme.deal).replace(/^(\d+%\s*off)/i, '<b class="fb-deal-pct">$1</b>')
                : '';
            const bodyInner = (theme && theme.deal)
                ? `<span class="featured-brand-deal"><span class="fb-deal-tag">Limited deal</span>${dealHtml}</span>`
                : `<div class="featured-brand-meta text-sm text-secondary">${esc(meta)}</div>`;
            a.innerHTML = `<span class="featured-brand-badge">${star} Featured Partner</span>`
                + brandLabel
                + `<div class="featured-brand-body">${bodyInner}</div>`
                + `<span class="featured-brand-cta">${esc((theme && theme.cta) || 'View brand')} &rarr;</span>`
                + ((theme && theme.plane) ? `<img class="featured-brand-plane" src="${theme.plane}" alt="">` : '');
            list.appendChild(a);
            shown++;
            // Impression once per session; every click counted.
            trackServerEvent(slug, 'featured_view');
            a.addEventListener('click', () => trackServerEvent(slug, 'featured_click', { dedupe: false }));
        });
        section.style.display = shown ? '' : 'none';
    }

    function renderComingSoon() {
        const container = document.getElementById('coming-soon-dispensaries');
        if (!container || !TCC.comingSoon) return;
        container.innerHTML = TCC.comingSoon.map(d => `
            <div class="card">
                <div class="card-body-sm">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.4rem">
                        <div>
                            <div class="font-display font-semibold" style="font-size:0.95rem">${esc(d.name)}</div>
                            <div class="text-xs text-secondary">${esc(d.location)}</div>
                        </div>
                        <span class="tag tag-sm tag-amber">${esc(d.status)}</span>
                    </div>
                    <div class="text-sm text-secondary" style="line-height:1.5;margin-bottom:0.5rem">${esc(d.desc)}</div>
                    ${d.notable ? `<span class="tag tag-sm tag-purple">${esc(d.notable)}</span>` : ''}
                </div>
            </div>
        `).join('');
    }

    function renderShop() {
        const container = document.getElementById('tcc-shop');
        if (!container || !TCC.shopItems) return;
        container.innerHTML = TCC.shopItems.map(item => `
            <div class="card" style="cursor:default">
                <div class="card-body-sm">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.4rem">
                        <div>
                            <div class="font-display font-semibold" style="font-size:0.95rem">${esc(item.name)}</div>
                            <div class="text-xs text-secondary">${esc(item.desc)}</div>
                        </div>
                        <div style="text-align:right">
                            <div class="font-display font-bold text-green">$${item.price}</div>
                            <span class="tag tag-sm ${item.status === 'available' ? 'tag-green' : 'tag-amber'}" style="margin-top:0.2rem">${item.status === 'available' ? 'Available' : 'Coming Soon'}</span>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Deterministic per-day shuffle key. Stable within a day (no flicker when
    // the list re-renders), but rotates at local midnight so the default
    // dispensary order changes daily and no single shop is permanently pinned
    // to the top — every shop gets time near the top over a week. FNV-1a hash
    // seeded by date + id.
    function dailyShuffleKey(id) {
        const d = new Date();
        const seed = String(id) + '|' + d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
        let h = 2166136261;
        for (let i = 0; i < seed.length; i++) {
            h ^= seed.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }

    // ---- RENDER: DISPENSARIES ----
    function renderDispensaries(filters = {}) {
        const container = document.getElementById('dispensary-list');
        let results = [...TCC.dispensaries];

        // Phase 7a: hide preopening license holders from the default view
        // unless the caller explicitly opts in.
        if (!filters.includePreopening && filters.status !== 'preopening' && filters.status !== 'all') {
            results = results.filter(isOperationalDispensary);
        } else if (filters.status === 'preopening') {
            results = results.filter(d => !isOperationalDispensary(d));
        }

        if (filters.search) {
            results = TCC.searchDispensaries(filters.search);
            // Re-apply operational filter after search (searchDispensaries doesn't know about it)
            if (!filters.includePreopening && filters.status !== 'preopening' && filters.status !== 'all') {
                results = results.filter(isOperationalDispensary);
            }
        }
        if (filters.city && filters.city !== 'all') {
            const METRO_CITIES = new Set([
                'Minneapolis', 'Saint Paul', 'St. Paul', 'Bloomington', 'Edina',
                'Eden Prairie', 'Hopkins', 'Roseville', 'New Brighton', 'Brooklyn Park',
                'Blaine', 'Eagan', 'Burnsville', 'Woodbury', 'Lakeville',
                'Rosemount', 'Anoka', 'Ramsey', 'Chaska', 'Jordan',
                'West St. Paul', 'Stillwater', 'Fridley', 'Mendota Heights',
            ]);
            if (filters.city === 'metro') {
                results = results.filter(d => METRO_CITIES.has(d.city));
            } else if (filters.city === 'greater-mn') {
                results = results.filter(d => !METRO_CITIES.has(d.city));
            } else {
                results = results.filter(d => d.city === filters.city);
            }
        }

        // Toggle filters
        if (filters.toggle && filters.toggle !== 'all') {
            switch (filters.toggle) {
                case 'store-menus':
                    results = results.filter(d => window.TCCStoreMenus?.get(d.id) && !TCC.getProductsForDispensary(d.id).length);
                    break;
                case 'delivery':
                    results = results.filter(d => (d.features || []).some(f => f.toLowerCase().includes('delivery')));
                    break;
                case 'curbside':
                    results = results.filter(d => (d.features || []).some(f => f.toLowerCase().includes('curbside')));
                    break;
                case 'deals':
                    results = results.filter(d => activeOffers().some(x=>x.dispensaryId===d.id));
                    break;
                case 'verified':
                    results = results.filter(d => d.verified);
                    break;
            }
        }

        // Region grouping: metro first, then greater MN.
        // Default ("Best Match"): paid tiers pin to the top (labeled placement),
        // then a DAILY ROTATION so the same shop is never permanently #1 — the
        // order reshuffles each day and every shop gets time near the top.
        // Explicit sorts (Most Reviews, name, Nearest) do exactly what they say,
        // with no paid override — honest numbers, clear mind.
        const tierOrder = { platinum: 0, premium: 1, featured: 2, free: 3 };
        const regionOrder = { metro: 0, 'greater-mn': 1 };
        const isNearMe = filters.sort === 'near-me';
        // 'score' (Best Match) intentionally has NO sortFn so it falls through
        // to the tier + daily-rotation path below.
        const sortFn = ({
            name: (a, b) => a.name.localeCompare(b.name),
            reviews: (a, b) => b.review_count - a.review_count,
            'near-me': (a, b) => (_getDistanceMi(a) ?? 9999) - (_getDistanceMi(b) ?? 9999),
        })[filters.sort] || null;
        if (isNearMe) {
            // Skip region grouping when sorting by distance
            results.sort((a, b) => (_getDistanceMi(a) ?? 9999) - (_getDistanceMi(b) ?? 9999));
        } else if (sortFn) {
            // Explicit factual sort — region group, then exactly what was asked.
            results.sort((a, b) => {
                const ra = regionOrder[a.region] ?? 1;
                const rb = regionOrder[b.region] ?? 1;
                if (ra !== rb) return ra - rb;
                return sortFn(a, b);
            });
        } else {
            // Best Match — region, paid tiers up, then daily rotation.
            results.sort((a, b) => {
                const ra = regionOrder[a.region] ?? 1;
                const rb = regionOrder[b.region] ?? 1;
                if (ra !== rb) return ra - rb;
                const ta = tierOrder[a.tier] ?? 3;
                const tb = tierOrder[b.tier] ?? 3;
                if (ta !== tb) return ta - tb;
                return dailyShuffleKey(a.id) - dailyShuffleKey(b.id);
            });
        }

        // Update count
        const countEl = document.getElementById('disp-count');
        if (countEl) {
            const metroN = results.filter(d => d.region === 'metro').length;
            const greaterN = results.filter(d => d.region === 'greater-mn').length;
            if (metroN && greaterN) {
                countEl.innerHTML = `Showing <strong>${metroN}</strong> Twin Cities + <strong>${greaterN}</strong> Greater MN dispensaries`;
            } else {
                countEl.textContent = `Showing ${results.length} dispensar${results.length === 1 ? 'y' : 'ies'}`;
            }
        }

        if (results.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">${Icons.search}</div>
                    <div class="empty-state-title">No shops match that one</div>
                    <div class="empty-state-desc">Loosen up the filters and give it another go.</div>
                </div>`;
            renderMap(results);
            return;
        }

        // Build the rendered list, inserting a region divider when crossing
        // from metro into greater MN. Skip the divider if the user is filtered
        // to only one region.
        let html = '';
        let lastRegion = null;
        const hasMetro = results.some(d => d.region === 'metro');
        const hasGreater = results.some(d => d.region === 'greater-mn');
        results.forEach(d => {
            if (d.region !== lastRegion && hasMetro && hasGreater) {
                if (d.region === 'greater-mn') {
                    const greaterCount = results.filter(x => x.region === 'greater-mn').length;
                    html += `
                        <div class="dispensary-region-divider">
                            <div class="dispensary-region-divider-label">
                                <span class="region-divider-icon">${Icons.pin || '&#9678;'}</span>
                                Greater Minnesota
                                <span class="region-divider-count">${greaterCount}</span>
                            </div>
                            <div class="dispensary-region-divider-sub">Outside the Twin Cities metro</div>
                        </div>`;
                }
                lastRegion = d.region;
            }
            html += dispensaryCard(d);
        });
        // FLIP: cards glide to their new spots on filter/sort changes
        const _flipSnap = window.__tccFlip && window.__tccFlip.snap(container);
        container.innerHTML = html;
        if (_flipSnap) window.__tccFlip.play(container, _flipSnap);
        renderMap(results);
    }

    let dispensaryMapResults = [];
    let displayedMapResults;
    let dispensaryMapRender;

    async function renderMap(dispensaries) {
        dispensaryMapResults = dispensaries;
        const render = dispensaryMapRender = {};
        const mapEl = document.getElementById('dispensary-map');
        if (App.currentPage !== 'dispensaries' || !mapEl?.getClientRects().length) return;
        if (App.mapInstance && displayedMapResults === dispensaries) {
            App.mapInstance.invalidateSize();
            return;
        }

        if (!App.mapInstance) showMapStatus(mapEl, 'Loading map…');
        const L = await loadLeaflet().catch(() => null);
        if (dispensaryMapRender !== render || App.currentPage !== 'dispensaries' || !mapEl.getClientRects().length) return;
        if (!L) {
            showMapStatus(mapEl, 'The map couldn’t load. Use the List view to browse dispensaries.');
            return;
        }
        if (App.mapInstance) App.mapInstance.remove();
        mapEl.replaceChildren();

        displayedMapResults = dispensaries;
        App.mapInstance = L.map('dispensary-map', {
            scrollWheelZoom: false,
            attributionControl: true
        }).setView([44.9778, -93.2650], 10);

        // OSM tiles (Carto basemaps now require an API key). Dark look comes
        // from a CSS filter on the tile pane; OSM attribution is required.
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(App.mapInstance);
        App.mapInstance.attributionControl && App.mapInstance.attributionControl.setPrefix('');

        const bounds = [];
        dispensaries.forEach(d => {
            if (d.omitFromMap || !d.lat || !d.lng) return;
            bounds.push([d.lat, d.lng]);
            const color = d.place_pending ? '#77918a' : TCC.getScoreColor(d.tcc_score);
            const marker = L.circleMarker([d.lat, d.lng], {
                radius: 8,
                fillColor: color,
                color: color,
                weight: 2,
                opacity: 0.8,
                fillOpacity: 0.4,
            }).addTo(App.mapInstance);

            const gRating = d.google?.rating || 0;
            const gCount = d.google?.review_count || 0;
            const reviewLine = gRating > 0
                ? `<span style="font-size:0.78rem;color:#fbbf24">&#9733; ${gRating.toFixed(1)}</span> <span style="font-size:0.7rem;color:#888">(${gCount.toLocaleString()})</span>`
                : '<span style="font-size:0.72rem;color:#888">No reviews yet</span>';
            marker.bindPopup(`
                <div style="font-family:Inter,sans-serif;padding:0.3rem">
                    <strong style="font-size:0.85rem">${esc(d.name)}</strong><br>
                    <span style="font-size:0.75rem;color:#888">${esc(d.city || d.neighborhood)}</span><br>
                    ${reviewLine}
                </div>
            `);

            marker.on('click', () => navigate('dispensary/' + d.id));
        });

        // Auto-fit map to show all dispensary markers
        if (bounds.length > 1) {
            App.mapInstance.fitBounds(bounds, { padding: [20, 20], maxZoom: 11 });
        } else if (bounds.length === 1) {
            App.mapInstance.setView(bounds[0], 13);
        }
    }

    // ---- Phase 10: Dispensary intelligence strip ───────────────────────
    // Civic-style stat row below the info block: scale (product count) +
    // pricing position (median eighth vs metro) + freshness. Same visual
    // language as the homepage live-metrics strip so the detail page reads
    // as part of the same infrastructure rather than a legacy artifact.
    function renderDispensaryIntelligence(d) {
        const container = document.getElementById('detail-intelligence');
        if (!container) return;
        if (!getOperationalDispIds().has(d.id)) {
            container.style.display = 'none';
            container.innerHTML = '';
            return;
        }

        const products = TCC.getProductsForDispensary(d.id);
        const productCount = products.length;

        // Shop's median flower 1/8 oz price
        const eighths = window.TCCMarket.eighths(TCC);
        const shopEighths = eighths.get(d.id) || [];
        const shopMedian = shopEighths.length >= 3 ? window.TCCMarket.median(shopEighths) : null;
        const stateMedian = window.TCCMarket.median([...eighths.values()].flat());

        // Delta vs state: negative = cheaper, positive = pricier
        const delta = (shopMedian != null && stateMedian != null) ? shopMedian - stateMedian : null;
        let deltaTile;
        if (shopMedian == null || stateMedian == null) {
            deltaTile = { value: '—', label: 'vs state median', sub: 'Needs 3 current listings' };
        } else if (Math.abs(delta) < 0.5) {
            deltaTile = { value: 'At median', label: 'vs state median', sub: 'Matches statewide pace' };
        } else {
            const sign = delta < 0 ? '▼' : '▲';
            deltaTile = {
                value: `${sign} $${Math.abs(Math.round(delta))}`,
                label: 'vs state median',
                sub: delta < 0 ? 'Below median' : 'Above median',
                tone: delta < 0 ? 'down' : 'up',
            };
        }

        // Categories carried
        const cats = new Set();
        products.forEach(p => cats.add(p.category));

        const freshLabel = menuTime(TCC.menuObserved?.[d.id]);

        const tiles = [
            {
                value: productCount.toLocaleString(),
                label: 'Products tracked',
                sub: cats.size ? `${cats.size} categor${cats.size === 1 ? 'y' : 'ies'} carried` : 'Menu loading',
            },
            {
                value: shopMedian != null ? '$' + Math.round(shopMedian) : '—',
                label: 'Median eighth here',
                sub: shopMedian != null ? `Across ${shopEighths.length} listings` : 'Limited current data',
            },
            Object.assign({}, deltaTile),
            {
                value: freshLabel,
                label: TCC.uploadedShops?.has(d.id) ? 'Menu on file' : 'Menu checked',
                sub: 'Central time',
                live: freshLabel !== 'Unknown',
            },
        ];

        container.style.display = '';
        container.innerHTML = `
            <div class="live-metrics-header">
                <span class="section-label">Market signal · ${esc(d.city || d.neighborhood || 'Minnesota')}</span>
            </div>
            <div class="live-metrics-grid">
                ${tiles.map(t => `
                    <div class="live-metric${t.tone === 'down' ? ' live-metric--down' : ''}${t.tone === 'up' ? ' live-metric--up' : ''}${t.live ? ' live-metric--live' : ''}">
                        <div class="live-metric-value">${t.value}</div>
                        <div class="live-metric-label">${t.label}</div>
                        <div class="live-metric-sub">${t.sub}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // ---- RENDER: MAP PAGE (Phase 6 + 7b) ───────────────────────────────
    // Full-bleed map as a first-class spatial surface. Sidebar lists every
    // operational dispensary, sorted by TCC score by default or by proximity
    // when "Near Me" is active. Markers use civic tier-shaped pins, not
    // generic circles. Clicking either a marker or a list entry pans and
    // opens the popup; the chosen entry gets an active highlight.
    let mapPageRender;

    async function renderMapPage() {
        const canvasEl = document.getElementById('map-page-canvas');
        const listEl = document.getElementById('map-page-list');
        const countEl = document.getElementById('map-page-count');
        const filterEl = document.getElementById('map-page-filter');
        const nearMeBtn = document.getElementById('map-page-near-me');
        if (!canvasEl || !listEl) return;
        const render = mapPageRender = {};

        if (!App.mapPageInstance) showMapStatus(canvasEl, 'Loading map…');
        const L = await loadLeaflet().catch(() => null);
        if (mapPageRender !== render || App.currentPage !== 'map') return;
        if (!L) {
            showMapStatus(canvasEl, 'The map couldn’t load. ',
                '<a href="#dispensaries" style="color:var(--green-text,#4ade80)">Browse dispensaries in the list</a>.');
            return;
        }

        if (App.mapPageInstance) App.mapPageInstance.remove();
        canvasEl.replaceChildren();

        const dispensaries = TCC.dispensaries.filter(d => d.lat && d.lng && !d.omitFromMap && isOperationalDispensary(d));
        const unshown = TCC.dispensaries.length - dispensaries.length;
        countEl.textContent = `${dispensaries.length} shops on the map${unshown ? ` · ${unshown} other directory listings` : ''}.`;

        const map = L.map('map-page-canvas', {
            scrollWheelZoom: true,
            attributionControl: true,
            zoomControl: true,
        }).setView([45.45, -94.0], 7);
        App.mapPageInstance = map;

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map);

        const tierColor = (tier) => ({
            premium: '#f59e0b',
            featured: '#22c55e',
            free: '#94a3b8',
        }[tier] || '#94a3b8');

        // Phase 7b: tier-shaped SVG pins instead of generic circle markers.
        // Phase 8: add a "pulse" class when the dispensary has recent price activity.
        function pinIcon(tier, isActive) {
            const color = tierColor(tier);
            const size = tier === 'premium' ? 30 : (tier === 'featured' ? 28 : 22);
            const hCenter = size / 2;
            const stroke = tier === 'premium' ? '#fef3c7' : (tier === 'featured' ? '#bbf7d0' : 'rgba(255,255,255,0.55)');
            const inner = tier === 'premium'
                ? `<circle cx="${hCenter}" cy="${size * 0.40}" r="${size * 0.13}" fill="${stroke}"/>`
                : tier === 'featured'
                ? `<circle cx="${hCenter}" cy="${size * 0.40}" r="${size * 0.11}" fill="${stroke}" opacity="0.9"/>`
                : '';
            const html = `<svg width="${size}" height="${size * 1.25}" viewBox="0 0 ${size} ${size * 1.25}" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5))">
                <path d="M ${hCenter} 1 C ${size * 0.18} 1 1 ${size * 0.22} 1 ${size * 0.45} c0 ${size * 0.42} ${hCenter - 1} ${size * 0.8 - 1} ${hCenter - 1} ${size * 0.8 - 1} s${hCenter - 1} -${size * 0.38} ${hCenter - 1} -${size * 0.8 - 1} c0-${size * 0.23}-${size * 0.18 - 1}-${size * 0.45}-${hCenter - 1}-${size * 0.45}z" fill="${color}" stroke="${stroke}" stroke-width="1.4"/>
                ${inner}
            </svg>`;
            return L.divIcon({
                html,
                className: 'tcc-map-pin tcc-map-pin--' + tier + (isActive ? ' tcc-map-pin--pulse' : ''),
                iconSize: [size, size * 1.25],
                iconAnchor: [hCenter, size * 1.25],
                popupAnchor: [0, -size * 1.05],
            });
        }

        // ── Phase 8a: density bloom — soft green circles under clusters. ──
        // Pre-compute neighbor counts within ~3mi (5km), then drop one
        // translucent green circle per dispensary with opacity scaled by
        // count. Overlapping circles compound naturally into urban blooms.
        const NEIGHBOR_RADIUS_KM = 5;
        const NEIGHBOR_RADIUS_M = NEIGHBOR_RADIUS_KM * 1000;
        const heatLayer = L.layerGroup().addTo(map);
        const neighborCounts = new Map();
        dispensaries.forEach(d => {
            let count = 0;
            dispensaries.forEach(o => {
                if (o.id === d.id) return;
                if (_haversine(d.lat, d.lng, o.lat, o.lng) <= NEIGHBOR_RADIUS_KM) count++;
            });
            neighborCounts.set(d.id, count);
            // Even single shops drop a faint marker so the visual reads as
            // a continuous gradient, not isolated dots.
            const opacity = Math.min(0.18, 0.025 + count * 0.022);
            L.circle([d.lat, d.lng], {
                radius: NEIGHBOR_RADIUS_M * 0.65,  // ~2 miles
                fillColor: '#22c55e',
                color: 'transparent',
                fillOpacity: opacity,
                interactive: false,
                pane: 'overlayPane',
            }).addTo(heatLayer);
        });

        const recentlyActive = new Set(window.TCCMarket.moves.map(row=>row.shop));

        const markers = new Map();
        const bounds = [];
        let activeId = null;

        dispensaries.forEach(d => {
            const isActive = recentlyActive.has(d.id);
            const marker = L.marker([d.lat, d.lng], { icon: pinIcon(d.tier, isActive) }).addTo(map);
            const gRating2 = d.google?.rating || 0;
            const gCount2 = d.google?.review_count || 0;
            const reviewLine2 = gRating2 > 0
                ? `<span style="font-size:0.8rem;color:#d97706;font-weight:700">&#9733; ${gRating2.toFixed(1)}</span> <span style="font-size:0.72rem;color:#666">(${gCount2.toLocaleString()})</span>`
                : '<span style="font-size:0.72rem;color:#888">No reviews yet</span>';
            marker.bindPopup(`
                <div style="font-family:Inter,sans-serif;padding:0.25rem;min-width:180px">
                    <strong style="font-size:0.9rem;color:#0a1410">${esc(d.name)}</strong><br>
                    <span style="font-size:0.75rem;color:#666">${esc(d.city || d.neighborhood || '')}</span><br>
                    ${reviewLine2}
                    <a href="#dispensary/${esc(d.id)}" style="display:block;margin-top:0.4rem;font-size:0.8rem;color:#22c55e;font-weight:600;text-decoration:none">Open dispensary &rarr;</a>
                </div>
            `);
            marker.on('popupopen', () => setActive(d.id));
            markers.set(d.id, marker);
            bounds.push([d.lat, d.lng]);
        });

        if (bounds.length > 1) {
            map.fitBounds(bounds, { padding: [40, 40], maxZoom: 11 });
        } else if (bounds.length === 1) {
            map.setView(bounds[0], 12);
        }

        // ── Active-state syncing across list + markers ───────────────────
        function setActive(id) {
            activeId = id;
            listEl.querySelectorAll('.map-page-list-item').forEach(el => {
                el.classList.toggle('is-active', el.dataset.dispId === id);
            });
            // Scroll the active item into view in the sidebar
            const activeEl = listEl.querySelector('.map-page-list-item.is-active');
            if (activeEl) activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }

        // ── "You are here" marker once geolocation is approved ───────────
        let userMarker = null;
        function dropUserMarker() {
            if (_userLat == null || _userLng == null) return;
            if (userMarker) try { userMarker.remove(); } catch (e) {}
            const youIcon = L.divIcon({
                html: '<div class="tcc-map-you"></div>',
                className: 'tcc-map-you-wrap',
                iconSize: [18, 18],
                iconAnchor: [9, 9],
            });
            userMarker = L.marker([_userLat, _userLng], { icon: youIcon, zIndexOffset: 1000 }).addTo(map);
            userMarker.bindTooltip('You are here', { direction: 'top', offset: [0, -8] });
        }

        // ── List rendering (filter + viewport + optional distance sort) ─
        // Phase 13: list also constrains to the current map bounds, so the
        // sidebar is always "shops visible in the current view" by default.
        // Disable viewport filter when the map is showing all of MN (the
        // initial fitBounds state) — filtering there matches the whole list.
        let viewportEnabled = false;
        function renderList(query) {
            const q = (query || '').trim().toLowerCase();
            let filtered = q
                ? dispensaries.filter(d => `${d.name} ${d.brand || ''} ${(d.aliases || []).join(' ')} ${d.city || ''} ${d.neighborhood || ''}`.toLowerCase().includes(q))
                : dispensaries.slice();

            // Phase 13: viewport constraint
            if (viewportEnabled) {
                const b = map.getBounds();
                filtered = filtered.filter(d => b.contains([d.lat, d.lng]));
            }

            // When location is known, sort by proximity (default) and surface a distance label
            const hasLoc = (_userLat != null && _userLng != null);
            if (hasLoc) {
                filtered = filtered
                    .map(d => ({ d, dist: _distance(d) }))
                    .sort((a, b) => (a.dist ?? 9e9) - (b.dist ?? 9e9))
                    .map(x => x.d);
            }
            // Update viewport count in header
            if (viewportEnabled) {
                countEl.textContent = `${filtered.length} shops in this view · ${dispensaries.length} statewide.`;
            } else {
                countEl.textContent = `${dispensaries.length} shops on the map${unshown ? ` · ${unshown} other directory listings` : ''}.`;
            }
            listEl.innerHTML = filtered.map(d => {
                const color = tierColor(d.tier);
                const dist = hasLoc ? _distance(d) : null;
                const distLabel = dist != null
                    ? `<span class="map-page-list-dist">${dist.toFixed(dist < 10 ? 1 : 0)} mi</span>`
                    : '';
                const gRating = d.google?.rating || 0;
                const ratingLabel = gRating > 0
                    ? `<span class="map-page-list-score" style="color:#fbbf24;font-weight:600">&#9733; ${gRating.toFixed(1)}</span>`
                    : '';
                return `<button type="button" class="map-page-list-item${d.id === activeId ? ' is-active' : ''}" data-disp-id="${esc(d.id)}">
                    <span class="map-page-list-pin" style="background:${color}"></span>
                    <span class="map-page-list-body">
                        <span class="map-page-list-name">${esc(d.name)}</span>
                        <span class="map-page-list-meta">${esc(d.city || d.neighborhood || '')}${distLabel ? ' · ' : ''}${distLabel}</span>
                    </span>
                    ${ratingLabel}
                </button>`;
            }).join('') || '<div class="map-page-empty">No shops match.</div>';
            listEl.querySelectorAll('.map-page-list-item').forEach(el => {
                el.addEventListener('click', () => {
                    const id = el.dataset.dispId;
                    const m = markers.get(id);
                    if (!m) return;
                    map.setView(m.getLatLng(), Math.max(map.getZoom(), 12), { animate: true });
                    m.openPopup();
                });
            });
        }
        renderList('');

        if (filterEl) {
            filterEl.value = '';
            filterEl.oninput = (e) => renderList(e.target.value);
        }

        // ── Near Me ──────────────────────────────────────────────────────
        if (nearMeBtn) {
            nearMeBtn.classList.toggle('is-on', _userLat != null);
            nearMeBtn.onclick = async () => {
                if (_userLat != null) {
                    dropUserMarker();
                    if (userMarker) map.setView(userMarker.getLatLng(), 11, { animate: true });
                    renderList(filterEl ? filterEl.value : '');
                    return;
                }
                nearMeBtn.disabled = true;
                nearMeBtn.textContent = 'Locating…';
                const ok = await _requestLocation();
                nearMeBtn.disabled = false;
                if (App.mapPageInstance !== map) {
                    nearMeBtn.textContent = 'Near me';
                    return;
                }
                if (!ok) {
                    nearMeBtn.textContent = 'Location unavailable';
                    setTimeout(() => { nearMeBtn.textContent = 'Near me'; }, 1800);
                    return;
                }
                nearMeBtn.textContent = 'Near me';
                nearMeBtn.classList.add('is-on');
                dropUserMarker();
                map.setView([_userLat, _userLng], 11, { animate: true });
                renderList(filterEl ? filterEl.value : '');
            };
            // If we already have location from an earlier "Near me" sort,
            // drop the marker on first paint
            if (_userLat != null) dropUserMarker();
        }

        // Phase 13: enable viewport filter only after the user has actually
        // moved/zoomed the map. The initial fitBounds shows all of MN, so
        // filtering there would just match everything — meaningless.
        // First user-initiated moveend turns viewport filtering on.
        const initialBounds = map.getBounds();
        const initialZoom = map.getZoom();
        map.on('moveend', () => {
            const curZoom = map.getZoom();
            const curBounds = map.getBounds();
            // Skip the initial settle (programmatic fitBounds/setView)
            if (!viewportEnabled) {
                if (curZoom <= initialZoom + 0.1 &&
                    Math.abs(curBounds.getNorth() - initialBounds.getNorth()) < 0.5) {
                    return;  // still at the wide-state, ignore
                }
                viewportEnabled = true;
            }
            renderList(filterEl ? filterEl.value : '');
        });

        setTimeout(() => {
            if (App.currentPage === 'map' && App.mapPageInstance === map) map.invalidateSize();
        }, 100);
    }

    // ---- RENDER: DISPENSARY DETAIL ----
    function menuTime(stamp) {
        const t = Date.parse(stamp || '');
        if (!Number.isFinite(t) || t <= 0 || t > Date.now()) return 'Unknown';
        return new Date(t).toLocaleString('en-US', {
            timeZone: 'America/Chicago', month: 'short', day: 'numeric',
            year: 'numeric', hour: 'numeric', minute: '2-digit',
        });
    }

    function menuAsOf(id) {
        const when = menuTime(TCC.menuObserved?.[id]);
        return when === 'Unknown' ? ' · check date unavailable' : ` · menu as of ${when} CT`;
    }

    function renderDispensaryDetail(id) {
        const d = TCC.getDispensary(id);
        if (!d) {
            navigate('dispensaries');
            return;
        }
        trackServerEvent(id, 'view');
        renderDispensaryIntelligence(d);

        // Banner — uniform background by default, with a Phase 14 tier accent
        // for paid placements (premium amber, featured green).
        const bannerEl = document.getElementById('detail-banner');
        bannerEl.style.background = '';
        bannerEl.classList.remove('tier-premium', 'tier-featured', 'tier-free');
        bannerEl.classList.add('tier-' + (d.tier || 'free'));
        // Remove any prior tier tag
        const oldTag = bannerEl.querySelector('.detail-banner-tier-tag');
        if (oldTag) oldTag.remove();
        if (d.tier === 'premium' || d.tier === 'featured') {
            const tag = document.createElement('span');
            tag.className = 'detail-banner-tier-tag';
            tag.textContent = 'Featured · Paid'; // public disclosure names the placement, not the owner's tier
            bannerEl.appendChild(tag);
        }
        const initialEl = document.getElementById('detail-banner-initial');
        const storeLink = !TCC.getProductsForDispensary(id).length && window.TCCStoreMenus?.get(id);
        const menuShortcut = document.getElementById('detail-menu-link');
        menuShortcut.innerHTML = storeLink
            ? `<a href="${esc(storeLink.url)}" rel="noopener nofollow">${esc(storeLink.label)}</a>` : '';
        document.getElementById('page-dispensary-detail').classList.toggle('direct-shop', !!storeLink);
        const hasImg = d.img && d.img.length > 10 && !d.img.includes('placeholder');
        const fallback = () => {
            bannerEl.classList.add('night-fallback');
            initialEl.textContent = '';
        };
        bannerEl.classList.remove('night-fallback');
        if (hasImg) {
            const logo = new Image();
            logo.alt = d.name;
            logo.addEventListener('error', () => { if (initialEl.contains(logo)) fallback(); }, {once:true});
            initialEl.replaceChildren(logo);
            logo.src = d.img;
        } else fallback();

        // Info
        document.getElementById('detail-name').textContent = d.name;
        document.getElementById('detail-tagline').textContent = d.listingNote ||
            (d.place_pending && !storeLink ? 'Listing details under review' : d.tagline);
        document.getElementById('detail-address').innerHTML = `${Icons.pin} ${esc(d.address)}`;
        document.getElementById('detail-hours').innerHTML = `${Icons.clock} ${esc(d.hours.note || d.hours.weekday)}`;
        document.getElementById('detail-phone').innerHTML = d.phone ? `${Icons.phone} ${esc(d.phone)}` : '';
        // Website link — always shown when the shop has a real (non-Weedmaps)
        // site, not just in the empty-menu state. This is the link visitors
        // (and owners checking their listing) expect to find.
        const detailWebsite = document.getElementById('detail-website');
        if (detailWebsite) {
            detailWebsite.innerHTML = isOfficialWebsite(d)
                ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:1em;height:1em;vertical-align:-0.14em;opacity:.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.4 2.4 3.8 5.6 3.8 9s-1.4 6.6-3.8 9c-2.4-2.4-3.8-5.6-3.8-9S9.6 5.4 12 3z"/></svg> <a href="${esc(d.website)}" target="_blank" rel="noopener">Visit website &rarr;</a>`
                : '';
        }

        // Detail hero side panel: show Google star rating + review count
        // instead of the synthetic TCC Score. Falls back gracefully when a
        // dispensary has no Google data yet.
        const gRating = d.google?.rating || 0;
        const gCount = d.google?.review_count || 0;
        const scoreBox = document.getElementById('detail-score-box');
        const scoreNum = document.getElementById('detail-score-num');
        const scoreLabel = document.getElementById('detail-score-label');
        const scoreText = document.getElementById('detail-score-text');
        if (gRating > 0) {
            scoreNum.textContent = gRating.toFixed(1);
            scoreNum.style.color = '#fbbf24';
            scoreLabel.textContent = 'Google rating';
            scoreText.textContent = `${gCount.toLocaleString()} review${gCount === 1 ? '' : 's'}`;
            scoreText.style.color = 'var(--text-muted)';
            if (scoreBox) scoreBox.style.display = '';
        } else if (scoreBox) {
            scoreBox.style.display = 'none';
        }

        // Tier badge
        const tierEl = document.getElementById('detail-tier');
        if (d.tier !== 'free') {
            tierEl.style.display = 'inline-block';
            tierEl.textContent = TCC.getTierLabel(d.tier);
            tierEl.style.background = TCC.getTierColor(d.tier);
            tierEl.style.color = d.tier === 'platinum' ? '#0a0a0a' : '#fff';
        } else {
            tierEl.style.display = 'none';
        }

        // Verified
        const verEl = document.getElementById('detail-verified');
        verEl.style.display = d.verified ? 'inline-flex' : 'none';

        // Verified Owner — set in admin once a claim is confirmed. Distinct
        // from the review-count "Verified" above; means the shop manages it.
        const ownerEl = document.getElementById('detail-owner-verified');
        if (ownerEl) ownerEl.style.display = d.claimed ? 'inline-flex' : 'none';
        // Founding Partner — early verified shops (see /founding-partners/).
        const fpEl = document.getElementById('detail-founding-partner');
        if (fpEl) fpEl.style.display = FOUNDING_PARTNER_IDS.has(d.id) ? 'inline-flex' : 'none';

        // Don't infer a large inventory or ordering options from an off-site link.
        document.querySelector('.detail-tab[data-tab="products"]').textContent = storeLink ? 'Store menu' : 'Products';
        document.getElementById('detail-features').innerHTML = (d.place_pending || storeLink ? [] : d.features).map(f =>
            `<span class="tag tag-sm">${Icons.check} ${esc(f)}</span>`
        ).join('');

        // Dashboard link — for a claimed shop the "Own this dispensary?" claim
        // invite is wrong, but the dashboard is still where the verified owner
        // manages their listing, so relabel rather than hide it.
        const dashLink = document.getElementById('detail-dashboard-link');
        dashLink.href = `#dashboard/${d.id}`;
        dashLink.onclick = () => trackServerEvent(d.id, 'claim_start', { dedupe: false });
        dashLink.innerHTML = d.claimed
            ? 'Manage your listing &rarr;'
            : 'Own this shop? Claim your listing &rarr;';

        // Score sub-bars removed — they were rendering hash-jittered noise,
        // not real measurements. Re-introduce only when we have honest data
        // sources for pricing / selection / service / testing transparency.

        // Products with category filtering
        const allProducts = TCC.getProductsForDispensary(id);
        App._detailProducts = allProducts;
        App._detailDispId = id;

        // If no products at all, show a friendly empty-menu state.
        // When the shop's website lives on a known menu platform (Dutchie,
        // Leafly, Weedmaps), label the outbound link so visitors know where
        // they're going. Eventually each platform either gets a TCC scraper
        // or stays as an outbound link forever — both are honest.
        const productsContainer = document.getElementById('detail-products');
        const countEl = document.getElementById('detail-product-count');
        const catContainer = document.getElementById('detail-product-cats');

        if (allProducts.length === 0) {
            const direct = window.TCCStoreMenus?.html(id);
            countEl.textContent = direct ? '' : 'No prices listed';
            catContainer.innerHTML = '';
            const phone = (d.phone || '').replace(/[^0-9+]/g, '');
            const website = /^https?:\/\//i.test(d.website || '') ? d.website : '';
            const label = /weedmaps\.com|wm\.store/i.test(website) ? 'View on Weedmaps' : 'Visit shop website';
            const relatedShop = d.storeAlias && TCC.getDispensary(d.storeAlias);
            const aliases = relatedShop
                ? `<p>See <a href="#dispensary/${encodeURIComponent(relatedShop.id)}">${esc(relatedShop.name)}</a> at this address.</p>` : '';
            productsContainer.innerHTML = direct ? `
                <div class="store-detail">
                    ${direct}
                    <div class="empty-menu-actions">
                        <a href="/dispensaries/${esc(id)}/" data-other-menus class="btn btn-secondary btn-sm">Nearby menus →</a>
                        <a href="#dashboard/${esc(id)}" data-shop-claim class="btn btn-secondary btn-sm">Manage listing →</a>
                    </div>
                </div>` : `
                <div class="empty-menu-state">
                    <div class="empty-menu-title">No prices listed here yet</div>
                    ${aliases}
                    <div class="empty-menu-desc">${website || phone ? 'Check with the shop for current availability.' : 'We haven’t confirmed this shop’s hours or menu.'}</div>
                    <div class="empty-menu-actions">
                        ${website ? `<a href="${esc(website)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">${label}</a>` : ''}
                        ${phone ? `<a href="tel:${phone}" class="btn btn-secondary btn-sm">${Icons.phone} Call shop</a>` : ''}
                        <a href="/dispensaries/${esc(d.id)}/" data-other-menus class="btn btn-secondary btn-sm">Find nearby menus →</a>
                        <a href="#dashboard/${esc(d.id)}" data-shop-claim class="btn btn-secondary btn-sm">Claim or manage listing →</a>
                    </div>
                </div>`;
            if (direct) {
                window.TCCStoreMenus.refresh();
                const outbound = () => trackServerEvent(d.id, 'outbound', { dedupe: false });
                productsContainer.querySelector('.tcc-store-menu__action').onclick = outbound;
                menuShortcut.querySelector('a').onclick = outbound;
            }
            productsContainer.querySelector('[data-other-menus]').onclick = () => trackServerEvent(id, 'nearby_menu', { dedupe: false });
            productsContainer.querySelector('[data-shop-claim]').onclick = () => trackServerEvent(id, 'claim_start', { dedupe: false });
            // Skip the rest of product rendering
            // (still continue to reviews/deals below)
        } else {

        // Build category tabs
        const cats = {};
        allProducts.forEach(p => { cats[p.category] = (cats[p.category] || 0) + 1; });
        const catEntries = Object.entries(cats).sort((a, b) => b[1] - a[1]);
        if (catEntries.length > 1) {
            catContainer.innerHTML = `<button class="filter-toggle active" data-cat="all">All (${allProducts.length})</button>` +
                catEntries.map(([cat, count]) =>
                    `<button class="filter-toggle" data-cat="${cat}">${catIcons[cat] || ''} ${cat} (${count})</button>`
                ).join('');
            catContainer.querySelectorAll('.filter-toggle').forEach(btn => {
                btn.addEventListener('click', () => {
                    catContainer.querySelectorAll('.filter-toggle').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    renderDetailProducts(btn.dataset.cat, App._detailSort || 'price');
                });
            });
        } else {
            catContainer.innerHTML = '';
        }
        App._detailSort = 'price';
        renderDetailProducts('all', 'price');

        // Parse THC% from string like "22.0%". Returns null if not a percent.
        function thcPctOf(p) {
            if (!p.thc) return null;
            const s = String(p.thc).trim();
            if (!s.endsWith('%')) return null;
            const n = parseFloat(s);
            return isFinite(n) ? n : null;
        }

        function renderDetailProducts(catFilter, sortMode) {
            const filtered = catFilter === 'all' ? allProducts : allProducts.filter(p => p.category === catFilter);

            // Sort toggle: show only when at least 2 products in view have THC%
            const sortContainer = document.getElementById('detail-product-sort');
            const thcCount = filtered.filter(p => thcPctOf(p) != null).length;
            if (thcCount >= 2) {
                sortContainer.style.display = '';
                sortContainer.innerHTML = `
                    <span class="text-xs text-muted" style="align-self:center;margin-right:0.4rem">Sort:</span>
                    <button class="filter-toggle ${sortMode === 'price' ? 'active' : ''}" data-sort="price">Best price</button>
                    <button class="filter-toggle ${sortMode === 'thc-desc' ? 'active' : ''}" data-sort="thc-desc">Highest THC %</button>
                    <button class="filter-toggle ${sortMode === 'thc-asc' ? 'active' : ''}" data-sort="thc-asc">Lowest THC %</button>`;
                sortContainer.querySelectorAll('.filter-toggle').forEach(btn => {
                    btn.addEventListener('click', () => {
                        App._detailSort = btn.dataset.sort;
                        renderDetailProducts(catFilter, btn.dataset.sort);
                    });
                });
            } else {
                sortContainer.style.display = 'none';
                sortContainer.innerHTML = '';
            }

            // Apply sort
            const sorted = [...filtered];
            if (sortMode === 'thc-desc' || sortMode === 'thc-asc') {
                sorted.sort((a, b) => {
                    const ta = thcPctOf(a), tb = thcPctOf(b);
                    if (ta == null && tb == null) return 0;
                    if (ta == null) return 1;
                    if (tb == null) return -1;
                    return sortMode === 'thc-asc' ? (ta - tb) : (tb - ta);
                });
            } else {
                sorted.sort((a, b) => (a.prices[id] || 9e9) - (b.prices[id] || 9e9));
            }

            const countElInner = document.getElementById('detail-product-count');
            countElInner.textContent = `${sorted.length} product${sorted.length !== 1 ? 's' : ''}` + menuAsOf(id);

            document.getElementById('detail-products').innerHTML = sorted.length ? sorted.map(p => {
                const price = p.prices[id];
                const lowest = comparablePrices(p) ? TCC.getLowestPrice(p) : null;
                const isLowest = lowest && price === lowest.price;
                const hasImg = p.image && p.image.length > 10;
                const tPct = thcPctOf(p);
                const thcBadgeStyle = (sortMode === 'thc-desc' || sortMode === 'thc-asc') && tPct != null
                    ? 'background:rgba(251,191,36,0.18);color:#fbbf24;font-weight:700'
                    : '';
                return `<div class="card product-card" onclick="window.location.hash='compare/${p.id}'">
                    <div class="card-body-sm" style="display:flex;gap:0.8rem;align-items:flex-start">
                        ${hasImg ? `<div class="product-card-img" onclick="event.stopPropagation();openLightbox('${p.image}','${esc(window.TCCMarket.displayName(p)).replace(/'/g,"\\'")}','${esc(p.brand||"").replace(/'/g,"\\'")}','${TCC.formatPrice(TCC.getLowestPrice(p)?.price||0)}','${esc(p.category)}','${esc(p.thc||"")}')"><img src="${p.image}" alt="${esc(window.TCCMarket.displayName(p))}" loading="lazy" onerror="this.parentElement.style.display='none'"></div>` : ''}
                        <div style="flex:1;min-width:0">
                            <div class="product-card-header">
                                <div style="min-width:0">
                                    <div class="product-card-name">${esc(window.TCCMarket.displayName(p))}</div>
                                    <div class="product-card-brand">${esc(p.brand)}${p.weight ? ' &middot; ' + esc(p.weight) : ''}</div>
                                </div>
                                <div class="product-card-prices">
                                    <div class="product-card-price-low">${TCC.formatPrice(price)}</div>
                                    ${isLowest ? '<div style="font-size:0.65rem;color:var(--green)">Best price</div>' : ''}
                                </div>
                            </div>
                            <div class="product-card-meta">
                                <span class="tag tag-sm">${catIcons[p.category] || ''} ${esc(p.category)}</span>
                                ${strainBadge(p)}
                                ${p.thc ? `<span class="tag tag-sm" style="${thcBadgeStyle}">THC ${esc(p.thc)}</span>` : ''}
                            </div>
                        </div>
                    </div>
                </div>`;
            }).join('') : '<div class="empty-state"><div class="empty-state-desc">Nothing in this category yet. Even the best stashes run dry.</div></div>';
        }
        } // end else (allProducts.length > 0)

        // Reviews — use Google reviews from d.google.reviews if available
        const googleReviews = (d.google && d.google.reviews) || [];
        const fallbackReviews = TCC.getReviewsForDispensary(id);
        const reviews = googleReviews.length ? googleReviews : fallbackReviews;
        const totalCount = (d.google && d.google.review_count) || d.review_count || reviews.length;

        document.getElementById('detail-review-count').textContent =
            totalCount ? `(${totalCount.toLocaleString()})` : '';

        document.getElementById('detail-reviews').innerHTML = linkedReviews(d) || (reviews.length ? `
            <div class="reviews-google-header">
                <div class="google-rating-badge">
                    <span class="stars">${'&#9733;'.repeat(Math.floor(d.google?.rating || 0))}${'&#9734;'.repeat(5 - Math.floor(d.google?.rating || 0))}</span>
                    <span class="rating-num">${(d.google?.rating || 0).toFixed(1)}</span>
                    <span class="text-muted text-xs">based on ${totalCount.toLocaleString()} Google reviews</span>
                </div>
                <a href="${(d.google && d.google.maps_url) || getDispensaryWebsite(d)}" target="_blank" rel="noopener" class="btn btn-sm btn-secondary">See all on Google &rarr;</a>
            </div>
            ${reviews.map(r => `
                <div class="review-item">
                    <div class="review-header">
                        <span class="review-author">${esc(r.author)}</span>
                        <span class="review-date">${esc(r.time || r.date || '')}</span>
                    </div>
                    <div class="review-stars">${'&#9733;'.repeat(r.rating)}${'&#9734;'.repeat(5 - r.rating)}</div>
                    <div class="review-text">${esc(r.text)}</div>
                </div>
            `).join('')}
        ` : '<div class="empty-state"><div class="empty-state-desc">No reviews yet</div></div>');

        // Deals
        activeDealsShop=id;
        renderShopDeals();

        const tab = location.hash.split('?')[0].split('/')[2];
        switchDetailTab(['deals','reviews'].includes(tab) ? tab : 'products');

        // Cross-link to other shops at the bottom of the page
        renderMoreShops(d.id, d.city);
    }

    function switchDetailTab(tabName) {
        document.querySelectorAll('.detail-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.detail-tab-content').forEach(t => t.classList.remove('active'));
        document.querySelector(`.detail-tab[data-tab="${tabName}"]`)?.classList.add('active');
        document.getElementById(`detail-tab-${tabName}`)?.classList.add('active');
    }

    // ---- RENDER: DEALS ----
    // Market Intel report for a premium (owner-verified) dashboard. Three
    // lenses, because exact product names almost never match across POS
    // platforms (Levitated shared 0 of 89 items by name with 8 shops within
    // 3 miles): (1) where you stand by category + size, (2) same brand +
    // same size, (3) exact same product. Sizes are parsed from the weight
    // field or the name; edibles/drinks compare by total mg.
    function buildCompetitorReport(d, pick) {
        const norm = (s) => String(s || '').toLowerCase().trim();
        const gramsOf = (p) => {
            const w = norm(p.weight);
            let m = w.match(/^(\d+(?:\.\d+)?)\s*g$/);
            if (m) return parseFloat(m[1]);
            m = norm(p.name).match(/(?:^|[\s|(])(\d+(?:\.\d+)?)\s*g(?![a-z])/);
            if (m) return parseFloat(m[1]);
            if (/\b(1\/8|eighth)\b/.test(norm(p.name))) return 3.5;
            if (/\b(1\/4|quarter)\b/.test(norm(p.name))) return 7;
            return null;
        };
        // Edible/drink size key. Same total THC is not the same product: a
        // 10-pack of 2mg gummies is not a 20mg chocolate bar. When the label
        // gives a piece count or a per-piece dose, the key carries it
        // ("10×2mg", "4×10mg"); otherwise it is the total ("20mg").
        //   "10mg THC 4 Can" -> 4×10mg   "50mg (5mg/Gummy)" -> 10×5mg
        //   "12 x 10mg" -> 12×10mg       "Chocolate Bar 20mg" -> 20mg
        const mgKey = (p) => {
            const n = norm(p.name);
            // mg figures that belong to CBD/CBN/CBG are not THC; skip them.
            const all = [...n.matchAll(/(\d+(?:\.\d+)?)\s*mg(?!\s*(?:cbd|cbn|cbg|cbc))/g)].map(x => parseFloat(x[1]));
            if (!all.length) return '';
            const key = (c, u) => `${c}×${Math.round(u * 10) / 10}mg`;
            let m = n.match(/(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)\s*mg/);
            if (m) return key(parseInt(m[1], 10), parseFloat(m[2]));
            m = n.match(/(\d+(?:\.\d+)?)\s*mg\s*[x×]\s*(\d+)\b/);
            if (m) return key(parseInt(m[2], 10), parseFloat(m[1]));
            const total = Math.max(...all);
            const thc = n.match(/(\d+(?:\.\d+)?)\s*mg\s*(?:of\s*)?thc/);
            const per = n.match(/(\d+(?:\.\d+)?)\s*mg\s*(?:thc\s*)?(?:\/|\bper\b|\beach\b)/);
            const unit = thc ? parseFloat(thc[1]) : per ? parseFloat(per[1]) : all[0];
            const cnt = n.match(/\b(\d{1,3})\s*(?:pk|pack|ct|count|cans?|pcs?|pieces?)\b/);
            const count = cnt ? parseInt(cnt[1], 10) : 0;
            // MN caps a serving at 10mg, so a per-unit dose is small; a bigger
            // stated number next to a count ("100mg 20pc") is already the total.
            if (count >= 2) return key(count, unit <= 25 ? unit : total / count);
            if ((thc || per) && unit > 0 && unit < total) { const c = Math.round(total / unit); if (c >= 2) return key(c, unit); }
            return `${Math.round(total)}mg`;
        };
        const sizeOf = (p) => {
            if (p.category === 'edible' || p.category === 'beverage' || p.category === 'tincture') return mgKey(p);
            const g = gramsOf(p); return g ? `${g}g` : '';
        };
        const catLabel = { flower: 'Flower', 'pre-roll': 'Pre-rolls', cartridge: 'Carts', concentrate: 'Concentrates', edible: 'Edibles', beverage: 'Drinks', tincture: 'Tinctures', topical: 'Topicals' };
        const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
        const money = (v) => TCC.formatPrice(Math.round(v * 100) / 100);
        // Brand families: "Dizgo" and "Dizgo Collective" are the same shelf.
        const bkey = (s) => norm(s).replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
        const sameBrand = (a, b) => a === b || a.startsWith(b + ' ') || b.startsWith(a + ' ');
        // Rec menus only: a shop's medical shelf is a different market.
        const menuOf = (id) => TCC.products.filter(p => p.prices && p.prices[id] != null && p.menu_type !== 'med');

        const mine = menuOf(d.id);
        // Rings: start at 4.20 miles and widen until at least three shops with
        // menus are inside, so an outstate shop (Moose Lake) still gets a
        // report and the radius is always stated. Cap at the 8 nearest.
        const RINGS = [4.2, 10, 25, 50, 400];
        const ringLabel = { 4.2: '4.20 mi', 10: '10 mi', 25: '25 mi', 50: '50 mi', 400: 'All of MN' };
        const ringOf = (r) => TCC.dispensaries
            .filter(x => x.id !== d.id && x.lat != null && d.lat != null)
            .map(x => ({ x, dist: _haversine(d.lat, d.lng, x.lat, x.lng) }))
            .filter(o => o.dist <= r)
            .sort((a, b) => a.dist - b.dist)
            .map(o => ({ ...o, menu: menuOf(o.x.id) }))
            .filter(o => o.menu.length > 0);
        // The owner can pin a radius (remembered per shop); otherwise auto.
        let chosen = pick;
        if (chosen == null) { try { chosen = parseFloat(localStorage.getItem('tcc-intel-radius:' + d.id)) || null; } catch (_) { chosen = null; } }
        if (chosen != null && !RINGS.includes(chosen)) chosen = null;
        let radius, ring;
        if (chosen) { radius = chosen; ring = ringOf(radius); }
        else {
            radius = RINGS[0]; ring = ringOf(radius);
            for (const r of RINGS.slice(1)) { if (ring.length >= 3) break; radius = r; ring = ringOf(r); }
        }
        const nearby = ring.slice(0, radius === RINGS[0] ? 8 : 12);
        const radiusLabel = radius === RINGS[0] ? '4.20' : radius === 400 ? 'any distance in MN' : String(radius);
        const control = `<div style="display:flex;gap:.35rem;flex-wrap:wrap;align-items:center;margin:.1rem 0 .7rem"><span class="text-xs text-muted" style="margin-right:.2rem">Radius</span><button type="button" class="btn btn-sm ${chosen ? 'btn-secondary' : 'btn-primary'}" data-intel-radius="auto">Auto</button>${RINGS.map(r => `<button type="button" class="btn btn-sm ${chosen === r ? 'btn-primary' : 'btn-secondary'}" data-intel-radius="${r}">${ringLabel[r]}</button>`).join('')}</div>`;
        if (!mine.length || !nearby.length) {
            return control + `<p class="text-sm text-muted">No shop with a menu within ${radiusLabel === 'any distance in MN' ? 'Minnesota' : radiusLabel + ' miles'} yet. Widen the radius, or wait for shops near you to publish menus.</p>`;
        }
        // Twin Cities benchmark: category+size medians across every metro shop
        // with a menu (within 25 miles of downtown Minneapolis).
        const metroIds = new Set(TCC.dispensaries.filter(x => x.lat != null && _haversine(44.9778, -93.265, x.lat, x.lng) <= 25).map(x => x.id));
        const metro = {};
        TCC.products.forEach(p => {
            if (!p.prices || p.menu_type === 'med') return; const s = sizeOf(p); if (!s) return; const k = p.category + '|' + s;
            Object.entries(p.prices).forEach(([id, v]) => { if (metroIds.has(id) && v > 0) (metro[k] = metro[k] || []).push(v); });
        });
        const nearIds = nearby.map(o => o.x.id);
        const nameOf = {}; nearby.forEach(o => { nameOf[o.x.id] = o.x.name; });
        // (id, price, shop) offers from nearby shops, tagged with size
        const offers = [];
        nearby.forEach(o => o.menu.forEach(p => offers.push({ p, shop: o.x.id, price: p.prices[o.x.id], size: sizeOf(p) })));

        // 1. Where you stand — (category, size) buckets
        const buckets = {};
        mine.forEach(p => { const s = sizeOf(p); if (!s) return; const k = p.category + '|' + s; (buckets[k] = buckets[k] || { cat: p.category, size: s, mine: [], theirs: [] }).mine.push(p.prices[d.id]); });
        offers.forEach(o => { if (!o.size) return; const k = o.p.category + '|' + o.size; if (buckets[k]) buckets[k].theirs.push(o); });
        const standRows = Object.values(buckets)
            .filter(b => b.theirs.length >= 3)
            .map(b => { const my = median(b.mine); const ps = b.theirs.map(o => o.price); const th = median(ps); const low = b.theirs.reduce((a, o) => o.price < a.price ? o : a); return { ...b, my, th, low, lo: Math.min(...ps), hi: Math.max(...ps), metro: median(metro[b.cat + '|' + b.size] || []), pct: (my - th) / th * 100 }; })
            .sort((a, b) => b.pct - a.pct);

        // 2. Same brand, same size
        const brandRows = {};
        mine.forEach(p => {
            const b = bkey(p.brand); const s = sizeOf(p);
            if (!b || b === 'house' || !s) return;
            const matches = offers.filter(o => sameBrand(bkey(o.p.brand), b) && o.p.category === p.category && o.size === s);
            if (!matches.length) return;
            const low = matches.reduce((a, o) => o.price < a.price ? o : a);
            const k = b + '|' + p.category + '|' + s;
            const row = { id: p.id, brand: p.brand, cat: p.category, size: s, product: window.TCCMarket.displayName(p), mine: p.prices[d.id], low, diff: low.price - p.prices[d.id] };
            if (!brandRows[k] || row.diff < brandRows[k].diff) brandRows[k] = row;
        });
        const brandList = Object.values(brandRows).sort((a, b) => a.diff - b.diff);

        // 3. Exact same product
        const exact = mine.filter(p => nearIds.some(id => p.prices[id] != null))
            .map(p => { const shops = nearIds.filter(id => p.prices[id] != null); const lowId = shops.reduce((a, id) => p.prices[id] < p.prices[a] ? id : a); return { id: p.id, name: window.TCCMarket.displayName(p), mine: p.prices[d.id], low: p.prices[lowId], shop: nameOf[lowId], diff: p.prices[lowId] - p.prices[d.id] }; })
            .sort((a, b) => a.diff - b.diff);

        // 4. Brands two or more nearby shops carry that you don't (the shelf shoppers expect)
        const myBrandKeys = [...new Set(mine.map(p => bkey(p.brand)).filter(b => b && b !== 'house'))];
        const carryBrand = (b) => myBrandKeys.some(k => sameBrand(k, b));
        const gapMap = {};
        nearby.forEach(o => o.menu.forEach(p => {
            const b = bkey(p.brand); if (!b || b === 'house' || carryBrand(b)) return;
            const g = (gapMap[b] = gapMap[b] || { name: p.brand, shops: new Set(), n: 0, cats: new Set() });
            g.shops.add(o.x.id); g.n++; g.cats.add(p.category);
        }));
        const gapRows = Object.values(gapMap).filter(g => g.shops.size >= 2).sort((a, b) => b.shops.size - a.shops.size || b.n - a.n).slice(0, 12);
        // 5. Brands only you carry within range (nobody competes on these)
        const nearKeys = [...new Set([].concat(...nearby.map(o => o.menu.map(p => bkey(p.brand)))).filter(b => b && b !== 'house'))];
        const exclMap = {};
        mine.forEach(p => { const b = bkey(p.brand); if (!b || b === 'house' || nearKeys.some(k => sameBrand(k, b))) return; (exclMap[b] = exclMap[b] || { name: p.brand, n: 0 }).n++; });
        const exclRows = Object.values(exclMap).sort((a, b) => b.n - a.n);
        // 6. Menu depth by category vs the nearby median
        const depthRows = ['flower', 'pre-roll', 'cartridge', 'concentrate', 'edible', 'beverage', 'tincture', 'topical'].map(c => {
            const my = mine.filter(p => p.category === c).length;
            const th = nearby.map(o => o.menu.filter(p => p.category === c).length).sort((a, b) => a - b);
            return { cat: c, my, med: th[Math.floor(th.length / 2)], lo: th[0], hi: th[th.length - 1] };
        }).filter(r => r.my || r.med);
        const lowestOn = brandList.filter(r => r.diff > 0).length;
        const undercutOn = brandList.filter(r => r.diff < 0).length;

        const gap = (diff) => diff < 0 ? 'var(--red)' : diff > 0 ? 'var(--green)' : 'var(--text-secondary)';
        // Quiet marks that carry the comparison so the reader doesn't have to
        // do it in their head. Tokens only; no animation.
        const clamp01 = (x) => Math.max(0, Math.min(1, x));
        // Your price as a dot on the nearby low-to-high track, median as a tick.
        const strip = (lo, med, hi, my) => {
            const min = Math.min(lo, my), max = Math.max(hi, my), span = (max - min) || 1;
            const x = (v) => 4 + clamp01((v - min) / span) * 92; // keep the end dots inside the track
            const c = my > med ? 'var(--red)' : my < med ? 'var(--green)' : 'var(--text-muted)';
            return `<span style="position:relative;display:inline-block;width:150px;height:14px;vertical-align:middle">
                <span style="position:absolute;left:${x(lo).toFixed(1)}%;width:${Math.max(1, x(hi) - x(lo)).toFixed(1)}%;top:5px;height:4px;border-radius:2px;background:var(--border-light)"></span>
                <span style="position:absolute;left:${x(med).toFixed(1)}%;top:2px;width:2px;height:10px;margin-left:-1px;background:var(--text-muted)"></span>
                <span style="position:absolute;left:${x(my).toFixed(1)}%;top:2px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:${c};box-shadow:0 0 0 2px var(--bg-card)"></span>
            </span>`;
        };
        // Signed gap as a bar from a center line: left red, right green.
        const dbar = (diff, maxAbs) => {
            const w = maxAbs ? Math.round(clamp01(Math.abs(diff) / maxAbs) * 54) : 0;
            const pos = diff > 0;
            return `<span style="position:relative;display:inline-block;width:110px;height:6px;vertical-align:middle;margin-right:.5rem"><span style="position:absolute;left:55px;top:-2px;width:1px;height:10px;background:var(--border-light)"></span><span style="position:absolute;top:0;height:6px;border-radius:3px;${pos ? 'left:55px' : 'right:55px'};width:${w}px;background:${pos ? 'var(--green)' : 'var(--red)'}"></span></span>`;
        };
        // Filled dots for "n of total nearby shops".
        const dots = (k, total) => `<span style="font-size:.7rem;letter-spacing:2px;white-space:nowrap"><span style="color:var(--text-primary)">${'●'.repeat(k)}</span><span style="color:var(--text-muted)">${'○'.repeat(Math.max(0, total - k))}</span></span>`;
        // Your count as a bar with the nearby median as a tick, all on one scale.
        const depthMax = Math.max(1, ...depthRows.map(r => Math.max(r.my, r.hi)));
        const hbar = (my, med) => {
            const w = (v) => Math.round(clamp01(v / depthMax) * 140);
            const c = my < med ? 'var(--amber)' : my > med ? 'var(--green)' : 'var(--text-muted)';
            return `<span style="position:relative;display:inline-block;width:140px;height:8px;vertical-align:middle;background:var(--bg-secondary);border-radius:4px"><span style="position:absolute;left:0;top:0;height:8px;width:${w(my)}px;border-radius:4px;background:${c};opacity:.85"></span><span style="position:absolute;left:${w(med)}px;top:-2px;width:2px;height:12px;background:var(--text-secondary)"></span></span>`;
        };
        const brandMax = Math.max(0, ...brandList.map(r => Math.abs(r.diff)));
        const exactMax = Math.max(0, ...exact.map(r => Math.abs(r.diff)));
        const signed = (diff) => `${diff < 0 ? '−' : diff > 0 ? '+' : ''}${money(Math.abs(diff))}`;
        // Product names open the public compare page for that product.
        const plink = (id, name) => id ? `<a href="#compare/${esc(id)}" style="color:inherit;text-decoration:none;border-bottom:1px dotted var(--border-light)">${esc(name)}</a>` : esc(name);

        // Table plumbing. Every cell carries its column label so phones can
        // stack rows (css .intel-table); long tables fold past 8 rows.
        const th = (t, r) => `<th style="text-align:${r ? 'right' : 'left'};font-size:.72rem;color:var(--text-muted);font-weight:600;padding:.3rem 0">${t}</th>`;
        const td = (label, inner, extra) => `<td data-l="${label}" style="${extra || 'text-align:right;white-space:nowrap'}">${inner}</td>`;
        const tdName = (inner) => `<td data-l="" style="padding:.35rem 0">${inner}</td>`;
        const tbl = (head, rows) => {
            const shown = rows.slice(0, 10), more = rows.slice(10);
            return `<div style="overflow-x:auto"><table class="intel-table" style="width:100%;font-size:.85rem;border-collapse:collapse">${head}<tbody>${shown.join('')}</tbody>${more.length ? `<tbody class="intel-more" hidden>${more.join('')}</tbody><tbody><tr><td colspan="7" data-l="" style="padding:.5rem 0 .2rem"><button type="button" class="btn btn-sm btn-secondary" onclick="this.closest('table').querySelector('.intel-more').hidden=false;this.closest('tbody').remove()">Show all ${rows.length}</button></td></tr></tbody>` : ''}</table></div>`;
        };
        const h3 = (t, sub) => `<div class="font-display font-semibold" style="margin:1.1rem 0 .15rem">${t}</div>${sub ? `<div class="text-xs text-muted" style="margin-bottom:.4rem">${sub}</div>` : ''}`;
        const undercut = standRows.filter(r => r.pct > 0).length;
        const catSize = (r) => `${catLabel[r.cat] || esc(r.cat)} ${esc(r.size)}`;

        // Takeaways: the four sentences an owner would write on a sticky note.
        const takeaways = [];
        const worst = standRows.find(r => r.pct >= 10);
        if (worst) takeaways.push(`You're ${Math.round(worst.pct)}% above the neighborhood on ${catSize(worst)}: ${money(worst.my)} against a ${money(worst.th)} median.`);
        const under = brandList.find(r => r.diff < 0);
        if (under) takeaways.push(`${esc(nameOf[under.low.shop])} undercuts you on ${esc(under.product)} by ${money(-under.diff)}.`);
        const room = brandList.filter(r => r.diff > 0).sort((a, b) => b.diff - a.diff)[0];
        if (room && lowestOn / brandList.length >= 0.5) takeaways.push(`Lowest price nearby on ${lowestOn} of ${brandList.length} brand matches. ${esc(room.product)} sits ${money(room.diff)} under the next shop.`);
        if (gapRows[0]) takeaways.push(`${esc(gapRows[0].name)} is on ${gapRows[0].shops.size} of ${nearby.length} nearby menus and not on yours.`);
        const thin = depthRows.filter(r => r.my < r.med).sort((a, b) => (b.med - b.my) - (a.med - a.my))[0];
        if (thin) takeaways.push(`Your ${(catLabel[thin.cat] || thin.cat).toLowerCase()} shelf is ${thin.my} deep; nearby shops run ${thin.med}.`);

        const farthest = nearby[nearby.length - 1].dist.toFixed(1);
        let html = control + `<div class="text-xs text-muted" style="margin-bottom:.4rem">Compared against the ${nearby.length} nearest shops with menus${chosen ? ` within ${radiusLabel === 'any distance in MN' ? 'Minnesota' : radiusLabel + ' miles'}` : radius > RINGS[0] ? `, widened to ${radius === 400 ? 'all of Minnesota' : radiusLabel + ' miles'} because fewer than 3 shops within 4.20 miles publish one` : ` within 4.20 miles`} (farthest ${farthest} mi): ${nearby.map(o => esc(o.x.name)).join(', ')} &middot; refreshed with every menu pull</div>`;

        const tile = (n, label, pct) => `<div style="flex:1;min-width:130px;padding:.6rem .8rem;border:1px solid var(--border);border-radius:var(--radius-md);background:var(--bg-secondary)"><div class="font-display font-bold text-xl">${n}</div><div class="text-xs text-muted">${label}</div>${pct == null ? '' : `<div style="height:3px;margin-top:.45rem;border-radius:2px;background:var(--border)"><div style="width:${Math.round(pct * 100)}%;height:3px;border-radius:2px;background:var(--green)"></div></div>`}</div>`;
        html += `<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin:.6rem 0 .2rem">${tile(`${lowestOn} of ${brandList.length}`, 'brand-and-size matches where you are the lowest price nearby', brandList.length ? lowestOn / brandList.length : null)}${tile(undercutOn, 'brand-and-size matches where a nearby shop undercuts you')}${tile(gapRows.length, 'brands two or more nearby shops carry that you don\'t')}${tile(exclRows.length, `brands only you carry within ${radiusLabel} miles`)}</div>`;

        if (takeaways.length) html += `<div style="border-left:2px solid var(--green);padding:.15rem .9rem;margin:.9rem 0 .2rem">${takeaways.slice(0, 4).map(t => `<div class="text-sm" style="padding:.22rem 0">${t}</div>`).join('')}</div>`;

        html += h3('Where you stand', 'Your median price vs the nearby median, by category and size. The track is the nearby low to high, the tick is the median, the dot is you. Red means the neighborhood is cheaper than you. Twin Cities median covers every metro shop with a menu.');
        html += standRows.length ? tbl(`<thead><tr>${th('Category')}${th('You', 1)}${th('Nearby median', 1)}${th('Nearby low &rarr; high', 1)}${th('Gap', 1)}${th('Twin Cities median', 1)}${th('Cheapest nearby', 1)}</tr></thead>`,
            standRows.map(r => `<tr>
                ${tdName(`${catSize(r)} <span class="text-xs text-muted">(${r.mine.length} of yours)</span>`)}
                ${td('You', money(r.my))}
                ${td('Nearby median', money(r.th))}
                ${td('Nearby low → high', strip(r.lo, r.th, r.hi, r.my))}
                ${td('Gap', `${r.pct > 0 ? '+' : ''}${r.pct.toFixed(0)}%`, `text-align:right;white-space:nowrap;font-weight:600;color:${gap(-r.pct)}`)}
                ${td('Twin Cities median', r.metro != null ? money(r.metro) : '—')}
                ${td('Cheapest nearby', `${money(r.low.price)}<div class="text-xs text-muted">${esc(nameOf[r.low.shop])}</div>`)}
            </tr>`)) : '<p class="text-sm text-muted">No category has three or more comparable nearby listings yet.</p>';

        html += h3('Same brand, same size', 'Products where a nearby shop carries the same brand in the same size. Tap a product to see every shop\'s price.');
        html += brandList.length ? tbl(`<thead><tr>${th('Yours')}${th('You', 1)}${th('Lowest nearby', 1)}${th('Gap', 1)}</tr></thead>`,
            brandList.slice(0, 30).map(r => `<tr>
                ${tdName(plink(r.id, r.product))}
                ${td('You', money(r.mine))}
                ${td('Lowest nearby', `${money(r.low.price)}<div class="text-xs text-muted">${esc(nameOf[r.low.shop])} &middot; ${esc(window.TCCMarket.displayName(r.low.p).slice(0, 40))}</div>`)}
                ${td('Gap', `${dbar(r.diff, brandMax)}${signed(r.diff)}`, `text-align:right;white-space:nowrap;font-weight:600;color:${gap(r.diff)}`)}
            </tr>`)) : '<p class="text-sm text-muted">No nearby shop carries your brands in matching sizes right now.</p>';

        html += h3('Same product', 'Exact matches by name. Rare across different menu systems; the two sections above are the useful ones.');
        html += exact.length ? tbl(`<thead><tr>${th('Product')}${th('You', 1)}${th('Lowest nearby', 1)}${th('Gap', 1)}</tr></thead>`,
            exact.slice(0, 40).map(r => `<tr>
                ${tdName(plink(r.id, r.name))}
                ${td('You', money(r.mine))}
                ${td('Lowest nearby', `${money(r.low)}<div class="text-xs text-muted">${esc(r.shop)}</div>`)}
                ${td('Gap', `${dbar(r.diff, exactMax)}${signed(r.diff)}`, `text-align:right;white-space:nowrap;font-weight:600;color:${gap(r.diff)}`)}
            </tr>`)) : '<p class="text-sm text-muted">No exact name matches with nearby shops.</p>';

        html += h3('Brands nearby shops carry that you don\'t', `Stocked by two or more of the ${nearby.length} nearest shops. Shoppers looking for these leave your menu empty-handed.`);
        html += gapRows.length ? tbl(`<thead><tr>${th('Brand')}${th(`Shops carrying it (of ${nearby.length})`, 1)}${th('Products', 1)}${th('Categories', 1)}</tr></thead>`,
            gapRows.map(g => `<tr>
                ${tdName(esc(g.name))}
                ${td('Shops carrying it', `${dots(g.shops.size, nearby.length)} <span style="display:inline-block;min-width:1.2em">${g.shops.size}</span>`)}
                ${td('Products', g.n)}
                ${td('Categories', [...g.cats].map(c => catLabel[c] || esc(c)).join(', '), 'text-align:right;white-space:nowrap;font-size:.72rem;color:var(--text-muted)')}
            </tr>`)) : '<p class="text-sm text-muted">None. You carry every brand that two or more nearby shops stock.</p>';

        html += h3('Only you carry', `No shop within ${radiusLabel} miles lists these brands. Nobody competes with you on them, so they are the ones to put in front of shoppers.`);
        html += exclRows.length ? `<div class="text-sm" style="line-height:1.9">${exclRows.map(e => `${esc(e.name)} <span class="text-xs text-muted">(${e.n})</span>`).join(' &middot; ')}</div>` : '<p class="text-sm text-muted">Every brand you carry is also on a nearby menu.</p>';

        html += h3('Menu depth', 'Products you list per category vs the nearby median (the tick). Amber means you are thinner than the shops around you.');
        html += tbl(`<thead><tr>${th('Category')}${th('You', 1)}${th('Nearby median', 1)}${th('Nearby range', 1)}</tr></thead>`,
            depthRows.map(r => `<tr>
                ${tdName(catLabel[r.cat] || esc(r.cat))}
                ${td('You', `${hbar(r.my, r.med)} <span style="display:inline-block;min-width:1.6em">${r.my}</span>`, `text-align:right;white-space:nowrap;font-weight:600;color:${r.my < r.med ? 'var(--amber)' : r.my > r.med ? 'var(--green)' : 'var(--text-secondary)'}`)}
                ${td('Nearby median', r.med)}
                ${td('Nearby range', `${r.lo}–${r.hi}`, 'text-align:right;font-size:.72rem;color:var(--text-muted)')}
            </tr>`));

        html += `<div class="text-xs text-muted" style="margin-top:.8rem">${undercut} of ${standRows.length} categories where the neighborhood is cheaper than you &middot; ${brandList.length} brand-level matches &middot; ${exact.length} exact matches</div>`;
        return html;
    }

    // Shop specials have their own source, review workflow and Central end date.
    let activeDealsShop = null, dealFilter = 'all', specialRequest, specialsChecked = 0;
    function activeOffers() {
        const today=window.TCCMarket.day.format(Date.now());
        return (window.__ownerDeals || []).filter(d=>d.expires>=today).concat(TCC.deals);
    }
    function renderShopDeals() {
        if (!activeDealsShop) return;
        const deals = activeOffers().filter(d=>d.dispensaryId===activeDealsShop);
        document.getElementById('detail-deals').innerHTML = deals.length ? deals.map(dealCard).join('') :
            '<div class="empty-state"><div class="empty-state-desc">No confirmed drops or specials to show. <a href="#deals">See all deals →</a></div></div>';
    }
    function refreshSpecials() {
        if (specialRequest || Date.now() - specialsChecked < 300000) return;
        specialRequest = fetch(`${TCC_WORKER_URL}/deals/owner`).then(async r=>{
            if(!r.ok)throw Error('Unable to load specials');
            window.__ownerDeals = window.TCCMarket.specials(await r.json(),TCC.dispensaries);
            window.__ownerDealsFailed = false;
        }).catch(()=>{
            window.__ownerDeals = [];
            window.__ownerDealsFailed = true;
        }).finally(()=>{
            specialsChecked = Date.now();
            specialRequest = null;
            if (App.currentPage==='dispensaries') applyDispFilters();
            updateDeals();
            renderShopDeals();
            window.dispatchEvent(new Event('tcc-specials'));
        });
    }
    function updateDeals() {
        const city = document.getElementById('deals-city').value || 'all';
        const type = document.getElementById('deals-type');
        type.hidden = dealFilter === 'price-drop';
        const deals = activeOffers().filter(d=>{
            const store=TCC.getDispensary(d.dispensaryId);
            if (!store || (city!=='all' && window.TCCMarket.cityKey(store.city)!==city))return false;
            if (!type.hidden && type.value && d.type!==type.value) return false;
            return dealFilter==='all'|| (dealFilter==='specials' ? d.ownerPosted : d.type===dealFilter);
        });
        const n=deals.filter(d=>d.ownerPosted).length;
        const note=[];
        if (dealFilter!=='price-drop') note.push(window.__ownerDealsFailed ? 'Shop specials unavailable' :
                window.__ownerDeals===undefined ? 'Checking shop specials…' : n+' shop special'+(n===1?'':'s'));
        if (dealFilter!=='specials' && (type.hidden||!type.value)) note.push((deals.length-n)+' observed price drop'+(deals.length-n===1?'':'s'));
        document.getElementById('deals-note').textContent = note.join(' · ');
        document.getElementById('deals-list').innerHTML = deals.length ? deals.map(dealCard).join('') :
            `<div class="empty-state" style="grid-column:1/-1">
                <div class="empty-state-title">${window.__ownerDeals===undefined?'Checking listings…':window.__ownerDealsFailed?'Couldn’t load specials':'No matching offers right now'}</div>
                <div class="empty-state-desc"><a href="#compare">Compare current menu prices →</a></div>
            </div>`;
    }
    function renderDeals(filter = 'all') {
        dealFilter=filter;
        const city=document.getElementById('deals-city'), type=document.getElementById('deals-type');
        city.onchange=updateDeals;
        type.onchange=updateDeals;
        type.value='';
        refreshSpecials();
        updateDeals();
    }
    document.addEventListener('visibilitychange',()=>{
        if (!document.hidden && specialsChecked) {
            renderShopDeals();updateDeals();refreshSpecials();
            window.dispatchEvent(new Event('tcc-specials'));
        }
    });
    let specialsDay=window.TCCMarket.day.format(Date.now());
    setInterval(()=>{
        if (document.hidden || !specialsChecked) return;
        const day=window.TCCMarket.day.format(Date.now());
        if (specialsDay!==day) {
            specialsDay=day;
            renderShopDeals();updateDeals();
            window.dispatchEvent(new Event('tcc-specials'));
        }
        refreshSpecials();
    },60000);
    window.addEventListener('tcc-index-expired',()=>{
        tableMatches = null;
        renderTrendingProducts(); renderLiveMetrics(); renderShopDeals(); updateDeals(); renderWatchlistBanner();
        if (document.getElementById('page-compare')?.classList.contains('active')) {
            const id = location.hash.slice(1).split(/[?#]/, 1)[0].split('/')[1];
            const product = id && TCC.getProduct(id);
            if (product) renderCompareProduct(product);
            else renderCompareDefault();
        }
    });

    // ---- RENDER: STRAINS ----
    function renderStrains(filters = {}) {
        const container = document.getElementById('strain-list');
        let results = [...TCC.strains];

        if (filters.search) {
            const q = filters.search.toLowerCase();
            results = results.filter(s =>
                s.name.toLowerCase().includes(q) ||
                s.type.includes(q) ||
                s.effects.some(e => e.toLowerCase().includes(q)) ||
                s.flavors.some(f => f.toLowerCase().includes(q))
            );
        }

        if (filters.type && filters.type !== 'all') {
            results = results.filter(s => s.type === filters.type);
        }

        // Sort: strains with products first (most → least), then 0-product strains
        results.sort((a, b) => {
            const ca = TCC.getStrainProductCount(a.id);
            const cb = TCC.getStrainProductCount(b.id);
            return cb - ca;
        });

        // Hide strains with zero products entirely (they're noise)
        results = results.filter(s => TCC.getStrainProductCount(s.id) > 0);

        container.innerHTML = results.length ? results.map(s => strainCard(s)).join('') :
            `<div class="empty-state" style="grid-column:1/-1">
                <div class="empty-state-icon">${Icons.leaf}</div>
                <div class="empty-state-title">No strains found</div>
                <div class="empty-state-desc">Try adjusting your search or filters</div>
            </div>`;
    }

    // ---- RENDER: STRAIN DETAIL ----
    function renderStrainDetail(id) {
        const s = TCC.getStrain(id);
        if (!s) { navigate('strains'); return; }

        document.getElementById('strain-detail-name').textContent = s.name;
        const typeTag = `strain-tag-${s.type}`;
        document.getElementById('strain-detail-type').className = `tag ${typeTag}`;
        document.getElementById('strain-detail-type').textContent = s.type;
        document.getElementById('strain-detail-desc').textContent = s.desc;
        document.getElementById('strain-detail-thc').textContent = s.thc;
        document.getElementById('strain-detail-cbd').textContent = s.cbd;

        document.getElementById('strain-detail-effects').innerHTML = s.effects.map(e =>
            `<span class="tag tag-green">${esc(e)}</span>`
        ).join('');

        document.getElementById('strain-detail-flavors').innerHTML = s.flavors.map(f =>
            `<span class="tag">${esc(f)}</span>`
        ).join('');

        // Products with this strain
        const products = TCC.getProductsByStrain(id);
        document.getElementById('strain-detail-products').innerHTML = products.length ?
            products.map(p => productCard(p)).join('') :
            '<div class="empty-state"><div class="empty-state-desc">No products found for this strain</div></div>';

        // Where to get it — the conversion path off this page. Every shop
        // carrying this strain with its cheapest matching product, cheapest
        // first (a factual sort, no paid influence). Turns the strain page
        // from a dead-end read into "here's your strain, here's your shop."
        const whereWrap = document.getElementById('strain-detail-where-wrap');
        const whereEl = document.getElementById('strain-detail-where');
        if (whereWrap && whereEl) {
            const byDisp = {};
            products.forEach(p => {
                Object.entries(p.prices || {}).forEach(([dispId, price]) => {
                    if (!(price > 0)) return;
                    const cur = byDisp[dispId];
                    if (!cur) byDisp[dispId] = { price, product: p, count: 1 };
                    else {
                        cur.count++;
                        if (price < cur.price) { cur.price = price; cur.product = p; }
                    }
                });
            });
            const rows = Object.entries(byDisp)
                .map(([dispId, info]) => ({ d: TCC.dispensaries.find(x => x.id === dispId), ...info }))
                .filter(r => r.d)
                .sort((a, b) => a.price - b.price)
                .slice(0, 9);
            if (!rows.length) {
                whereWrap.style.display = 'none';
            } else {
                whereWrap.style.display = '';
                whereEl.innerHTML = rows.map((r, i) => `
                    <a class="card" href="#dispensary/${esc(r.d.id)}" style="text-decoration:none;color:inherit;display:block">
                        <div class="card-body-sm">
                            <div style="display:flex;justify-content:space-between;align-items:baseline;gap:0.5rem">
                                <div class="font-display font-semibold" style="font-size:0.95rem">${esc(r.d.name)}</div>
                                <div class="font-display font-bold text-green" style="white-space:nowrap">${TCC.formatPrice(r.price)}</div>
                            </div>
                            <div class="text-sm text-muted" style="margin-top:0.25rem">${esc(r.d.city || 'Twin Cities')} &middot; ${r.count} product${r.count === 1 ? '' : 's'} with this strain${i === 0 ? ' &middot; <span style="color:var(--green)">lowest price</span>' : ''}</div>
                        </div>
                    </a>`).join('');
            }
        }
    }

    // ---- RENDER: COMPARE ----
    // ---- RENDER: DASHBOARD ----
    // Brand-owner self-serve dashboard. Reached at #brand/<slug>. Shows the
    // brand's catalog across every dispensary that carries it, where its prices
    // sit vs the category, which products are missing photos, and a free claim
    // form. Verified/claimed state comes from the worker's /brand-overrides.
    function brandSlugify(s) {
        return String(s).toLowerCase()
            .replace(/&/g, 'and')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    function renderBrand(slug) {
        const host = document.getElementById('brand-page-content');
        if (!host) return;
        if (!slug) { navigate('compare'); return; }

        // Resolve the same name variants as the generated brand page.
        const products = TCC.products.filter(p => p.brand && brandSlugify(p.brand) === slug);
        const brandName = _getBrandIndex().find(b => b.slug === slug)?.name;
        if (!brandName) {
            host.innerHTML = `<div style="padding:3rem 0;text-align:center">
                <h1 class="font-display font-bold text-2xl" style="margin-bottom:.5rem">Brand not found</h1>
                <p class="text-secondary">We couldn't find that brand. <a href="/brands/" style="color:var(--green)">Browse all brands →</a></p>
            </div>`;
            return;
        }
        // Count a page view for the brand (parity with dispensary pages), so
        // /stats/<slug> and the featured report show brand-page traffic too.
        trackServerEvent(slug, 'view');

        const carriedBy = new Set();
        products.forEach(p => Object.keys(p.prices || {}).forEach(id => carriedBy.add(id)));
        const dispCount = carriedBy.size;

        // Category-median lookup for price positioning. Built once per render.
        const catPrices = {};
        TCC.products.forEach(p => {
            const lp = TCC.getLowestPrice(p);
            if (!lp || !(lp.price > 0)) return;
            (catPrices[p.category] = catPrices[p.category] || []).push(lp.price);
        });
        const catMedian = {};
        Object.entries(catPrices).forEach(([c, arr]) => {
            arr.sort((a, b) => a - b);
            catMedian[c] = arr[Math.floor(arr.length / 2)];
        });

        const allLows = [];
        products.forEach(p => { const lp = TCC.getLowestPrice(p); if (lp && lp.price > 0) allLows.push(lp.price); });
        allLows.sort((a, b) => a - b);
        const median = allLows.length ? allLows[Math.floor(allLows.length / 2)] : null;

        const missing = products.filter(p => !p.image || p.image.length < 10);
        const catName = (id) => (TCC.categories.find(c => c.id === id) || {}).name || id;

        // Price-positioning rows: product, its lowest, category median, verdict.
        const posRows = products
            .map(p => {
                const lp = TCC.getLowestPrice(p);
                if (!lp || !(lp.price > 0)) return null;
                const cm = catMedian[p.category];
                const diff = cm ? lp.price - cm : 0;
                return { p, low: lp.price, cm, diff, stores: Object.keys(p.prices || {}).length };
            })
            .filter(Boolean)
            .sort((a, b) => a.low - b.low)
            .slice(0, 40)
            .map(r => {
                const verdict = !r.cm ? '—'
                    : r.diff < -1 ? `<span style="color:var(--green)">$${Math.abs(r.diff).toFixed(0)} below median</span>`
                    : r.diff > 1 ? `<span style="color:var(--red,#ef4444)">$${r.diff.toFixed(0)} above median</span>`
                    : '<span class="text-muted">at median</span>';
                return `<tr>
                    <td>${esc(window.TCCMarket.displayName(r.p))}</td>
                    <td class="text-muted">${esc(catName(r.p.category))}</td>
                    <td style="text-align:right;color:var(--green);font-weight:600">$${r.low.toFixed(2)}</td>
                    <td style="text-align:right">${r.cm ? '$' + r.cm.toFixed(2) : '—'}</td>
                    <td style="text-align:right">${verdict}</td>
                </tr>`;
            }).join('');

        const missingList = missing.length ? `
            <div class="card" style="margin-top:1rem">
                <div class="card-body">
                    <div class="font-display font-semibold" style="margin-bottom:.5rem">${missing.length} product${missing.length === 1 ? '' : 's'} missing a photo</div>
                    <p class="text-sm text-secondary" style="margin:0 0 .75rem">A blank image is a missed moment. Claim the brand and send us the real ones — we'll get them up.</p>
                    <div style="display:flex;flex-wrap:wrap;gap:.4rem">
                        ${missing.slice(0, 24).map(p => `<span class="tag">${esc(window.TCCMarket.displayName(p))}</span>`).join('')}
                        ${missing.length > 24 ? `<span class="tag text-muted">+${missing.length - 24} more</span>` : ''}
                    </div>
                </div>
            </div>` : '';

        // Shopper-facing "where to buy": every product, cheapest price first,
        // and the shop that has it — each row links to that dispensary. This is
        // what a shopper needs; the owner-facing stats live further down.
        const buyRows = products.map(p => {
            const offers = Object.entries(p.prices || {}).filter(([, v]) => v > 0).sort((a, b) => a[1] - b[1]);
            if (!offers.length) return null;
            const [cheapId, cheapPrice] = offers[0];
            return { p, price: cheapPrice, d: TCC.getDispensary(cheapId), stores: offers.length };
        }).filter(Boolean).sort((a, b) => a.price - b.price);
        const buySection = buyRows.length ? `
            <h2 class="font-display font-semibold text-xl" id="brand-buy-title" style="margin:.5rem 0 .35rem">Where to buy ${esc(brandName)}</h2>
            <p class="text-sm text-secondary" id="brand-buy-note" style="margin:0 0 1rem">${buyRows.length} product${buyRows.length === 1 ? '' : 's'}, cheapest price first, and the shop that has it. Tap any to see the menu.</p>
            <div class="brand-buy-grid">
                ${buyRows.map(r => `<a class="card brand-buy-card" href="${r.d ? '#dispensary/' + esc(r.d.id) : '#compare'}">
                    <div class="brand-buy-name font-display font-semibold">${esc(window.TCCMarket.displayName(r.p))}</div>
                    <div class="text-xs text-muted" style="margin:.15rem 0 .6rem">${esc(catName(r.p.category))}</div>
                    <div class="brand-buy-foot">
                        <span class="brand-buy-price">$${r.price.toFixed(2)}</span>
                        <span class="text-xs text-secondary">at ${r.d ? esc(r.d.name) : '—'}${r.stores > 1 ? ` · +${r.stores - 1} more` : ''}</span>
                    </div>
                </a>`).join('')}
            </div>` : '';

        host.innerHTML = `
            <div class="brand-hero" id="brand-hero" style="display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;margin-bottom:.4rem">
                <img id="brand-hero-logo" alt="" style="display:none;height:56px;width:auto">
                <h1 class="font-display font-bold text-3xl tracking-tight" id="brand-hero-name">${esc(brandName)}</h1>
                <span class="tag" id="brand-verified-tag" style="display:none;color:var(--green);border-color:var(--green)">✓ Verified Brand</span>
                <span class="tag brand-featured-tag" id="brand-featured-tag" style="display:none">★ Featured Partner</span>
            </div>
            <p class="tcc-ad-warning tcc-ad-warning--unit" id="brand-featured-warning" style="display:none">Paid placement. Warning: Cannabis products are not for use by anyone under the age of 21. Cannabis use may cause drowsiness, affect focus, reaction time, and decision-making.</p>
            ${buySection}
            <p class="text-secondary" id="brand-claim-status" style="max-width:62ch;margin:1.75rem 0 1.5rem">This page is live and working. If ${esc(brandName)} is yours, claim it below — it's free, and it puts you in control of what shoppers see.</p>

            <div class="home-grid-4" style="margin-bottom:2rem">
                <div class="card"><div class="card-body" style="text-align:center">
                    <div class="font-display font-bold text-2xl text-green">${products.length}</div>
                    <div class="text-xs text-muted uppercase" style="letter-spacing:1px">Products tracked</div>
                </div></div>
                <div class="card"><div class="card-body" style="text-align:center">
                    <div class="font-display font-bold text-2xl">${dispCount}</div>
                    <div class="text-xs text-muted uppercase" style="letter-spacing:1px">Dispensaries</div>
                </div></div>
                <div class="card"><div class="card-body" style="text-align:center">
                    <div class="font-display font-bold text-2xl">${median != null ? '$' + Math.round(median) : '—'}</div>
                    <div class="text-xs text-muted uppercase" style="letter-spacing:1px">Median price</div>
                </div></div>
                <div class="card"><div class="card-body" style="text-align:center">
                    <div class="font-display font-bold text-2xl" style="color:${missing.length ? 'var(--red,#ef4444)' : 'var(--green)'}">${missing.length}</div>
                    <div class="text-xs text-muted uppercase" style="letter-spacing:1px">Missing photos</div>
                </div></div>
            </div>

            <h2 class="font-display font-semibold text-xl" style="margin-bottom:.75rem">Where your prices stand</h2>
            <p class="text-sm text-secondary" style="margin-bottom:1rem">Your lowest live price on each product against the category median across every Twin Cities dispensary.</p>
            <div style="overflow-x:auto">
            <table style="width:100%;border-collapse:collapse;font-size:.92rem">
                <thead><tr style="text-align:left">
                    <th style="padding:.5rem;color:var(--text-muted);font-size:.78rem;text-transform:uppercase;letter-spacing:.5px">Product</th>
                    <th style="padding:.5rem;color:var(--text-muted);font-size:.78rem;text-transform:uppercase;letter-spacing:.5px">Category</th>
                    <th style="padding:.5rem;text-align:right;color:var(--text-muted);font-size:.78rem;text-transform:uppercase;letter-spacing:.5px">Your low</th>
                    <th style="padding:.5rem;text-align:right;color:var(--text-muted);font-size:.78rem;text-transform:uppercase;letter-spacing:.5px">Cat. median</th>
                    <th style="padding:.5rem;text-align:right;color:var(--text-muted);font-size:.78rem;text-transform:uppercase;letter-spacing:.5px">Position</th>
                </tr></thead>
                <tbody>${posRows || '<tr><td colspan="5" class="text-muted" style="padding:1rem">No live prices yet.</td></tr>'}</tbody>
            </table>
            </div>

            ${missingList}

            <div class="card" id="brand-claim-card" style="margin-top:2.5rem;border-color:rgba(34,197,94,0.25)">
                <div class="card-body">
                    <h2 class="font-display font-semibold text-xl" style="margin-bottom:.4rem">Claim ${esc(brandName)}</h2>
                    <p class="text-sm text-secondary" style="margin:0 0 1.25rem;max-width:60ch">No cost. Tell us who you are and we'll verify you, confirm your details, fix the photos, and get you the verified mark. A real human replies within 24 hours.</p>
                    <form id="brand-claim-form" style="display:grid;gap:.85rem;max-width:480px">
                        <input name="name" required placeholder="Your name" style="padding:.7rem .9rem;border-radius:8px;border:1px solid var(--border);background:var(--bg-elevated,rgba(255,255,255,0.03));color:var(--text-primary)">
                        <input name="email" type="email" required placeholder="Work email" style="padding:.7rem .9rem;border-radius:8px;border:1px solid var(--border);background:var(--bg-elevated,rgba(255,255,255,0.03));color:var(--text-primary)">
                        <input name="phone" placeholder="Phone (optional)" style="padding:.7rem .9rem;border-radius:8px;border:1px solid var(--border);background:var(--bg-elevated,rgba(255,255,255,0.03));color:var(--text-primary)">
                        <textarea name="message" rows="3" placeholder="Anything you'd like us to know (optional)" style="padding:.7rem .9rem;border-radius:8px;border:1px solid var(--border);background:var(--bg-elevated,rgba(255,255,255,0.03));color:var(--text-primary);font-family:inherit"></textarea>
                        <button type="submit" class="btn btn-primary" style="justify-self:start">Claim this brand</button>
                    </form>
                    <div id="brand-claim-success" style="display:none">
                        <p style="color:var(--green);font-weight:600;margin:0">Got it. We'll be in touch within 24 hours to verify you. Be well.</p>
                    </div>
                </div>
            </div>
        `;

        // Wire the claim form → /contact with brand context (kind='brand').
        const form = document.getElementById('brand-claim-form');
        if (form) {
            form.onsubmit = async (e) => {
                e.preventDefault();
                const data = Object.fromEntries(new FormData(form));
                data.kind = 'brand';
                data.brand = brandName;
                data.brand_slug = slug;
                data.role = 'brand';
                const btn = form.querySelector('button[type="submit"]');
                if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
                // Only claim success once the worker actually took it, or a
                // brand owner walks away thinking they reached us.
                let sent = false;
                try {
                    const res = await fetch(`${TCC_WORKER_URL}/contact`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data),
                    });
                    sent = res.ok;
                } catch (_) { sent = false; }
                if (!sent) {
                    if (btn) { btn.disabled = false; btn.textContent = 'Send it'; }
                    let err = document.getElementById('brand-claim-error');
                    if (!err) {
                        err = document.createElement('p');
                        err.id = 'brand-claim-error';
                        err.className = 'text-xs text-danger';
                        err.style.marginTop = '.6rem';
                        form.appendChild(err);
                    }
                    err.innerHTML = 'That didn\u2019t go through \u2014 email us at <a href="mailto:hello@twincitycannabis.com" style="color:var(--green-text,#4ade80)">hello@twincitycannabis.com</a>.';
                    err.hidden = false;
                    return;
                }
                trackEvent('generate_lead', { event_category: 'brand', event_label: 'brand_claim', brand: slug });
                form.style.display = 'none';
                document.getElementById('brand-claim-success').style.display = 'block';
            };
        }

        // Overlay verified/claimed state from the worker (degrades silently).
        (async () => {
            try {
                const res = await fetch(`${TCC_WORKER_URL}/brand-overrides`, { cache: 'no-store' });
                if (!res.ok) return;
                const m = await res.json();
                const rec = m && m[slug];
                if (!rec) return;
                if (rec.verified) {
                    const tag = document.getElementById('brand-verified-tag');
                    if (tag) tag.style.display = '';
                }
                if (rec.tier === 'featured') {
                    const ft = document.getElementById('brand-featured-tag');
                    if (ft) ft.style.display = '';
                    const fw = document.getElementById('brand-featured-warning');
                    if (fw) fw.style.display = '';
                    const theme = FEATURED_THEMES[slug];
                    if (theme) {
                        const hero = document.getElementById('brand-hero');
                        const logo = document.getElementById('brand-hero-logo');
                        const name = document.getElementById('brand-hero-name');
                        if (logo && theme.logo) { logo.src = theme.logo; logo.alt = theme.name; logo.style.display = ''; }
                        if (name) name.style.display = 'none';
                        if (hero) {
                            hero.classList.add('brand-hero--takeover');
                            hero.style.setProperty('--fb-accent', theme.accent);
                            hero.style.setProperty('--fb-accent2', theme.accent2);
                        }
                        if (theme.name) {
                            const title = document.getElementById('brand-buy-title');
                            if (title) title.textContent = `Where to buy ${theme.name}`;
                        }
                        if (theme.reach) {
                            const note = document.getElementById('brand-buy-note');
                            if (note) note.innerHTML = `${theme.reach}. Below are the shops we track live prices for right now — <a href="#compare" style="color:var(--fb-accent2,#e0a32e)">more carry ${esc(theme.name || brandName)}</a>.`;
                        }
                    }
                }
                if (rec.claimed) {
                    const status = document.getElementById('brand-claim-status');
                    if (status) status.textContent = rec.verified
                        ? `${brandName} keeps this page current. The prices below are live from the shops that carry it.`
                        : `A claim is in for ${brandName}. We're verifying it now.`;
                    const card = document.getElementById('brand-claim-card');
                    if (card) card.style.display = 'none';
                }
            } catch (_) {}
        })();
    }

    let dashboardShop;
    let dashboardRender;
    let dashboardChart;

    function destroyDashboardChart() {
        dashboardChart?.destroy();
        dashboardChart = null;
    }

    function renderDashboard(dispensaryId) {
        const d = dispensaryId ? TCC.getDispensary(dispensaryId) : TCC.dispensaries[0];
        if (!d) { navigate('dispensaries'); return; }
        const changedShop = dashboardShop?.id !== d.id;
        if (changedShop) dashboardShop = { id: d.id };
        const shop = dashboardShop;
        const render = dashboardRender = {};
        const claimed = !!d.claimed;

        const contactForm = document.getElementById('dash-contact-form');
        document.getElementById('dash-submit-special').onclick = () => {
            if (!claimed) return;
            document.getElementById('dash-special-section').scrollIntoView({block:'center'});
            document.getElementById('dash-special-form').elements.title.focus({preventScroll:true});
        };
        const claimError = document.getElementById('dash-contact-error');
        const claimSuccess = document.getElementById('dash-contact-success');
        const submitClaim = document.getElementById('dash-contact-submit');
        const specialForm = document.getElementById('dash-special-form');
        const specialError = document.getElementById('dash-special-error');
        const specialSuccess = document.getElementById('dash-special-success');
        const submitSpecial = specialForm.querySelector('button[type="submit"]');
        const ownerAccess = document.getElementById('dash-owner-access');
        const ownerDescription = document.getElementById('dash-owner-access-description');
        document.getElementById('dash-private-menu')?.remove();
        document.getElementById('dash-shop-report')?.remove();
        const linkButton = document.getElementById('dash-owner-link-btn');
        const linkMessage = document.getElementById('dash-owner-link-msg');
        const linkLabel = 'Email me my access link';
        if (changedShop) {
            contactForm.reset();
            contactForm.style.display = 'grid';
            claimError.hidden = true;
            claimSuccess.style.display = 'none';
            submitClaim.disabled = false;
            submitClaim.textContent = 'Send request';
            specialForm.reset();
            specialForm.style.display = 'grid';
            specialError.hidden = true;
            specialSuccess.style.display = 'none';
            submitSpecial.disabled = false;
            submitSpecial.textContent = 'Post special';
            linkButton.disabled = false;
            linkButton.textContent = linkLabel;
            linkMessage.textContent = '';
        }
        ownerAccess.hidden = !claimed;
        linkButton.hidden = false;
        document.getElementById('dash-menu-upload-link').href = `#menu-upload?slug=${encodeURIComponent(d.id)}`;
        ownerDescription.textContent = 'Request a private link at the owner email address on file. Open it in this browser to manage your specials.';
        document.getElementById('dash-special-section').hidden = !claimed;
        const focusContact = () => {
            document.getElementById('dash-claim-section').scrollIntoView({ block: 'start' });
            if (contactForm.style.display !== 'none') contactForm.elements.name.focus({ preventScroll: true });
        };
        document.querySelectorAll('#page-dashboard [data-dashboard-contact]').forEach(button => {
            button.onclick = focusContact;
        });

        let reportStats = null, reportVerified = false, reportLoading = true;
        function refreshOwnerReport() {
            if (dashboardRender !== render) return;
            window.renderOwnerInsights?.({shop:d, catalog:TCC, stats:reportStats, verified:reportVerified, loading:reportLoading});
        }
        refreshOwnerReport();
        const access = claimed || d.tier === 'premium' ? verifyOwner(d.id) : Promise.resolve(null);
        access.then(verification => {
            if (dashboardRender !== render || !claimed || !verification?.ok) return;
            reportVerified = true;
            refreshOwnerReport();
            ownerDescription.textContent = 'Owner access is active in this browser.';
            if (verification.shop === d.id && d.id === 'levitated-cannabis') {
                const reportLink = document.createElement('a');
                reportLink.id = 'dash-shop-report';
                reportLink.className = 'btn btn-primary btn-sm';
                reportLink.href = '/owner/levitated/';
                reportLink.textContent = 'Open Minneapolis price report';
                linkButton.before(reportLink);
            }
            if (verification.pilot === true && verification.shop === d.id) {
                const launch = document.createElement('a');
                launch.id = 'dash-private-menu';
                launch.className = 'btn btn-secondary btn-sm';
                launch.href = '/owner-menu/?shop=' + encodeURIComponent(d.id);
                launch.textContent = 'Connect your menu · Private pilot';
                ownerAccess.appendChild(launch);
            }
            linkButton.hidden = true;
        });
        linkButton.onclick = async () => {
            linkButton.disabled = true;
            linkButton.textContent = 'Requesting…';
            linkMessage.textContent = '';
            let response;
            let result;
            try {
                response = await fetch(`${TCC_WORKER_URL}/owner/link`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ shop: d.id }),
                });
                result = await response.json();
            } catch (_) {}
            const accepted = response?.ok && result?.ok && result.sent_to;
            if (accepted) trackServerEvent(d.id, 'owner_access_request', { dedupe: false });
            if (dashboardShop !== shop) return;
            linkButton.disabled = false;
            linkButton.textContent = linkLabel;
            linkMessage.textContent = accepted
                ? `Access link requested for ${result.sent_to}. Check that inbox and open the link in this browser.`
                : result?.message || 'We couldn’t request an access link. Try again or email hello@twincitycannabis.com.';
        };

        // Header
        document.getElementById('dash-name').textContent = d.name;
        document.getElementById('dash-address').textContent = d.address;

        // Context-aware back link: you almost always arrive here from this
        // shop's detail page, so go back THERE, not to the full directory.
        const backLink = document.getElementById('dashboard-back-link');
        if (backLink) {
            backLink.href = `#dispensary/${d.id}`;
            backLink.innerHTML = `&larr; Back to ${esc(d.name)}`;
        }

        // Preview / "Claim this listing" banner — this is the unclaimed view.
        // Once the shop is a verified owner, hide it (they've already claimed).
        const previewBanner = document.getElementById('dash-preview-banner');
        if (previewBanner) previewBanner.style.display = claimed ? 'none' : '';

        // Contact/claim form — keep it for claimed shops (it's how a verified
        // owner sends info-update requests) but drop the "verify you own this"
        // claim framing in favor of update-oriented copy.
        const claimTitle = document.getElementById('dash-claim-title');
        const claimSubtitle = document.getElementById('dash-claim-subtitle');
        if (claimTitle) claimTitle.textContent = claimed
            ? `Request an update for ${d.name}`
            : `Claim ${d.name}`;
        if (claimSubtitle) claimSubtitle.textContent = claimed
            ? 'This listing has a verified owner. Use this form to request a correction or ask a question.'
            : 'Send a claim request if you represent this dispensary, or ask us a question about the listing.';

        // Tier badge
        const tierBadge = document.getElementById('dash-tier-badge');
        if (d.tier !== 'free') {
            tierBadge.textContent = d.tier === 'premium' ? 'Market Intel' : TCC.getTierLabel(d.tier); // owner-facing: the tier they bought
            tierBadge.style.background = TCC.getTierColor(d.tier);
            tierBadge.style.color = d.tier === 'platinum' ? '#0a0a0a' : '#fff';
            tierBadge.style.borderColor = TCC.getTierColor(d.tier);
        } else {
            tierBadge.textContent = 'Free Tier';
            tierBadge.style.background = '';
            tierBadge.style.borderColor = '';
        }

        const metrics = { views: 'view', clicks: 'outbound', 'menu-opens': 'menu_open', nearby: 'nearby_menu' };
        for (const id of Object.keys(metrics)) document.getElementById('dash-' + id).textContent = '—';

        // Reviews
        // Reviews on TCC are the shop's Google reviews; there is no TCC review form.
        const gReviews = (d.google && d.google.reviews) || [];
        const reviews = gReviews.length ? gReviews : TCC.getReviewsForDispensary(d.id);
        const gCount = (d.google && d.google.review_count) || d.review_count || 0;
        document.getElementById('dash-review-count').textContent = gCount ? `${gCount.toLocaleString()} on Google${d.google && d.google.rating ? ` · ${d.google.rating}★` : ''}` : '';
        document.getElementById('dash-reviews').innerHTML = linkedReviews(d) || (reviews.length ? reviews.map(r => `
            <div class="review-item">
                <div class="review-header">
                    <span class="review-author">${esc(r.author)}</span>
                    <span class="review-date">${esc(r.date)}</span>
                </div>
                <div class="review-stars">${'&#9733;'.repeat(r.rating)}${'&#9734;'.repeat(5 - r.rating)}</div>
                <div class="review-text">${esc(r.text)}</div>
            </div>
        `).join('') : '<p class="text-secondary text-sm">No Google reviews on file for this listing yet. They appear here after the next Google refresh.</p>');

        // Competitor Intel (real data, blurred for demo)
        const compContainer = document.getElementById('dash-competitors');
        if (compContainer) {
            compContainer.onclick = null;
            // Nearby competitors that carry overlapping products, ranked by real
            // distance (lat/lng). Exact same-city matching broke for the ~56
            // cities that have only one dispensary, so use proximity across the
            // whole set instead.
            const myProducts = TCC.getProductsForDispensary(d.id);
            const nearby = TCC.dispensaries
                .map(nd => {
                    if (nd.id === d.id) return null;
                    const shared = myProducts.filter(p =>
                        p.prices && p.prices[d.id] !== undefined && p.prices[nd.id] !== undefined);
                    if (shared.length === 0) return null;
                    const dist = (d.lat != null && nd.lat != null)
                        ? _haversine(d.lat, d.lng, nd.lat, nd.lng) : Infinity;
                    return { nd, shared, dist };
                })
                .filter(Boolean)
                .sort((a, b) => a.dist - b.dist)
                .slice(0, 5);

            if (nearby.length > 0) {
                // Average prices on shared products vs each nearby competitor.
                const compRows = nearby.map(({ nd, shared }) => {
                    const myAvg = shared.reduce((s, p) => s + p.prices[d.id], 0) / shared.length;
                    const theirAvg = shared.reduce((s, p) => s + p.prices[nd.id], 0) / shared.length;
                    return { name: nd.name, shared: shared.length, theirAvg, diff: theirAvg - myAvg };
                });

                if (d.tier === 'premium') {
                    // Require a verified session for paid reports in the public dashboard.
                    compContainer.innerHTML = '<p class="text-sm text-muted">Checking access…</p>';
                    access.then(v => {
                        if (dashboardRender !== render) return;
                        if (v && v.ok && v.tier === 'premium') {
                            compContainer.innerHTML = buildCompetitorReport(d);
                            compContainer.onclick = (e) => {
                                const b = e.target.closest('[data-intel-radius]'); if (!b) return;
                                const r = b.dataset.intelRadius === 'auto' ? null : parseFloat(b.dataset.intelRadius);
                                try { if (r) localStorage.setItem('tcc-intel-radius:' + d.id, String(r)); else localStorage.removeItem('tcc-intel-radius:' + d.id); } catch (_) {}
                                compContainer.innerHTML = buildCompetitorReport(d, r);
                            };
                            return;
                        }
                        compContainer.innerHTML = '<p class="text-sm text-secondary">Open the private owner link to see this shop’s Market Intel report.</p>';
                    });
                } else compContainer.innerHTML = `
                    <div style="filter:blur(4px);pointer-events:none;user-select:none">
                        ${compRows.map(c => `
                            <div style="display:flex;justify-content:space-between;align-items:center;padding:0.5rem 0;border-bottom:1px solid var(--border)">
                                <div>
                                    <div class="text-sm font-semibold">${esc(c.name)}</div>
                                    <div class="text-xs text-muted">${c.shared} shared products</div>
                                </div>
                                <div style="text-align:right">
                                    <div class="text-sm" style="color:${c.diff > 0 ? 'var(--green)' : c.diff < 0 ? 'var(--red)' : 'var(--text-secondary)'}">
                                        ${c.diff > 0 ? 'You\'re $' + c.diff.toFixed(0) + ' cheaper' : c.diff < 0 ? 'They\'re $' + Math.abs(c.diff).toFixed(0) + ' cheaper' : 'Same pricing'}
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <div style="text-align:center;margin-top:1rem">
                        <p class="text-sm text-secondary">See full competitor breakdown: product-by-product pricing, market position, and weekly trends.</p>
                        <button type="button" class="btn btn-sm btn-primary" data-dashboard-contact style="margin-top:0.5rem">Ask about Market Intel</button>
                    </div>
                `;
            } else {
                compContainer.innerHTML = myProducts.length
                    ? '<p class="text-sm text-muted">Your menu is listed. We haven’t matched any of its products to other shops yet.</p>'
                    : '<p class="text-sm text-muted">Share a menu for review so we can look for matching products at other shops.</p>';
            }
            const intelContact = compContainer.querySelector('[data-dashboard-contact]');
            if (intelContact) intelContact.onclick = focusContact;
        }

        // Owner's own specials (needs the owner access link): list + remove.
        const listBox = document.getElementById('dash-my-specials');
        const listEl = document.getElementById('dash-my-specials-list');
        listBox.style.display = 'none';
        listEl.replaceChildren();
        shop.refreshSpecials = null;
        (async () => {
            if (!claimed) return;
            const tok = ownerToken();
            if (!tok) return;
            const verification = await access;
            if (dashboardRender !== render || !verification?.ok) return;
            const load = async () => {
                let rows = [];
                try {
                    const r = await fetch(`${TCC_WORKER_URL}/deals/mine?shop=${encodeURIComponent(d.id)}`, { headers: { Authorization: 'Bearer ' + tok }, cache: 'no-store' });
                    if (!r.ok) return false;
                    rows = await r.json();
                } catch (_) { return false; }
                if (dashboardRender !== render) return false;
                const labels = { bogo: 'BOGO', 'percent-off': 'Percent off', 'dollar-off': 'Dollars off', flash: 'Flash sale', 'happy-hour': 'Happy hour', loyalty: 'Loyalty', veteran: 'Veterans', 'new-customer': 'New customer' };
                const status = { unconfirmed: ['Waiting for your email click', 'var(--amber, #eab308)'], pending: ['Waiting for review', 'var(--text-muted)'], approved: ['Live', 'var(--green)'] };
                listEl.innerHTML = rows.length ? rows.map(x => `
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:.55rem 0;border-bottom:1px solid var(--border)">
                        <div style="min-width:0">
                            <div class="text-sm font-semibold" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><span class="tag tag-sm" style="margin-right:.4rem">${labels[x.type] || esc(x.type)}</span>${esc(x.title)}</div>
                            <div class="text-xs" style="color:${(status[x.status] || status.pending)[1]}">${(status[x.status] || status.pending)[0]} &middot; through ${esc(x.ends)}</div>
                        </div>
                        <button type="button" class="btn btn-sm btn-secondary" data-remove="${esc(x.id)}" style="flex-shrink:0">Remove</button>
                    </div>`).join('') : '<p class="text-sm text-muted" style="margin:0">No specials posted yet.</p>';
                listEl.querySelectorAll('[data-remove]').forEach(b => b.onclick = async () => {
                    if (!confirm('Remove this special? It comes off the site immediately.')) return;
                    b.disabled = true;
                    try {
                        await fetch(`${TCC_WORKER_URL}/deals/remove`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ shop: d.id, id: b.dataset.remove }) });
                    } catch (_) {}
                    load();
                });
                listBox.style.display = '';
                return true;
            };
            shop.refreshSpecials = load;
            await load();
        })();

        // Post-a-special form -> worker /deal (pending until approved)
        specialForm.onsubmit = claimed ? async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(specialForm));
            data.shop = d.id;
            specialError.hidden = true;
            submitSpecial.disabled = true;
            submitSpecial.textContent = 'Posting…';
            let ok = false, payload = {};
            try {
                const res = await fetch(`${TCC_WORKER_URL}/deal`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data),
                });
                ok = res.ok;
                try { payload = await res.json(); } catch (_) {}
            } catch (_) { ok = false; }
            if (dashboardShop !== shop) return;
            if (ok && payload.ok && payload.confirm_sent_to) {
                specialForm.style.display = 'none';
                document.getElementById('dash-special-success-msg').textContent =
                    `Confirmation requested for ${payload.confirm_sent_to}. Open the link in that inbox to send the special for review.`;
                specialSuccess.style.display = 'block';
                shop.refreshSpecials?.();
                const another = document.getElementById('dash-special-another');
                if (another) another.onclick = () => {
                    // Keep type + end date (owners usually post a batch of the
                    // same shape); clear the text so nothing gets double-posted.
                    specialForm.querySelector('[name="title"]').value = '';
                    specialForm.querySelector('[name="details"]').value = '';
                    submitSpecial.disabled = false;
                    submitSpecial.textContent = 'Post special';
                    specialSuccess.style.display = 'none';
                    specialForm.style.display = 'grid';
                    specialForm.querySelector('[name="title"]').focus();
                };
            } else {
                submitSpecial.disabled = false;
                submitSpecial.textContent = 'Post special';
                specialError.textContent = payload.message || 'We couldn’t request confirmation. Try again or email hello@twincitycannabis.com.';
                specialError.hidden = false;
            }
        } : (e) => e.preventDefault();

        // Contact form handler
        contactForm.onsubmit = async (e) => {
            e.preventDefault();
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData);
            data.dispensary = d.name;
            data.dispensary_id = d.id;
            if (data.menu_url) data.message = ['Public menu URL',data.menu_url,data.message].filter(Boolean).join('\n');
            delete data.menu_url;
            data.menu_consent = contactForm.elements.menu_consent.checked;

            claimError.hidden = true;
            submitClaim.disabled = true;
            submitClaim.textContent = 'Sending…';

            let response;
            let result;
            try {
                response = await fetch(`${TCC_WORKER_URL}/contact`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data),
                });
                result = await response.json();
            } catch (_) {}
            const accepted = response?.ok && result?.ok;
            if (accepted && !claimed) {
                trackServerEvent(d.id, 'claim_submit', { dedupe: false });
                trackEvent('generate_lead', { event_category: 'dispensary', event_label: 'claim_form', dispensary_id: d.id });
            }
            if (dashboardShop !== shop) return;
            if (!accepted) {
                submitClaim.disabled = false;
                submitClaim.textContent = 'Send request';
                claimError.textContent = result?.message || 'We couldn’t send your request. Try again or email hello@twincitycannabis.com.';
                claimError.hidden = false;
                return;
            }
            contactForm.style.display = 'none';
            claimSuccess.style.display = 'block';
        };

        // Real analytics fetch: totals populate the Views / Clicks cards and
        // the 30-day series renders into the chart. Fails softly to zero
        // rather than inventing numbers.
        const chartEmpty = document.getElementById('dash-traffic-empty');
        const chartPlot = document.getElementById('dash-traffic-plot');
        chartEmpty.hidden = true;
        chartPlot.hidden = true;
        destroyDashboardChart();
        (async () => {
            let stats = null;
            try {
                const res = await fetch(`${TCC_WORKER_URL}/stats/${encodeURIComponent(d.id)}`, { cache: 'no-store' });
                if (res.ok) stats = await res.json();
            } catch (_) {}

            if (dashboardRender !== render) return;
            reportStats = stats;
            reportLoading = false;
            refreshOwnerReport();
            for (const [id, key] of Object.entries(metrics)) {
                const n = stats?.last_7_days?.[key];
                document.getElementById('dash-' + id).textContent = Number.isFinite(n) ? n.toLocaleString() : '—';
            }

            const canvas = document.getElementById('dash-traffic-chart');
            if (!canvas) return;

            // A near-empty 30-day chart (one or two lonely bars) reads as broken,
            // not new. Hide the chart until there's enough traffic to show a real
            // trend; surface a short, honest note in its place.
            const series = Array.isArray(stats?.series_30d) ? stats.series_30d : [];
            const seriesTotal = series.reduce((sum, row) => sum + (row.view || 0), 0);
            if (seriesTotal < 8) {
                chartEmpty.textContent = 'Your view trend will chart here as shoppers visit your listing.';
                chartEmpty.hidden = false;
                return;
            }

            const Chart = await loadOptionalAsset('https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js')
                .then(() => window.Chart, () => null);
            if (dashboardRender !== render) return;
            if (!Chart) {
                chartEmpty.textContent = 'The chart couldn’t load. Your traffic totals are shown above.';
                chartEmpty.hidden = false;
                return;
            }
            chartPlot.hidden = false;

            const labels = series.map(row => {
                const dt = new Date(row.date + 'T00:00:00Z');
                return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
            });
            const viewData = series.map(row => row.view || 0);

            dashboardChart = new Chart(canvas, {
                type: 'bar',
                data: {
                    labels,
                    datasets: [{
                        label: 'Profile Views',
                        data: viewData,
                        backgroundColor: 'rgba(34, 197, 94, 0.3)',
                        borderColor: '#22c55e',
                        borderWidth: 1,
                        borderRadius: 3,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#555', font: { size: 10 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } },
                        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#555', font: { size: 10 }, precision: 0 }, beginAtZero: true }
                    }
                }
            });
        })();
    }

    function renderCompare(productId) {
        const container = document.getElementById('compare-content');
        const browseHeader = document.getElementById('browse-mode-header');
        const compareHeader = document.getElementById('compare-mode-header');

        if (productId) {
            const product = TCC.getProduct(productId);
            if (!product) { renderCompareDefault(); return; }
            // Switch to compare mode header — contextual to the specific product
            if (browseHeader) browseHeader.style.display = 'none';
            if (compareHeader) {
                compareHeader.style.display = 'block';
                const titleEl = document.getElementById('compare-mode-title');
                const subEl = document.getElementById('compare-mode-sub');
                if (titleEl) titleEl.textContent = window.TCCMarket.displayName(product);
                if (subEl) {
                    const numDisps = Object.keys(product.prices || {}).length;
                    const sub = `${esc(product.brand || 'Unknown brand')}${product.weight ? ' &middot; ' + esc(product.weight) : ''} &middot; Listed at ${numDisps} dispensar${numDisps === 1 ? 'y' : 'ies'}`;
                    subEl.innerHTML = sub;
                }
            }
            renderCompareProduct(product);
        } else {
            // Switch back to browse mode header
            if (browseHeader) browseHeader.style.display = 'block';
            if (compareHeader) compareHeader.style.display = 'none';
            renderCompareDefault();
        }
    }

    // Browse page state
    const Browse = {
        category: 'all',
        sort: 'popular',
        query: '',
        page: 1,
        perPage: 24,
        menuType: 'rec',  // 'rec', 'med', or 'all'
        dosage: 'all',    // edible/bev mg filter: 'all','1-5','6-10','11-25','26-50','51-100','100+'
        strainType: 'all', // 'all','indica','sativa','hybrid'
        watchlistOnly: false,  // Phase 5: filter to saved-only products
    };

    // Build-injected first-seen dates (scripts/build_first_seen.py): products
    // first seen on a tracked menu in the last 30 days, keyed by lowercase name.
    const hasNewArrivals = () => Object.keys(window.TCC_NEW || {}).length > 0;
    const firstSeenOn = (p) => (window.TCC_NEW || {})[(p.name || '').trim().toLowerCase()] || '';
    function newArrivalTag(p) {
        const seen = firstSeenOn(p);
        if (!seen) return '';
        const when = new Date(seen + 'T12:00:00');
        if (Date.now() - when.getTime() > 14 * 864e5) return '';
        const label = when.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        return `<span class="tag tag-sm" style="background:rgba(34,197,94,0.12);color:var(--green)" title="First seen on a tracked menu ${label}">New · ${label}</span>`;
    }

    // Categories shown in the browse UI (excludes accessories/apparel/seeds/etc.)
    const BROWSE_CATEGORIES = ['flower', 'edible', 'cartridge', 'pre-roll', 'beverage', 'tincture', 'topical', 'concentrate'];

    function getBrowseFiltered() {
        let list = TCC.products.filter(p => BROWSE_CATEGORIES.includes(p.category));

        // Phase 5: watchlist-only mode for #compare/watchlist
        if (Browse.watchlistOnly) {
            const saved = new Set(Watchlist.all());
            list = list.filter(p => saved.has(p.id));
            return list;
        }

        // Menu type filter: rec (default), med, or all
        const menuFilter = Browse.menuType || 'rec';
        if (menuFilter === 'rec') {
            list = list.filter(p => !p.menu_type || p.menu_type === 'rec');
        } else if (menuFilter === 'med') {
            list = list.filter(p => p.menu_type === 'med');
        }
        // 'all' shows everything

        if (Browse.category !== 'all') {
            list = list.filter(p => p.category === Browse.category);
        }

        if (Browse.strainType && Browse.strainType !== 'all') {
            list = list.filter(p => p.strainType === Browse.strainType);
        }

        if (Browse.query.trim()) {
            const q = Browse.query.trim().toLowerCase();
            list = list.filter(p => {
                const hay = `${p.name} ${p.brand || ''} ${p.strain || ''}`.toLowerCase();
                return hay.includes(q);
            });
        }

        // Dosage filter (edibles/beverages)
        if (Browse.dosage && Browse.dosage !== 'all') {
            const ranges = { '1-5': [0, 5], '6-10': [6, 10], '11-25': [11, 25], '26-50': [26, 50], '51-100': [51, 100], '100+': [101, 99999] };
            const [lo, hi] = ranges[Browse.dosage] || [0, 99999];
            list = list.filter(p => p.mg && p.mg >= lo && p.mg <= hi);
        }

        // Parse THC% from string like "22.0%"; ignore mg-form THC (edibles/tinctures).
        const thcPct = (p) => {
            if (!p.thc) return null;
            const s = String(p.thc).trim();
            if (!s.endsWith('%')) return null;
            const n = parseFloat(s);
            return isFinite(n) ? n : null;
        };

        // Sort
        switch (Browse.sort) {
            case 'price-asc':
                list.sort((a, b) => (TCC.getLowestPrice(a)?.price || 9e9) - (TCC.getLowestPrice(b)?.price || 9e9));
                break;
            case 'price-desc':
                list.sort((a, b) => (TCC.getLowestPrice(b)?.price || 0) - (TCC.getLowestPrice(a)?.price || 0));
                break;
            case 'price-per-mg':
                list.sort((a, b) => (a.pricePerMg || 9e9) - (b.pricePerMg || 9e9));
                break;
            case 'price-per-gram':
                list.sort((a, b) => (a.pricePerGram || 9e9) - (b.pricePerGram || 9e9));
                break;
            case 'thc-desc':
                list.sort((a, b) => {
                    const ta = thcPct(a), tb = thcPct(b);
                    if (ta == null && tb == null) return 0;
                    if (ta == null) return 1;
                    if (tb == null) return -1;
                    return tb - ta;
                });
                break;
            case 'thc-asc':
                list.sort((a, b) => {
                    const ta = thcPct(a), tb = thcPct(b);
                    if (ta == null && tb == null) return 0;
                    if (ta == null) return 1;
                    if (tb == null) return -1;
                    return ta - tb;
                });
                break;
            case 'mg-desc':
                list.sort((a, b) => (b.mg || 0) - (a.mg || 0));
                break;
            case 'name':
                list.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'newest': {
                // Build-injected map of products first seen in the last 30
                // days, market-new only (see build_seo.js). Anything without a
                // date is older than the window and sorts after.
                const when = firstSeenOn;
                list.sort((a, b) => {
                    const da = when(a), db = when(b);
                    if (da && db && da !== db) return db.localeCompare(da);
                    if (da && !db) return -1;
                    if (!da && db) return 1;
                    // Same day, or both older: most widely carried first.
                    return Object.keys(b.prices || {}).length - Object.keys(a.prices || {}).length;
                });
                break;
            }
            case 'popular':
            default:
                // Popular = most dispensaries carrying it
                list.sort((a, b) => Object.keys(b.prices || {}).length - Object.keys(a.prices || {}).length);
        }

        return list;
    }

    function renderWatchlistAttention() {
        const legacy = Watchlist.legacyCount();
        const unavailable = Watchlist.unavailable();
        return `
            ${legacy ? `<p role="status">We kept ${legacy} older watchlist record${legacy === 1 ? '' : 's'} aside. Catalog IDs can change between updates. Return to Browse to save the products you recognize and set their price targets again.</p>` : ''}
            ${unavailable.length ? `
                <details>
                    <summary>${unavailable.length} watchlist record${unavailable.length === 1 ? '' : 's'} waiting for a catalog match</summary>
                    <p>Your saved products and price targets will be available again when the catalog has one exact match for each product.</p>
                    <ul>${unavailable.map(([name, brand, category, weight, size, thc, cbd]) =>
                        `<li>${[name, brand, category, weight, size, thc && `THC ${thc}`, cbd && `CBD ${cbd}`].filter(Boolean).map(esc).join(' · ')}</li>`
                    ).join('')}</ul>
                </details>` : ''}
        `;
    }

    function renderCompareDefault() {
        const container = document.getElementById('compare-content');
        const filtered = getBrowseFiltered();
        const total = filtered.length;
        const visible = filtered.slice(0, Browse.page * Browse.perPage);
        const hasMore = visible.length < total;

        // Phase 17: dedicated watchlist-mode header so the page reads as
        // "your saved products" instead of generic Browse.
        let modeHeader = '';
        if (Browse.watchlistOnly) {
            const notifyState = notifyOptInState();
            const notifyBtn = notifyState === 'available'
                ? `<button type="button" class="btn btn-ghost text-sm" id="browse-watchlist-notify">Enable browser alerts</button>`
                : '';
            const notifyDescription = {
                enabled: 'This browser can notify you about price drops or targets when you return.',
                available: 'Enable notifications to see price drops and targets when you return.',
                blocked: 'Browser settings currently block notifications. Price updates still appear on the homepage.',
                unsupported: 'This browser cannot show notifications here. Price updates still appear on the homepage.',
            }[notifyState];
            const hasShareableSaves = Watchlist.shareIdentities().length > 0;
            modeHeader = `
                <div class="browse-watchlist-header">
                    <div class="section-label">Your watchlist</div>
                    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:1rem;flex-wrap:wrap;margin-top:.4rem">
                        <h2 class="section-title" style="margin:0">${total > 0 ? `${total} saved product${total === 1 ? '' : 's'}` : window.TCCSaved.needsAttention() ? 'No matching saved products' : 'No saved products yet'}</h2>
                        <div style="display:flex;gap:.6rem;flex-wrap:wrap">
                            ${notifyBtn}
                            ${hasShareableSaves ? '<button type="button" class="btn btn-ghost text-sm" id="browse-watchlist-share">Share watchlist</button>' : ''}
                            <a href="#compare" class="btn btn-ghost text-sm">Back to Browse &rarr;</a>
                        </div>
                    </div>
                    ${renderWatchlistAttention()}
                    <div class="sync-options" id="sync-options">
                        <div class="sync-option">
                            <div class="sync-option-icon">${'\u{1F517}'}</div>
                            <div class="sync-option-body">
                                <div class="sync-option-title">Saved in this browser</div>
                                <div class="sync-option-sub">Account sync is paused. Use Share watchlist to copy your saved products to another browser. Set price targets again there.</div>
                            </div>
                        </div>
                        <div class="sync-option">
                            <div class="sync-option-icon">${'\u{1F514}'}</div>
                            <div class="sync-option-body">
                                <div class="sync-option-title">Browser alerts</div>
                                <div class="sync-option-sub">${notifyDescription} Background alerts are paused.</div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        // Render quick category pills (above grid)
        renderBrowsePills();

        // FLIP: product cards glide when category/strain/sort filters change
        const _flipSnap = window.__tccFlip && window.__tccFlip.snap(document.getElementById('browse-grid'));
        container.innerHTML = `
            ${modeHeader}
            ${!Browse.watchlistOnly || hasMore ? `<div class="browse-result-meta">
                <span><strong>${total.toLocaleString()}</strong> ${total === 1 ? 'product' : 'products'}${Browse.query ? ` matching "${esc(Browse.query)}"` : ''}${!Browse.watchlistOnly && Browse.category !== 'all' ? ` in ${esc((TCC.categories.find(c => c.id === Browse.category) || {}).name || Browse.category)}` : ''}</span>
                ${!Browse.watchlistOnly && (Browse.query || Browse.category !== 'all') ? `<button type="button" class="btn btn-ghost btn-sm" id="browse-clear-filters" style="padding:0.15rem 0.6rem">&#10005; Clear filters</button>` : ''}
                ${total > 0 ? `<span class="text-muted">Showing ${visible.length} of ${total}</span>` : ''}
            </div>` : ''}
            ${total === 0 ? (Browse.watchlistOnly ? '' : `
                <div class="empty-state" style="padding:3rem 1rem;text-align:center">
                    <div class="empty-state-title">No products found</div>
                    <div class="empty-state-desc">Try a different category or search term.</div>
                </div>
            `) : `
                <div class="home-grid-2" id="browse-grid">
                    ${visible.map(p => productCard(p)).join('')}
                </div>
                ${hasMore ? `
                    <div style="text-align:center;margin-top:2rem">
                        <button class="btn btn-secondary btn-lg" id="browse-load-more">
                            Load ${Math.min(Browse.perPage, total - visible.length)} more
                        </button>
                    </div>
                ` : ''}
            `}
        `;
        if (_flipSnap) window.__tccFlip.play(document.getElementById('browse-grid'), _flipSnap);

        // Clear-filters chip: one tap back to the unfiltered browse, with the
        // hash, search input, and category select all reset in sync.
        const clearBtn = document.getElementById('browse-clear-filters');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                Browse.query = '';
                Browse.category = 'all';
                Browse.page = 1;
                const input = document.getElementById('browse-search-input');
                if (input) input.value = '';
                const catSel = document.getElementById('browse-category');
                if (catSel) catSel.value = 'all';
                history.replaceState(null, '', '#compare');
                renderCompareDefault();
            });
        }

        // Wire up Load More
        const loadMoreBtn = document.getElementById('browse-load-more');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                Browse.page++;
                renderCompareDefault();
                // Smooth-scroll the newly loaded section into view
                setTimeout(() => {
                    const grid = document.getElementById('browse-grid');
                    if (grid && grid.children.length) {
                        grid.children[(Browse.page - 1) * Browse.perPage]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                }, 50);
            });
        }

        // Phase 18: enable drop alerts button → request Notification permission
        const notifyBtn = document.getElementById('browse-watchlist-notify');
        if (notifyBtn) {
            notifyBtn.addEventListener('click', () => {
                requestNotifyOptIn().then(() => {
                    if (notifyBtn.isConnected) renderCompareDefault();
                });
            });
        }

        // Phase 19: share watchlist button → copy import URL to clipboard
        const shareBtn = document.getElementById('browse-watchlist-share');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                const url = buildWatchlistShareURL();
                if (!url) {
                    showToast('This watchlist is too large to share in one link', 'info');
                    return;
                }
                if (navigator.clipboard) {
                    navigator.clipboard.writeText(url).then(
                        () => showToast('Share link copied', 'success'),
                        () => fallbackCopy(url)
                    );
                } else {
                    fallbackCopy(url);
                }
            });
        }
    }

    // ─── Phase 20: service worker registration ──────────────────────────
    // Caches the homepage shell for offline use and gives us a single point
    // to handle notification-click routing even when the tab is closed.
    // Only registers in production-like contexts (HTTPS or localhost) so
    // local development against file:// doesn't 404 on a missing SW.
    function registerServiceWorker() {
        if (!('serviceWorker' in navigator)) return;
        const proto = location.protocol;
        if (proto !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
        // Defer registration past first paint so it doesn't compete for resources
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then(() => {/* registered */})
                .catch(() => {/* fail silently — site still works without SW */});
        });
    }

    // ─── Phase 18: browser notifications on return visits ──────────────
    // When a returning visitor has watchlist items that have dropped, fire a
    // system notification. No server, no push — just the browser's native
    // Notifications API gated on the user opting in once.
    const NOTIFY_OPT_IN_KEY = 'tcc.notifyOptIn.v1';
    const NOTIFY_LAST_FIRED_KEY = 'tcc.notifyLastFired.v1';

    function notifyAvailable() {
        return typeof window !== 'undefined' && 'Notification' in window;
    }
    function notifyOptInState() {
        if (!notifyAvailable()) return 'unsupported';
        if (Notification.permission === 'denied') return 'blocked';
        try {
            if (Notification.permission === 'granted' && savedStorage?.getItem(NOTIFY_OPT_IN_KEY) === '1') return 'enabled';
        } catch (_) {}
        return 'available';
    }
    function requestNotifyOptIn() {
        if (!notifyAvailable()) return Promise.resolve('unsupported');
        return Notification.requestPermission().then(state => {
            if (state === 'granted') {
                savedStorage.setItem(NOTIFY_OPT_IN_KEY, '1');
                showToast('Browser alerts enabled for return visits', 'success');
            } else if (state === 'denied') {
                showToast('Alerts blocked in browser settings', 'info');
            }
            return state;
        }).catch(() => showToast('This browser could not enable watchlist alerts', 'info'));
    }

    function maybeFireDropNotification() {
        if (notifyOptInState() !== 'enabled') return;
        // Throttle to one notification per 6 hours so we don't spam returning visitors
        try {
            const last = parseInt(localStorage.getItem(NOTIFY_LAST_FIRED_KEY) || '0', 10);
            if (Date.now() - last < 6 * 60 * 60 * 1000) return;
        } catch (e) {}

        // Compute drops since last-seen + threshold hits (Phase 22)
        const savedIds = Watchlist.all();
        let dropCount = 0;
        savedIds.forEach(id => {
            const seen = Watchlist.getSeen(id);
            if (!seen || typeof seen.price !== 'number') return;
            const curLow = lowestSavedPrice(id);
            if (typeof curLow !== 'number') return;
            if (curLow < seen.price - 0.5) {
                dropCount++;
            }
        });
        const thresholdHits = getThresholdHits();
        if (dropCount === 0 && thresholdHits.length === 0) return;

        const parts = [];
        if (dropCount > 0) parts.push(`${dropCount} lower listed prices`);
        if (thresholdHits.length > 0) parts.push(`${thresholdHits.length} at your target`);

        try {
            const n = new Notification('Twin City Cannabis — prices moved', {
                body: `${parts.join(' · ')}. Check the latest menu listings.`,
                icon: '/img/twin-city-cannabis-logo-192.png',
                tag: 'tcc-watchlist-drop',
            });
            n.onclick = () => {
                window.focus();
                location.hash = 'watchlist';
            };
            localStorage.setItem(NOTIFY_LAST_FIRED_KEY, String(Date.now()));
        } catch (e) {}
    }

    // Stable identities travel in the URL hash, outside the server request.
    function buildWatchlistShareURL() {
        const token = SavedIdentity.encodeShare(Watchlist.shareIdentities());
        return token ? location.origin + location.pathname + '#watchlist?import=' + token : null;
    }

    function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            if (!document.execCommand('copy')) throw new Error('Copy failed');
            showToast('Share link copied', 'success');
        } catch (_) {
            window.prompt('Copy your watchlist link', text);
        }
        document.body.removeChild(ta);
    }

    function maybeImportWatchlist() {
        const query = location.hash.split('?')[1];
        if (!query) return;
        const params = new URLSearchParams(query);
        if (!params.has('import')) return;
        // URLSearchParams decodes old base64 links, including unescaped '+'.
        const share = SavedIdentity.decodeShare(params.get('import').replace(/ /g, '+'));
        const added = share ? Watchlist.importShare(share, lowestSavedPrice) : null;
        if (!share) {
            showToast('This watchlist link could not be read', 'info');
        } else if (added == null) {
            showToast('This browser could not import your watchlist', 'info');
            return;
        } else if (share.legacy) {
            showToast('Older watchlist records need your review', 'info');
        } else if (added > 0) {
            showToast(`Imported ${added} watchlist record${added === 1 ? '' : 's'}`, 'success');
        } else {
            showToast('Already in your watchlist', 'info');
        }
        history.replaceState(null, '', location.pathname + '#watchlist');
    }

    function renderBrowsePills() {
        const pillsContainer = document.getElementById('browse-pills');
        if (!pillsContainer) return;
        const cats = [{ id: 'all', name: 'All' }, ...BROWSE_CATEGORIES.map(id => ({
            id,
            name: TCC.categories?.find(c => c.id === id)?.name || id
        }))];
        const strainTypes = [
            { id: 'all', name: 'All types' },
            { id: 'indica', name: 'Indica' },
            { id: 'sativa', name: 'Sativa' },
            { id: 'hybrid', name: 'Hybrid' },
        ];
        pillsContainer.innerHTML = cats.map(c =>
            `<button class="browse-pill ${Browse.category === c.id ? 'active' : ''}" data-cat="${c.id}">${esc(c.name)}</button>`
        ).join('')
            + '<span style="width:1px;background:var(--border);margin:0 0.35rem;align-self:stretch"></span>'
            + strainTypes.map(s => {
                const on = Browse.strainType === s.id;
                const col = STRAIN_COLORS[s.id];
                const style = on && col ? ` style="background:${col}26;color:${col};border-color:${col}"` : '';
                return `<button class="browse-pill ${on ? 'active' : ''}" data-strain="${s.id}"${style}>${s.name}</button>`;
            }).join('')
            + (hasNewArrivals()
                ? '<span style="width:1px;background:var(--border);margin:0 0.35rem;align-self:stretch"></span>'
                  + `<button class="browse-pill ${Browse.sort === 'newest' ? 'active' : ''}" data-new aria-pressed="${Browse.sort === 'newest'}" title="Sort by the date we first saw each product on a tracked menu">New arrivals</button>`
                : '');
        pillsContainer.querySelector('.browse-pill[data-new]')?.addEventListener('click', () => {
            Browse.sort = Browse.sort === 'newest' ? 'popular' : 'newest';
            Browse.page = 1;
            const sel = document.getElementById('browse-sort');
            if (sel) sel.value = Browse.sort;
            renderCompareDefault();
        });
        pillsContainer.querySelectorAll('.browse-pill[data-cat]').forEach(btn => {
            btn.addEventListener('click', () => {
                Browse.category = btn.dataset.cat;
                Browse.page = 1;
                const sel = document.getElementById('browse-category');
                if (sel) sel.value = Browse.category;
                const ds = document.getElementById('browse-dosage');
                if (ds) {
                    const show = Browse.category === 'edible' || Browse.category === 'beverage';
                    ds.style.display = show ? '' : 'none';
                    if (!show) { Browse.dosage = 'all'; ds.value = 'all'; }
                }
                syncBrowseHash();
                renderCompareDefault();
            });
        });
        pillsContainer.querySelectorAll('.browse-pill[data-strain]').forEach(btn => {
            btn.addEventListener('click', () => {
                Browse.strainType = btn.dataset.strain;
                Browse.page = 1;
                renderCompareDefault();
            });
        });
    }

    // Keep the hash in sync with browse state (replaceState = no re-route,
    // no scroll jump) so any filtered view survives reload and can be shared.
    function syncBrowseHash() {
        if (Browse.watchlistOnly) return;
        const h = Browse.query.trim()
            ? `#compare/search/${encodeURIComponent(Browse.query.trim())}`
            : (Browse.category !== 'all' ? `#compare/cat/${Browse.category}` : '#compare');
        if (window.location.hash.startsWith('#compare') || window.location.hash === '') {
            history.replaceState(null, '', h);
        }
    }

    function bindBrowseControls() {
        if (!hasNewArrivals()) {
            document.querySelector('#browse-sort option[value="newest"]')?.remove();
        }
        const searchInput = document.getElementById('browse-search-input');
        const catSelect = document.getElementById('browse-category');
        const sortSelect = document.getElementById('browse-sort');
        if (!searchInput) return;

        let searchTimer;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimer);
            const searchRoute = location.hash;
            searchTimer = setTimeout(() => {
                // A product tap can beat the debounce. Never replace its URL or table.
                if (location.hash !== searchRoute) return;
                Browse.query = e.target.value;
                Browse.page = 1;
                syncBrowseHash();
                renderCompareDefault();
            }, 200);
        });

        const dosageSelect = document.getElementById('browse-dosage');

        function updateDosageVisibility() {
            if (dosageSelect) {
                const show = Browse.category === 'edible' || Browse.category === 'beverage';
                dosageSelect.style.display = show ? '' : 'none';
                if (!show) { Browse.dosage = 'all'; dosageSelect.value = 'all'; }
            }
        }

        catSelect.addEventListener('change', (e) => {
            Browse.category = e.target.value;
            Browse.page = 1;
            updateDosageVisibility();
            syncBrowseHash();
            renderCompareDefault();
        });

        sortSelect.addEventListener('change', (e) => {
            Browse.sort = e.target.value;
            Browse.page = 1;
            renderCompareDefault();
        });

        if (dosageSelect) {
            dosageSelect.addEventListener('change', (e) => {
                Browse.dosage = e.target.value;
                Browse.page = 1;
                renderCompareDefault();
            });
        }

        const menuTypeSelect = document.getElementById('browse-menu-type');
        if (menuTypeSelect) {
            menuTypeSelect.addEventListener('change', (e) => {
                Browse.menuType = e.target.value;
                Browse.page = 1;
                renderCompareDefault();
            });
        }
    }

    function comparisonTier(disp) {
        return disp.tier !== 'free' ? `<span class="tag tag-sm" style="margin-left:0.3rem;background:${TCC.getTierColor(disp.tier)};color:${disp.tier === 'platinum' ? '#0a0a0a' : '#fff'};border:none">${TCC.getTierLabel(disp.tier)}</span>` : '';
    }

    function renderCompareProduct(product) {
        const container = document.getElementById('compare-content');
        const strain = product.strain ? TCC.getStrain(product.strain) : null;
        const comparable = comparablePrices(product);
        const lowest = comparable ? TCC.getLowestPrice(product) : null;

        // Put checked offers first. Rank by price only for a complete package match.
        const checkedShops = new Set(TCC.offerEvidence?.[product.id] || []);
        // When matched prices tie, use a deterministic but
        // FAIR shuffle that rotates each day so no single dispensary always wins
        // the top spot. The shuffle uses a daily seed + product id so the order
        // is stable within a session but rotates across days.
        const dailySeed = (function() {
            const today = new Date();
            const dayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
            // Cheap hash of (productId + day) → 0..1
            let h = 0;
            const s = (product.id || '') + dayKey;
            for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
            return Math.abs(h);
        })();

        const entries = Object.entries(product.prices)
            .map(([dispId, price], idx) => {
                // Per-dispensary tiebreaker score: combines TCC score (higher is better)
                // with a daily-rotating offset so no one dispensary dominates ties
                const disp = TCC.getDispensary(dispId);
                const score = disp ? disp.tcc_score : 70;
                // Hash dispensary id + dailySeed for stable but rotating order
                let h = dailySeed;
                for (let i = 0; i < dispId.length; i++) h = ((h << 5) - h + dispId.charCodeAt(i)) | 0;
                const dailyJitter = (Math.abs(h) % 1000) / 10000; // 0..0.1
                return { dispId, price, score, tiebreaker: -score + dailyJitter };
            })
            .sort((a, b) => {
                if (!comparable) {
                    return Number(checkedShops.has(b.dispId)) - Number(checkedShops.has(a.dispId))
                        || a.dispId.localeCompare(b.dispId);
                }
                if (a.price !== b.price) return a.price - b.price;
                // Same price → use the tiebreaker (negative TCC score so higher score wins,
                // plus a daily-rotating jitter for fairness when scores also tie)
                return a.tiebreaker - b.tiebreaker;
            })
            .map(e => [e.dispId, e.price]);

        // A product can move independently at multiple shops. Never chart
        // the catalog's name-only series as if it represented one package.
        const priceMoves = window.TCCMarket.moves.filter(r=>r.id===product.id);
        const when = iso=>window.TCCMarket.date.format(new Date(iso));
        const priceChangeList = priceMoves.map(r=>`<div class="mx-change-line">
            <a href="#dispensary/${encodeURIComponent(r.shop)}">${esc(TCC.getDispensary(r.shop)?.name)}</a>
            <span>${TCC.formatPrice(r.previous)} on ${when(r.previousAt)} → <b>${TCC.formatPrice(r.current)}</b> on ${when(r.changedAt)}</span>
        </div>`).join('');

        container.innerHTML = `
            ${priceChangeList ? `<section class="night-history" aria-label="Price history">
                <h2>Price changes this week</h2>${priceChangeList}
            </section>` : ''}
            <div class="night-package">
                ${product.image ? `<div style="width:140px;height:140px;border-radius:var(--radius-lg);overflow:hidden;background:var(--bg-card);border:1px solid var(--border);flex-shrink:0;display:flex;align-items:center;justify-content:center;padding:8px;cursor:pointer" onclick="openLightbox('${product.image}','${esc(window.TCCMarket.displayName(product)).replace(/'/g,"\\'")}','${esc(product.brand||"").replace(/'/g,"\\'")}','${lowest ? TCC.formatPrice(lowest.price) : ''}','${esc(product.category)}','${esc(product.thc||"")}')">
                    <img src="${product.image}" alt="${esc(window.TCCMarket.displayName(product))}" style="max-width:100%;max-height:100%;object-fit:contain;border-radius:var(--radius-sm)" onerror="this.parentElement.style.display='none'">
                </div>` : ''}
                <div style="flex:1;min-width:200px">
                    <div style="display:flex;gap:0.4rem;flex-wrap:wrap">
                        <span class="tag">${esc(product.category)}</span>
                        ${product.thc ? `<span class="tag">THC ${esc(product.thc)}</span>` : ''}
                        ${product.cbd ? `<span class="tag">CBD ${esc(product.cbd)}</span>` : ''}
                        ${strain ? `<span class="tag strain-tag-${strain.type}">${strain.type}</span>` : ''}
                    </div>
                </div>
                <div style="text-align:right;flex-shrink:0">
                    ${lowest ? `<div class="text-sm text-muted">Lowest listed price</div>
                    <div class="font-display font-bold text-3xl text-green">${TCC.formatPrice(lowest.price)}</div>
                    <div class="text-xs text-secondary">at ${esc(TCC.getDispensary(lowest.dispensaryId)?.name || 'Unknown')}</div>` :
                    (entries.length>1 ? '<div class="text-sm text-muted">Check package sizes with each shop</div>' : '')}
                </div>
            </div>

            <div class="compare-table-wrapper night-listings">
                <table class="compare-table">
                    <thead>
                        <tr>
                            <th>Dispensary</th>
                            <th>Price</th>
                            <th>${comparable?"vs. lowest":"Checked"}</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${entries.map(([dispId, price]) => {
                            const disp = TCC.getDispensary(dispId);
                            if (!disp) return '';
                            const diff = comparable ? price - lowest.price : null;
                            const isLowest = comparable && diff === 0;
                            const stamp = TCC.menuObserved?.[dispId];
                            const observed = checkedShops.has(dispId) && Number.isFinite(Date.parse(stamp)) && !TCC.uploadedShops?.has(dispId)
                                ? when(stamp) : 'Ask shop';
                            return `<tr style="cursor:pointer" onclick="window.location.hash='dispensary/${dispId}'">
                                <td>
                                    <a href="#dispensary/${encodeURIComponent(dispId)}">${esc(disp.name)}</a>
                                    <small>${esc(disp.city || disp.neighborhood)}</small>
                                    <span data-compare-tier="${esc(dispId)}">${comparisonTier(disp)}</span>
                                </td>
                                <td class="${isLowest ? 'compare-lowest' : ''}" style="font-family:var(--font-display);font-weight:600">${TCC.formatPrice(price)}</td>
                                <td class="text-muted">${!comparable ? observed : isLowest ? '<span class="tag tag-sm tag-green">Lowest listed</span>' : '+$' + diff.toFixed(2)}</td>
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>

            <p class="night-table-note">Listed prices may exclude tax. Confirm availability with the shop.</p>
            <!-- Phase 22: per-product alert threshold -->
            <div class="threshold-row" id="threshold-row">
                ${(() => {
                    if (!Watchlist.canSave(product.id)) {
                        return '<p>This listing needs a unique catalog match before you can set a price target.</p>';
                    }
                    const current = Watchlist.getTarget(product.id);
                    const low = lowestSavedPrice(product.id);
                    const suggested = low ? Math.max(1, Math.floor(low * 0.9)) : 30;
                    return `
                    <div class="threshold-icon" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                    </div>
                    <div class="threshold-body">
                        <div class="threshold-label">Show me when the price hits my target</div>
                        <div class="threshold-controls">
                            <span class="threshold-dollar">$</span>
                            <input type="number" min="1" step="1" id="threshold-input" value="${current != null ? current : suggested}">
                            <button type="button" id="threshold-save" class="btn btn-sm btn-primary">${current != null ? 'Update' : 'Set alert'}</button>
                            ${current != null ? `<button type="button" id="threshold-clear" class="btn btn-sm btn-ghost">Clear</button>` : ''}
                        </div>
                        <div class="threshold-status">
                            ${current != null
                                ? (low != null && low <= current
                                    ? `<span style="color:var(--green);font-weight:600">✓ Within your target · Checked price $${low.toFixed(2)}</span>`
                                    : low == null ? `Waiting for a current menu check · Your target is $${current}`
                                    : `Checked price $${low.toFixed(2)} · Your target is $${current}`)
                                : 'The homepage shows price targets you’ve reached. Browser alerts can also notify you on return visits.'}
                        </div>
                    </div>
                    `;
                })()}
            </div>

            <div style="margin-top:2rem">
                <h3 class="font-display font-semibold" style="margin-bottom:1rem">Similar Products</h3>
                <div class="home-grid-2">
                    ${TCC.products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4).map(p => productCard(p)).join('')}
                </div>
            </div>`;

        // Phase 22: wire threshold input + buttons
        const tInput = document.getElementById('threshold-input');
        const tSave = document.getElementById('threshold-save');
        const tClear = document.getElementById('threshold-clear');
        if (tSave && tInput) {
            tSave.addEventListener('click', () => {
                const v = parseFloat(tInput.value);
                if (!isFinite(v) || v <= 0) { showToast('Enter a valid amount', 'info'); return; }
                if (!Watchlist.setTarget(product.id, v, lowestSavedPrice(product.id))) {
                    showToast('This browser could not save your price target', 'info');
                    return;
                }
                showToast(`Price target set to $${v}`, 'success');
                renderCompareProduct(product);  // re-render to update button state
            });
        }
        if (tClear) {
            tClear.addEventListener('click', () => {
                if (!Watchlist.clearTarget(product.id)) {
                    showToast('This browser could not clear your price target', 'info');
                    return;
                }
                showToast('Price target cleared', 'info');
                renderCompareProduct(product);
            });
        }

    }

    // ---- CARD TEMPLATES ----
    // Check if a dispensary opened recently (within last 60 days).
    // Used to show a "Just Opened" badge and feature in the Recently Opened section.
    function isRecentlyOpened(d) {
        if (!d || !d.opened_at) return false;
        const opened = new Date(d.opened_at);
        if (isNaN(opened.getTime())) return false;
        const days = (Date.now() - opened.getTime()) / (1000 * 60 * 60 * 24);
        return days >= 0 && days <= 60;
    }

    function dispensaryCard(d, variant) {
        const scoreColor = TCC.getScoreColor(d.tcc_score);
        const justOpenedBadge = isRecentlyOpened(d)
            ? '<span class="dispensary-card-new"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4M17 5h4M5 17v2M4 18h2"/></svg> Just Opened</span>'
            : '';

        // Real Google rating with star rendering
        const gRating = d.google?.rating || 0;
        const gCount = d.google?.review_count || 0;
        const fullStars = Math.floor(gRating);
        const halfStar = (gRating - fullStars) >= 0.5;
        const stars = '&#9733;'.repeat(fullStars) + (halfStar ? '&#189;' : '') + '&#9734;'.repeat(5 - fullStars - (halfStar ? 1 : 0));

        // A shared hour-of-day guess cannot tell us whether a store is open.
        const statusBadge = !TCC.getProductsForDispensary(d.id).length && window.TCCStoreMenus?.get(d.id)
            ? '<span class="tag tag-sm">Store menu</span>' : '';

        // Avatar (real image or gradient fallback)
        const hasImage = d.img && d.img.length > 10 && !d.img.includes('placeholder');
        const avatar = hasImage
            ? `<img src="${d.img}" alt="${esc(d.name)}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=\\'dispensary-card-avatar-fallback\\' style=\\'background:${d.gradient}\\'>${esc(d.initial)}</div>'">`
            : `<div class="dispensary-card-avatar-fallback" style="background:${d.gradient}">${esc(d.initial)}</div>`;

        // Deals for this dispensary
        const deals = activeOffers().filter(x=>x.dispensaryId===d.id);
        const dealHtml = deals.length > 0
            ? `<div style="margin-top:0.4rem"><span class="tag tag-sm tag-green">${Icons.tag} ${deals.length} deal${deals.length > 1 ? 's' : ''}</span></div>`
            : '';

        // Product count
        const products = TCC.getProductsForDispensary ? TCC.getProductsForDispensary(d.id) : [];
        const productCount = products.length;

        // Features badges
        const featureBadges = (d.place_pending || !productCount ? [] : d.features || []).slice(0, 3).map(f =>
            `<span class="tag tag-sm">${esc(f)}</span>`
        ).join('');

        // Product spotlight for paid tiers — show up to 3 products with images
        // Priority: flower with images first, then best-selling categories
        let spotlightHtml = '';
        if (d.tier === 'premium' || d.tier === 'featured') {
            const spotProducts = products
                .filter(p => p.image && p.image.length > 10)
                .sort((a, b) => {
                    // Flower first, then edibles, then carts, then everything else
                    const catOrder = { flower: 0, edible: 1, cartridge: 2, 'pre-roll': 3, concentrate: 4 };
                    return (catOrder[a.category] ?? 9) - (catOrder[b.category] ?? 9);
                });
            // Premium gets 3 products everywhere (it has dedicated spotlight column
            // in grid view). Featured gets 1 in grid (narrow) or 2 in list view.
            const isGrid = variant === 'grid';
            const maxSpot = d.tier === 'premium'
                ? 3
                : (isGrid ? 1 : 2);
            const spots = spotProducts.slice(0, maxSpot);
            if (spots.length > 0) {
                const spotLabel = deals.length > 0
                    ? `${Icons.tag} Latest deals &amp; products`
                    : spots[0].category === 'flower' ? `${Icons.leaf} Newest flower` : `${Icons.leaf} On the menu`;
                spotlightHtml = `
                    <div class="dispensary-card-spotlight">
                        <div class="spotlight-label">${spotLabel}</div>
                        <div class="spotlight-items">
                            ${spots.map(p => {
                                const price = p.prices[d.id];
                                // Clean up noisy product names for the spotlight display.
                                // Strip everything after " | " (metadata), strip weight/THC
                                // tails, and cut to the strain name before the dash if the
                                // suffix is just a category like "Hybrid Flower".
                                let displayName = window.TCCMarket.displayName(p)
                                    .split(/\s*\|\s*/)[0]  // drop " | 17% THC (3.5g)"
                                    .replace(/\s*\([^)]*\)/g, '')  // drop "(3.5g)", "(100mg)"
                                    .replace(/\s*\[[^\]]*\]/g, '')
                                    .trim();
                                // If there's a trailing " - Hybrid Flower" / " - Sativa" etc, trim it
                                displayName = displayName
                                    .replace(/\s+[-–]\s+(Hybrid|Indica|Sativa|Cbd|CBD|Thc)(\s+(Flower|Pre.?roll|Cartridge|Vape|Edible|Gummies?))?\s*$/i, '')
                                    .trim();
                                if (displayName.length > 42) displayName = displayName.slice(0, 40) + '…';
                                if (!displayName) displayName = window.TCCMarket.displayName(p);
                                const catIcon = Icons[ ({flower:'leaf','pre-roll':'joint',cartridge:'cart',edible:'cookie',concentrate:'diamond',topical:'drop',tincture:'bottle',beverage:'beverage'})[p.category] || 'leaf' ] || '';
                                // Show the actual product photo (every spotlight pick has one —
                                // that's the selection rule). Icon stays as the onerror fallback.
                                const thumb = `<img src="${esc(p.image)}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block" onerror="this.parentNode.innerHTML=this.parentNode.dataset.icon">`;
                                return `<div class="spotlight-item">
                                    <div class="spotlight-item-cat" data-icon="${esc(catIcon)}" style="overflow:hidden;padding:0">${thumb}</div>
                                    <div class="spotlight-item-info">
                                        <div class="spotlight-item-name">${esc(displayName)}</div>
                                        <div class="spotlight-item-price">${price ? '$' + price.toFixed(2) : ''}</div>
                                    </div>
                                </div>`;
                            }).join('')}
                        </div>
                    </div>`;
            }
        }
        const isPaid = d.tier !== 'free';
        const tierClass = d.tier === 'premium' ? 'dispensary-card-premium'
                       : d.tier === 'featured' ? 'dispensary-card-featured'
                       : '';

        // Paid tiers: small "Sponsored" text above the name
        const sponsorLine = d.tier === 'premium'
            ? '<div class="dispensary-card-sponsor-label sponsor-label-premium">Sponsored</div>'
            : d.tier === 'featured'
            ? '<div class="dispensary-card-sponsor-label sponsor-label-featured">Featured</div>'
            : '';

        // Top Google review — only for paid tiers, pick a good one
        const topReview = isPaid && d.google?.reviews?.length > 0
            ? d.google.reviews.find(r => r.rating >= 4 && r.text && r.text.length > 40)
            : null;
        const quoteHtml = topReview
            ? `<div class="dispensary-card-quote">&ldquo;${esc(topReview.text.slice(0, 160))}${topReview.text.length > 160 ? '…' : ''}&rdquo; &mdash; ${esc(topReview.author)}</div>`
            : '';

        return `<div class="card dispensary-card ${tierClass} ${variant === 'grid' ? 'dispensary-card-grid' : ''}" data-fk="${d.id}" onclick="window.location.hash='dispensary/${d.id}'">
            <div class="card-body">
                <div class="dispensary-card-avatar">
                    ${avatar}
                </div>
                <div class="dispensary-card-info">
                    ${sponsorLine}
                    <div class="dispensary-card-header">
                        <div style="min-width:0">
                            <div class="dispensary-card-name">${esc(d.name)}</div>
                            <div class="dispensary-card-loc">${Icons.pin} ${esc(d.neighborhood || d.city)}${d.neighborhood && d.neighborhood !== d.city ? ' &bull; ' + esc(d.city) : ''}${_getDistanceMi(d) != null ? ' &bull; <span style="color:var(--green)">' + _getDistanceMi(d) + ' mi</span>' : ''}</div>
                        </div>
                    </div>
                    <div class="dispensary-card-rating">
                        ${gRating > 0 ? `<span class="stars">${stars}</span><span class="rating-num">${gRating.toFixed(1)}</span><span class="count">(${gCount.toLocaleString()})</span>` : '<span class="text-muted text-xs">No reviews yet</span>'}
                        ${statusBadge}
                        ${justOpenedBadge}
                    </div>
                    <div class="dispensary-card-meta">
                        <span>${Icons.clock} ${esc(d.hours?.note || d.hours?.weekday || 'Check hours')}</span>
                        ${productCount > 0 ? `<span>${Icons.leaf} ${productCount} products</span>` : ''}
                        ${d.verified ? `<span>${Icons.verified} Confirmed</span>` : ''}
                        ${d.claimed ? `<span style="color:var(--green)">${Icons.ownerVerified} Verified Owner</span>` : ''}
                        ${FOUNDING_PARTNER_IDS.has(d.id) ? `<span style="color:#eab308">${Icons.foundingStar} Founding Partner</span>` : ''}
                    </div>
                    ${dealHtml}
                    ${spotlightHtml}
                    ${quoteHtml}
                    <div class="dispensary-card-actions">
                        <span class="btn btn-sm btn-primary">${productCount || window.TCCStoreMenus?.get(d.id) ? 'View menu' : 'View listing'}</span>
                        <span class="btn btn-sm btn-secondary" onclick="event.stopPropagation();window.open('${getDispensaryWebsite(d)}','_blank')">${isOfficialWebsite(d) ? 'Website' : 'Find on Maps'}</span>
                    </div>
                </div>
            </div>
        </div>`;
    }

    // ─── Phase 7a: Operational vs. preopening status ──────────────────────
    // A dispensary is "operational" if any of these are true:
    //   (1) has at least one product with a valid price in TCC.products
    //   (2) has real hours (not the "Check website" / "Coming soon" placeholder)
    //   (3) has a real website (not a Weedmaps fallback URL)
    // Otherwise it's "preopening" — licensed by OCM but not yet selling.
    // Default views (Dispensaries page, Map, Recently Opened) hide preopening
    // shops; their detail pages still exist for SEO/completeness but show a
    // clear "Not yet open" banner instead of an empty menu state.
    let _operationalDispIds = null;
    function getOperationalDispIds() {
        if (_operationalDispIds) return _operationalDispIds;
        _operationalDispIds = new Set();
        if (TCC && TCC.products) {
            TCC.products.forEach(p => {
                if (!p.prices) return;
                Object.entries(p.prices).forEach(([dispId, price]) => {
                    if (price > 0) _operationalDispIds.add(dispId);
                });
            });
        }
        return _operationalDispIds;
    }
    function isOperationalDispensary(d) {
        if (!d) return false;
        if (getOperationalDispIds().has(d.id) || window.TCCStoreMenus?.get(d.id)) return true;
        if (d.omitFromMap) return false;
        const note = (d.hours && d.hours.note) || '';
        if (note && !/check|coming soon|not yet listed|not yet|TBD|n\/a/i.test(note)) return true;
        if (d.website && !/weedmaps\.com/i.test(d.website)) return true;
        return false;
    }
    function operationalDispensaryCount() {
        return TCC.dispensaries.filter(isOperationalDispensary).length;
    }

    // Saved products, seen prices and targets use the same catalog identity.
    const SavedIdentity = window.TCCSavedIdentity;
    let savedStorage;
    try { savedStorage = window.localStorage; } catch (_) {}
    const Watchlist = SavedIdentity.createStore({
        products: savedCatalog,
        visibleProducts: TCC.products,
        storage: savedStorage,
    });

    function lowestSavedPrice(id) {
        const product = Watchlist.product(id);
        if (!product || /\dh\d*$/.test(product.id) || /^u\d/.test(product.id)) return null;
        const latest = window.TCCMarket.currentShops(TCC,Date.now());
        const offers = Object.entries(product.prices||{}).filter(([shop,v])=>latest.has(shop) && TCC.offerEvidence?.[product.id]?.includes(shop) && v>0);
        return offers.length ? Math.min(...offers.map(([,v])=>v)) : null;
    }

    function toggleSaved(id) {
        if (!Watchlist.canSave(id)) {
            showToast('This listing needs a unique catalog match to be saved', 'info');
            return null;
        }
        const saved = Watchlist.toggle(id, lowestSavedPrice(id));
        if (saved == null) {
            showToast('This browser could not update your watchlist', 'info');
        } else {
            showToast(saved ? 'Saved to watchlist' : 'Removed from watchlist', saved ? 'success' : 'info');
        }
        return saved;
    }

    window.TCCSaved = {
        has: Watchlist.has,
        toggle: toggleSaved,
        all: Watchlist.all,
        onChange: Watchlist.onChange,
        needsAttention: () => Watchlist.legacyCount() > 0 || Watchlist.unavailable().length > 0,
        canSave: Watchlist.canSave,
    };

    window.tccToggleWatch = function(id, event) {
        if (event) { event.preventDefault(); event.stopPropagation(); }
        return toggleSaved(id);
    };

    function getThresholdHits() {
        const hits = [];
        Watchlist.targets().forEach(id => {
            const target = Watchlist.getTarget(id);
            const product = Watchlist.product(id);
            const low = lowestSavedPrice(id);
            if (typeof low === 'number' && low <= target) hits.push({ product, target, current: low });
        });
        return hits;
    }

    // Phase 11: tiny civic toast for watchlist + future system feedback.
    // Single transient element, no library. Fades in for 1.8s then out.
    let _toastTimer = null;
    function showToast(message, tone) {
        let el = document.getElementById('tcc-toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'tcc-toast';
            el.className = 'tcc-toast';
            el.setAttribute('aria-live', 'polite');
            document.body.appendChild(el);
        }
        el.textContent = message;
        el.dataset.tone = tone || 'info';
        el.classList.add('is-visible');
        clearTimeout(_toastTimer);
        _toastTimer = setTimeout(() => {
            el.classList.remove('is-visible');
        }, 1800);
    }

    function updateWatchlistNav() {
        const n = Watchlist.all().length;
        const badge = document.getElementById('nav-watchlist-count');
        const link = document.getElementById('nav-watchlist');
        if (badge) badge.textContent = n;
        if (link) link.style.display = n > 0 || window.TCCSaved.needsAttention() ? '' : 'none';
    }

    function updateSavedState() {
        updateWatchlistNav();
        if (Browse.watchlistOnly && ['#watchlist', '#compare/watchlist'].includes(location.hash)) {
            renderCompareDefault();
        }
        document.querySelectorAll('[data-watch-id]').forEach(el => {
            if (el.disabled) return;
            const saved = Watchlist.has(el.dataset.watchId);
            const label = saved ? 'Saved to your watchlist' : 'Save to watchlist';
            el.classList.toggle('is-on', saved);
            el.setAttribute('aria-pressed', String(saved));
            el.setAttribute('aria-label', label);
            el.title = label;
            el.closest('.product-card')?.classList.toggle('is-watched', saved);
        });
        renderWatchlistBanner();
    }

    function starButton(productId) {
        const on = Watchlist.has(productId);
        const canSave = Watchlist.canSave(productId);
        const label = canSave ? (on ? 'Saved to your watchlist' : 'Save to watchlist') : 'This listing needs a unique catalog match to be saved';
        return `<button type="button" class="product-card-star${on ? ' is-on' : ''}"
            data-watch-id="${esc(productId)}"
            aria-pressed="${on}"
            aria-label="${label}"
            title="${label}"
            ${canSave ? 'onclick="tccToggleWatch(this.dataset.watchId, event)"' : 'disabled'}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
        </button>`;
    }

    // A flat, name-only history does not establish a stable price. Use
    // the dated shop evidence from the same index as the deals page.
    function priceTrendTag(p) {
        const move=window.TCCMarket.moves.find(r=>r.id===p.id);
        if (!move) return '';
        const shop=TCC.getDispensary(move.shop);
        return `<span class="tag tag-sm" title="${esc(shop?.name||'')} · This week">${move.diff<0?'↓':'↑'} ${TCC.formatPrice(Math.abs(move.diff))} at ${esc(shop?.name||'one shop')}</span>`;
    }
    let tableMatches;
    function comparablePrices(product) {
        if (Object.keys(product.prices).length<2) return false;
        tableMatches ??= window.TCCMarket.priceMatches(window.TCCMarket.comparisons(TCC));
        return tableMatches(product) && Object.keys(product.prices).every(id=>TCC.offerEvidence?.[product.id]?.includes(id));
    }

    function productCard(p) {
        const range = TCC.getPriceRange(p);
        const strain = p.strain ? TCC.getStrain(p.strain) : null;
        const strainTag = strain ? `<span class="tag tag-sm strain-tag-${strain.type}">${strain.type}</span>` : '';
        const numDisps = Object.keys(p.prices).length;
        const showRange = numDisps===1 || comparablePrices(p);

        // Product image — falls back to category emoji tile if no real image
        const hasImg = p.image && p.image.length > 10;
        const catEmoji = { flower: '\u{1F33F}', 'pre-roll': '\u{1F4A8}', cartridge: '\u{1F52B}', edible: '\u{1F36C}', beverage: '\u{1F964}', tincture: '\u{1F48A}', topical: '\u{1F9F4}', concentrate: '\u{1F48E}' }[p.category] || '\u{1F33F}';
        const imgHtml = hasImg
            ? `<div class="product-card-img" onclick="event.stopPropagation();openLightbox('${p.image}','${esc(window.TCCMarket.displayName(p)).replace(/'/g,"\\'")}','${esc(p.brand||"").replace(/'/g,"\\'")}','${TCC.formatPrice(TCC.getLowestPrice(p)?.price||0)}','${esc(p.category)}','${esc(p.thc||"")}')"><img src="${p.image}" alt="${esc(window.TCCMarket.displayName(p))}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=\\'product-card-img-fallback\\'>${catEmoji}</div>'"></div>`
            : `<div class="product-card-img"><div class="product-card-img-fallback">${catEmoji}</div></div>`;

        const watchedClass = Watchlist.has(p.id) ? ' is-watched' : '';
        return `<div class="card product-card${watchedClass}" data-fk="${p.id}" onclick="window.location.hash='compare/${p.id}'">
            ${starButton(p.id)}
            <div class="card-body-sm" style="display:flex;gap:0.8rem;align-items:flex-start">
                ${imgHtml}
                <div style="flex:1;min-width:0">
                    <div class="product-card-header">
                        <div style="min-width:0">
                            <div class="product-card-name">${esc(window.TCCMarket.displayName(p))}${p.menu_type === 'med' ? ' <span class="rx-badge" title="Medical menu price">℞</span>' : ''}</div>
                            <div class="product-card-brand">${esc(p.brand)}${p.weight ? ' &middot; ' + esc(p.weight) : ''}</div>
                        </div>
                        <div class="product-card-prices">
                            <div class="product-card-price-low">${showRange?TCC.formatPrice(range.low):"See menus"}</div>
                            ${showRange && range.low !== range.high ? `<div class="product-card-price-range">to ${TCC.formatPrice(range.high)}</div>` : ''}
                        </div>
                    </div>
                    <div class="product-card-meta">
                        <span class="tag tag-sm">${catIcons[p.category] || ''} ${esc(p.category)}</span>
                        ${p.grams ? `<span class="tag tag-sm" style="background:rgba(168,85,247,0.12);color:#a855f7">${p.grams}g</span>` : ''}
                        ${p.pricePerGram ? `<span class="tag tag-sm" style="background:rgba(34,197,94,0.08);color:var(--green)">$${p.pricePerGram.toFixed(2)}/g</span>` : ''}
                        ${p.mg ? `<span class="tag tag-sm" style="background:rgba(168,85,247,0.12);color:#a855f7">${p.mg}mg</span>` : ''}
                        ${p.pricePerMg ? `<span class="tag tag-sm" style="background:rgba(34,197,94,0.08);color:var(--green)">$${p.pricePerMg.toFixed(2)}/mg</span>` : ''}
                        ${p.thc && !p.mg ? `<span class="tag tag-sm" style="background:rgba(251,191,36,0.1);color:#fbbf24">THC ${esc(p.thc)}</span>` : ''}
                        ${strainBadge(p) || strainTag}
                        ${numDisps > 1 ? `<span class="tag tag-sm tag-blue">${numDisps} dispensaries</span>` : ''}
                        ${newArrivalTag(p)}
                        ${priceTrendTag(p)}
                    </div>
                </div>
            </div>
        </div>`;
    }

    function dealCard(d) {
        const disp = TCC.getDispensary(d.dispensaryId);
        const source = d.ownerPosted ? 'Shop special · '+window.TCCMarket.typeNames[d.type] : 'Observed price drop';
        const href = d.ownerPosted || !d.productId ? `#dispensary/${encodeURIComponent(d.dispensaryId)}/deals` : `#compare/${encodeURIComponent(d.productId)}`;
        return `<a class="card deal-card" href="${href}">
            <div class="card-body">
                <span class="deal-card-badge">${esc(source)}</span>
                <div class="deal-card-title">${esc(d.title)}</div>
                ${d.details ? `<div class="text-sm text-secondary" style="margin:.2rem 0 .3rem">${esc(d.details)}</div>` : ''}
                <div class="deal-card-dispensary">${esc(disp?.name||'')} · ${esc(disp?.city||'')}</div>
                ${d.salePrice ? `<div class="deal-card-pricing">
                    <span class="deal-card-sale">${TCC.formatPrice(d.salePrice)}</span>
                    <s class="deal-card-original">${TCC.formatPrice(d.originalPrice)}</s>
                </div>` : ''}
                ${d.expires ? `<div class="deal-card-expires">Through ${esc(d.expires)} CT · Check shop terms</div>` : ''}
                ${d.ownerPosted ? '<p class="tcc-ad-warning tcc-ad-warning--unit">Shop promotion. Warning: Cannabis products are not for use by anyone under the age of 21. Cannabis use may cause drowsiness, affect focus, reaction time, and decision-making.</p>' : ''}
            </div>
        </a>`;
    }

    function strainCard(s) {
        const products = TCC.getProductsByStrain(s.id);
        const prices = products.flatMap(p => Object.values(p.prices));
        const minPrice = prices.length ? Math.min(...prices) : null;

        return `<div class="card strain-card" onclick="window.location.hash='strain/${s.id}'">
            <div class="card-body">
                <div class="strain-card-header">
                    <div class="strain-card-name">${esc(s.name)}</div>
                    <span class="tag strain-tag-${s.type} strain-card-type">${esc(s.type)}</span>
                </div>
                <div class="strain-card-desc">${esc(s.desc)}</div>
                <div class="strain-card-effects">
                    ${s.effects.slice(0, 3).map(e => `<span class="tag tag-sm tag-green">${esc(e)}</span>`).join('')}
                </div>
                <div class="strain-card-footer">
                    <span class="strain-card-availability">${products.length} product${products.length !== 1 ? 's' : ''} available</span>
                    ${minPrice ? `<span class="strain-card-price">From ${TCC.formatPrice(minPrice)}</span>` : ''}
                </div>
            </div>
        </div>`;
    }

    // ---- SEARCH ----
    // Phase 3: search has two dropdowns — the original hero dropdown and a
    // sticky nav dropdown. Both render the same content so visitors get a
    // consistent experience whether they're at the top or scrolled down.
    function _allSearchDropdowns() {
        return [
            document.getElementById('search-dropdown'),
            document.getElementById('nav-search-dropdown'),
        ].filter(Boolean);
    }

    // Brand search index — unique brands derived from products, with the same
    // slug the brand pages use, sorted by how many products we track for them.
    // Built once on first search, then reused.
    let _brandIndex = null;
    function _getBrandIndex() {
        if (_brandIndex) return _brandIndex;
        const brands = new Map();
        for (const { brand } of TCC.products) {
            if (!brand) continue;
            const slug = brandSlugify(brand);
            if (!slug) continue;
            if (!brands.has(slug)) brands.set(slug, new Map());
            const names = brands.get(slug);
            names.set(brand, (names.get(brand) || 0) + 1);
        }
        _brandIndex = [...brands].map(([slug, names]) => ({
            slug,
            name: [...names].sort((a, b) => b[1] - a[1])[0][0],
            count: [...names.values()].reduce((sum, n) => sum + n, 0),
            variants: [...names.keys()].map(name => name.toLowerCase()),
        })).sort((a, b) => b.count - a.count);
        return _brandIndex;
    }
    function searchBrands(query) {
        const q = query.toLowerCase();
        return _getBrandIndex().filter(b => b.variants.some(name => name.includes(q)));
    }

    function handleSearch(query) {
        const dropdowns = _allSearchDropdowns();
        if (!dropdowns.length) return;
        if (!query || query.length < 2) {
            dropdowns.forEach(d => d.classList.remove('open'));
            return;
        }

        const allDisp = TCC.searchDispensaries(query);
        const allBrands = searchBrands(query);
        const allProducts = TCC.searchProducts(query);
        const allStrains = TCC.strains.filter(s => s.name.toLowerCase().includes(query.toLowerCase()));
        const dispensaries = allDisp.slice(0, 3);
        const brands = allBrands.slice(0, 3);
        const products = allProducts.slice(0, 3);
        const strains = allStrains.slice(0, 3);
        const totalMatches = allDisp.length + allBrands.length + allProducts.length + allStrains.length;

        if (!dispensaries.length && !brands.length && !products.length && !strains.length) {
            dropdowns.forEach(d => d.classList.remove('open'));
            return;
        }

        let html = '';

        if (dispensaries.length) {
            html += `<div class="search-dropdown-section">
                <div class="search-dropdown-label">Dispensaries</div>
                ${dispensaries.map(d => {
                    const gRating = d.google?.rating || 0;
                    const ratingFragment = gRating > 0
                        ? ` &bull; <span style="color:#fbbf24">&#9733; ${gRating.toFixed(1)}</span>`
                        : '';
                    return `
                    <div class="search-dropdown-item" onclick="window.location.hash='dispensary/${d.id}'">
                        <div class="search-dropdown-item-icon" style="background:${d.gradient}">${esc(d.initial)}</div>
                        <div class="search-dropdown-item-info">
                            <div class="search-dropdown-item-name">${esc(d.name)}</div>
                            <div class="search-dropdown-item-detail">${esc(d.neighborhood || d.city || '')}${ratingFragment}</div>
                        </div>
                    </div>`;
                }).join('')}
            </div>`;
        }

        if (brands.length) {
            html += `<div class="search-dropdown-section">
                <div class="search-dropdown-label">Brands</div>
                ${brands.map(b => `
                    <div class="search-dropdown-item" onclick="window.location.hash='brand/${b.slug}'">
                        <div class="search-dropdown-item-icon" style="background:rgba(168,85,247,0.12);border:1px solid rgba(168,85,247,0.3);color:#a855f7">${esc((b.name[0] || '?').toUpperCase())}</div>
                        <div class="search-dropdown-item-info">
                            <div class="search-dropdown-item-name">${esc(b.name)}</div>
                            <div class="search-dropdown-item-detail">${b.count} product${b.count === 1 ? '' : 's'} tracked</div>
                        </div>
                    </div>`).join('')}
            </div>`;
        }

        if (products.length) {
            html += `<div class="search-dropdown-section">
                <div class="search-dropdown-label">Products</div>
                ${products.map(p => {
                    const low = TCC.getLowestPrice(p);
                    return `<div class="search-dropdown-item" onclick="window.location.hash='compare/${p.id}'">
                        <div class="search-dropdown-item-icon" style="background:var(--bg-secondary);border:1px solid var(--border)">${catIcons[p.category] || ''}</div>
                        <div class="search-dropdown-item-info">
                            <div class="search-dropdown-item-name">${esc(window.TCCMarket.displayName(p))}</div>
                            <div class="search-dropdown-item-detail">${esc(p.brand)}</div>
                        </div>
                        <div class="search-dropdown-item-price">${low ? TCC.formatPrice(low.price) : ''}</div>
                    </div>`;
                }).join('')}
            </div>`;
        }

        if (strains.length) {
            html += `<div class="search-dropdown-section">
                <div class="search-dropdown-label">Strains</div>
                ${strains.map(s => `
                    <div class="search-dropdown-item" onclick="window.location.hash='strain/${s.id}'">
                        <div class="search-dropdown-item-icon" style="background:var(--green-bg);border:1px solid rgba(34,197,94,0.2);color:var(--green)">${Icons.leaf}</div>
                        <div class="search-dropdown-item-info">
                            <div class="search-dropdown-item-name">${esc(s.name)}</div>
                            <div class="search-dropdown-item-detail">${esc(s.type)} &bull; THC ${esc(s.thc)}</div>
                        </div>
                    </div>`).join('')}
            </div>`;
        }

        // Footer: link to the full Browse page filtered by this query.
        // Always shown when there's any match so visitors can drill in.
        const shownCount = dispensaries.length + brands.length + products.length + strains.length;
        if (totalMatches > shownCount || allProducts.length > 0) {
            html += `<a class="search-dropdown-footer" href="#compare/search/${encodeURIComponent(query)}">
                See all ${allProducts.length} product match${allProducts.length === 1 ? '' : 'es'} for "${esc(query)}" &rarr;
            </a>`;
        }

        dropdowns.forEach(d => {
            d.innerHTML = html;
            d.classList.add('open');
        });
    }

    function closeSearchDropdown() {
        _allSearchDropdowns().forEach(d => d.classList.remove('open'));
    }

    // ---- MOBILE MENU ----
    function closeMobileMenu() {
        document.querySelector('.nav-menu')?.classList.remove('open');
        document.querySelector('.nav-mobile-toggle')?.setAttribute('aria-expanded', 'false');
    }

    // ---- EVENT BINDING ----
    function bindEvents() {
        // Hash routing
        window.addEventListener('hashchange', route);

        // Logo click
        document.querySelector('.nav-logo')?.addEventListener('click', () => navigate('home'));

        // Mobile menu
        const menuToggle = document.querySelector('.nav-mobile-toggle');
        menuToggle?.addEventListener('click', () => {
            const open = document.querySelector('.nav-menu')?.classList.toggle('open');
            menuToggle.setAttribute('aria-expanded', String(!!open));
            if (open) document.querySelector('.nav-menu a')?.focus({preventScroll:true});
        });
        document.querySelector('.nav-menu')?.addEventListener('click', e => {
            if (e.target.closest('a')) closeMobileMenu();
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') {
                closeMobileMenu();
                menuToggle.focus();
            }
        });

        // Theme toggle (light/dark) — persists to localStorage
        document.getElementById('theme-toggle')?.addEventListener('click', () => {
            const html = document.documentElement;
            const isLight = html.getAttribute('data-theme') === 'light';
            if (isLight) {
                html.removeAttribute('data-theme');
                try { localStorage.setItem('tcc-theme', 'dark'); } catch (e) {}
            } else {
                html.setAttribute('data-theme', 'light');
                try { localStorage.setItem('tcc-theme', 'light'); } catch (e) {}
            }
        });

        // Dispensary Map/List view toggle (mobile UX)
        const viewToggle = document.getElementById('disp-view-toggle');
        if (viewToggle) {
            viewToggle.addEventListener('click', (e) => {
                const btn = e.target.closest('.disp-view-btn');
                if (!btn) return;
                const view = btn.dataset.view;
                const layout = document.getElementById('disp-split-layout');
                if (!layout) return;
                viewToggle.querySelectorAll('.disp-view-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                layout.classList.remove('view-list', 'view-map');
                layout.classList.add('view-' + view);
                renderMap(dispensaryMapResults);
            });
        }

        // The default list view has a map only at desktop widths.
        window.matchMedia('(max-width: 1024px)').addEventListener('change', () => {
            renderMap(dispensaryMapResults);
        });

        // Global search — hero input + sticky nav input share state (Phase 3)
        const heroInput = document.getElementById('hero-search-input');
        const navInput = document.getElementById('nav-search-input');
        const navSticky = document.getElementById('nav-search-sticky');
        const heroBar = document.querySelector('.hero-search-bar');

        function dispatchSearch(value) {
            handleSearch(value);
            // Keep both inputs in sync so the visible one always reflects the query.
            if (heroInput && document.activeElement !== heroInput && heroInput.value !== value) heroInput.value = value;
            if (navInput && document.activeElement !== navInput && navInput.value !== value) navInput.value = value;
        }

        if (heroInput) {
            heroInput.addEventListener('input', (e) => dispatchSearch(e.target.value));
            heroInput.addEventListener('focus', (e) => { if (e.target.value.length >= 2) handleSearch(e.target.value); });
        }
        if (navInput) {
            navInput.addEventListener('input', (e) => dispatchSearch(e.target.value));
            navInput.addEventListener('focus', (e) => { if (e.target.value.length >= 2) handleSearch(e.target.value); });
        }

        document.getElementById('night-go')?.addEventListener('click', () => {
            submitSearch(heroInput.value);
        });

        // If there is exactly one matching store, Enter and the arrow open it too.
        function submitSearch(value) {
            const q = value.trim();
            if (q.length < 2) return heroInput.focus();
            const matches = TCC.searchDispensaries(q);
            const exact = matches.filter(d => d.name.toLowerCase() === q.toLowerCase());
            const shop = exact.length === 1 ? exact[0] : null;
            window.location.hash = shop ? 'dispensary/' + encodeURIComponent(shop.id) : 'compare/search/' + encodeURIComponent(q);
            closeSearchDropdown();
        }

        // Enter on either input uses the same handler as the hero button.
        [heroInput, navInput].filter(Boolean).forEach(input => {
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && e.target.value.trim().length >= 2) {
                    e.preventDefault();
                    submitSearch(e.target.value);
                    e.target.blur();
                }
            });
        });

        // Nav search icon → scroll home + focus the hero search input
        const navSearchEl = document.getElementById('nav-search');
        if (navSearchEl) {
            navSearchEl.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.hash = 'home';
                setTimeout(() => {
                    if (heroInput) { heroInput.focus(); heroInput.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
                }, 50);
            });
        }

        // IntersectionObserver: show sticky nav search when hero search scrolls out
        if (heroBar && navSticky && 'IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        navSticky.classList.remove('is-visible');
                        navSticky.setAttribute('aria-hidden', 'true');
                    } else {
                        navSticky.classList.add('is-visible');
                        navSticky.setAttribute('aria-hidden', 'false');
                    }
                });
            }, { rootMargin: '-80px 0px 0px 0px', threshold: 0 });
            io.observe(heroBar);
        }

        // Global keyboard shortcuts (Phase 3): "/" focuses search, Esc closes it
        document.addEventListener('keydown', (e) => {
            const tag = (e.target && e.target.tagName) || '';
            const inField = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);
            if (e.key === '/' && !inField && !e.metaKey && !e.ctrlKey && !e.altKey) {
                e.preventDefault();
                const target = (navSticky && navSticky.classList.contains('is-visible')) ? navInput : heroInput;
                if (target) { target.focus(); target.select && target.select(); }
            } else if (e.key === 'Escape') {
                closeSearchDropdown();
                if (document.activeElement === heroInput || document.activeElement === navInput) {
                    document.activeElement.blur();
                }
            }
        });

        // Close search on click outside either search bar
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.hero-search-bar') && !e.target.closest('#nav-search-sticky')) {
                closeSearchDropdown();
            }
        });

        // Search suggestions
        document.querySelectorAll('.search-suggestion').forEach(el => {
            el.addEventListener('click', () => {
                const q = el.dataset.query;
                const searchInput = document.getElementById('hero-search-input');
                if (searchInput) {
                    searchInput.value = q;
                    handleSearch(q);
                }
            });
        });

        // Quick category clicks — navigate to compare with category pre-filtered
        document.querySelectorAll('.quick-cat').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const cat = el.dataset.category || 'all';
                navigate(`compare/cat/${cat}`);
            });
        });

        // Dispensary filters
        const dispSearch = document.getElementById('disp-search');
        const dispCity = document.getElementById('disp-city');
        const dispSort = document.getElementById('disp-sort');

        if (dispSearch) dispSearch.addEventListener('input', () => applyDispFilters());
        if (dispCity) dispCity.addEventListener('change', () => applyDispFilters());

        // "Dispensaries near me" — a discoverable front door to the near-me sort
        // that used to be buried in the dropdown. Requests the browser location,
        // then sorts the list by distance (cards show a "X mi" label).
        const dispNearMe = document.getElementById('disp-near-me');
        const dispNearMsg = document.getElementById('disp-near-me-msg');
        function syncNearMeBtn() {
            if (!dispNearMe) return;
            const on = dispSort && dispSort.value === 'near-me';
            dispNearMe.classList.toggle('active', on);
            dispNearMe.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        if (dispSort) dispSort.addEventListener('change', () => { syncNearMeBtn(); applyDispFilters(); });
        if (dispNearMe) {
            dispNearMe.addEventListener('click', async () => {
                if (dispNearMsg) dispNearMsg.textContent = '';
                const label = dispNearMe.querySelector('.near-me-label');
                // Already sorting by distance → toggle back to Best Match.
                if (dispNearMe.classList.contains('active')) {
                    if (dispSort) dispSort.value = 'score';
                    syncNearMeBtn();
                    applyDispFilters();
                    return;
                }
                // Friendly pre-prompt before the browser's stark permission
                // dialog: first tap explains the deal, second tap proceeds.
                // Remembered per-browser so regulars never see it again.
                let geoOk = false;
                try { geoOk = localStorage.getItem('tcc-geo-ok') === '1'; } catch (e) {}
                if (!geoOk && _userLat == null) {
                    if (!dispNearMe.dataset.armed) {
                        dispNearMe.dataset.armed = '1';
                        if (label) label.textContent = 'Yes, find my closest shops →';
                        if (dispNearMsg) dispNearMsg.textContent = 'We peek at your location once to sort shops by distance — never stored, never shared, and your browser will ask first. 🌿';
                        setTimeout(() => {
                            if (dispNearMe.dataset.armed) {
                                delete dispNearMe.dataset.armed;
                                if (label) label.textContent = 'Dispensaries near me';
                                if (dispNearMsg) dispNearMsg.textContent = '';
                            }
                        }, 9000);
                        return;
                    }
                    delete dispNearMe.dataset.armed;
                    try { localStorage.setItem('tcc-geo-ok', '1'); } catch (e) {}
                }
                const orig = 'Dispensaries near me';
                if (label) label.textContent = orig;
                if (label) label.textContent = 'Locating…';
                dispNearMe.classList.add('loading');
                const ok = await _requestLocation();
                dispNearMe.classList.remove('loading');
                if (label) label.textContent = orig;
                if (!ok) {
                    if (dispNearMsg) dispNearMsg.textContent = 'Turn on location access to sort by distance.';
                    return;
                }
                if (dispSort) dispSort.value = 'near-me';
                syncNearMeBtn();
                applyDispFilters();
            });
        }

        // Dispensary filter toggles
        document.querySelectorAll('#disp-toggles .filter-toggle').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#disp-toggles .filter-toggle').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                applyDispFilters();
            });
        });

        // Deal filter tabs. The chosen filter is written into the hash
        // (#deals/bogo) via replaceState — no re-route, no scroll jump — so a
        // reload or a shared link lands on the same filtered view.
        document.querySelectorAll('.deal-filter-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.deal-filter-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const f = tab.dataset.filter;
                history.replaceState(null, '', f === 'all' ? '#deals' : `#deals/${f}`);
                renderDeals(f);
            });
        });

        // Strain filters
        const strainSearch = document.getElementById('strain-search');
        const strainType = document.getElementById('strain-type');
        if (strainSearch) strainSearch.addEventListener('input', () => applyStrainFilters());
        if (strainType) strainType.addEventListener('change', () => applyStrainFilters());

        // Detail tabs
        document.querySelectorAll('.detail-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                switchDetailTab(tab.dataset.tab);
                const base='#dispensary/'+App.currentDispensary;
                history.replaceState(null,'',base+(tab.dataset.tab==='products'?'':'/'+tab.dataset.tab));
            });
        });

        // Consumer email signup is now a Kit embed (script tag in index.html,
        // form ee755f1be7). Kit handles submission + success state. We just
        // track the conversion event when the embed's submit button is clicked.
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.kit-form-minimal button[type="submit"], .kit-form-minimal .formkit-submit');
            if (btn) {
                if (typeof gtag === 'function') gtag('event', 'generate_lead', { event_category: 'engagement', event_label: 'price_alert_signup' });
                if (typeof fbq === 'function') fbq('track', 'Lead', { content_name: 'TCC Price Alerts' });
            }
        });

        // Dispensary signup form is now a Kit embed (script tag in index.html)
        // Kit handles the submit + storage + success message. We just track
        // the conversion event when their submit button is clicked.
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.kit-form-wrapper button[type="submit"], .formkit-submit');
            if (btn) {
                if (typeof gtag === 'function') gtag('event', 'generate_lead', { event_category: 'dispensary', event_label: 'dispensary_signup', value: 299 });
                if (typeof fbq === 'function') fbq('track', 'Lead', { content_name: 'Dispensary Signup', value: 299, currency: 'USD' });
            }
        });

        // Intersection observer for animations.
        // We add .js-animate to <body> ONLY if IntersectionObserver works,
        // so animations are progressive enhancement. CSS defaults to visible
        // so content never gets stuck invisible if anything fails.
        if ('IntersectionObserver' in window) {
            document.body.classList.add('js-animate');
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) entry.target.classList.add('visible');
                });
            }, { threshold: 0.05, rootMargin: '50px' });

            document.querySelectorAll('.fade-in, .stagger').forEach(el => observer.observe(el));

            // Safety net: after 1.5s force-show anything still hidden,
            // covers hash-route page transitions where new pages may not trigger
            setTimeout(() => {
                document.querySelectorAll('.fade-in:not(.visible), .stagger:not(.visible)').forEach(el => el.classList.add('visible'));
            }, 1500);
        }
    }

    async function applyDispFilters() {
        const search = document.getElementById('disp-search')?.value || '';
        const city = document.getElementById('disp-city')?.value || 'all';
        const sort = document.getElementById('disp-sort')?.value || 'score';
        const activeToggle = document.querySelector('#disp-toggles .filter-toggle.active');
        const toggle = activeToggle ? activeToggle.dataset.filter : 'all';
        // Request geolocation when "near me" sort is selected
        if (sort === 'near-me' && _userLat == null) {
            const ok = await _requestLocation();
            if (!ok) {
                // Couldn't get location, fall back to score
                document.getElementById('disp-sort').value = 'score';
                renderDispensaries({ search, city, sort: 'score', toggle });
                return;
            }
        }
        renderDispensaries({ search, city, sort, toggle });
    }

    function applyStrainFilters() {
        const search = document.getElementById('strain-search')?.value || '';
        const type = document.getElementById('strain-type')?.value || 'all';
        renderStrains({ search, type });
    }

    // ---- INIT ----
    // ---- LIGHTBOX ----
    window.openLightbox = function(imgSrc, name, brand, price, category, thc) {
        const lb = document.getElementById('lightbox');
        document.getElementById('lightbox-img').src = imgSrc;
        document.getElementById('lightbox-name').textContent = name;
        document.getElementById('lightbox-brand').textContent = brand;
        document.getElementById('lightbox-price').textContent = price;
        document.getElementById('lightbox-tags').innerHTML =
            `<span class="tag tag-sm">${category}</span>` +
            (thc ? `<span class="tag tag-sm">THC ${thc}</span>` : '');
        lb.classList.add('open');
    };

    // Close lightbox on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') document.getElementById('lightbox')?.classList.remove('open');
    });

    // Inject custom SVG icons into any element with [data-icon="iconName"]
    function injectDataIcons() {
        document.querySelectorAll('[data-icon]').forEach(el => {
            const name = el.getAttribute('data-icon');
            if (Icons[name] && !el.innerHTML.trim()) {
                // Render at element's intended size
                el.innerHTML = Icons[name];
                const svg = el.querySelector('svg');
                if (svg) {
                    svg.setAttribute('width', '100%');
                    svg.setAttribute('height', '100%');
                }
            }
        });
    }

    // Phase 22: surface the nearest upcoming event in a homepage banner.
    // Hides itself entirely if no event sits within the next 30 days, so
    // the banner is loud when there's something to attend and absent when
    // the calendar is empty.
    function renderEventBanner() {
        const el = document.getElementById('event-banner');
        if (!el || !TCC.events || !TCC.events.length) return;
        const MS_DAY = 86400000;
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const upcoming = TCC.events
            .map(e => ({ ...e, when: new Date(e.date + 'T00:00:00') }))
            .filter(e => !isNaN(e.when) && e.when >= today)
            .sort((a, b) => a.when - b.when);
        const next = upcoming[0];
        if (!next) { el.style.display = 'none'; return; }
        const days = Math.round((next.when - today) / MS_DAY);
        if (days > 30) { el.style.display = 'none'; return; }
        const when = days === 0 ? 'Today'
            : days === 1 ? 'Tomorrow'
            : `In ${days} days`;
        const dateStr = next.when.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        el.innerHTML = `
            <a class="event-banner-inner" href="/events/#event-submit" onclick="event.preventDefault();location.href='/events/'">
                <span class="event-banner-eyebrow">${when} · ${dateStr}</span>
                <span class="event-banner-title">${esc(next.name)}${next.city ? ` · ${esc(next.city)}` : ''}</span>
                <span class="event-banner-cta">See details &rarr;</span>
            </a>
        `;
        el.style.display = '';
    }

    function updateHeroCounts() {
        const menus = getOperationalDispIds().size;
        const listings = TCC.dispensaries.length;
        const products = TCC.products.length.toLocaleString('en-US');
        const values = {
            'hero-stat-products': products, 'announce-product-count': products,
            'stats-bar-products': products, 'proof-stat-products': products,
            'hero-stat-dispensaries': menus, 'announce-tagline': menus + ' priced menus',
            'announce-disp-count': listings, 'proof-stat-disps': listings,
            'stats-bar-disps': operationalDispensaryCount(),
        };
        for (const [id, value] of Object.entries(values)) {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        }
    }

    // Override TCC.getProductsByStrain with name-based matching since the
    // scraped product data has no strain field. This scans every product
    // name (and brand) for strain name + alias matches and caches results
    // so we don't re-scan on every call. Lives in app.js so it persists
    // across scraper-driven data.js regenerations.
    function installStrainMatching() {
        if (!TCC.strains || !TCC.products) return;
        const cache = {};

        // Build a regex for each strain (name + aliases). Word boundaries to
        // avoid partial matches like "Soap" in "Soapy" or "Mac" in "Magic".
        const strainRegexes = TCC.strains.map(s => {
            const variants = [s.name, ...(s.aliases || [])];
            // Sort by length descending so longer aliases match before shorter ones
            // (e.g., "Lemon Cherry Gelato" should match before "Gelato")
            variants.sort((a, b) => b.length - a.length);
            const escaped = variants.map(v => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'));
            return {
                strain: s,
                regex: new RegExp('\\b(' + escaped.join('|') + ')\\b', 'i')
            };
        });

        // Pre-compute strain → matching products map for fast lookup
        const strainProducts = {};
        TCC.strains.forEach(s => { strainProducts[s.id] = []; });

        // For each product, check which strain it matches.
        // Greedy approach: a product can only match ONE strain (the longest/first).
        // This avoids "Lemon Cherry Gelato" being counted under both "Lemon Cherry Gelato" and "Gelato".
        TCC.products.forEach(p => {
            const haystack = `${p.name} ${p.brand || ''}`;
            for (const { strain, regex } of strainRegexes) {
                if (regex.test(haystack)) {
                    strainProducts[strain.id].push(p);
                    break;
                }
            }
        });

        // Replace the data.js implementation with our name-based one
        TCC.getProductsByStrain = (strainId) => {
            if (cache[strainId]) return cache[strainId];
            cache[strainId] = strainProducts[strainId] || [];
            return cache[strainId];
        };

        // Also expose a helper that returns total count without requiring full lookup
        TCC.getStrainProductCount = (strainId) => {
            return (strainProducts[strainId] || []).length;
        };

        // For debugging — number of strains with at least 1 product
        if (typeof console !== 'undefined') {
            const withProducts = TCC.strains.filter(s => strainProducts[s.id].length > 0).length;
            console.log(`[strain matching] ${withProducts}/${TCC.strains.length} strains have matching products`);
        }
    }

    // Fetch tier overrides from the Cloudflare Worker and merge into TCC.dispensaries.
    // Non-blocking — runs in the background after first paint. If it succeeds and
    // any dispensary's tier changed, re-renders the views that show tier badges.
    async function loadTierOverrides() {
        try {
            const res = await fetch(`${TCC_WORKER_URL}/overrides`, { cache: 'no-store' });
            if (!res.ok) return;
            const overrides = await res.json();
            let changed = 0;
            for (const d of TCC.dispensaries) {
                const override = overrides[d.id];
                const newTier = override?.tier;
                if (newTier && d.tier !== newTier) {
                    d.tier = newTier;
                    changed++;
                }
                // Owner-verified flag (set in admin once a claim is confirmed).
                const claimed = !!override?.claimed;
                if (claimed !== !!d.claimed) {
                    d.claimed = claimed;
                    changed++;
                }
            }
            if (changed > 0) {
                console.log(`[overrides] applied ${changed} tier override(s)`);
                // Apply claim status to direct dashboard visits as soon as it is available.
                if (App.currentPage === 'dashboard' && dashboardShop) {
                    renderDashboard(dashboardShop.id);
                }
                // Re-render anything that displays tier badges
                renderHome();
                renderDispensaries();
                // The asynchronous response can arrive after a menu deep link
                // has opened. Only the shop badges depend on these overrides.
                document.querySelectorAll('#compare-content [data-compare-tier]').forEach(el => {
                    const shop = TCC.getDispensary(el.dataset.compareTier);
                    if (shop) el.innerHTML = comparisonTier(shop);
                });
                // If the visitor is currently viewing a dispensary's detail
                // page, re-render it too so a freshly-applied tier / claimed
                // flag shows without a manual reload.
                if (App.currentPage === 'dispensary' && App.currentDispensary) {
                    renderDispensaryDetail(App.currentDispensary);
                }
            }
            // Only paid dispensary tiers and brands flagged for founding slots count.
            const paidCount = Object.values(overrides).filter(o => o && o.tier).length;
            const brandOv = await getBrandOverrides();
            const foundingBrands = Object.values(brandOv).filter(o => o && o.foundingSlot).length;
            const remaining = Math.max(0, 10 - paidCount - foundingBrands);
            document.querySelectorAll('.founding-slots').forEach((el) => { el.textContent = remaining; });
        } catch (err) {
            // Silent failure — overrides are optional, base experience still works
            console.debug('[overrides] fetch failed (non-fatal):', err.message);
        }
    }

    // ─── Live "people comparing prices now" counter ──────────────────────
    // Pings the worker on load + every 2 min while tab is visible. Polls
    // /active every 30s to refresh the displayed count. Hybrid (Option C):
    // real visitors + small modest baseline server-side. Frontend just
    // displays whatever the worker returns. Silent failure: if the worker
    // is offline, the dash stays as "—" and nothing breaks.
    function startActiveCounter() {
        const el = document.getElementById('announce-active-count');
        const labelEl = document.getElementById('announce-active-label');
        if (!el) return;

        // Persistent session id so a single user counts as one visitor across
        // page navigations within the SPA. Stored in sessionStorage so it dies
        // when the tab closes — that's the desired behavior.
        let sid = sessionStorage.getItem('tcc-sid');
        if (!sid) {
            sid = Math.random().toString(36).slice(2, 14) + Date.now().toString(36).slice(-6);
            try { sessionStorage.setItem('tcc-sid', sid); } catch (e) {}
        }

        async function ping() {
            try {
                await fetch(`${TCC_WORKER_URL}/ping`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sid }),
                    keepalive: true,
                });
            } catch (e) { /* silent */ }
        }

        async function poll() {
            try {
                const res = await fetch(`${TCC_WORKER_URL}/active`, { cache: 'no-store' });
                if (!res.ok) return;
                const data = await res.json();
                const n = Math.max(1, Number(data.active) || 0);
                el.textContent = n;
                if (labelEl) {
                    labelEl.textContent = n === 1 ? 'person comparing prices now' : 'people comparing prices now';
                }
            } catch (e) { /* silent */ }
        }

        // Kick off immediately, then on a cadence
        ping();
        poll();
        setInterval(poll, 300000);  // refresh display every 5 min (synthetic, no need to hammer)
        setInterval(() => {
            // Re-ping every 2 min so we stay counted as active
            if (document.visibilityState === 'visible') ping();
        }, 120000);

        // Also re-ping when the tab regains focus after being backgrounded
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                ping();
                poll();
            }
        });
    }

    function init() {
        // Old magic links can still point here while account sync is paused.
        if (/[#&](?:error_code|access_token|refresh_token)=/.test(location.hash)) {
            history.replaceState(null, '', location.pathname + '#watchlist');
        }
        Watchlist.onChange(updateSavedState);
        const savedStorageKeys = new Set([
            SavedIdentity.STORAGE_KEY, SavedIdentity.LEGACY_SAVES_KEY,
            SavedIdentity.LEGACY_SEEN_KEY, SavedIdentity.LEGACY_TARGETS_KEY,
        ]);
        window.addEventListener('storage', event => {
            if (event.storageArea === savedStorage && (event.key == null || savedStorageKeys.has(event.key))) {
                Watchlist.reload();
            }
        });
        installStrainMatching();
        updateHeroCounts();
        renderEventBanner();
        injectDataIcons();
        updateWatchlistNav();  // Phase 5: surface watchlist badge if any items saved
        maybeFireDropNotification();  // Phase 18: notify returning visitors of drops
        registerServiceWorker();  // Phase 20: offline shell + notification routing
        renderHome();
        // renderStaffPick removed in Phase 2 — section culled from homepage
        renderDispensaries({ city: 'metro' });
        renderDeals();
        renderStrains();
        renderCompare();
        bindBrowseControls();
        bindEvents();
        window.renderCompareDefault = renderCompareDefault;
        bindSubscribeButtons();
        bindMenuUploadForm();
        route();
        // Async post-init: load tier overrides + start the live counter
        loadTierOverrides();
        if (window.siteConsent?.allowsAnalytics?.()) startActiveCounter();
        else window.addEventListener('tcc-analytics-ready', () => {
            if (!window.siteConsent?.allowsAnalytics?.()) return;
            startActiveCounter();
            if (App.currentPage === 'dispensary' && App.currentDispensary) trackServerEvent(App.currentDispensary, 'view');
        }, { once: true });
    }

    // Wires the public menu-upload form on #menu-upload. Populates the shop
    // dropdown from TCC.dispensaries, prefills from ?slug= in the hash if
    // a visitor arrived via an empty-menu CTA, and POSTs FormData to the
    // worker's /menu-upload endpoint. The worker stores the submission in
    // KV and emails Josh; he runs scraper/import_uploaded_menu.py to merge
    // approved menus into TCC.products.
    function bindMenuUploadForm() {
        const form = document.getElementById('menu-upload-form');
        if (!form) return;
        const slugSel = document.getElementById('menu-upload-slug');
        const status  = document.getElementById('menu-upload-status');

        // Populate dropdown — alphabetized by display name
        if (slugSel && TCC.dispensaries) {
            const sorted = [...TCC.dispensaries].sort((a, b) =>
                (a.name || '').localeCompare(b.name || ''));
            for (const d of sorted) {
                const opt = document.createElement('option');
                opt.value = d.id;
                opt.textContent = `${d.name}${d.city ? ' — ' + d.city : ''}`;
                slugSel.appendChild(opt);
            }
        }

        // Prefill slug from hash query (e.g. #menu-upload?slug=fort-road-cannabis)
        function prefillFromHash() {
            const hash = window.location.hash || '';
            const m = hash.match(/[?&]slug=([a-z0-9-]+)/i);
            if (slugSel && hash.startsWith('#menu-upload')) slugSel.value = m ? m[1] : '';
        }
        prefillFromHash();
        window.addEventListener('hashchange', prefillFromHash);

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            status.className = 'menu-upload-status';
            status.textContent = '';
            const submitBtn = form.querySelector('button[type="submit"]');
            const fd = new FormData(form);
            // Sanity: require either a file OR pasted text
            const file = fd.get('menu_file');
            const text = (fd.get('menu_text') || '').toString().trim();
            if ((!file || !file.size) && !text) {
                status.className = 'menu-upload-status is-error';
                status.textContent = 'Attach a file or paste your menu data first.';
                return;
            }
            if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
            try {
                const res = await fetch(`${TCC_WORKER_URL}/menu-upload`, { method: 'POST', body: fd });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || !data.ok) {
                    throw new Error(data.error || `HTTP ${res.status}`);
                }
                status.className = 'menu-upload-status is-success';
                status.textContent = 'Got it. We’ll review your menu and reach out within 24 hours to confirm before it goes live.';
                form.reset();
                trackEvent('menu_upload_submit', { slug: fd.get('slug') });
            } catch (err) {
                status.className = 'menu-upload-status is-error';
                status.textContent = `Couldn't send right now (${err.message}). Email hello@twincitycannabis.com and we'll take it from there.`;
            } finally {
                if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send menu →'; }
            }
        });
    }

    // Wires the Featured/Premium "Start Free Trial" / "Contact Us" buttons on
    // /for-dispensaries to the Stripe Payment Links (when configured). If a
    // dispensary id is in the URL hash (e.g. ?dispensary=wildflower-5), it
    // gets passed as client_reference_id so the webhook can identify the buyer.
    function bindSubscribeButtons() {
        const buttons = document.querySelectorAll('[data-subscribe-tier]');
        buttons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tier = btn.getAttribute('data-subscribe-tier');
                const url = (window.TIER_PAYMENT_LINKS || {})[tier];
                if (!url) return; // not configured yet, fall through to default href (claim form)
                e.preventDefault();
                const params = new URLSearchParams(window.location.search);
                const dispensaryId = params.get('dispensary') || sessionStorage.getItem('tcc_claim_dispensary');
                trackEvent('subscribe_click', { tier, dispensary_id: dispensaryId || 'unspecified' });
                let target = url;
                if (dispensaryId) {
                    target += (url.includes('?') ? '&' : '?') + 'client_reference_id=' + encodeURIComponent(dispensaryId);
                }
                window.location.href = target;
            });
        });
    }

    function trackEvent(name, params) {
        if (typeof window.gtag === 'function') {
            try { window.gtag('event', name, params || {}); } catch (_) {}
        }
    }

    // Fires a server-side event that increments per-dispensary counters in KV.
    // Powers the dispensary dashboard at /dashboard?id=X. Dedupes within the tab
    // so repeated renders of the same listing don't inflate the "views" count.
    const _trackedThisSession = new Set();
    function trackServerEvent(dispensaryId, event, { dedupe = true } = {}) {
        if (!dispensaryId || !window.siteConsent?.allowsAnalytics?.()) return;
        const dedupeKey = `${dispensaryId}:${event}`;
        if (dedupe && _trackedThisSession.has(dedupeKey)) return;
        _trackedThisSession.add(dedupeKey);
        try {
            fetch(`${TCC_WORKER_URL}/track`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: dispensaryId, event }),
                keepalive: true,
            }).catch(() => {});
        } catch (_) {}
    }

    // Classifies any outbound click so GA can show which dispensaries we drive
    // traffic to. Fires once per click, delegated so dynamically-rendered cards
    // are covered without re-wiring on every render.
    document.addEventListener('click', (e) => {
        const a = e.target.closest('a[href]');
        if (!a) return;
        let u;
        try { u = new URL(a.href, window.location.href); } catch (_) { return; }
        if (!u.hostname || u.hostname === window.location.hostname) return;
        const host = u.hostname.replace(/^www\./, '');
        // Subscribe clicks are already tracked in bindSubscribeButtons
        if (host.endsWith('buy.stripe.com')) return;
        if (host.endsWith('google.com') || host.endsWith('maps.google.com')) {
            trackEvent('google_outbound', { destination: host });
            return;
        }
        const card = a.closest('[data-dispensary-id]');
        const dispensaryId = (card && card.getAttribute('data-dispensary-id')) || null;
        // Also track via dispensary id if the page is a dispensary detail view
        const routeId = (window.location.hash || '').match(/#dispensary\/([a-z0-9-]+)/i);
        const effectiveId = dispensaryId || (routeId && routeId[1]) || null;
        trackEvent('dispensary_outbound', {
            destination: host,
            dispensary_id: effectiveId || 'unknown',
        });
        if (effectiveId) trackServerEvent(effectiveId, 'outbound', { dedupe: false });
    });

    // ─── Easter egg: type 420 anywhere to float away ──────────────────────
    // Keeps a short rolling buffer of digit keys. When the sequence 4-2-0
    // appears, drift off to /cloud-nine/. Ignored while typing in inputs so
    // search bars don't accidentally trigger it.
    (function () {
        let buf = '';
        document.addEventListener('keydown', (e) => {
            const tag = (e.target && e.target.tagName) || '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            if (!/^[0-9]$/.test(e.key)) { buf = ''; return; }
            buf = (buf + e.key).slice(-3);
            if (buf === '420') {
                buf = '';
                trackEvent('easter_egg', { egg: 'cloud_nine_420' });
                window.location.href = '/cloud-nine/';
            }
        });
        // Subtle hint for anyone peeking at DevTools
        try {
            console.log('%cTwin City Cannabis', 'color:#22c55e;font-weight:bold;font-size:14px');
            console.log('%ctry the magic number somewhere on the page ☁️', 'color:#8b909a;font-size:11px');
        } catch (_) {}
    })();

    // Wait for DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();

// ─── Ambient sparkle field — the site's quiet extra dimension ───────────────
// A fixed canvas behind the page: tiny glinting particles (trichome dust) in
// parallax depth layers. It evolves with purpose: scrolling feeds it energy
// (drift quickens, glints fire, near layers shift more than far ones) and the
// palette warms from green toward gold as you travel down the page. Subtle by
// design — it lives in the negative space and never competes with content.
// Skipped for reduced-motion users and Save-Data connections; free when the
// tab is hidden (rAF pauses).
(function () {
    'use strict';
    try {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (navigator.connection && navigator.connection.saveData) return;
    } catch (e) { /* non-fatal */ }

    const canvas = document.createElement('canvas');
    canvas.id = 'ambient-sparkle';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;';
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) { canvas.remove(); return; }

    const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0, parts = [];

    function make(anywhere) {
        const z = 0.25 + Math.random() * 0.75;      // depth: far … near
        return {
            x: Math.random() * W,
            y: anywhere ? Math.random() * H : (Math.random() < 0.5 ? -8 : H + 8),
            z: z,
            r: 0.6 + z * 1.5,                        // near = bigger
            a: 0.10 + z * 0.26,                      // near = brighter
            tw: 0.5 + Math.random() * 2.2,           // twinkle rate
            ph: Math.random() * Math.PI * 2,
            vy: (0.04 + Math.random() * 0.1) * z,    // gentle rise
            sway: 0.3 + Math.random() * 0.8,
            glint: 0,
        };
    }

    function size() {
        W = window.innerWidth; H = window.innerHeight;
        canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        const target = Math.min(85, Math.round((W * H) / 17000));
        while (parts.length < target) parts.push(make(true));
        parts.length = target;
    }

    let lastScroll = window.scrollY, energy = 0, t = 0;

    function frame() {
        t += 0.016;
        const sy = window.scrollY;
        const dv = sy - lastScroll;
        lastScroll = sy;
        energy = Math.min(1, energy * 0.94 + Math.abs(dv) * 0.004);

        const doc = Math.max(1, document.documentElement.scrollHeight - H);
        const depthT = Math.min(1, sy / doc);
        const light = document.documentElement.getAttribute('data-theme') === 'light';
        const hue = Math.round(145 + (46 - 145) * (depthT * 0.75)); // green → gold
        const lum = light ? 34 : 62;
        const aScale = light ? 0.55 : 1;

        ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < parts.length; i++) {
            const p = parts[i];
            p.y -= p.vy * (1 + energy * 2.2);        // ambient rise, quickened by motion
            p.y -= dv * 0.05 * p.z;                  // parallax: near layers ride the scroll
            p.x += Math.sin(t * 0.4 + p.ph) * 0.08 * p.sway * (1 + energy);
            if (p.y < -14) { p.y = H + 10; p.x = Math.random() * W; }
            else if (p.y > H + 14) { p.y = -10; p.x = Math.random() * W; }

            const twinkle = 0.55 + 0.45 * Math.sin(t * p.tw + p.ph);
            const alpha = p.a * twinkle * aScale;

            if (p.glint > 0) p.glint -= 0.03;
            else if (Math.random() < 0.0004 + energy * 0.0035 * p.z) p.glint = 1;

            ctx.beginPath();
            ctx.fillStyle = 'hsla(' + hue + ',70%,' + lum + '%,' + alpha.toFixed(3) + ')';
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();

            if (p.glint > 0) {                        // 4-ray star flare
                const g = p.glint, len = p.r * (4 + 8 * g);
                ctx.strokeStyle = 'hsla(' + hue + ',85%,' + (lum + 12) + '%,' + (0.32 * g * aScale).toFixed(3) + ')';
                ctx.lineWidth = 0.7;
                ctx.beginPath();
                ctx.moveTo(p.x - len, p.y); ctx.lineTo(p.x + len, p.y);
                ctx.moveTo(p.x, p.y - len); ctx.lineTo(p.x, p.y + len);
                ctx.stroke();
            }
        }
        requestAnimationFrame(frame);
    }

    size();
    window.addEventListener('resize', size);
    requestAnimationFrame(frame);
})();

// ─── Motion layer (2026-08-28) ──────────────────────────────────────────────
// Makes the data feel alive: scroll-reveal with stagger, count-up stats,
// self-drawing sparklines, FLIP reflow on filter changes. All transform/
// opacity only (no layout shift), all skipped under prefers-reduced-motion.
(function () {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // FLIP helper — exposed for the render functions. snap() before an
    // innerHTML swap, play() after: surviving cards glide to their new
    // positions, brand-new cards fade in.
    window.__tccFlip = {
        snap: function (container) {
            if (reduced || !container) return null;
            var map = {};
            var els = container.querySelectorAll('[data-fk]');
            if (!els.length) return null;
            els.forEach(function (el) { map[el.getAttribute('data-fk')] = el.getBoundingClientRect(); });
            return map;
        },
        play: function (container, before) {
            if (reduced || !container || !before) return;
            var els = container.querySelectorAll('[data-fk]');
            var movers = [];
            els.forEach(function (el) {
                el.__motionSettled = true; // FLIP owns these; skip scroll-reveal
                var prev = before[el.getAttribute('data-fk')];
                if (!prev) {
                    el.style.opacity = '0';
                    movers.push({ el: el, enter: true });
                    return;
                }
                var now = el.getBoundingClientRect();
                var dx = prev.left - now.left;
                var dy = prev.top - now.top;
                if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
                el.style.transition = 'none';
                el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
                movers.push({ el: el });
            });
            if (!movers.length) return;
            void container.offsetWidth; // commit start positions
            requestAnimationFrame(function () {
                movers.forEach(function (m) {
                    m.el.style.transition = 'transform .38s cubic-bezier(.2,.7,.2,1), opacity .3s ease';
                    m.el.style.transform = '';
                    m.el.style.opacity = '';
                });
                setTimeout(function () {
                    movers.forEach(function (m) { m.el.style.transition = ''; });
                }, 450);
            });
        },
    };

    if (reduced) return; // everything below is pure decoration

    // One observer for all reveal work.
    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
            if (!en.isIntersecting) return;
            var el = en.target;
            io.unobserve(el);
            if (el.__motionCountup) { countUp(el); return; }
            if (el.__motionSpark) { drawSpark(el); return; }
        });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });

    function countUp(el) {
        var text = el.textContent.trim();
        var m = text.match(/^([^0-9]*)([\d,]+(?:\.\d+)?)(.*)$/);
        if (!m) return;
        var target = parseFloat(m[2].replace(/,/g, ''));
        if (!isFinite(target) || target <= 0) return;
        var decimals = (m[2].split('.')[1] || '').length;
        var start = null, dur = 850, done = false;
        function fmt(v) {
            var s = v.toFixed(decimals);
            var parts = s.split('.');
            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
            return m[1] + parts.join('.') + m[3];
        }
        function tick(ts) {
            if (done) return;
            if (start === null) start = ts;
            var t = Math.min(1, (ts - start) / dur);
            var eased = 1 - Math.pow(1 - t, 3);
            el.textContent = fmt(target * eased);
            if (t < 1) requestAnimationFrame(tick);
            else done = true;
        }
        requestAnimationFrame(tick);
        // rAF pauses in hidden tabs — guarantee the final number lands.
        setTimeout(function () { if (!done) { done = true; el.textContent = fmt(target); } }, dur + 400);
    }

    function drawSpark(el) {
        var line = el.querySelector('polyline');
        if (!line || !line.getTotalLength) return;
        try {
            var len = line.getTotalLength();
            line.style.strokeDasharray = len;
            line.style.strokeDashoffset = len;
            void line.getBoundingClientRect();
            line.style.transition = 'stroke-dashoffset .8s ease-out';
            line.style.strokeDashoffset = '0';
        } catch (e) { /* detached/hidden svg — leave static */ }
    }

    // NOTE: no per-card scroll-reveal here — the site already has one (the
    // .stagger/.visible container system near the bottom of this file), and
    // running two reveal systems on the same cards makes them fight.
    var COUNT_SEL = '.live-metric-value, #proof-stat-products, #proof-stat-disps';

    function prep(root) {
        if (!root || root.nodeType !== 1 || !root.querySelectorAll) return;
        root.querySelectorAll(COUNT_SEL).forEach(function (e) {
            if (e.__motionPrepped) return;
            e.__motionPrepped = true;
            e.__motionCountup = true;
            io.observe(e);
        });
        root.querySelectorAll('svg.product-sparkline').forEach(function (s) {
            if (s.__motionPrepped) return;
            s.__motionPrepped = true;
            s.__motionSpark = true;
            io.observe(s);
        });
    }

    new MutationObserver(function (muts) {
        muts.forEach(function (m) {
            for (var i = 0; i < m.addedNodes.length; i++) prep(m.addedNodes[i]);
        });
    }).observe(document.body, { childList: true, subtree: true });
    prep(document.body);
})();

// ─── Homepage claim forms: dispensary + brand (2026-09-12) ─────────────
// Native forms on the /contact worker path (emails hello@, feeds the Leads
// dashboard, mirrors into Kit). Replaced the silent Kit embed that swallowed
// months of claim attempts.
//
// Everything is scoped to the form element — fields by name, the error line
// and thank-you block found relative to the form — so both forms share one
// handler and neither can break by drifting away from a hard-coded id.
// (It did: the first version read ids the markup never had, so clicking
// "Send it" threw before the fetch and showed the visitor nothing at all.)
(function () {
    var ENDPOINT = 'https://dashboard.twincitycannabis.com/contact';
    var MAILTO = '<a href="mailto:hello@twincitycannabis.com" style="color:var(--green-text,#4ade80)">hello@twincitycannabis.com</a>';

    document.querySelectorAll('form.claim-form').forEach(function (form) {
        var btn = form.querySelector('button[type="submit"]');
        var errEl = form.querySelector('.claim-error');
        var thanksEl = form.parentElement && form.parentElement.querySelector('.claim-thanks');
        if (!btn || !errEl) return;
        var kind = form.dataset.kind || 'dispensary';
        var label = btn.textContent;
        var val = function (n) {
            var el = form.querySelector('[name="' + n + '"]');
            return el ? el.value.trim() : '';
        };
        var showError = function (html) {
            btn.disabled = false; btn.textContent = label;
            errEl.innerHTML = html; errEl.hidden = false;
        };

        form.addEventListener('submit', async function (e) {
            e.preventDefault();
            errEl.hidden = true;
            var name = val('name');
            var email = val('email');
            if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
                errEl.textContent = 'Name and a real email are all we need.';
                errEl.hidden = false;
                return;
            }
            btn.disabled = true; btn.textContent = 'Sending\u2026';
            var ok = false;
            try {
                var res = await fetch(ENDPOINT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: name,
                        email: email,
                        // The brand form labels this field "brand"; send it as
                        // both so the notification subject reads right either way.
                        dispensary: val('dispensary') || val('brand'),
                        brand: val('brand'),
                        phone: val('phone'),
                        message: val('message'),
                        kind: kind,
                        // Standing consent to read their public menu. Only the
                        // dispensary form asks; brands have no menu to read.
                        menu_consent: !!form.querySelector('[name="menu_consent"]:checked'),
                    }),
                });
                ok = res.ok;
            } catch (err) { ok = false; }

            if (!ok) {
                // Never eat a lead silently again — fall back to email.
                showError('That didn\u2019t go through \u2014 email us directly at ' + MAILTO + '.');
                return;
            }
            if (typeof trackEvent === 'function') {
                trackEvent('generate_lead', { event_category: kind, event_label: 'homepage_claim_form' });
            }
            form.hidden = true;
            if (thanksEl) thanksEl.hidden = false;
        });
    });
})();

// ─── The Board + suggestion box (2026-09-03) ────────────────────────────────
(function () {
    // Suggestion box — footer link opens a small panel; POSTs to the worker.
    var openBtn = document.getElementById('suggest-open');
    var panel = document.getElementById('suggest-panel');
    if (openBtn && panel) {
        var close = function () { panel.hidden = true; };
        openBtn.addEventListener('click', function (e) { e.preventDefault(); panel.hidden = false; });
        document.getElementById('suggest-close').addEventListener('click', close);
        panel.addEventListener('click', function (e) { if (e.target === panel) close(); });
        document.getElementById('suggest-form').addEventListener('submit', async function (e) {
            e.preventDefault();
            var text = document.getElementById('suggest-text').value.trim();
            if (!text) return;
            var sent = false;
            try {
                var res = await fetch('https://dashboard.twincitycannabis.com/suggest', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        text: text,
                        contact: document.getElementById('suggest-contact').value.trim(),
                        page: location.pathname + location.hash,
                    }),
                });
                sent = res.ok;
            } catch (err) { sent = false; }
            // A visitor taking the time to write deserves the truth about
            // whether it reached us.
            var thanks = document.getElementById('suggest-thanks');
            if (!sent) {
                thanks.innerHTML = 'That didn\u2019t send \u2014 please email it to <a href="mailto:hello@twincitycannabis.com" style="color:var(--green-text,#4ade80)">hello@twincitycannabis.com</a> so it isn\u2019t lost.';
                thanks.hidden = false;
                return;
            }
            document.getElementById('suggest-form').hidden = true;
            thanks.hidden = false;
            setTimeout(close, 2600);
        });
    }

    // The Board — Solari-inspired live strip. Rows come from build-injected
    // JSON (new arrivals, strongest) plus client-side deals. A row swap
    // "flaps": characters scramble briefly, then settle. Honors
    // prefers-reduced-motion with plain swaps.
    var host = document.getElementById('tcc-board');
    var rowsEl = document.getElementById('tcc-board-rows');
    if (!host || !rowsEl) return;
    var data = {};
    try { data = JSON.parse(document.getElementById('tcc-board-data').textContent) || {}; } catch (e) {}

    window.addEventListener('tcc-index-expired',function(){host.hidden=true;host.style.display='none';});
    var items = [];
    (data.arrivals || []).forEach(function (a) {
        items.push({ tag: 'new', cls: 'new', html: '<a href="/dispensaries/' + a.shop + '/">' + a.name + '</a> — <span class="price">$' + a.price + '</span> · ' + a.shopName });
    });
    (TCC.deals || []).filter(function (d) { return d.type === 'price-drop' && d.salePrice && d.originalPrice; })
        .sort(function (a, b) { return (b.discount || 0) - (a.discount || 0); })
        .slice(0, 5)
        .forEach(function (d) {
            var shop = TCC.dispensaries.find(function (x) { return x.id === d.dispensaryId; });
            items.push({ tag: 'drop', cls: 'drop', html: '<a href="#deals/price-drop">' + String(d.title).replace(/&/g,'&amp;').replace(/</g,'&lt;') + '</a> — <s>$' + d.originalPrice + '</s> <span class="price">$' + d.salePrice + '</span>' + (shop ? ' · ' + shop.name : '') });
        });
    if ((data.arrivals || []).length && data.arrivalsTotal > data.arrivals.length) {
        items.push({ tag: 'new', cls: 'new', html: '<a href="/new-cannabis-minnesota/">See all ' + Number(data.arrivalsTotal) + ' new arrivals from the last two weeks</a>' });
    }
    if (data.strongest) {
        items.push({ tag: 'record', cls: 'rec', html: '<a href="/strongest-cannabis-minnesota/">Strongest flower today: ' + data.strongest.thc + '% THC (' + data.strongest.brand + ')</a> — <span class="price">$' + data.strongest.price + '</span>' });
    }
    if (items.length < 3) return; // not enough signal — keep it hidden

    var VISIBLE = Math.min(4, items.length);
    var cursor = VISIBLE;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·—$%';

    function rowHtml(item) {
        return '<span class="tcc-board-tag ' + item.cls + '">' + item.tag.toUpperCase() + '</span><span class="flip-txt">' + item.html + '</span>';
    }
    for (var i = 0; i < VISIBLE; i++) {
        var div = document.createElement('div');
        div.className = 'tcc-board-row';
        div.innerHTML = rowHtml(items[i]);
        rowsEl.appendChild(div);
    }
    host.style.display = '';

    if (items.length <= VISIBLE) return; // nothing to rotate through

    var swapIdx = 0;
    setInterval(function () {
        var row = rowsEl.children[swapIdx % VISIBLE];
        var next = items[cursor % items.length];
        cursor++; swapIdx++;
        if (reduced || document.hidden) { row.innerHTML = rowHtml(next); return; }
        // flap: scramble the row's text a few frames, then settle.
        var txtEl = row.querySelector('.flip-txt');
        var finalHtml = rowHtml(next);
        var plain = txtEl ? txtEl.textContent : '';
        var frames = 0;
        var scramble = setInterval(function () {
            frames++;
            if (!txtEl) { clearInterval(scramble); row.innerHTML = finalHtml; return; }
            txtEl.textContent = plain.split('').map(function (ch) {
                return ch === ' ' ? ' ' : (Math.random() < 0.5 ? CHARS[Math.floor(Math.random() * CHARS.length)] : ch);
            }).join('');
            if (frames >= 6) { clearInterval(scramble); row.innerHTML = finalHtml; }
        }, 55);
    }, 5200);
})();
