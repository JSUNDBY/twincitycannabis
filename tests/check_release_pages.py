"""Run after build_seo.js to check generated URLs, JSON-LD and retired pages offline."""
from hashlib import sha256
from html import unescape
import json
from pathlib import Path
import re
from urllib.parse import urljoin, urlsplit, unquote
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://twincitycannabis.com'
locs = [node.text for node in ElementTree.parse(ROOT / 'sitemap.xml').findall('./{*}url/{*}loc')]
paths = {urlsplit(url).path.rstrip('/') + '/' for url in locs}
assert len(locs) == len(paths) > 300, 'Sitemap empty, partial or contains duplicate routes'
assert all(url.startswith(SITE + '/') for url in locs)
retired = {'/' + s + '/' for s in json.loads((ROOT / 'scripts/legacy_routes.json').read_text())} - paths
asset_versions = {name: sha256((ROOT / name).read_bytes()).hexdigest()[:8]
                  for name in ("css/styles.css", "consent.js")}
errors = []
structured = 0
handwritten = {'/cloud-nine/', '/munchie-madness/', '/owner/levitated/', '/connect/'}
assert '/owner/levitated/' not in paths
assert 'noindex,nofollow' in (ROOT / 'owner/levitated/index.html').read_text()
assert '/connect/' not in paths
connect = (ROOT / 'connect/index.html').read_text()
assert 'noindex,nofollow' in connect
for asset in ('connect.css', 'connect.js'):
    data = (ROOT / 'connect' / asset).read_bytes()
    assert data and f'"{asset}?v={sha256(data).hexdigest()[:8]}"' in connect, f'Invalid Connect asset {asset}'
for route in sorted(paths | retired | handwritten):
    page = ROOT / route.strip('/') / 'index.html'
    if not page.is_file():
        errors.append((route, 'missing page'))
        continue
    source = page.read_text()
    for asset, version in asset_versions.items():
        for ref in re.findall(r'(?:src|href)="/?(' + re.escape(asset) + r'(?:\?[^"]*)?)"', source):
            if ref != f"{asset}?v={version}":
                errors.append((route, 'stale asset URL', ref))
    if route in handwritten:
        continue
    for block in re.findall(r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', source, re.I | re.S):
        try:
            json.loads(block)
            structured += 1
        except ValueError as exc:
            errors.append((route, str(exc)))
    html = re.sub(r'<script\b.*?</script>', '', source, flags=re.I | re.S)
    if route in retired:
        if ('<!-- tcc-legacy-route -->' not in html or 'content="noindex,follow"' not in html
                or '$' in html or '<nav><a href=' not in html):
            errors.append((route, 'retired page must be price-free with navigation and noindex'))
    else:
        canonical = re.findall(r'<link\s+rel="canonical"\s+href="([^"]+)"', html, re.I)
        if len(canonical) != 1 or canonical[0].rstrip('/') != (SITE + route).rstrip('/'):
            errors.append((route, 'bad canonical', canonical))
    for href in set(re.findall(r'<a\s[^>]*?\bhref="([^"]+)"', html, re.I)):
        if href.startswith('#'):
            continue
        link = urlsplit(urljoin(SITE + route, unescape(href)))
        if link.netloc != 'twincitycannabis.com':
            continue
        target = unquote(link.path).rstrip('/') + '/'
        if target in paths or target in ('/cloud-nine/', '/munchie-madness/', '/connect/'):
            continue
        if (ROOT / target.strip('/')).is_file():
            continue
        errors.append((route, 'unlisted destination', target))
if errors:
    raise SystemExit(f'{len(errors)} page errors, first 8 {errors[:8]}')
print(f'PASS {len(paths)} unique pages, {structured} JSON-LD blocks, {len(retired)} retired pages, canonical and internal links')
