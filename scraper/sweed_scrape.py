#!/usr/bin/env python3
"""
Twin City Cannabis — Sweed POS (sweedpos.com) menu scraper

Pulls product data from dispensaries whose online shop runs on Sweed
(white-label storefront on the shop's own subdomain). Completely
unauthenticated — the storefront's own JSON API answers plain POSTs as
long as a `storeId` HEADER is set (body-only storeId gets a 400).

To add a new Sweed-powered dispensary:
  1. Open their shop, DevTools → Network, look for POSTs to /_api/Products/...
  2. The storeId is in the page's embedded state ("storeId": NNN) or any
     API request body. Add {slug: {base, store_id}} to SWEED_STORES below.

Currently: Legit Cannabis (Rosemount / "South Metro"), My Dealer (Bayport)

Sweede (sweede.io) is the same company's marketplace storefront, also served
on a shop's own subdomain. It has no /_api; it answers a GraphQL POST at
/graphql keyed by the office slug in the menu URL. Those shops go in
SWEEDE_STORES and land in the same output file.

Output: scraper/data/sweed_products.json
"""

import json
import re
from pathlib import Path

import raw_archive

import requests

DATA_DIR = Path(__file__).parent / "data"
OUTPUT_FILE = DATA_DIR / "sweed_products.json"

SWEED_STORES = {
    "legit-cannabis": {
        "name": "Legit Cannabis (Rosemount)",
        "base": "https://shop.mnlegitcannabis.com",
        "store_id": 434,
    },
    # Added 2026-10-07 after the owner (Brandon Van Asten) gave written
    # permission by email to read the public menu. His storefront runs on
    # Sweed's newer web-ui-prime platform: the shared API host answers the same
    # GetProductList POST and the storeId (from the page's embedded state)
    # picks the store. His own domain 404s on /_api, so base is the shared host.
    "my-dealer-bayport": {
        "name": "My Dealer (Bayport)",
        "base": "https://web-ui-prime.sweedpos.com",
        "store_id": 931,
    },
    # 2026-12-05: shops that lost their menu to the Weedmaps block (2026-11-14).
    # Read from each shop's own public storefront on notice with opt-out.
    "dinky-dope-dispensary": {
        "name": "Dinky Dope (Minneapolis)",
        "base": "https://shop.dinkydope.com",
        "store_id": 609,
    },
}

# Sweede storefronts. office_slug is the path segment after /dispensary/ in
# the shop's menu URL.
SWEEDE_STORES = {
    # Owner ticked menu consent on the claim form 2026-10-31. His Weedmaps
    # menu has been unreadable since the 406 block began 2026-11-14.
    "unanimous-cannabis": {
        "name": "Unanimous Cannabis (Minneapolis)",
        "base": "https://shop.unanimouscannabis.com",
        "office_slug": "minneapolis-mn-55408-unanimous-cannabis",
    },
}

SWEEDE_QUERY = (
    "query GetOfficeProducts($officeSlug:String!,$offset:Int,$limit:Int){"
    "getProducts(officeSlug:$officeSlug,offset:$offset,limit:$limit){count list{"
    "id name label positions{price specialPrice isSpecial rangeFrom} "
    "labResult{thc cbd measurement} category{name} brand{name} logo{x1}}}}"
)

HEADERS = {
    "Content-Type": "application/json",
    "User-Agent": "Mozilla/5.0 (compatible; TCC/1.0)",
}

SKIP_CATEGORIES = {"accessories", "accessory", "merch", "apparel", "gear"}


def category_map(canonical):
    """Map Sweed category canonicalNames to TCC categories."""
    c = (canonical or "").lower()
    if c in SKIP_CATEGORIES:
        return None
    if "flower" in c:
        return "flower"
    if "pre-roll" in c or "preroll" in c:
        return "pre-roll"
    if "vape" in c or "cart" in c or "disposable" in c:
        return "cartridge"
    if "edible" in c or "gumm" in c:
        return "edible"
    if "beverage" in c or "drink" in c or "seltzer" in c:
        return "beverage"
    if "concentrate" in c or "extract" in c:
        return "concentrate"
    if "tincture" in c or "capsule" in c:
        return "tincture"
    if "topical" in c:
        return "topical"
    return None


