(function () {
    'use strict';

    const staleAfter = 48 * 60 * 60 * 1000; // Same age as menu_coverage.js.
    const timestamp = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Chicago', month: 'short', day: 'numeric', year: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
    });
    const number = new Intl.NumberFormat('en-US');
    const categoryLabels = new Map([
        ['flower', 'Flower'], ['pre-roll', 'Pre-rolls'], ['cartridge', 'Cartridges'],
        ['edible', 'Edibles'], ['concentrate', 'Concentrates'], ['topical', 'Topicals'],
        ['tincture', 'Tinctures'], ['beverage', 'Beverages'],
    ]);

    function menuSnapshot(shop, catalog, now) {
        const categories = new Map();
        let count = 0;
        let held = false;
        for (const product of catalog.products) {
            if (!(product.prices?.[shop.id] > 0)) continue;
            count++;
            const label = categoryLabels.get(product.category) || 'Other';
            categories.set(label, (categories.get(label) || 0) + 1);
            // The publish gate marks rows restored from a prior menu h, h2, etc.
            if (/\dh\d*$/.test(product.id)) held = true;
        }

        const seen = Date.parse(catalog.menuObserved?.[shop.id] || '');
        const observed = count && seen > 0 && seen <= now ? seen : null;
        if (observed && !catalog.uploadedShops?.has(shop.id)) {
            held ||= Object.entries(catalog.menuObserved).some(([id, stamp]) =>
                !catalog.uploadedShops?.has(id) && Date.parse(stamp) <= now && Date.parse(stamp) > observed);
        }
        const stale = observed !== null && now - observed >= staleAfter;
        let status = { text: 'Recently observed', tone: 'current' };
        if (!count && typeof window !== 'undefined' && window.TCCStoreMenus?.get(shop.id)) {
            status = { text: 'Store menu linked · Awaiting full price data', tone:'neutral' };
        } else if (!count) status = { text: 'No prices listed', tone: 'attention' };
        else if (held) status = { text: 'Earlier prices retained', tone: 'attention' };
        else if (stale) status = { text: 'Older snapshot', tone: 'attention' };
        else if (observed === null) status = { text: 'Check date unavailable', tone: 'neutral' };

        return {
            count, observed, status, held,
            categories: [...categories].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
        };
    }

    function activitySummary(shop, stats, loading, menu) {
        if (loading) return ['Checking activity', 'Loading the last seven days of listing activity.'];
        const week = !stats?.dispensary_id || stats.dispensary_id === shop.id ? stats?.last_7_days : null;
        const counts = ['view', 'outbound', 'menu_open', 'nearby_menu'].map(key => {
            const value = week?.[key];
            return Number.isSafeInteger(value) && value >= 0 ? value : null;
        });
        const [views, website, menuClicks, nearby] = counts;
        if (nearby > 0 && !menu.count) {
            return ['Nearby menus drew clicks', 'Visitors used the nearby menu link from this listing’s empty menu section.'];
        }
        if (menuClicks > 0) {
            return ['Your menu drew clicks', 'Visitors used the link to explore your full menu on Twin City Cannabis.'];
        }
        if (nearby > 0) {
            return ['Nearby menus drew clicks', 'The nearby menu link in your listing’s empty menu section recorded clicks this week.'];
        }
        if (website > 0) {
            return ['Outbound clicks recorded', 'Visitors followed an external link associated with this listing.'];
        }
        if (views > 0) {
            return ['Your listing was viewed', menuClicks === 0
                ? 'Zero menu clicks were recorded for this period.'
                : 'The menu-click count is unavailable for this period.'];
        }
        if (counts.every(value => value === 0)) {
            return ['No activity recorded', 'All four listing metrics report zero for this period.'];
        }
        return ['Activity unavailable', 'A complete activity report isn’t available for this period.'];
    }

    function nextAction(shop, menu) {
        const id = encodeURIComponent(shop.id);
        if (!menu.count) {
            return {
                title: 'Get your prices on the listing',
                description: 'Send a current menu for review so shoppers can compare prices here.',
                label: 'Share your menu',
                href: `#menu-upload?slug=${id}`,
            };
        }
        if (menu.held || menu.status.tone === 'attention') {
            return {
                title: 'Refresh the prices shoppers see',
                description: 'Send your latest menu for review to help us update this snapshot.',
                label: 'Share an updated menu',
                href: `#menu-upload?slug=${id}`,
            };
        }
        return {
            title: 'Check your public menu',
            description: 'Compare the prices on your Twin City Cannabis listing with your current menu.',
            label: 'View your listing',
            href: `#dispensary/${id}`,
        };
    }

    function renderOwnerInsights({ shop, catalog, stats, verified = false, loading = false, now = Date.now() }) {
        const container = document.getElementById('dash-owner-insights');
        if (!container) return;
        const menu = menuSnapshot(shop, catalog, now);
        const [activityTitle, activityDetail] = activitySummary(shop, stats, loading, menu);
        const action = nextAction(shop, menu);
        const menuDate = menu.observed === null
            ? (menu.held ? 'Check date unavailable' : '')
            : `<time datetime="${new Date(menu.observed).toISOString()}">${timestamp.format(menu.observed)}</time>`;
        const categories = menu.categories.slice(0, 3);

        // Keep the live region and action link mounted while stats and owner access resolve.
        if (!container.firstElementChild) container.innerHTML = `
            <section class="owner-report" aria-labelledby="owner-report-title">
                <header class="owner-report-header">
                    <h2 id="owner-report-title">Owner report</h2>
                    <span class="owner-report-verified" hidden>Owner access active</span>
                </header>
                <div class="owner-report-main">
                    <div class="owner-report-menu">
                        <h3>Menu coverage</h3>
                        <div class="owner-report-menu-data"></div>
                    </div>
                    <div class="owner-report-activity">
                        <h3>Listing activity <span>Last 7 days</span></h3>
                        <div class="owner-report-reading" role="status"></div>
                        <p class="owner-report-note">Activity reflects actions recorded with analytics consent.</p>
                    </div>
                </div>
                <div class="owner-report-action">
                    <div>
                        <h3></h3>
                        <p></p>
                    </div>
                    <a class="owner-report-link"><span></span> <span aria-hidden="true">&rarr;</span></a>
                </div>
            </section>`;
        container.querySelector('.owner-report-verified').hidden = verified !== true;
        container.querySelector('.owner-report-menu-data').innerHTML = `
            <p class="owner-report-total"><strong>${number.format(menu.count)}</strong> priced ${menu.count === 1 ? 'listing' : 'listings'} on TCC</p>
            <div class="owner-report-observed">
                <span class="owner-report-status" data-tone="${menu.status.tone}">${menu.status.text}</span>
                ${menuDate}
            </div>
            ${categories.length ? `
                <ul class="owner-report-categories" role="list" aria-label="Largest menu categories by number of priced listings">
                    ${categories.map(([label, count]) => `
                        <li>
                            <span>${label}</span>
                            <span class="owner-report-track" aria-hidden="true">
                                <span style="width:${100 * count / categories[0][1]}%"></span>
                            </span>
                            <strong>${number.format(count)}</strong>
                        </li>
                    `).join('')}
                </ul>` : ''}`;
        const reading = container.querySelector('.owner-report-reading');
        if (reading.firstElementChild?.textContent !== activityTitle || reading.lastElementChild?.textContent !== activityDetail) {
            reading.innerHTML = `<p class="owner-report-signal">${activityTitle}</p><p>${activityDetail}</p>`;
        }
        container.querySelector('.owner-report-action h3').textContent = action.title;
        container.querySelector('.owner-report-action p').textContent = action.description;
        const link = container.querySelector('.owner-report-link');
        link.href = action.href;
        link.firstElementChild.textContent = action.label;
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = { menuSnapshot, activitySummary, nextAction };
    } else {
        window.renderOwnerInsights = renderOwnerInsights;
    }
})();
