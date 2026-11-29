#!/usr/bin/env python3
"""ia_catalog.py — VibeTales "Cinema Classics" catalog builder.

Curated list of public-domain films -> Internet Archive lookup -> EVERY entry
is verified before it lands in the catalog:
  1. advancedsearch (collection:feature_films, mediatype:movies, unrestricted)
  2. metadata -> dark/flagged items skipped, best h.264 .mp4 derivative picked
  3. stream verified with a real 512-byte range request + MP4 ftyp magic bytes
  4. thumbnail verified (JPEG/PNG magic bytes)

Output: src/data/ia_movies.json (resume-safe: already-verified titles are kept,
re-runs only fill the gaps). Runs on GitHub Actions (direct network access);
local runs fall back to HTTP proxies.
"""
import json
import os
import re
import ssl
import time
import urllib.parse
import urllib.request

UA = {"User-Agent": "Mozilla/5.0 (compatible; VibeTalesCatalog/1.0)"}
CTX = ssl.create_default_context()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src", "data", "ia_movies.json")

PROXIES = [
    "https://api.allorigins.win/raw?url={u}",
    "https://api.codetabs.com/v1/proxy?quest={u}",
]

# (title, year, [genres]) — established US public-domain features
CANDIDATES = [
    ("Night of the Living Dead", 1968, ["Horror"]),
    ("Nosferatu", 1922, ["Horror"]),
    ("The Cabinet of Dr. Caligari", 1920, ["Horror"]),
    ("Metropolis", 1927, ["Sci-Fi"]),
    ("Carnival of Souls", 1962, ["Horror"]),
    ("The Last Man on Earth", 1964, ["Sci-Fi"]),
    ("The Little Shop of Horrors", 1960, ["Comedy"]),
    ("Dementia 13", 1963, ["Horror"]),
    ("The Terror", 1963, ["Horror"]),
    ("The Phantom of the Opera", 1925, ["Horror"]),
    ("Plan 9 from Outer Space", 1959, ["Sci-Fi"]),
    ("The Brain That Wouldn't Die", 1962, ["Sci-Fi"]),
    ("The Killer Shrews", 1959, ["Sci-Fi"]),
    ("Attack of the Giant Leeches", 1959, ["Sci-Fi"]),
    ("The Wasp Woman", 1959, ["Sci-Fi"]),
    ("A Bucket of Blood", 1959, ["Comedy"]),
    ("The Giant Gila Monster", 1959, ["Sci-Fi"]),
    ("Teenagers from Outer Space", 1959, ["Sci-Fi"]),
    ("The Bat", 1959, ["Mystery"]),
    ("House on Haunted Hill", 1959, ["Horror"]),
    ("Detour", 1945, ["Crime"]),
    ("D.O.A.", 1949, ["Crime"]),
    ("Scarlet Street", 1945, ["Crime"]),
    ("The Stranger", 1946, ["Crime"]),
    ("Suddenly", 1954, ["Crime"]),
    ("Kansas City Confidential", 1952, ["Crime"]),
    ("The Hitch-Hiker", 1953, ["Crime"]),
    ("Quicksand", 1950, ["Crime"]),
    ("He Walked by Night", 1948, ["Crime"]),
    ("The Red House", 1947, ["Crime"]),
    ("Trapped", 1949, ["Crime"]),
    ("The Amazing Mr. X", 1948, ["Mystery"]),
    ("Port of New York", 1949, ["Crime"]),
    ("Hollow Triumph", 1948, ["Crime"]),
    ("His Girl Friday", 1940, ["Comedy"]),
    ("Charade", 1963, ["Romance"]),
    ("Beat the Devil", 1953, ["Adventure"]),
    ("My Man Godfrey", 1936, ["Comedy"]),
    ("Nothing Sacred", 1937, ["Comedy"]),
    ("Meet John Doe", 1941, ["Drama"]),
    ("The Little Princess", 1939, ["Family"]),
    ("A Star Is Born", 1937, ["Drama"]),
    ("McLintock!", 1963, ["Western"]),
    ("Angel and the Badman", 1947, ["Western"]),
    ("Blue Steel", 1934, ["Western"]),
    ("Randy Rides Alone", 1934, ["Western"]),
    ("The Man from Utah", 1934, ["Western"]),
    ("Sagebrush Trail", 1933, ["Western"]),
    ("Riders of Destiny", 1933, ["Western"]),
    ("Santa Fe Trail", 1940, ["Western"]),
    ("The General", 1926, ["Comedy"]),
    ("Steamboat Bill, Jr.", 1928, ["Comedy"]),
    ("Sherlock Jr.", 1924, ["Comedy"]),
    ("Safety Last!", 1923, ["Comedy"]),
    ("Faust", 1926, ["Horror"]),
    ("The Mark of Zorro", 1920, ["Adventure"]),
    ("The Hunchback of Notre Dame", 1923, ["Drama"]),
    ("The Lost World", 1925, ["Adventure"]),
    ("The Ten Commandments", 1923, ["Drama"]),
    ("Wings", 1927, ["Action"]),
    ("Intolerance", 1916, ["Drama"]),
    ("Gulliver's Travels", 1939, ["Animation"]),
    ("Tarzan the Fearless", 1933, ["Adventure"]),
]


