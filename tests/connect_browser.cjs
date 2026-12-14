// Offline browser test for the shop-specific Connect form and its Worker routes.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const puppeteer = require('puppeteer-core');
const menus = require('../js/store_menus');

const root = path.resolve(__dirname, '..');
const site = 'https://twincitycannabis.com';
const dashboard = 'https://dashboard.twincitycannabis.com';
const chrome = process.env.CHROME_PATH || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/usr/bin/google-chrome');
const shops = [
  'lucid-leaf-2', 'minne-organix', 'st-paul-cannabis', 'kodjo-s-dispensary', 'grounded-gardens',
  'hws-cannabis-company', '5d-dispensary-llc', 'green-2-go-dispensary', 'loonatixz-genetixz',
  'o-buds-llc', 'chaska-creek-cannabis', 'farmer-s-cannabis-company', 'pot-mama-s-edina',
];
const contentTypes = {
  '.html': 'text/html; charset=UTF-8', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg',
};
const contact = { name: 'Sample shop owner', email: 'connect-test@example.invalid' };
const csv = 'Name,Price\nTest product,12\n';

async function check(page, worker) {
  const kv = new Map();
  const env = { TCC_OVERRIDES: {
    async get(key, options) {
      const value = kv.get(key) ?? null;
      return options?.type === 'json' ? JSON.parse(value) : value;
    },
    async put(key, value) { kv.set(key, value); },
  } };
  const posts = [], errors = [];
  const multipart = new Map();
  let failNext = false;
  page.on('pageerror', error => errors.push(error.message));
  // CDP omits file bytes from multipart post data. Clone the browser's
  // request before sending it so the local Worker can read the actual file.
  await page.exposeFunction('captureMultipart', (type, bytes) => {
    multipart.set(type, Buffer.from(bytes));
  });
  await page.evaluateOnNewDocument(() => {
    const fetchRequest = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      if (!(init?.body instanceof FormData)) return fetchRequest(input, init);
      const request = new Request(input, init);
      await window.captureMultipart(request.headers.get('content-type'),
        Array.from(new Uint8Array(await request.clone().arrayBuffer())));
      return fetchRequest(request);
    };
  });

  async function route(request) {
    const url = new URL(request.url());
    const method = request.method();
    if (url.origin === site && method === 'GET') {
      const file = path.join(root, url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
      const contentType = contentTypes[path.extname(file)];
      if (file.startsWith(root + path.sep) && contentType && fs.existsSync(file)) {
        return request.respond({ status: 200, contentType, body: fs.readFileSync(file) });
      }
    }
    const post = { endpoint: url.pathname };
    if (method === 'POST') posts.push(post);
    if (url.origin !== dashboard || !['/contact', '/menu-upload'].includes(url.pathname)) {
      return request.abort();
    }
    const headers = request.headers();
    const init = { method, headers };
    if (method === 'POST') {
      const type = headers['content-type'];
      init.body = multipart.get(type) ?? request.postData() ?? await request.fetchPostData();
      multipart.delete(type);
      const wire = new Request(url, init);
      post.body = url.pathname === '/contact' ? await wire.json() : await wire.formData();
      if (failNext) {
        failNext = false;
        return request.respond({ status: 503, headers: { 'access-control-allow-origin': site },
          contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'Try again' }) });
      }
    }
    const response = await worker.fetch(new Request(url, init), env, {});
    return request.respond({ status: response.status, headers: Object.fromEntries(response.headers),
      body: await response.text() });
  }

  await page.setRequestInterception(true);
  page.on('request', request => route(request).catch(error => {
    errors.push(`${request.url()} ${error.message}`);
    return request.abort().catch(() => {});
  }));
  page.setDefaultTimeout(6000);
  await page.setViewport({ width: 390, height: 844 });
  const go = (slug = '') => page.goto(`${site}/connect/${slug ? '?shop=' + slug : ''}`);
  const visible = selector => page.waitForSelector(selector, { visible: true });
  const hidden = selector => page.waitForSelector(selector, { hidden: true });
  const read = selector => page.$eval(selector, el => el.textContent.trim());
  const checked = () => page.$eval('#consent', el => el.checked);
  const submit = async (result = '#receipt') => {
    await page.click('#submit');
    await visible(result);
  };
  const fillContact = async () => {
    await page.type('#name', contact.name);
    await page.type('#email', contact.email);
  };
  const verifyLead = (slug, consent, ...messageParts) => {
    const { endpoint, body } = posts.at(-1);
    assert.equal(endpoint, '/contact');
    const lead = JSON.parse(kv.get('index:leads')).at(-1);
    for (const record of [body, lead]) {
      assert.equal(record.dispensary_id, slug);
      assert.equal(record.menu_consent, consent);
      assert.equal(record.name, contact.name);
      assert.equal(record.email, contact.email);
      for (const part of messageParts) assert.ok(record.message.includes(part), `missing ${part}`);
    }
    return lead;
  };

  for (const slug of shops) {
    const html = fs.readFileSync(path.join(root, 'dispensaries', slug, 'index.html'), 'utf8');
    const store = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
    await go(slug);
    await visible('#request');
    assert.equal(await read('#shop-name'), slug === 'st-paul-cannabis' ? 'St. Paul Cannabis' : store.name, slug);
    const address = await read('#address');
    assert.ok(address.includes(store.address.streetAddress) && address.includes(store.address.addressLocality), slug);
    assert.equal(await page.$eval('#source', el => el.href), menus.get(slug).url, slug);
    assert.equal(await page.$eval('#dashboard', el => el.getAttribute('href')), `/#dashboard/${slug}`);
  }
  for (const slug of ['', 'missing-test-shop', 'lucid-leaf-2&shop=minne-organix']) {
    await go(slug);
    await visible('#picker');
    await hidden('#request');
  }
  assert.equal(posts.length, 0, 'opening Connect cannot submit a request');
  assert.equal(kv.size, 0);

  const [existing, uploadShop] = shops;
  await go(existing);
  await visible('#current');
  await fillContact();
  assert.equal(await checked(), false);
  await page.click('#consent');
  failNext = true;
  await submit('#error');
  await hidden('#receipt');
  assert.equal(kv.size, 0);
  await submit();
  assert.equal(posts.length, 2);
  assert.deepEqual(posts[0], posts[1]);
  verifyLead(existing, true, menus.get(existing).url);

  const chaska = 'chaska-creek-cannabis';
  const edited = 'https://menu.example.invalid/chaska';
  await go(chaska);
  await visible('#request');
  assert.equal(await page.$eval('#email', el => el.value), '');
  assert.equal(await checked(), false);
  await fillContact();
  await page.click('#consent');
  await page.click('#new-link');
  assert.equal(await checked(), false);
  await visible('#url');
  await page.type('#url', 'https://login:password@example.invalid/');
  await page.click('#consent');
  await page.type('#trading-name', 'Test');
  await page.click('#consent');
  await page.click('#submit');
  assert.equal(await page.$eval('#url', el => el.validity.customError), true);
  assert.equal(posts.length, 2);
  await page.$eval('#trading-name', el => { el.value = ''; });
  await page.$eval('#url', el => { el.value = ''; });
  await page.type('#url', edited);
  await page.click('#consent');
  assert.equal(await page.$eval('#trading-name', el => el.validity.valueMissing), true);
  await page.click('#submit');
  await page.waitForNetworkIdle({ idleTime: 100 });
  assert.equal(posts.length, 2);
  await page.type('#trading-name', 'Sample trading name');
  assert.equal(await checked(), false);
  await page.click('#consent');
  await submit();
  const lead = verifyLead(chaska, true, edited, 'Sample trading name');
  assert.ok(!lead.message.includes(menus.get(existing).url));

  await go(uploadShop);
  await visible('#request');
  await fillContact();
  await page.click('#provider');
  await page.type('#provider-name', 'Sample integration');
  await page.click('#consent');
  await submit();
  verifyLead(uploadShop, false, 'Sample integration');

  await go(uploadShop);
  await visible('#request');
  await fillContact();
  await page.click('#upload');
  await visible('#csv');
  await page.$eval('#csv', (input, contents) => {
    const files = new DataTransfer();
    files.items.add(new File([contents], 'test.csv', { type: 'text/csv' }));
    input.files = files.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, csv);
  await page.click('#extras summary');
  await page.type('#notes', 'Sample CSV notes');
  await page.click('#consent');
  await submit();
  const { endpoint, body } = posts.at(-1);
  assert.equal(endpoint, '/menu-upload');
  assert.equal(body.get('consent'), 'yes');
  assert.equal(body.get('slug'), uploadShop);
  assert.equal(body.get('contact'), contact.name);
  assert.equal(body.get('email'), contact.email);
  const [{ key }] = JSON.parse(kv.get('index:menu-uploads'));
  const stored = JSON.parse(kv.get(key));
  assert.equal(stored.filename, 'test.csv');
  assert.equal(stored.menu_text, csv);
  assert.ok(stored.notes.includes('Sample CSV notes'));
  assert.ok(stored.notes.includes('authorized to share this file'));
  assert.equal(posts.length, 5);
  assert.deepEqual(errors, []);
  console.log('PASS Connect prefill, picker, consent, error and retry, and local Worker submissions');
}

(async () => {
  const blocked = [];
  globalThis.fetch = async input => {
    blocked.push(String(input));
    throw new Error('Network requests are disabled for the local Worker');
  };
  const { default: worker } = await import('../cloudflare/worker.js');
  const browser = await puppeteer.launch({ executablePath: chrome, headless: true,
    args: ['--disable-background-networking', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND'] });
  try {
    await check(await browser.newPage(), worker);
    assert.deepEqual(blocked, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
