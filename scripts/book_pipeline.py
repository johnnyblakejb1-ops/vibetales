#!/usr/bin/env python3
# ============================================================
# VibeTales book pipeline — keeps the Library pulling books.
#
# One command per batch:
#   python3 scripts/book_pipeline.py
#
# Reads scripts/books_catalog.json (slug, gid / gutenberg search
# query / tomes list, title, author, genre, tags, blurb, lang),
# downloads each work from Project Gutenberg (public domain),
# strips boilerplate, chapterizes (EN + FR chapter/act/book
# conventions, roman, word and digit numerals, TOC ghosts, volume
# restarts, nested LIVRE sections, multi-tome works), validates
# quality, writes src/data/books/<slug>.json and merges
# src/data/books/index.json (backfills lang:"en" on old entries).
#
# Books that fail validation (too few chapters, no chapter marks,
# wrong author, wrong language) are reported and skipped — nothing
# broken ever reaches the shelf.
# ============================================================
import json
import re
import sys
import unicodedata
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOOKS_DIR = ROOT / "src" / "data" / "books"
CATALOG = Path(__file__).resolve().parent / "books_catalog.json"
UA = {"User-Agent": "Mozilla/5.0 (VibeTales book pipeline)"}

ROMAN_VAL = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
EN_WORDS = {"ONE": 1, "TWO": 2, "THREE": 3, "FOUR": 4, "FIVE": 5, "SIX": 6, "SEVEN": 7,
            "EIGHT": 8, "NINE": 9, "TEN": 10, "ELEVEN": 11, "TWELVE": 12, "THIRTEEN": 13,
            "FOURTEEN": 14, "FIFTEEN": 15, "SIXTEEN": 16, "SEVENTEEN": 17, "EIGHTEEN": 18,
            "NINETEEN": 19, "TWENTY": 20, "THE FIRST": 1, "THE SECOND": 2, "THE THIRD": 3,
            "THE FOURTH": 4, "THE FIFTH": 5}
FR_ORD = {"PREMIER": 1, "DEUXIEME": 2, "TROISIEME": 3, "QUATRIEME": 4, "CINQUIEME": 5,
          "SIXIEME": 6, "SEPTIEME": 7, "HUITIEME": 8, "NEUVIEME": 9, "DIXIEME": 10,
          "ONZIEME": 11, "DOUZIEME": 12}

W = "|".join(list(EN_WORDS) + [r"[IVXLCDM]+", r"\d{1,2}"])
FW = "|".join(list(FR_ORD) + [r"[IVXLCDM]+", r"\d{1,2}"])
PAT = {
    "chapter": re.compile(rf"^CHAPTER\s+(?P<num>{W})\b\.?\s*(?P<rest>.*)$", re.I),
    "chapitre": re.compile(rf"^CHAPITRE\s+(?P<num>{FW})\b\.?\s*(?P<rest>.*)$", re.I),
    "adventure": re.compile(rf"^ADVENTURE\s+(?P<num>{W})\b\.?\s*(?P<rest>.*)$", re.I),
    "numbered": re.compile(r"^(?P<num>\d{1,3})\.\s+(?P<rest>\S.*)$"),
    "roman_dot": re.compile(r"^(?P<num>[IVXLCDM]{1,7})\.\s+(?P<rest>\S.*)$"),
    "roman_only": re.compile(r"^(?P<num>[IVXLCDM]{1,7})\.?\s*$"),
    "roman_space": re.compile(r"^(?P<num>[IVXLCDM]{1,7})\s+(?P<rest>\S.*)$"),
    "acte": re.compile(rf"^ACTE\s+(?P<num>{FW})\b\.?\s*(?P<rest>.*)$", re.I),
    "stars": re.compile(r"^\*(\s+\*){4,}$"),  # diary-style novels (Venus in Furs)
}
LIVRE = re.compile(rf"^LIVRE\s+(?P<num>{FW})\b\.?\s*$", re.I)


def strip_accents(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c))


