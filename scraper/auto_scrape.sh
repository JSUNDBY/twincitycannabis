#!/bin/bash
# Twin City Cannabis — Auto Scraper
# Run this via cron on your Mac to keep data fresh.
# Weedmaps blocks datacenter IPs but allows residential connections.
#
# Install: crontab -e, then add:
# 0 7,11,15,19,23 * * * /Users/joshsundby/twincitycannabis/scraper/auto_scrape.sh >> /tmp/tcc-scrape.log 2>&1

set -e

# Run against whichever clone this script lives in (Pi: ~/twincitycannabis,
# Mac: ~/Code/apps/twincitycannabis) instead of a hardcoded path.
cd "$(cd "$(dirname "$0")/.." && pwd)"

# Node path resolved up front (cron/launchd PATH lacks /usr/local/bin) —
# needed by the brand-quality and deals steps below, not just build_seo.
NODE_BIN="$(command -v node 2>/dev/null || echo /usr/local/bin/node)"

echo ""
echo "=========================================="
echo "TCC Auto Scrape: $(date)"
echo "=========================================="

# 0. Sync repo state to origin/main. Without this, the Pi runs whatever local
#    copy of auto_scrape.sh it last had — so newly-added platform scrapers
#    (e.g. dispensary.shop, Meadow) silently don't run, and the
#    `direct_menu_scrape` step below wipes their products on every cycle.
#
#    This is a HARD SYNC, not a pull, and it is deliberate. Everything this
#    machine commits is generated output that the run below recreates from
#    scratch, so origin/main is always the truth and local commits are never
#    worth preserving. Rebasing hundreds of generated files instead produces
#    conflicts nobody is present to resolve.
#
#    History (2026-07-05 to 2026-08-17): a `git rebase -i` was abandoned here
#    and left `.git/rebase-merge` behind. Every later `git pull --rebase` died
#    instantly on "already a rebase-merge directory", and the old code swallowed
#    that with `|| echo WARNING` and kept going. Scrapes ran, commits landed,
#    pushes were rejected non-fast-forward, and the site served 11-day-old
#    prices while claiming daily freshness. Clearing stale rebase state and
#    resetting to origin makes that whole class of failure self-healing: a
#    push rejected this cycle is absorbed at the top of the next one.
# Hash this script before syncing: if the sync updates auto_scrape.sh itself,
# bash may be mid-read of the old file, so re-exec once to run the new version
# whole rather than a spliced half-old copy.
_sha() { command -v sha256sum >/dev/null 2>&1 && sha256sum "$1" | cut -d" " -f1 || shasum -a 256 "$1" | cut -d" " -f1; }
SELF="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
SELF_HASH_BEFORE="$(_sha "$SELF")"

echo "Syncing to origin/main..."
rm -rf .git/rebase-merge .git/rebase-apply
if ! git fetch origin main --quiet; then
    echo "FATAL: git fetch failed — cannot verify repo state, refusing to run."
    echo "       A scrape from unsynced code can wipe products and cannot push."
    exit 1
fi
if ! git reset --hard origin/main --quiet; then
    echo "FATAL: git reset to origin/main failed — refusing to run."
    exit 1
fi
echo "Synced to $(git rev-parse --short HEAD) on $(git rev-parse --abbrev-ref HEAD)"

if [ "$TCC_REEXEC" != "1" ] && [ "$(_sha "$SELF")" != "$SELF_HASH_BEFORE" ]; then
    echo "auto_scrape.sh changed during sync — re-executing the updated version"
    export TCC_REEXEC=1
    exec bash "$SELF" "$@"
fi

# One id for the whole cycle, so every platform's raw responses land in one
# archive folder (scraper/raw_archive.py) and the publish gate can read how
# each shop's fetch ended.
export TCC_CYCLE_ID="$(date -u +%Y-%m-%dT%H%M)"

