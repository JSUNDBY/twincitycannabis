(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const site = 'https://twincitycannabis.com';
  const worker = 'https://dashboard.twincitycannabis.com';
  const slugPattern = /^[a-z0-9][a-z0-9-]{0,79}$/;
  const params = new URLSearchParams(location.search);
  const slug = params.getAll('shop').length === 1 ? params.get('shop') : '';
  const modes = ['current', 'new-link', 'upload', 'provider'];
  const inputs = { 'new-link': 'url', upload: 'csv', provider: 'provider-name' };
  const form = $('request');
  let mode, shop, source, pending = false;

  // Only the public shop ID comes from the invitation. Use the same address
  // and official menu as the live listing. Never treat a URL as proof of ownership.
  async function listing(path) {
    const response = await fetch(path, {
      cache: 'no-store', redirect: 'error', credentials: 'omit',
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error('Listing unavailable');
    const template = document.createElement('template');
    template.innerHTML = await response.text();
    return template.content;
  }

  function schema(doc, type) {
    return [...doc.querySelectorAll('script[type="application/ld+json"]')]
      .map(node => JSON.parse(node.textContent))
      .find(data => [data['@type']].flat().includes(type));
  }

  function publicLink(raw) {
    if (!raw || raw.length > 600 || /\s/.test(raw)) return '';
    try {
      const url = new URL(raw);
      if (url.protocol !== 'https:' || url.username || url.password ||
          !url.hostname.includes('.') || url.hostname.endsWith('.local') ||
          url.hostname.endsWith('.internal') || /^[\d.]+$/.test(url.hostname) ||
          /(?:access[_-]?token|auth|api[_-]?key|password|secret|signature|session|[?&]token)=/i.test(url.href) ||
          url.href.length > 600) return '';
      return url.href;
    } catch { return ''; }
  }

  async function chooseShop() {
    $('loading').hidden = true;
    $('picker').hidden = false;
    if (params.has('shop')) $('picker-note').textContent = 'We couldn’t match that link. Choose your shop to continue.';
    try {
      const directory = await listing('/dispensaries/');
      const entries = schema(directory, 'ItemList').itemListElement;
      for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
        const id = new URL(entry.url).pathname.split('/')[2];
        if (!slugPattern.test(id) || entry.url !== site + '/dispensaries/' + id + '/') continue;
        $('shop').add(new Option(entry.name, id));
      }
      $('choose').disabled = $('shop').options.length < 2;
    } catch {
      $('picker-note').textContent = 'We couldn’t load the directory. Refresh this page or reply to your invitation with a public menu link.';
    }
  }

  async function start() {
    // Keep the contact link usable without loading a separate email decoder.
    $('help').href = 'mailto:hello@twincitycannabis.com?subject=Menu%20question';
    if (!slugPattern.test(slug)) return chooseShop();
    const path = '/dispensaries/' + slug + '/';
    const doc = await listing(path);
    shop = schema(doc, 'Store');
    if (!shop?.name || shop.url !== site + path || !shop.address?.streetAddress) return chooseShop();

    const address = shop.address;
    $('shop-name').textContent = shop.name === 'st paul cannabis' ? 'St. Paul Cannabis' : shop.name;
    document.title = $('shop-name').textContent + ' | Connect your menu';
    $('address').textContent = address.streetAddress + ', ' + address.addressLocality + ', MN';
    $('help').href = 'mailto:hello@twincitycannabis.com?subject=' + encodeURIComponent('Menu for ' + shop.name + ' in ' + address.addressLocality);
    $('dashboard').href = '/#dashboard/' + slug;
    $('listing').href = path;
    $('identity').hidden = slug !== 'chaska-creek-cannabis';
    $('trading-name').disabled = $('identity').hidden;
    $('trading-name').required = !$('identity').hidden;

    source = publicLink(doc.querySelector('.tcc-store-menu__action')?.getAttribute('href'));
    // A marketplace URL is not a store feed. Ask for an alternative or a provider introduction.
    if (source && /(^|\.)(weedmaps\.com|wm\.store|leafly\.com)$/.test(new URL(source).hostname)) source = '';
    if (source) {
      $('source').href = source;
      $('source-text').textContent = source.replace(/^https:\/\/(www\.)?/, '');
      if (slug === 'pot-mama-s-edina') $('source-hint').textContent = 'Confirm the France Avenue menu in Edina only. If you have a full menu link, choose New link.';
      else if (slug === 'green-2-go-dispensary') $('source-hint').textContent = 'Please confirm you manage this menu for the Hastings store.';
      else if (/flower/.test(new URL(source).pathname)) $('source-hint').textContent = 'We found your flower menu. Choose New link if you have one for the whole shop.';
    } else {
      $('current').hidden = true;
      $('new-link').textContent = 'Menu link';
    }
    for (const key of modes) $(key).addEventListener('click', () => select(key));
    select(source ? 'current' : 'new-link');
    $('loading').hidden = true;
    for (const id of ['location', 'dashboard', 'request']) $(id).hidden = false;
  }

  function select(key) {
    if (pending || key === mode) return;
    mode = key;
    for (const id of modes) {
      $(id).setAttribute('aria-pressed', String(id === mode));
      $(id + '-panel').hidden = id !== mode;
      if (inputs[id]) {
        const field = $(inputs[id]);
        field.disabled = id !== mode;
        field.required = id === mode;
      }
    }
    $('consent').checked = false;
    $('error').hidden = true;
    $('permission').textContent = key === 'provider'
      ? 'I represent this location and would like help connecting our menu.'
      : key === 'upload'
        ? 'I’m authorized to share this file and approve displaying its menu prices on Twin City Cannabis.'
        : 'I represent this location and authorize Twin City Cannabis to check this public menu and display updated prices.';
    $('review').textContent = key === 'provider'
      ? 'This requests a conversation. It does not grant access to your system.'
      : key === 'upload'
        ? 'We review the file before publishing. A CSV is a one-time update.'
        : 'We verify the location and prices first. Reply to Josh to stop price updates the same day.';
    $('submit').textContent = {current:'Confirm menu', 'new-link':'Share new link', upload:'Send file for review', provider:'Request connection help'}[key];
  }

  $('url').addEventListener('blur', () => {
    const raw = $('url').value.trim();
    if (!raw.includes('://') && publicLink('https://' + raw)) $('url').value = 'https://' + raw;
  });

  form.addEventListener('input', event => {
    event.target.setCustomValidity?.('');
    if (['url', 'csv', 'trading-name', 'provider-name'].includes(event.target.id)) $('consent').checked = false;
  });

  function invalid(input, hint) {
    input.setCustomValidity(hint);
    input.reportValidity();
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending || !mode || form.hidden || !$('consent').checked) return;
    $('error').hidden = true;
    for (const input of form.querySelectorAll('input[required]:enabled')) {
      if (!input.value.trim()) return invalid(input, 'Please fill out this field.');
    }
    const url = mode === 'new-link' ? publicLink($('url').value.trim()) : source;
    if (mode === 'new-link' && !url) return invalid($('url'), 'Use a public https:// menu link without login details.');
    const file = $('csv').files[0];
    if (mode === 'upload' && (!file || !/\.csv$/i.test(file.name) || file.size > 1000000 || file.size < 6)) {
      return invalid($('csv'), 'Choose a nonempty CSV file up to 1 MB.');
    }
    const name = $('name').value.trim();
    const email = $('email').value.trim();
    const notes = [
      'Connect your menu • ' + $('submit').textContent + ' • review before publishing',
      $('address').textContent,
      !$('identity').hidden && 'Requested store name: ' + $('trading-name').value.trim(),
      mode === 'provider' && 'Menu provider: ' + $('provider-name').value.trim(),
      ['current', 'new-link'].includes(mode) && 'Public menu URL: ' + url,
      $('permission').textContent,
      $('notes').value.trim() && 'Specials or notes (review only): ' + $('notes').value.trim()
    ].filter(Boolean).join('\n');

    pending = true;
    const label = $('submit').textContent;
    $('fields').disabled = true;
    $('submit').textContent = 'Sending…';
    try {
      let endpoint, body, headers;
      if (mode === 'upload') {
        // Use the normal pending-upload queue only for real CSV files.
        const sample = (await file.slice(0, 8192).text()).trim();
        if (!sample.includes(',') || !/[\r\n]/.test(sample) || sample.includes('\0')) {
          $('fields').disabled = false;
          return invalid($('csv'), 'Choose a CSV with a header and at least one menu row.');
        }
        endpoint = '/menu-upload';
        body = new FormData();
        for (const [key, value] of Object.entries({slug, email, contact:name, consent:'yes', notes, menu_file:file})) body.append(key, value);
      } else {
        endpoint = '/contact';
        headers = {'Content-Type':'application/json'};
        body = JSON.stringify({
          kind:'dispensary', role:'Menu contact', dispensary:shop.name, dispensary_id:slug,
          email, name, menu_consent:mode !== 'provider', message:notes
        });
      }
      const response = await fetch(worker + endpoint, {
        method:'POST', headers, body, cache:'no-store', credentials:'omit',
        redirect:'error', signal:AbortSignal.timeout(25000)
      });
      const receipt = await response.json();
      if (!response.ok || receipt?.ok !== true || receipt.smoke) throw new Error('Not confirmed');
      $('next').textContent = mode === 'provider'
        ? 'Josh will contact you about options for this shop. No connection has been enabled.'
        : 'We’ll check the location and menu before publishing any changes. Josh will email you if he has questions.';
      form.hidden = true;
      form.reset();
      $('receipt').hidden = false;
      $('receipt').focus();
    } catch {
      $('error').textContent = 'We couldn’t confirm receipt. Check your connection and try again, or email Josh. Your entries are still here.';
      $('error').hidden = false;
    } finally {
      $('fields').disabled = false;
      $('submit').textContent = label;
      pending = false;
    }
  });

  // Browser history restores form controls in some engines. Consent never carries over.
  window.addEventListener('pageshow', () => { $('consent').checked = false; });
  start().catch(chooseShop);
})();
