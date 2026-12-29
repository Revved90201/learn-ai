#!/usr/bin/env python3
"""Collects AI headlines and checks whether the pages behind the lessons have changed.

Writes  app/data/news.json   headlines for the News tab
        app/data/stale.json  lessons whose source pages changed a lot since they were checked
Keeps   collector/baseline.json  a fingerprint of each source page, taken when the lesson was checked

Uses only what comes with Python. No AI, no keys, no accounts.
On a Mac:  SSL_CERT_FILE=/etc/ssl/cert.pem python3 collector/update.py
Options:   --lessons          check the lessons now, even if they were checked today
           --recheck hooks    lesson "hooks" was just checked by hand: clear its label and start again
No label doesn't prove a lesson is current. A small change on a long page can be missed.
"""
import hashlib, html, json, re, sys, time, urllib.error, urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import urljoin, urlparse

ROOT = Path(__file__).resolve().parent.parent
DATA, BASELINE = ROOT / "app" / "data", ROOT / "collector" / "baseline.json"
AGENT = "Mozilla/5.0 (compatible; headline-reader/1.0)"
MAX_DAYS, PER_SOURCE, MAX_BYTES, MAX_PREVIEW = 7, 4, 5_000_000, 400
MAX_FIELD = 20_000   # longer titles or previews are dropped: cleaning huge text is very slow
NOW = datetime.now(timezone.utc)

# name, feed, site its links must point to, text put before the headline
SOURCES = [
    ("Claude Code updates", "https://code.claude.com/docs/en/changelog/rss.xml", "claude.com", "Claude Code "),
    ("OpenAI", "https://openai.com/news/rss.xml", "openai.com", ""),
    ("Google AI", "https://blog.google/technology/ai/rss/", "blog.google", ""),
    ("Hugging Face", "https://huggingface.co/blog/feed.xml", "huggingface.co", ""),
    ("Simon Willison", "https://simonwillison.net/tags/ai.atom", "simonwillison.net", ""),
    ("TechCrunch", "https://techcrunch.com/category/artificial-intelligence/feed/", "techcrunch.com", ""),
]
# Left out on purpose (checked 2026-12-29):
#   MIT Technology Review: its terms limit copying and automated tools without written permission.
#   The Verge: its terms couldn't be read. Check them before adding it.


def get(url):
    if urlparse(url).scheme != "https":
        raise ValueError("not https")
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": AGENT}), timeout=25) as r:
        if urlparse(r.url).scheme != "https":
            raise ValueError("sent to a page that isn't https")
        body = r.read(MAX_BYTES + 1)
    if len(body) > MAX_BYTES:
        raise ValueError("too big")
    return body


def read_json(path, empty):
    try:
        value = json.loads(path.read_text("utf-8"))
    except (OSError, ValueError):
        return empty
    return value if isinstance(value, dict) else empty


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix(".tmp")   # so a half-written file is never served
    temp.write_text(json.dumps(value, ensure_ascii=False, indent=1) + "\n", "utf-8")
    temp.replace(path)


def words(text):
    """Plain words from a bit of web page."""
    text = re.sub(r"(?is)<(script|style|svg|nav|footer)\b.*?</\1>", " ", text)
    return " ".join(html.unescape(re.sub(r"<[^>]*>", " ", text)).split())


# ---------- news ----------
def field(text):
    return words(text) if len(text) <= MAX_FIELD else ""


def local(tag):
    return tag.rsplit("}", 1)[-1]


PLAIN = ("", "http://www.w3.org/2005/Atom", "http://purl.org/dc/elements/1.1/")   # skips picture captions


def child(item, *names):
    for name in names:
        for c in item:
            space = c.tag[1:].split("}")[0] if c.tag.startswith("{") else ""
            if local(c.tag) == name and space in PLAIN and (c.text or c.get("href")):
                return c
    return None


def when(text):
    try:
        d = parsedate_to_datetime(text)
    except (TypeError, ValueError):
        d = datetime.fromisoformat(text.strip().replace("Z", "+00:00"))
    return (d if d.tzinfo else d.replace(tzinfo=timezone.utc)).astimezone(timezone.utc)