# Alert helper: pushes a message to hello@ via the worker /alert endpoint
# (env from /etc/tcc-scrape.env). Non-fatal, no-op when env is missing.
_tcc_alert() {
    [ -n "$TCC_ALERT_URL" ] && [ -n "$TCC_ALERT_TOKEN" ] || return 0
    curl -fsS --max-time 15 -X POST "$TCC_ALERT_URL" \
        -H "Content-Type: application/json" -H "x-alert-token: $TCC_ALERT_TOKEN" \
        -d "{\"source\":\"auto_scrape\",\"text\":$(printf '%s' "$1" | python3 -c 'import json,sys;print(json.dumps(sys.stdin.read()))')}" \
        >/dev/null 2>&1 || echo "Alert POST failed (non-fatal)"
}

# Regression fixtures, before anything is scraped: every listing this site
# once published wrong (tests/fixtures/incidents.json), run against the code
# that just synced. A failure means a classifier or filter regressed, so stop
# here and keep the site on its last good data rather than publish the bug.
if ! python3 tests/check_fixtures.py; then
    _tcc_alert "Cycle stopped before scraping: a regression fixture failed, so a classifier or site filter change would republish a bug we already fixed once. The site keeps its last good data. Run: python3 tests/check_fixtures.py (on the Pi or any clone) to see which case."
    exit 1
fi

# 1. Scrape dispensary listings
python3 scraper/scraper.py --export 2>/dev/null || echo "Dispensary scrape skipped"

# 2. Update dispensaries in data.js
python3 scraper/update_site.py 2>/dev/null || echo "Dispensary update skipped"

# WHOLE-CYCLE CATALOG GUARD (added 2026-09-15).
# The data-quality guard further down only snapshots AFTER every scraper and
# merge has already rewritten data.js, so it can only catch a bad quality step.
# The steps most likely to hollow the catalog are the scrapes themselves:
# direct_menu_scrape writes whatever it got (Weedmaps answering 406 to the Pi's
# residential IP yields an empty menu per shop) and clean_orphans filters with
# no floor. The platform merges then add a few hundred products back, so the
# "-lt 1" check passes and a 90%-empty site ships looking fresh.
# Snapshot here, before anything touches data.js this cycle. The publish
# gate below compares against this copy and restores from it.
cp js/data.js /tmp/tcc_data_precycle.js

# 3. Scrape ALL menus (full product data) — applies smart name-based
#    categorization via scraper/normalize.py to keep cartridges as cartridges,
#    edibles as edibles, etc.
python3 scraper/direct_menu_scrape.py --update-site

# 4. Re-merge Google Places data (websites, ratings, reviews) — these get
#    wiped out by step 2 since update_site.py rewrites the dispensaries array.
#    The Google data is cached in scraper/data/google_places.json and refreshed
#    weekly by a separate cron (or manually via google_places.py --fetch).
python3 scraper/merge_google_data.py

# 4b. Apply manual website overrides for shops Google Places misses
python3 scraper/merge_website_overrides.py

# 5. Drop orphaned product price refs and reviews after metro filtering
python3 scraper/clean_orphans.py

# 6. Record prices for history tracking
python3 scraper/price_tracker.py record

# 7. Export price history
python3 scraper/price_tracker.py export

# 7.5. Pull menus from dispensary.shop platform (e.g. Fort Road Cannabis)
#      and merge them into TCC.products with id prefix 'ds####'. Must run
#      AFTER direct_menu_scrape.py since that step wipes TCC.products.
# Non-fatal like every other platform: these scrapers exit 1 rather than
# write an empty file, and under set -e that exit used to stop the whole
# cycle. 2026-09-24 17:22: dispensary.shop's domain went NXDOMAIN and took
# every shop's prices down with it. The merge keeps the last good file and
# the publish gate dates and expires it.
python3 scraper/dispensary_shop_scrape.py || echo "dispensary.shop scrape failed (non-fatal)"
python3 scraper/merge_dispensary_shop_data.py

