"""Shop readers must retry transient failures without accepting partial menus."""

import json
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch

import requests

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scraper"))
import blaze_scrape as blaze
import dispensary_shop_scrape as ds
import dutchie_scrape as dutchie
import menu_retry
import raw_archive
sys.path.pop(0)


def response(data):
    return SimpleNamespace(text="window.__remixContext = " + json.dumps(data),
                           json=lambda: data, raise_for_status=lambda: None)


def browse(ids, start=0, total=3):
    return response({"loaderData": {"browse": {
        "total": total, "offset": start, "limit": 1,
        "products": [{"product_id": k} for k in ids],
    }}})


class MenuReadsTest(unittest.TestCase):
    def setUp(self):
        def change(target, attr, value):
            p = patch.object(target, attr, value)
            p.start()
            self.addCleanup(p.stop)
            return value
        self.record = change(raw_archive, "record", Mock())
        self.delay = change(menu_retry.time, "sleep", Mock())
        for module in (ds, blaze, dutchie):
            change(module, "READS", menu_retry.PageReads())
        self.read = change(ds.requests, "get", Mock())
        self.blaze = change(blaze, "creq", Mock()).get
        self.dutchie = change(dutchie, "creq", Mock()).get
        change(ds, "normalize_product", lambda p, shop: p["product_id"])
        self.menu = SimpleNamespace(text='<a href="/rec/search">Products</a>',
                                    raise_for_status=lambda: None)

    def test_read_budget(self):
        reads = menu_retry.PageReads(3)
        read = Mock(side_effect=requests.Timeout())
        for count in (3, 5, 6):
            with self.assertRaises(requests.Timeout):
                reads.read("page", read)
            self.assertEqual(read.call_count, count)
        self.assertEqual([c.args[0] for c in self.delay.call_args_list], [2, 6, 2])

    def test_no_retry_denials_or_configuration(self):
        for status, headers in [(401, {}), (403, {}), (404, {}), (429, {}),
                                (503, {"Retry-After": "60"})]:
            error = requests.HTTPError(response=SimpleNamespace(status_code=status, headers=headers))
            self.assertFalse(menu_retry.transient(error))
        for exc in (ValueError(), requests.exceptions.SSLError(), requests.exceptions.ProxyError()):
            self.assertFalse(menu_retry.transient(exc))
        for exc in (requests.ConnectionError(), requests.HTTPError(
                response=SimpleNamespace(status_code=502, headers={}))):
            self.assertTrue(menu_retry.transient(exc))

    def test_timeout_then_duplicate_id_page_still_reads_later_products(self):
        self.read.side_effect = [self.menu, browse(["a"]), requests.ReadTimeout(),
                                 browse(["a"], 1), browse(["b"], 2)]
        self.assertEqual(ds.scrape_shop("shop", "example.test"), ["a", "b"])
        self.assertEqual(self.read.call_args_list[2], self.read.call_args_list[3])
        self.assertEqual(self.record.call_args.kwargs, {"status": "ok", "expected": 3})
        self.record.assert_called_once()

    def test_shift_missing_page_and_network_outage_keep_hold(self):
        for tail in ([browse(["a"], 0)], [browse([], 1)], [browse(["b"], 1, 4)],
                     [response({})], [requests.ConnectionError()] * 3):
            self.read.side_effect = [self.menu, browse(["a"]), *tail]
            ds.scrape_shop("shop", "example.test")
            self.assertEqual(self.record.call_args.kwargs["status"], "partial")

    def test_dns_failure_and_missing_count(self):
        cfg = {"site_id":"shop", "origin":"https://example.test", "name":"shop"}
        err = RuntimeError("DNS")
        err.code = 6
        self.blaze.side_effect = [err, response({"meta":{"total_count":0}, "data":[]})]
        self.assertEqual(blaze.scrape_store("shop",cfg), [])
        self.assertEqual(self.blaze.call_args_list[0], self.blaze.call_args_list[1])
        self.record.reset_mock()
        for payload in ({"data":[{}]}, {"meta":{"total_count":1},"data":[]}):
            self.blaze.side_effect = [response(payload)]
            with self.assertRaises(ValueError):
                blaze.scrape_store("shop",cfg)
            self.record.assert_not_called()

    def test_transient_query_error_reuses_page(self):
        self.dutchie.side_effect = [
            response({"errors":[{"message":"PersistedQueryNotFound"}]}),
            response({"data":{"filteredProducts":{"ok":True}}})]
        self.assertEqual(dutchie.fetch_page("store",2), {"ok":True})
        self.assertEqual(self.dutchie.call_args_list[0], self.dutchie.call_args_list[1])

    def test_real_query_error_not_retried(self):
        self.dutchie.return_value = response({"errors":[{"message":"Denied"}]})
        with self.assertRaises(RuntimeError):
            dutchie.fetch_page("store",0)
        self.dutchie.assert_called_once()

    def test_dutchie_known_one_row_count_difference_requires_every_page(self):
        fixtures = [{"queryInfo": {"totalPages": 2, "totalCount": 130},
                     "products": [{}] * n} for n in (100, 29)]
        config = {"dispensary_id": "store", "name": "shop"}
        with patch.object(dutchie, "fetch_page", side_effect=fixtures):
            dutchie.scrape_store("great-cannabis-llc", config)
        self.record.assert_called_once()
        self.record.reset_mock()
        for shop, n in [("other-shop", 29), ("great-cannabis-llc", 28), ("the-lakes-dispensary", 0)]:
            fixtures[1]["products"] = [{}] * n
            with patch.object(dutchie, "fetch_page", side_effect=fixtures):
                with self.assertRaises(ValueError):
                    dutchie.scrape_store(shop, config)
        self.record.assert_not_called()

    def test_truncated_dutchie_not_archived_as_success(self):
        for metadata in ({"totalPages":1,"totalCount":2}, {}):
            with patch.object(dutchie,"fetch_page",return_value={"queryInfo":metadata,"products":[{}]}):
                with self.assertRaises(ValueError):
                    dutchie.scrape_store("shop",{"dispensary_id":"store","name":"shop"})
            self.record.assert_not_called()


if __name__ == "__main__":
    unittest.main()