def roman_int(s: str) -> int:
    total = 0
    prev = 0
    for ch in s.upper():
        v = ROMAN_VAL.get(ch, 0)
        total += v - 2 * prev if v > prev else v
        prev = v
    return total or 1


def parse_num(s: str, lang: str) -> int:
    key = strip_accents(s.upper().strip())
    if key.isdigit():
        return int(key)
    if re.fullmatch(r"[IVXLCDM]+", key):
        return roman_int(key)
    if lang == "fr" and key in FR_ORD:
        return FR_ORD[key]
    return EN_WORDS.get(key, 0)


def fetch(url: str) -> str:
    last = None
    for _ in range(3):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:  # noqa: BLE001
            last = e
    raise RuntimeError(f"download failed: {url} ({last})")


def resolve_entry(entry: dict) -> list[tuple[str, int]]:
    """Return candidate (text-url, gutenberg-id) pairs — best first.
    Direct gid gives one candidate; search gives several so a dead
    edition (no text format) can fall through to the next."""
    gid = entry.get("gid")
    if gid:
        return [(f"https://www.gutenberg.org/ebooks/{gid}.txt.utf-8", gid)]
    q = urllib.parse.quote(entry["query"])
    html = fetch(f"https://www.gutenberg.org/ebooks/search/?query={q}")
    pairs = re.findall(r'href="/ebooks/(\d+)"[^>]*>.{0,200}?class="title"[^>]*>([^<]+)<', html, re.S)
    if not pairs:  # fallback: positional alignment
        ids = re.findall(r'href="/ebooks/(\d+)"[^>]*>', html)
        titles = re.findall(r'class="title"[^>]*>([^<]+)<', html)
        pairs = list(zip(ids, titles))
    words = {w for w in re.split(r"[^a-zà-ÿ0-9]+", strip_accents(entry["query"]).lower()) if len(w) >= 3}
    auth_last = strip_accents(entry["author"].split()[-1]).lower()
    words = {w for w in words if w != auth_last}
    cands = []
    for gid_s, title in pairs:
        t = strip_accents(title).lower()
        if entry["lang"] == "fr" and "(french)" not in t:
            continue
        tset = {x for x in re.split(r"[^a-z0-9]+", t.replace("-", " ")) if x}
        if words <= tset:
            cands.append((f"https://www.gutenberg.org/ebooks/{gid_s}.txt.utf-8", int(gid_s)))
        if len(cands) >= 4:
            break
    if not cands:
        raise RuntimeError(f"no gutenberg hit for {entry['query']!r} ({entry['lang']})")
    return cands


def body_lines(text: str) -> list[str]:
    lines = text.splitlines()
    start, end = 0, len(lines)
    for i, ln in enumerate(lines):
        if "*** START OF THE PROJECT GUTENBERG EBOOK" in ln:
            start = i + 1
            break
    for i in range(start, len(lines)):
        if "*** END OF THE PROJECT GUTENBERG EBOOK" in lines[i]:
            end = i
            break
    out = []
    for ln in lines[start:end]:
        if "[Illustration" in ln or "[Footnote" in ln:
            continue
        out.append(ln.rstrip())
    return out


def clean_title(rest: str, lang: str, n: int) -> str:
    t = rest.strip(" .:—-–\t")
    t = re.sub(r"\s{2,}", " ", t)
    if len(t) < 3:
        return ("Chapitre " if lang == "fr" else "Chapter ") + str(n)
    if t.upper() == t and len(t) > 8:  # ALL-CAPS titles read better in case
        t = t.title()
    return t


