import json
import os
import unittest
from collections import defaultdict
from pathlib import Path

from scripts.store_readers import SOURCES, extract


class StoreReadersTest(unittest.TestCase):
    def setUp(self):
        self.slug = "5d-dispensary-llc"
        self.urls = SOURCES[self.slug]
        self.pages = {}
        for url in self.urls:
            category = url.rsplit("/", 1)[1]
            self.pages[url] = (
                f'<title>{category} · East Bethel, MN · 5D Dispensary</title>'
                f'<link rel="canonical" href="{url}">'
                + self.card(f"{category} item", "$45.00", "3.50 g")
            )

    def card(self, name, price, size):
        return (
            f'<a class="glass-baked"><h3>{name}</h3>'
            f'<div class="mt-auto"><p>{price}</p><p>{size}</p></div></a>'
        )

    def test_complete_array_and_exact_units(self):
        rows = extract(self.slug, self.pages)
        self.assertEqual(len(rows), 4)
        self.assertEqual(rows[0], {
            "name": "flower item", "size": "3.50 g", "category": "flower",
            "price_usd": "45.00", "tax": "unknown", "note": "", "url": self.urls[0],
        })

    def test_partial_missing_markup_and_wrong_branch_fail_closed(self):
        self.assertEqual(extract(self.slug, {self.urls[0]: self.pages[self.urls[0]]}), [])
        for bad in ("", self.pages[self.urls[1]], self.pages[self.urls[0]].replace(
                "https://5ddispensary.com", "https://other-location.example")):
            with self.subTest(bad=bad[:50]):
                self.assertEqual(extract(self.slug, {**self.pages, self.urls[0]: bad}), [])

    def test_unavailable_ambiguous_generic_and_conflicting_are_excluded(self):
        self.pages[self.urls[0]] += (
            self.card("Sold out flower", "$10.00", "2g")
            + self.card("Buy 2 flower", "$10.00", "2g")
            + self.card("Discount marked flower", "<del>$20</del> $10", "2g")
            + self.card("From price flower", "From $10.00", "2g")
            + self.card("Unknown pack flower", "$10.00", "each")
            + self.card("Rolling papers", "$4.00", "2ct")
            + self.card("flower item", "$44.00", "3.5 grams")
            + self.card("Confirmed 5 x 0.5g flower", "$40.00", "")
        )
        rows = extract(self.slug, self.pages)
        self.assertEqual([r["name"] for r in rows if r["category"] == "flower"],
                         ["Confirmed 5 x 0.5g flower"])
        self.assertEqual(rows[0]["size"], "5 x 0.5g")

    @unittest.skipUnless(os.environ.get("TCC_STOREFRONT_CAPTURES"), "saved storefront captures unavailable")
    def test_recovery_captures(self):
        root = Path(os.environ["TCC_STOREFRONT_CAPTURES"])
        captures = defaultdict(dict)
        for read in json.loads((root / "reads.json").read_text(encoding="utf-8")):
            slug = read["slug"]
            if slug in SOURCES and read["kind"] == "static":
                capture = root / "html" / (read["page"] + ".html")
                captures[slug][read["url"]] = capture.read_text(encoding="utf-8")
        self.assertEqual(len(captures), 15)
        for slug, urls in SOURCES.items():
            with self.subTest(slug=slug):
                self.assertEqual(set(captures[slug]), set(urls))
                rows = extract(slug, captures[slug])
                if slug == "aficionados":
                    self.assertEqual(rows, [], "saved prices all carry offer badges")
                    continue
                self.assertTrue(rows)
                for row in rows:
                    self.assertIn(row["url"], urls)
                    self.assertRegex(row["price_usd"], r"^\d+\.\d{2}$")
                    self.assertNotIn(row["size"].lower(), ("", "ea", "each", "1 pc"))
                first = urls[0]
                other = "aficionados" if slug != "aficionados" else "kodjo-s-dispensary"
                pages = {**captures[slug], first: captures[other][SOURCES[other][0]]}
                self.assertEqual(extract(slug, pages), [])
