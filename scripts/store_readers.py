"""Extract conservative prices from captured public first-party menu pages."""

import json
import re
from decimal import Decimal
from pathlib import Path
from urllib.parse import urlsplit

from bs4 import BeautifulSoup

SOURCES = json.loads(Path(__file__).with_name("store_sources.json").read_text(encoding="utf-8"))

CATEGORIES = {"flower", "pre-rolls", "edibles", "beverages", "vapes", "concentrates"}
FLOWHUB_CATEGORIES = {
    "cbd", "chocolate", "concentrates", "drinkables", "edibles", "flower",
    "gummies", "hemp derived lphp or delta 9", "infused flower", "infused preroll",
    "non thc", "preroll", "snacks", "unregulated thc beverages",
    "unregulated thc edibles", "vapes",
}
BLAZE_CATEGORIES = {
    "flower": "flower",
    "deli-flower": "flower",
    "pre-rolls": "pre-roll",
    "pre-roll": "pre-roll",
    "prerolls": "pre-roll",
    "preroll": "pre-roll",
    "vape": "cartridge",
    "vape-pens": "cartridge",
    "vapes": "cartridge",
    "cartridges": "cartridge",
    "edibles": "edible",
    "high-potency-edibles": "edible",
    "concentrates": "concentrate",
    "topicals": "topical",
    "tinctures": "tincture",
    "beverages": "beverage",
}
PRICE = re.compile(r"\$\s*(\d{1,4}|\d{1,3},\d{3})(?:\.(\d{2}))?")
WEIGHT = re.compile(
    r"(?<![\w.])(?:\d+(?:[./]\d+)?|\.\d+)\s*(?:grams?|mg|g|ounces?|oz)\b",
    re.I,
)
OFFER_EXCLUSION = re.compile(
    r"\b(?:coming soon|sold out|out of stock|not available|unavailable|out of season|"
    r"pre-?order only|on sale|sale price|special offer|discount(?:ed)?|bogo|"
    r"buy \d|with purchase|members only|while supplies last|regular price)\b|\d+\s*%\s*off",
    re.I,
)
STRUCK_PRICE = "s, del, strike, .text-decoration-line-through, [style*='line-through']"
HIDDEN_STYLE = re.compile(r"(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b", re.I)
ACCESSORY = re.compile(
    r"\b(?:accessories|apparel|bongs?|cap & crusher|chillum|cones?|erig|hemp wraps?|"
    r"lighter|roach clips?|rolling papers?|shirts?|hoodies)\b|\b(?:bowl pipes?|glass pipes?)\b",
    re.I,
)


def _visible(tag):
    return not any(
        node.has_attr("hidden")
        or node.get("aria-hidden") == "true"
        or HIDDEN_STYLE.search(node.get("style", ""))
        or node.name in {"script", "style", "template"}
        or any("__VisuallyHidden-" in cls for cls in node.get("class", []))
        for node in (tag, *tag.parents)
    )


def _text(tag, selector=None):
    if tag is not None and selector:
        tag = tag.select_one(selector)
    if not tag:
        return ""
    visible_parts = (part.strip() for part in tag.strings if _visible(part.parent))
    return " ".join(part for part in visible_parts if part)


def _value(card, selector):
    tags = (tag for tag in card.select(selector) if _visible(tag))
    return _text(next(tags, None))


def _price(label):
    match = PRICE.fullmatch(label)
    if match:
        dollars, cents = match.groups()
        amount = Decimal(f"{dollars.replace(',', '')}.{cents or '00'}")
        if 0 < amount < 10000:
            return amount
    return None


def _name_with_brand(name, brand):
    clean_name = re.sub(r"[^\w]", "", name.casefold())
    clean_brand = re.sub(r"[^\w]", "", brand.casefold())
    if clean_brand and clean_brand not in clean_name:
        return f"{brand} | {name}"
    return name


def _available(card, button):
    return (
        _visible(card)
        and button is not None
        and _visible(button)
        and not button.has_attr("disabled")
        and button.get("aria-disabled") != "true"
        and not OFFER_EXCLUSION.search(_text(card))
        and not card.select_one(STRUCK_PRICE)
    )