def read_feed(name, feed, site, before):
    body = get(feed)
    if b"\0" in body:   # UTF-16 and the like would hide the declarations looked for below
        raise ValueError("unexpected text format in feed")
    if b"<!ENTITY" in body or b"<!DOCTYPE" in body:   # a known trick for overloading XML readers
        raise ValueError("unexpected declaration in feed")
    items = []
    for item in ET.fromstring(body).iter():
        if local(item.tag) not in ("item", "entry"):
            continue
        try:
            title = field(child(item, "title").text)
            links = [c for c in item if local(c.tag) == "link" and c.get("rel", "alternate") == "alternate"]
            url = urljoin(feed, (links[0].get("href") or links[0].text or "").strip())
            date = when(child(item, "published", "pubDate", "updated", "date").text)
            parts = urlparse(url)
            host = parts.hostname or ""
        except (AttributeError, IndexError, TypeError, ValueError):
            continue   # one odd item shouldn't lose the rest
        # Browsers read "\\" and "@" differently from Python, which can disguise where a link goes.
        if "\\" in url or "@" in parts.netloc:
            continue
        if not title or parts.scheme != "https" or not (host == site or host.endswith("." + site)):
            continue
        if not NOW - timedelta(days=MAX_DAYS) <= date <= NOW + timedelta(hours=14):
            continue
        # Previews are shown whole or not at all, so nobody's words are cut or changed.
        about = child(item, "description", "summary")
        about = field(about.text) if about is not None and about.text else ""
        items.append({"title": before + title, "url": url, "source": name, "date": date.isoformat(timespec="seconds"),
                      "preview": about if len(about) <= MAX_PREVIEW and about != title else ""})
    items.sort(key=lambda x: x["date"], reverse=True)
    return items[:PER_SOURCE]


def update_news():
    old = read_json(DATA / "news.json", {}).get("items")
    old = [x for x in old if isinstance(x, dict) and all(isinstance(x.get(k), str) for k in ("title", "url", "source", "date", "preview"))] if isinstance(old, list) else []
    items, failed = [], []
    with ThreadPoolExecutor(len(SOURCES)) as pool:
        feeds = [pool.submit(read_feed, *s) for s in SOURCES]
    for (name, *_), feed in zip(SOURCES, feeds):
        try:
            got = feed.result()
            print(f"{name}: {len(got)} headlines")
        except Exception as e:   # one broken source must not stop the others
            print(f"{name}: failed, keeping earlier headlines ({e})", file=sys.stderr)
            failed.append(name)
            oldest = (NOW - timedelta(days=MAX_DAYS)).isoformat()
            got = [x for x in old if x["source"] == name and x["date"] >= oldest]
        items += got
    if len(failed) == len(SOURCES):
        print("Every source failed. Leaving the old headlines and their date.", file=sys.stderr)
        return False
    unique = {x["url"]: x for x in items}
    write_json(DATA / "news.json", {"updated": NOW.isoformat(timespec="seconds"), "sources": [s[0] for s in SOURCES], "failed": failed,
                                    "items": sorted(unique.values(), key=lambda x: x["date"], reverse=True)})
    return True


# ---------- lessons ----------
def lesson_sources():
    """Every lesson's id, "Last checked" date and source addresses, read from the lesson files."""
    found = {}
    files = [ROOT / "app" / "content.js", *sorted((ROOT / "app" / "lessons").glob("*.js"))]
    text = {f: f.read_text("utf-8") for f in files}
    names = dict(re.findall(r'const (\w+) = "(https://[^"]+)";', "\n".join(text.values())))
    for f, t in text.items():
        for m in re.finditer(r'^\s*id: "([\w-]+)",.*?checked: "([^"]+)",\s*sources: \[(.*?)\n  \]', t, re.S | re.M):
            found[m[1]] = (m[2], re.findall(r'url: "(https://[^"]+)"', m[3]))
        for m in re.finditer(r'^lesson\("([\w-]+)",.*?"(\d+ \w+ \d{4})", \[\n(.*?)\n\], \[', t, re.S | re.M):
            urls = [names.get(a, "") + b for a, b in re.findall(r'", (?:(\w+) \+ )?"([^"]+)"\]', m[3])]
            found[m[1]] = (m[2], urls)
    return found