def raw(url, rng=None, timeout=30):
    headers = dict(UA)
    if rng:
        headers["Range"] = rng
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout, context=CTX) as r:
        return r.read()


def proxied(url, rng=None, tries=2):
    for purl in PROXIES:
        target = purl.format(u=urllib.parse.quote(url, safe=""))
        for attempt in range(tries):
            try:
                return raw(target, rng=rng, timeout=25)
            except Exception:
                time.sleep(1.0 + attempt)
    raise RuntimeError("all proxies failed")


def fetch(url, rng=None, tries=2):
    """Direct first (Actions runners reach archive.org fine), proxy fallback."""
    last = None
    for attempt in range(tries):
        try:
            return raw(url, rng=rng)
        except Exception as e:
            last = e
            time.sleep(0.8 + attempt)
    try:
        return proxied(url, rng=rng)
    except Exception:
        raise last


def json_fetch(url, tries=3):
    last = None
    for _ in range(tries):
        try:
            return json.loads(fetch(url))
        except Exception as e:
            last = e
            time.sleep(1.5)
    raise last


def norm(s):
    return re.sub(r"[^a-z0-9]", "", (s or "").lower())


def search_ids(title, year):
    base = ' AND mediatype:(movies) AND collection:(feature_films)'
    t = title.replace('"', "")
    # NOTE: access-restricted-item:false in the query zeroes out results —
    # restrictions are checked per-item instead (is_dark / flagged).
    queries = [
        'title:("' + t + '")' + base,
        'title:(' + t + ')' + base,
    ]
    for q in queries:
        params = urllib.parse.urlencode(
            {"q": q, "fl[]": ["identifier", "year", "downloads"],
             "rows": 8, "page": 1, "output": "json"},
            doseq=True,
        )
        try:
            docs = json_fetch("https://archive.org/advancedsearch.php?" + params)["response"]["docs"]
        except Exception as e:
            print(f"  search fail: {type(e).__name__} {str(e)[:60]}", flush=True)
            continue
        if docs:
            return rank_docs(docs, title, year)
    return []


def rank_docs(docs, title, year):
    t = norm(title)
    scored = []
    for d in docs:
        dy = abs((d.get("year") or 0) - year)
        idn = norm(d["identifier"])
        close = 0 if t and (t in idn or idn in t) else 2
        scored.append((dy + close, -d.get("downloads", 0), d["identifier"]))
    scored.sort()
    return [s[2] for s in scored[:4]]


FORMAT_ORDER = ["h.264 IA", "h.264", "MPEG4", "512Kb MPEG4", "QuickTime"]


def pick_stream(files):
    for rank, fmt in enumerate(FORMAT_ORDER):
        cands = [
            f for f in files
            if fmt.lower() in (f.get("format") or "").lower()
            and (f.get("name") or "").lower().endswith((".mp4", ".m4v"))
            and f.get("source") != "metadata"
        ]
        cands.sort(key=lambda f: float(f.get("size") or 0))
        for f in cands:
            sz = float(f.get("size") or 0)
            if sz > 20_000_000:
                return rank, f["name"], sz
    return None