def _blaze(soup):
    for card in soup.select(".product-card__content, .product-card-horizontal__content"):
        button = card.select_one("button.cart-icon-actions__actions")
        if not _available(card, button):
            continue

        title = card.select_one(".product-card__name, .product-card-horizontal__name")
        link = title.find_parent("a", href=True) if title else None
        name = _text(title)
        if card.select_one(".cart-icon-actions__discounted-price-text"):
            continue
        labels = [tag for tag in card.select(".cart-icon-actions__price-text") if _visible(tag)]
        price = _price(_text(labels[0])) if len(labels) == 1 else None
        if not link or not name or price is None or ACCESSORY.search(name):
            continue

        path = link["href"].rstrip("/")
        sections = path.rsplit("/", 2)
        category = BLAZE_CATEGORIES.get(sections[-2]) if len(sections) == 3 else None
        if not category or "/products/" not in path:
            continue

        size = _value(card, ".product-card__product-size, .product-card-horizontal__product-size")
        if "," in size:
            continue
        if not size:
            weights = set(WEIGHT.findall(name))
            size = weights.pop() if len(weights) == 1 else ""
        brand = _value(card, ".product-card__brand-name, .product-card-horizontal__brand-name")
        yield path, {
            "name": _name_with_brand(name, brand),
            "price": price,
            "size": size,
            "category": category,
        }


def _sweede_category(name, card):
    if ACCESSORY.search(name):
        return None
    # Sweede's links omit the product category. Use the rendered product form
    # and cannabinoid labels, preserving a generic category when the form is unclear.
    if re.search(r"\bclone\b", name, re.I):
        return "clone"
    if re.search(r"\bpre[- ]?rolls?\b", name, re.I):
        return "pre-roll"

    context = _text(card)
    cannabinoid = re.search(r"\b(?:CBD|THC|hemp derived)\b", context, re.I)
    if re.search(r"\b(?:vapes?|disposable|cartridge|cart)\b", name, re.I):
        return "cartridge" if cannabinoid else None
    if re.search(r"\btincture\b", name, re.I):
        return "tincture" if cannabinoid else None
    if re.search(r"\b(?:balm|bath bomb|body butter|body rub|salve|soap)\b", name, re.I):
        return "topical" if cannabinoid else None
    if re.search(r"\b(?:beverage|cola|creme|lemonade|seltzer|soda|tea|root beer)\b", name, re.I):
        if cannabinoid and not re.search(r"\btea\b.*\d\s*g\b", name, re.I):
            return "beverage"
    if re.search(r"\b(?:gummies|bon bons?|chocolate|cookies|pretzels)\b", name, re.I):
        if cannabinoid or re.search(r"\bGummies\b.*?\d\s*mg\b", name, re.I):
            return "edible"
    if cannabinoid and (
        re.search(r"\b(?:flower|prepackaged)\b", name, re.I)
        or re.search(r"\bTHC:\s*\d+(?:\.\d+)?\s*%", context, re.I)
        and (WEIGHT.search(name) or re.search(r"\b\d+\.\d+\s*$", name))
    ):
        return "flower"
    return "cannabis" if cannabinoid else None


def _sweede(soup):
    for card in soup.select('a.sw-BhpxBk[href*="/menu/product/"]'):
        button = card.select_one(".sw-3SY6sF button")
        if not _available(card, button) or _text(button.select_one(".sw-dynomf")) != "Add to cart":
            continue
        name = _value(card, ".sw-3DTf_d")
        category = _sweede_category(name, card) if name else None
        if not category:
            continue
        brand = _value(card, ".sw-TEaFcG")
        path = card["href"].rstrip("/")
        variants = [tag for tag in card.select(".sw-P-h3ai > .sw-1ZLBZK") if _visible(tag)]
        for variant in variants:
            size = _value(variant, ".sw-_ECY23")
            price = _price(_value(variant, "span.sw-3A7ngj.sw-25mdbb.sw-2Jv_HX"))
            if price is None or (len(variants) > 1 and not size):
                continue
            yield path, {
                "name": _name_with_brand(name, brand),
                "price": price,
                "size": size,
                "category": category,
            }