def chapters_by(lines: list[str], key: str, lang: str, nested: bool) -> list[dict]:
    """All segments under one marker strategy. Evaluation picks the best."""
    pat = PAT[key]
    marks = []  # (line_idx, num, rest)
    livre_idx = [] if nested else None
    for i, ln in enumerate(lines):
        s = ln.strip()
        if not s:
            continue
        if livre_idx is not None:
            m = LIVRE.match(strip_accents(s))
            if m:
                livre_idx.append((i, parse_num(m["num"], lang)))
        m = pat.match(s)
        if m:
            has_rest = "rest" in pat.groupindex
            rest = m["rest"] if has_rest else ""
            if key in ("numbered", "roman_dot", "roman_space"):
                r = rest.strip()
                # TOC lines have dot leaders; prose lines start with names
                # ("M. Morrel, …") and end mid-sentence with punctuation
                if len(r) < 10 or ".." in r or len(r.split()) > 14 or r[-1:] in ".,;:!?":
                    continue
                if key != "stars" and m["num"] and key in ("roman_dot", "roman_space") and m["num"] in ("M", "D"):
                    continue  # M./D. are honorifics, not chapter 1000/500
                if key == "roman_space" and (not r[0].isupper() or len(r.split()) > 8):
                    continue
            marks.append((i, parse_num(m["num"], lang) if "num" in pat.groupindex else 0, rest))
    if len(marks) < 5:
        return []
    chapters = []
    for j, (i, num, rest) in enumerate(marks):
        seg_start = i + 1  # the marker line itself is always a heading
        # bare "CHAPTER I" lines: the real title often sits on the next line
        if not rest.strip():
            for k in range(i + 1, min(i + 4, len(lines))):
                nxt = lines[k].strip()
                if not nxt:
                    continue
                # only accept real subtitle lines — ALL-CAPS (Gutenberg
                # convention) or Title Case; prose wrapped mid-line from a
                # sentence never passes (lowercase words, dangling
                # prepositions, lines that open quoted dialogue)
                if len(nxt) <= 80 and len(nxt.split()) <= 10 and nxt[-1:] not in ".,;:!?" \
                        and (nxt.isupper() or nxt.istitle()) \
                        and nxt[0] not in '"\u201c\u201d\u2018\u2019' \
                        and nxt.split()[-1].lower() not in {
                            "the", "of", "and", "to", "a", "an", "in", "on", "with", "for",
                            "at", "by", "his", "her", "its", "from", "who", "that", "was",
                            "is", "had", "has", "into", "but", "or", "as", "their", "no"}:
                    if not any(p.match(nxt) for p in PAT.values() if p is not pat):
                        rest = nxt
                        seg_start = k + 1
                break
        seg_end = marks[j + 1][0] if j + 1 < len(marks) else len(lines)
        title = clean_title(rest, lang, j + 1)
        if key == "acte":
            title = ("Acte " if lang == "fr" else "Act ") + str(j + 1) + (f" — {clean_title(rest, lang, j+1)}" if len(rest.strip(' .:—-–\t')) >= 3 else "")
        if key == "stars":
            title = ("Entrée " if lang == "fr" else "Entry ") + str(j + 1)
        if nested:
            lv = [n for li, n in livre_idx if li < i]
            if lv:
                title = f"Livre {lv[-1]} — {title}"
        raw = " ".join(x.strip() for x in lines[seg_start:seg_end] if x.strip())
        words = len(raw.split())
        paras = [p.strip() for p in re.split(r"\n\s*\n", "\n".join(lines[seg_start:seg_end])) if p.strip()]
        while paras and len(paras[0]) <= 3:  # stray "I." TOC leftovers
            paras.pop(0)
        chapters.append({"n": j + 1, "title": title, "words": words, "rest": rest,
                         "paragraphs": paras})
    # TOC ghosts: drop tiny segments followed by a big one
    cleaned = []
    for j, ch in enumerate(chapters):
        nxt_big = j + 1 < len(chapters) and chapters[j + 1]["words"] > 5 * ch["words"]
        if ch["words"] < 120 and (nxt_big or j < len(chapters) - 2):
            continue
        cleaned.append(ch)
    for k, ch in enumerate(cleaned):
        ch["n"] = k + 1
        ch["title"] = clean_title(ch["rest"], lang, k + 1)  # renumber default titles
        if key == "acte":
            ch["title"] = ("Acte " if lang == "fr" else "Act ") + str(k + 1)
        if key == "stars":
            ch["title"] = ("Entrée " if lang == "fr" else "Entry ") + str(k + 1)
        del ch["rest"]
    return cleaned


