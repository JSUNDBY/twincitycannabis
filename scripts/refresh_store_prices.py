"""Refresh branch-specific example prices from eligible public storefronts."""

import argparse
import fcntl
import json
import os
import re
import tempfile
import time
from datetime import date, datetime, timedelta, timezone
from http.client import HTTPException
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from zoneinfo import ZoneInfo

if __package__:
    from .store_readers import SOURCES, extract
else:
    from store_readers import SOURCES, extract


ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "js" / "store_menus.js"
OUTPUT = ROOT / "store-prices.json"
PRIVATE = Path.home() / ".config" / "tcc"
REGISTRY = PRIVATE / "store-sources.json"
SNAPSHOT = PRIVATE / "store-price-observations.json"
PREFLIGHT = PRIVATE / "store-price-preflight.json"
LOCK = PRIVATE / "store-price-refresh.lock"
CENTRAL = ZoneInfo("America/Chicago")
MAX_AGE = timedelta(hours=24)
MAX_BYTES = 12 * 1024 * 1024
TIMEOUT = 10
FIELDS = ("name", "size", "category", "cents", "tax")
TAX = {"unknown", "tax included", "before tax"}
MENU_ENTRY = re.compile(
    r'^\s*\["([a-z0-9-]+)",\s*\{\s*menu:\s*\{\s*url:\s*"([^"]+)"', re.M
)


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def clock():
    return datetime.now(timezone.utc).astimezone(CENTRAL).replace(microsecond=0)


def menu_urls():
    entries = MENU_ENTRY.findall(CATALOG.read_text(encoding="utf-8"))
    result = dict(entries)
    if len(result) != len(entries):
        raise ValueError("Duplicate menu ID")
    return result


def unique_object(pairs):
    value = dict(pairs)
    if len(value) != len(pairs):
        raise ValueError("Duplicate JSON key")
    return value


def read_json(path):
    try:
        with path.open(encoding="utf-8") as stream:
            value = json.load(stream, object_pairs_hook=unique_object)
            return value if isinstance(value, dict) else {}
    except (OSError, ValueError):
        return {}


def atomic_json(path, value, private=False):
    fd, temporary = tempfile.mkstemp(dir=path.parent, prefix="." + path.name + ".")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as stream:
            if not private:
                os.fchmod(stream.fileno(), 0o644)
            json.dump(value, stream, ensure_ascii=False, sort_keys=True, allow_nan=False, separators=(",", ":"))
            stream.write("\n")
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, path)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def valid_date(value, today):
    if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        return False
    try:
        return date.fromisoformat(value) <= today
    except ValueError:
        return False


def https_url(url):
    info = urlsplit(url)
    return bool(info.scheme == "https" and info.hostname and info.netloc == info.hostname
                and info.path.startswith("/") and not info.fragment)


def eligibility(registry, links, today):
    enabled = registry.get("enabled")
    disabled = registry.get("disabled")
    if not isinstance(enabled, dict) or not isinstance(disabled, list):
        return {}, []
    if any(not isinstance(slug, str) for slug in disabled):
        return {}, []
    denied = sorted({slug for slug in disabled if slug in links})
    active = {}
    for slug, evidence in enabled.items():
        pages = SOURCES.get(slug, [])
        if (slug in denied or not isinstance(evidence, dict) or not pages
                or evidence.get("basis") not in ("notice", "consent")
                or not valid_date(evidence.get("date"), today)
                or evidence.get("url") != links.get(slug)
                or links.get(slug) not in pages
                or not all(https_url(url) for url in pages)):
            continue
        active[slug] = links[slug]
    return active, denied


def fetch(url):
    if not any(url in pages for pages in SOURCES.values()) or not https_url(url):
        raise ValueError("Unlisted storefront URL")
    request = Request(url, headers={"User-Agent": "Twin City Cannabis public menu refresh",
                                    "Accept": "text/html,application/xhtml+xml"})
    deadline = time.monotonic() + TIMEOUT
    with build_opener(NoRedirect()).open(request, timeout=TIMEOUT) as response:
        if response.status != 200 or response.geturl() != url:
            raise ValueError("Unexpected response location or status")
        if response.headers.get_content_type() not in ("text/html", "application/xhtml+xml"):
            raise ValueError("Storefront did not return HTML")
        length = response.headers.get("Content-Length")
        if length is not None and (not length.isdecimal() or int(length) > MAX_BYTES):
            raise ValueError("Page size limit exceeded")
        content = bytearray()
        while time.monotonic() < deadline:
            chunk = response.read1(min(65536, MAX_BYTES + 1 - len(content)))
            if not chunk:
                if length is not None and len(content) != int(length):
                    raise ValueError("Incomplete response body")
                return content.decode(response.headers.get_content_charset() or "utf-8")
            content.extend(chunk)
            if len(content) > MAX_BYTES:
                raise ValueError("Page size limit exceeded")
    raise TimeoutError("Page read deadline exceeded")


