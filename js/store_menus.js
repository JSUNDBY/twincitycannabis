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
                firstChecked: "2026-12-13T02:05:31-06:00", lastChecked: "2026-12-13T03:29:24-06:00",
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
                firstChecked: "2026-12-13T02:05:30-06:00", lastChecked: "2026-12-13T03:29:23-06:00",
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
                firstChecked: "2026-12-13T02:05:30-06:00", lastChecked: "2026-12-13T03:29:25-06:00",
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
                firstChecked: "2026-12-13T02:06:46-06:00", lastChecked: "2026-12-13T03:29:19-06:00",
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
                firstChecked: "2026-12-13T02:06:46-06:00", lastChecked: "2026-12-13T03:29:21-06:00",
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
                firstChecked: "2026-12-13T02:05:31-06:00", lastChecked: "2026-12-13T03:29:27-06:00",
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
                firstChecked: "2026-12-13T02:05:31-06:00", lastChecked: "2026-12-13T03:29:26-06:00",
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
                firstChecked: "2026-12-13T02:05:32-06:00", lastChecked: "2026-12-13T03:29:26-06:00",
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
                firstChecked: "2026-12-13T02:05:30-06:00", lastChecked: "2026-12-13T03:29:16-06:00",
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
                firstChecked: "2026-12-13T02:05:29-06:00", lastChecked: "2026-12-13T03:29:16-06:00",
                rows: [
                    ["Float Premium Flower - Candy Blues - 3.5g", "3.5 g", 6200],
                    ["Float Premium Flower - Green Diesel - 3.5g", "3.5 g", 6200],
                    ["Float Premium Flower - Lemon Fresh - 3.5g", "3.5 g", 6200],
                ],
            },
        }],
        ["hws-cannabis-company", { menu: { url: "https://sweede.io/dispensary/moose-lake-mn-55767-holistic-wellness-services/menu", label: "View store menu" } }],
    ]);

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
    <a class="tcc-store-menu__action" href="${escapeHTML(menu.url)}">${escapeHTML(menu.label)}</a>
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

    function refresh() {
        if (!document) return;
        browser.clearTimeout(expiryTimer);
        let nextExpiry = Infinity;
        const now = Date.now();

        for (const placeholder of document.querySelectorAll('[data-tcc-store-prices]')) {
            const review = entries.get(placeholder.getAttribute('data-tcc-store-prices'))?.review;
            const first = checkedAt(review?.firstChecked);
            const last = checkedAt(review?.lastChecked);
            const expires = last + sampleLifetime;
            if (!Number.isFinite(first) || !Number.isFinite(last) || first >= last || last > now || now >= expires) {
                placeholder.hidden = true;
                placeholder.textContent = '';
                continue;
            }

            if (placeholder.hidden) {
                placeholder.innerHTML = priceHTML(review, last);
                placeholder.hidden = false;
            }
            nextExpiry = Math.min(nextExpiry, expires);
        }

        if (Number.isFinite(nextExpiry)) {
            expiryTimer = browser.setTimeout(refresh, Math.max(0, nextExpiry - Date.now()));
        }
    }

    if (document) {
        document.addEventListener('visibilitychange', refresh);
        browser.addEventListener('pageshow', refresh);
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', refresh, { once: true });
        } else {
            refresh();
        }
    }

    return Object.freeze({ get, ids: Object.freeze([...entries.keys()]), html, refresh });
});
