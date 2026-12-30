#!/usr/bin/env python3
"""
First-seen dates for /new-cannabis-minnesota/ and the "Newest" sort, rebuilt
from the market snapshot archive on every cycle.

WHY THIS EXISTS
The dates used to come from price_history.json, which price_tracker.py fills
from the Weedmaps feed alone. That feed has been empty since 2026-11-14, so
the newest first-seen date froze at 2026-11-13, aged out of the 14 and 30 day
windows, and the page and the sort went dark without anything failing.

The snapshot archive (scripts/snapshot_market.py) has every platform, per
shop, one file a day since 2026-09-25. This reads all of it each run and
keeps no state of its own, so a bad day cannot poison later ones and the
whole result can be re-derived from files already in git.

WHAT COUNTS AS A DATED FIRST SIGHTING
A product gets a date only when all of these hold:
  1. Its novelty key (the name with potency figures removed and its words
     sorted, so a new batch's "27.3%" or a moved separator is not a new
     product) has never appeared before, at any shop, on any platform, in
     the archive or in the old name-only history.
  2. On the day it first appears, at least one feed carrying it is settled:
     we have read that shop on that platform for SETTLE_DAYS or more. A feed
     we just started reading shows its whole menu as new, which says nothing
     about the market. This replaces the hand-kept list of onboarded shops.
  3. That feed was read within GAP_DAYS before the sighting. After a longer
     silence the product could have arrived any time in the gap.
  4. The feed did not reword its menu that day: many new names arriving as
     about as many old ones vanish is a rename, not a delivery.
A product that fails 2, 3 or 4 on its first day stays undated for good. That is
deliberate: no date beats a wrong one.

A date here means "first seen on a tracked menu", not "released". The page
says so.

Output: scraper/data/first_seen.json
  names   {lowercased catalog name: YYYY-MM-DD}, last WINDOW_DAYS only
  as_of   the newest day observed; build_seo.js ignores the file when stale

Exit 1 (after writing the file) when the archive is stale or nothing was
dated in the last 14 days, so auto_scrape.sh can alert instead of letting
the feature fade out silently a second time.

Run: python3 scripts/build_first_seen.py [--live] [--snapshots DIR] [--out FILE]
"""

import argparse
import gzip
import json
import re
import sys
import unicodedata
from collections import defaultdict
from functools import lru_cache
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "scraper" / "data"
CENTRAL = ZoneInfo("America/Chicago")

SETTLE_DAYS = 14   # a feed's first two weeks are baseline, not arrivals
GAP_DAYS = 7       # longer silence than this and the feed starts over
WINDOW_DAYS = 45   # how far back the published map reaches
STALE_DAYS = 2     # newest snapshot older than this is a stalled archive
CHURN_MIN = 8      # fewer new names than this in a day is never a rename

_PCT = re.compile(r"\d+(?:\.\d+)?\s*%")
_UNIT_GAP = re.compile(r"(\d)\s+(?=(?:g|mg|oz|ml|ct|pk)\b)")
_TOKEN = re.compile(r"\d*\.\d+[a-z]*|[a-z0-9]+")


def name_key(name):
    """The key the site looks products up by."""
    return (name or "").strip().lower()


@lru_cache(maxsize=None)
def novelty_key(name):
    s = unicodedata.normalize("NFKC", name or "").lower()
    s = _PCT.sub(" ", s)
    s = _UNIT_GAP.sub(r"\1", s)
    toks = set()
    for t in _TOKEN.findall(s):
        if t.startswith("0.") or t.startswith("."):
            t = t.lstrip("0")
        toks.add(t)
    return " ".join(sorted(toks))


def read_captured_at(path):
    """When the snapshot was taken, or None for a file that will not parse."""
    try:
        with gzip.open(path, "rt", encoding="utf-8") as f:
            header = json.loads(f.readline())
        if header.get("reverted"):
            return None
        at = datetime.fromisoformat(header["captured_at"])
    except Exception:
        return None
    return at if at.tzinfo else None


def read_rows(path):
    """Only the three fields the tracker uses. One file in memory at a time:
    holding the whole archive cost 1.7 GB at 88 days, more than the Pi has."""
    try:
        with gzip.open(path, "rt", encoding="utf-8") as f:
            f.readline()
            return [{"shop": r.get("shop"), "platform": r.get("platform"), "name": r.get("name")}
                    for r in map(json.loads, (line for line in f if line.strip()))]
    except Exception:
        return None


