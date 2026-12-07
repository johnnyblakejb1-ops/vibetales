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
    ("Maurice Sam TV",  "https://www.youtube.com/channel/UCThviXLHvH8VwqxQEa4vZaw/videos",      "maurice sam",    18),
    ("NOSAREXFAMTV",    "https://www.youtube.com/channel/UCgvYAzU9Xp5N2jEITv0ZRPQ/videos",      "nosarex",       18),
    # 2026-12 expansion — the producer channels the audience actually
    # watches (Sarian Martin's MY THERAPIST with Nosa Rex, Nosa Rex's own
    # BabarexTV, Ruth Kadiri's I MET A GIRL with Maurice Sam…) plus the
    # big established release channels. Every one probe-verified before
    # whitelisting: /videos parses AND oEmbed author matches the keyword.
    ("Sarian Martin Tv","https://www.youtube.com/channel/UCpho61bUzmt4gFFb--Kggkw/videos",      "sarian martin", 18),
    ("BabarexTV",       "https://www.youtube.com/@babarextv/videos",                            "babarex",       18),
    ("RuthKadiri247",   "https://www.youtube.com/channel/UCjcFNZE51DmSrGYBqixs0Ug/videos",      "ruthkadiri",    18),
    ("HAUSA WAVE",      "https://www.youtube.com/@newmoviestv22/videos",                        "hausa wave",     18),
    ("Chikas World TV", "https://www.youtube.com/channel/UCH1e5B8ESQia0SGOp8P5Ldg/videos",      "chikas",        18),
    ("Sonia Uche TV",   "https://www.youtube.com/channel/UCHY9J0IWIWht6GqIBiLidBA/videos",      "sonia uche",    18),
    ("Frederick Leonard TV", "https://www.youtube.com/channel/UCzeFm4h5hkGm4y6SV9zvGjA/videos", "frederick leonard", 18),
    ("Uchenna Mbunabo Classics", "https://www.youtube.com/@uchennambunaboclassics/videos",     "uchenna mbunabo", 18),
]

AI_CHANNELS = [
    ("Flash Drama",    "https://www.youtube.com/channel/UClEMwEOUEjDnU0xgPaDTaLw/videos", "flash drama",     18),
    ("AI Drama Short", "https://www.youtube.com/channel/UCZcGNq-25yMNey10qXgNpoQ/videos", "ai drama short",  18),
]

# Hollywood-style ACTION & genre movies — full-length uploads from
# licensed AVOD distributors (the same services that run free-movie
# apps on Smart TVs): Popcornflix, FilmRise, Maverick Movies, Umbrella,
# BayView, Movie Central, AsianCrush, Midnight Pulp, RetroCrush, The
# Film Detective, Shout! Studios, Vision Films (+ Wu Tang Collection
# via search). They upload complete films themselves, free, ad-supported.
# Every channel identity was probe-verified (channelId + oEmbed author),
# and every single videoId is re-verified through oEmbed at harvest time.
# label, /videos URL, oEmbed author keyword, genre, pages, keep
ACTION_CHANNELS = [
    ("Popcornflix",            "https://www.youtube.com/@Popcornflix/videos",           "popcornflix",            "Action & Crime",         6, 150),
    ("FilmRise Movies",        "https://www.youtube.com/@FilmRiseMovies/videos",        "filmrise",               "Hollywood Movies",       6, 150),
    ("Maverick Movies",        "https://www.youtube.com/@MaverickMovies/videos",        "maverick movies",        "Action & Crime",         6, 120),
    ("Umbrella Entertainment", "https://www.youtube.com/@UmbrellaEntertainment/videos", "umbrella entertainment", "Kung Fu & World Action", 6, 120),
    ("BayView Entertainment",  "https://www.youtube.com/@BayViewEntertainment/videos",  "bayview entertainment",  "Action & Crime",         6, 120),
    ("Movie Central",          "https://www.youtube.com/@MovieCentral/videos",          "movie central",          "Hollywood Movies",       5, 100),
    ("AsianCrush",             "https://www.youtube.com/channel/UC8n-7kb2RGV7TidMWzHl7EQ/videos", "asiancrush", "Kung Fu & World Action", 5, 100),
    ("Midnight Pulp",          "https://www.youtube.com/@MidnightPulp/videos",          "midnight pulp",          "Cult Action",            4, 80),
    ("RetroCrush",             "https://www.youtube.com/@RetroCrush/videos",            "retrocrush",             "Anime Action",           4, 80),
    ("The Film Detective",     "https://www.youtube.com/@TheFilmDetective/videos",      "film detective",         "Cult & Classics",        4, 80),
    ("Shout! Studios",         "https://www.youtube.com/@ShoutStudios/videos",          "shout! studios",         "Cult & Classics",        4, 80),
    ("Vision Films",           "https://www.youtube.com/@VisionFilms/videos",           "vision films",           "Hollywood Movies",       4, 60),
]

ACTION_AUTHOR_KEYWORDS = [c[2] for c in ACTION_CHANNELS] + [
    "wu tang collection", "maverick entertainment",
]

ACTION_QUERIES = [
    # genre, search query (hits must oEmbed-match the whitelist above)
    ("Action & Crime",         "Popcornflix full movie action"),
    ("Action & Crime",         "Popcornflix full movie crime"),
    ("Hollywood Movies",       "FilmRise Movies full movie action"),
    ("Hollywood Movies",       "FilmRise full movie free"),
    ("Cult & Classics",        "Shout Studios full movie action"),
    ("Cult Action",            "Midnight Pulp full movie"),
    ("Anime Action",           "RetroCrush full movie"),
    ("Kung Fu & World Action", "Umbrella Entertainment full movie"),
    ("Action & Crime",         "BayView Entertainment full movie"),
    ("Hollywood Movies",       "Movie Central full movie"),
    ("Hollywood Movies",       "Vision Films full movie action"),
    ("Cult & Classics",        "The Film Detective full movie"),
    ("Action & Crime",         "Maverick Movies full movie"),
    ("Kung Fu & World Action", "Asian Crush full movie"),
    ("Kung Fu & World Action", "Wu Tang Collection kung fu full movie"),
    ("Action & Crime",         "Maverick Entertainment full movie"),
    ("Action & Crime",         "full free action movie English"),
    ("Action & Crime",         "full free crime movie English"),
    ("Thrillers",              "full free thriller movie English"),
    ("Thrillers",              "full free suspense movie English"),
    ("Martial Arts",           "full free martial arts movie English"),
    ("Martial Arts",           "kung fu full movie English dubbed"),
    ("Martial Arts",           "ninja full movie English"),
    ("Sci-Fi & Fantasy",       "full free sci fi movie English"),
    ("Sci-Fi & Fantasy",       "full free fantasy movie English"),
    ("Western",                "full free western movie English"),
    ("Gangster & Heist",       "full free gangster movie English"),
    ("Gangster & Heist",       "full free heist movie English"),
    ("War & Spy",              "full free war movie English"),
    ("War & Spy",              "full free spy movie English"),
    ("Horror Action",          "full free zombie movie English"),
    ("Horror Action",          "full free horror movie English"),
    ("Adventure",              "full free adventure movie English"),
    ("Action & Comedy",        "full free action comedy movie English"),
    ("Anime Action",           "full free anime movie English"),
    ("Cult & Classics",        "full free cult movie English"),
]