def strain_type(product):
    """sativa/indica/hybrid from Sweed's strain prevalence, else ''."""
    prev = (((product.get("strain") or {}).get("prevalence") or {}).get("canonicalName") or "")
    if "sativa" in prev:
        return "sativa"
    if "indica" in prev:
        return "indica"
    if "hybrid" in prev:
        return "hybrid"
    return ""


def scrape_store(slug, config):
    url = f"{config['base']}/_api/Products/GetProductList"
    all_products = []
    raw_items = []
    page = 1
    total = None

    # Cap the page walk. Every other paginator here has one; without it a
    # bogus "total" that keeps serving items spins forever against the API.
    while page <= 60:
        body = {
            "filters": {},
            "page": page,
            "pageSize": 100,
            "sortingMethodId": 7,
            "searchTerm": "",
            "platformOs": "web",
        }
        # storeId goes in a HEADER — the API 400s when it is only in the body.
        headers = dict(HEADERS)
        headers["storeId"] = str(config["store_id"])
        resp = requests.post(url, json=body, headers=headers, timeout=20)
        resp.raise_for_status()
        data = resp.json()
        items = data.get("list") or []
        total = data.get("total") or len(items)
        raw_items.extend(items)

        for p in items:
            cat_canonical = ((p.get("category") or {}).get("canonicalName") or "")
            category = category_map(cat_canonical)
            if not category:
                continue

            base_name = (p.get("name") or "").strip()
            if not base_name:
                continue
            brand = ((p.get("brand") or {}).get("name") or "").strip() or "House"
            stype = strain_type(p)

            for v in p.get("variants") or []:
                price = v.get("promoPrice") or v.get("price")
                if not price or float(price) <= 0:
                    continue

                vname = (v.get("name") or "").strip()
                # Weight from unitSize (e.g. 3.5 G), falling back to the
                # variant name ("3.5g", "1g").
                weight = ""
                unit = v.get("unitSize") or {}
                if unit.get("value") and (unit.get("unitAbbr") or "").upper() == "G":
                    weight = f"{unit['value']:g}g"
                elif re.match(r"^[\d.]+\s*g$", vname, re.IGNORECASE):
                    weight = vname.lower().replace(" ", "")

                thc = ""
                labs = v.get("labTests") or {}
                thc_vals = ((labs.get("thc") or {}).get("value")) or []
                if thc_vals:
                    thc = f"{thc_vals[0]}%"
                cbd = ""
                cbd_vals = ((labs.get("cbd") or {}).get("value")) or []
                if cbd_vals:
                    cbd = f"{cbd_vals[0]}%"

                # One entry per variant, weight in the name when it isn't
                # already there (keeps multi-size products distinct).
                name = base_name
                if weight and weight not in name.lower().replace(" ", ""):
                    name = f"{base_name} | {vname or weight}"

                images = v.get("images") or p.get("images") or []

                all_products.append({
                    "dispensary_id": slug,
                    "name": name,
                    "brand": brand,
                    "category": category,
                    "menu_type": "rec",
                    "thc": thc,
                    "cbd": cbd,
                    "price": float(price),
                    "weight": weight,
                    "image": images[0] if images else "",
                    "strain_type": stype,
                    "source": "sweed",
                })

        if page * 100 >= (total or 0) or not items:
            break
        page += 1

    print(f"  {config['name']}: {total} listed -> {len(all_products)} cannabis variants")
    raw_archive.record("sweed", slug, raw_items, expected=total)
    return all_products