class Tracker:
    def __init__(self, window_start):
        self.window_start = window_start
        self.feed_start = {}
        self.feed_prev = {}
        self.feed_keys = {}                  # feed -> keys at its last reading
        self.first = {}                      # novelty key -> (day, dated)
        self.names = defaultdict(set)        # novelty key -> catalog-style names
        self.days = set()

    def know(self, key):
        """Seen before the archive began: never new."""
        self.first.setdefault(key, (None, False))

    def observe(self, day, rows):
        self.days.add(day)
        feeds = defaultdict(dict)
        for r in rows:
            shop, name = r.get("shop"), r.get("name")
            if not shop or not name:
                continue
            feeds[(shop, r.get("platform") or "")].setdefault(novelty_key(name), set()).add(name_key(name))
        settled = {}
        for feed in feeds:
            prev = self.feed_prev.get(feed)
            if prev is None or (day - prev).days > GAP_DAYS:
                self.feed_start[feed] = day
            settled[feed] = (day - self.feed_start[feed]).days >= SETTLE_DAYS
        # A shop or platform that rewords its listings swaps many names for
        # as many new ones in one day (Unanimous, 2026-12-23: 25 out, 28 in).
        # Those are the same products, so that feed dates nothing that day.
        for feed, keys in feeds.items():
            if not settled[feed]:
                continue
            fresh = [k for k in keys if k not in self.first]
            if len(fresh) < CHURN_MIN:
                continue
            gone = len(self.feed_keys.get(feed, set()) - keys.keys())
            if gone * 2 >= len(fresh) or len(fresh) * 2 > len(keys):
                settled[feed] = False
        arrivals = {}
        for feed, keys in feeds.items():
            for key in keys:
                if key not in self.first:
                    arrivals[key] = arrivals.get(key, False) or settled[feed]
        for key, dated in arrivals.items():
            self.first[key] = (day, dated)
        # Every spelling of a dated key gets the date, whichever shop uses it.
        for keys in feeds.values():
            for key, names in keys.items():
                seen, dated = self.first[key]
                if dated and seen >= self.window_start:
                    self.names[key] |= names
        for feed, keys in feeds.items():
            self.feed_prev[feed] = day
            self.feed_keys[feed] = set(keys)


def build(snapshot_dir, today, live_rows=None, legacy=None):
    tracker = Tracker(today - timedelta(days=WINDOW_DAYS))
    for key in legacy or ():
        tracker.know(key)
    files = []
    unreadable = 0
    for path in sorted(Path(snapshot_dir).glob("*.jsonl.gz")):
        at = read_captured_at(path)
        if at is None:
            unreadable += 1
        else:
            files.append((at, path))
    # File names follow UTC; only captured_at says which Central day it was.
    files.sort()
    archive_day = None
    for at, path in files:
        day = at.astimezone(CENTRAL).date()
        if day > today:
            continue
        rows = read_rows(path)
        if not rows:
            unreadable += 1
            continue
        tracker.observe(day, rows)
        archive_day = day
    if live_rows:
        tracker.observe(today, live_rows)

    names = {}
    for key, spellings in tracker.names.items():
        seen = tracker.first[key][0].isoformat()
        for n in spellings:
            names[n] = seen
    days = sorted(tracker.days)
    recent = today - timedelta(days=14)
    return {
        "generated": datetime.now(CENTRAL).isoformat(timespec="seconds"),
        "as_of": days[-1].isoformat() if days else None,
        "archive_as_of": archive_day.isoformat() if archive_day else None,
        "archive_first_day": days[0].isoformat() if days else None,
        "observed_days": len(days),
        "unreadable_snapshots": unreadable,
        "settle_days": SETTLE_DAYS,
        "gap_days": GAP_DAYS,
        "window_days": WINDOW_DAYS,
        "dated_last_14_days": sum(
            1 for d, dated in tracker.first.values() if dated and d >= recent),
        "names": dict(sorted(names.items())),
    }


def legacy_keys(path):
    """Names the old Weedmaps-only tracker saw, April to mid-November 2026."""
    try:
        history = json.loads(Path(path).read_text())
    except Exception:
        return set()
    return {novelty_key(rec.get("name") or key) for key, rec in history.items()}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--snapshots", default=str(DATA / "snapshots"))
    ap.add_argument("--out", default=str(DATA / "first_seen.json"))
    ap.add_argument("--live", action="store_true",
                    help="count the platform feeds on disk as today's observation "
                         "(the scrape cycle passes this; a stale clone must not)")
    ap.add_argument("--today", help="YYYY-MM-DD, for tests")
    args = ap.parse_args()

    today = date.fromisoformat(args.today) if args.today else datetime.now(CENTRAL).date()
    live_rows = None
    if args.live:
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import snapshot_market
        live_rows = snapshot_market.collect()[0]

    out = build(args.snapshots, today, live_rows, legacy_keys(DATA / "price_history.json"))
    Path(args.out).write_text(json.dumps(out, indent=0, ensure_ascii=False) + "\n")
    print(f"First seen: {len(out['names'])} names dated in the last {WINDOW_DAYS} days, "
          f"{out['dated_last_14_days']} products in the last 14, "
          f"from {out['observed_days']} observed days through {out['as_of']}")

    # Judged on the archive alone: --live always adds today, and the dates
    # are only as good as the daily snapshots behind them.
    newest = out["archive_as_of"]
    if not newest or (today - date.fromisoformat(newest)).days > STALE_DAYS:
        print(f"STALLED: newest snapshot in the archive is {newest}")
        return 1
    if not out["dated_last_14_days"]:
        print("STALLED: nothing dated in the last 14 days")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