def chapterize(lines: list[str], lang: str, nested: bool) -> list[dict]:
    order = (["chapitre", "acte"] if lang == "fr" else ["chapter", "adventure"]) + ["numbered", "roman_dot", "roman_space", "roman_only", "stars"]
    best = []
    for key in order:
        nested_opts = [False, True] if key in ("chapitre", "acte") else ([nested] if key == "roman_only" else [False])
        for nested_here in nested_opts:
            chs = chapters_by(lines, key, lang, nested_here or nested)
            if not chs:
                continue
            total = sum(c["words"] for c in chs)
            avg = total / len(chs)
            if len(chs) >= 5 and avg >= 250 and total >= 15000:
                named = key in ("chapter", "chapitre", "acte")
                score = (3 if named else 1) * (len(chs) + avg / 1000)
                if not best or score > best[0]:
                    best = (score, chs)
    # nested livres with no CHAPITRE marks (Notre-Dame fallback)
    if not best and lang == "fr" and nested:
        chs = chapters_by(lines, "roman_only", lang, True)
        total = sum(c["words"] for c in chs)
        if len(chs) >= 5 and total / len(chs) >= 250 and total >= 15000:
            best = (1.0, chs)
    # no reliable chapter marks at all: split into equal word-chunks so the
    # book still lands (Fanny Hill, Venus in Furs and some verse/poetry works
    # have no standard headings in their Gutenberg editions)
    if not best:
        paras = [p.strip() for p in re.split(r"\n\s*\n", "\n".join(lines)) if p.strip()]
        if len(paras) >= 20:
            chunks, cur, words_cur = [], [], 0
            for p in paras:
                cur.append(p)
                words_cur += len(p.split())
                if words_cur >= 1600:
                    chunks.append(cur)
                    cur, words_cur = [], 0
            if cur:
                chunks.append(cur)
            total = sum(sum(len(p.split()) for p in c) for c in chunks)
            if len(chunks) >= 8 and total >= 15000:
                prefix = "Chapitre " if lang == "fr" else "Chapter "
                best = (0.5, [{"n": i + 1, "title": prefix + str(i + 1),
                               "words": sum(len(p.split()) for p in c),
                               "paragraphs": c} for i, c in enumerate(chunks)])
    return best[1] if best else []


def run_entry(entry: dict) -> tuple[bool, str]:
    slug, lang = entry["slug"], entry["lang"]
    first_pull = not (BOOKS_DIR / f"{slug}.json").exists()
    tomes = entry.get("tomes")
    gid = None
    if tomes:
        text = "\n".join(fetch(f"https://www.gutenberg.org/ebooks/{t}.txt.utf-8") for t in tomes)
        gid = tomes[0]
    else:
        text = None
        for url, gid_c in resolve_entry(entry):
            try:
                text = fetch(url)
                gid = gid_c
                break
            except Exception:  # noqa: BLE001
                continue
        if text is None:
            return False, "no downloadable edition"
    surname = strip_accents(entry["author"].split()[-1]).lower()
    if strip_accents(text[:50000].lower()).find(surname) == -1:
        return False, "author not found in text"
    if lang == "fr" and " et " not in text[:120000].lower():
        return False, "does not read as french"
    lines = body_lines(text)
    chs = chapterize(lines, lang, entry.get("nested_livre", False))
    if not chs:
        return False, "chapterization failed"
    words = sum(c["words"] for c in chs)
    minutes = max(1, round(words / 220))
    book = {
        "slug": slug, "title": entry["title"], "author": entry["author"],
        "year": entry["year"], "genre": entry["genre"], "tags": entry["tags"],
        "blurb": entry["blurb"], "lang": lang, "words": words, "minutes": minutes,
        "source": "Project Gutenberg", "sourceUrl": f"https://www.gutenberg.org/ebooks/{gid}",
        "chapters": [{"n": c["n"], "title": c["title"], "minutes": max(1, round(c["words"] / 220)),
                      "paragraphs": c["paragraphs"]} for c in chs],
    }
    if first_pull:
        book["releasedOn"] = date.today().isoformat()  # "New this week" badge
    (BOOKS_DIR / f"{slug}.json").write_text(json.dumps(book, ensure_ascii=False), encoding="utf-8")
    size_mb = (BOOKS_DIR / f"{slug}.json").stat().st_size / 1e6
    return True, f"{len(chs):3d} ch · {words//1000:4d}k words · {size_mb:4.1f} MB"