def strip_html(s):
    if isinstance(s, list):
        s = " ".join(s)
    s = re.sub(r"<[^>]+>", " ", s or "")
    return re.sub(r"\s+", " ", s).strip()


def parse_runtime(meta):
    rt = meta.get("runtime") or ""
    if isinstance(rt, list):
        rt = rt[0]
    m = re.search(r"(\d+)\s*:\s*(\d+)\s*:\s*(\d+)", rt)
    if m:
        return int(m.group(1)) * 60 + int(m.group(2))
    m = re.search(r"(\d+)\s*min", rt, re.I)
    if m:
        return int(m.group(1))
    m = re.search(r"(\d+)\.(\d+)", rt)
    if m:
        return int(m.group(1))
    return None


def looks_video(b):
    return len(b) > 12 and b[4:8] == b"ftyp"


def looks_image(b):
    return (b[:3] == b"\xff\xd8\xff" or b[:4] == b"\x89PNG") and len(b) > 2000


def verify_stream(url):
    try:
        return looks_video(fetch(url, rng="bytes=0-511", tries=1)), None
    except Exception as e:
        return False, f"{type(e).__name__} {str(e)[:60]}"


def verify_thumb(ident):
    try:
        return looks_image(fetch(f"https://archive.org/services/img/{ident}", tries=1))
    except Exception:
        return False


def load_existing():
    if os.path.exists(OUT):
        try:
            with open(OUT, encoding="utf-8") as fh:
                return {norm(x["title"]): x for x in json.load(fh)}
        except Exception:
            pass
    return {}


def build():
    catalog = load_existing()
    failed = []
    for title, year, genres in CANDIDATES:
        if norm(title) in catalog:
            print(f"KEEP {title} (already verified)", flush=True)
            continue
        try:
            ids = search_ids(title, year)
            if not ids:
                failed.append((title, "no search hit"))
                print(f"MISS {title}: no search hit", flush=True)
                continue
            done = False
            for ident in ids:
                try:
                    md = json_fetch(f"https://archive.org/metadata/{ident}", tries=2)
                except Exception:
                    continue
                if not md or md.get("is_dark"):
                    continue
                files = md.get("files") or []
                if any((f.get("flagged") or "").lower() == "true" for f in files):
                    continue
                pick = pick_stream(files)
                if not pick:
                    continue
                _, fname, size = pick
                url = "https://archive.org/download/" + ident + "/" + urllib.parse.quote(fname)
                ok, err = verify_stream(url)
                if not ok:
                    print(f"  .. {ident}: stream fail {err}", flush=True)
                    continue
                if not verify_thumb(ident):
                    continue
                meta = md.get("metadata") or {}
                desc = strip_html(meta.get("description") or "")
                catalog[norm(title)] = {
                    "identifier": ident,
                    # curated canonical title (archive titles are messy:
                    # release-year prefixes, "iPod version", codec soup…)
                    "title": title,
                    "year": int(meta.get("year") or year),
                    "genres": genres,
                    "runtime_min": parse_runtime(meta),
                    "size_mb": round(size / 1e6, 1),
                    "stream": url,
                    "thumb": f"https://archive.org/services/img/{ident}",
                    "desc": desc[:260],
                }
                print(f"OK   {title} ({year}) -> {ident}  {size/1e6:.0f}MB", flush=True)
                done = True
                break
            if not done:
                failed.append((title, "no verified mirror"))
                print(f"MISS {title}: no verified mirror", flush=True)
        except Exception as e:
            failed.append((title, f"{type(e).__name__}: {e}"))
            print(f"MISS {title}: {e}", flush=True)
        time.sleep(0.4)
    items = sorted(catalog.values(), key=lambda x: x["title"])
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(items, fh, indent=1, ensure_ascii=False)
    print(f"\n== catalog: {len(items)} verified / {len(CANDIDATES)} curated ==", flush=True)
    if failed:
        print("gaps this run:", flush=True)
        for t, why in failed:
            print(f"  {t}: {why}", flush=True)


if __name__ == "__main__":
    build()
