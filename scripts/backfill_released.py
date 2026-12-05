#!/usr/bin/env python3
"""One-off: stamp releasedOn on books that were not on the shelf before
this week (everything that enters the Library in this drop). Uses the
pre-week index (35d9758) as the baseline. Weekly drops normally get this
stamp from book_pipeline.py itself (first_pull detection)."""
import json
import subprocess
from datetime import date
from pathlib import Path

BASE = "src/data/books"
today = date.today().isoformat()
pre = json.loads(subprocess.run(
    ["git", "show", "35d9758:" + BASE + "/index.json"],
    capture_output=True, text=True).stdout)
before = {b["slug"] for b in pre["books"]}

idx_path = Path(BASE) / "index.json"
idx = json.loads(idx_path.read_text(encoding="utf-8"))
fresh = [b for b in idx["books"] if b["slug"] not in before]
for b in fresh:
    b["releasedOn"] = today
idx_path.write_text(json.dumps(idx, ensure_ascii=False, indent=1), encoding="utf-8")

for b in fresh:
    p = Path(BASE) / f"{b['slug']}.json"
    if p.exists():
        book = json.loads(p.read_text(encoding="utf-8"))
        book["releasedOn"] = today
        p.write_text(json.dumps(book, ensure_ascii=False), encoding="utf-8")
print("stamped", len(fresh), "fresh arrivals:", sorted(b["slug"] for b in fresh))
