"""Run: python -m unittest"""
import json
import threading
import unittest
from http.client import HTTPConnection
from pathlib import Path

from app import make_server
from tools import Problem, Store, clean_url, search

CASES = json.loads((Path(__file__).parent / "cases.json").read_text("utf-8"))


class Tools(unittest.TestCase):
    def test_addresses(self):
        for given, wanted in CASES["good"]:
            self.assertEqual(clean_url(given), wanted)
        for bad in CASES["bad"]:
            with self.subTest(bad), self.assertRaises(Problem):
                clean_url(bad)

    def test_search_order(self):
        for query, wanted in CASES["searches"]:
            with self.subTest(query):
                self.assertEqual([p["url"] for p in search(CASES["pages"], query)], [CASES["pages"][i]["url"] for i in wanted])

    def test_links(self):
        store = Store()
        code = store.shorten("example.com")
        self.assertEqual(len(code), 6)
        store.shorten("https://example.com/me", "my-page")
        with self.assertRaises(Problem):
            store.shorten("https://example.com/other", "my-page")
        with self.assertRaises(Problem):
            store.shorten("https://example.com", "a b")
        self.assertEqual(store.visit("my-page"), "https://example.com/me")
        self.assertIsNone(store.visit("nope"))
        self.assertEqual(store.links()[0]["visits"], 1)


class Server(unittest.TestCase):
    def setUp(self):
        started = threading.Event()

        def run():
            self.server = make_server(0, ":memory:")  # SQLite stays in the thread that opened it
            started.set()
            self.server.serve_forever()

        self.thread = threading.Thread(target=run)
        self.thread.start()
        started.wait()

    def tearDown(self):
        self.server.shutdown()
        self.thread.join()
        self.server.server_close()

    def ask(self, method, path, body=None, kind="application/json"):
        connection = HTTPConnection("127.0.0.1", self.server.server_port)
        connection.request(method, path, body, {"Content-Type": kind} if body else {})
        reply = connection.getresponse()
        text = reply.read()
        connection.close()
        return reply, text

    def test_all(self):
        reply, _ = self.ask("POST", "/api/links", '{"url": "https://example.com/long", "alias": "abc"}')
        self.assertEqual(reply.status, 201)
        reply, _ = self.ask("GET", "/s/abc")
        self.assertEqual((reply.status, reply.headers["Location"]), (302, "https://example.com/long"))
        self.assertEqual(self.ask("GET", "/s/none")[0].status, 404)
        for body in ("{", "[]", '{"url": "javascript:alert(1)"}', '{"url": "https://a.com\\r\\nX: y"}'):
            self.assertEqual(self.ask("POST", "/api/links", body)[0].status, 400, body)
        self.assertEqual(self.ask("POST", "/api/links", '{"url": "a.com"}', "text/plain")[0].status, 400)
        self.ask("POST", "/api/pages", json.dumps(CASES["pages"][0]))
        self.assertEqual(len(json.loads(self.ask("GET", "/api/search?q=filter")[1])), 1)
        self.assertIn(b'content="server"', self.ask("GET", "/url-shortener/")[1])
        self.assertEqual(self.ask("GET", "/url-shortener/app.py")[0].status, 404)


if __name__ == "__main__":
    unittest.main()