def _flowhub_rows(soup):
    for card in soup.select(".flowhub-product-card"):
        if not _visible(card) or OFFER_EXCLUSION.search(_text(card)) or card.select_one(STRUCK_PRICE):
            continue
        link = card.select_one("a.flowhub-product-card-link[href]")
        button = card.select_one('button:not([disabled]):not([aria-disabled="true"])')
        if not link or not button or _text(button).casefold() != "add to bag":
            continue
        category = _text(card, ".product-category")
        name = _text(card, ".product-name")
        if not name or category.casefold() not in FLOWHUB_CATEGORIES:
            continue
        if category.casefold() == "non thc":
            description = f"{name} {_text(card, '.product-potency')}"
            if not re.search(r"\bCB[DGN]\b", description, re.I):
                continue
        badge = _text(card, ".product-badges")
        if badge:
            continue
        prices = []
        sizes = []
        for label in card.select(".product-pricing"):
            value = label.get_text(" ", strip=True)
            if value.startswith("/"):
                if _visible(label):
                    sizes.append(value[1:].strip())
            else:
                prices.append(label)
        current = [label for label in prices if _visible(label)]
        price = _price(_text(current[0])) if len(current) == 1 else None
        if price is None or len(set(sizes)) > 1:
            continue
        size = sizes[0] if sizes and sizes[0].casefold() != "nan" else ""
        row = dict(
            name=_name_with_brand(name, _text(card, ".product-brand")),
            price=price,
            size=size,
            category=category,
        )
        yield link["href"], row


def _cards(soup, selector):
    for tag in soup.select(selector):
        if (_visible(tag) and not OFFER_EXCLUSION.search(_text(tag))
                and not tag.select_one(STRUCK_PRICE + ", button[disabled], button[aria-disabled=true]")):
            yield tag


def _offer(name, price, size, category, tax='unknown'):
    return dict(name=name, price=price, size=size, category=category, tax=tax)


def blaine(soup):
    for section in soup.select('section[id]'):
        category = section['id']
        if category not in CATEGORIES:
            continue
        for card in _cards(section, 'li.group'):
            heading = card.select_one('h3')
            if not heading:
                continue
            name = _text(heading)
            sub = _text(card.select_one('p .truncate'))
            if sub and sub.casefold() not in name.casefold():
                name += ' · ' + sub
            size = _text(card.select_one('p .num.text-moss'))
            prices = [v for v in (_price(_text(span)) for span in heading.parent.select('span.num')) if v]
            if len(prices) == 1 and _text(heading.parent).count('$') == 1:
                tax = "before tax" if re.search(r"\bbefore tax\b", _text(card), re.I) else "unknown"
                yield _offer(name, prices[0], size, category, tax)


def loonatixz(soup):
    # The standalone price is the smallest pack. Only use a variant if explicitly paired.
    for card in _cards(soup, '.menu-block .item-details'):
        title = re.sub(r'\s*-\s*newly added\s*$', '', _text(card.select_one('h4')), flags=re.I)
        group = _text(card.find_parent(class_='menu-block').find_previous('h4')).upper()
        desc = _text(card.select_one('p'))
        tax = 'tax included' if re.search(r'includes tax|tax included', desc, re.I) else 'unknown'
        price = _price(_text(card.select_one('.prices')))
        if group == 'FLOWER MENU':
            variants = re.findall(r'\$\s*(\d+(?:\.\d\d)?)\s*-\s*(1/8th|qtr)\b', desc, re.I)
            if variants and len(variants) == desc.count('$') and Decimal(variants[0][0]) == price:
                for value, unit in variants:
                    yield _offer(title, Decimal(value), '1/8 oz' if unit.lower() == '1/8th' else '1/4 oz',
                                'flower', tax)
        elif group in ('PRE-ROLLS', 'VAPE CARTS') and price and '$' not in desc:
            yield _offer(title, price, '', 'pre-rolls' if group == 'PRE-ROLLS' else 'vapes', tax)


def east_bethel(soup):
    category = _text(soup.title).split(' · ')[0].lower()
    if category not in CATEGORIES:
        return
    for card in _cards(soup, 'a.glass-baked'):
        fields = card.select('div.mt-auto > p')
        if fields and _text(card).count('$') == 1:
            price = _price(_text(fields[0]))
            if price:
                size = _text(fields[1]) if len(fields) == 2 else ''
                yield _offer(_text(card.select_one('h3')), price, size, category)


def obuds(soup):
    for card in _cards(soup, 'article.group'):
        parts = card.select('p')
        if len(parts) != 2:
            continue
        category = _text(parts[0]).lower().replace('cannabis flower', 'flower')
        price = _price(re.sub(r'\s*/\s*each$', '', _text(parts[1]), flags=re.I))
        # The shop files batteries under edibles and papers under pre-rolls.
        name = _text(card.select_one('h3'))
        if category == 'pre-rolls' and not re.search(r'\bpre[- ]?roll', name, re.I):
            continue
        if category == 'edibles' and not re.search(
                r'\b(gumm(?:y|ie)s?|cookies|choc(?:olate)? bar|pretzel bites)\b', name, re.I):
            continue
        if category not in {'flower', 'vapes', 'pre-rolls', 'concentrates', 'edibles', 'tinctures'}:
            continue
        if price and 'Add to Cart' in _text(card):
            yield _offer(name, price, "", category)


