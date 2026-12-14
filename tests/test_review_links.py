"""Offline regression checks for Levitated's link-only Google reviews."""
from contextlib import redirect_stdout
from io import StringIO
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from scraper import google_places as places, merge_google_data as merge
from scraper.review_links import REVIEW_LINKS


SHOP = 'levitated-cannabis'
OLD = {'reviews': [{'text': 'legacy-canary'}]}
SOURCE = """TCC.dispensaries = [
    {
        id: 'levitated-cannabis',
        review_count: 2,
        img: 'demo',
        google: { rating: 4.1, review_count: 2, maps_url: 'https://maps.example/', reviews: [{ text: 'old-canary' }] }
    }
];
TCC.reviews = [
    { dispensaryId: 'levitated-cannabis', text: 'old-canary' }
];
"""


class ReviewLinks(unittest.TestCase):
    def test_requested_fields_and_cache_on_success_and_failure(self):
        response = {'rating': 4.8, 'userRatingCount': 28, 'reviews': [{'text': {'text': 'extra-canary'}}]}
        with TemporaryDirectory() as tmp, redirect_stdout(StringIO()):
            path = Path(tmp) / 'places.json'
            for result in (response, None):
                path.write_text(json.dumps({SHOP: {'place_id': 'linked', 'details': OLD},
                                            'other': {'place_id': 'other'}}))
                with patch.multiple(places, PLACES_CACHE=path, API_KEY='fixture'), \
                        patch.object(places, 'http_get', side_effect=[result, response]) as get, \
                        patch.object(places.time, 'sleep'):
                    places.fetch_all_details(force=True)
                masks = [call.args[1]['X-Goog-FieldMask'].split(',') for call in get.call_args_list]
                self.assertNotIn('reviews', masks[0])
                self.assertIn('userRatingCount', masks[0])
                self.assertIn('reviews', masks[1])
                cache = json.loads(path.read_text())
                self.assertNotIn('reviews', cache[SHOP]['details'])
                if result:
                    self.assertEqual(cache[SHOP]['details']['review_count'], 28)
                self.assertEqual(cache['other']['details']['reviews'][0]['text'], 'extra-canary')

    def test_merge_new_stale_and_missing_details_twice(self):
        details = {**OLD, 'rating': 4.8, 'review_count': 28}
        bare = SOURCE.split(",\n        google:")[0] + "\n    }\n];\nTCC.reviews = [\n\n];\n"
        with TemporaryDirectory() as tmp, redirect_stdout(StringIO()):
            path, cache = Path(tmp) / 'data.js', Path(tmp) / 'places.json'
            for initial, entry in [(SOURCE, {}), (SOURCE, {SHOP: {'details': details}}),
                                   (bare, {SHOP: {'details': details}})]:
                path.write_text(initial)
                cache.write_text(json.dumps({**entry, 'other': {'details': {'reviews': [{'text': 'other-ok'}]}}}))
                with patch.multiple(merge, DATA_JS=path, PLACES_CACHE=cache, WEBSITE_OVERRIDES=Path(tmp) / 'missing'):
                    merge.merge()
                    first = path.read_text()
                    merge.merge()
                    self.assertEqual(first, path.read_text())
                self.assertEqual(first.count(REVIEW_LINKS[SHOP]), 1)
                self.assertNotIn('canary', first)
                self.assertNotIn('reviews: ', first)
                self.assertIn('other-ok', first)
                self.assertIn('rating: 4.8, review_count: 28' if entry else 'rating: 4.1, review_count: 2', first)

    def test_published_links_match_the_selected_place(self):
        root = Path(__file__).resolve().parents[1]
        cached = json.loads((root / 'scraper/data/google_places.json').read_text())[SHOP]
        self.assertNotIn('reviews', cached['details'])
        self.assertEqual(REVIEW_LINKS[SHOP].split('placeid=')[-1], cached['place_id'])
        for file in ('owner/levitated/report.js', 'dispensaries/levitated-cannabis/index.html', 'js/data.js'):
            self.assertIn(REVIEW_LINKS[SHOP], (root / file).read_text(), file)


if __name__ == '__main__':
    unittest.main()
