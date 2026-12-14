#!/usr/bin/env python3
"""
Twin City Cannabis — dispensary.shop platform scraper

Fetches menu data from any shop hosted on dispensary.shop, a multi-tenant
SaaS platform built on Remix. Each tenant publishes their menu at
https://<slug>.dispensary.shop/rec/menu, with all product data embedded
as JSON in window.__remixContext.

To onboard a new shop:
  1. Add a tuple to KNOWN_SHOPS below: (TCC_dispensary_id, hostname)
  2. Run: python3 scraper/dispensary_shop_scrape.py
  3. Run: python3 scraper/merge_dispensary_shop_data.py

Output: scraper/data/dispensary_shop_products.json
"""

import json
import os
import re
import sys
import time
from datetime import datetime
from pathlib import Path

import requests

import raw_archive
from menu_retry import PageReads

READS = PageReads()

DATA_DIR = Path(__file__).parent / "data"
DATA_DIR.mkdir(exist_ok=True)
OUT_FILE = DATA_DIR / "dispensary_shop_products.json"

# Map TCC dispensary id -> dispensary.shop hostname.
# Add new shops here when they come online.
KNOWN_SHOPS = [
    ("fort-road-cannabis-llc", "fortroadcannabis.dispensary.shop"),
    ("twin-cities-cannabis-richfield", "twincitiescannabis.dispensary.shop"),
    ("aurora-cannabis-prior-lake", "priorlakedispo.dispensary.shop"),
    # Discovered 2026-08-28 by probing menu-less shops' websites:
    ("higher-place", "higherplace.dispensary.shop"),
    ("twin-cities-high-llc", "twincitieshigh.dispensary.shop"),
    ("flipside-dispensary-and-music", "flipsideflipside.dispensary.shop"),
    ("green-leaf-depot", "greenleafdepot.dispensary.shop"),
    ("green-apple-cannabis", "greenapplecannabis.dispensary.shop"),
    ("black-bear-weed-dispensary-winona", "blackbear.dispensary.shop"),
    ("coastless", "coastlesscannabis.dispensary.shop"),
    # Just-opened Minneapolis shop (Hiawatha Ave), added 2026-08-28:
    ("levitated-cannabis", "levitateddispensary.dispensary.shop"),
    ("voyager-cannabis-co", "voyager-mankato.dispensary.shop"),
    # Owner claimed the listing with menu consent ticked, 2026-11-14. His
    # Weedmaps menu has been unreadable since the 406 block began that day;
    # this is the shop's own storefront (linked from docdabs.com).
    ("dabney-s-cannabis-co", "dabneys.dispensary.shop"),
    # 2026-12-05: shops that lost their menu to the Weedmaps block (2026-11-14).
    # Read from each shop's own public storefront on notice with opt-out.
    ("green-canopy-inc", "greencanopymn.dispensary.shop"),
    ("urban-green-dispensary", "urbangreen.dispensary.shop"),
    ("bloomn", "bloomncannabis.dispensary.shop"),
]

# dispensary.shop categories that are never cannabis products and should
# be dropped at scrape time. Uses normalized lowercase comparison so
# variants like "PIPES", "Water Pipes", "papers & lighters" all match.
EXCLUDED_RAW_CATEGORY_TOKENS = (
    "pipe", "pipes",
    "seed", "seeds",
    "merch", "apparel", "clothing",
    "paper", "papers", "lighter", "lighters", "rolling paper",
    "accessor",  # accessories / accessory
    "grinder", "grinders",
    "battery", "batteries",
    "tray", "rolling tray",
)


def is_excluded_category(raw_category):
    """True when the raw category string matches an excluded token."""
    if not raw_category:
        return False
    norm = raw_category.lower()
    for token in EXCLUDED_RAW_CATEGORY_TOKENS:
        if token in norm:
            return True
    return False


