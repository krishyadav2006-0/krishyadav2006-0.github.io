"""The two tools: short links, and a small search engine. Both keep their data in SQLite."""
import math
import re
import secrets
import sqlite3
import string
import unicodedata
from collections import Counter
from urllib.parse import urlsplit

ALPHABET = string.ascii_letters + string.digits
ALIAS = re.compile(r"[A-Za-z0-9_-]{3,30}")
TITLE_WEIGHT = 3  # a word in the title counts like three in the text


class Problem(ValueError):
    """Something the person can fix, with a message that says how."""


def clean_url(url: str) -> str:
    url = url.strip()
    if "://" not in url:
        url = "https://" + url
    try:
        parts = urlsplit(url)
        host = parts.hostname or ""
    except ValueError:
        host = ""
    if len(url) > 2000 or re.search(r"\s", url) or not host or parts.scheme not in ("http", "https") or not ("." in host or host == "localhost"):
        raise Problem("Give a web address, such as https://example.com/page")
    return url


def words(text: str) -> list[str]:
    """Lower-case words in any script. Marks count as letters, or Hindi words would break apart."""
    return "".join(c if unicodedata.category(c)[0] in "LNM" else " " for c in text.lower()).split()


def search(pages: list[dict], query: str) -> list[dict]:
    """Ranks pages with BM25: rare words count more, and long pages get no advantage."""
    counts = []
    for page in pages:
        count = Counter(words(page["text"]))
        for word in words(page["title"]):
            count[word] += TITLE_WEIGHT
        counts.append(count)
    if not pages:
        return []
    average = sum(c.total() for c in counts) / len(pages) or 1
    scores = [0.0] * len(pages)
    for word in dict.fromkeys(words(query)):
        found = sum(word in c for c in counts)
        rarity = math.log(1 + (len(pages) - found + 0.5) / (found + 0.5))
        for i, c in enumerate(counts):
            if c[word]:
                scores[i] += rarity * c[word] * 2.2 / (c[word] + 1.2 * (0.25 + 0.75 * c.total() / average))
    ranked = sorted((i for i in range(len(pages)) if scores[i] > 0), key=lambda i: (-scores[i], i))
    return [{**pages[i], "score": round(scores[i], 4)} for i in ranked]


class Store:
    def __init__(self, file: str = ":memory:"):
        self.db = sqlite3.connect(file)
        self.db.row_factory = sqlite3.Row
        self.db.executescript("""
            CREATE TABLE IF NOT EXISTS links (code TEXT PRIMARY KEY, url TEXT NOT NULL, visits INTEGER NOT NULL DEFAULT 0);
            CREATE TABLE IF NOT EXISTS pages (url TEXT PRIMARY KEY, title TEXT NOT NULL, text TEXT NOT NULL);
        """)

    def _all(self, sql: str) -> list[dict]:
        return [dict(row) for row in self.db.execute(sql)]

    def links(self) -> list[dict]:
        return self._all("SELECT * FROM links ORDER BY rowid DESC")

    def shorten(self, url: str, alias: str = "") -> str:
        url, alias = clean_url(url), alias.strip()
        if alias and not ALIAS.fullmatch(alias):
            raise Problem("A custom ending needs 3 to 30 letters, digits, - or _")
        while True:
            code = alias or "".join(secrets.choice(ALPHABET) for _ in range(6))
            try:
                with self.db:
                    self.db.execute("INSERT INTO links (code, url) VALUES (?, ?)", (code, url))
                return code
            except sqlite3.IntegrityError:
                if alias:
                    raise Problem("This ending is taken. Try another one") from None

    def visit(self, code: str) -> str | None:
        """The full address behind a code, counting the visit."""
        with self.db:
            row = self.db.execute("UPDATE links SET visits = visits + 1 WHERE code = ? RETURNING url", (code,)).fetchall()
        return row[0]["url"] if row else None

    def add_page(self, url: str, title: str, text: str) -> None:
        if not title.strip() or not text.strip():
            raise Problem("A page needs a title and some text")
        with self.db:
            self.db.execute("INSERT OR REPLACE INTO pages VALUES (?, ?, ?)", (clean_url(url), title.strip()[:200], text.strip()[:20000]))

    def find(self, query: str) -> list[dict]:
        return search(self._all("SELECT * FROM pages ORDER BY rowid"), query)
