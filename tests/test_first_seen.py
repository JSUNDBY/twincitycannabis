"""First-seen dates come only from settled feeds and never from a renamed batch."""
from datetime import date, datetime, timedelta, timezone
import gzip
import json
from pathlib import Path
import tempfile
import unittest

from scripts import build_first_seen as fs

START = date(2026, 10, 1)


def write(folder, day, rows):
    # 18:00 UTC is midday Central, so the file's date is also the Central day.
    at = datetime(day.year, day.month, day.day, 18, tzinfo=timezone.utc)
    header = {"_schema": 1, "captured_at": at.isoformat(), "rows": len(rows)}
    with gzip.open(Path(folder) / f"{day.isoformat()}.jsonl.gz", "wt") as f:
        f.write("\n".join(json.dumps(x) for x in [header, *rows]) + "\n")


def row(shop, name, platform="dutchie"):
    return {"shop": shop, "platform": platform, "name": name, "price": 40}


class FirstSeen(unittest.TestCase):
    def run_days(self, plan, legacy=None, live=None):
        """plan: {day offset: [rows]}. Returns the published names map."""
        with tempfile.TemporaryDirectory() as folder:
            for offset, rows in plan.items():
                write(folder, START + timedelta(days=offset), rows)
            today = START + timedelta(days=max(plan))
            self.out = fs.build(folder, today, live, legacy)
            return self.out["names"]

    def test_a_feed_in_its_first_two_weeks_dates_nothing(self):
        base = [row("a", "Blue Dream 3.5g")]
        plan = {d: base for d in range(10)}
        plan[10] = base + [row("a", "Early Bird 1g")]
        self.assertEqual(self.run_days(plan), {})

    def test_a_settled_feed_dates_a_name_never_seen_anywhere(self):
        base = [row("a", "Blue Dream 3.5g"), row("b", "Old Timer 1g")]
        plan = {d: base for d in range(20)}
        plan[20] = base + [row("a", "Fresh Drop 3.5g"), row("a", "Old Timer 1g")]
        names = self.run_days(plan)
        self.assertEqual(names, {"fresh drop 3.5g": "2026-10-21"})
        self.assertEqual(self.out["as_of"], "2026-10-21")

    def test_a_new_batch_or_reworded_listing_is_not_a_new_product(self):
        base = [row("a", "Lemon Meringue 27.3% Sativa - 3.5g")]
        plan = {d: base for d in range(20)}
        plan[20] = [row("a", "Lemon Meringue 24.1% Sativa | 3.5 g")]
        self.assertEqual(self.run_days(plan), {})

    def test_a_feed_that_first_shows_a_name_while_unsettled_never_dates_it(self):
        old = [row("a", "Blue Dream 3.5g")]
        plan = {d: old for d in range(20)}
        # Shop b arrives on day 15 with a product; shop a lists it on day 20.
        for d in range(15, 21):
            plan[d] = old + [row("b", "Import 1g")]
        plan[20] = plan[20] + [row("a", "Import 1g")]
        self.assertEqual(self.run_days(plan), {})

    def test_a_shop_on_a_new_platform_or_back_from_a_long_gap_starts_over(self):
        base = [row("a", "Blue Dream 3.5g")]
        plan = {d: base for d in range(20)}
        plan[20] = [row("a", "Storefront Name 3.5g", platform="sweed")]
        plan[30] = base + [row("a", "After The Gap 1g")]
        self.assertEqual(self.run_days(plan), {})

    def test_a_feed_that_rewords_its_menu_dates_nothing_but_a_new_shelf_does(self):
        old = [row("a", f"and Shine .5 Gram Cart - Strain {i}") for i in range(12)]
        keep = [row("a", f"Staple {i} 3.5g") for i in range(30)] + [row("b", "Blue Dream 3.5g")]
        plan = {d: old + keep for d in range(20)}
        plan[20] = keep + [row("a", f"A half gram cart - Strain {i}") for i in range(12)]
        self.assertEqual(self.run_days(plan), {})
        shelf = [row("b", f"Seltzer Flavor {i} 12oz") for i in range(12)]
        plan = {d: old + keep for d in range(20)}
        plan[20] = old + keep + shelf + [row("b", f"Staple b{i}") for i in range(20)]
        for d in range(20):
            plan[d] = plan[d] + [row("b", f"Staple b{i}") for i in range(20)]
        self.assertEqual(len(self.run_days(plan)), 12)

    def test_names_from_the_old_history_are_known_and_live_feeds_count_as_today(self):
        base = [row("a", "Blue Dream 3.5g")]
        plan = {d: base for d in range(20)}
        live = base + [row("a", "Comeback Kush 1g"), row("a", "Just Landed 1g")]
        names = self.run_days(plan, legacy={fs.novelty_key("comeback kush 1g")}, live=live)
        self.assertEqual(names, {"just landed 1g": "2026-10-20"})

    def test_the_central_day_comes_from_the_capture_time_not_the_file_name(self):
        with tempfile.TemporaryDirectory() as folder:
            # The 23:00 Central run is written under the next UTC date.
            for d in range(20):
                day = START + timedelta(days=d)
                at = datetime(day.year, day.month, day.day, 4, tzinfo=timezone.utc)
                rows = [row("a", "Blue Dream 3.5g")] + ([row("a", "Night Run 1g")] if d == 19 else [])
                with gzip.open(Path(folder) / f"{day.isoformat()}.jsonl.gz", "wt") as f:
                    f.write("\n".join(json.dumps(x) for x in [
                        {"_schema": 1, "captured_at": at.isoformat()}, *rows]) + "\n")
            out = fs.build(folder, START + timedelta(days=19))
            self.assertEqual(out["names"], {"night run 1g": "2026-10-19"})


if __name__ == "__main__":
    unittest.main()