ACTION_MIN_SECONDS = 40 * 60
ACTION_KEEP_PER_QUERY = 8
ACTION_FLOOR = 12

# Drama SERIES — multi-episode playlists curated by the same official
# channels ("Part 1 / Part 2", "EP1..", seasons). Every episode still
# gets the oEmbed author check before it enters a series.
SERIES_CHANNELS = [c[:3] for c in (NOLLYWOOD_CHANNELS + AI_CHANNELS)]
SERIES_MAX_PER_CHANNEL = 6
SERIES_MIN_VIDEOS = 3
SERIES_MAX_EPS = 14
SERIES_MIN_EP_SECONDS = 5 * 60
SERIES_TITLE_SKIP = re.compile(r"trailer|teaser|making|behind|shorts", re.I)

CATALOGS = [
    # out path, channels, min seconds, safety floor (keep old file below this)
    # nollywood.json moved to build_nollywood() below: deep channel
    # pagination (the old page-1-only harvest dropped every title older
    # than the last ~30 uploads) + search hunts for named movies & stars
    ("ai_dramas.json", AI_CHANNELS, 8 * 60, 8),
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
            owner_runs = vr.get("ownerText", {}).get("runs", [])
            owner = owner_runs[0].get("text", "") if owner_runs else ""
            if vid and title:
                out.append({"id": vid, "title": title.strip(), "len": length, "ch": owner})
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
    ok = build_nollywood() and ok
    ok = build_french() and ok
    ok = build_cameroon() and ok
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
    ok = build_series() and ok
    sys.exit(0 if ok else 1)


# ------------------------------------------------------------
# Drama SERIES — multi-episode playlists from the same official
# channels. A playlist only becomes a "series" if it holds
# >= SERIES_MIN_VIDEOS videos of >= SERIES_MIN_EP_SECONDS; every
# episode is oEmbed-verified against the channel before entry.
# ------------------------------------------------------------
def walk_playlists(node, out):
    if isinstance(node, dict):
        lv = node.get("lockupViewModel")
        if isinstance(lv, dict) and lv.get("contentType") == "LOCKUP_CONTENT_TYPE_PLAYLIST":
            pid = lv.get("contentId")
            meta = lv.get("metadata", {}).get("lockupMetadataViewModel", {})
            title = meta.get("title", {}).get("content", "")
            thumb = ""
            ci = lv.get("contentImage", {}).get("thumbnailViewModel", {})
            srcs = ci.get("image", {}).get("sources", [])
            if srcs:
                thumb = srcs[0].get("url", "")
            if pid and title:
                out.append({"id": pid, "title": title.strip(), "thumb": thumb})
        for v in node.values():
            walk_playlists(v, out)
    elif isinstance(node, list):
        for v in node:
            walk_playlists(v, out)


def walk_playlist_videos(node, out):
    if isinstance(node, dict):
        vr = node.get("playlistVideoRenderer")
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
            if vid and title:
                out.append({"id": vid, "title": title.strip(), "len": ""})
        for v in node.values():
            walk_playlist_videos(v, out)
    elif isinstance(node, list):
        for v in node:
            walk_playlist_videos(v, out)


def build_series():
    out_path = os.path.join(REPO, "src", "data", "yt_series.json")
    old_n = 0
    if os.path.exists(out_path):
        try:
            old_n = len(json.load(open(out_path, encoding="utf-8")))
        except Exception:
            old_n = 0
    print(f"== yt_series.json (old catalog: {old_n})")
    series = []
    for label, base_url, author_kw in SERIES_CHANNELS:
        pl_url = base_url.replace("/videos", "/playlists")
        data = parse_ytinitial(fetch(pl_url))
        if not data:
            print(f"  [{label}] playlists page failed to parse", file=sys.stderr)
            continue
        pls = []
        walk_playlists(data, pls)
        seen_pl = set()
        kept_pl = 0
        for pl in pls:
            if kept_pl >= SERIES_MAX_PER_CHANNEL:
                break
            if pl["id"] in seen_pl:
                continue
            seen_pl.add(pl["id"])
            if SERIES_TITLE_SKIP.search(pl["title"]):
                continue
            pdata = parse_ytinitial(fetch(
                f"https://www.youtube.com/playlist?list={pl['id']}"))
            if not pdata:
                continue
            vids = []
            walk_playlist_videos(pdata, vids)
            dedup, eps = set(), []
            for v in vids:
                if v["id"] in dedup:
                    continue
                dedup.add(v["id"])
                if dur_seconds(v["len"]) and dur_seconds(v["len"]) < SERIES_MIN_EP_SECONDS:
                    continue
                eps.append(v)
            if len(eps) < SERIES_MIN_VIDEOS:
                continue
            # verify each episode really belongs to this channel
            verified = []
            for v in eps[:SERIES_MAX_EPS]:
                oe = oembed(v["id"])
                time.sleep(0.25)
                if not oe:
                    continue
                author = oe.get("author_name", "")
                if author_kw.lower() not in author.lower():
                    continue
                verified.append({
                    "videoId": v["id"],
                    "title": v["title"],
                    "thumb": f"https://i.ytimg.com/vi/{v['id']}/hqdefault.jpg",
                })
            if len(verified) < SERIES_MIN_VIDEOS:
                print(f"    skip playlist (only {len(verified)} verified eps): {pl['title'][:50]}")
                continue
            series.append({
                "playlistId": pl["id"],
                "title": pl["title"],
                "studio": label,
                "thumb": pl["thumb"] or verified[0]["thumb"],
                "episodes": verified,
            })
            kept_pl += 1
            print(f"  [{label}] series: {pl['title'][:60]} ({len(verified)} eps)")
    if len(series) < 8:
        print(f"  !! series harvest too small ({len(series)} < 8) — "
              f"KEEPING old catalog untouched", file=sys.stderr)
        return False
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(series, f, indent=1, ensure_ascii=False)
    print(f"  wrote {len(series)} series -> {out_path}")
    return True


# ------------------------------------------------------------
# OLD-SCHOOL CLASSICS — the vault: witchcraft scares, magic
# epics (Dragon Lord / Kingdom of Magic) and the legends the
# audience grew up on (Kanayo O Kanayo, Pete & Yul Edochie,
# Mama G, Clem Ohameze, Aki & Pawpaw, Mr Ibu, Nkem Owoh,
# Gentle Jack, Regina Daniels, Isakaba, Shina Rambo).
# Two feeders, same oEmbed discipline:
#   1) DIRECT — the actors' own channels + the established
#      classics distributors (they re-release the old films
#      continuously, so recent uploads ARE the classics)
#   2) SEARCH — per-actor/title YouTube searches, kept only
#      when the uploader oEmbed-verifies against the SAME
#      whitelist of established channels
# ------------------------------------------------------------
CLASSICS_CHANNELS = [
    # label, /videos url, oEmbed author keyword, keep, group
    ("Kanayo O Kanayo TV",       "https://www.youtube.com/@kanayookanayotv/videos",                        "kanayo",             16, "Kanayo O Kanayo"),
    ("KOK Movies",               "https://www.youtube.com/@kokmovieschannel/videos",                       "kok tv",              8, "Kanayo O Kanayo"),
    ("Yul Edochie TV",           "https://www.youtube.com/channel/UCkk5FBtIOj-BX-4hJTNYfhw/videos",        "yul edochie",        14, "Yul Edochie"),
    ("Regina Daniels TV",        "https://www.youtube.com/channel/UCFksPQ5ngRZg9sJt0bUHUZw/videos",        "regina daniels",     14, "Regina Daniels"),
    ("Liberty Films",            "https://www.youtube.com/channel/UCXekZselGCxQVIYrMK8R87g/videos",        "liberty films",      14, "Witchcraft Classics"),
    ("Infinitynollywood TV",     "https://www.youtube.com/channel/UCbosQ7ehoJG7HMBUPnz46vg/videos",        "infinitynollywood",  12, "Old-School Vault"),
    ("Nollywood Vintage TV",     "https://www.youtube.com/channel/UCU5HXKbQBSWqPUSyrWDPuiQ/videos",        "nollywood vintage",  16, "Old-School Vault"),
    ("Nollywood Classics TV",    "https://www.youtube.com/@NollywoodClassicsTv/videos",                    "nollywood classics", 14, "Dragon Lord & Magic Epics"),
    ("NOLLYWOOD CAFE",           "https://www.youtube.com/channel/UCdpcHdsYEII6UeOxaUqibsw/videos",        "nollywood cafe",     12, "Old-School Vault"),
    ("NOLLYWOOD MOTION PICTURES","https://www.youtube.com/channel/UCugnR-WWXepOEcQ35e304tw/videos",        "nollywood motion",   10, "Witchcraft Classics"),
    ("NOLLYWOOD STARS TV",       "https://www.youtube.com/channel/UCuoDa0ZOF0h9doIaJIkr8yA/videos",        "nollywood stars",    14, "Old-School Vault"),
    ("NollywoodpicturesTV",      "https://www.youtube.com/channel/UCi8vPG6uMxIjoZMhLLX2BkQ/videos",        "nollywoodpictures",  12, "Old-School Vault"),
    ("BestNollywood ClipsTv",    "https://www.youtube.com/channel/UCf6_c8oyJXwl1d38oGUK0yw/videos",        "bestnollywood",      10, "Dragon Lord & Magic Epics"),
    ("Nolly Vintage Films",      "https://www.youtube.com/channel/UC3SHkFeJ_GqXWzF04eeargQ/videos",        "nolly vintage films",10, "Old-School Vault"),
    ("African NollyTV",          "https://www.youtube.com/channel/UCuC2uj5anqeSOsU2xGAfDoA/videos",        "african nollytv",    12, "Shina Rambo & Action"),
    ("African BoxOffice Tv",     "https://www.youtube.com/@AfricanBoxOfficeTv/videos",                     "african boxoffice",  10, "Dragon Lord & Magic Epics"),
    ("YUMMY NOLLYWOOD",          "https://www.youtube.com/channel/UC1119YgSojL_Bx9xGJt2oOg/videos",        "yummy nollywood",    12, "Old-School Vault"),
    ("RealNollyTV",              "https://www.youtube.com/@RealNollyTV/videos",                            "realnolly",           14, "Witchcraft Classics"),
]

# a search hit only survives if its uploader oEmbed-matches one of
# these established channels (keeps random re-upload channels out)
CLASSICS_AUTHOR_KEYWORDS = [c[2] for c in CLASSICS_CHANNELS] + [
    "starnolly", "nolly pictures", "great nolly", "nollywood igbo",
    "nollywood5ive", "nollyland",
]

CLASSICS_QUERIES = [
    # group, search query (results filtered through the whitelist)
    ("Dragon Lord & Magic Epics",   "Dragon Lord Nigerian movie"),
    ("Dragon Lord & Magic Epics",   "Kingdom of Magic Nigerian movie"),
    ("Dragon Lord & Magic Epics",   "Yul Edochie epic magic full movie"),
    ("Dragon Lord & Magic Epics",   "Nigerian epic movie dragon magic"),
    ("Dragon Lord & Magic Epics",   "old Nigerian magic kingdom full movie"),
    ("Dragon Lord & Magic Epics",   "merlin Nigerian movie epic"),
    ("Kanayo O Kanayo",             "Kanayo O Kanayo classic full movie"),
    ("Kanayo O Kanayo",             "Kanayo O Kanayo blood money movie"),
    ("Kanayo O Kanayo",             "Kanayo O Kanayo ritual movie"),
    ("Pete Edochie",                "Pete Edochie classic full movie"),
    ("Pete Edochie",                "Pete Edochie epic movie"),
    ("Pete Edochie",                "Pete Edochie old movie full"),
    ("Mama G · Patience Ozokwor",   "Patience Ozokwor classic"),
    ("Mama G · Patience Ozokwor",   "Patience Ozokwor movie"),
    ("Mama G · Patience Ozokwor",   "Patience Ozokwor wicked mother full movie"),
    ("Clem Ohameze",                "30 minutes from hell Nigerian movie"),
    ("Clem Ohameze",                "Clem Ohameze full movie"),
    ("Classic Horror",              "The Last Burial Nigerian movie"),
    ("Classic Horror",              "Last Burial Nigerian movie full"),
    ("Classic Horror",              "30 minutes from hell part 2"),
    ("Aki & Pawpaw",                "Aki and Pawpaw classic full movie"),
    ("Aki & Pawpaw",                "Aki Pawpaw Mr Ibu full movie"),
    ("Mr Ibu",                      "Mr Ibu classic full movie"),
    ("Mr Ibu",                      "Mr Ibu full Nigerian comedy movie"),
    ("Nkem Owoh · Osuofia",         "Ukwa Nkem Owoh full movie"),
    ("Nkem Owoh · Osuofia",         "Ukwa part 2 full movie"),
    ("Nkem Owoh · Osuofia",         "Osuofia classic full movie"),
    ("Gentle Jack",                 "Gentle Jack Vuga full movie"),
    ("Gentle Jack",                 "Vuga Gentle Jack movie"),
    ("Gentle Jack",                 "Gentle Jack action Nigerian movie"),
    ("Isakaba",                     "Issakaba full movie"),
    ("Isakaba",                     "Isakaba part 2 full movie"),
    ("Isakaba",                     "Isakaba part 3 full movie"),
    ("Isakaba",                     "Isakaba boys Nigerian movie"),
    ("Ibube Mystics",               "Ibube Nigerian movie"),
    ("Ibube Mystics",               "Ibibe Nigerian movie full"),
    ("Ibube Mystics",               "Ibuze Nigerian movie"),
    ("Shina Rambo & Action",        "Shina Rambo Nigerian movie"),
    ("Shina Rambo & Action",        "Shina Rambo part 2 full movie"),
    ("Vampire Classics",            "vampire Nigerian movie"),
    ("Vampire Classics",            "vampire Nigerian movie full"),
    ("Vampire Classics",            "village vampire Nigerian movie"),
    ("Vampire Classics",            "Genevieve vampire Nigerian movie"),
    ("Witchcraft Classics",         "old Nigerian witchcraft horror movie"),
    ("Witchcraft Classics",         "Karishika Nigerian movie"),
    ("Witchcraft Classics",         "End of the Wicked Nigerian movie"),
    ("Witchcraft Classics",         "occult Nigerian classic full movie"),
    ("Witchcraft Classics",         "blood money ritual Nigerian classic movie"),
    ("Witchcraft Classics",         "witch doctor Nigerian old movie"),
    ("Witchcraft Classics",         "shrine Nigerian classic movie"),
    ("Witchcraft Classics",         "mami wata Nigerian classic movie"),
    ("Witchcraft Classics",         "old Nigerian horror full movie"),
    ("Old-School Vault",            "old Nollywood classic full movie"),
    ("Old-School Vault",            "old school Nollywood full movie 1990"),
    ("Old-School Vault",            "classic Igbo movie full"),
]

CLASSICS_MIN_SECONDS = 40 * 60
CLASSICS_KEEP_PER_QUERY = 6
CLASSICS_FLOOR = 25


def _oembed_whitelisted(vid: str):
    """oEmbed-verify + whitelist-check; returns author name or None."""
    oe = oembed(vid)
    time.sleep(0.25)
    if not oe:
        return None
    author = oe.get("author_name", "")
    low = author.lower()
    for kw in CLASSICS_AUTHOR_KEYWORDS:
        if kw in low:
            return author
    return None


def build_classics(phase=None, merge=False):
    """phase: None (full), "channels" or "queries". merge: fold results
    into the existing catalog instead of replacing it (dedupe by videoId)."""
    out_path = os.path.join(REPO, "src", "data", "classics.json")
    old_n = 0
    if os.path.exists(out_path):
        try:
            old_n = len(json.load(open(out_path, encoding="utf-8")))
        except Exception:
            old_n = 0
    print(f"== classics.json (old catalog: {old_n})")
    items, seen = [], set()
    if merge and old_n:
        try:
            for prev in json.load(open(out_path, encoding="utf-8")):
                if prev.get("videoId") and prev["videoId"] not in seen:
                    seen.add(prev["videoId"])
                    items.append(prev)
            print(f"  merge mode: carrying {len(items)} existing titles")
        except Exception:
            pass

    def add(vid, title, group, studio, author):
        if vid in seen:
            return
        seen.add(vid)
        items.append({
            "videoId": vid,
            "title": title,
            "group": group,
            "studio": studio,
            "author": author,
            "thumb": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
        })

    # 1) direct channel harvests
    if phase in (None, "channels"):
        for label, url, kw, keep, group in CLASSICS_CHANNELS:
            data = parse_ytinitial(fetch(url))
            if not data:
                print(f"  [{label}] FAILED ytInitialData parse", file=sys.stderr)
                continue
            raw = []
            walk(data, raw)
            cands, ids = [], set()
            for it in raw:
                if it["id"] in ids:
                    continue
                ids.add(it["id"])
                if dur_seconds(it["len"]) < CLASSICS_MIN_SECONDS:
                    continue
                cands.append(it)
            kept = 0
            for it in cands:
                if kept >= keep:
                    break
                author = _oembed_whitelisted(it["id"])
                if not author or kw not in author.lower():
                    continue
                add(it["id"], it["title"], group, label, author)
                kept += 1
            print(f"  [{label}] candidates={len(cands)} kept={kept}")

    # 2) search-driven hunt per actor / title
    import urllib.parse
    if phase in (None, "queries"):
        for group, q in CLASSICS_QUERIES:
            url = ("https://www.youtube.com/results?search_query="
                   + urllib.parse.quote(q) + "&sp=EgIYAg%253D%253D")
            data = parse_ytinitial(fetch(url))
            if not data:
                print(f"  [search:{q}] FAILED parse", file=sys.stderr)
                continue
            raw = []
            walk(data, raw)
            kept = 0
            for it in raw:
                if kept >= CLASSICS_KEEP_PER_QUERY:
                    break
                if dur_seconds(it["len"]) < CLASSICS_MIN_SECONDS:
                    continue
                if it["id"] in seen:
                    continue
                # cheap name pre-filter first (saves hundreds of oEmbed calls)
                ch_name = (it.get("ch") or "").lower()
                if ch_name and not any(kw in ch_name for kw in CLASSICS_AUTHOR_KEYWORDS):
                    continue
                author = _oembed_whitelisted(it["id"])
                if not author:
                    continue
                add(it["id"], it["title"], group, author, author)
                kept += 1
            print(f"  [search:{q}] kept={kept}")

    if len(items) < CLASSICS_FLOOR:
        print(f"  !! classics harvest too small ({len(items)} < floor "
              f"{CLASSICS_FLOOR}) — KEEPING old catalog untouched", file=sys.stderr)
        return False
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(items, f, indent=1, ensure_ascii=False)
    print(f"  wrote {len(items)} -> {out_path}")
    return True


# -----------------------------------------------------------
# HOLLYWOOD ACTION — licensed AVOD distributors (Popcornflix,
# FilmRise, Maverick Movies, Umbrella, BayView, Movie Central,
# AsianCrush, Midnight Pulp, RetroCrush, Film Detective, Shout!,
# Vision Films + Wu Tang Collection via search). Channels first
# (deep innertube pagination), then genre searches; every single
# hit oEmbed-verified against the whitelist. Phase + merge modes
# let local / runner runs scale the vault incrementally.
# -----------------------------------------------------------
from concurrent.futures import ThreadPoolExecutor

COOKIES = "CONSENT=YES+cb.20240101-00-p0.en+FX+100; SOCS=CAI"
INNERTUBE_KEY_RE = re.compile(r'"INNERTUBE_API_KEY":"([^"]+)"')


def fetch2(url: str) -> str:
    r = subprocess.run(
        ["curl", "-sL", "--max-time", "45", "-A", UA,
         "-H", f"Cookie: {COOKIES}",
         "-H", "Accept-Language: en-US,en;q=0.9", url],
        capture_output=True, text=True, errors="replace",
    )
    return r.stdout


def fetch_yt(url: str) -> str:
    """fetch + cookie retry when the consent/bot wall hides ytInitialData."""
    html = fetch(url)
    if "ytInitialData" not in html:
        time.sleep(0.8)
        html = fetch2(url)
    return html


def _continuation_tokens(node, out):
    if isinstance(node, dict):
        cir = node.get("continuationItemRenderer")
        if isinstance(cir, dict):
            tok = ((((cir.get("continuationEndpoint") or {})
                     .get("continuationCommand") or {}).get("token")))
            if tok:
                out.append(tok)
        for v in node.values():
            _continuation_tokens(v, out)
    elif isinstance(node, list):
        for v in node:
            _continuation_tokens(v, out)


def browse_more(token: str, key):
    """One innertube browse continuation — parsed JSON or None."""
    import urllib.request
    body = json.dumps({
        "context": {"client": {"clientName": "WEB",
                               "clientVersion": "2.20240702.01.00",
                               "hl": "en"}},
        "continuation": token,
    }).encode()
    req = urllib.request.Request(
        "https://www.youtube.com/youtubei/v1/browse"
        + (f"?key={key}" if key else ""),
        data=body,
        headers={
            "User-Agent": UA,
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Accept-Language": "en-US,en;q=0.9",
            "Origin": "https://www.youtube.com",
            "Referer": "https://www.youtube.com/",
        },
    )
    try:
        return json.loads(urllib.request.urlopen(req, timeout=30).read().decode("utf-8"))
    except Exception as e:
        print(f"  [browse] continuation failed: {e}", file=sys.stderr)
        return None


def channel_videos(url: str, pages: int):
    """Channel /videos grid — first page + innertube continuations."""
    html = fetch_yt(url)
    data = parse_ytinitial(html)
    if not data:
        return []
    raw = []
    walk(data, raw)
    key_m = INNERTUBE_KEY_RE.search(html)
    key = key_m.group(1) if key_m else None
    for _ in range(max(0, pages - 1)):
        toks = []
        _continuation_tokens(data, toks)
        if not toks:
            break
        # the grid token is the long one; short tokens belong to the chips bar
        nxt = browse_more(max(toks, key=len), key)
        if not nxt:
            break
        raw2 = []
        walk(nxt, raw2)
        if not raw2:
            break
        raw.extend(raw2)
        data = nxt
        time.sleep(0.4)
    return raw


def oembed_authors(vids, workers=16):
    """Concurrent oEmbed — {videoId: oe_or_None}."""
    out = {}
    vids = list(dict.fromkeys(vids))

    def one(v):
        time.sleep(0.05)
        return v, oembed(v)

    with ThreadPoolExecutor(max_workers=workers) as ex:
        for v, oe in ex.map(one, vids):
            out[v] = oe
    return out


def _action_ok(oe):
    if not oe:
        return None
    author = (oe.get("author_name") or "").lower()
    for kw in ACTION_AUTHOR_KEYWORDS:
        if kw in author:
            return oe.get("author_name", "")
    return None


def _save_action(out_path, items):
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(items, f, indent=1, ensure_ascii=False)


def _flush(out_path, items):
    """Incremental save — but never overwrite the catalog below the floor."""
    if len(items) >= ACTION_FLOOR:
        _save_action(out_path, items)


def build_action(phase=None, merge=False):
    out_path = os.path.join(REPO, "src", "data", "action.json")
    old_n = 0
    old_items = []
    if os.path.exists(out_path):
        try:
            old_items = json.load(open(out_path, encoding="utf-8"))
            old_n = len(old_items)
        except Exception:
            old_items, old_n = [], 0
    print(f"== action.json (old catalog: {old_n}) phase={phase or 'full'} merge={merge}",
          flush=True)
    if merge:
        items, seen = list(old_items), {m.get("videoId") for m in old_items}
    else:
        items, seen = [], set()

    def add(vid, title, genre, studio, author):
        if not vid or vid in seen:
            return
        seen.add(vid)
        items.append({
            "videoId": vid,
            "title": title,
            "genre": genre,
            "studio": studio,
            "author": author,
            "thumb": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
        })

    # 1) direct channel harvests — deep pagination, chunked oEmbed
    if phase in (None, "channels"):
        chs = ACTION_CHANNELS[:6]
    elif phase == "channels2":
        chs = ACTION_CHANNELS[6:]
    else:
        chs = []
    for label, url, kw, genre, pages, keep in chs:
        raw = channel_videos(url, pages)
        cands, ids = [], set()
        for it in raw:
            if it["id"] in ids:
                continue
            ids.add(it["id"])
            if dur_seconds(it["len"]) < ACTION_MIN_SECONDS:
                continue
            cands.append(it)
        kept, i = 0, 0
        while kept < keep and i < len(cands):
            chunk = cands[i:i + 20]
            i += 20
            checked = oembed_authors([c["id"] for c in chunk])
            for it in chunk:
                if kept >= keep:
                    break
                author = _action_ok(checked.get(it["id"]))
                if not author:
                    continue
                add(it["id"], it["title"], genre, label, author)
                kept += 1
        print(f"  [{label}] raw={len(raw)} cands={len(cands)} kept={kept}", flush=True)
        _flush(out_path, items)

    # 2) genre searches — only whitelisted distributors survive
    if phase in (None, "queries"):
        import urllib.parse
        for genre, q in ACTION_QUERIES:
            url = ("https://www.youtube.com/results?search_query="
                   + urllib.parse.quote(q) + "&sp=EgIYAg%253D%253D&hl=en")
            data = parse_ytinitial(fetch_yt(url))
            if not data:
                print(f"  [action:{q}] FAILED parse", file=sys.stderr)
                continue
            raw = []
            walk(data, raw)
            cands, ids = [], set()
            for it in raw:
                if it["id"] in ids:
                    continue
                ids.add(it["id"])
                if it["id"] in seen:
                    continue
                if dur_seconds(it["len"]) < ACTION_MIN_SECONDS:
                    continue
                ch_name = (it.get("ch") or "").lower()
                if ch_name and "view" not in ch_name \
                        and not any(kw in ch_name for kw in ACTION_AUTHOR_KEYWORDS):
                    continue
                cands.append(it)
            if not cands:
                print(f"  [action:{q}] 0 candidates", flush=True)
                continue
            kept, i = 0, 0
            while kept < ACTION_KEEP_PER_QUERY and i < len(cands):
                chunk = cands[i:i + 16]
                i += 16
                checked = oembed_authors([c["id"] for c in chunk])
                for it in chunk:
                    if kept >= ACTION_KEEP_PER_QUERY:
                        break
                    author = _action_ok(checked.get(it["id"]))
                    if not author:
                        continue
                    add(it["id"], it["title"], genre, author, author)
                    kept += 1
            print(f"  [action:{q}] kept={kept}", flush=True)
            _flush(out_path, items)

    if len(items) < ACTION_FLOOR:
        print(f"  !! action harvest too small ({len(items)} < floor "
              f"{ACTION_FLOOR}) — KEEPING old catalog untouched", file=sys.stderr)
        return False
    _save_action(out_path, items)
    print(f"  wrote {len(items)} -> {out_path}")
    return True


# -----------------------------------------------------------
# NOLLYWOOD SEARCH HUNTS — "the search that gets the movies
# that are not there". The old build only read page 1 of each
# channel's /videos grid, so anything older than the last ~30
# uploads (Maurice Sam's 2024 back catalog, Nosa Rex's Babarex
# drops) never entered — and movies uploaded by producer
# channels we didn't monitor (Sarian Martin's MY THERAPIST,
# Ruth Kadiri's I MET A GIRL) never entered at all. Two fixes,
# same oEmbed discipline as the classics vault:
#   1) DEEP channel harvests — innertube pagination, 2 pages
#      per channel, so back catalogs flow in.
#   2) Query hunts — named movies, the stars (Maurice Sam,
#      Nosa Rex / Babarex, Ruth Kadiri, Sarian Martin, Sonia
#      Uche…) and fresh-drop sweeps. A hit survives ONLY if
#      its uploader oEmbed-verifies against the SAME official
#      channel whitelist — random re-uploads stay out.
# -----------------------------------------------------------
NOLLY_AUTHOR_KEYWORDS = [c[2] for c in NOLLYWOOD_CHANNELS]

NOLLY_QUERIES = [
    # group, search query (hits must oEmbed-match the whitelist)
    ("Fresh Drops",        "latest Nigerian movie 2026 full"),
    ("Fresh Drops",        "new Nollywood full movie this week"),
    ("Fresh Drops",        "new Nollywood movie today full movie"),
    ("Fresh Drops",        "latest Nollywood movie English full"),
    ("Maurice Sam",        "Maurice Sam full movie"),
    ("Maurice Sam",        "Maurice Sam latest 2026 full movie"),
    ("Maurice Sam",        "I MET A GIRL Maurice Sam"),
    ("Nosa Rex · Babarex", "Babarex full movie"),
    ("Nosa Rex · Babarex", "Nosa Rex full movie latest"),
    ("Nosa Rex · Babarex", "MY THERAPIST Nosa Rex full movie"),
    ("Sarian Martin",      "Sarian Martin full movie"),
    ("Sarian Martin",      "Sarian Martin latest 2026 movie"),
    ("Ruth Kadiri",        "Ruth Kadiri full movie"),
    ("Ruth Kadiri",        "Ruth Kadiri 2026 new full movie"),
    ("Sonia Uche",         "Sonia Uche full movie"),
    ("Sonia Uche",         "Sonia Uche latest 2026 full movie"),
    ("Chikas World",       "Chikas World TV full movie"),
    ("Uju Okoli",          "Uju Okoli full movie"),
    ("Chinenye Nnebe",     "Chinenye Nnebe full movie"),
    ("Frederick Leonard",  "Frederick Leonard full movie"),
    ("Ray Emodi",          "Ray Emodi full movie"),
    ("Fresh Drops",        "trending Nollywood movie full 2026"),
]

NOLLY_MIN_SECONDS = 40 * 60
NOLLY_KEEP_PER_QUERY = 6
NOLLY_FLOOR = 30


def _nolly_ok(oe):
    if not oe:
        return None
    author = (oe.get("author_name") or "").lower()
    for kw in NOLLY_AUTHOR_KEYWORDS:
        if kw in author:
            return oe.get("author_name", "")
    return None


def build_nollywood(phase=None, merge=False):
    """phase: None (full), "channels" or "queries". merge: fold results
    into the existing catalog instead of replacing it (dedupe by videoId)."""
    out_path = os.path.join(REPO, "src", "data", "nollywood.json")
    old_n = 0
    old_items = []
    if os.path.exists(out_path):
        try:
            old_items = json.load(open(out_path, encoding="utf-8"))
            old_n = len(old_items)
        except Exception:
            old_items, old_n = [], 0
    print(f"== nollywood.json (old catalog: {old_n}) "
          f"phase={phase or 'full'} merge={merge}", flush=True)
    if merge:
        items, seen = list(old_items), {m.get("videoId") for m in old_items}
    else:
        items, seen = [], set()

    def add(vid, title, studio, author):
        if not vid or vid in seen:
            return
        seen.add(vid)
        items.append({
            "videoId": vid,
            "title": title,
            "studio": studio,
            "author": author,
            "thumb": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
        })

    # 1) channel harvests — DEEP (2 pages via innertube continuations)
    if phase in (None, "channels"):
        for label, url, author_kw, keep in NOLLYWOOD_CHANNELS:
            raw = channel_videos(url, 2)
            cands, ids = [], set()
            for it in raw:
                if it["id"] in ids:
                    continue
                ids.add(it["id"])
                if dur_seconds(it["len"]) < NOLLY_MIN_SECONDS:
                    continue
                cands.append(it)
            kept, i = 0, 0
            while kept < keep and i < len(cands):
                chunk = cands[i:i + 20]
                i += 20
                checked = oembed_authors([c["id"] for c in chunk])
                for it in chunk:
                    if kept >= keep:
                        break
                    author = _nolly_ok(checked.get(it["id"]))
                    if not author or author_kw.lower() not in author.lower():
                        continue
                    add(it["id"], it["title"], label, author)
                    kept += 1
            print(f"  [{label}] raw={len(raw)} cands={len(cands)} kept={kept}", flush=True)

    # 2) search hunts — named movies + stars + fresh drops
    if phase in (None, "queries"):
        import urllib.parse
        for group, q in NOLLY_QUERIES:
            url = ("https://www.youtube.com/results?search_query="
                   + urllib.parse.quote(q) + "&sp=EgIYAg%253D%253D&hl=en")
            data = parse_ytinitial(fetch_yt(url))
            if not data:
                print(f"  [nolly:{q}] FAILED parse", file=sys.stderr)
                continue
            raw = []
            walk(data, raw)
            cands, ids = [], set()
            for it in raw:
                if it["id"] in ids:
                    continue
                ids.add(it["id"])
                if it["id"] in seen:
                    continue
                if dur_seconds(it["len"]) < NOLLY_MIN_SECONDS:
                    continue
                ch_name = (it.get("ch") or "").lower()
                if ch_name and not any(kw in ch_name for kw in NOLLY_AUTHOR_KEYWORDS):
                    continue
                cands.append(it)
            if not cands:
                print(f"  [nolly:{q}] 0 candidates", flush=True)
                continue
            kept, i = 0, 0
            while kept < NOLLY_KEEP_PER_QUERY and i < len(cands):
                chunk = cands[i:i + 16]
                i += 16
                checked = oembed_authors([c["id"] for c in chunk])
                for it in chunk:
                    if kept >= NOLLY_KEEP_PER_QUERY:
                        break
                    author = _nolly_ok(checked.get(it["id"]))
                    if not author:
                        continue
                    add(it["id"], it["title"], author, author)
                    kept += 1
            print(f"  [nolly:{q}] kept={kept}", flush=True)

    if len(items) < NOLLY_FLOOR:
        print(f"  !! nollywood harvest too small ({len(items)} < floor "
              f"{NOLLY_FLOOR}) — KEEPING old catalog untouched", file=sys.stderr)
        return False
    _save_action(out_path, items)
    print(f"  wrote {len(items)} -> {out_path}")
    return True


# -----------------------------------------------------------
# FRENCH VAULT — Nollywood dubbed in French. The studios and
# established release channels run their own French channels
# (Omoni Oboli's official French TV, FRANCONOLLY, FRENCHTV247,
# NOLLYCINÉ FRENCH, 24H NOLLYFLIXFRANÇAIS). Same discipline:
# probe-verified channels, oEmbed check on every video.
# -----------------------------------------------------------
FRENCH_CHANNELS = [
    ("Omoni Oboli French Tv", "https://www.youtube.com/channel/UCp5nhe2ZG718qVXeZ75KGGQ/videos", "omoni oboli french", 18),
    ("FRANCONOLLY TV",        "https://www.youtube.com/channel/UCyBfAIjPVvQRTxgXq2KxyCw/videos", "franconolly",        18),
    ("FRENCHTV247",           "https://www.youtube.com/channel/UC8ZMPHMK1zweLRBO6O7b3bA/videos", "frenchtv247",        18),
    ("NOLLYCINÉ FRENCH",      "https://www.youtube.com/channel/UCr62XeSl2_neX4QBKUde-Eg/videos", "nollycin",           18),
    ("NollyFlixFrançais TV",  "https://www.youtube.com/channel/UCIyibUMJBJ-Ngg1jXLBhCHA/videos", "nollyflix",          18),
]

FRENCH_AUTHOR_KEYWORDS = [c[2] for c in FRENCH_CHANNELS]

FRENCH_QUERIES = [
    ("Fresh FR", "film nigérian complet en français"),
    ("Fresh FR", "nollywood français film complet 2026"),
    ("Fresh FR", "film africain complet en français"),
    ("Fresh FR", "nouveau film nigérian en français 2026"),
    ("Fresh FR", "film nigérian romance complet français"),
    ("Fresh FR", "Omoni Oboli film complet français"),
    ("Fresh FR", "Frederick Leonard film complet en français"),
    ("Fresh FR", "Ruth Kadiri film complet français"),
    ("Fresh FR", "Maurice Sam film complet en français"),
    ("Fresh FR", "film complet français Afrique 2026"),
]

FRENCH_MIN_SECONDS = 40 * 60
FRENCH_KEEP_PER_QUERY = 6
FRENCH_FLOOR = 12

# -----------------------------------------------------------
# CAMEROON VAULT — the 237 scene: official Cameroonian studio
# and producer channels (CameroonCINEMA, ML PRODUCTION237,
# G-Classconnect, WOURI TV, MC PRODUCTION, CINAF, ESECK ONE
# WORLD, Johanssen Studios, B&D PRODUCTION). Romance is the
# headline genre — hunts below lean on it.
# -----------------------------------------------------------
CAMEROON_CHANNELS = [
    ("CameroonCINEMA",     "https://www.youtube.com/channel/UCypjtGYPrTLYwdj1x_NCPOQ/videos", "cameroon cinema", 18),
    ("ESECK ONE WORLD",    "https://www.youtube.com/channel/UCrhtVm4UVow6nm5MstAccow/videos", "eseck",           18),
    ("ML PRODUCTION237",   "https://www.youtube.com/channel/UC4QLLUB-guLINktobGOx8vw/videos", "ml production",   18),
    ("Johanssen Studios",  "https://www.youtube.com/channel/UC2YUGxCcGlz34YrcopvibKQ/videos", "johanssen",       18),
    ("B&D PRODUCTION 237", "https://www.youtube.com/channel/UCXQRmwTFMgbzZZ4sKVunOnA/videos", "production 237",  18),
    ("G-Classconnect TV",  "https://www.youtube.com/channel/UC5wfJElPYOEWfVx3D7Lr_bg/videos", "g-classconnect",  18),
    ("WOURI TV",           "https://www.youtube.com/channel/UCXgH8b-OtytfZ3vLQom6OXQ/videos", "wouri",           18),
    ("MC PRODUCTION",      "https://www.youtube.com/channel/UCshncHwxuSccAaCm_T-NvBQ/videos", "mc production",   18),
    ("CINAF",              "https://www.youtube.com/channel/UCYrsKRFbjCwYOSUNKQxhJjA/videos", "cinaf",           18),
]

CAMEROON_AUTHOR_KEYWORDS = [c[2] for c in CAMEROON_CHANNELS]

CAMEROON_QUERIES = [
    ("Cameroon Romance", "Cameroon romance movie full"),
    ("Cameroon Romance", "Cameroonian romance full movie"),
    ("Cameroon Romance", "film camerounais romance complet"),
    ("Cameroon Movies",  "Cameroonian movie full English"),
    ("Cameroon Movies",  "latest Cameroon movie 2026 full"),
    ("Cameroon Movies",  "film camerounais complet"),
    ("Cameroon Movies",  "Cameroon film 2026 full"),
    ("Cameroon Movies",  "Cameroon cinema film complet"),
    ("Cameroon Movies",  "Douala movie full"),
    ("Cameroon Movies",  "Bamenda movie full"),
]

CAM_MIN_SECONDS = 35 * 60
CAM_KEEP_PER_QUERY = 6
CAM_FLOOR = 10


def build_yt_vault(out_name, channels, queries, min_seconds, floor,
                   keep_per_query, phase=None, merge=False):
    """Generic channel+search vault builder (French, Cameroon, …).
    phase: None (full), "channels" or "queries". merge: fold into the
    existing catalog instead of replacing it (dedupe by videoId)."""
    out_path = os.path.join(REPO, "src", "data", out_name)
    old_n = 0
    old_items = []
    if os.path.exists(out_path):
        try:
            old_items = json.load(open(out_path, encoding="utf-8"))
            old_n = len(old_items)
        except Exception:
            old_items, old_n = [], 0
    print(f"== {out_name} (old catalog: {old_n}) "
          f"phase={phase or 'full'} merge={merge}", flush=True)
    if merge:
        items, seen = list(old_items), {m.get("videoId") for m in old_items}
    else:
        items, seen = [], set()

    keywords = [c[2] for c in channels]

    def ok_author(oe):
        if not oe:
            return None
        author = (oe.get("author_name") or "").lower()
        for kw in keywords:
            if kw in author:
                return oe.get("author_name", "")
        return None

    def add(vid, title, studio, author):
        if not vid or vid in seen:
            return
        seen.add(vid)
        items.append({
            "videoId": vid,
            "title": title,
            "studio": studio,
            "author": author,
            "thumb": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
        })

    if phase in (None, "channels"):
        for label, url, author_kw, keep in channels:
            raw = channel_videos(url, 2)
            cands, ids = [], set()
            for it in raw:
                if it["id"] in ids:
                    continue
                ids.add(it["id"])
                if dur_seconds(it["len"]) < min_seconds:
                    continue
                cands.append(it)
            kept, i = 0, 0
            while kept < keep and i < len(cands):
                chunk = cands[i:i + 20]
                i += 20
                checked = oembed_authors([c["id"] for c in chunk])
                for it in chunk:
                    if kept >= keep:
                        break
                    author = ok_author(checked.get(it["id"]))
                    if not author or author_kw.lower() not in author.lower():
                        continue
                    add(it["id"], it["title"], label, author)
                    kept += 1
            print(f"  [{label}] raw={len(raw)} cands={len(cands)} kept={kept}", flush=True)

    if phase in (None, "queries"):
        import urllib.parse
        for group, q in queries:
            url = ("https://www.youtube.com/results?search_query="
                   + urllib.parse.quote(q) + "&sp=EgIYAg%253D%253D&hl=en")
            data = parse_ytinitial(fetch_yt(url))
            if not data:
                print(f"  [{out_name}:{q}] FAILED parse", file=sys.stderr)
                continue
            raw = []
            walk(data, raw)
            cands, ids = [], set()
            for it in raw:
                if it["id"] in ids:
                    continue
                ids.add(it["id"])
                if it["id"] in seen:
                    continue
                if dur_seconds(it["len"]) < min_seconds:
                    continue
                ch_name = (it.get("ch") or "").lower()
                if ch_name and not any(kw in ch_name for kw in keywords):
                    continue
                cands.append(it)
            if not cands:
                print(f"  [{out_name}:{q}] 0 candidates", flush=True)
                continue
            kept, i = 0, 0
            while kept < keep_per_query and i < len(cands):
                chunk = cands[i:i + 16]
                i += 16
                checked = oembed_authors([c["id"] for c in chunk])
                for it in chunk:
                    if kept >= keep_per_query:
                        break
                    author = ok_author(checked.get(it["id"]))
                    if not author:
                        continue
                    add(it["id"], it["title"], author, author)
                    kept += 1
            print(f"  [{out_name}:{q}] kept={kept}", flush=True)

    if len(items) < floor:
        print(f"  !! {out_name} harvest too small ({len(items)} < floor "
              f"{floor}) — KEEPING old catalog untouched", file=sys.stderr)
        return False
    _save_action(out_path, items)
    print(f"  wrote {len(items)} -> {out_path}")
    return True


def build_french(phase=None, merge=False):
    return build_yt_vault("french.json", FRENCH_CHANNELS, FRENCH_QUERIES,
                          FRENCH_MIN_SECONDS, FRENCH_FLOOR, FRENCH_KEEP_PER_QUERY,
                          phase=phase, merge=merge)


def build_cameroon(phase=None, merge=False):
    return build_yt_vault("cameroon.json", CAMEROON_CHANNELS, CAMEROON_QUERIES,
                          CAM_MIN_SECONDS, CAM_FLOOR, CAM_KEEP_PER_QUERY,
                          phase=phase, merge=merge)


if __name__ == "__main__":
    if "--french-queries" in sys.argv:
        sys.exit(0 if build_french("queries", merge="--merge" in sys.argv) else 1)
    if "--french-channels" in sys.argv:
        sys.exit(0 if build_french("channels", merge="--merge" in sys.argv) else 1)
    if "--french" in sys.argv:
        sys.exit(0 if build_french() else 1)
    if "--cameroon-queries" in sys.argv:
        sys.exit(0 if build_cameroon("queries", merge="--merge" in sys.argv) else 1)
    if "--cameroon-channels" in sys.argv:
        sys.exit(0 if build_cameroon("channels", merge="--merge" in sys.argv) else 1)
    if "--cameroon" in sys.argv:
        sys.exit(0 if build_cameroon() else 1)
    if "--nolly-queries" in sys.argv:
        sys.exit(0 if build_nollywood("queries", merge="--merge" in sys.argv) else 1)
    if "--nolly-channels" in sys.argv:
        sys.exit(0 if build_nollywood("channels", merge="--merge" in sys.argv) else 1)
    if "--classics" in sys.argv:
        sys.exit(0 if build_classics() else 1)
    if "--classics-channels" in sys.argv:
        sys.exit(0 if build_classics("channels", merge="--merge" in sys.argv) else 1)
    if "--classics-queries" in sys.argv:
        sys.exit(0 if build_classics("queries", merge="--merge" in sys.argv) else 1)
    if "--action-channels2" in sys.argv:
        sys.exit(0 if build_action("channels2", merge="--merge" in sys.argv) else 1)
    if "--action-channels" in sys.argv:
        sys.exit(0 if build_action("channels", merge="--merge" in sys.argv) else 1)
    if "--action-queries" in sys.argv:
        sys.exit(0 if build_action("queries", merge="--merge" in sys.argv) else 1)
    if "--action" in sys.argv:
        sys.exit(0 if build_action() else 1)
    ok = build_classics()
    main_ok = True
    try:
        main()
    except SystemExit as e:
        main_ok = e.code == 0
    # --no-action: skip the action vault entirely (the daily workflow
    # refreshes it in separate --merge phases instead, so a full
    # re-harvest never risks shrinking the catalog or timing out)
    if "--no-action" in sys.argv:
        sys.exit(0 if (ok and main_ok) else 1)
    act_ok = build_action()
    sys.exit(0 if (ok and main_ok and act_ok) else 1)
