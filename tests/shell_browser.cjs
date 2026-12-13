// Real Chromium Cache Storage test on an isolated origin. The harness registers
// the app worker without running any analytics or loading external resources.
const assert=require('node:assert/strict');
const {createServer}=require('node:http');
const {readFileSync,existsSync}=require('node:fs');
const {join,extname}=require('node:path');
const {once}=require('node:events');
const puppeteer=require('puppeteer-core');
const root=join(__dirname,'..');
const html=readFileSync(join(root,'index.html'),'utf8');
const assets=Array.from(html.matchAll(/(?:href|src)="((?:css|js)\/[^"]+\?v=[a-z0-9]+)"/g),a=>'/'+a[1]);
const requests=[];
const server=createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1');
  requests.push(url.pathname+url.search);
  if(url.pathname==='/test'){
    res.writeHead(200,{'Content-Type':'text/html'});
    res.end('<title>Cache test</title>');return;
  }
  if(url.pathname==='/owner-menu/'){res.writeHead(200,{'Content-Type':'text/plain'});res.end('private');return;}
  const file=url.pathname==='/'?'index.html':url.pathname.slice(1);
  const src=join(root,file);
  if(!/^(index\.html|sw\.js|consent\.js|(?:img|js|css)\/[\w.-]+|og-image\.png)$/.test(file)||!existsSync(src)){
    res.writeHead(404);res.end();return;
  }
  const mime={'.webp':'image/webp','.svg':'image/svg+xml','.js':'text/javascript','.css':'text/css','.png':'image/png','.html':'text/html'};
  res.writeHead(200,{'Content-Type':mime[extname(file)]});res.end(readFileSync(src));
});
(async()=>{
  let browser;
  try{
    server.listen(0,'127.0.0.1');await once(server,'listening');
    browser=await puppeteer.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
    const p=await browser.newPage();
    p.setDefaultTimeout(5000);
    const base='http://127.0.0.1:'+server.address().port;
    await p.goto(base+'/test');
    await p.evaluate(async()=>{await navigator.serviceWorker.register('/sw.js');});
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
    const keys=await p.evaluate(async()=>[...(await (await caches.open('tcc-shell-v10')).keys())].map(r=>r.url));
    assert.ok(assets.length>=10);
    assert.ok(keys.includes(base+'/img/twin-cities-dusk-mobile.webp'), 'offline welcome art');
    for(const a of assets)assert.ok(keys.includes(base+a),a);
    assert.deepEqual(requests.filter(x=>x.startsWith('/js/data.js')),assets.filter(x=>x.startsWith('/js/data.js')));
    await p.evaluate(async()=>{await (await fetch('/owner-menu/')).text();});
    assert.equal(await p.evaluate(async()=>!!await caches.match('/owner-menu/')),false);
    // Disconnect the HTTP listener to ensure no network response can mask a miss.
    server.close();server.closeAllConnections();
    const offline=await p.evaluate(async assets=>{
      const page=await fetch('/',{headers:{Accept:'text/html'}});
      return {index:(await page.text()).length,sizes:await Promise.all(assets.map(async path=>(await (await fetch(path)).arrayBuffer()).byteLength))};
    },assets);
    assert.equal(offline.index,html.length);
    assert.deepEqual(offline.sizes,assets.map(a=>readFileSync(join(root,a.split('?')[0])).length));
    console.log('PASS Chrome service worker, offline homepage and '+assets.length+' versioned assets, one catalog request, private page not cached');
  }finally{
    if(browser)await browser.close();
    if(server.listening)server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
