"""Verify scheduled and preflight storefront refreshes using local fixtures."""

import json
import tempfile
import unittest
from contextlib import ExitStack, redirect_stdout
from datetime import datetime, timedelta
from io import StringIO
from pathlib import Path
from unittest.mock import patch

from scripts import refresh_store_prices as runner


REAL_FETCH = runner.fetch


class RefreshStorePricesTest(unittest.TestCase):
    slug = "sample-store"
    url = "https://sample.example/menu/"
    category = "https://sample.example/menu/flower/"
    now = datetime(2026, 12, 13, 12, 0, tzinfo=runner.CENTRAL)

    def setUp(self):
        self.stack = ExitStack()
        self.addCleanup(self.stack.close)
        self.root = Path(self.stack.enter_context(tempfile.TemporaryDirectory()))
        self.paths = {name: self.root / name for name in ("REGISTRY", "SNAPSHOT", "PREFLIGHT", "OUTPUT")}
        for key, path in self.paths.items():
            self.stack.enter_context(patch.object(runner, key, path))
        self.stack.enter_context(patch.object(runner, "SOURCES", {self.slug: [self.url, self.category]}))
        self.stack.enter_context(patch.object(runner, "menu_urls", return_value={self.slug: self.url}))
        self.clock = self.stack.enter_context(patch.object(runner, "clock", return_value=self.now))
        self.stack.enter_context(patch.object(runner.time, "sleep"))
        self.transport = self.stack.enter_context(patch.object(runner, "fetch", return_value="<html></html>"))
        self.reader = self.stack.enter_context(patch.object(runner, "extract", return_value=self.items()))
        self.stack.enter_context(redirect_stdout(StringIO()))

    def items(self, size=4):
        return [
            {"name": f"Product {i}", "size": "3.5g", "category": "flower",
             "price_usd": "20.00", "tax": "unknown", "note": "", "url": self.url}
            for i in range(size)
        ]

    def authorize(self, disabled=(), **override):
        record = dict(basis="notice", date="2026-12-13", url=self.url)
        record.update(override)
        self.paths["REGISTRY"].write_text(json.dumps({
            "enabled": {self.slug: record}, "disabled": list(disabled),
        }))

    def read(self, key):
        return json.loads(self.paths[key].read_text())

    def second_run(self, minutes=30):
        self.clock.return_value = self.now + timedelta(minutes=minutes)
        runner.refresh()

    def test_two_independent_fresh_runs_only_publish_matching_rows(self):
        self.authorize()
        runner.refresh()
        self.assertEqual(self.read("OUTPUT")["shops"], {})
        self.assertEqual(len(self.read("SNAPSHOT")["shops"][self.slug]["rows"]), 4)
        self.assertEqual(self.paths["SNAPSHOT"].stat().st_mode & 0o777, 0o600)
        rows = self.items()
        rows[1]["size"] = "7g"
        rows[2]["price_usd"] = "25.99"
        self.reader.return_value = rows
        self.second_run()
        shop = self.read("OUTPUT")["shops"][self.slug]
        self.assertEqual(shop["checkedAt"], "2026-12-13T12:30:00-06:00")
        self.assertEqual(shop["url"], self.url)
        self.assertEqual([r["name"] for r in shop["rows"]], ["Product 0", "Product 3"])
        self.assertEqual(shop["rows"][0]["cents"], 2000)
        self.assertNotIn("pages", shop)

    def test_missing_malformed_future_wrong_menu_and_opt_out_never_fetch(self):
        runner.refresh()
        self.paths["REGISTRY"].write_text('{"enabled":{')
        runner.refresh()
        for override in ({"date": "2026-12-14"}, {"date": "unknown"}, {"basis": "inferred"},
                         {"url": "https://other.example/menu/"}):
            with self.subTest(override=override):
                self.authorize(**override)
                runner.refresh()
        self.authorize(disabled=[self.slug])
        runner.refresh()
        self.transport.assert_not_called()
        self.assertEqual(self.read("OUTPUT"), {"version": 1, "disabled": [self.slug], "shops": {}})

    def test_missing_registry_keeps_withdrawals_and_removes_imports(self):
        self.authorize(disabled=[self.slug])
        runner.refresh()
        self.paths["REGISTRY"].unlink()
        runner.refresh()
        self.assertEqual(self.read("OUTPUT")["disabled"], [self.slug])
        self.assertFalse(self.read("OUTPUT")["shops"])
        self.transport.assert_not_called()

    def test_large_drop_and_incomplete_capture_clear_public_prices(self):
        self.authorize()
        runner.refresh()
        self.second_run()
        self.assertIn(self.slug, self.read("OUTPUT")["shops"])
        self.reader.return_value = self.items(1)
        self.second_run(minutes=80)
        self.assertEqual(self.read("OUTPUT")["shops"], {})
        self.assertEqual(len(self.read("SNAPSHOT")["shops"][self.slug]["rows"]), 4)
        self.transport.side_effect = ["<html></html>", TimeoutError]
        self.reader.reset_mock()
        self.second_run(minutes=120)
        self.reader.assert_not_called()
        self.assertEqual(self.read("OUTPUT")["shops"], {})

    def test_zero_unsafe_and_old_or_future_snapshots_do_not_publish(self):
        self.authorize()
        runner.refresh()
        self.second_run(minutes=24 * 60)
        self.assertEqual(self.read("OUTPUT")["shops"], {})
        self.second_run(minutes=23 * 60)
        self.assertEqual(self.read("OUTPUT")["shops"], {})
        rows = self.items()
        rows[0]["price_usd"] = "0.00"
        self.reader.return_value = rows
        self.second_run(minutes=24 * 60 + 1)
        self.assertEqual(self.read("OUTPUT")["shops"], {})

    def test_preflight_is_private_and_cannot_seed_production_confirmation(self):
        self.authorize()
        runner.refresh([])
        self.assertEqual(len(self.read("PREFLIGHT")["shops"][self.slug]["rows"]), 4)
        self.assertFalse(self.paths["OUTPUT"].exists())
        self.assertFalse(self.paths["SNAPSHOT"].exists())
        runner.refresh()
        self.assertEqual(self.read("OUTPUT")["shops"], {})
        self.authorize(disabled=[self.slug])
        self.transport.reset_mock()
        runner.refresh([self.slug])
        self.transport.assert_not_called()
        self.assertEqual(self.read("PREFLIGHT")["shops"], {})

    def test_fetch_disallows_unlisted_urls_and_cross_host_redirects(self):
        with patch.object(runner, "fetch", REAL_FETCH), patch.object(runner, "build_opener") as opener:
            with self.assertRaises(ValueError):
                runner.fetch("https://other.example/menu/")
            opener.assert_not_called()
        self.assertIsNone(runner.NoRedirect().redirect_request(
            None, None, 302, "redirect", {}, "https://other.example/menu/"))
