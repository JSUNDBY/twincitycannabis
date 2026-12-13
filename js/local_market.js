// The selected city stays in this browser. Coordinates are used once and discarded.
(function () {
'use strict';
function start() {
  const t = window.TCC, m = window.TCCMarket, saved = window.TCCSaved;
  const byId = id => document.getElementById(id);
  if (!m || !t || !byId('mx-city')) return;
  const esc = x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cash=m.format, date=x=>m.date.format(new Date(x));
  const places = new Map(t.dispensaries.map(s=>[s.id,s]));
  const shop = id=>places.get(id);
  const url = id=>'#dispensary/'+encodeURIComponent(id);
  const specialsLink = id=>`<a href="${url(id)}/deals">${esc(shop(id)?.name)}<span aria-hidden="true"> →</span></a>`;
  const shopLink = id=>`<a href="${url(id)}">${esc(shop(id)?.name)}<span aria-hidden="true"> →</span></a>`;
  const label = p=>[p.brand,String(p.weight||'').replace(/\s*grams?\b/i,'g')].filter(Boolean).join(' · ');
  const cityTitle = n=>n==='Saint Paul'?'St. Paul':n;
  const select=byId('mx-city'), cat=byId('mx-category'), rows=byId('mx-rows');
  const cities = new Map(t.dispensaries.filter(d=>d.city).map(d=>[m.cityKey(d.city),m.city(d.city)]));
  cities.delete('');
  const options = [...cities].sort((a,b)=>a[1].localeCompare(b[1])).map(([key,name])=>`<option value="${esc(key)}">${esc(cityTitle(name))}</option>`).join('');
  select.insertAdjacentHTML('beforeend',options);
  byId('deals-city').insertAdjacentHTML('beforeend',options);
  for (const [k,n] of Object.entries(m.categories)) cat.add(new Option(n,k));
  for (const [k,n] of Object.entries(m.typeNames)) byId('deals-type').add(new Option(n,k));
  const cache='tcc.price-city.v1';
  const getCity = () => {try{return localStorage.getItem(cache);}catch{return null;}};
  const routeCity = () => /^#home\/([\w-]+)/.exec(location.hash)?.[1];
  const validCity = c => c==='all'||cities.has(c);
  const first=routeCity() || getCity();
  select.value=validCity(first)?first:'all';
  const routeTab=()=>/^#home\/[\w-]+\?view=(compare|changes|menus|specials|saved)$/.exec(location.hash)?.[1];
  let tab=routeTab()||'changes', count=5, feature=0;
  let groups=m.comparisons(t), medians=m.storeMedians(t);
  let current=m.currentShops(t,Date.now());
  // Store-hosted menus are a separate visitor route. They never enter the price index.
  const directMenus = (window.TCCStoreMenus?.ids || []).map(shop).filter(Boolean)
    .filter(d => !t.getProductsForDispensary(d.id).length)
    .sort((a,b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name));
  const allProducts=new Map(t.products.map(p=>[p.id,p]));
  let local=new Set(), pairs=[], moves=[], specials=[], typical=[];
  const cityName=()=>cityTitle(cities.get(select.value)) || 'Minnesota';
  const savedButton=(id,name)=>{
    if (!saved?.canSave(id)) return '';
    const on=saved.has(id);
    return `<button type="button" class="mx-save" data-save-item="${esc(id)}" aria-label="${on?'Remove':'Save'} ${esc(name)}" aria-pressed="${on}"><svg aria-hidden="true" viewBox="0 0 22 22" width="16" height="16" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8"><path d="M5 3h12v16l-6-4-6 4z" stroke-linejoin="round"/></svg><span>${on?'Saved':'Save'}</span></button>`;
  };
  const prices=(offers,limit)=>offers.slice(0,limit).map((o,i)=>
    `<div class="mx-offer"><span>${shopLink(o.shop)}</span><i aria-hidden="true"><b style="width:${Math.round(100*o.price/offers.at(-1).price)}%"></b></i><strong>${cash(o.price)}</strong></div>`).join('');
  function syncLocal(){
    local=new Set(t.dispensaries.filter(s=>select.value==='all'||m.cityKey(s.city)===select.value).map(d=>d.id));
    pairs=m.pairs(groups,local);
    typical=medians.filter(r=>local.has(r.shop));
    moves=m.moves.filter(x=>local.has(x.shop));
    specials=(window.__ownerDeals||[]).filter(d=>local.has(d.dispensaryId)&&d.expires>=m.day.format(Date.now()));
  }
  function highlight(){
    const panel=byId('mx-feature');
    const choose=pairs.filter(x=>x.diff>0);
    const pool=(choose.length?choose:pairs).slice(0,12);
    const medianFirst=choose.length===0 && typical.length>=2;
    const slide=feature%(pool.length+(medianFirst?1:0)||1);
    const item=pool[slide-(medianFirst?1:0)];
    if(medianFirst&&slide===0){
      panel.innerHTML=`<div class="mx-spread"><span class="mx-eyebrow">${esc(cityName())} · Shop medians</span>${pool.length?'<button class="mx-next" aria-label="Show next comparison">Next →</button>':''}</div>
        <h2>What does an eighth cost?</h2>
        <p class="mx-label">3.5g flower · ${typical.length>4?'4 of ':''}${typical.length} shops · Different products</p>
        <div class="mx-bars">${prices(typical.slice(0,4),4)}</div>
        <div class="mx-spread mx-bottom"><span>At least 3 listings per shop</span><button type="button" class="mx-next" data-show-medians>Compare all →</button></div>`;
      return;
    }
    const menus=[...local].filter(id=>current.has(id));
    if (!item){
      panel.innerHTML=`<p class="mx-eyebrow">${esc(cityName())} · Menu coverage</p><h2>${menus.length} recent ${menus.length===1?'menu':'menus'}</h2><p>We haven’t confirmed the same package at two shops here.</p><div class="mx-shoplist">${[...local].slice(0,3).map(shopLink).join('')}</div><button class="mx-all">Compare across Minnesota →</button>`;
      return;
    }
    const {p,offers,diff}=item;
    const shown=offers.length>5?[...offers.slice(0,3),offers.at(-1)]:offers;
    panel.innerHTML=`<div class="mx-spread"><span class="mx-eyebrow">${esc(cityName())} · Same item</span><button class="mx-next" aria-label="Show next comparison" ${pool.length<2&&!medianFirst?'hidden':''}>Next <span aria-hidden="true">→</span></button></div>
      <h2>${esc(m.displayName(p,true))}</h2><p class="mx-label">${esc(label(p))} · ${shown.length<offers.length ? shown.length+' of ' : ''}${offers.length} shops</p>
      <div class="mx-bars">${prices(shown,5)}</div>
      <div class="mx-spread mx-bottom"><span>${diff>0?`<strong>${cash(diff)}</strong> price difference`:'Same listed price'} <small>· listed</small></span>${savedButton(item.low.id,m.displayName(p,true))}</div>`;
  }
  // A short, labeled comparison keeps gaps in observations out of the graphic.
  function detailMove(r) {
    const length=Math.max(r.previous,r.current);
    const bar=(amount,when)=>`<div class="mx-reading"><time datetime="${esc(when)}">${date(when)}</time><span aria-hidden="true"><i style="width:${(amount/length*100).toFixed(1)}%"></i></span><b>${cash(amount)}</b></div>`;
    return `<div class="mx-trace">
      <div class="mx-receipt" aria-label="Price history">${bar(r.previous,r.previousAt)}${bar(r.current,r.changedAt)}</div>
      <div class="mx-check"><span>Checked ${date(r.checkedAt)}</span><a href="${url(r.shop)}">View shop <span aria-hidden="true">→</span></a></div>
    </div>`;
  }
  const glyphs={
    flower:'<path d="M12 21v-5m0 1C8 18 4 16 2 13c3-.5 5 .1 7 1-2-2-4-5-4-8 3 1 5 3 6 6-.6-4-.4-7 1-10 1.5 3 1.6 6 1 10 1-3 3-5 6-6 0 3-2 6-4 8 2-1 4-1.5 7-1-2 3-6 5-10 4Z"/>',
    cartridge:'<path d="m5 16 10-11 4 4L8 20zM14 6l4 4m-8 1 4 4m2-9 2-3 3 3-3 2M5 16l-2 4 1 1 4-1"/>',
    edible:'<path d="M20 9a4 4 0 0 1-5-5A9 9 0 1 0 20 9Z"/><path d="M8 10h1m3 5h1m-6 0h1m6-5h1"/>',
    beverage:'<path d="M5 8h14l-2 13H7L5 8Zm7 4 3-9h4M6 12h12"/>',
    'pre-roll':'<path d="m3 18 13-12 3 4L5 21Zm3-2 2 3m10-15 2-2m0 5 2-1"/>',
  };
  function row(r){
    const pair=!!r.offers,p=r.p;
    const pct=pair?0:Math.round(100*Math.abs(r.diff)/r.previous);
    const id=pair?r.low.id:r.id;
    const name=m.displayName(p,true);
    const amount=pair?`${cash(r.low.price)}${r.diff?' – '+cash(r.high.price):''}`:cash(r.current);
    const change=pair?`<small>${r.offers.length} shops</small>`:
      `<small class="mx-shift ${r.diff<0?'mx-down':'mx-up'}"><span aria-hidden="true">${r.diff<0?'↓':'↑'}</span> ${pct||'&lt;1'}%<span class="mx-a11y"> ${r.diff<0?'lower':'higher'}</span></small>`;
    const glyph=glyphs[p.category]||'<path d="m12 2 2 8 8 2-8 2-2 8-2-8-8-2 8-2z"/>';
    return `<article class="mx-record"><details><summary>
      <span class="mx-glyph" data-type="${esc(p.category)}" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" fill="none">${glyph}</svg></span>
      <span class="mx-main"><small>${esc(m.categories[p.category]||p.category)} · ${esc(label(p))}</small><b>${esc(name)}</b></span>
      <span class="mx-store">${esc(shop(pair?r.low.shop:r.shop)?.name)}<small>${pair?(r.diff?'Lowest listed':'Same price'):date(r.changedAt)}</small></span>
      <span class="mx-amount"><b>${amount}</b>${change}</span>
      <svg class="mx-caret" aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m3 6 5 5 5-5"/></svg>
      </summary><div class="mx-expanded">${pair?prices(r.offers,r.offers.length):detailMove(r)}</div></details>
      ${savedButton(id,name)}</article>`;
  }
  const allButton=()=>select.value==='all'?'':'<button class="mx-all">Show all Minnesota →</button>';
  function redraw(){
    const controls=document.querySelectorAll('[data-mx-tab]');
    controls.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mxTab===tab)));
    const menuTab=document.querySelector('[data-mx-tab="menus"]');
    const menuCount=directMenus.filter(d=>local.has(d.id)).length;
    if(menuTab)menuTab.textContent=menuCount ? `Store menus (${menuCount})` : 'Store menus';
    let result=[], title='',info='',empty='',formatRow=row;
    const filter=x=>!cat.value||cat.value===x.p.category;
    cat.hidden=['specials','saved','menus'].includes(tab);
    if(tab==='compare'){
      result=pairs.filter(filter);
      title='Compare in '+cityName();
      info=result.length+' shared items · Expand a row to see shop prices. Tax treatment varies.';
      empty='No confirmed package matches in this selection.';
    } else if(tab==='changes'){
      result=moves.filter(filter);
      title='This week in '+cityName();
      const down=result.filter(r=>r.diff<0).length,up=result.length-down;
      info=down+' price drops · '+up+' increases';
      empty='No price changes met our checks for this selection. You can still compare current menus.';
    } else if(tab==='menus'){
      result=directMenus.filter(d=>local.has(d.id));
      title='Menus from local shops';
      info=`${result.length} ${result.length===1?'shop':'shops'} · Open a listing to visit its external menu. Only matched prices enter comparisons.`;
      empty='No extra store links in this city. See all Minnesota or browse the directory.';
      formatRow=d=>`<a class="night-menu-row" href="${url(d.id)}"><span><small>${esc(d.city)}${window.TCCStoreMenus.get(d.id).label.startsWith('Menu on ') ? ' · '+esc(window.TCCStoreMenus.get(d.id).label.slice(8)) : ''}</small><b>${esc(d.name)}</b></span><strong>Shop details →</strong></a>`;
    } else if(tab==='specials'){
      result=specials;
      title='Shop specials in '+cityName();
      info='Submitted by dispensaries and reviewed before listing.';
      empty=window.__ownerDealsFailed?'We couldn’t load store specials. Check the price changes tab for recent drops.':'No approved specials here right now.';
      formatRow=d=>`<article class="mx-special"><div><small>${esc(m.typeNames[d.type])} · Through ${esc(d.expires)}</small><h3>${esc(d.title)}</h3><p>${esc(d.details)}</p></div>${specialsLink(d.dispensaryId)}</article>`;
    } else {
      const savedIds=new Set(saved?.all()||[]);
      result=[...savedIds].map(id=>allProducts.get(id)).filter(Boolean).map(p=>({p,offers:Object.entries(p.prices).filter(([s])=>local.has(s)&&current.has(s)&&t.offerEvidence?.[p.id]?.includes(s)).map(([shop,price])=>({shop,price,id:p.id})).sort((a,b)=>a.price-b.price)})).filter(r=>select.value==='all'||Object.keys(r.p.prices).some(id=>local.has(id)));
      title='Saved in '+cityName();
      info='Saved on this device. Check the shop for availability.';
      empty=savedIds.size?'None of your saved products have a menu here.':'Save a product to find it here on your next visit.';
      formatRow=({p,offers})=>`<article class="mx-special"><div><small>${esc(label(p))}</small><h3>${esc(m.displayName(p,true))}</h3><p>${offers.length?`${cash(offers[0].price)} · ${shopLink(offers[0].shop)} · Latest menu`:'No current price match. This item is still saved.'}</p></div>${savedButton(p.id,m.displayName(p,true))}</article>`;
    }
    byId('mx-title').textContent=title;
    byId('mx-count').textContent=info;
    let content=result.slice(0,count).map(formatRow).join('');
    if(!content)content=`<div class="mx-empty"><p>${esc(empty)}</p>${tab==='specials'?'<a href="#for-dispensaries">Claim your shop to submit a special →</a>':tab!=='compare'?'<button data-switch="compare">Compare shops →</button>':''}${allButton()}${cat.value&&!cat.hidden?'<button data-clear-category>All categories</button>':''}</div>`;
    if(tab==='compare'&&typical.length>1&&(!cat.value||cat.value==='flower')){
      const matches=result.length;
      const list=typical.map(r=>`<div class="mx-offer"><span>${shopLink(r.shop)} <small>· ${r.count} listings</small></span><i><b style="width:${Math.round(r.price/typical.at(-1).price*100)}%"></b></i><strong>${cash(r.price)}</strong></div>`).join('');
      content=`<details id="mx-median-list" ${!matches?'open':''}><summary>Median price for 3.5g flower · ${typical.length} shops</summary><p>Each median covers different products. At least three current listings are required per store.</p>${list}</details>`+content;
    }
    if(tab==='saved')content+='<a class="mx-manage" href="#watchlist">Manage saved items and older saves →</a>';
    if(tab==='specials'&&result.length)content+='<p class="tcc-ad-warning tcc-ad-warning--unit">Shop promotion. Warning: Cannabis products are not for use by anyone under the age of 21. Cannabis use may cause drowsiness, affect focus, reaction time, and decision-making.</p>';
    rows.classList.toggle('mx-stack',result.length>0 && (tab==='changes'||tab==='compare'));
    rows.innerHTML=content;
    byId('mx-more').hidden=count>=result.length;
  }
  function changePlace(persist=true){
    if(persist){
      try{localStorage.setItem(cache,select.value);}catch{}

    }
    feature=0;
    count=5;
    syncLocal();
    if (!moves.length && tab==='changes') {
      if (pairs.length||typical.length>1) tab='compare';
      else if (directMenus.some(d=>local.has(d.id))) tab='menus';
    }
    highlight();redraw();
    if (persist) history.replaceState(null,'','#home/'+select.value+'?view='+tab);
  }
  function tabTo(next){
    tab=next;
    count=5;
    redraw();
    const target='#home/'+select.value+'?view='+tab;
    if (location.hash!==target) history.replaceState(null,'',target);
  }
  select.addEventListener('change',()=>{byId('mx-location-status').textContent='';changePlace();});
  cat.addEventListener('change',()=>{count=5;redraw();});
  byId('mx-locate').addEventListener('click',()=>{
    const status=byId('mx-location-status');
    const fallback=()=>{status.textContent='Choose your city above. Location is unavailable.';};
    if(!navigator.geolocation)return fallback();
    status.textContent='Finding the closest listed shop…';
    navigator.geolocation.getCurrentPosition(({coords})=>{
      const cost=d=>Math.pow(d.lat-coords.latitude,2)+Math.pow((d.lng-coords.longitude)*Math.cos(coords.latitude*Math.PI/180),2);
      const first=t.dispensaries.filter(d=>d.city&&d.lat&&d.lng).sort((a,b)=>cost(a)-cost(b))[0];
      if(!first||cost(first)>1)return fallback();
      select.value=m.cityKey(first.city);
      status.textContent='Showing the city of the nearest listed shop. Coordinates stay on your device.';
      changePlace();
    },fallback,{timeout:8000,maximumAge:180000});
  });
  function onClick(e){
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.mxTab || b.dataset.switch)tabTo(b.dataset.mxTab||b.dataset.switch);
    if(b.matches('[data-save-item]')){
      const region=b.closest('#mx-feature')||rows;
      saved.toggle(b.dataset.saveItem);
      [...region.querySelectorAll('[data-save-item]')].find(n=>n.dataset.saveItem===b.dataset.saveItem)?.focus({preventScroll:true});
    }
    if(b.hasAttribute('data-show-medians')){
      cat.value='';tabTo('compare');
      const list=byId('mx-median-list');
      if(list){list.open=true;list.scrollIntoView({block:'center'});}
      return;
    }
    if(b.matches('.mx-next')){feature++;highlight();byId('mx-feature').querySelector('.mx-next')?.focus({preventScroll:true});}
    if(b.matches('.mx-all')){select.value='all';changePlace();}
    if(b.matches('[data-clear-category]')){cat.value='';redraw();}
    if(b.id==='mx-more'){count+=10;redraw();}
  }
  byId('market-index').addEventListener('click',onClick);
  // The comparison panel now lives inside market-index. Its clicks bubble to the same listener.
  saved?.onChange(()=>{highlight();redraw();});
  window.addEventListener('tcc-index-expired',()=>{
    groups=[];medians=[];current=new Set();changePlace(false);
  });
  window.addEventListener('tcc-specials',()=>{syncLocal();if(tab==='specials')redraw();});
  window.addEventListener('hashchange',()=>{if(validCity(routeCity())){select.value=routeCity();tab=routeTab()||'changes';changePlace(false);}});
  changePlace(false);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
