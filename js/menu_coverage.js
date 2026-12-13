(function () {
'use strict';

// The gate appends h, h2, ... to restored rows. When a source recovers,
// only discard a backup price if a regular row of the same item at that
// same shop is present. The other shops on a shared row are independent.
function prepareCatalog(catalog, now = Date.now()) {
  const key = p => JSON.stringify([p.name, p.brand, p.weight, p.category, p.menu_type || 'rec']
    .map(x => String(x || '').trim().toLowerCase().replace(/\s+/g, ' ')));
  const restored = p => /\dh\d*$/.test(p.id);
  const upload = p => /^u\d/.test(p.id);
  const readTime = value => {
    const time = Date.parse(value || '');
    return time > 0 && time <= now ? time : 0;
  };
  const importedAt = id => readTime(catalog.uploadMenuObserved?.[id]);
  const readAt = id => readTime(catalog.menuObserved?.[id]);
  // Select between sources per exact item and shop. An expired or undated
  // upload cannot hide a usable feed price. On a tie use the reviewed menu.
  const sources = new Map();
  const keys = new Map();
  for (const p of catalog.products) {
    const k = key(p);
    keys.set(p, k);
    if (!sources.has(k)) sources.set(k, new Map());
    const rows = sources.get(k);
    for (const [id, price] of Object.entries(p.prices || {})) {
      const imported = upload(p) ? importedAt(id) : 0;
      if (!(price > 0) || (upload(p) && (!imported || now - imported >= 72 * 3600e3))) {
        delete p.prices[id];
        continue;
      }
      const current = rows.get(id) || {};
      if (upload(p)) current.owner = true;
      else if (!restored(p)) current.regular = true;
      else current.backup = true;
      rows.set(id, current);
    }
  }
  const uploads = new Set(), automatic = new Set();
  catalog.products = catalog.products.filter(p => {
    const rows = sources.get(keys.get(p));
    for (const id of Object.keys(p.prices || {})) {
      const sourcesForShop = rows.get(id);
      const useOwner = !!sourcesForShop.owner && (!(sourcesForShop.regular || sourcesForShop.backup)
        || importedAt(id) >= readAt(id));
      if (upload(p) !== useOwner || (restored(p) && sourcesForShop.regular)) {
        delete p.prices[id];
      } else {
        (upload(p) ? uploads : automatic).add(id);
      }
    }
    return Object.keys(p.prices || {}).length > 0;
  });
  // If both sources contribute, disclose the age of the older portion.
  catalog.menuObserved = { ...catalog.menuObserved };
  for (const id of uploads) {
    if (!automatic.has(id) || importedAt(id) < readAt(id)) {
      catalog.menuObserved[id] = catalog.uploadMenuObserved[id];
    }
  }
  catalog.uploadedShops = uploads;
  return catalog;
}


// Work from the same catalog the page renders. A newer status.json can be a
// reverted cycle, and an old source-specific marker can outlive its feed.
const zone = 'America/Chicago';
const day = new Intl.DateTimeFormat('en-US', { timeZone: zone, dateStyle: 'long' });
const timestamp = new Intl.DateTimeFormat('en-US', {
  timeZone: zone, month: 'short', day: 'numeric', year: 'numeric',
  hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
});

function menuCoverage(catalog, visible, now = Date.now()) {
  const ids = new Set(catalog.dispensaries.map(d => d.id));
  const menus = new Map();
  let products = 0;
  for (const product of catalog.products) {
    if (!visible(product)) continue;
    let priced = false;
    for (const [id, price] of Object.entries(product.prices || {})) {
      if (!ids.has(id) || !(price > 0)) continue;
      if (!menus.has(id)) {
        const t = Date.parse(catalog.menuObserved?.[id] || '');
        const at = Number.isFinite(t) && t > 0 && t <= now ? t : null;
        menus.set(id, { at, count: 0, label: at ? timestamp.format(at) : null });
      }
      menus.get(id).count++;
      priced = true;
    }
    if (priced) products++;
  }
  const latest = Math.max(0, ...Array.from(menus.values(), m => m.at || 0));
  for (const menu of menus.values()) {
    menu.previous = !!menu.at && menu.at < latest;
    menu.stale = !menu.at || now - menu.at >= 48 * 3600e3;
  }
  return {
    menus, products, latest: latest ? new Date(latest) : null,
    day: latest ? day.format(latest) : null,
    label: latest ? timestamp.format(latest) : null,
    // Use the local calendar date in structured data too.
    isoDay: latest ? new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(latest) : undefined,
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { menuCoverage, prepareCatalog };
} else if (typeof window !== 'undefined' && window.TCC) {
  prepareCatalog(window.TCC);
}
})();
