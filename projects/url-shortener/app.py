"""Runs the URL shortener and the search on this computer. Python 3.11 or newer, no packages.

    python app.py            then open http://localhost:8000
"""
import json
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit

from tools import Problem, Store

HERE = Path(__file__).parent
FILES = {
    "/url-shortener/": (HERE / "index.html", "text/html"),
    "/url-shortener/app.js": (HERE / "app.js", "text/javascript"),
    "/url-shortener/tools.js": (HERE / "tools.js", "text/javascript"),
    "/shared/page.css": (HERE.parent / "shared/page.css", "text/css"),
    "/shared/page.js": (HERE.parent / "shared/page.js", "text/javascript"),
}


class Handler(BaseHTTPRequestHandler):
    store: Store

    def reply(self, status: int, body: bytes = b"", kind: str = "application/json", **headers: str) -> None:
        self.send_response(status)
        self.send_header("Content-Type", f"{kind}; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        for name, value in headers.items():
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(body)

    def json(self, status: int, data: object) -> None:
        self.reply(status, json.dumps(data).encode())

    def do_GET(self) -> None:
        url = urlsplit(self.path)
        if url.path == "/":
            self.reply(302, Location="/url-shortener/")
        elif url.path in FILES:
            file, kind = FILES[url.path]
            text = file.read_text("utf-8").replace('name="store" content="browser"', 'name="store" content="server"')
            self.reply(200, text.encode(), kind)
        elif url.path == "/api/links":
            self.json(200, self.store.links())
        elif url.path == "/api/search":
            self.json(200, self.store.find(parse_qs(url.query).get("q", [""])[0]))
        elif url.path.startswith("/s/") and (target := self.store.visit(unquote(url.path[3:]))):
            # 302, not 301: a browser remembers a 301 and the next visit would not be counted.
            self.reply(302, Location=target)
        else:
            self.json(404, {"error": "There is nothing at this address"})

    def do_POST(self) -> None:
        try:
            if not self.headers.get("Content-Type", "").startswith("application/json"):
                raise Problem("Send JSON")
            length = int(self.headers.get("Content-Length", 0))
            if not 0 < length <= 100_000:
                raise Problem("The text is empty or too long")
            data = json.loads(self.rfile.read(length))
            fields = {k: v for k, v in data.items() if isinstance(v, str)} if isinstance(data, dict) else {}
            if self.path == "/api/links":
                code = self.store.shorten(fields.get("url", ""), fields.get("alias", ""))
                self.json(201, {"code": code})
            elif self.path == "/api/pages":
                self.store.add_page(fields.get("url", ""), fields.get("title", ""), fields.get("text", ""))
                self.json(201, {})
            else:
                self.json(404, {"error": "There is nothing at this address"})
        except Problem as problem:
            self.json(400, {"error": str(problem)})
        except ValueError:
            self.json(400, {"error": "This is not valid JSON"})


def make_server(port: int, file: str) -> HTTPServer:
    return HTTPServer(("127.0.0.1", port), type("App", (Handler,), {"store": Store(file)}))


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f"Open http://localhost:{port}")
    try:
        make_server(port, str(HERE / "data.db")).serve_forever()
    except KeyboardInterrupt:
        pass
