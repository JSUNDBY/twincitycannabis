'use strict';
const $ = (id) => document.getElementById(id);
const api = 'https://dashboard.twincitycannabis.com';
const shop = 'levitated-cannabis';
const dashboard = '/#dashboard/' + shop;
const reviewURL = 'https://search.google.com/local/reviews?placeid=ChIJ7xWN5Bkp9ocRttnHmfjemM8';
const maps = 'https://maps.google.com/?cid=14958951321624369590';
const key = 'tcc-owner-token';
function session() {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function lock(unavailable = false) {
  $('title').textContent = 'Local price report';
  $('gate').hidden = false;
  $('gateTitle').textContent = unavailable
    ? 'The report is temporarily unavailable'
    : 'Open your private price report';
  $('message').textContent = unavailable
    ? 'We couldn’t load the report. You can try again or manage your listing from the dashboard.'
    : 'We’ll send a link to the verified email for this shop. Open it on this device, then select “Open Minneapolis price report.”';
  $('retry').hidden = !unavailable;
  $('requestAccess').hidden = unavailable;
  $('login').hidden = false;
}
$('requestAccess').onclick = async function () {
  this.disabled = true;
  $('message').textContent = 'Requesting a private access link…';
  try {
    const res = await fetch(api + '/owner/link', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit',
      body: JSON.stringify({ shop }), redirect: 'error', signal: AbortSignal.timeout(15000),
    });
    const info = await res.json();
    if (!res.ok || !info.ok || !(info.throttled || info.sent_to)) throw new Error();
    $('message').textContent = (info.throttled ? 'A link was requested recently. ' : 'Link requested. ') +
      'Check the owner inbox, then open the link and select “Open Minneapolis price report.” Allow ten minutes before requesting another link.';
    this.hidden = true;
    setTimeout(() => { this.hidden = false; this.disabled = false; }, 600000);
  } catch {
    $('message').textContent = 'We couldn’t confirm the request. Check the owner inbox or contact hello@twincitycannabis.com.';
    this.disabled = false;
  }
};
$('retry').onclick = () => location.reload();
$('logout').onclick = () => {
  try {
    localStorage.removeItem(key);
  } catch {}
  location.replace(dashboard);
};
window.addEventListener('storage', (event) => {
  if (event.key === key || !event.key) location.reload();
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload();
});
window.addEventListener('pagehide', () => {
  $('modal').close();
  $('details').replaceChildren();
  $('app').replaceChildren();
});
async function readReport() {
  const token = session();
  if (!token) return lock();
  try {
    const response = await fetch(api + '/owner/report?shop=' + shop, {
      headers: { Authorization: 'Bearer ' + token },
      cache: 'no-store',
      redirect: 'error',
      credentials: 'omit',
      signal: AbortSignal.timeout(15000),
    });
    if (response.status === 401 || response.status === 403) return lock();
    if (!response.ok) return lock(true);
    const data = await response.json();
    if (data?.shop?.id !== shop || !data.items?.length || !data.source?.observedAt || session() !== token)
      return lock(true);
    mount(data);
  } catch {
    lock(true);
  }
}
readReport();

