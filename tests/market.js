'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const market=require('../js/market');
const now=Date.parse('2026-12-13T01:25:00Z');
const latest='2026-12-13T01:11:57Z';
const older='2026-12-12T21:11:57Z';
const point={id:'ds001',name:'Example',category:'flower',brand:'Test',weight:'3.5g',thc:'20%',prices:{a:42,b:50,c:44,d:48}};
const fixture=()=>({dispensaries:['a','b','c','d'].map(id=>({id})),products:[structuredClone(point)],
  menuObserved:{a:latest,b:latest,c:latest,d:older},offerEvidence:{ds001:['a','b','d']}});
test('current comparisons require separate offer evidence for each shop and skip old menus',()=>{
 const t=fixture(), groups=market.comparisons(t,now);
 assert.deepEqual(groups[0].offers.map(o=>o.shop),['a','b']);
 assert.equal(market.pairs(groups)[0].diff,8);
 assert.equal(market.pairs(groups,new Set(['a'])).length,0);
 assert.equal(market.comparisons({...t,offerEvidence:{}},now).length,0);
 assert.equal(market.comparisons(t,now+48*3600000).length,0);
 t.products.push({...point,id:'ds002',prices:{b:60}});
 t.offerEvidence.ds002=['b'];
 assert.equal(market.comparisons(t,now).length,0);
});
test('store median requires three observations and averages both middle values',()=>{
 const t=fixture();assert.equal(market.storeMedians(t,now).length,0);
 for(const [i,v] of [40,43,80].entries()){
   const id='du'+i;t.products.push({...point,id,prices:{a:v}});t.offerEvidence[id]=['a'];
 }
 assert.deepEqual(market.storeMedians(t,now),[{shop:'a',price:42.5,count:4}]);
});
test('approved specials use calendar dates in Minnesota and preserve the reviewed source',()=>{
 const s={type:'happy-hour',id:'12',shop:'a',title:'Sample only',ends:'2026-12-12'};
 const feed=[s,{...s,shop:'unknown'},{...s,status:'pending'},{...s,ends:'2026-99-42'},{...s,type:'not-supported'}];
 const result=market.specials(feed,fixture().dispensaries,now);
 assert.equal(result.length,1);assert.equal(result[0].ownerPosted,true);
 assert.equal(market.specials(feed,fixture().dispensaries,Date.parse('2026-12-13T06:00:00Z')).length,0);
 assert.equal(market.specials([{...s,ends:'2026-06-05'}],fixture().dispensaries,Date.parse('2026-06-06T04:59:00Z')).length,1);
});
test('serialized evidence, index dates, city and dated deal pages agree with catalog',()=>{
 global.window={};require('../js/data.js');
 const home=fs.readFileSync('index.html','utf8');
 assert.equal((home.match(/<script>window\.TCC_NEW=/g)||[]).length,1);
 assert.equal((home.match(/id="tcc-index-history"/g)||[]).length,1);
 const source=JSON.parse(home.match(/id="tcc-index-history" type="application\/json">([^<]*)/)[1]);
 assert.ok(home.includes('js/data.js?v='+source.catalogVersion+'"'));
 const check=Date.parse(source.asOf)+1000;
 const t=require('../js/menu_coverage').prepareCatalog(window.TCC,check);
 t.offerEvidence=source.verified;
 const changes=market.changes(t,source,check),deals=market.asDeals(changes);
 assert.equal(changes.length,source.changes.length);
 assert.equal(market.changes(t,source,check+48*3600e3).length,0);
 const html=fs.readFileSync('weed-deals-twin-cities/index.html','utf8');
 assert.ok(html.includes('"numberOfItems":'+deals.length));
 const groups=market.comparisons(t,check);
 for (const [key,name] of [['minneapolis','Minneapolis'],['saint-paul','St. Paul']]){
  const doc=fs.readFileSync(key+'-cannabis-dispensaries/index.html','utf8');
  assert.ok(doc.includes('<title>Compare '+name+' Dispensaries'));
  assert.ok(doc.includes('href="/#home/'+key+'?view=compare"'));
  assert.ok(doc.includes('href="/#home/'+key+'?view=specials"'));
  assert.equal((doc.match(/rel="canonical"/g)||[]).length,1);
  assert.ok(doc.includes('class="cta" href="/#home/'+key+'?view=compare"'));
  const neighborhoods=[...doc.matchAll(/<h3>(.*?)<\/h3>/g)].map(m=>m[1]).join(' ');
  assert.doesNotMatch(neighborhoods,key==='minneapolis'?/Saint Paul|St\. Paul/:/Minneapolis/);
  const shops=new Set(t.dispensaries.filter(s=>market.cityKey(s.city)===key).map(d=>d.id));
  console.log(key,'shared',market.pairs(groups,shops).length,'changes',changes.filter(c=>shops.has(c.shop)).length);
 }
 console.log('verified offers',Object.values(source.verified).flat().length,'shared groups',groups.length,'changes',changes.length,'drops',deals.length);
});

test('local links on the main comparison and deal pages resolve to output files',()=>{
 for(const name of ['minneapolis-cannabis-dispensaries','saint-paul-cannabis-dispensaries',
                     'minnesota-cannabis-prices','weed-deals-twin-cities','new-cannabis-minnesota']) {
  const html=fs.readFileSync(name+'/index.html','utf8');
  for(const [,href] of html.matchAll(/<a\b[^>]*?\bhref="(\/(?!\/)[^"]*)"/gi)) {
   const file=new URL(href,'https://tcc.test').pathname.slice(1);
   assert.ok(fs.existsSync(file===''||file.endsWith('/')?file+'index.html':file),name+' → '+href);
  }
 }
});

test('a table cannot rank a partially checked package, even when two prices match',()=>{
 const t=fixture(), check=market.priceMatches(market.comparisons(t,now));
 assert.equal(check(point),false);
 const good={...point,prices:{a:42,b:50}};
 assert.equal(check(good),true);
 assert.equal(check({...good,prices:{a:39,b:50}}),false);
 assert.equal(check({...good,weight:'7g'}),false);
 assert.equal(check({...good,prices:{a:42}}),false);
 assert.equal(check({...good,id:'u123'}),false);
 assert.equal(market.priceMatches(market.comparisons(t,now+48*3600000))(good),false);
});

test('display titles hide terminal catalog codes without changing package identity',()=>{
 const item={name:'TRW Turtle Taffy 5778828260 | 3.5g',brand:'Trawa',weight:'3.5g'};
 assert.equal(market.displayName(item,true),'Turtle Taffy');
 assert.equal(market.displayName(item),'Turtle Taffy | 3.5g');
 assert.ok(item.name.includes('5778828260'));
 assert.equal(market.displayName({...item,weight:'7g'},true),'Turtle Taffy | 3.5g');
 assert.equal(market.displayName({name:'Avio Blue Zushi .5g Live Rosin',brand:'Avio',weight:'0.5 Grams'},true),'Blue Zushi Live Rosin');
 for(const name of ['Gorilla Glue #4','Blue 100mg','1:1 THC/CBD','Jack 1234567890mg','7 x 0.5g','1234567890']){
   assert.equal(market.displayName({name},true),name);
 }
});
