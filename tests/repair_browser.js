// Offline browser regression test. Serve the actual build from memory, stub the
// Worker, and reject every other request. No forms or analytics leave Chrome.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const puppeteer = require('puppeteer-core');
const root = path.resolve(__dirname, '..');
const host = 'https://tcc.test';
const screenshots = process.env.TCC_SCREENSHOTS;
const chrome = process.env.CHROME_PATH || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/usr/bin/google-chrome');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function check(browser) {
  const page = await browser.newPage();
  await page.setViewport({width: 390, height: 844, deviceScaleFactor: 1});
  await page.emulateMediaFeatures([{name:'prefers-color-scheme',value:'light'},{name:'prefers-reduced-motion',value:'reduce'}]);
  const errors = [], events = [], requests = [];
  let mailOK = false, accept = false;
  let tiersReady;
  const noMenu = '4-north', claimed = 'unanimous-cannabis', free = 'mary-jane-hut';
  // Replay the catalog in its observed window even after its 48h cutoff.
  const data=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/id="tcc-index-history" type="application\/json">([^<]*)/);
  const observedAt=Date.parse(JSON.parse(data[1]).asOf);
  await page.evaluateOnNewDocument(at=>{Date.now=()=>at+1000;},observedAt);
  page.on('pageerror', e => errors.push(e.message));
  await page.setRequestInterception(true);
  page.on('request', async r => {
    const u = new URL(r.url());
    if (u.origin === host && r.method() === 'GET') {
      const file = path.join(root, u.pathname, u.pathname.endsWith('/') ? 'index.html' : '');
      const type = { '.svg':'image/svg+xml', '.css':'text/css', '.html':'text/html; charset=UTF-8', '.js':'text/javascript', '.png':'image/png', '.webp':'image/webp' }[path.extname(file)];
      if (file.startsWith(root + path.sep) && type && fs.existsSync(file)) {
        return r.respond({status:200,contentType:type,body:fs.readFileSync(file)});
      }
    }
    if (u.hostname !== 'dashboard.twincitycannabis.com') return r.abort();
    const headers = {'access-control-allow-origin':host,'access-control-allow-headers':'Content-Type, Authorization','access-control-allow-methods':'POST, GET, OPTIONS'};
    const json = (data,status=200) => r.respond({status,headers,contentType:'application/json',body:JSON.stringify(data)});
    if (r.method() === 'OPTIONS') return json({});
    const api = u.pathname;
    if (api === '/overrides') {
      if (tiersReady) {
        await tiersReady;
        return json({[claimed]:{tier:'platinum',claimed:true}});
      }
      return json({ [claimed]:{claimed:true,tier:'premium'}, [free]:{claimed:true} });
    }
    if (api === '/stats/list') return json({shops:[]});
    if (api.startsWith('/stats/')) return json({last_7_days:{view:24,outbound:3,menu_open:7,nearby_menu:2},series_30d:[]});
    if (api === '/checkins/public') return json([]);
    if (api === '/deals/owner') return json([
      {shop:claimed,id:'today',title:'Fixture special',type:'happy-hour',details:'Sample terms',ends:'2099-01-01'},
      {shop:claimed,id:'old',title:'Expired',type:'happy-hour',ends:'2000-01-01'},
    ]);
    if (api === '/deal') {
      requests.push({api,data:JSON.parse(r.postData())});
      return json({ok:true,confirm_sent_to:'t***@example.invalid'});
    }
    if (api === '/owner/verify') {
      if (r.headers().authorization==='Bearer '+ 'a'.repeat(32) && u.searchParams.get('shop')===claimed)
        return json({ok:true,shop:claimed,pilot:true,tier:'premium'});
      return json({ok:false},403);
    }
    if (['/track','/owner/link','/contact'].includes(api)) {
      const data = JSON.parse(r.postData() || '{}');
      if (api === '/track') { events.push(data); return json({ok:true}); }
      requests.push({api,data});
      if (api === '/owner/link') return mailOK ? json({ok:true,sent_to:'a***@example.invalid'}) : json({ok:false,message:'Delivery failed. Try again.'},503);
      return accept ? json({ok:true}) : json({ok:false,message:'Could not save request.'},503);
    }
    return json({});
  });
  page.setDefaultTimeout(6000);
  const go = route => page.goto(host + route,{waitUntil:'domcontentloaded'});
  const visible = sel => page.waitForSelector(sel,{visible:true});
  const read = sel => page.$eval(sel,el=>el.textContent.trim());
  const width = async label => {
    const w=await page.evaluate(()=>[document.documentElement.scrollWidth,window.innerWidth]);
    assert.ok(w[0]<=w[1]+1, label+' horizontal overflow '+w);
  };
  const shot = async name => {
    if (!screenshots) return;
    await wait(450);
    await page.screenshot({path:path.join(screenshots,name+'.png')});
  };
  const has = (id,event) => assert.ok(events.some(e=>e.id===id && e.event===event), 'missing event '+id+' '+event);
  try {
    await go('/dispensaries/'+noMenu+'/');
    await visible('.cg-no');
    assert.equal(events.length,0);
    await page.click('.cg-no');
    await go('/dispensaries/'+noMenu+'/');
    assert.equal(events.length,0);
    await page.evaluate(()=>window.siteConsent.open());
    await page.click('.cg-yes');
    await wait(80);
    has(noMenu,'view');
    console.log('PASS no shop events before opt-in or after decline');
    assert.equal(await page.$('[data-action="menu_open"]'),null);
    assert.doesNotMatch(await page.title(), /Today.s Menu/);
    await width('Missing menu');
    await shot('no-menu-mobile');
    await page.click('[data-action="nearby_menu"]');
    await visible('[data-action="menu_open"]');
    assert.notEqual(new URL(page.url()).pathname, '/dispensaries/'+noMenu+'/');
    has(noMenu,'nearby_menu');
    await go('/dispensaries/'+claimed+'/');
    await visible('#specials-list');
    assert.match(await read('#specials-list'),/Fixture special/);
    assert.doesNotMatch(await read('#specials-list'),/Expired/);
    await width('Shop page');
    await shot('menu-mobile');
    await page.setViewport({width:1280,height:900});
    await shot('menu-desktop');
    await page.click('[data-action="menu_open"]');
    await visible('#tcc-age-yes');
    await page.click('#tcc-age-yes');
    await visible('#detail-products .product-card');
    assert.equal(new URL(page.url()).hash, '#dispensary/'+claimed);
    assert.equal(await page.$eval('#tcc-nav-items .night-owner', a=>a.textContent.trim()), 'List your shop');
    assert.doesNotMatch(await page.$eval('#tcc-nav-items', e=>e.textContent), /\p{Extended_Pictographic}/u);
    assert.match(await read('#detail-product-count'),/menu as of/);
    has(claimed,'menu_open');
    console.log('PASS shop, nearby menus, age gate, interactive visitor route and event attribution');
    // Follow a real generated menu link. Hold the tier response until the
    // product is visible to reproduce the delayed reset to the catalog.
    await go('/dispensaries/'+claimed+'/');
    const productLink = 'table a[href^="/#compare/"]';
    const item = await page.$eval(productLink, a => ({
      title: a.textContent.trim(), hash: a.hash,
      price: Number(a.closest('tr').querySelector('.price').textContent.replace('$','')),
    }));
    let releaseTiers;
    tiersReady = new Promise(resolve => { releaseTiers = resolve; });
    await Promise.all([
      page.waitForNavigation({waitUntil:'domcontentloaded'}),
      page.click(productLink),
    ]);
    await visible('#compare-mode-header');
    assert.equal(await read('#compare-mode-title'),item.title);
    const shopLink = '#compare-content .compare-table a[href="#dispensary/'+claimed+'"]';
    const selected = await visible(shopLink);
    await selected.focus();
    releaseTiers();
    await page.waitForFunction(shop=>window.TCC.getDispensary(shop).tier==='platinum',{},claimed);
    tiersReady = null;
    assert.equal(new URL(page.url()).hash,item.hash);
    assert.equal(await page.$eval('#compare-mode-header', el=>el.offsetHeight>0),true,'product stayed visible after tier update');
    assert.equal(await read('#compare-mode-title'),item.title);
    assert.equal(await selected.evaluate(a=>a===document.activeElement),true,'shop link kept focus');
    const row = await selected.evaluate(a=>a.closest('tr').innerText);
    assert.match(row,/Platinum Partner/i);
    assert.equal(await selected.evaluate(a=>Number(a.closest('tr').cells[1].textContent.replace('$',''))),item.price);
    // A query suffix must also survive navigation and price-index expiry.
    await page.evaluate(hash => { location.hash = hash + '?from=menu'; },item.hash);
    await page.waitForFunction(() => location.hash.endsWith('?from=menu'));
    await page.evaluate(() => window.dispatchEvent(new Event('tcc-index-expired')));
    await visible(shopLink);
    assert.equal(await read('#compare-mode-title'),item.title);
    console.log('PASS selected product, shop, price and focus survive a late tier refresh');

    await page.click('#compare-mode-header .browse-back-link');
    await visible('#browse-search-input');
    const next = await page.evaluate(() => {
      const input = document.getElementById('browse-search-input');
      input.value = 'pending search';
      input.dispatchEvent(new Event('input', {bubbles:true}));
      document.querySelector('#browse-grid .product-card').click();
      return location.hash;
    });
    await visible('#compare-content .compare-table');
    await wait(300); // Let the 200 ms search debounce run.
    assert.equal(new URL(page.url()).hash,next);
    await visible('#compare-content .compare-table');
    console.log('PASS pending search cannot overwrite a product click');

    await go('/dispensaries/'+noMenu+'/');
    await shot('no-menu-desktop');
    await page.setViewport({width:375,height:812});
    await page.click('[data-action="claim_start"]');
    await visible('#dash-preview-banner [data-dashboard-contact]');
    assert.equal(await read('#dash-name'),'4 North');
    assert.equal(await page.$eval('#dash-owner-access',e=>e.hidden),true);
    await page.click('#dash-preview-banner [data-dashboard-contact]');
    const field = name=>'#dash-contact-form [name='+name+']';
    await visible(field('name'));
    await width('Claim form');
    assert.equal(await read('#dash-claim-title'),'Claim 4 North');
    assert.equal(await page.$eval(field('menu_consent'),e=>e.checked),false);
    await page.type(field('name'),'Sample Owner');
    await page.type(field('menu_url'),'https://example.invalid/menu');
    await page.type(field('email'),'local@example.invalid');
    await page.click('#dash-contact-submit');
    await visible('#dash-contact-error');
    assert.equal(requests.at(-1).data.menu_consent,false);
    assert.ok(!events.some(e=>e.event==='claim_submit'));
    accept=true;
    await page.click(field('menu_consent'));
    await page.click('#dash-contact-submit');
    await visible('#dash-contact-success');
    assert.equal(requests.at(-1).data.dispensary,'4 North');
    assert.equal(requests.at(-1).data.dispensary_id,noMenu);
    assert.equal(requests.at(-1).data.menu_consent,true);
    assert.ok(requests.at(-1).data.message.includes('https://example.invalid/menu'));
    await wait(90);
    has(noMenu,'claim_start');has(noMenu,'claim_submit');
    console.log('PASS shop-bound claim, consent, rejection, retry and submission counters');
    await go('/#dashboard/'+free);
    await visible('#dash-owner-link-btn');
    await page.waitForFunction(()=>document.getElementById('dash-views').textContent==='24');
    assert.equal(await read('#dash-menu-opens'),'7');
    assert.equal(await read('#dash-nearby'),'2');
    await width('Free owner');
    await page.click('#dash-owner-link-btn');
    await page.waitForFunction(()=>document.getElementById('dash-owner-link-msg').textContent.includes('failed'));
    assert.ok(!events.some(e=>e.event==='owner_access_request'));
    mailOK=true;
    await page.click('#dash-owner-link-btn');
    await page.waitForFunction(()=>document.getElementById('dash-owner-link-msg').textContent.includes('a***'));
    assert.equal(requests.at(-1).data.shop,free);
    await page.click('#dash-menu-upload-link');
    await visible('#menu-upload-slug');
    assert.equal(await page.$eval('#menu-upload-slug',e=>e.value),free);
    has(free,'owner_access_request');
    await go('/#dashboard/'+claimed);
    await visible('#dash-owner-link-btn');
    assert.equal(await read('#dash-name'),'Unanimous Cannabis');
    assert.equal(await read('#dash-owner-link-msg'),'');
    await go('/#dashboard/'+noMenu);
    await visible('#dash-preview-banner [data-dashboard-contact]');
    assert.equal(await page.$eval('#dash-special-section',e=>e.hidden),true);
    assert.equal(await page.$eval(field('email'),e=>e.value),'');
    assert.equal(await page.$eval(field('menu_consent'),e=>e.checked),false);
    console.log('PASS free owner, failed and successful link request, upload selection, paid preview, cross-shop reset');
    await go('/#dispensary/'+free);
    await visible('#detail-products .empty-menu-state');
    assert.match(await page.$eval('#detail-products a[target]',a=>a.href), /weedmaps\.com/);
    assert.equal(await page.$eval('#detail-intelligence',e=>getComputedStyle(e).display),'none');
    await go('/#home');
    await visible('#hero-stat-dispensaries');
    const summary = await page.evaluate(()=>[document.querySelector('#hero-stat-dispensaries').textContent,document.querySelector('#announce-disp-count').textContent,document.querySelector('#hero-stat-products').textContent,document.querySelector('.fresh-ts').textContent]);
    assert.ok(summary[3].includes('Latest menu check'));
    console.log('PASS app menu status, listing counts, timestamp',summary);
    await go('/minneapolis-cannabis-dispensaries/');
    await width('Minneapolis');
    const compareLink='a[href="/#home/minneapolis?view=compare"]';
    await visible(compareLink);
    await page.click(compareLink);
    const tab=k=>'[data-mx-tab="'+k+'"]';
    await visible('#mx-rows .mx-record summary');
    assert.equal(await page.$eval('#mx-city',e=>e.value),'minneapolis');
    assert.match(await read('#mx-count'),/shared items/);
    if (await page.$('[data-show-medians]')) {
      await page.click('[data-show-medians]');
      assert.equal(await page.$eval('#mx-median-list',e=>e.open),true);
      await width('Shop medians');
    }
    await page.click(tab('changes'));
    await visible('#mx-rows .mx-record summary');
    await page.click('#mx-rows .mx-record summary');
    await visible('#mx-rows details[open] .mx-trace');
    assert.equal(await page.$$eval('#mx-rows details[open] .mx-reading',els=>els.length),2);
    assert.match(await read('#mx-rows details[open] .mx-trace'),/Checked/);
    assert.doesNotMatch(await read('#mx-rows'),/\b\d{10}\b/);
    await width('Observation history');
    const save='#mx-rows .mx-save[data-save-item]';
    const id=await page.$eval(save,el=>el.dataset.saveItem);
    await page.click(save);
    await page.click(tab('saved'));
    await visible(save);
    assert.equal(await page.$eval(save,el=>el.dataset.saveItem),id);
    await page.select('#mx-city','all');
    await page.select('#mx-city','minneapolis');
    await go('/#home');
    await page.reload({waitUntil:'domcontentloaded'});
    await visible('#mx-city');
    assert.equal(await page.$eval('#mx-city',e=>e.value),'minneapolis');
    await page.click(tab('saved'));
    await visible(save);
    assert.equal(await page.$eval(save,el=>el.dataset.saveItem),id);
    assert.match(await read('#mx-rows'),/Latest menu/);
    await page.select('#mx-city','all');
    await page.click(tab('specials'));
    await visible('#mx-rows .mx-special');
    assert.match(await read('#mx-rows'),/Fixture special/);
    console.log('PASS city link, comparison, observations, local preference and saved product across reload');
    await go('/#deals/specials');
    await visible('#deals-list .deal-card');
    assert.equal(await page.$$eval('#deals-list .deal-card',els=>els.length),1);
    await page.select('#deals-type','bogo');
    assert.match(await read('#deals-list'),/No matching/);
    await page.select('#deals-type','happy-hour');
    await page.select('#deals-city','all');
    assert.doesNotMatch(await read('#deals-list'),/Expired/);
    await width('Specials');
    await page.click('#deals-list .deal-card');
    await visible('#detail-deals .deal-card');
    assert.match(await read('#detail-deals'),/Fixture special/);
    await go('/#deals/price-drop');
    await visible('#deals-list .deal-card');
    assert.doesNotMatch(await read('#deals-list'),/Fixture special/);
    assert.match(await read('#deals-list'),/Observed price drop/);
    await width('Price drops');
    await page.click('#deals-list .deal-card');
    await visible('#compare-content .night-history .mx-change-line');
    assert.match(page.url(), /#compare\//);
    assert.ok(await page.$eval('.night-history',e=>e.getBoundingClientRect().top<innerHeight));
    await width('Price history from a drop');
    await page.setViewport({width:1280,height:900});
    await go('/#dashboard/'+claimed);
    await visible('#dash-owner-insights');
    await page.waitForFunction(()=>document.querySelector('#dash-owner-insights').textContent.includes('Your menu drew clicks'));
    await page.click('#dash-submit-special');
    await visible('#dash-special-form [name=title]');
    await page.type('#dash-special-form [name=title]','Fixture submission');
    await page.click('#dash-special-form button[type=submit]');
    await visible('#dash-special-success-msg');
    assert.match(await read('#dash-special-success-msg'),/inbox/);
    assert.equal(requests.at(-1).data.shop,claimed);
    await width('Owner activity');
    console.log('PASS specials, filters, expiration, shop details, price drops, owner report and mock submission');
    assert.equal(await page.$('#dash-private-menu'),null);
    await go('/#dashboard/'+claimed+'/owner/'+'a'.repeat(32));
    await visible('#dash-private-menu');
    assert.equal(await page.$eval('#dash-private-menu',e=>e.getAttribute('href')),'/owner-menu/?shop='+claimed);
    await go('/#dashboard/'+free);
    await visible('#dash-owner-link-btn');
    assert.equal(await page.$('#dash-private-menu'),null);
    console.log('PASS private pilot link is limited to the enrolled verified shop');
    await go('/#compare/'+id);
    await visible('#compare-content .mx-change-line');
    assert.match(await read('#compare-content .mx-change-line'),/→/);
    await width('Product history');
    await go('/weed-deals-twin-cities/');
    await page.setViewport({width:375,height:812});
    await visible('[aria-label="Recorded price changes"]');
    await width('Deals landing page');
    await go('/#home/all');
    await visible('#mx-city');
    await page.evaluate(()=>{const later=Date.parse(TCCMarket.history.asOf)+49*3600e3;Date.now=()=>later;document.dispatchEvent(new Event('visibilitychange'));});
    assert.equal(await page.evaluate(()=>TCCMarket.moves.length),0);
    await page.click(tab('saved'));
    assert.match(await read('#mx-rows'),/No current price match/);
    console.log('PASS stale comparisons expire while saved products remain');
    assert.deepEqual(errors,[]);
  } catch (e) {
    console.error('At',page.url(),'page errors',errors,'events',events.map(e=>e.event));
    await shot('failure');
    throw e;
  } finally {await page.close();}
}

(async()=>{
  const b=await puppeteer.launch({executablePath:chrome,headless:true,args:['--disable-background-networking']});
  try {await check(b);} finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
