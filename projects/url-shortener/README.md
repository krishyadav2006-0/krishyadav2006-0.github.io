# URL Shortener and Mini Search

Two small tools in Python: one redirects short links to the full address and counts the visits, the other finds pages by what they say.

**[Try it in the browser](https://krishyadav2006-0.github.io/projects/url-shortener/)**. There, everything stays in your own browser, so a short link works only for you.

## Run the full version

Needs Python 3.11 or newer and no packages.

```
python app.py      # then open http://localhost:8000
```

Links and pages are kept in `data.db` (SQLite). The server listens only to your own computer. It has no login, so add one before you open it to a network.

## How it works

- **Short links:** six random letters and digits, or your own ending. Only `http` and `https` addresses are accepted. It answers with a 302, because browsers remember a 301 and would skip the visit count.
- **Search:** text is split into words in any script, Hindi included, and pages are ranked with BM25. Rare words count more, titles count three times, and long pages get no head start. It matches whole words, so "filter" does not find "filters".

`tools.py` has the two tools and `app.py` the server. `tools.js` repeats the rules for the browser version, and both are tested against `cases.json`:

```
python -m unittest
node --test
```
