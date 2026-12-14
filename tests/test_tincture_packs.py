"""Exercise storefront pack recognition and catalog generation without a live feed."""
from contextlib import redirect_stdout
from io import StringIO
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from scraper import merge_dispensary_shop_data as source


PACK = {
    'name': 'Example Tincture 5mg THC (1 pack)', 'category': 'Hemp - Beverages',
    'source_id': 'store-id', 'type': '1pk', 'menu_type': 'rec', 'dispensary_id': 'shop',
    'brand': 'Example', 'price': 8.99, 'thc': '50mg',
}


class SinglePacks(unittest.TestCase):
    def test_requires_a_labeled_retail_pack(self):
        self.assertTrue(source.labeled_tincture_pack(PACK))
        self.assertTrue(source.labeled_tincture_pack({
            **PACK, 'name': 'Citrus Tincture 10mg THC, 5mg CBG (1 pack)'}))
        for change in [
            {'source_id': ''}, {'menu_type': 'med'}, {'menu_type': None}, {'category': 'CBD'},
            {'type': '10pk'}, {'brand': ''}, {'category': 'Accessories'}, {'type': None},
            {'name': 'Sample Tincture 5mg THC (1 pack)'}, {'name': 'Empty Tincture 5mg THC (1 pack)'},
            {'name': 'Tincture 5mg CBD (1 pack)'}, {'name': 'Tincture 5mg THC (10 pack)'},
            {'name': 'Tincture 0mg THC (1 pack)'}, {'name': 'Soda 5mg THC (1 pack)'},
        ]:
            with self.subTest(change=change):
                self.assertFalse(source.labeled_tincture_pack({**PACK, **change}))

    def test_idempotent_merge_preserves_the_label_and_skips_ambiguous_rows(self):
        with tempfile.TemporaryDirectory() as tmp, redirect_stdout(StringIO()):
            feed, catalog = Path(tmp) / 'feed.json', Path(tmp) / 'data.js'
            catalog.write_text('TCC.products = [\n];\n')
            with patch.multiple(source, DS_FILE=feed, DATA_JS=catalog):
                feed.write_text(json.dumps({'products': [PACK]}))
                for _ in range(2):
                    source.main()
                    text = catalog.read_text()
                    self.assertEqual(text.count(PACK['name']), 1)
                    self.assertIn("category: 'tincture'", text)
                    self.assertIn('singlePackTincture: true', text)
                    self.assertIn("'shop': 8.99", text)
                    self.assertNotIn('50mg', text)
                for shop in ('shop', 'other'):
                    extra = {**PACK, 'dispensary_id': shop, 'source_id': 'second-id'}
                    feed.write_text(json.dumps({'products': [PACK, extra]}))
                    source.main()
                    self.assertNotIn('singlePackTincture', catalog.read_text())
                ordinary = {**PACK, 'category': 'Tinctures', 'price': 22, 'type': 'bottle'}
                feed.write_text(json.dumps({'products': [ordinary]}))
                source.main()
                self.assertNotIn('singlePackTincture', catalog.read_text())
                self.assertIn("thc: '50mg'", catalog.read_text())


if __name__ == '__main__':
    unittest.main()
