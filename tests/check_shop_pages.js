// Run after scripts/build_seo.js. Compare the actual HTML to the *app*
// filter so disagreement between the visitor routes fails this check.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { menuCoverage, prepareCatalog } = require('../js/menu_coverage');
const read = name => fs.readFileSync(path.resolve(__dirname, '..', name), 'utf8');
global.window = {};
require('../js/data.js');
const data = prepareCatalog(window.TCC);
const app = read('js/app.js');
const start = app.indexOf('const ACCESSORY_RE = new RegExp([');
const end = app.indexOf('// Prune TCC.products on load', start);
assert.ok(start >= 0 && end > start, 'App filter not found');
const filter = new Function(app.slice(start, end) + '\nreturn isRealCannabisProduct;')();
const { menus, products, label } = menuCoverage(data, filter);
const storeMenus = require('../js/store_menus');
const directory = read('dispensaries/index.html');
const home = read('index.html');
const sitemap = read('sitemap.xml');
let nearby = 0, previous = 0, empty = 0, alternatives = 0;
const listings = data.dispensaries.length;
assert.ok(directory.includes(listings + ' shops listed, ' + menus.size + ' with prices.'));
if (label) assert.ok(directory.includes(label) && home.includes(label), 'Wrong latest menu time');
for (const {id} of data.dispensaries) {
  const url = '/dispensaries/' + id + '/';
  const html = read('.' + url + 'index.html');
  const check = (condition, message) => assert.ok(condition, id + ' ' + message);
  check(directory.includes('href="' + url + '"') && sitemap.includes('twincitycannabis.com' + url + '</loc>'), 'missing discovery link');
  check(html.includes('data-action="claim_start" href="/#dashboard/' + id + '"'), 'claim must keep shop');
  check(html.includes('var slug = "' + id + '";'), 'shop attribution');
  const menu = menus.get(id);
  if (menu) {
    check(html.includes('data-action="menu_open" href="/#dispensary/' + id + '"'), 'visitor must get menu');
    check(html.includes('class="menu-summary">' + menu.count.toLocaleString('en-US') + (menu.count === 1 ? ' product' : ' products') + ' with prices'), 'app and static count disagree');
    if (menu.label) check(html.includes(menu.label), 'wrong timestamp');
    if (menu.previous || menu.stale) {
      check(html.includes('Last known menu') && html.includes('Prices may have changed.'), 'old menu without disclosure');
      previous++;
    }
    continue;
  }
  empty++;
  check(!html.includes('data-action="menu_open"') && !/<title>[^<]*Today.s Menu/i.test(html), 'false menu promise');
  const direct = storeMenus.get(id);
  if (direct) {
    check(html.includes(storeMenus.html(id)) && html.includes('/js/store_menus.js?v='), 'wrong store link or missing script');
    check(!html.includes('No prices listed here yet') && !html.includes('Example prices'), 'stale or contradictory example markup');
  } else {
    check(html.includes('No prices listed here yet') && html.includes('class="shop-link"'), 'missing next step');
  }
  const ids = [...html.matchAll(/data-action="nearby_menu" href="\/dispensaries\/([^/]+)\/"/g)].map(m=>m[1]);
  if (ids.length) alternatives++;
  check(new Set(ids).size === ids.length, 'duplicate nearby destination');
  for (const target of ids) {
    check(target !== id && menus.has(target) && !menus.get(target).stale, 'invalid nearby shop ' + target);
    nearby++;
  }
}
console.log('PASS listing pages', {listings, products, priced: menus.size, previous, empty, alternatives, nearby});