# 7.6. Pull menus from Meadow platform (e.g. Lake Daze).
python3 scraper/meadow_scrape.py || echo "Meadow scrape failed (non-fatal)"
python3 scraper/merge_meadow_data.py

# 7.7. Pull menus from Carrot platform (Wildflower NE + North Loop, Verist
#      Fields). These stores keep their Weedmaps listings stale or absent —
#      Carrot is their real menu. Non-fatal: a Carrot outage must not kill
#      the whole scrape, and merge skips cleanly on missing/empty output.
python3 scraper/carrot_scrape.py || echo "Carrot scrape failed (non-fatal)"
python3 scraper/merge_carrot_data.py

# 7.8. Pull menus from Jane/iHeartJane — all 8 Green Goods + all 8 RISE
#      locations, rec+med, via Jane's public Algolia search (no browser;
#      jane_algolia_scrape.py replaced the headless-Chromium jane_scrape.js
#      2026-08-28). Both chains left Weedmaps; Jane is their only source.
python3 scraper/jane_algolia_scrape.py || echo "Jane scrape failed (non-fatal)"
python3 scraper/merge_jane_data.py

# 7.9. Pull menus from Sweed POS storefronts (Legit Cannabis). Legit left
#      Weedmaps ~2026-08-25; their own Sweed shop is the only menu source.
python3 scraper/sweed_scrape.py || echo "Sweed scrape failed (non-fatal)"
python3 scraper/merge_sweed_data.py

# 7.91. Pull menus from Blaze/Tymber storefronts (MN THC Co Dundas +
#       Lakeville, The Winona Dispensary — all three sat menu-less for
#       months; MN THC's owner asked to be added in April). Non-fatal.
python3 scraper/blaze_scrape.py || echo "Blaze scrape failed (non-fatal)"
python3 scraper/merge_blaze_data.py

# 7.93. Pull menus from Treez/GapCommerce headless storefronts (Flame &
#       Flora, the Shakopee Mdewakanton Sioux Community dispensary in
#       Prior Lake — the owner asked to be added 2026-06, found in the
#       Kit-form backlog). Non-fatal, merge skips cleanly when empty.
python3 scraper/treez_scrape.py || echo "Treez scrape failed (non-fatal)"
python3 scraper/merge_treez_data.py

# 7.95. Pull menus from Dutchie embedded menus (8 outstate/suburb shops:
#       Rochester, Morton, Ramsey, La Crescent, Welch, White Bear Lake,
#       Luverne, Monticello). curl_cffi passes Dutchie's Cloudflare; the
#       scrape self-paces. Skips cleanly if curl_cffi is missing.
python3 scraper/dutchie_scrape.py || echo "Dutchie scrape failed (non-fatal)"
python3 scraper/merge_dutchie_data.py

# 7.951. Platform merges above re-insert their shops' dispensary entries from
# manual_dispensaries.json, which drops the google block merged at step 4.
# Re-run the Google merge so every shop with a Place ID keeps its rating,
# reviews and hours (idempotent: skips entries that already carry google).
python3 scraper/merge_google_data.py || echo "Google re-merge failed (non-fatal)"


# 7.9. Backfill strain type (indica/sativa/hybrid) onto any products the live
#      scrape didn't tag, using the dispensaries' own labels. Never invents one.
python3 scraper/backfill_strain_type.py

# 7.92. Brand data quality: consolidate fragmented brand names + backfill
#       missing product images. These rewrite js/data.js, so guard: if the
#       result fails to parse, revert to the pre-step copy (keeps fresh prices,
#       never deploys a broken data file).
cp js/data.js /tmp/tcc_data_prebrand.js
PRODUCTS_BEFORE=$("$NODE_BIN" -e 'global.window={};require("./js/data.js");console.log(window.TCC.products.length)' 2>/dev/null || echo 0)
python3 scraper/consolidate_brands.py --apply
python3 scraper/backfill_images.py
# Re-categorize by name + weight and drop non-cannabis. Fixes platform
# scrapers (dispensary.shop / Meadow) that dump every product into "flower"
# (flavor-named gummies, beverages, even toothpaste/pipes leaked in).
python3 scraper/recategorize_data_js.py
# Canonicalize the same product across menu platforms (brand + size +
# normalized name, exact match only) so two shops' listings become one
# product with two prices. Self-aborts if it would absorb >15% of entries.
python3 scripts/canonicalize_products.py || echo "Canonicalize failed (non-fatal)"
PRODUCTS_AFTER=$("$NODE_BIN" -e 'global.window={};require("./js/data.js");console.log(window.TCC.products.length)' 2>/dev/null || echo 0)

