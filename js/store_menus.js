(function (createMenus) {
    if (typeof module === 'object' && module.exports) {
        module.exports = createMenus();
    } else if (typeof window !== 'undefined') {
        window.TCCStoreMenus = createMenus(window);
    }
})(function (browser) {
    'use strict';

    // Only public menu links and the reviewed price examples belong here.
    const entries = new Map([
        ["loonatixz-genetixz", {
            menu: { url: "https://www.loonatixz.com/flower-menu", label: "View flower menu" },
            review: {
                category: "Flower", tax: "Tax included",
                firstChecked: "2026-12-13T02:05:31-06:00", lastChecked: "2026-12-13T12:13:21-06:00",
                rows: [
                    ["BLUEBERRY DIESEL BY THE BUD DR.", "1/8 oz", 5500],
                    ["CHEDDAR CHEESE BY BUD DR.", "1/8 oz", 5500],
                    ["GUCCI FRUIT", "1/8 oz", 5500],
                ],
            },
        }],
        ["o-buds-llc", { menu: { url: "https://obudsmn.com/shop", label: "View store menu" } }],
        ["kodjo-s-dispensary", {
            menu: { url: "https://kodjos.dispensary.shop/rec/menu", label: "View store menu" },
            review: {
                category: "Flower", tax: "Tax status unavailable",
                firstChecked: "2026-12-13T02:05:30-06:00", lastChecked: "2026-12-13T12:13:21-06:00",
                rows: [
                    ["Dizgo | Bumper OG", "3.5 g", 4199],
                    ["Unbound | First class funk", "3.5 g", 3999],
                    ["Unbound | Gucci Fruit", "3.5 g", 3999],
                ],
            },
        }],
        ["lucid-leaf-2", {
            menu: { url: "https://www.blainedispensary.com/menu", label: "View store menu" },
            review: {
                category: "Flower", tax: "Before tax",
                firstChecked: "2026-12-13T02:05:30-06:00", lastChecked: "2026-12-13T12:13:21-06:00",
                rows: [
                    ["Dizgo Collective · Nighthawk 3.5g Pre-packed Flower Jar", "3.5 g", 5500],
                    ["FLÖR Mendo Breath Flower 3.5g", "3.5 g", 5500],
                    ["FLÖR Z02 Flower 3.5g", "3.5 g", 5500],
                ],
            },
        }],
        ["aficionados", { menu: { url: "https://shop.aficionadosdispensary.com/rec/menu", label: "View store menu" } }],
        ["farmer-s-cannabis-company", {
            menu: { url: "https://shop.farmerscannabisco.com/menu/", label: "View store menu" },
            review: {
                category: "Flower", tax: "Tax status unavailable",
                firstChecked: "2026-12-13T02:06:46-06:00", lastChecked: "2026-12-13T12:13:17-06:00",
                source: "https://shop.farmerscannabisco.com/menu/categories/flower/",
                rows: [
                    ["BUD DOCTOR | BD | Blueberry Diesel | 3.5g", "1/8 oz", 5499],
                    ["BUD DOCTOR | BD | Cheddar Cheeze | 3.5g", "1/8 oz", 5499],
                    ["BUD DOCTOR | BD | Lemon Fresh | 3.5g", "1/8 oz", 5499],
                ],
            },
        }],
        ["green-2-go-dispensary", {
            menu: { url: "https://green-2-go.com/menu/", label: "View store menu" },
            review: {
                category: "Flower", tax: "Tax status unavailable",
                firstChecked: "2026-12-13T02:06:46-06:00", lastChecked: "2026-12-13T12:13:19-06:00",
                source: "https://green-2-go.com/menu/categories/flower/",
                rows: [
                    ["Campfire Cannabis | Permanent Markers (3.5 g)", "3.5 g", 5500],
                    ["Campfire Cannabis | Purple Octane (3.5g)", "3.5 g", 4000],
                    ["Minny Grown - Sour Lemons (3.5g)", "3.5 g", 5500],
                ],
            },
        }],
        ["loon-leaf", {
            menu: { url: "https://loonleafmn.com/shop/categories/flower", label: "View flower menu" },
            review: {
                category: "Flower", tax: "Tax status unavailable",
                firstChecked: "2026-12-13T02:10:30-06:00", lastChecked: "2026-12-13T03:29:33-06:00",
                rows: [
                    ["Emerald Fire Farms | Candy Cigarette | 3.5g", "3.5 g", 5800],
                    ["Emerald Fire Farms | Mochi Melon | 3.5g", "3.5 g", 5800],
                    ["Good Green | Beaver Cookies | 3.5g", "3.5 g", 4000],
                ],
            },
        }],
        ["north-shore-dispensary", { menu: { url: "https://northshoredispensary.com/stores/north-shore-dispensary", label: "View store menu" } }],
        ["st-paul-cannabis", {
            menu: { url: "https://www.stpaulcannabis.com/menu/flower/", label: "View flower menu" },
            review: {
                category: "Flower", tax: "Tax status unavailable",
                firstChecked: "2026-12-13T02:05:31-06:00", lastChecked: "2026-12-13T12:13:23-06:00",
                rows: [
                    ["Grasslandz · Glue 31", "3.5 g", 4000],
                    ["Grasslandz · Zoap", "3.5 g", 4000],
                    ["redwood county weed managment · Grape Diamonds", "3.5 g", 4000],
                ],
            },
        }],
        ["silver-therapeutics-cannabis-company", { menu: { url: "https://silver-therapeutics.com/stores/st-stillwater-mn", label: "View store menu" } }],
        ["legacy-cannabis", {
            menu: { url: "https://legacycannabismn.com/woodbury/categories/flower", label: "View flower menu" },
            review: {
                category: "Flower", tax: "Tax status unavailable",
                firstChecked: "2026-12-13T02:10:31-06:00", lastChecked: "2026-12-13T03:29:33-06:00",
                rows: [
                    ["Classified Crops - 3.5g Flower - Sigma 7 (I/H)", "3.5 g", 5500],
                    ["Dabney's Cannabis Co. - 3.5g Flower - Crypto Shifter (I/H)", "3.5 g", 4800],
                    ["Erba Cannabis - 7g Flower - Turtle Taffy (I/H)", "7 g", 9000],
                ],
            },
        }],
        ["pot-mama-s-edina", {
            menu: { url: "https://shop.pot-mamas.com/edina/categories/flower/", label: "View flower menu" },
            review: {
                category: "Flower", tax: "Tax status unavailable",
                firstChecked: "2026-12-13T02:05:31-06:00", lastChecked: "2026-12-13T12:13:22-06:00",
                rows: [
                    ["Mischief | 3.5g Pre-Packaged Small Buds | Turtle Taffy", "3.5 g", 3500],
                    ["Mischief | Pepacked Small Buds 3.5g | White Widow", "3.5 g", 5000],
                    ["Mischief | Prepacked 3.5g Small Buds | Froot By The Foot", "3.5 g", 5000],
                ],
            },
        }],
        ["da-spot-dispensary-wellness", { menu: { url: "https://shop.daspotcannabis.com/shop/", label: "View store menu" } }],
        ["minne-organix", {
            menu: { url: "https://shop.minneorganix.com/rec/menu", label: "View store menu" },
            review: {
                category: "Vapes", tax: "Tax status unavailable",
                firstChecked: "2026-12-13T02:05:32-06:00", lastChecked: "2026-12-13T12:13:22-06:00",
                rows: [
                    ["&Shine | Biscotti - Vape Cartridge - Hybrid - 1g", "1 g", 6499],
                    ["&Shine | Do Si Dos - Vape Cartridge - Indica - 1g", "1 g", 6499],
                    ["&Shine | Durban Poison - Vape Cartridge - Sativa - .5g", "0.5 g", 3999],
                ],
            },
        }],
        ["edina-canna", {
            menu: { url: "https://edinacanna.com/stores/edina-canna/products/flower", label: "View flower menu" },
            review: {
                category: "Flower", tax: "Tax status unavailable",
                firstChecked: "2026-12-13T02:16:15-06:00", lastChecked: "2026-12-13T03:29:43-06:00",
                rows: [
                    ["Mischief Cannabis · NCW Fog Dog Popcorn", "3.5 g", 2500],
                    ["Mischief Cannabis · NCW Mendo Breath Popcorn", "3.5 g", 2000],
                    ["Trailhead Cannabis Company · TCC Octane Mintz", "3.5 g", 3400],
                ],
            },
        }],
        ["chaska-creek-cannabis", {
            menu: { url: "https://rogue-gardener.dispensary.shop/rec/menu", label: "View store menu" },
            review: {
                category: "Flower", tax: "Tax status unavailable",
                firstChecked: "2026-12-13T02:05:30-06:00", lastChecked: "2026-12-13T12:13:17-06:00",
                rows: [
                    ["Minny Grown- BumperOG", "3.5 g", 4500],
                    ["Minny Grown- Citronella", "3.5 g", 4500],
                    ["Minny Grown- FrankenPine", "3.5 g", 4500],
                ],
            },
        }],
        ["legacy-cannabis-duluth", { menu: { url: "https://legacycannabisduluth.com/duluth/categories/flower", label: "View flower menu" } }],
        ["minnesota-canna", {
            menu: { url: "https://minnesotacanna.com/stores/minnesota-canna/products/flower", label: "View flower menu" },
            review: {
                category: "Flower", tax: "Tax status unavailable",
                firstChecked: "2026-12-13T02:16:23-06:00", lastChecked: "2026-12-13T03:29:51-06:00",
                rows: [
                    ["Mischief Cannabis · NCW Fog Dog Popcorn", "3.5 g", 2000],
                    ["Mischief Cannabis · NCW Mendo Breath Popcorn", "3.5 g", 2500],
                    ["MNL · SWF Candy Cigarette", "3.5 g", 3500],
                ],
            },
        }],
        ["grounded-gardens", { menu: { url: "https://shop.groundedgardensmn.com/dispensary/hutchinson-mn-55350-grounded-gardens/menu", label: "View store menu" } }],
        ["legacy-cannabis-1", {
            menu: { url: "https://legacycannabismn.com/minneapolis", label: "View store menu" },
            review: {
                category: "Concentrates", tax: "Tax status unavailable",
                firstChecked: "2026-12-13T02:10:15-06:00", lastChecked: "2026-12-13T03:29:33-06:00",
                rows: [
                    ["Bake's - 1g Hash -Diesel Dunks - Piatella Hash (H)", "1 g", 8000],
                    ["Northern Cultivators - 1g Live Rosin Rainbow Otter Pops (H)", "1 g", 8000],
                    ["Sappy Pappy - 1g Cured Resin - Sour Luxx (I/H)", "1 g", 6500],
                ],
            },
        }],
        ["5d-dispensary-llc", {
            menu: { url: "https://5ddispensary.com/shop/flower", label: "View flower menu" },
            review: {
                category: "Flower", tax: "Tax status unavailable",
                firstChecked: "2026-12-13T02:05:29-06:00", lastChecked: "2026-12-13T12:13:16-06:00",
                rows: [
                    ["Float Premium Flower - Candy Blues - 3.5g", "3.5 g", 6200],
                    ["Float Premium Flower - Green Diesel - 3.5g", "3.5 g", 6200],
                    ["Float Premium Flower - Lemon Fresh - 3.5g", "3.5 g", 6200],
                ],
            },
        }],
        ["hws-cannabis-company", { menu: { url: "https://sweede.io/dispensary/moose-lake-mn-55767-holistic-wellness-services/menu", label: "View store menu" } }],
        // Reviewed 2026-12-13. Never count outbound destinations as price feeds.
        ["anang-native-cannabis-co", { menu: { url: "https://weedmaps.com/dispensaries/anang-native-cannabis-co", label: "Menu on Weedmaps" } }],
        ["anang-tasting-lounge-dispensary", { menu: { url: "https://weedmaps.com/dispensaries/anang-tasting-lounge-dispensary", label: "Menu on Weedmaps" } }],
        ["anoka-cannabis-company", { menu: { url: "https://anokacannabis.com/menu", label: "View store menu" } }],
        ["cali-cannabis-dispensary-uptown", { menu: { url: "https://calimn.com/shop/", label: "View store menu" } }],
        ["canna-corners", { menu: { url: "https://shop.trf.cannacorners.com/", label: "View store menu" } }],
        ["deep-roots-dispensary-1", { menu: { url: "https://www.deeprootscannabismn.com/shop", label: "View store menu" } }],
        ["dna-dispensary", { menu: { url: "https://weedmaps.com/dispensaries/dna-dispensary", label: "Menu on Weedmaps" } }],
        ["grazzhopper", { menu: { url: "https://grazzhopper.com/store/", label: "View store menu" } }],
        ["green-box-cannabis", { menu: { url: "https://weedmaps.com/dispensaries/green-box-cannabis", label: "Menu on Weedmaps" } }],
        ["hometown-grown-dba-mn-roots", { menu: { url: "https://mnrootsdispensary.com/stores/mn-roots-crosslake", label: "View store menu" } }],
        ["huff-and-puff-smoke-shop", { menu: { url: "https://huffandpuffdispensarymn.com/shop", label: "View store menu" } }],
        ["lake-of-the-woods-cannabis-company", { menu: { url: "https://shop.lowcanco.com/shop/", label: "View store menu" } }],
        ["lake-superior-dispensary", { menu: { url: "https://weedmaps.com/Dispensaries/lake-superior-dispensary", label: "Menu on Weedmaps" } }],
        ["litt-dispensaries-llc", { menu: { url: "https://weedmaps.com/dispensaries/litt-dispensaries-llc", label: "Menu on Weedmaps" } }],
        ["mn-grass-hero", { menu: { url: "https://weedmaps.com/dispensaries/mn-grass-hero", label: "Menu on Weedmaps" } }],
        ["mn-roots-alexandria", { menu: { url: "https://mnrootsdispensary.com/stores/mn-roots-alexandria", label: "View store menu" } }],
        ["mn-roots-jenkins", { menu: { url: "https://mnrootsdispensary.com/stores/mn-roots-jenkins", label: "View store menu" } }],
        ["nativecare-1", { menu: { url: "https://weedmaps.com/dispensaries/nativecare-1", label: "Menu on Weedmaps" } }],
        ["pipestone-recreational-dispensary", { menu: { url: "https://weedmaps.com/dispensaries/pipestone-recreational-dispensary", label: "Menu on Weedmaps" } }],
        ["pot-mama-s", { menu: { url: "https://www.pot-mamas.com/mendota-menu", label: "View store menu" } }],
        ["the-stash-co", { menu: { url: "https://www.leafly.com/dispensary-info/the-stash-co----minnesota-/menu", label: "Menu on Leafly" } }],
        ["two-harbors-cannabis", { menu: { url: "https://weedmaps.com/dispensaries/two-harbors-cannabis", label: "Menu on Weedmaps" } }],
        ["waabigwan-mashkiki-1", { menu: { url: "https://waabigwan.com/menu/chanhassen", label: "View store menu" } }],
        ["waabigwan-mashkiki-saint-cloud", { menu: { url: "https://waabigwan.com/menu/saint-cloud", label: "View store menu" } }],
        ["watchtower-dispensary", { menu: { url: "https://shop.watchtowerdispensary.com/", label: "View store menu" } }],
        ["weed-wishes-company", { menu: { url: "https://weedwishesdispensary.com/store/", label: "View store menu" } }],
    ]);

    // Applied to both static pages and the interactive directory on every
    // build. Never change feed IDs or count one location under two names.
    const aliases = new Map([
        ['gopher-state-ganja-llc', 'mn-roots-alexandria'],
        ['hastings-consulting-llc', 'hometown-grown-dba-mn-roots'],
        ['green-grass-llc', 'high-fidelity'],
    ]);
    const corrections = {
        'litt-dispensaries-llc': { address:'14029 Round Lake Blvd NW, Andover, MN 55304', website:'https://www.littdispensaries.com/' },
        'canna-corners': { address:'321 Main Avenue North, Thief River Falls, MN 56701', website:'https://cannacorners.com/thief-river-falls/' },
        'mn-roots-jenkins': { address:'34212 Hwy 371, Jenkins, MN 56472' },
        'pot-mama-s': { address:'1155 Centre Pointe Dr, Suite 6, Mendota Heights, MN 55120' },
        'the-matchbox-dispensary': { website:'https://www.matchboxfarms.com/homemn' },
        'cloud-nine-farms-llc': { city:'Willmar', neighborhood:'Willmar' },
        'lake-of-the-woods-cannabis-company': {
            address:'Baudette, MN', lat:null, lng:null, phone:'', website:'https://lowcanco.com/contact-us/',
            listingNote:'The shop lists a different entrance from the directory. Confirm the pickup address directly with the shop.',
            locationPending:true,
        },
    };
    const pending = new Map([
        ['midway-cannabis', 'We’re checking the current business and menu at this address.'],
        ['mountain-sight-vision-llc', 'We haven’t confirmed a retail storefront at this address.'],
        ['cloud-nine-farms-llc', 'We haven’t confirmed an adult-use menu at this address.'],
        ['splitrock-farms-dispensary', 'We’re checking the current Champlin location. Confirm the address before visiting.'],
        ['fullmelt-factory', 'This address also appears under Splitrock Farms. We’re checking which listing is current.'],
    ]);
    function applyDirectory(catalog, now = Date.now()) {
        const byId = new Map(catalog.dispensaries.map(d => [d.id,d]));
        const priced = new Set();
        for (const p of catalog.products) for (const id of Object.keys(p.prices || {})) priced.add(id);
        for (const d of catalog.dispensaries) {
            if (Object.hasOwn(corrections, d.id)) Object.assign(d, corrections[d.id]);
            if (priced.has(d.id)) continue;
            const other = byId.get(aliases.get(d.id));
            if (other) {
                d.storeAlias = other.id;
                d.listingNote = 'This business is also listed as ' + other.name + ' at this address.';
            } else if (pending.has(d.id)) {
                d.listingNote = pending.get(d.id);
                d.place_pending = true;
                d.phone = d.website = '';
                d.google = null;
                d.tcc_score = null;
                d.verified = false;
                d.review_count = 0;
                d.features = [];
            } else if (d.id === 'lake-leaf-dispensary-1') {
                const closed = now >= Date.parse('2026-10-31T00:00:00-05:00') && now < Date.parse('2027-05-15T00:00:00-05:00');
                d.listingNote = closed ? 'Lake Leaf reports a seasonal closure in Isle through May 14, 2027.' :
                    'Confirm seasonal hours with Lake Leaf before visiting Isle.';
                d.seasonal = true;
            }
            if (d.storeAlias || d.seasonal || d.place_pending || d.locationPending) {
                d.hours = {weekday:'', weekend:'', note:d.seasonal ? 'Check seasonal hours' : 'Hours not yet verified'};
                d.omitFromMap = true;
            }
        }
        if (catalog.reviews) catalog.reviews = catalog.reviews.filter(r => !byId.get(r.dispensaryId)?.place_pending);
    }

    const sampleLifetime = 24 * 60 * 60 * 1000;
    const document = browser?.document;
    const priceFormatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    });
    const centralTime = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Chicago',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
    let expiryTimer;
    let request;
    let published;
    let disabled = new Set();
    const rendered = new WeakMap();
    const taxLabels = new Map([
        ['before tax', 'Before tax'],
        ['tax included', 'Tax included'],
        ['unknown', 'Tax status unavailable'],
    ]);

    const escapeCharacters = {
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    };

    function escapeHTML(value) {
        return value.replace(/[&<>"']/g, (character) => escapeCharacters[character]);
    }

    for (const { menu } of entries.values()) {
        Object.freeze(menu);
    }

    function get(slug) {
        return entries.get(slug)?.menu ?? null;
    }

    function html(slug) {
        const menu = get(slug);
        if (!menu) return '';

        return `<section class="tcc-store-menu" aria-label="Store menu">
    <a class="tcc-store-menu__action" data-action="outbound" rel="noopener nofollow" href="${escapeHTML(menu.url)}">${escapeHTML(menu.label)}</a>
    <p class="tcc-store-menu__detail">${menu.label.startsWith('Menu on ') ? 'This menu opens on another platform.' : 'This link opens an external menu.'} Confirm availability with the shop.</p>
    <div class="tcc-store-menu__prices" data-tcc-store-prices="${escapeHTML(slug)}" hidden></div>
</section>`;
    }

    function checkedAt(value) {
        const match = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}-(05|06):00$/.exec(value);
        if (!match) return NaN;

        const parsed = Date.parse(value);
        if (!Number.isFinite(parsed)) return NaN;

        // Date.parse can silently roll an invalid calendar day into the next month.
        const local = new Date(parsed - Number(match[1]) * 60 * 60 * 1000).toISOString();
        return local.slice(0, 19) === value.slice(0, 19) ? parsed : NaN;
    }

    function priceHTML(review, instant) {
        const timestamp = centralTime.format(instant);
        const items = review.rows.map(([name, size, cents]) => `
        <li class="tcc-store-menu__item">
            <span>${escapeHTML(name)}</span>
            <span class="tcc-store-menu__size">${escapeHTML(size)}</span>
            <strong class="tcc-store-menu__amount">${priceFormatter.format(cents / 100)}</strong>
        </li>`).join('');
        const source = review.source
            ? ` <a class="tcc-store-menu__source" href="${escapeHTML(review.source)}">Price source</a>`
            : '';

        return `<p class="tcc-store-menu__heading"><strong>Example prices</strong> <span>${escapeHTML(review.category)}</span></p>
    <p class="tcc-store-menu__detail"><time datetime="${escapeHTML(review.lastChecked)}">Checked ${escapeHTML(timestamp)} Central</time><span>${escapeHTML(review.tax)}</span></p>
    <ul class="tcc-store-menu__items" role="list">${items}
    </ul>
    <p class="tcc-store-menu__detail">Prices and availability may change.${source}</p>`;
    }

    function validText(value, maxLength) {
        return typeof value === 'string' && value.length <= maxLength &&
            value.trim().length > 0 && !/[\u0000-\u001f\u007f]/.test(value);
    }

    function importedPrices(slug, now) {
        const prices = Object.hasOwn(published?.shops ?? {}, slug) && published.shops[slug];
        if (!prices || prices.url !== get(slug)?.url || typeof prices.checkedAt !== 'string') return null;
        const instant = checkedAt(prices.checkedAt);
        const expires = instant + sampleLifetime;
        if (!Number.isFinite(instant) || instant > now || now >= expires ||
            !Array.isArray(prices.rows) || prices.rows.length > 200) return null;
        const rows = prices.rows.filter(row => row && validText(row.name, 180) &&
            validText(row.size, 80) && validText(row.category, 60) &&
            Number.isInteger(row.cents) && row.cents > 0 && row.cents <= 100000 &&
            taxLabels.has(row.tax));
        return rows.length ? { prices, rows, instant, expires } : null;
    }

    function importedHTML({ prices, rows, instant }) {
        const list = subset => `<ul class="tcc-store-menu__items" role="list">${subset.map(row => `
        <li class="tcc-store-menu__item tcc-store-menu__item--imported">
            <span>${escapeHTML(row.name)}</span>
            <span class="tcc-store-menu__size">${escapeHTML(row.size)} · ${escapeHTML(row.category)}</span>
            <strong class="tcc-store-menu__amount">${priceFormatter.format(row.cents / 100)}</strong>
            <span class="tcc-store-menu__tax">${taxLabels.get(row.tax)}</span>
        </li>`).join('')}</ul>`;
        const more = rows.slice(5);
        return `<p class="tcc-store-menu__heading"><strong>Partial store prices</strong></p>
    <p class="tcc-store-menu__detail"><time datetime="${escapeHTML(prices.checkedAt)}">Checked ${escapeHTML(centralTime.format(instant))} Central</time></p>
    ${list(rows.slice(0, 5))}
    ${more.length ? `<details class="tcc-store-menu__more"><summary>Show ${more.length} more ${more.length === 1 ? 'price' : 'prices'}</summary>${list(more)}</details>` : ''}
    <p class="tcc-store-menu__detail">Prices and availability may change. Check the store menu for the full selection.</p>`;
    }

    function targets() {
        return [...document.querySelectorAll('[data-tcc-store-prices]')].filter(placeholder => {
            const page = placeholder.closest?.('#page-dispensary-detail');
            if (!page) return true;
            const slug = placeholder.getAttribute('data-tcc-store-prices');
            const route = browser.location?.hash.match(/^#dispensary\/([a-z0-9-]+)(?:[/?#]|$)/);
            return page.classList.contains('active') && slug === route?.[1];
        });
    }

    function renderPrices() {
        if (!document) return;
        browser.clearTimeout(expiryTimer);
        let nextExpiry = Infinity;
        const now = Date.now();

        for (const placeholder of targets()) {
            const slug = placeholder.getAttribute('data-tcc-store-prices');
            const show = !disabled.has(slug) && published !== undefined;
            const imported = show ? importedPrices(slug, now) : null;
            const review = show ? entries.get(slug)?.review : null;
            const first = checkedAt(review?.firstChecked);
            const last = checkedAt(review?.lastChecked);
            const expires = last + sampleLifetime;
            const sample = first < last && last <= now && now < expires ? review : null;
            const current = imported?.prices ?? sample;
            if (!current) {
                placeholder.hidden = true;
                placeholder.textContent = '';
                rendered.delete(placeholder);
                continue;
            }

            if (placeholder.hidden || rendered.get(placeholder) !== current) {
                placeholder.innerHTML = imported ? importedHTML(imported) : priceHTML(sample, last);
                placeholder.hidden = false;
                rendered.set(placeholder, current);
            }
            nextExpiry = Math.min(nextExpiry, imported?.expires ?? expires);
        }

        if (Number.isFinite(nextExpiry)) {
            expiryTimer = browser.setTimeout(renderPrices, Math.max(0, nextExpiry - Date.now()));
        }
    }

    function refresh() {
        if (!document) return;
        if (typeof browser.fetch !== 'function') published = null;
        renderPrices();
        if (typeof browser.fetch !== 'function' || request ||
            !targets().some(target => get(target.getAttribute('data-tcc-store-prices')))) return;

        request = Promise.resolve().then(async () => {
            // An SPA navigation may have removed the shop before this task runs.
            if (!targets().some(target => get(target.getAttribute('data-tcc-store-prices')))) return;
            let timer;
            try {
                const responseBody = async () => {
                    const response = await browser.fetch('/store-prices.json', {
                        cache: 'no-store', credentials: 'omit',
                    });
                    return response.ok ? response.json() : null;
                };
                const timeout = new Promise(resolve => {
                    timer = browser.setTimeout(() => resolve(null), 5000);
                });
                const feed = await Promise.race([responseBody(), timeout]);
                if (!feed || feed.version !== 1 || !Array.isArray(feed.disabled) ||
                    !feed.shops || typeof feed.shops !== 'object' || Array.isArray(feed.shops)) return;
                disabled = new Set(feed.disabled.filter(slug => get(slug)));
                published = feed;
            } finally {
                browser.clearTimeout(timer);
            }
        }).catch(() => {}).finally(() => {
            request = null;
            published ??= null;
            renderPrices();
        });
    }

    if (document) {
        document.addEventListener('visibilitychange', refresh);
        browser.addEventListener('pageshow', refresh);
        browser.addEventListener('hashchange', renderPrices);
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', refresh, { once: true });
        } else {
            refresh();
        }
    }

    if (browser?.TCC?.dispensaries) applyDirectory(browser.TCC);
    return Object.freeze({ get, applyDirectory, ids: Object.freeze([...entries.keys()]), html, refresh });
});
