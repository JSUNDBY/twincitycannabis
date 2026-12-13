"""Serve the public Twin City Cannabis site on loopback for local review."""

import argparse
import json
import os
import re
import stat
from contextlib import ExitStack
from html.parser import HTMLParser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree


HOST = "127.0.0.1"
DEFAULT_PORT = 8750
ROOT = Path(__file__).resolve().parents[1]
SLUG = re.compile(r"[a-z0-9][a-z0-9-]*")
ASSET_NAME = re.compile(r"[a-zA-Z0-9][a-zA-Z0-9_-]*\.[a-z0-9]+")
ROOT_ASSETS = {"store-prices.json", "consent.js", "favicon.svg", "menu-template.csv", "og-image.png", "og-image.svg"}
IMAGE_DIRECTORIES = {
    ("assets",),
    ("assets", "blog"),
    ("assets", "brands"),
    ("img",),
    ("img", "dispensary-logos"),
}
IMAGE_TYPES = {
    ".avif": "image/avif",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".jpeg": "image/jpeg",
    ".jpg": "image/jpeg",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
}
CONTENT_TYPES = {
    **IMAGE_TYPES,
    ".css": "text/css; charset=utf-8",
    ".csv": "text/csv; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
}

CSP = "; ".join((
    "default-src 'none'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "worker-src 'none'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'none'",
    "base-uri 'none'",
))

PREVIEW_SCRIPT = """<script>
document.addEventListener('submit', (event) => {
    const form = event.target;
    if (form.getAttribute('method') === 'dialog') return;
    event.preventDefault();
    if (form.getAttribute('role') === 'search') return;
    event.stopImmediatePropagation();
    if (form.querySelector('[data-moon-preview-status]')) return;
    const notice = document.createElement('p');
    notice.setAttribute('data-moon-preview-status', '');
    notice.setAttribute('role', 'status');
    notice.textContent = 'Localhost preview. Form submissions are disabled.';
    form.prepend(notice);
}, true);
</script>"""
RESOURCE_HINTS = {"dns-prefetch", "preconnect", "prefetch", "prerender"}


class PreviewMarkup(HTMLParser):
    """Edit only the preview label, submission feedback, and browser hints."""

    def __init__(self, source):
        super().__init__(convert_charrefs=False)
        self.source = source
        self.line_offsets = [0] + [match.end() for match in re.finditer("\n", source)]
        self.edits = []
        self.feed(source)
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        line, column = self.getpos()
        start = self.line_offsets[line - 1] + column
        end = start + len(self.get_starttag_text())
        if tag == "head":
            self.edits.append((end, end, PREVIEW_SCRIPT))
        elif tag == "title":
            self.edits.append((end, end, "[Localhost preview] "))
        elif tag == "link" and RESOURCE_HINTS.intersection((attrs.get("rel") or "").lower().split()):
            self.edits.append((start, end, ""))
        elif tag == "meta" and (attrs.get("http-equiv") or "").strip().lower() in ("refresh", "x-dns-prefetch-control"):
            self.edits.append((start, end, ""))

    def render(self):
        result = []
        cursor = 0
        for start, end, replacement in self.edits:
            result.extend((self.source[cursor:start], replacement))
            cursor = end
        result.append(self.source[cursor:])
        return "".join(result)


def read_regular_file(root, parts):
    """Open each path component without following symbolic links."""
    with ExitStack() as stack:
        flags = os.O_RDONLY | os.O_NOFOLLOW | os.O_DIRECTORY
        directory = os.open(root, flags)
        stack.callback(os.close, directory)
        for part in parts[:-1]:
            directory = os.open(part, flags, dir_fd=directory)
            stack.callback(os.close, directory)
        file_flags = os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK
        fd = os.open(parts[-1], file_flags, dir_fd=directory)
        with os.fdopen(fd, "rb") as stream:
            if not stat.S_ISREG(os.fstat(stream.fileno()).st_mode):
                raise OSError("Not a regular file")
            return stream.read()