function mount(d) {
  const when = (value) =>
    new Date(value).toLocaleString('en-US', {
      timeZone: 'America/Chicago',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    });
  const date = d.source.observedDate,
    prior = d.source.comparisonDate;
  const checked = when(d.source.observedAt);
  const lastGood = Date.parse(d.source.observedAt);
  const fresh = () => d.source.state === 'fresh' && Date.now() - lastGood < 11 * 3600000;
  $('dated').textContent = new Date(lastGood).toLocaleDateString('en-US', {
    timeZone: 'America/Chicago',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  let activity;
  const icons = {
    chart: 'M3 3v18h18 M8 15v-4 M13 15V6 M18 15V9',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
    sync: 'M20 11a8 8 0 0 0-14-4L3 10m0-6v6h6m-5 3a8 8 0 0 0 14 4l3-3m0 6v-6h-6',
    lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
    next: 'M9 6l6 6-6 6',
    down: 'M6 9l6 6 6-6',
    info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v5M12 7.5v.25',
    x: 'M6 6l12 12M6 18L18 6',
    send: 'M12 16V3M7 8l5-5 5 5M4 14v6h16v-6',
    bulb: 'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
    download: 'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
    out: 'M8 16L20 4M10 4h10v10M5 6H3v15h15v-3',
    check: 'M5 12l4 4L20 5',
    link: 'M10 14l4-4M7 12l-2 2a4 4 0 1 0 6 6l2-2M17 12l2-2a4 4 0 1 0-6-6l-2 2',
    file: 'M5 2h9l5 5v15H5zM14 2v6h5M8 13h8M8 17h6',
  };
  const icon = (key, n = 17) =>
    '<svg aria-hidden="true" width="' +
    n +
    '" height="' +
    n +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[key] +
    '"/></svg>';
  const reviewsLink = (label, css) =>
    '<a class="' + css + '" data-review-link href="' + reviewURL +
    '" target="_blank" rel="noopener noreferrer" aria-label="' + label + ' (opens Google separately)">' +
    label + icon('out', 15) + '</a>';
  $('nav').insertAdjacentHTML('beforeend', reviewsLink('Reviews', 'review-nav'));
  // Keep the report visible on desktop. The ordinary anchor still works with popup
  // blockers, modifier keys, small screens and browsers without a separate window.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-review-link]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || !matchMedia('(min-width: 1100px) and (pointer: fine)').matches) return;
    const width = Math.min(610, Math.floor(innerWidth * 0.45));
    const height = Math.min(850, Math.max(420, innerHeight - 50));
    const left = Math.round(screenX + outerWidth - width - 16);
    const top = Math.round(screenY + 24);
    let reader;
    try {
      reader = window.open('about:blank', '_blank', `popup,width=${width},height=${height},left=${left},top=${top}`);
      if (!reader || reader.closed) return;
      reader.opener = null;
      reader.location.replace(reviewURL);
      event.preventDefault();
    } catch {
      reader?.close();
    }
  });
  document
    .querySelectorAll('[data-i]')
    .forEach((el) => (el.outerHTML = icon(el.dataset.i, el.dataset.i === 'lock' ? 13 : 17)));
  const money = (n) => (n == null ? '—' : '$' + n.toFixed(2));
  const esc = (x) =>
    String(x ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const day = (x) =>
    new Date(x + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' });
  const options = d.benchmarks
    .filter((b) => b.peerMedian !== null && b.shopCount >= 3)
    .sort((a, b) => b.peerCount - a.peerCount || b.shopCount - a.shopCount);
  const label = (b) => b.categoryLabel + ' · ' + b.pack;
  const slug = d.shop.id,
    inner = $('app'),
    modal = $('modal');
  let current = 0,
    view = 'report',
    take = 20,
    rows = [],
    weekly = false;
  function button(act, text, ico, kind = 'btn') {
    return (
      '<button type="button" data-act="' +
      act +
      '" class="' +
      kind +
      '">' +
      (ico ? icon(ico) : '') +
      esc(text) +
      '</button>'
    );
  }
  function popup(title, copy) {
    $('modalTitle').textContent = title;
    $('details').innerHTML = copy;
    modal.showModal();
    modal.scrollTop = 0;
  }
  function bar() {
    const recent = fresh();
    const note = recent
      ? d.counts.listed + ' listings · ' + d.counts.verified + ' matched to your feed'
      : d.source.state === 'held' || d.source.state === 'incomplete'
        ? 'The latest check was incomplete. Showing earlier prices.'
        : 'This report is overdue for a refresh. Check your menu before using these prices.';
    return (
      '<section class="bar split"><div class="row"><div class="dotIcon ' +
      (recent ? '' : 'warn') +
      '">' +
      icon(recent ? 'check' : 'clock', 21) +
      '</div><div><b>Prices as of ' +
      checked +
      '</b><p class="small">' +
      note +
      '</p></div></div>' +
      button('updates', 'Menu updates', 'sync') +
      '</section>'
    );
  }

  function activityHtml() {
    if (!activity)
      return (
        '<p class="small">' +
        (activity === null ? 'Listing activity is unavailable.' : 'Checking listing activity…') +
        '</p>'
      );
    const rows = activity.series_30d.slice(-14);
    function column(k, label) {
      const value = activity.last_7_days[k];
      if (!Number.isSafeInteger(value) || value < 0) return metric(label, '—', 'Unavailable');
      const before = rows.slice(0, 7);
      const comparable =
        rows.length === 14 &&
        before[0].date >= activity.tracking_started &&
        before.every((row) => Number.isSafeInteger(row[k]));
      const prev = comparable ? before.reduce((n, row) => n + row[k], 0) : null;
      return metric(
        label,
        value.toLocaleString(),
        comparable ? prev.toLocaleString() + ' previous week' : 'No prior week',
      );
    }
    return (
      '<div class="nums">' +
      column('view', 'Listing views') +
      column('outbound', 'External link clicks') +
      '</div><p class="small">' +
      day(rows.at(-7).date) +
      ' – ' +
      day(rows.at(-1).date) +
      ' UTC, including today so far. Counts are recorded actions. One person can take several actions.</p>'
    );
  }
  function extras() {
    return (
      '<div class="two more"><section class="card"><div class="titleRow"><h2>Listing activity</h2><span class="pill">7 days</span></div><div id="activity" aria-live="polite">' +
      activityHtml() +
      '</div></section><section class="card stack"><h2>Google reviews</h2><p class="muted">Read feedback for the Hiawatha Avenue shop. Choose <strong>Highest rating</strong> on Google for top reviews or <strong>Newest</strong> for recent feedback.</p><div class="ctas">' +
      reviewsLink('Read Google reviews', 'btn') +
      '<a class="textlink" href="' + maps + '" target="_blank" rel="noopener noreferrer">View on Maps</a>' +
      '</div></section></div>'
    );
  }
  async function loadActivity() {
    try {
      const response = await fetch(api + '/stats/' + slug, {
        cache: 'no-store',
        credentials: 'omit',
        signal: AbortSignal.timeout(10000),
      });
      const body = response.ok ? await response.json() : null;
      activity =
        body?.dispensary_id === slug &&
        body?.last_7_days &&
        body?.tracking_started &&
        Array.isArray(body.series_30d) &&
        body.series_30d.length >= 7 &&
        Date.now() - Date.parse(body.generated_at) < 86400000
          ? body
          : null;
    } catch {
      activity = null;
    }
    if ($('activity')) $('activity').innerHTML = activityHtml();
  }
  function metric(label, amount, note, c = '') {
    return (
      '<div class="num"><span class="meta">' +
      (c ? '<span class="pip ' + c + '"></span>' : '') +
      label +
      '</span><b>' +
      amount +
      '</b><small>' +
      esc(note) +
      '</small></div>'
    );
  }
  function picker() {
    return (
      '<div class="chooser"><select id="pack" aria-label="Product category and package">' +
      options
        .map(
          (b, i) =>
            '<option value="' +
            i +
            '" ' +
            (i === current ? 'selected' : '') +
            '>' +
            esc(label(b)) +
            '</option>',
        )
        .join('') +
      '</select>' +
      icon('down') +
      '</div>'
    );
  }
  function delta(b) {
    const gap = Math.round((b.shopMedian - b.peerMedian) * 100) / 100;
    return {
      gap,
      txt: gap === 0 ? 'In line' : money(Math.abs(gap)) + (gap < 0 ? ' below' : ' above'),
      pct: ((Math.abs(gap) * 100) / b.peerMedian).toFixed(1) + '%',
    };
  }
  function position(b) {
    const all = b.peers
      .concat({
        shopId: slug,
        shopName: 'Levitated',
        median: b.shopMedian,
        count: b.shopCount,
        offers: b.shopOffers,
      })
      .sort((a, b) => a.median - b.median);

    return (
      '<section class="card"><div class="split"><h2>Across Minneapolis</h2><span class="pill muted">' +
      all.length +
      ' shops</span></div><p class="small" style="margin-top:6px">Median by shop · ' +
      esc(label(b)) +
      '</p><div class="shops">' +
      all
        .map((p, i) => {
          const isYou = p.shopId === slug;
          return (
            '<button class="shop ' +
            (isYou ? 'own' : '') +
            '" data-peer="' +
            esc(p.shopId) +
            '" title="View ' +
            p.count +
            ' offers from ' +
            esc(p.shopName) +
            '"><small>' +
            (1 + all.findIndex((n) => n.median === p.median)) +
            '</small><span class="name">' +
            esc(p.shopName) +
            (isYou ? ' · You' : '') +
            '</span><b>' +
            money(p.median) +
            '</b>' +
            icon('next', 13) +
            '</button>'
          );
        })
        .join('') +
      '</div><div class="tipline line">' +
      icon('info', 14) +
      'Select any shop to see its prices.</div></section>'
    );
  }
  function report() {
    if (!options.length) {
      inner.innerHTML =
        bar() +
        '<section class="card summary"><h2>Waiting for comparable prices</h2><p>A comparison needs three matched offers at your shop and at each of three other Minneapolis shops.</p></section>' +
        extras();
      return;
    }
    const b = options[current],
      diff = delta(b),
      low = b.peers.filter((x) => x.median < b.shopMedian).length,
      high = b.peers.filter((x) => x.median > b.shopMedian).length,
      below = diff.gap < 0;
    const past = b.trend.find((t) => t.date === prior && t.shopCount >= 3);
    const diff7 = past ? Math.round((b.shopMedian - past.shopMedian) * 100) / 100 : null;
    const old = (v) => v.trend.find((t) => t.date === prior && t.shopCount >= 3)?.shopMedian ?? null;
    const then = (v) => (weekly ? old(v) : v.peerMedian);
    const change = (v) => (then(v) == null ? '—' : delta({ ...v, peerMedian: then(v) }).txt);
    const insight =
      diff7 === null
        ? 'Package comparison.'
        : diff7 === 0
          ? '<b>Same median as ' + day(prior) + '.</b>'
          : '<b>Your median is ' +
            money(Math.abs(diff7)) +
            (diff7 < 0 ? ' lower' : ' higher') +
            ' than ' +
            day(prior) +
            '.</b>';
    inner.innerHTML =
      bar() +
      '<div class="grid"><section class="card"><div class="split ctop"><h2>Price history</h2>' +
      picker() +
      '</div><div class="nums">' +
      metric('Levitated', money(b.shopMedian), b.shopCount + ' verified prices', 'pine') +
      metric('Minneapolis', money(b.peerMedian), b.peerCount + ' other shops', 'gold') +
      metric(
        'Difference',
        (diff.gap < 0 ? '−' : diff.gap > 0 ? '+' : '') + money(Math.abs(diff.gap)),
        diff.gap ? diff.pct + ' ' + (below ? 'below' : 'above') : 'Same median',
      ) +
      '</div><figure class="chart" id="chart" aria-label="Price history"></figure><div class="chartfoot"><small id="period-note"></small>' +
      button('history', 'Daily figures', 'list', 'textlink') +
      '</div><div class="callout">' +
      icon('bulb', 20) +
      '<div>' +
      insight +
      ' ' +
      high +
      ' of ' +
      b.peerCount +
      ' other shops had a higher median. Brands and varieties can differ.</div></div></section>' +
      position(b) +
      '</div><section class="card"><div class="titleRow"><h2>Compare packages</h2>' +
      button('export', 'Export CSV', 'download', 'textlink') +
      '</div><div class="titleRow" style="margin-top:13px"><p class="small">' +
      (weekly
        ? 'Your medians from ' +
          day(date) +
          ' and ' +
          day(prior) +
          '. A different product mix can move the median.'
        : 'Compare each package with the local median. Select a row to see its history.') +
      '</p><div class="switch"><button data-act="city" aria-pressed="' +
      !weekly +
      '">Minneapolis</button><button data-act="week" aria-pressed="' +
      weekly +
      '">7-day change</button></div></div><div class="tabhead"><span>Product &amp; size</span><span>' +
      (weekly ? '' + day(date) + '' : 'Levitated') +
      '</span><span>' +
      (weekly ? '' + day(prior) + '' : 'City median') +
      '</span><span>Difference</span><span></span></div>' +
      options
        .map(
          (v, i) =>
            '<button data-group="' +
            i +
            '" class="press ' +
            (i === current ? 'selected' : '') +
            '"><span>' +
            esc(v.categoryLabel) +
            '<span class="pack">' +
            esc(v.pack) +
            '</span></span><span>' +
            money(v.shopMedian) +
            '</span><span>' +
            money(then(v)) +
            '</span><span class="pill ' +
            (v.shopMedian > then(v) ? 'high' : '') +
            '">' +
            change(v) +
            '</span>' +
            icon('next', 15) +
            '</button>',
        )
        .join('') +
      '</section>';
    inner.insertAdjacentHTML('beforeend', extras());
    $('pack').onchange = (e) => {
      current = +e.target.value;
      report();
      $('pack').focus({ preventScroll: true });
    };
    draw();
  }
  function draw() {
    if (!options.length) return;
    const root = $('chart');
    if (!root) return;
    const series = options[current].trend.map((t) => ({
        ...t,
        shopMedian: t.shopCount >= 3 ? t.shopMedian : null,
      })),
      w = Math.round(root.getBoundingClientRect().width),
      h = w < 500 ? 170 : 211;
    const mn = Date.parse(series[0].date),
      mx = Date.parse(series.at(-1).date);
    const x = (t) => 43 + ((Date.parse(t.date) - mn) / (mx - mn || 1)) * (w - 57);
    const values = series.flatMap((t) => [t.shopMedian, t.peerMedian]).filter((v) => v !== null),
      min = Math.min(...values),
      max = Math.max(...values);
    const step = Math.max(1, Math.ceil((max - min + 0.2) / 4)),
      base = Math.max(0, Math.floor(min / step) * step - (min % step < 0.1 ? step : 0)),
      top = Math.ceil((max + 0.2) / step) * step;
    const y = (v) => Math.round(100 * (15 + ((top - v) / (top - base)) * (h - 44))) / 100;
    let s =
      '<svg viewBox="0 0 ' +
      w +
      ' ' +
      h +
      '" role="group" aria-label="Daily medians. Select a point to view prices."><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#45b790" stop-opacity=".17"/><stop offset="1" stop-color="#45b790" stop-opacity=".015"/></linearGradient></defs>';
    for (let v = base; v <= top; v += step)
      s +=
        '<path d="M43 ' +
        y(v) +
        'H' +
        (w - 12) +
        '" stroke="#dfe8e0" stroke-dasharray="3 3"/><text x="1" y="' +
        (y(v) + 4) +
        '">$' +
        v +
        '</text>';
    const ticks = w < 450 ? 4 : 6;
    [
      ...new Set(Array.from({ length: ticks }, (_, i) => Math.round((i * (series.length - 1)) / (ticks - 1)))),
    ].forEach((i) => {
      s +=
        '<text x="' +
        x(series[i]) +
        '" y="' +
        (h - 4) +
        '" text-anchor="' +
        (!i ? 'start' : i === series.length - 1 ? 'end' : 'middle') +
        '">' +
        day(series[i].date) +
        '</text>';
    });
    for (const [prop, color] of [
      ['peerMedian', '#ba691f'],
      ['shopMedian', '#08785c'],
    ]) {
      let pieces = [];
      for (const t of series) {
        if (t[prop] == null) continue;
        let prev = pieces.at(-1)?.at(-1);
        if (!prev || Date.parse(t.date) - Date.parse(prev.date) > 86400000) pieces.push([]);
        pieces.at(-1).push(t);
      }
      for (const part of pieces) {
        const line = part.map((t, i) => (i ? 'L' : 'M') + x(t) + ' ' + y(t[prop])).join(' ');
        if (prop === 'shopMedian')
          s +=
            '<path d="' +
            line +
            ' L' +
            x(part.at(-1)) +
            ' ' +
            y(base) +
            'H' +
            x(part[0]) +
            'Z" fill="url(#fill)"/>';
        s +=
          '<path d="' +
          line +
          '" stroke="' +
          color +
          '" ' +
          (prop === 'peerMedian' ? 'stroke-dasharray="6 5"' : '') +
          ' fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
        for (const t of part)
          s +=
            '<circle cx="' +
            x(t) +
            '" cy="' +
            y(t[prop]) +
            '" r="' +
            (series.at(-1) === t ? 4.8 : 3.6) +
            '" fill="' +
            color +
            '" stroke="white" stroke-width="1.4"/>';
      }
    }
    series.forEach((t, i) => {
      const span = Math.min(38, (w - 57) / Math.max(1, (mx - mn) / 86400000));
      s +=
        '<rect class="hit" data-point="' +
        i +
        '" tabindex="0" role="button" aria-label="' +
        day(t.date) +
        ' Levitated ' +
        money(t.shopMedian) +
        ' city ' +
        money(t.peerMedian) +
        '" x="' +
        (x(t) - span / 2) +
        '" y="0" width="' +
        span +
        '" height="' +
        (h - 25) +
        '"/>';
    });
    root.innerHTML = s + '</svg><div class="tip" hidden></div>';
    $('period-note').textContent = series.length + ' days with readings';
    const tip = root.querySelector('.tip');
    root.querySelectorAll('.hit').forEach((hit) => {
      let t = series[+hit.dataset.point];
      const show = () => {
        tip.innerHTML =
          '<strong>' +
          day(t.date) +
          '</strong> Levitated ' +
          money(t.shopMedian) +
          '<br> City ' +
          money(t.peerMedian);
        tip.hidden = false;
        tip.style.left = (x(t) > w / 2 ? Math.max(0, x(t) - tip.offsetWidth - 10) : x(t) + 10) + 'px';
      };
      hit.onfocus = hit.onpointerenter = hit.onclick = show;
      hit.onpointerleave = hit.onblur = () => (tip.hidden = true);
      hit.onkeydown = (e) => {
        if (e.key === 'Escape') tip.hidden = true;
        if (['Enter', ' '].includes(e.key)) {
          e.preventDefault();
          show();
        }
      };
    });
  }
  function peer(id) {
    const b = options[current],
      p =
        id === slug
          ? { shopName: d.shop.name, median: b.shopMedian, offers: b.shopOffers }
          : b.peers.find((p) => p.shopId === id);
    popup(
      p.shopName,
      '<div class="label">' +
        esc(label(b)) +
        '</div><h2 style="margin:7px 0">' +
        money(p.median) +
        ' median</h2><p class="small">' +
        p.offers.length +
        ' items from the same ' +
        day(date) +
        ' check. Prices may reflect different brands and varieties.</p>' +
        [...p.offers]
          .sort((a, b) => a.price - b.price)
          .map(
            (x) =>
              '<div class="split entry"><span>' + esc(x.name) + '</span><b>' + money(x.price) + '</b></div>',
          )
          .join(''),
    );
  }
  function menu() {
    take = 20;
    inner.innerHTML =
      bar() +
      '<section class="card"><div class="split"><h2>Menu items</h2>' +
      button('download', 'Export CSV', 'download', 'textlink') +
      '</div><p class="small" style="margin:7px 0 17px">' +
      d.counts.listed +
      ' priced listings · ' +
      d.counts.verified +
      ' matched directly to the shop feed. Only matching rows can enter the price report.</p><div class="filters"><div class="field">' +
      icon('search') +
      '<input type="search" id="search" aria-label="Search menu" placeholder="Search products or brands"></div><div class="chooser"><select id="cat" aria-label="Filter category"><option value="">All categories</option>' +
      [...new Set(d.items.map((a) => a.categoryLabel))]
        .sort()
        .map((s) => '<option>' + esc(s) + '</option>')
        .join('') +
      '</select>' +
      icon('down') +
      '</div><div class="chooser"><select aria-label="Filter by evidence" id="proof"><option value="">All listings</option><option value="yes">Feed matched</option><option value="no">Unmatched</option></select>' +
      icon('down') +
      '</div></div><div class="split line"><b id="count" aria-live="polite"></b>' +
      button('clear', 'Clear filters', '', 'textlink') +
      '</div><div id="results"></div></section>';
    $('search').oninput =
      $('cat').onchange =
      $('proof').onchange =
        () => {
          take = 20;
          filter();
        };
    filter();
  }
  function filter() {
    const str = $('search').value.toLowerCase().trim(),
      cat = $('cat').value,
      proof = $('proof').value;
    rows = d.items.filter(
      (i) =>
        (!cat || cat === i.categoryLabel) &&
        (!str || (i.name + ' ' + i.brand + ' ' + i.pack).toLowerCase().includes(str)) &&
        (!proof || i.verified === (proof === 'yes')),
    );
    $('count').textContent = rows.length + ' results';
    $('results').innerHTML =
      rows
        .slice(0, take)
        .map(
          (i) =>
            '<div class="split entry"><div><b>' +
            esc(i.name) +
            '</b><p class="small">' +
            esc(
              [i.categoryLabel, i.pack, i.verified ? 'Feed matched' : 'Excluded from comparisons']
                .filter(Boolean)
                .join(' · '),
            ) +
            '</p></div><b>' +
            money(i.price) +
            '</b></div>',
        )
        .join('') +
      (rows.length > take
        ? button('more', 'Show more items', 'down', 'btn light')
        : !rows.length
          ? '<p class="muted entry">Try another name or clear your filters.</p>'
          : '');
  }
  function updates() {
    const log = d.source.updates
      .map((a) => {
        const ok = a.state === 'published';
        const status = ok ? 'Menu checked' : a.state === 'held' ? 'Incomplete check' : 'Check incomplete';
        const reason = ok
          ? d.counts.listed + ' priced listings, including ' + d.counts.verified + ' feed matches.'
          : a.reason === 'partial'
            ? 'Only part of the menu loaded. We kept the earlier prices.'
            : 'We kept the last verified menu.';
        return (
          '<div class="entry"><b>' +
          when(a.publishedAt) +
          ' · ' +
          status +
          '</b><p class="small">' +
          reason +
          '</p></div>'
        );
      })
      .join('');
    inner.innerHTML =
      '<div class="two"><section class="card stack"><div class="split"><h2>Menu checks</h2><span class="pill ' +
      (fresh() ? '' : 'warn') +
      '">' +
      (fresh() ? 'Current' : 'Earlier prices') +
      '</span></div><div class="summary"><h3>Levitated Dispensaries</h3><p>4145 Hiawatha Ave, Minneapolis, MN</p></div><div class="soft"><div class="row">' +
      icon('sync') +
      '<b>Automatic menu checks</b></div><p class="small" style="margin-top:8px">We check your public storefront up to five times a day. If the menu looks right, you’re all set.</p></div><div><div class="label">Recent checks · Central time</div>' +
      log +
      '</div><div class="ctas"><a class="btn light" href="/dispensaries/levitated-cannabis/">View public listing ' +
      icon('next', 15) +
      '</a>' +
      button('access', 'Automatic exports', 'info', 'textlink') +
      '</div></section>' +
      '<section class="card stack share"><h2>Correct your menu</h2><p class="muted">If we’re checking the wrong page, email the public link for this location. Include the product name and price for a single correction.</p><div class="ctas"><a class="btn" href="mailto:hello@twincitycannabis.com?subject=Levitated%20Minneapolis%20menu%20correction">' +
      icon('send') +
      'Email a correction</a></div><div class="line summary"><h3>Have an export?</h3><p>Send a menu-only file for review. Include product names, sizes and prices. Leave out private links, keys, customer records and sales data.</p></div><div class="ctas"><a class="btn light" href="/#menu-upload?slug=levitated-cannabis">' +
      icon('file') +
      'Upload menu for review</a></div><p class="small">We review changes before posting. For questions, contact <a href="mailto:hello@twincitycannabis.com">hello@twincitycannabis.com</a>.</p></section></div>';
  }
  function saveCSV(name, tuples) {
    const safe = (v) => {
      const s = String(v ?? '');
      return '"' + (/^[\s]*[=+@-]/.test(s) && typeof v !== 'number' ? "'" : '') + s.replace(/"/g, '""') + '"';
    };
    const blob = new Blob([tuples.map((row) => row.map(safe).join(',')).join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function route(next) {
    view = next;
    for (const el of document.querySelectorAll('[data-to]')) {
      el.removeAttribute('aria-current');
      if (el.dataset.to === next) el.setAttribute('aria-current', 'page');
    }
    $('title').textContent = { report: 'Local price report', menu: 'Your menu', updates: 'Manage your menu' }[
      next
    ];
    ({ report, menu, updates })[next]();
    window.scrollTo(0, 0);
  }
  function navigate(to) {
    if (location.hash === '#' + to) route(to);
    else location.hash = to;
  }
  function openRoute() {
    route(['report', 'menu', 'updates'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'report');
  }
  document.addEventListener('click', (e) => {
    const el = e.target.closest('button');
    if (!el) return;
    const k = el.dataset,
      b = options[current];
    if (k.to) return navigate(k.to);
    if (k.peer) return peer(k.peer);
    if (k.group != null) {
      current = +k.group;
      report();
      $('pack').focus({ preventScroll: true });
      $('pack').closest('.card').scrollIntoView({ block: 'start' });
      return;
    }
    switch (k.act) {
      case 'close':
        modal.close();
        break;
      case 'updates':
        navigate('updates');
        break;
      case 'city':
      case 'week': {
        weekly = k.act === 'week';
        report();
        document.querySelector('[data-act="' + k.act + '"]').focus({ preventScroll: true });
        break;
      }
      case 'method':
        popup(
          'How prices are compared',
          '<div class="stack summary"><div><h3>One vote per shop</h3><p>For each package we find the middle price at each Minneapolis shop, then take the median of those shop medians. Levitated is excluded from the city number. A shop needs three feed-matched items, and a comparison needs three other shops.</p></div><div><h3>Compare like sizes</h3><p>We group adult-use products by category and package. The brands and varieties can differ. Menu prices may include different taxes or promotions. These comparisons describe a package size across brands.</p></div><div><h3>' +
            checked +
            '</h3><p>Of ' +
            d.counts.listed +
            ' listings, ' +
            d.counts.verified +
            ' matched your shop feed. We could compare ' +
            options.length +
            ' groups. Missing days stay blank. Each day uses its own eligible shops, so changes in selection can move the median.</p></div><p class="small">Source • Twin City Cannabis catalog ' +
            esc(d.source.commit.slice(0, 10)) +
            '. These are public menu prices. Sales, inventory levels and customer information are unavailable.</p></div>',
        );
        break;
      case 'access':
        popup(
          'Automatic menu updates',
          '<div class="stack summary"><div><h3>Start with your storefront</h3><p>We already check Levitated’s public menu. Keep managing it where you do today.</p></div><div><h3>Want a more reliable connection?</h3><p>Ask your menu provider if it can send a scheduled menu-only CSV. Josh can check a sample with you before setting up a feed.</p></div><p class="soft">Direct API access is still in testing. Please don’t send logins or API keys.</p></div>',
        );
        break;
      case 'history':
        popup(
          'Daily medians',
          '<div class="label">' +
            esc(label(b)) +
            '</div><p class="small" style="margin-top:12px">Levitated first, then Minneapolis. A dash indicates insufficient data.</p>' +
            [...b.trend]
              .reverse()
              .map(
                (t) =>
                  '<div class="entry split"><div><b>' +
                  day(t.date) +
                  '</b><p class="small">' +
                  t.shopCount +
                  ' items · ' +
                  t.peerCount +
                  ' peers</p></div><b>' +
                  money(t.shopCount >= 3 ? t.shopMedian : null) +
                  '</b><b>' +
                  money(t.peerMedian) +
                  '</b></div>',
              )
              .join(''),
        );
        break;
      case 'export':
        saveCSV('levitated-minneapolis-' + date, [
          [
            'category',
            'package',
            'levitated_median',
            'other_shop_median',
            'difference_usd',
            'shop_median_' + prior,
            'items',
            'other_shops',
            'checked_at',
          ],
          ...options.map((x) => [
            x.categoryLabel,
            x.pack,
            x.shopMedian,
            x.peerMedian,
            delta(x).gap,
            x.trend.find((t) => t.date === prior && t.shopCount >= 3)?.shopMedian ?? '',
            x.shopCount,
            x.peerCount,
            d.source.observedAt,
          ]),
        ]);
        break;
      case 'download':
        saveCSV('levitated-menu-' + date, [
          ['name', 'brand', 'category', 'weight', 'price', 'matched_to_feed', 'checked_at'],
          ...rows.map((i) => [
            i.name,
            i.brand,
            i.categoryLabel,
            i.pack,
            i.price,
            i.verified,
            d.source.observedAt,
          ]),
        ]);
        break;
      case 'clear':
        menu();
        $('search').focus();
        break;
      case 'more':
        take += 30;
        filter();
        break;
    }
  });
  $('locked').hidden = true;
  for (const id of ['nav', 'logout', 'footer', 'app']) $(id).hidden = false;
  loadActivity();
  window.addEventListener('resize', draw);
  window.addEventListener('hashchange', openRoute);
  openRoute();
}
