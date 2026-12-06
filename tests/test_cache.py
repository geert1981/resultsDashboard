"""Regressietests voor de VBL-cache met een regelbare klok en fictieve bron."""
import unittest
from concurrent.futures import ThreadPoolExecutor
from threading import Event
from unittest.mock import Mock

from app.server import FRESH_SECONDS, ROUTES, ViewCache


class CacheTests(unittest.TestCase):
    def setUp(self):
        self.now = 0
        self.source = Mock()
        self.cache = ViewCache(self.source, clock=lambda: self.now)
        self.route = ROUTES["teams", "wedstrijden"]

    def test_expiry_failure_and_recovery(self):
        for route in ROUTES.values():
            with self.subTest(route=route):
                self.now = 0
                self.source.reset_mock()
                first = {route[2]: [], "opgehaaldOp": "2026-12-01T10:00:00Z"}
                latest = {route[2]: [], "opgehaaldOp": "2026-12-02T15:00:00Z"}
                self.source.side_effect = [first, TimeoutError(), ValueError(), latest]
                expected = {**first, "verouderd": False}
                self.assertEqual(self.cache.get(route, "A"), expected)
                self.now = FRESH_SECONDS[route[2]] - 0.01
                self.assertEqual(self.cache.get(route, "A"), expected)
                self.source.assert_called_once()
                self.now = FRESH_SECONDS[route[2]]
                for _ in range(2):
                    self.assertEqual(self.cache.get(route, "A"), {**first, "verouderd": True})
                self.assertEqual(self.cache.get(route, "A"), {**latest, "verouderd": False})

    def test_failure_is_isolated_by_route_and_identifier(self):
        self.source.return_value = {"wedstrijden": [], "opgehaaldOp": "2026-12-01T10:00:00Z"}
        saved = self.cache.get(self.route, "A")
        self.source.side_effect = OSError()
        for route, identifier in [(self.route, "B"), (ROUTES["clubs", "wedstrijden"], "A")]:
            with self.assertRaises(OSError):
                self.cache.get(route, identifier)
        self.assertEqual(self.cache.get(self.route, "A"), saved)

    def test_concurrent_reads_share_one_result(self):
        started, release = Event(), Event()

        def fetch(route, identifier):
            if identifier == "A":
                started.set()
                if not release.wait(3):
                    raise TimeoutError()
            return {"wedstrijden": [], "opgehaaldOp": "2026-12-01T10:00:00Z"}

        self.source.side_effect = fetch
        with ThreadPoolExecutor(max_workers=3) as pool:
            first = pool.submit(self.cache.get, self.route, "A")
            self.assertTrue(started.wait(3))
            second = pool.submit(self.cache.get, self.route, "A")
            other = pool.submit(self.cache.get, self.route, "B")
            try:
                self.assertFalse(other.result(timeout=2)["verouderd"])
            finally:
                release.set()
            self.assertEqual(first.result(), second.result())
        self.assertEqual(self.source.call_count, 2)