PROXY_URL = os.environ.get("PROXY_URL", "")
PROXIES = {"http": PROXY_URL, "https": PROXY_URL} if PROXY_URL else None

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                  "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 TCCBot/1.0",
    "Accept": "text/html,application/xhtml+xml",
    "Accept-Language": "en-US,en;q=0.9",
}


def extract_remix_context(html):
    """Brace-match the JS object after `window.__remixContext = ` out of the HTML."""
    i = html.find("window.__remixContext")
    if i < 0:
        return {}
    j = html.find("=", i) + 1
    while j < len(html) and html[j] in " \t":
        j += 1
    depth = 0
    in_str = False
    escape = False
    quote = None
    end = j
    for k in range(j, len(html)):
        c = html[k]
        if escape:
            escape = False
            continue
        if c == "\\" and in_str:
            escape = True
            continue
        if in_str:
            if c == quote:
                in_str = False
            continue
        if c in '"\'':
            in_str = True
            quote = c
            continue
        if c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                end = k + 1
                break
    raw = html[j:end]
    try:
        return json.loads(raw)
    except json.JSONDecodeError as e:
        print(f"  JSON parse error: {e}", file=sys.stderr)
        return {}


def normalize_product(raw, dispensary_id):
    """Convert one dispensary.shop product to TCC merger schema."""
    # Drop non-cannabis categories at the door (pipes, seeds, merch, accessories,
    # grinders, etc.) — these are sold by some shops but don't belong on TCC.
    if is_excluded_category(raw.get("category", "")):
        return None

    # Prices on dispensary.shop are integer cents.
    pretax = raw.get("pre_tax_price")
    posttax = raw.get("post_tax_price")
    price_cents = pretax if pretax is not None else posttax
    if not isinstance(price_cents, (int, float)) or price_cents <= 0:
        return None
    price = round(price_cents / 100, 2)

    # Potencies: list of {name, value}. Find THC and CBD; keep unit (% vs mg).
    thc, cbd = "", ""
    for pot in raw.get("potencies") or []:
        n = (pot.get("name") or "").lower()
        v = pot.get("value")
        if v in (None, ""):
            continue
        unit = "mg" if "mg" in n else "%"
        if "thc" in n and "cbd" not in n and not thc:
            thc = f"{v}{unit}"
        elif "cbd" in n and "thc" not in n and not cbd:
            cbd = f"{v}{unit}"

    weight = ""
    wv = raw.get("weight_volume")
    uom = raw.get("weight_volume_uom")
    if wv and uom:
        weight = f"{wv} {uom}".strip()

    name = (raw.get("product_name") or raw.get("name") or "").strip()
    brand = (raw.get("brand") or "").strip()
    if not name:
        return None

    return {
        "dispensary_id": dispensary_id,
        "source_id": raw.get("product_id"),
        "name": name,
        "brand": brand or "House",
        "category": (raw.get("category") or "").strip(),
        "type": (raw.get("type") or "").strip(),
        "weight": weight,
        "thc": thc,
        "cbd": cbd,
        "image": raw.get("image_url") or "",
        "price": price,
        "description": (raw.get("description") or "").strip()[:500],
        "menu_type": "rec",
    }


def _get_page(url):
    response = requests.get(url, headers=HEADERS, proxies=PROXIES, timeout=30)
    response.raise_for_status()
    return response


