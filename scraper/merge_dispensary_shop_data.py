#!/usr/bin/env python3
"""
Merge dispensary.shop product data into js/data.js.

Reads scraper/data/dispensary_shop_products.json (built by
scraper/dispensary_shop_scrape.py) and merges products into the
TCC.products array using id prefix 'd####'. Pattern follows
merge_nativecare_data.py.

Run after dispensary_shop_scrape.py:
    python3 scraper/dispensary_shop_scrape.py
    python3 scraper/merge_dispensary_shop_data.py
"""

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from normalize import categorize_by_name

# dispensary.shop shelf name -> TCC category, used only when name detection
# returns EXCLUDE and no accessory/junk pattern fired.
SHELF_CATEGORY = {
    "vapes": "cartridge", "vape": "cartridge", "cartridges": "cartridge",
    "flower": "flower",
    "preroll": "pre-roll", "prerolls": "pre-roll", "pre-rolls": "pre-roll", "pre-roll": "pre-roll",
    "concentrates": "concentrate", "concentrate": "concentrate",
    "edibles": "edible", "hemp - edibles": "edible",
    "beverages": "beverage", "hemp - beverages": "beverage", "drinks": "beverage",
    "tinctures": "tincture", "topicals": "topical",
}


def shelf_category(raw_cat):
    """TCC category for a dispensary.shop shelf name, or None. Exact names
    first, then the words shops actually use ("Edibles - D9 THC/CBD",
    "THC Drinks", "Low-Potency Edibles"). Hardware shelves never map."""
    k = (raw_cat or "").strip().lower()
    if not k:
        return None
    if k in SHELF_CATEGORY:
        return SHELF_CATEGORY[k]
    if any(w in k for w in ("electronic", "accessor", "bong", "pipe", "kit", "part", "gardening", "pet")):
        return None
    if "edible" in k:
        return "edible"
    if "drink" in k or "beverage" in k:
        return "beverage"
    if "preroll" in k or "pre-roll" in k:
        return "pre-roll"
    if "vape" in k or "cartridge" in k:
        return "cartridge"
    if "flower" in k:
        return "flower"
    if "concentrate" in k:
        return "concentrate"
    if "tincture" in k:
        return "tincture"
    if "topical" in k:
        return "topical"
    return None
from merge_jane_data import _strip_entries_with_id_prefix

DATA_DIR = Path(__file__).parent / "data"
DS_FILE = DATA_DIR / "dispensary_shop_products.json"
DATA_JS = Path(__file__).parent.parent / "js" / "data.js"

ID_PREFIX = "ds"


def labeled_tincture_pack(row):
    """Recognize a retail single pack from the store's own beverage shelf.

    The label may describe a serving while the potency field describes the
    entire pack. Neither field identifies its basis, so never infer one.
    """
    if ((row.get("category") or "").strip().casefold() != "hemp - beverages"
            or (row.get("type") or "").strip().casefold() != "1pk"
            or row.get("menu_type") != "rec" or not row.get("source_id")
            or (row.get("brand") or "").strip().casefold() in ("", "house", "unknown")):
        return False
    name = row["name"].strip()
    if re.search(r"\b(?:samples?|testers?|empty|droppers?|bottles? only|accessor(?:y|ies))\b", name, re.I):
        return False
    return bool(re.search(r"\btincture\s+[1-9]\d*(?:\.\d+)?\s*mg\s*THC\b.*\(1 pack\)$", name, re.I))


