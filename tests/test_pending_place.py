"""Exercise the review hold without a network, API key or live catalog writes."""
import io
import json
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch

from scraper import google_places as places, merge_google_data as merge


CACHE = {"sample": {"suppressed": True, "place_id": "wrong",
                    "details": {"reviews": [{"text": "unrelated review"}]}}}


class PendingPlace(unittest.TestCase):
    def test_even_forced_refresh_skips_a_reviewed_mismatch(self):
        with tempfile.TemporaryDirectory() as temp, redirect_stdout(io.StringIO()):
            shops = Path(temp) / "shops.json"
            shops.write_text('[{"id":"sample","name":"Sample"}]')
            with patch.multiple(places, API_KEY="fixture", DISPENSARIES_FILE=shops,
                                MANUAL_FILE=Path(temp) / "none.json"), \
                    patch.object(places, "load_cache", return_value=CACHE), \
                    patch.object(places, "save_cache") as save, \
                    patch.object(places, "find_place_id") as lookup, \
                    patch.object(places, "fetch_place_details") as details:
                places.discover_place_ids(force=True)
                places.fetch_all_details(force=True)
                lookup.assert_not_called()
                details.assert_not_called()
                save.assert_called_with(CACHE)

    def test_repeated_merges_keep_only_the_manual_website(self):
        with tempfile.TemporaryDirectory() as temp, redirect_stdout(io.StringIO()):
            root = Path(temp)
            cache, overrides, catalog = (root / f for f in ("cache.json", "manual.json", "data.js"))
            cache.write_text(json.dumps(CACHE))
            overrides.write_text('{"sample":"https://shop.example/"}')
            catalog.write_text("""TCC.dispensaries = [
    {
        id: 'sample',
        phone: 'unrelated',
        website: 'https://unrelated.example/',
        hours: { note: 'unrelated' },
        tcc_score: 99,
        review_count: 500,
        verified: true,
        google: { rating: 4.8 }
    }
];
TCC.reviews = [
    { text: 'unrelated' }
];
""")
            with patch.multiple(merge, PLACES_CACHE=cache, WEBSITE_OVERRIDES=overrides, DATA_JS=catalog):
                merge.merge()
                first = catalog.read_text()
                merge.merge()
                self.assertEqual(first, catalog.read_text())
                self.assertNotIn("unrelated", first)
                self.assertNotIn("google:", first)
                self.assertIn("phone: ''", first)
                self.assertIn("review_count: 0", first)
                self.assertIn("verified: false", first)
                self.assertIn("tcc_score: null", first)
                self.assertIn("https://shop.example/", first)
                self.assertEqual(first.count("place_pending: true"), 1)
                overrides.write_text("{}")
                merge.merge()
                self.assertIn("website: ''", catalog.read_text())