def sweede_category(name):
    """Map a Sweede store category name to a TCC category."""
    c = (name or "").lower()
    if c == "bud":
        return "flower"
    if "treat" in c:
        return "edible"
    return category_map(c)


def scrape_sweede_store(slug, config):
    url = f"{config['base']}/graphql"
    all_products = []
    raw_items = []
    offset = 0
    total = None

    while offset < 6000:
        body = {
            "operationName": "GetOfficeProducts",
            "query": SWEEDE_QUERY,
            "variables": {"officeSlug": config["office_slug"],
                          "offset": offset, "limit": 100},
        }
        resp = requests.post(url, json=body, headers=HEADERS, timeout=20)
        resp.raise_for_status()
        data = ((resp.json().get("data") or {}).get("getProducts")) or {}
        items = data.get("list") or []
        total = data.get("count") or len(items)
        raw_items.extend(items)

        for p in items:
            category = sweede_category((p.get("category") or {}).get("name"))
            if not category:
                continue
            # Stores prefix names with "^" to pin them to the top of a list.
            name = (p.get("name") or "").lstrip("^ ").strip()
            if not name:
                continue

            # The single-unit price: a position with no quantity range, or
            # the one that starts at 1. Higher ranges are multi-buy totals.
            price = None
            for pos in p.get("positions") or []:
                if pos.get("rangeFrom") in (None, 1):
                    special = pos.get("specialPrice")
                    price = special if pos.get("isSpecial") and special else pos.get("price")
                    break
            if not price or float(price) <= 0:
                continue

            # Sweede has no size field; the store writes it in the name.
            weight = ""
            m = re.search(r"(\d*\.?\d+)\s*(?:grams?|g)\b", name, re.IGNORECASE)
            if m and float(m.group(1)) > 0:
                weight = f"{float(m.group(1)):g}g"

            lab = p.get("labResult") or {}
            unit = "mg" if lab.get("measurement") == 2 else "%"
            thc = f"{lab['thc']:g}{unit}" if lab.get("thc") else ""
            cbd = f"{lab['cbd']:g}{unit}" if lab.get("cbd") else ""
            label = (p.get("label") or "").lower()

            all_products.append({
                "dispensary_id": slug,
                "name": name,
                "brand": ((p.get("brand") or {}).get("name") or "").strip() or "House",
                "category": category,
                "menu_type": "rec",
                "thc": thc,
                "cbd": cbd,
                "price": float(price),
                "weight": weight,
                "image": ((p.get("logo") or {}).get("x1") or ""),
                "strain_type": label if label in ("sativa", "indica", "hybrid") else "",
                "source": "sweed",
            })

        offset += 100
        if offset >= (total or 0) or not items:
            break

    print(f"  {config['name']}: {total} listed -> {len(all_products)} cannabis products")
    raw_archive.record("sweed", slug, raw_items, expected=total)
    return all_products


def main():
    print("Sweed scraper: Legit Cannabis")
    all_products = []
    for slug, config in SWEEDE_STORES.items():
        try:
            all_products.extend(scrape_sweede_store(slug, config))
        except Exception as e:
            print(f"  ERROR scraping {config['name']}: {e}")
            raw_archive.record("sweed", slug, [], status="failed")
    for slug, config in SWEED_STORES.items():
        try:
            all_products.extend(scrape_store(slug, config))
        except Exception as e:
            print(f"  ERROR scraping {config['name']}: {e}")
            raw_archive.record("sweed", slug, [], status="failed")

    print(f"\nTotal Sweed products: {len(all_products)}")
    if not all_products:
        # Never clobber the last good file with an empty scrape: the
        # merge falls back to it, so an empty write deletes these shops
        # from the site until a later scrape succeeds.
        print("No products scraped \u2014 leaving the existing file untouched")
        raise SystemExit(1)
    with open(OUTPUT_FILE, "w") as f:
        json.dump(all_products, f, indent=2)
    print(f"Saved to {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