def main():
    if not DS_FILE.exists():
        print("No dispensary_shop_products.json found, skipping")
        return

    with open(DS_FILE) as f:
        payload = json.load(f)
    products = payload.get("products", [])
    if not products:
        print("dispensary_shop_products.json is empty, skipping")
        return

    ds_dispensaries = sorted(set(p["dispensary_id"] for p in products))
    print(f"dispensary.shop dispensaries: {', '.join(ds_dispensaries)}")

    # Group by (name, weight, menu_type) so the same product across multiple
    # shops collapses into one TCC entry with a multi-shop prices dict.
    grouped = {}
    excluded = 0
    for p in products:
        name = p["name"].strip()
        weight = (p.get("weight") or "").strip()
        menu_type = p.get("menu_type", "rec")
        brand = p.get("brand") or "House"
        raw_cat = p.get("category", "")

        # Trust normalize.py: it knows about flower-named accessories (e.g.
        # "Flower Mill" grinders incorrectly normalized as flower), donations,
        # rolling supplies, etc. EXCLUDE wins — drop the product entirely.
        normalized = categorize_by_name(name, brand, raw_cat, weight)
        valid = ("flower", "pre-roll", "cartridge", "edible", "concentrate",
                 "topical", "tincture", "beverage")
        if normalized == "EXCLUDE" or normalized not in valid:
            # Name detection has no opinion. dispensary.shop's shelf names are
            # the store's own taxonomy ("Vapes", "Preroll", "Hemp - Edibles"),
            # so trust a recognized shelf — but never resurrect an explicit
            # accessory/junk match (batteries, sleeves, merch).
            from normalize import _PATTERNS
            probe = f"{name} {brand}"
            junk = (_PATTERNS["EXCLUDE_NOT_PRODUCT"].search(probe)
                    or _PATTERNS["ACCESSORIES_EARLY"].search(probe)
                    or _PATTERNS["ACCESSORIES"].search(probe))
            shelf = shelf_category(raw_cat)
            if junk or not shelf:
                excluded += 1
                continue
            normalized = shelf
        cat = normalized

        key = f"{name}|||{brand}|||{weight}|||{menu_type}"
        if key not in grouped:
            grouped[key] = {
                "name": name,
                "brand": brand,
                "category": cat,
                "menu_type": menu_type,
                "thc": p.get("thc", ""),
                "cbd": p.get("cbd", ""),
                "weight": weight,
                "image": p.get("image", ""),
                "prices": {},
                "tincture_pack": cat == "tincture" and labeled_tincture_pack(p),
            }
        elif grouped[key]["tincture_pack"]:
            # Grouping would lose the individual row's provenance. Never carry
            # the exception over to a duplicate, another shop, or a different SKU.
            grouped[key]["tincture_pack"] = False
        grouped[key]["prices"][p["dispensary_id"]] = p["price"]

    if not DATA_JS.exists():
        print("data.js not found")
        return

    content = DATA_JS.read_text()
    match = re.search(r"TCC\.products\s*=\s*\[", content)
    if not match:
        print("Could not find TCC.products in data.js")
        return

    start = match.end()
    depth = 1
    pos = start
    while depth > 0 and pos < len(content):
        if content[pos] == "[":
            depth += 1
        elif content[pos] == "]":
            depth -= 1
        pos += 1
    end = pos - 1

    products_text = content[start:end]

    products_text, old_count = _strip_entries_with_id_prefix(products_text, ID_PREFIX)
    if old_count:
        print(f"Removed {old_count} old dispensary.shop entries before re-adding")

    if excluded:
        print(f"Skipped {excluded} non-cannabis or unrecognized products")

    new_entries = []
    for key, p in grouped.items():
        if not p["prices"]:
            continue

        prices_js = ", ".join(f"'{k}': {v}" for k, v in sorted(p["prices"].items()))
        low = min(p["prices"].values())
        history = [low] * 8

        name_escaped = p["name"].replace("\\", "\\\\").replace("'", "\\'")
        brand_escaped = p["brand"].replace("\\", "\\\\").replace("'", "\\'")
        image_escaped = (p.get("image") or "").replace('"', '\\"')

        # Keep the store's full name, including its labeled amount. Do not
        # repeat a second, potentially conflicting THC figure in UI badges.
        pack_field = "singlePackTincture: true, " if p["tincture_pack"] else ""
        thc = "" if p["tincture_pack"] else p.get("thc", "")
        entry = (
            f"{{ id: '{ID_PREFIX}{len(new_entries):04d}', "
            f"name: '{name_escaped}', "
            f"brand: '{brand_escaped}', "
            f"category: '{p['category']}', "
            f"strain: null, "
            f"weight: '{p['weight']}', "
            f"{pack_field}thc: '{thc}', "
            f"cbd: '{p.get('cbd', '')}',\n"
            f"      image: \"{image_escaped}\",\n"
            f"      prices: {{ {prices_js} }},\n"
            f"      priceHistory: {json.dumps(history)} }}"
        )
        new_entries.append(entry)

    if new_entries:
        block = ",\n".join(new_entries)
        # No leading comma when the array is empty (a total platform outage
        # can leave nothing ahead of this block), or data.js stops parsing.
        kept = products_text.rstrip().rstrip(",")
        new_products = (kept + ",\n" if kept.strip() else "\n") + block + "\n"
        content = content[:start] + new_products + content[end:]

    DATA_JS.write_text(content)
    print(f"Added {len(new_entries)} dispensary.shop products to data.js")


if __name__ == "__main__":
    main()
