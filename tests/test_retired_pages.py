import contextlib
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from scripts import prune_orphans as prune


class NoticeTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name).resolve()
        (root / "scripts").mkdir()
        self.routes = root / "scripts/legacy_routes.json"
        self.routes.write_text(json.dumps(["brands/old", "brands/back"]))
        for path in ("brands/old", "brands/back"):
            (root / path).mkdir(parents=True)
            (root / path / "index.html").write_text("<!doctype html><!-- tcc-legacy-route -->")
        self.old = root / "brands/old/index.html"
        self.root = root
        self.stack = contextlib.ExitStack()
        self.addCleanup(self.stack.close)
        self.stack.enter_context(patch.object(prune, "ROOT", root))
        self.stack.enter_context(patch.object(prune, "MIN_SITEMAP_URLS", 1))
        self.stack.enter_context(contextlib.redirect_stdout(io.StringIO()))
        self.run_git = self.stack.enter_context(patch.object(prune.subprocess, "run"))
        self.paths = self.stack.enter_context(patch.object(prune, "sitemap_paths", return_value={"brands/back"}))

    def test_stage_only_marked_retired_not_active(self):
        with patch("sys.argv", ["prune_orphans.py"]):
            prune.main()
        self.run_git.assert_not_called()
        with patch("sys.argv", ["prune_orphans.py", "--apply"]):
            prune.main()
        self.run_git.assert_called_once_with(["git", "add", "--", "brands/old/index.html"],
                                             cwd=self.root, check=True)

    def test_connect_survives_cleanup_alongside_stale_product(self):
        connect = self.root / "connect"
        connect.mkdir()
        for filename in ("index.html", "connect.js", "connect.css"):
            (connect / filename).write_text("keep")
        stale = self.root / "products/gone"
        stale.mkdir(parents=True)
        (stale / "index.html").write_text("obsolete")
        # Simulate untracked files so the pruner actually removes the orphan.
        self.run_git.return_value.returncode = 1
        with patch("sys.argv", ["prune_orphans.py", "--apply"]):
            prune.main()
        self.assertFalse(stale.exists())
        self.assertTrue(connect.is_dir(), "cleanup deleted the Connect page")
        self.assertEqual(sorted(p.name for p in connect.iterdir()),
                         ["connect.css", "connect.js", "index.html"])

    def test_stale_prices_and_symlinks_get_no_exception(self):
        self.old.write_text("Old product prices")
        self.assertNotIn("brands/old", prune.retired_pages())
        self.old.unlink()
        self.old.symlink_to(self.root / "brands/back/index.html")
        self.assertNotIn("brands/old", prune.retired_pages())
        self.routes.write_text('["../private"]')
        with self.assertRaises(ValueError):
            prune.retired_pages()

    def test_partial_sitemap_never_stages(self):
        self.paths.return_value = set()
        with patch("sys.argv", ["prune_orphans.py", "--apply"]), self.assertRaises(SystemExit):
            prune.main()
        self.run_git.assert_not_called()
