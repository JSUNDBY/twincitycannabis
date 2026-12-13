"""Verify menu-probe rotation against local catalog data with no outbound calls."""
import io
import json
import sys
import tempfile
import unittest
from contextlib import ExitStack, redirect_stdout
from datetime import date
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import probe_menus as probe


def shop(shop_id, *, count=0, website=None):
    return {
        "id": shop_id,
        "name": shop_id.title(),
        "count": count,
        "website": f"https://{shop_id}.example/" if website is None else website,
    }


def found(cname, *, url="https://a.example/menu"):
    return {
        "status": "found",
        "platform": "dutchie",
        "supported": True,
        "identifiers": {"cname": cname},
        "found_at": url,
    }


class MenuProbeRotationTest(unittest.TestCase):
    def setUp(self):
        stack = ExitStack()
        self.addCleanup(stack.close)
        folder = stack.enter_context(tempfile.TemporaryDirectory())
        self.report = Path(folder) / "menu_probe.json"
        stack.enter_context(patch.object(probe, "OUT", self.report))
        today = stack.enter_context(patch.object(probe, "date"))
        today.today.return_value = date(2026, 12, 13)
        stack.enter_context(patch.object(probe, "fetch", side_effect=AssertionError("Unexpected fetch")))

    def run_probe(self, shops, *, limit=1, all_shops=False, findings=None):
        outcomes = findings or {}
        args = ["probe_menus.py", "--limit", str(limit)]
        if all_shops:
            args.append("--all")
        with ExitStack() as stack:
            stack.enter_context(patch.object(sys, "argv", args))
            stack.enter_context(patch.object(probe, "load_site", return_value=shops))
            mock_probe = stack.enter_context(patch.object(
                probe, "probe", side_effect=lambda s: dict(
                    outcomes.get(s["id"], {"status": "no-platform-detected"}))))
            alert = stack.enter_context(patch.object(probe, "alert"))
            stack.enter_context(redirect_stdout(io.StringIO()))
            probe.main()
        return [call.args[0]["id"] for call in mock_probe.call_args_list], alert

    def rows(self, key="shops"):
        return {row["id"]: row for row in json.loads(self.report.read_text())[key]}

    def test_real_catalog_covers_every_eligible_shop_before_repeating(self):
        shops = probe.load_site()
        eligible = {s["id"] for s in shops if s["count"] == 0 and s["website"]}
        self.assertTrue(eligible)
        limit = 30
        runs = (len(eligible) + limit - 1) // limit
        batches = [self.run_probe(shops, limit=limit)[0] for _ in range(runs)]
        probed = [shop_id for batch in batches for shop_id in batch]

        self.assertEqual([len(batch) for batch in batches], [min(len(eligible), limit)] * runs)
        self.assertEqual(set(probed[:len(eligible)]), eligible)
        self.assertEqual(probed[len(eligible):], probed[:len(probed) - len(eligible)])
        self.assertEqual(set(self.rows()), eligible)
        self.assertEqual({row["checked"] for row in self.rows().values()}, {"2026-12-13"})

    def test_legacy_rows_seed_order_and_alert_history(self):
        a, b = shop("a"), shop("b")
        known = dict(found("known"), id="a", name="A", website=a["website"], checked="2026-12-11")
        self.report.write_text(json.dumps({"generated_at": "2026-12-11", "shops": [known]}))

        batch, alert = self.run_probe([a, b], findings={"b": found("new")})
        self.assertEqual(batch, ["b"])
        self.assertEqual(self.rows()["a"], known)
        self.assertIn("B (b)", alert.call_args.args[0])

        batch, alert = self.run_probe([a, b], findings={"a": found("known")})
        self.assertEqual(batch, ["a"])
        alert.assert_not_called()

    def test_churn_drops_ineligible_rows_and_prioritizes_newly_eligible(self):
        a, b, c, d, e = (shop(name) for name in "abcde")
        current = [a, b, c, {**d, "count": 1}, {**e, "website": ""}]
        first, _ = self.run_probe(current, limit=2)
        self.assertEqual(first, ["a", "b"])

        current = [{**a, "count": 1}, c, d, e]
        second, _ = self.run_probe(current, limit=2)
        self.assertEqual(second, ["c", "d"])
        self.assertEqual(set(self.rows()), {"c", "d"})

        third, _ = self.run_probe([a, c, d, e], limit=2)
        self.assertEqual(third, ["a", "e"])
        self.assertEqual(set(self.rows()), {"a", "c", "d", "e"})

    def test_report_modes_rotate_independently_and_share_alert_history(self):
        a, b, c = shop("a"), shop("b", count=2), shop("c")
        current = [a, b, c]
        first, alert = self.run_probe(current, findings={"a": found("known")})
        self.assertEqual(first, ["a"])
        alert.assert_called_once()

        first_all, alert = self.run_probe(current, limit=2, all_shops=True,
                                          findings={"a": found("known")})
        self.assertEqual(first_all, ["a", "b"])
        alert.assert_not_called()
        self.assertEqual(set(self.rows()), {"a"})
        self.assertEqual(set(self.rows("all_shops")), {"a", "b"})

        second, _ = self.run_probe(current)
        self.assertEqual(second, ["c"])
        second_all, _ = self.run_probe(current, all_shops=True)
        self.assertEqual(second_all, ["c"])
        self.assertEqual(set(self.rows()), {"a", "c"})
        self.assertEqual(set(self.rows("all_shops")), {"a", "b", "c"})

    def test_same_match_after_miss_and_redirect_does_not_alert_again(self):
        a = shop("a")
        _, alert = self.run_probe([a], findings={"a": found("original")})
        alert.assert_called_once()
        self.run_probe([a])

        _, alert = self.run_probe([a], findings={"a": found("original", url="https://a.example/")})
        alert.assert_not_called()

        _, alert = self.run_probe([a], findings={"a": found("changed")})
        alert.assert_called_once()
        self.assertIn("cname=changed", alert.call_args.args[0])

    def test_source_change_expires_old_results_and_prioritizes_the_new_source(self):
        a, b = shop("a"), shop("b")
        self.run_probe([a, b], limit=2, findings={"b": found("same-cname")})
        new_b = shop("b", website="https://replacement.example/")

        batch, alert = self.run_probe([a, new_b], findings={"b": found("same-cname")})
        self.assertEqual(batch, ["b"])
        alert.assert_called_once()
        self.assertEqual(self.rows()["b"]["website"], new_b["website"])

    def test_zero_limit_preserves_rotation_and_malformed_json_restarts(self):
        self.report.write_text("{")
        shops = [shop("a"), shop("b")]
        first, _ = self.run_probe(shops)
        self.assertEqual(first, ["a"])
        no_batch, alert = self.run_probe(shops, limit=0)
        self.assertEqual(no_batch, [])
        alert.assert_not_called()
        self.assertEqual(set(self.rows()), {"a"})
        second, _ = self.run_probe(shops)
        self.assertEqual(second, ["b"])


if __name__ == "__main__":
    unittest.main()