# The Google cache must keep refreshing (tcc-google.timer, weekly). If the
# newest fetch is more than 10 days old, say so once a day.
GOOGLE_AGE=$(python3 -c '
import json,time,datetime
d=json.load(open("scraper/data/google_places.json"))
days=[(v.get("details") or {}).get("fetched_at") for v in d.values()]
days=[x for x in days if x]
print((datetime.date.today()-datetime.date.fromisoformat(max(days))).days if days else 999)' 2>/dev/null || echo 999)
if [ "$GOOGLE_AGE" -gt 10 ] 2>/dev/null; then
    STAMP=/tmp/tcc-google-stale-alerted
    if [ ! -f "$STAMP" ] || [ -n "$(find "$STAMP" -mmin +1380 2>/dev/null)" ]; then
        _tcc_alert "Google Places cache is $GOOGLE_AGE days old. tcc-google.timer may have lapsed (journalctl -u tcc-google.service)."
        touch "$STAMP"
    fi
fi

if [ "$PRODUCTS_AFTER" -lt 1 ] 2>/dev/null; then
    echo "data.js failed to parse after data-quality steps — reverting"
    cp /tmp/tcc_data_prebrand.js js/data.js
    _tcc_alert "data.js failed to parse after data-quality steps and was reverted to the pre-step copy. The site keeps serving the previous data; investigate the data-quality trio."
elif [ "$PRODUCTS_BEFORE" -gt 0 ] && [ "$PRODUCTS_AFTER" -lt $((PRODUCTS_BEFORE * 8 / 10)) ]; then
    echo "data.js shrank $PRODUCTS_BEFORE -> $PRODUCTS_AFTER after data-quality steps — reverting"
    cp /tmp/tcc_data_prebrand.js js/data.js
    _tcc_alert "data.js shrank $PRODUCTS_BEFORE -> $PRODUCTS_AFTER products after the data-quality steps and was reverted. A scraper or filter is misbehaving; investigate before the next cycle compounds it."
fi

# Publish gate (replaced the unique-product 65%/85% check, 2026-09-24; that
# check let a 32% fall through and never saw a single shop go dark). Per shop:
# a failed or truncated fetch, or a 20+ listing shop losing over half, gets
# last cycle's menu back with its real read date, for up to 3 days. Site-wide:
# under 85% of last cycle's listings after that means something structural
# broke, and the gate reverts data.js itself. Details: scripts/publish_gate.py.
# A crash here fails closed: publish last cycle's data, never an unchecked one.
if ! python3 scripts/publish_gate.py; then
    echo "PUBLISH GATE CRASHED — reverting data.js to the pre-cycle copy"
    cp /tmp/tcc_data_precycle.js js/data.js
    _tcc_alert "The publish gate crashed this cycle, so data.js was reverted to last cycle's copy and nothing unchecked went live. Prices on the site are one cycle old. See: journalctl -u tcc-scrape.service -n 300 | grep -A5 'PUBLISH GATE'"
fi

# Invariants on the data about to ship, through the site's own filter: a
# shop's shelf that is in data.js but mostly hidden on the site is the Great
# Cannabis failure (2026-09-15). The data itself is fine, the site code is
# not, so this alerts (once a day per finding) instead of blocking.
INV_OUT=$(python3 tests/check_fixtures.py --data js/data.js 2>&1) || {
    # set -e applies inside this block: every grep must tolerate no match.
    INV_FAILS=$(echo "$INV_OUT" | grep FAIL || echo "$INV_OUT" | tail -5)
    echo "$INV_FAILS"
    INV_SIG=$(echo "$INV_FAILS" | sha1sum | cut -c1-12)
    STAMP=/tmp/tcc-invariant-$INV_SIG
    if [ ! -f "$STAMP" ] || [ -n "$(find "$STAMP" -mmin +1380 2>/dev/null)" ]; then
        _tcc_alert "Listings are in the data but hidden on the site:
$(echo "$INV_FAILS" | head -20)
The site filter in js/app.js or scripts/build_seo.js is dropping real products. Published anyway; fix the filter."
        touch "$STAMP"
    fi
}

# 7.94. Market snapshot — keep every price we see, per shop, forever.
#       price_history.json is not an archive: {date, price} per product NAME,
#       capped at 60 entries, no shop dimension. The platform feeds are
#       overwritten every cycle, so the raw record of a day lasts four hours.
#       This writes one immutable row per shop x product x cycle (~12k rows,
#       ~190 KB gzipped). Every cycle goes to ~/tcc-archive on the Pi; the
#       23:00 run also drops one file into the repo so a copy survives the
#       SD card. Non-fatal: losing a snapshot must never stop the site.
if [ "$(date +%H)" = "23" ]; then
    python3 scripts/snapshot_market.py --git-copy || echo "Snapshot failed (non-fatal)"
else
    python3 scripts/snapshot_market.py || echo "Snapshot failed (non-fatal)"
fi

# 7.945. First-seen dates for /new-cannabis-minnesota/ and the "Newest" sort,
#        rebuilt from the snapshot archive plus this cycle's feeds. Non-fatal:
#        the build falls back to the no-arrivals page when the file is stale.
#        It alerts once a day, because the last time these dates stalled
#        (2026-11-14, Weedmaps feed went empty) nothing failed and the sort
#        quietly left the menu a month later.
FIRST_SEEN_OUT=$(python3 scripts/build_first_seen.py --live 2>&1) || {
    echo "$FIRST_SEEN_OUT"
    STAMP=/tmp/tcc-first-seen-stalled
    if [ ! -f "$STAMP" ] || [ -n "$(find "$STAMP" -mmin +1380 2>/dev/null)" ]; then
        _tcc_alert "New-arrival dates stalled, so the New Arrivals page and the Newest sort will go empty:
$(echo "$FIRST_SEEN_OUT" | tail -5)
Check that scripts/snapshot_market.py is still writing scraper/data/snapshots and that the platform feeds are not empty. Run: python3 scripts/build_first_seen.py --live"
        touch "$STAMP"
    fi
    FIRST_SEEN_OUT=""
}
[ -n "$FIRST_SEEN_OUT" ] && echo "$FIRST_SEEN_OUT" || true

# 7.95. Generate the real price-drop deals feed from priceHistory (no fakes).
"$NODE_BIN" scraper/generate_deals.js

# 7.96. Aggregate weekly price-trend medians from the history file for the
#       /minnesota-price-trends/ page. Non-fatal; the build skips the page
#       cleanly if the trends file is missing.
python3 scripts/build_price_trends.py || echo "Price trends aggregation failed (non-fatal)"

# 7.97. Menu-death watchdog: flag any shop whose menu vanished since the
#       last cycle (the leave-Weedmaps pattern). Non-fatal, loud.
python3 scripts/menu_watchdog.py || echo "Watchdog failed (non-fatal)"

# 7.98. Menu-platform probe: for every shop with no menu, fetch their own
#       website and work out which platform they moved to, with the id the
#       scraper needs. The watchdog says a menu died; this says where it went.
#       Report-only on purpose — wiring a shop to the wrong scraper publishes
#       another shop's prices on their page, so a human confirms the match.
#       Once a day (23:00 cycle): it makes outbound requests to ~25 sites.
if [ "$(date +%H)" = "23" ]; then
    python3 scripts/probe_menus.py --limit 30 || echo "Menu probe failed (non-fatal)"
    # Raw archive: every cycle for 14 days, then the last cycle of each day.
    # Exit 2 means under 2 GB free on the Pi.
    # (set -e is on: capture the code with ||, never with a bare `; rc=$?`)
    PRUNE_RC=0
    python3 scripts/prune_raw_archive.py || PRUNE_RC=$?
    if [ "$PRUNE_RC" = "2" ]; then
        _tcc_alert "aries-pi has under 2 GB of disk left. The market archive lives there (~/tcc-archive). Free space or move the archive before scrapes start failing."
    fi
fi

# 7.99. Job openings from employers' public ATS feeds (D60 /jobs pilot).
#       Non-fatal: a failed source keeps its last good jobs, which expire
#       after 7 days in build_jobs.js.
"$NODE_BIN" scraper/fetch_jobs.js || echo "Jobs fetch failed (non-fatal)"

# Keep store-specific samples separate from comparable catalog products.
# This only contacts allowlisted shops with notice/consent in the private
# registry. The existing timer and publication gate also cover this step.
store_refresh=(python3 -B scripts/refresh_store_prices.py)
if command -v timeout >/dev/null 2>&1; then
    store_refresh=(timeout 180s "${store_refresh[@]}")
fi
if ! "${store_refresh[@]}"; then
    echo "Store price refresh failed. Suppressing store prices for this cycle."
    python3 -B - <<'PY_CLEAR'
import json
from pathlib import Path
sources = json.loads(Path('scripts/store_sources.json').read_text())
target = Path('store-prices.json')
previous = json.loads(target.read_text())
denied = sorted(set(sources) | set(previous.get('disabled', [])))
target.write_text(json.dumps(dict(version=1, disabled=denied, shops={}), sort_keys=True,
                             separators=(',', ':')) + '\n')
PY_CLEAR
fi

# 8. Rebuild static SEO pages (per-dispensary, per-category, sitemap.xml)
#    These are crawler-facing pages with LocalBusiness/Product Schema.org markup
#    so Google indexes every dispensary + category as its own URL.
#    The build log is kept so the blog claim checker's DRIFT lines can be
#    alerted on below. pipefail keeps a failed build fatal through the tee.
BUILD_LOG="$(mktemp -t tcc-build.XXXXXX)"
set -o pipefail
"$NODE_BIN" scripts/build_seo.js 2>&1 | tee "$BUILD_LOG"
set +o pipefail

# 8.1. Blog claim drift (D58, 2026-10-26). build_seo.js checks every declared
#      claim in blog_posts.js against live data and prints `DRIFT` for any
#      argument that has reversed. That is deliberately non-fatal so a drifted
#      adjective never stops fresh prices publishing, but before D58 the line
#      only reached this log and the heartbeat still pinged green. Now it
#      alerts like every other failure here, once per day: the same drift
#      recurring five times a day is one problem, not five.
#      (set -e is on: grep with no match exits 1, hence the `|| true`.)
DRIFT_LINES="$(grep '^  DRIFT  ' "$BUILD_LOG" || true)"
rm -f "$BUILD_LOG"
if [ -n "$DRIFT_LINES" ]; then
    DRIFT_STAMP="$HOME/.tcc-drift-alerted"
    DRIFT_COUNT="$(printf '%s\n' "$DRIFT_LINES" | wc -l | tr -d ' ')"
    if [ "$(cat "$DRIFT_STAMP" 2>/dev/null)" != "$(date +%F)" ]; then
        _tcc_alert "Blog claim drift: $DRIFT_COUNT declared claim(s) in scripts/blog_posts.js no longer hold against live prices, so a live or queued post now argues the wrong way round. Prices on the page are fresh (tokens); the prose needs a human. Fix the sentence or the claim, then push. Alerting once per day; the Pi log shows every cycle.
$DRIFT_LINES"
        date +%F > "$DRIFT_STAMP"
    else
        echo "Blog claim drift: $DRIFT_COUNT line(s), already alerted today"
    fi
fi

# 8.5. Remove orphaned page directories the build no longer emits (stale
#      strain/product/city pages from earlier runs). Uses git rm so the
#      deletions are staged and pushed by the commit below. Self-guards and
#      aborts without deleting anything if the sitemap looks broken.
python3 scripts/prune_orphans.py --apply

# Invitations point to a hand-built page that is deliberately outside the sitemap.
# Stop before publishing if cleanup breaks any of its required files.
for asset in connect/index.html connect/connect.js connect/connect.css; do
    if [ ! -s "$asset" ]; then
        echo "Publish stopped. Missing or empty owner invitation file $asset" >&2
        exit 1
    fi
done

# 9. Git commit and push. The sitemap is the manifest: stage every page the
#    build just declared in it, so no generated surface (compare/, cheapest-
#    {category}-{city}, strain-city, calculators, market-insights, ...) is
#    ever silently left behind serving stale prices, and a brand-new page can
#    never appear in the pushed sitemap without its HTML being pushed too.
git add js/data.js index.html sitemap.xml store-prices.json \
    scraper/data/price_history.json scraper/data/price_history_export.json \
    scraper/data/full_menu_products.json scraper/data/last_weedmaps_scrape.txt \
    scraper/data/dispensaries.json scraper/data/dispensaries_export.json \
    scraper/data/dispensary_shop_products.json scraper/data/meadow_products.json \
    scraper/data/carrot_products.json scraper/data/jane_products.json \
    scraper/data/sweed_products.json scraper/data/dutchie_products.json \
    scraper/data/treez_products.json scraper/data/blaze_products.json \
    scraper/data/canonical_merges.json \
    scraper/data/shop_counts.json scraper/data/menu_alerts.json \
    scraper/data/page_lastmod.json scraper/data/price_trends.json \
    scraper/data/jobs.json \
    llms.txt
# Written only by the 23:00 cycle, so they are absent the rest of the day.
# `git add` on a missing path exits 128 and set -e would kill the publish.
for optional in scraper/data/menu_probe.json scraper/data/snapshots \
                scraper/data/first_seen.json \
                status.json scraper/data/menu_observed.json; do
    [ -e "$optional" ] && git add "$optional" || true
done
grep -o '<loc>https://twincitycannabis.com/[^<]*</loc>' sitemap.xml \
  | sed 's|<loc>https://twincitycannabis.com/||;s|</loc>||;s|/$||' \
  | while read -r p; do
      [ -n "$p" ] && [ -f "$p/index.html" ] && git add "$p" || true
    done
if git diff --staged --quiet; then
    echo "No changes to commit"
else
    git commit -m "Auto-update: $(date +%Y-%m-%d\ %H:%M) - fresh prices"
    git push
    echo "Pushed fresh data"
    # Tell Bing & friends immediately (IndexNow) — ChatGPT search leans on Bing.
    bash scripts/indexnow_ping.sh || true
fi

# A report failure must never roll back the catalog or its heartbeat.
if [ -r "$HOME/.config/tcc/levitated-report.pem" ]; then
    flock -n "$HOME/.config/tcc/levitated-report.lock" "$NODE_BIN" scripts/publish_owner_report.cjs --publish \
      || echo "Owner report kept its last snapshot"
fi

# Heartbeat: ping the uptime monitor. set -e means we only reach here on a
# fully successful run, so a failed/aborted scrape never pings -> monitor goes
# red. URL is supplied via env (TCC_HEARTBEAT_URL) so the push token stays out
# of this public repo.
if [ -n "$TCC_HEARTBEAT_URL" ]; then
    curl -fsS --max-time 10 "$TCC_HEARTBEAT_URL" >/dev/null 2>&1 \
      && echo "Heartbeat sent" || echo "Heartbeat failed (non-fatal)"
fi

echo "Done: $(date)"