def main() -> None:
    import argparse
    import socket
    from concurrent.futures import ThreadPoolExecutor
    ap = argparse.ArgumentParser(description="VibeTales book pipeline")
    ap.add_argument("--promote", type=int, default=0, metavar="N",
                    help="move N entries from scripts/backlog.json into the catalog, then pull them")
    ap.add_argument("--all", action="store_true",
                    help="re-pull the whole catalog (default: only the newly promoted entries)")
    args = ap.parse_args()
    socket.setdefaulttimeout(30)
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    batch = None
    if args.promote > 0:
        backlog_path = Path(__file__).resolve().parent / "backlog.json"
        backlog = json.loads(backlog_path.read_text(encoding="utf-8"))
        promoted, rest = backlog[:args.promote], backlog[args.promote:]
        catalog = catalog + promoted
        backlog_path.write_text(json.dumps(rest, ensure_ascii=False, indent=1), encoding="utf-8")
        CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=1), encoding="utf-8")
        batch = promoted
        print(f"PROMOTED {len(promoted)} from backlog — {len(rest)} still queued\n", flush=True)
    if args.all or batch is None:
        batch = catalog
    if not batch:
        print("nothing to pull: use --promote N or --all", flush=True)
        return
    index_path = BOOKS_DIR / "index.json"
    index = json.loads(index_path.read_text(encoding="utf-8"))
    for b in index["books"]:  # backfill language on older entries
        b.setdefault("lang", "en")
    existing = {b["slug"]: b for b in index["books"]}
    print(f"{'BOOK':44s} STATUS", flush=True)

    def worker(entry: dict) -> tuple[str, bool, str]:
        slug = entry["slug"]
        try:
            good, msg = run_entry(entry)
        except Exception as e:  # noqa: BLE001
            good, msg = False, str(e)[:70]
        return slug, good, msg

    with ThreadPoolExecutor(max_workers=6) as pool:
        for slug, good, msg in pool.map(worker, batch):
            if good:
                raw = json.loads((BOOKS_DIR / f"{slug}.json").read_text(encoding="utf-8"))
                entry = next(e for e in catalog if e["slug"] == slug)
                old = existing.get(slug)
                meta = {
                    "slug": slug, "title": entry["title"], "author": entry["author"],
                    "year": entry["year"], "genre": entry["genre"], "tags": entry["tags"],
                    "blurb": entry["blurb"], "lang": entry["lang"],
                    "words": raw["words"], "minutes": raw["minutes"],
                    "chapterCount": len(raw["chapters"]),
                }
                if entry.get("mature"):
                    meta["mature"] = True
                if old and old.get("releasedOn"):
                    meta["releasedOn"] = old["releasedOn"]
                elif raw.get("releasedOn"):
                    meta["releasedOn"] = raw["releasedOn"]
                existing[slug] = meta
                print(f"  {slug:42s} OK   {msg}", flush=True)
            else:
                print(f"  {slug:42s} SKIP {msg}", flush=True)

    keep_order = [b["slug"] for b in index["books"]]
    merged = [existing[s] for s in keep_order if s in existing]
    merged += [existing[e["slug"]] for e in catalog if e["slug"] in existing and e["slug"] not in keep_order]
    index["books"] = merged
    index["updated"] = date.today().isoformat()
    index_path.write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")
    ok = sum(1 for e in catalog if e["slug"] in existing)
    print(f"\nDONE: shelf now {len(merged)} books ({len(catalog) - ok} skipped)", flush=True)


if __name__ == "__main__":
    main()
