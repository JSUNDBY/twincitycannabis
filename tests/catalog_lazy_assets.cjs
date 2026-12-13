const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const path = require('node:path');
const puppeteer = require('puppeteer-core');

const repo = path.resolve(__dirname, '..');
const mockSite = 'http://catalog.test';
const leafletMock = `
window.mapCalls = [];
window.L = {
    map(id) {
        if (!document.querySelector('link[href$="leaflet.css"]').sheet) throw new Error('Missing Leaflet stylesheet');
        const el = document.getElementById(id);
        if (!el.getClientRects().length) throw new Error('Hidden map initialized');
        window.mapCalls.push(id);
        el.dataset.mockMap = 'ready';
        return {
            setView() { return this; },
            fitBounds() {},
            remove() { delete el.dataset.mockMap; },
            getZoom() { return 7; },
            getBounds() { return { getNorth: () => 48, contains: () => true }; },
            on() {},
            invalidateSize() {},
            attributionControl: { setPrefix() {} },
        };
    },
    tileLayer: () => ({ addTo() {} }),
    layerGroup: () => ({ addTo: map => map }),
    marker: item,
    circleMarker: item,
    circle: item,
    divIcon: x => x,
};
function item() {
    return {
        addTo() { return this; },
        bindPopup() {},
        on() {},
    };
}`;
const chartMock = `
window.chartCalls = [];
window.Chart = class {
    constructor(el, config) {
        if (!el.getClientRects().length) throw new Error('Hidden chart initialized');
        if (el.dataset.mockChart) throw new Error('Chart was not destroyed');
        this.el = el;
        el.dataset.mockChart = 'ready';
        chartCalls.push(config.data.datasets[0].data);
    }
    destroy() {
        delete this.el.dataset.mockChart;
        chartCalls.push('destroyed');
    }
};`;
const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css' };
const idle = (ms = 220) => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    const browser = await puppeteer.launch({
        executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        args: ['--host-resolver-rules=MAP * ~NOTFOUND', '--disable-background-networking'],
    });
    try {
        async function open(hash, {width = 1280, block = [], delay = {}, views = 20} = {}) {
            const page = await browser.newPage();
            page.setDefaultTimeout(7500);
            await page.setViewport({ width, height: 900 });
            await page.setBypassServiceWorker(true);
            await page.setRequestInterception(true);
            await page.evaluateOnNewDocument(() => {
                localStorage.setItem('tcc-age-confirmed', '1');
                Object.defineProperty(navigator, 'serviceWorker', { value: undefined });
            });
            const requests = [];
            const errors = [];
            page.on('pageerror', error => errors.push(error.message));
            page.on('request', async req => {
                const url = new URL(req.url());
                const asset = url.pathname.split('/').at(-1);
                if (url.hostname === 'unpkg.com' || url.hostname === 'cdn.jsdelivr.net') {
                    requests.push(asset);
                    if (delay[asset]) await idle(delay[asset]);
                    if (block.includes(asset)) return req.abort();
                    const body = { 'leaflet.css': '#map-page-canvas{--mock-loaded:1}',
                        'leaflet.js': leafletMock, 'chart.umd.min.js': chartMock }[asset];
                    return req.respond({
                        status: 200, headers: { 'access-control-allow-origin': '*' },
                        contentType: mime[path.extname(asset)], body,
                    });
                }
                if (url.pathname.startsWith('/stats/')) {
                    return req.respond({
                        status: 200, headers: { 'access-control-allow-origin': '*' },
                        contentType: 'application/json',
                        body: JSON.stringify({ last_7_days: { view: views }, series_30d: [{ date: '2026-12-01', view: views }] }),
                    });
                }
                if (url.origin !== mockSite) return req.abort();
                const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
                const type = mime[path.extname(file)];
                const local = path.join(repo, file);
                if (!type || !existsSync(local)) return req.respond({ status: 404 });
                return req.respond({
                    status: 200, contentType: type,
                    body: readFileSync(local),
                });
            });
            const href = mockSite + '/#' + hash;
            await page.goto(href, { waitUntil: 'domcontentloaded' });
            return { page, requests, errors };
        }
        async function go(page, hash, pageId = hash.split('/')[0]) {
            await page.evaluate(hash => { location.hash = hash; }, hash);
            await page.waitForSelector('#page-' + pageId + '.active');
        }
        const mapAssets = ['leaflet.css', 'leaflet.js'];
        const chartAsset = 'chart.umd.min.js';
        {
            const {page, requests, errors} = await open('home');
            await page.waitForSelector('#page-home.active');
            await go(page, 'compare');
            await go(page, 'deals');
            await go(page, 'learn');
            await idle();
            assert.deepEqual(requests, []);
            assert.deepEqual(errors, []);
            console.log('Home, Compare, Deals, and Learn request 0 optional assets.');
            await page.close();
        }
        {
            const {page, requests, errors} = await open('dispensaries', {width:390});
            await idle();
            assert.deepEqual(requests, []);
            await page.click('.disp-view-btn[data-view="map"]');
            await page.waitForSelector('#dispensary-map[data-mock-map="ready"]');
            await go(page, 'map');
            await page.waitForSelector('#map-page-canvas[data-mock-map="ready"]');
            await page.waitForSelector('.map-page-list-item');
            assert.deepEqual(requests.sort(), mapAssets);
            assert.deepEqual(errors, []);
            console.log('Mobile list does not fetch Leaflet. Both mobile maps share one stylesheet and one script.');
            await page.close();
        }
        for (const hash of ['map', 'dispensaries']) {
            const {page, requests, errors} = await open(hash);
            await page.waitForSelector(hash === 'map' ? '#map-page-canvas[data-mock-map="ready"]' : '#dispensary-map[data-mock-map="ready"]');
            assert.deepEqual(requests.sort(), mapAssets);
            assert.deepEqual(errors, []);
            await page.close();
        }
        console.log('Direct links to Map and desktop Dispensaries initialize only after Leaflet CSS and JS load.');
        {
            const {page, requests, errors} = await open('map', {block: ['leaflet.css']});
            await page.waitForSelector('#map-page-canvas [role="status"] a[href="#dispensaries"]');
            await page.click('#map-page-canvas [role="status"] a');
            await page.waitForSelector('#page-dispensaries.active #dispensary-list .dispensary-card');
            assert.equal(requests.filter(url => url === 'leaflet.js').length, 1);
            assert.deepEqual(errors, []);
            console.log('Map fallback links to working dispensary cards when Leaflet CSS fails. Successful JS is reused on retry.');
            await page.close();
        }
        {
            const {page, requests, errors} = await open('map', {delay: {'leaflet.js': 700}});
            await go(page, 'home');
            await idle(800);
            assert.equal(await page.evaluate(() => mapCalls.length), 0);
            await go(page, 'map');
            await page.waitForSelector('#map-page-canvas[data-mock-map="ready"]');
            assert.deepEqual(requests.sort(), mapAssets);
            assert.deepEqual(errors, []);
            console.log('Deferred Map completion skips hidden maps and reuses the assets on return.');
            await page.close();
        }
        {
            const {page, requests, errors} = await open('dashboard', { views: 2 });
            await page.waitForSelector('#dash-traffic-empty:not([hidden])');
            assert.deepEqual(requests, []);
            assert.deepEqual(errors, []);
            console.log('Dashboard with insufficient traffic shows its empty state and requests 0 optional assets.');
            await page.close();
        }
        {
            const {page, requests, errors} = await open('dashboard', {delay: {[chartAsset]: 700}});
            await page.waitForFunction(asset => [...document.scripts].some(script => script.src.endsWith(asset)), {}, chartAsset);
            await go(page, 'home');
            await idle(800);
            assert.deepEqual(await page.evaluate(() => chartCalls), []);
            await go(page, 'dashboard');
            await page.waitForSelector('#dash-traffic-chart[data-mock-chart="ready"]');
            await go(page, 'home');
            await go(page, 'dashboard');
            await page.waitForSelector('#dash-traffic-chart[data-mock-chart="ready"]');
            assert.deepEqual(await page.evaluate(() => chartCalls), [[20], 'destroyed', [20]]);
            assert.deepEqual(requests, [chartAsset]);
            assert.deepEqual(errors, []);
            console.log('Dashboard Chart.js loads once for adequate data, skips stale renders and destroys the chart before returning.');
            await page.close();
        }
        {
            const {page, requests, errors} = await open('dashboard', {block: [chartAsset]});
            await page.waitForSelector('#dash-traffic-empty:not([hidden])');
            assert.match(await page.$eval('#dash-traffic-empty', el => el.textContent), /chart couldn’t load/);
            assert.equal(await page.$eval('#dash-views', el => el.textContent), '20');
            assert.deepEqual(requests, [chartAsset]);
            assert.deepEqual(errors, []);
            console.log('Chart.js failure leaves the real traffic totals visible.');
            await page.close();
        }
    } finally {
        await browser.close();
    }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
