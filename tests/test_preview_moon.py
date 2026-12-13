import http.client
import tempfile
import threading
import unittest
from pathlib import Path

from scripts.preview_moon import HOST, PreviewServer


PAGE = """<!doctype html>
<html><head profile="test">
<title>Local catalog</title>
<link href="https://fonts.example/" rel='preconnect' crossorigin>
<link rel="dns-prefetch" href="//analytics.example/">
<link rel="stylesheet" href="/css/styles.css">
<meta content="0;url=https://other.example/" http-equiv="refresh">
</head><body>
<a href="https://store.example/">Store menu</a>
<form action="https://worker.example/submit"><button>Submit</button></form>
</body></html>"""


class PreviewTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        temp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(temp.cleanup)
        root = Path(temp.name)
        sitemap = """<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        <url><loc>https://twincitycannabis.com/</loc></url>
        <url><loc>https://twincitycannabis.com/products/</loc></url>
        <url><loc>https://twincitycannabis.com/products/flower/</loc></url>
        <url><loc>https://twincitycannabis.com/shortcut/</loc></url>
        <url><loc>https://other.example/hidden/</loc></url>
        </urlset>"""
        files = {
            "sitemap.xml": sitemap,
            "index.html": PAGE,
            "404.html": PAGE,
            "products/index.html": PAGE,
            "products/flower/index.html": PAGE,
            "hidden/index.html": PAGE,
            "drafts/index.html": PAGE,
            "tests/fixture.html": "private",
            "scripts/build.js": "private",
            "js/.private.js": "private",
            "js/app.js": "window.catalog = [];",
            "css/styles.css": "body { color: green; }",
            "img/dispensary-logos/shop.png": "image",
            "assets/brands/brand.webp": "image",
            "assets/brand-map.json": "private",
            "img/preview/evidence.png": "private",
            "status.json": "private",
            "sw.js": "private",
            "consent.js": "window.consent = false;",
        }
        for name, content in files.items():
            path = root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content, encoding="utf-8")
        (root / "shortcut").symlink_to(root / "products", target_is_directory=True)
        (root / "js" / "linked.js").symlink_to(root / "scripts" / "build.js")

        cls.server = PreviewServer(0, root=root)
        cls.addClassCleanup(cls.server.server_close)
        server_thread = threading.Thread(target=cls.server.serve_forever)
        server_thread.start()
        cls.addClassCleanup(server_thread.join)
        cls.addClassCleanup(cls.server.shutdown)

    def request(self, target, method="GET", headers=None):
        connection = http.client.HTTPConnection(HOST, self.server.server_port, timeout=3)
        try:
            connection.request(method, target, headers=headers or {})
            response = connection.getresponse()
            return response.status, dict(response.getheaders()), response.read()
        finally:
            connection.close()

    def test_loopback_published_pages_and_clean_redirect(self):
        self.assertEqual(self.server.server_address[0], "127.0.0.1")
        for path in ("/", "/index.html", "/products/", "/products/flower/", "/products/flower/index.html", "/404.html"):
            with self.subTest(path=path):
                self.assertEqual(self.request(path)[0], 200)
        status, headers, body = self.request("/products/flower?show=all&sort=price")
        self.assertEqual(status, 308)
        self.assertEqual(headers["Location"], "/products/flower/?show=all&sort=price")
        self.assertEqual(body, b"")

    def test_preview_markup_and_restrictions(self):
        status, headers, body = self.request("/")
        self.assertEqual(status, 200)
        self.assertEqual(headers["Cache-Control"], "no-store")
        self.assertEqual(headers["X-Robots-Tag"], "noindex, nofollow")
        self.assertEqual(headers["X-DNS-Prefetch-Control"], "off")
        self.assertEqual(headers["Referrer-Policy"], "no-referrer")
        for directive in ("connect-src 'self'", "script-src 'self' 'unsafe-inline'", "worker-src 'none'", "form-action 'none'"):
            self.assertIn(directive, headers["Content-Security-Policy"])
        self.assertIn(b"<title>[Localhost preview] Local catalog</title>", body)
        self.assertIn(b"Form submissions are disabled.", body)
        self.assertIn(b'href="https://store.example/"', body)
        self.assertIn(b'href="/css/styles.css"', body)
        for dropped_hint in (b"fonts.example", b"analytics.example", b"other.example"):
            self.assertNotIn(dropped_hint, body)
        self.assertEqual(int(headers["Content-Length"]), len(body))
        head_status, head_headers, head_body = self.request("/", "HEAD")
        self.assertEqual(head_status, status)
        self.assertEqual(head_headers["Content-Length"], headers["Content-Length"])
        self.assertEqual(head_body, b"")

    def test_public_assets(self):
        assets = {
            "/js/app.js?v=1": "text/javascript; charset=utf-8",
            "/css/styles.css": "text/css; charset=utf-8",
            "/img/dispensary-logos/shop.png": "image/png",
            "/assets/brands/brand.webp": "image/webp",
            "/consent.js": "text/javascript; charset=utf-8",
        }
        for path, content_type in assets.items():
            with self.subTest(path=path):
                status, headers, _ = self.request(path)
                self.assertEqual(status, 200)
                self.assertEqual(headers["Content-Type"], content_type)

    def test_private_paths_symlinks_and_listings(self):
        for path in (
            "/index.html/", "/sitemap.xml", "/status.json", "/sw.js", "/drafts/", "/hidden/",
            "/tests/fixture.html", "/scripts/build.js", "/js/.private.js", "/js/%2eprivate.js",
            "/assets/brand-map.json", "/img/preview/evidence.png", "/js/linked.js", "/shortcut",
            "/shortcut/", "/js/", "/img/", "/js/%2E%2e/scripts/build.js", "/js/%5c..%5cfoo.js",
            "/products//flower/", "/js/%252e%252e/scripts/build.js",
        ):
            with self.subTest(path=path):
                self.assertEqual(self.request(path)[0], 404)

    def test_cross_origin_targets_and_stateful_methods(self):
        self.assertEqual(self.request("/", headers={"Host": "external.example"})[0], 400)
        self.assertEqual(self.request("//external.example/")[0], 400)
        self.assertEqual(self.request("http://external.example/")[0], 400)
        for method in ("POST", "PUT", "PATCH", "DELETE", "OPTIONS"):
            with self.subTest(method=method):
                status, headers, _ = self.request("/", method)
                self.assertEqual(status, 405)
                self.assertEqual(headers["Allow"], "GET, HEAD")


if __name__ == "__main__":
    unittest.main()