def saint_paul(soup):
    category = _text(soup.find('h1')).split(' Menu')[0].lower().replace('vapes & cartridges', 'vapes')
    if category not in CATEGORIES:
        return
    for card in _cards(soup, 'article.spc-card'):
        name = _text(card.select_one('.spc-card__title'))
        brand = _text(card.select_one('.spc-card__brand'))
        if name and brand and brand.casefold() not in name.casefold():
            name = brand + ' · ' + name
        for item in card.select('.spc-card__prices li'):
            price = _price(_text(item.select_one('b')))
            if price and _text(item).count('$') == 1:
                yield _offer(name, price, _text(item.select_one('span')), category)


FLOWHUB = (".flowhub-product-card", _flowhub_rows)
BLAZE = (".product-card__content, .product-card-horizontal__content", _blaze)
SWEEDE = ('a.sw-BhpxBk[href*="/menu/product/"]', _sweede)
STRUCTURE = {
    "aficionados": FLOWHUB,
    "chaska-creek-cannabis": FLOWHUB,
    "kodjo-s-dispensary": FLOWHUB,
    "minne-organix": FLOWHUB,
    "da-spot-dispensary-wellness": BLAZE,
    "farmer-s-cannabis-company": BLAZE,
    "green-2-go-dispensary": BLAZE,
    "pot-mama-s-edina": BLAZE,
    "grounded-gardens": SWEEDE,
    "hws-cannabis-company": SWEEDE,
    "5d-dispensary-llc": ("a.glass-baked", east_bethel),
    "lucid-leaf-2": ("section[id] li.group", blaine),
    "loonatixz-genetixz": (".menu-block .item-details", loonatixz),
    "o-buds-llc": ("article.group", obuds),
    "st-paul-cannabis": ("article.spc-card", saint_paul),
}
CANONICAL = {
    "https://shop.aficionadosdispensary.com/rec/all-products/nb/nyl":
        "https://shop.aficionadosdispensary.com/rec/view/nb/nyl",
    "https://shop.minneorganix.com/rec/all-products/nb/9ij":
        "https://shop.minneorganix.com/rec/view/nb/9ij",
    "https://kodjos.dispensary.shop/rec/search?&title=All%20Products":
        "https://kodjos.dispensary.shop/rec/search",
}
SITE_IDS = {
    "da-spot-dispensary-wellness": "4b939aa0-2cb9-4161-8a46-cb8928500898",
    "farmer-s-cannabis-company": "c28a3de6-0688-4676-b8af-14fc2ac2e12a",
    "green-2-go-dispensary": "742d6275-c569-4a39-99c6-10d874ec3a4f",
    "pot-mama-s-edina": "d99e68af-1da4-48ab-a23f-6d81b64ee27b",
}
CATEGORY = {
    **BLAZE_CATEGORIES,
    "beverage": "beverage", "cartridge": "cartridge", "concentrate": "concentrate",
    "edible": "edible", "tincture": "tincture", "topical": "topical",
    "infused flower": "flower", "infused preroll": "pre-roll",
    "chocolate": "edible", "drinkables": "beverage", "gummies": "edible", "snacks": "edible",
    "unregulated thc beverages": "beverage", "unregulated thc edibles": "edible",
}
QUANTITY = r"(?:\d+(?:[./]\d+)?|\.\d+)"
UNITS = r"(?:grams?|milligrams?|g|mg|fl\.?\s*oz|ounces?|oz|ml)"
MEASURE = re.compile(rf"(?<![\w./]){QUANTITY}\s*{UNITS}\b", re.I)
PACK = re.compile(r"\b(?:[2-9]|[1-9]\d+)\s*(?:pcs?|packs?|pk|count|ct)\b", re.I)
MULTIPACK = re.compile(rf"\b\d+\s*[x×]\s*{QUANTITY}\s*{UNITS}\b", re.I)
SIZE_UNIT = re.compile(r"(?<=\d)\s*(?:grams?|milligrams?|ounces?|fl\.?\s*oz|g|mg|oz|ml)\b", re.I)
SIZE_ALIASES = {
    "gram": "g", "grams": "g", "milligram": "mg", "milligrams": "mg",
    "ounce": "oz", "ounces": "oz",
}


