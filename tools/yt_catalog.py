#!/usr/bin/env python3
"""
VibeTales YouTube catalog builder — the LEGAL content engine.

Harvests full-length uploads from whitelisted OFFICIAL channels only,
and verifies every single video through YouTube's oEmbed API so the
catalog can only ever contain videos that genuinely belong to that
channel (studio releases / producer uploads / AI producers — all of
whom put these videos up themselves, free, on their own channels).

Catalogs:
  src/data/nollywood.json — full Nollywood movies (40min+) from the
     industry's own release channels (IBAKATV, APATATV+, Yorubaplus,
     Uche Nancy TV, Nolly Express TV, Glamour Nolly TV)
  src/data/ai_dramas.json — AI-generated mini-dramas from the AI
     producers' own channels (Flash Drama, AI Drama Short)

Self-healing by design (the weekly GitHub Action re-runs this):
  · videos that went private/deleted vanish from the fresh harvest
  · newly uploaded videos flow in
  · SAFETY: if a harvest comes back suspiciously small (YouTube bot
    wall / runner trouble), the old catalog is kept untouched.

Output written straight into src/data/ so a changed catalog is a
normal git commit.
"""
import json
import os
import re
import subprocess
import sys
import time

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36")

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# (label, channel /videos URL, oEmbed author must contain, max keep)
NOLLYWOOD_CHANNELS = [
    ("IBAKATV",         "https://www.youtube.com/channel/UCm6NRZvIcYwpj79CIa1Lj9g/videos",      "ibakatv",        18),
    ("APATATV+",        "https://www.youtube.com/channel/UC83tx3zGcvQ_rXzsZigTnEA/videos",      "apatatv",        18),
    ("Yorubaplus",      "https://www.youtube.com/channel/UCeAH89bVuCLxp7MPOBZFZNQ/videos",      "yorubaplus",     18),
    ("Uche Nancy TV",   "https://www.youtube.com/channel/UCzKrLr1ZD1uds-7c7vaSjVA/videos",      "uche nancy",     18),
    ("Nolly Express TV","https://www.youtube.com/channel/UC_Fq0NXyFmi-MHctMDkYUjg/videos",      "nolly express",  18),
    ("Glamour Nolly TV","https://www.youtube.com/channel/UCjIwXiIHtYLV0W4_ALXuWig/videos",      "glamour nolly",  18),
]

AI_CHANNELS = [
    ("Flash Drama",    "https://www.youtube.com/channel/UClEMwEOUEjDnU0xgPaDTaLw/videos", "flash drama",     18),
    ("AI Drama Short", "https://www.youtube.com/channel/UCZcGNq-25yMNey10qXgNpoQ/videos", "ai drama short",  18),
]

CATALOGS = [
    # out path, channels, min seconds, safety floor (keep old file below this)
    ("nollywood.json", NOLLYWOOD_CHANNELS, 40 * 60, 30),
    ("ai_dramas.json", AI_CHANNELS,        8 * 60,  8),
]


def fetch(url: str) -> str:
    r = subprocess.run(
        ["curl", "-sL", "--max-time", "45", "-A", UA, url],
        capture_output=True, text=True, errors="replace",
    )
    return r.stdout


def parse_ytinitial(html: str):
    m = re.search(r"var ytInitialData\s*=\s*(\{.*?\});</script>", html, re.S)
    if not m:
        m = re.search(r'ytInitialData"\]?\s*[:=]\s*(\{.*?\});', html, re.S)
    if not m:
        return None
    try:
        return json.loads(m.group(1))
    except json.JSONDecodeError:
        return None


def walk(node, out):
    if isinstance(node, dict):
        vr = node.get("videoRenderer") or node.get("gridVideoRenderer")
        if isinstance(vr, dict):
            vid = vr.get("videoId")
            title = "".join(t.get("text", "") for t in vr.get("title", {}).get("runs", []))
            length = vr.get("lengthText", {}).get("simpleText", "")
            if vid and title:
                out.append({"id": vid, "title": title.strip(), "len": length})
        lv = node.get("lockupViewModel")
        if isinstance(lv, dict):
            vid = lv.get("contentId")
            meta = lv.get("metadata", {}).get("lockupMetadataViewModel", {})
            title = meta.get("title", {}).get("content", "")
            length = ""
            ci = lv.get("contentImage", {}).get("thumbnailViewModel", {})
            for ov in ci.get("overlays", []):
                bot = ov.get("thumbnailBottomOverlayViewModel", {})
                for b in bot.get("badges", []):
                    t = b.get("thumbnailBadgeViewModel", {}).get("text", "")
                    if t.count(":") >= 1 and t.replace(":", "").isdigit():
                        length = t
            if vid and title:
                out.append({"id": vid, "title": title.strip(), "len": length})
        for v in node.values():
            walk(v, out)
    elif isinstance(node, list):
        for v in node:
            walk(v, out)


def dur_seconds(s: str) -> int:
    parts = s.strip().split(":")
    try:
        nums = [int(p) for p in parts if p.strip().isdigit()]
    except ValueError:
        return 0
    if not nums:
        return 0
    sec = 0
    for n in nums:
        sec = sec * 60 + n
    return sec


def oembed(vid: str):
    # 3 attempts — the early ones often eat YouTube rate-limit 429s
    for attempt in range(3):
        url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={vid}&format=json"
        r = subprocess.run(["curl", "-sL", "--max-time", "20", "-A", UA, url],
                           capture_output=True, text=True, errors="replace")
        if r.stdout.strip():
            try:
                return json.loads(r.stdout)
            except json.JSONDecodeError:
                pass
        time.sleep(1.5 * (attempt + 1))
    return None


def build_catalog(channels, min_seconds, max_per_channel):
    items, seen = [], set()
    for label, url, author_kw, keep in channels:
        html = fetch(url)
        data = parse_ytinitial(html)
        if not data:
            print(f"  [{label}] FAILED ytInitialData parse (bytes={len(html)})",
                  file=sys.stderr)
            continue
        raw = []
        walk(data, raw)
        cands, ids = [], set()
        for it in raw:
            if it["id"] in ids:
                continue
            ids.add(it["id"])
            if dur_seconds(it["len"]) < min_seconds:
                continue
            cands.append(it)
        kept = 0
        for it in cands:
            if kept >= keep or kept >= max_per_channel:
                break
            oe = oembed(it["id"])
            time.sleep(0.3)
            if not oe:
                continue
            author = oe.get("author_name", "")
            if author_kw.lower() not in author.lower():
                print(f"    skip (author '{author}'): {it['id']} {it['title'][:50]}")
                continue
            items.append({
                "videoId": it["id"],
                "title": it["title"],
                "studio": label,
                "author": author,
                "thumb": f"https://i.ytimg.com/vi/{it['id']}/hqdefault.jpg",
            })
            kept += 1
        print(f"  [{label}] candidates={len(cands)} kept={kept}")
    return items


def main():
    ok = True
    for out_name, channels, min_seconds, floor in CATALOGS:
        out_path = os.path.join(REPO, "src", "data", out_name)
        old_n = 0
        if os.path.exists(out_path):
            try:
                old_n = len(json.load(open(out_path, encoding="utf-8")))
            except Exception:
                old_n = 0
        print(f"== {out_name} (old catalog: {old_n})")
        items = build_catalog(channels, min_seconds, 18)
        if len(items) < floor:
            print(f"  !! harvest too small ({len(items)} < floor {floor}) — "
                  f"KEEPING old catalog untouched", file=sys.stderr)
            ok = False
            continue
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(items, f, indent=1, ensure_ascii=False)
        print(f"  wrote {len(items)} -> {out_path}")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