def scrape_shop(dispensary_id, hostname):
    # 2026-08-28 rewrite: the platform moved to streamed Remix routes — the
    # /rec/menu page's initial context no longer holds products (they arrive
    # in deferred carousel chunks, capped at ~12 each). The full catalog now
    # lives on the paginated "all products" browse route, whose per-shop slug
    # is linked from the menu page nav: /rec/all-products/nb/<slug>?page=N
    # (20 products a page, `total` in the same loaderData group).
    menu_url = f"https://{hostname}/rec/menu"
    print(f"[{dispensary_id}] fetching {menu_url}")
    try:
        r = READS.read(f"{dispensary_id} menu", lambda: _get_page(menu_url))
    except Exception as e:
        print(f"  HTTP error: {e}")
        raw_archive.record("dispensary.shop", dispensary_id, [], status="failed")
        return []

    m = re.search(r'href="(/rec/all-products/nb/[a-z0-9]+)"', r.text)
    if m:
        browse_path = m.group(1)
    elif '/rec/search' in r.text:
        # Some shops (twin-cities-high) have no all-products nav button;
        # /rec/search with no query lists the full catalog, same loaderData.
        browse_path = "/rec/search"
    else:
        print("  could not find all-products browse link on menu page")
        raw_archive.record("dispensary.shop", dispensary_id, [], status="failed")
        return []

    seen = set()
    products = []
    raw_items = []
    error = False
    page = 1
    total = None
    received = 0
    while True:
        url = f"https://{hostname}{browse_path}?page={page}"
        try:
            r = READS.read(f"{dispensary_id} page {page}", lambda: _get_page(url))
        except Exception as e:
            print(f"  HTTP error on page {page}: {e}")
            error = True
            break

        ctx = extract_remix_context(r.text)
        if not ctx:
            print(f"  could not parse remix context on page {page}")
            error = True
            break

        # The provider counts raw rows, while the catalog deduplicates IDs.
        # Only trust the browse group for this page, never a related carousel.
        group = _browse_group(ctx)
        if group is None:
            print(f"  missing browse metadata on page {page}")
            error = True
            break
        count, limit, start = (group[k] for k in ("total", "limit", "offset"))
        rows = group["products"]
        if (limit <= 0 or start != received or count < 0
                or (total is not None and total != count)
                or len(rows) != min(limit, count - start)
                or any(not isinstance(p, dict) or not p.get("product_id") for p in rows)):
            print(f"  incomplete or shifted browse page {page}")
            error = True
            break
        total = count
        received += len(rows)
        for p in rows:
            pid = p["product_id"]
            if pid in seen:
                continue
            seen.add(pid)
            raw_items.append(p)
            normalized = normalize_product(p, dispensary_id)
            if normalized:
                products.append(normalized)

        if received == total:
            break
        if page >= 60:
            error = True
            break
        page += 1
        time.sleep(0.5)  # gentle pacing

    print(f"  {received}/{total} menu rows, {len(seen)} unique IDs, {len(products)} priced")
    status = "ok" if not error else ("partial" if raw_items else "failed")
    raw_archive.record("dispensary.shop", dispensary_id, raw_items, status=status, expected=total)
    return products


def _browse_group(node):
    if isinstance(node, dict):
        if (isinstance(node.get("products"), list)
                and all(type(node.get(k)) is int for k in ("total", "limit", "offset"))):
            return node
        node = node.values()
    elif not isinstance(node, list):
        return None
    for child in node:
        group = _browse_group(child)
        if group is not None:
            return group
    return None


def main():
    all_products = []
    for dispensary_id, hostname in KNOWN_SHOPS:
        all_products.extend(scrape_shop(dispensary_id, hostname))

    if not all_products:
        # Never clobber the last good file with an empty scrape: the
        # merge falls back to it, so an empty write deletes these shops
        # from the site until a later scrape succeeds.
        print("No products scraped \u2014 leaving the existing file untouched")
        raise SystemExit(1)
    payload = {
        "scraped_at": datetime.utcnow().isoformat() + "Z",
        "shop_count": len(KNOWN_SHOPS),
        "product_count": len(all_products),
        "products": all_products,
    }
    OUT_FILE.write_text(json.dumps(payload, indent=2, ensure_ascii=False))
    print(f"\nWrote {len(all_products)} products to {OUT_FILE.relative_to(Path.cwd()) if OUT_FILE.is_relative_to(Path.cwd()) else OUT_FILE}")


if __name__ == "__main__":
    main()