def public_pages(root):
    sitemap = ElementTree.fromstring(read_regular_file(root, ("sitemap.xml",)))
    pages = {(), ("cloud-nine",)}
    for node in sitemap.findall("./{*}url/{*}loc"):
        path = urlsplit(node.text or "")
        parts = tuple(path.path.strip("/").split("/"))
        if path.scheme == "https" and path.netloc == "twincitycannabis.com" and all(SLUG.fullmatch(part) for part in parts):
            pages.add(parts)
    try:
        legacy = json.loads(read_regular_file(root, ("scripts", "legacy_routes.json")))
    except FileNotFoundError:
        legacy = []
    for route in legacy:
        parts = tuple(route.split("/"))
        if parts in pages or not all(SLUG.fullmatch(part) for part in parts):
            continue
        try:
            body = read_regular_file(root, (*parts, "index.html"))
        except OSError:
            continue
        if body.startswith(b"<!doctype html><!-- tcc-legacy-route -->"):
            pages.add(parts)
    return pages


def public_asset(parts):
    if len(parts) == 1:
        return parts[0] in ROOT_ASSETS
    if not ASSET_NAME.fullmatch(parts[-1]) or not all(SLUG.fullmatch(part) for part in parts[:-1]):
        return False
    suffix = Path(parts[-1]).suffix
    if len(parts) == 2 and (parts[0], suffix) in {("js", ".js"), ("css", ".css")}:
        return True
    return parts[:-1] in IMAGE_DIRECTORIES and suffix in IMAGE_TYPES


class PreviewServer(ThreadingHTTPServer):
    def __init__(self, port, root=ROOT):
        self.root = root
        self.pages = public_pages(root)
        super().__init__((HOST, port), PreviewHandler)


class PreviewHandler(BaseHTTPRequestHandler):
    server_version = "MoonPreview"
    sys_version = ""

    def log_message(self, *args):
        # URL queries can hold owner access tokens. Leave them out of terminal logs.
        pass

    def end_headers(self):
        self.send_header("Content-Security-Policy", CSP)
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-DNS-Prefetch-Control", "off")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def do_GET(self):
        self.serve_file()

    def do_HEAD(self):
        self.serve_file()

    def method_not_allowed(self):
        self.send_response(HTTPStatus.METHOD_NOT_ALLOWED)
        self.send_header("Allow", "GET, HEAD")
        self.send_header("Content-Length", "0")
        self.end_headers()

    do_POST = do_PUT = do_PATCH = do_DELETE = do_OPTIONS = do_TRACE = do_CONNECT = method_not_allowed

    def serve_file(self):
        hosts = self.headers.get_all("Host") or []
        port = self.server.server_port
        if len(hosts) != 1 or hosts[0] not in {f"{HOST}:{port}", f"localhost:{port}"}:
            self.send_error(HTTPStatus.BAD_REQUEST)
            return

        target = self.requestline.split()[1]
        if not target.startswith("/") or target.startswith("//"):
            self.send_error(HTTPStatus.BAD_REQUEST)
            return
        url = urlsplit(target)
        path = unquote(url.path)
        parts = tuple(path[1:].removesuffix("/").split("/")) if path != "/" else ()
        if url.fragment or any(not part or part.startswith(".") or "\\" in part for part in parts):
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        page = parts[:-1] if parts and parts[-1] == "index.html" and not path.endswith("/") else parts
        if page in self.server.pages:
            filename = (*page, "index.html")
        elif not path.endswith("/") and (parts == ("404.html",) or public_asset(parts)):
            filename = parts
        else:
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        try:
            body = read_regular_file(self.server.root, filename)
        except OSError:
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        if parts == page and page in self.server.pages and not path.endswith("/"):
            self.send_response(HTTPStatus.PERMANENT_REDIRECT)
            location = "/" + "/".join(page) + "/"
            if url.query:
                location += "?" + url.query
            self.send_header("Location", location)
            self.send_header("Content-Length", "0")
            self.end_headers()
            return

        suffix = Path(filename[-1]).suffix
        if suffix == ".html":
            body = PreviewMarkup(body.decode("utf-8")).render().encode("utf-8")
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", CONTENT_TYPES[suffix])
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command == "GET":
            try:
                self.wfile.write(body)
            except (BrokenPipeError, ConnectionResetError):
                pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=DEFAULT_PORT)
    args = parser.parse_args()
    with PreviewServer(args.port) as server:
        print(f"Moon preview at http://{HOST}:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