def fingerprint(url):
    """64 numbers that stay mostly the same when a page changes a little."""
    host = urlparse(url).hostname
    page = url + ".md" if host == "code.claude.com" or (host == "platform.claude.com" and "/docs/" in url) else url
    text = get(page).decode("utf-8", "replace")
    main = re.search(r"(?is)<main\b.*?</main>", text)
    w = words(main[0] if main else text).lower().split()
    if len(w) < 60:
        raise ValueError("page looks empty")
    groups = {" ".join(w[i:i + 4]) for i in range(len(w) - 3)}
    base = [int.from_bytes(hashlib.blake2b(g.encode(), digest_size=8).digest(), "big") for g in groups]
    mixers = [(int.from_bytes(hashlib.blake2b(f"a{i}".encode(), digest_size=8).digest(), "big") | 1, i * 0x9E3779B97F4A7C15) for i in range(64)]
    return [min((h * a + b) & 0xFFFFFFFFFFFFFFFF for h in base) >> 32 for a, b in mixers]


def fingerprint_all(urls):
    prints = {}
    for url in urls:
        try:
            prints[url] = fingerprint(url)
        except Exception as e:   # a page that doesn't answer is skipped, not called out of date
            print(f"couldn't check {url} ({e})", file=sys.stderr)
            prints[url] = "gone" if isinstance(e, urllib.error.HTTPError) and e.code in (404, 410) else None
        time.sleep(0.3)
    return prints


def update_lessons(force=False, recheck=()):
    try:
        recent = NOW - datetime.fromisoformat(read_json(DATA / "stale.json", {})["checked"]) < timedelta(hours=20)
    except (KeyError, TypeError, ValueError):
        recent = False
    if recent and not force:
        return   # once a day is plenty
    baseline, now_prints, stale = read_json(BASELINE, {}), {}, []
    lessons = lesson_sources()
    # Different websites are read at the same time, but each one gets a single, gentle visitor.
    by_site = {}
    for url in dict.fromkeys(u for _, urls in lessons.values() for u in urls):
        by_site.setdefault(urlparse(url).hostname, []).append(url)
    with ThreadPoolExecutor(8) as pool:
        for prints in pool.map(fingerprint_all, by_site.values()):
            now_prints.update(prints)
    for id_, (checked, urls) in lessons.items():
        saved = baseline.get(id_)
        ok = isinstance(saved, dict) and isinstance(saved.get("pages"), dict) and saved.get("checked") == checked
        if not ok or id_ in recheck:   # new, damaged or freshly checked lesson: start again
            saved = baseline[id_] = {"checked": checked, "pages": {}}
        gone = saved.setdefault("gone", {})   # days in a row each page was missing
        for url in urls:
            now = now_prints[url]
            if now is None:
                if url not in saved["pages"]:
                    print(f"{id_}: nothing to compare with yet for {url}", file=sys.stderr)
                continue
            if now == "gone":
                gone[url] = gone.get(url, 0) + 1
                if gone[url] >= 2:
                    saved["stale"] = f"{url} is gone"
                continue
            gone.pop(url, None)
            before = saved["pages"].setdefault(url, now)
            same = sum(a == b for a, b in zip(before, now)) / len(now)
            if same < 0.85:
                saved["stale"] = f"{url} changed ({same:.0%} the same)"
        if saved.get("stale"):   # stays until the lesson is checked again
            print(f"{id_}: {saved['stale']}")
            stale.append(id_)
    for gone in set(baseline) - set(lessons):
        del baseline[gone]
    write_json(BASELINE, baseline)
    write_json(DATA / "stale.json", {"checked": NOW.isoformat(timespec="seconds"), "stale": stale})
    print(f"{len(lessons)} lessons, {sum(isinstance(v, list) for v in now_prints.values())} of {len(now_prints)} pages checked, {len(stale)} may be out of date")


if __name__ == "__main__":
    recheck = sys.argv[sys.argv.index("--recheck") + 1:] if "--recheck" in sys.argv else []
    good = True
    for job in (update_news, lambda: update_lessons("--lessons" in sys.argv or bool(recheck), recheck)):
        try:
            good = job() is not False and good
        except Exception as e:   # one job failing must not stop the other
            print(f"failed: {e!r}", file=sys.stderr)
            good = False
    sys.exit(0 if good else 1)