def _size(value, name):
    if MEASURE.fullmatch(value) or PACK.fullmatch(value) or MULTIPACK.fullmatch(value):
        return value
    if value.casefold() not in {"", "ea", "each", "1 pc", "1 piece", "nan"}:
        return ""
    # A single explicitly stated pack size is enough. Multiple measurements
    # can mix total weight, per-piece weight, and cannabinoid strength.
    multipack = list(MULTIPACK.finditer(name))
    measures = list(MEASURE.finditer(name))
    if len(multipack) == 1 and len(measures) == 1:
        return multipack[0].group()
    if len(measures) == 1 and not re.search(r"\b(?:each|total)\b|\d\s*[x×]\s*\d", name, re.I):
        measure = measures[0]
        if not re.search(r"\b(?:THC|CBD|CBG|CBN)\b", name[measure.end():measure.end() + 7], re.I):
            return measure.group()
    return ""


def _size_key(size):
    normalized = SIZE_UNIT.sub(lambda m: SIZE_ALIASES.get(m[0].strip(), m[0].strip()), size.lower())
    return re.sub(r"(?<![\w/])\d+\.\d+(?![\d/])",
                  lambda m: format(Decimal(m[0]).normalize(), "f"), normalized)


def _matches(slug, url, soup):
    expected = CANONICAL.get(url, url)
    links = soup.select("link[rel=canonical]")
    if len(links) != 1 or links[0].get("href") != expected:
        return False
    social = soup.select('meta[property="og:url"]')
    if any(tag.get("content") != expected for tag in social):
        return False
    if slug in SITE_IDS:
        data = soup.find("script", id="__NEXT_DATA__")
        return bool(data and re.findall(r'"site"\s*:\s*\{\s*"id"\s*:\s*"([^"]+)"',
                                       data.string or "") == [SITE_IDS[slug]])
    if STRUCTURE[slug] == SWEEDE:
        branch = urlsplit(url).path.split("/")[2]
        slugs = {value for script in soup.find_all("script")
                 for value in re.findall(r'"officeSlug"\s*:\s*"([^"]+)"', script.string or "")}
        return slugs == {branch}
    return True


def _blocked_names(soup, selector):
    for card in soup.select(selector):
        if not _visible(card):
            continue
        badge = card.select_one(".product-badges, .cart-icon-actions__discounted-price-text")
        if (_text(badge) or OFFER_EXCLUSION.search(_text(card))
                or card.select_one(STRUCK_PRICE)):
            heading = card.select_one(
                ".product-name, .product-card__name, .product-card-horizontal__name, "
                ".sw-3DTf_d, .spc-card__title, h3, h4"
            )
            if heading and _text(heading):
                yield _text(heading).casefold()


def extract(slug, pages):
    """Return uniquely priced offers, or no rows if any expected page fails validation."""
    urls = SOURCES.get(slug)
    if not urls or set(urls) != set(pages):
        return []
    selector, reader = STRUCTURE[slug]
    offers = {}
    conflicts = set()
    blocked = set()
    for url in urls:
        if not isinstance(pages[url], str) or not pages[url]:
            return []
        soup = BeautifulSoup(pages[url], "html.parser")
        if not _matches(slug, url, soup) or not soup.select_one(selector):
            return []
        blocked.update(_blocked_names(soup, selector))
        for result in reader(soup):
            if isinstance(result, tuple):
                link, row = result
                prefix = {
                    _flowhub_rows: "/rec/",
                    _blaze: "/" + urlsplit(url).path.split("/")[1] + "/products/",
                    _sweede: urlsplit(url).path + "/product/",
                }[reader]
                if not link.startswith(prefix):
                    return []
            else:
                row = result
            name = row["name"]
            category = CATEGORY.get(row["category"].casefold())
            size = _size(row["size"], name)
            if not name or not category or not size or ACCESSORY.search(name):
                continue
            key = (name.casefold(), _size_key(size), category)
            price = format(row["price"], ".2f")
            if key in offers and offers[key]["price_usd"] != price:
                conflicts.add(key)
            offers.setdefault(key, dict(
                name=name, size=size, category=category, price_usd=price,
                tax=row.get("tax", "unknown"), note="", url=url,
            ))
    return [
        row for key, row in offers.items()
        if key not in conflicts and key[0] not in blocked
        and not (set(re.split(r" \| | · ", key[0])) & blocked)
    ]
