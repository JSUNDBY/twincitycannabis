// Same rules for the server-rendered index and browser. No user data here.
(function () {
'use strict';
const zone = 'America/Chicago';
const day = new Intl.DateTimeFormat('sv-SE', {timeZone:zone});
const date = new Intl.DateTimeFormat('en-US', {timeZone:zone, month:'short', day:'numeric'});
const money = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2});
const format = price => money.format(price);
const norm = x => String(x || '').trim().toLowerCase().replace(/\s+/g,' ');
const city = name => /^s(?:t\.?|aint) paul$/i.test(String(name || '').trim()) ? 'Saint Paul' : String(name || '').trim();
const cityKey = name => norm(city(name)).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const categories = {flower:'Flower','pre-roll':'Pre-rolls',edible:'Edibles',beverage:'Drinks',cartridge:'Vapes',concentrate:'Concentrates'};
const typeNames = {'percent-off':'Percentage off','dollar-off':'Dollars off','flash':'Flash sale',bogo:'BOGO','new-customer':'First visit','happy-hour':'Happy hour',veteran:'Veterans',loyalty:'Loyalty'};
const validPrice = n => typeof n === 'number' && Number.isFinite(n) && n > 0;
const fresh = (time, now) => time > 0 && time <= now && now - time < 48 * 3600e3;
const stable = p => !/^u\d/.test(p.id) && !/\dh\d*$/.test(p.id) && (p.menu_type || 'rec') === 'rec';
const groupKey = p => JSON.stringify([p.name,p.brand,p.category,p.weight,p.thc,p.cbd,p.menu_type || 'rec'].map(norm));
// Product identity, history and saved keys always use the full source text.
// Strip terminal catalog codes for display only. Keep meaningful numbers,
// pack sizes and variants. In cards the validated package size is on its own line.
function displayName(p, compact=false) {
  const original = String(p.name || '').trim();
  let name = original.replace(/\s+\d{9,14}(?=\s*(?:$|\|\s*[\d.]+\s*(?:mg|g|oz|grams?)\s*$))/i,'').trim();
  if (/^trawa$/i.test(p.brand || '')) name=name.replace(/^TRW\s+/i,'');
  if (compact) {
    const size=s=>String(s||'').trim().toLowerCase().replace(/grams?\b/g,'g').replace(/\s+/g,'');
    const unit = name.match(/\s*\|\s*([\d.]+\s*(?:g|mg|oz|grams?))\s*$/i);
    if (unit && size(unit[1])===size(p.weight)) name=name.slice(0,unit.index).trim();
    const prefix=String(p.brand||'').trim();
    if(prefix && name.toLowerCase().startsWith(prefix.toLowerCase()+' ')){
      name=name.slice(prefix.length).replace(/^[\s|–-]+/,'');
    }
    const repeated=name.match(/\s+((?:\d*\.)?\d+\s*(?:g|oz|grams?))\s+/i);
    if(repeated && size(repeated[1]).replace(/^\./,'0.')===size(p.weight)) name=name.replace(repeated[0],' ');
  }
  return name && /[a-z]/i.test(name) ? name : original;
}
function currentShops(catalog,now) {
  const shops = catalog.dispensaries.filter(s=>fresh(Date.parse(catalog.menuObserved?.[s.id] || ''),now));
  const latest = Math.max(0,...shops.filter(s=>!catalog.uploadedShops?.has(s.id)).map(s=>Date.parse(catalog.menuObserved[s.id])));
  return new Set(shops.filter(s=>Date.parse(catalog.menuObserved[s.id])===latest && !catalog.uploadedShops?.has(s.id)).map(s=>s.id));
}
function comparisons(catalog, now=Date.now(), evidence=catalog.offerEvidence) {
  const current = currentShops(catalog,now);
  const groups = new Map();
  for (const p of catalog.products) {
    if (!stable(p) || !norm(p.name) || !norm(p.brand) || /^(house|unknown|n\/a|generic)$/i.test(norm(p.brand))
        || !norm(p.weight) || /^(unknown|n\/a|each|unit|0g?)$/i.test(norm(p.weight)) || !categories[p.category]) continue;
    const key = groupKey(p);
    if (!groups.has(key)) groups.set(key, {p,by:new Map()});
    const g = groups.get(key);
    for (const [shop,price] of Object.entries(p.prices || {})) {
      if (!current.has(shop) || !validPrice(price) || !evidence?.[p.id]?.includes(shop)) continue;
      const prior=g.by.get(shop);
      // Conflicting duplicate prices at one store make that store ambiguous.
      if (prior === undefined) g.by.set(shop,{shop,price,id:p.id});
      else if (!prior || prior.price!==price) g.by.set(shop,null);
    }
  }
  return [...groups.values()].map(g=>({p:g.p, offers:[...g.by.values()].filter(Boolean).sort((a,b)=>a.price-b.price || a.shop.localeCompare(b.shop))})).filter(g=>g.offers.length>1);
}
function pairs(groups,ids) {
  const result=[];
  for (const g of groups) {
    const offers=ids ? g.offers.filter(o=>ids.has(o.shop)) : g.offers;
    if (offers.length<2) continue;
    const low=offers[0], high=offers.at(-1);
    if (high.price>low.price*2.5 || high.price>500) continue;
    result.push({p:g.p,offers,low,high,diff:Math.round((high.price-low.price)*100)/100});
  }
  return result.sort((a,b)=>Number(b.diff>0)-Number(a.diff>0) || b.offers.length-a.offers.length || b.diff-a.diff || a.p.name.localeCompare(b.p.name));
}
// A store's typical eighth is a separate measure from an identical-item
// comparison. Require three or more verified adult-use listings per store.
function eighths(catalog,now=Date.now()) {
  const values=new Map(), current=currentShops(catalog,now);
  for (const p of catalog.products) {
    if (!stable(p) || p.category!=='flower' || !/^(?:3\.5\s*(?:g|grams?)|1\/8\s*oz)$/i.test(norm(p.weight))) continue;
    for (const shop of catalog.offerEvidence?.[p.id]||[]) {
      const price=p.prices?.[shop];
      if (!current.has(shop)||!validPrice(price)) continue;
      if(!values.has(shop))values.set(shop,[]);
      values.get(shop).push(price);
    }
  }
  return values;
}
function median(v) {
  if (!v.length) return null;
  const sorted=[...v].sort((a,b)=>a-b);
  const half=Math.floor(sorted.length/2);
  return sorted.length%2?sorted[half]:Math.round((sorted[half-1]+sorted[half])*50)/100;
}
function storeMedians(catalog,now=Date.now()) {
  const result=[];
  for(const [shop,v] of eighths(catalog,now)) {
    if(v.length>=3)result.push({shop,price:median(v),count:v.length});
  }
  return result.sort((a,b)=>a.price-b.price || a.shop.localeCompare(b.shop));
}
function changes(catalog,source,now=Date.now()) {
  if (!source || !Array.isArray(source.changes) || !fresh(Date.parse(source.asOf),now)) return [];
  const current=currentShops(catalog,now);
  const products=new Map(catalog.products.map(p=>[p.id,p]));
  const valid=[];
  for (const row of source.changes) {
    const p=products.get(row.id);
    if (!p || !source.verified?.[row.id]?.includes(row.shop) || !stable(p) || !current.has(row.shop) || !validPrice(row.current) || !validPrice(row.previous)
        || p.prices?.[row.shop]!==row.current || row.previous===row.current
        || Date.parse(catalog.menuObserved[row.shop])!==Date.parse(row.checkedAt)
        || !(Date.parse(row.previousAt)<Date.parse(row.changedAt) && Date.parse(row.changedAt)<=Date.parse(row.checkedAt))) continue;
    valid.push({...row,p,diff:Math.round((row.current-row.previous)*100)/100});
  }
  return valid.sort((a,b)=>a.diff-b.diff || a.p.name.localeCompare(b.p.name));
}
function asDeals(rows) {
  return rows.filter(r=>r.diff < 0).map(r=>({
    id:'change-'+r.shop+'-'+r.id, type:'price-drop', productId:r.id, dispensaryId:r.shop,
    title:displayName(r.p), originalPrice:r.previous, salePrice:r.current,
    discount:Math.round(-r.diff/r.previous*100), checkedAt:r.checkedAt, changedAt:r.changedAt,
    details:`${r.p.brand} · ${r.p.weight} · Lower price first seen ${date.format(new Date(r.changedAt))}`,
  }));
}
function specials(feed,shops,now=Date.now()) {
  if (!Array.isArray(feed)) throw Error('Invalid shop specials response');
  const today=day.format(now);
  const ids=new Set(shops.map(s=>s.id));
  return feed.filter(x=>x && ids.has(x.shop) && Object.hasOwn(typeNames,x.type) && x.title?.trim?.() &&
    (x.status===undefined || x.status==='approved') && (!x.starts || x.starts<=today) &&
    /^\d{4}-\d\d-\d\d$/.test(x.ends) && Number.isFinite(Date.parse(x.ends)) &&
    new Date(x.ends).toISOString().slice(0,10)===x.ends && x.ends>=today)
    .map(x=>({id:'od-'+x.id,dispensaryId:x.shop,type:x.type,title:x.title,details:x.details || '',expires:x.ends,ownerPosted:true}))
    .sort((a,b)=>a.expires.localeCompare(b.expires));
}
// A legacy detail table presents every row in product.prices. Only rank it
// when every displayed price belongs to the same checked package comparison.
function priceMatches(groups) {
  const checked = new Map(pairs(groups).map(({p,offers})=>
    [groupKey(p), new Map(offers.map(o=>[o.shop,o.price]))]));
  return product=>{
    if (!stable(product)) return false;
    const prices = Object.entries(product.prices || {});
    const offers = checked.get(groupKey(product));
    return prices.length>1 && !!offers && prices.every(([id,value])=>offers.get(id)===value);
  };
}
const api={displayName,priceMatches,eighths,median,storeMedians,day,date,format,city,cityKey,categories,typeNames,comparisons,pairs,changes,asDeals,specials,currentShops};
if (typeof module !== 'undefined' && module.exports) module.exports=api;
else {
  window.TCCMarket=api;
  const data=document.getElementById('tcc-index-history');
  try {api.history=JSON.parse(data?.textContent || '{}');} catch (_) {api.history={};}
  const asset = document.querySelector('script[src^="js/data.js"]');
  const version = asset && new URL(asset.src,location.href).searchParams.get('v');
  // Never join an archive payload to a catalog with recycled product IDs.
  if (!version || api.history.catalogVersion !== version) api.history={};
  window.TCC.offerEvidence=api.history.verified||{};
  const update=()=>{
    api.moves=changes(window.TCC,api.history);
    window.TCC.deals=asDeals(api.moves);
  };
  update();
  const expire=()=>{
    if (!api.history.asOf || fresh(Date.parse(api.history.asOf),Date.now())) return;
    api.history={};
    window.TCC.offerEvidence={};
    update();
    window.dispatchEvent(new Event('tcc-index-expired'));
  };
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)expire();});
  setInterval(expire,60000);
}
})();