def valid_row(row):
    return (
        isinstance(row, dict)
        and all(isinstance(row.get(key), str) and 0 < len(row[key]) <= limit
                and row[key] == row[key].strip() and not any(ord(c) < 32 for c in row[key])
                for key, limit in (("name", 180), ("size", 80), ("category", 60)))
        and row["size"].casefold() not in ("each", "ea", "1 pc")
        and type(row.get("cents")) is int and 0 < row["cents"] <= 100000
        and isinstance(row.get("tax"), str) and row["tax"] in TAX
    )


def public_rows(extracted, urls):
    rows = []
    seen = set()
    for item in extracted:
        amount = item.get("price_usd")
        if (not isinstance(amount, str) or not re.fullmatch(r"\d{1,4}\.\d\d", amount)
                or item.get("url") not in urls or item.get("note", "") != ""):
            return []
        row = {key: item.get(key) for key in ("name", "size", "category", "tax")}
        row["cents"] = int(amount.replace(".", ""))
        if not valid_row(row):
            return []
        key = (row["name"].casefold(), row["size"].casefold(), row["category"])
        if key in seen:
            return []
        rows.append(row)
        seen.add(key)
    return rows


def fresh_previous(record, url, pages, checked_at):
    if not isinstance(record, dict) or record.get("url") != url or record.get("pages") != pages:
        return []
    try:
        prior = datetime.fromisoformat(record["checkedAt"])
        if prior.tzinfo is None or not timedelta(0) < checked_at - prior < MAX_AGE:
            return []
    except (KeyError, TypeError, ValueError):
        return []
    rows = record.get("rows")
    return rows if isinstance(rows, list) and all(valid_row(row) for row in rows) else []


def confirmed_rows(current, prior):
    previous = {tuple(row[field] for field in FIELDS) for row in prior}
    return [row for row in current if tuple(row[field] for field in FIELDS) in previous]


def refresh(test_slugs=None):
    try:
        links = menu_urls()
    except (OSError, ValueError):
        links = {}
    registry = read_json(REGISTRY)
    active, disabled = eligibility(registry, links, clock().date())
    # Never undo a recorded withdrawal on a missing or unreadable registry.
    # The initial checkout has no private registry and an empty public feed.
    if (not links or not isinstance(registry.get("enabled"), dict)
            or not isinstance(registry.get("disabled"), list)
            or any(not isinstance(s, str) for s in registry["disabled"])):
        active = {}
        previous = read_json(OUTPUT).get("disabled")
        disabled = sorted({s for s in previous if isinstance(s, str)}) if isinstance(previous, list) else []
        print("Store menus: no usable source registry, publishing no imports")
    preflight = test_slugs is not None
    selected = set(test_slugs) if preflight and test_slugs else set(active)
    if preflight and selected - active.keys():
        print("Ineligible preflight storefronts:", ", ".join(sorted(selected - active.keys())))
    snapshot = read_json(SNAPSHOT) if not preflight else {}
    old = snapshot.get("shops")
    old = old if snapshot.get("version") == 1 and isinstance(old, dict) else {}
    observations = {slug: old[slug] for slug in active if slug in old}
    public = {}
    print(f"Store menus: {len(selected & active.keys())} eligible, {len(disabled)} disabled")
    for slug in sorted(selected & active.keys()):
        url = active[slug]
        urls = SOURCES[slug]
        try:
            pages = {}
            for page in urls:
                if pages:
                    time.sleep(0.65)
                pages[page] = fetch(page)
            current = public_rows(extract(slug, pages), urls)
        except (OSError, HTTPException, ValueError, LookupError) as exc:
            print(f"{slug}: refresh failed ({type(exc).__name__})")
            continue
        if not current:
            print(f"{slug}: no validated offers")
            continue
        checked = clock()
        prior = fresh_previous(old.get(slug), url, urls, checked)
        if prior and len(current) * 2 < len(prior):
            print(f"{slug}: unexpectedly large drop ({len(prior)} to {len(current)})")
            continue
        record = {"url": url, "checkedAt": checked.isoformat(), "rows": current}
        observations[slug] = {**record, "pages": urls}
        confirmed = confirmed_rows(current, prior)
        if confirmed and len(confirmed) * 2 >= len(prior):
            public[slug] = {**record, "rows": confirmed[:200]}
        print(f"{slug}: {len(current)} validated, {len(public.get(slug, {}).get('rows', []))} confirmed")
    if preflight:
        atomic_json(PREFLIGHT, {"version": 1, "shops": observations}, private=True)
    else:
        atomic_json(SNAPSHOT, {"version": 1, "shops": observations}, private=True)
        atomic_json(OUTPUT, {"version": 1, "disabled": disabled, "shops": public})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--test-sources", nargs="*", metavar="SLUG",
                        help="observe eligible storefronts privately without updating public prices")
    args = parser.parse_args()
    PRIVATE.mkdir(mode=0o700, parents=True, exist_ok=True)
    lock_fd = os.open(LOCK, os.O_WRONLY | os.O_CREAT | os.O_NOFOLLOW, 0o600)
    with os.fdopen(lock_fd, "w") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print("Store price refresh already running")
            raise SystemExit(1)
        refresh(args.test_sources)


if __name__ == "__main__":
    main()
