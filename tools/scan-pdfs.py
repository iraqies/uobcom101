#!/usr/bin/env python3
"""Register every PDF under pdfs/ on the Lectures tab (no conversion: the browser renders them).

Folder layout:   pdfs/<Subject folder>/<Lecture file>.pdf     e.g. pdfs/HSF - Anatomy/Lecture 1.pdf
Run:             python3 tools/scan-pdfs.py
Needs `pdfinfo` (poppler) to read page counts. Existing video/sync settings are kept.
Add a video later by editing lectures/index.js, or: --video "pdfs/HSF - Anatomy/Lecture 1.pdf=https://youtu.be/ID"
"""
import argparse, hashlib, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / "lectures" / "index.js"
PDFS = ROOT / "pdfs"

def load():
    if not INDEX.exists(): return []
    t = INDEX.read_text(encoding="utf-8")
    return json.loads(t[t.index("=") + 1 : t.rindex(";")])

def pid(path):  # same hash as lectures.js (UTF-16 code units, djb2)
    h = 5381
    b = path.encode("utf-16-le")
    for i in range(0, len(b), 2):
        h = ((h << 5) + h + int.from_bytes(b[i:i+2], "little")) & 0xFFFFFFFF
    s = ""
    while True:
        s = "0123456789abcdefghijklmnopqrstuvwxyz"[h % 36] + s; h //= 36
        if not h: break
    return "p" + s

def gitsha(data): return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()[:8]

def nat(p): return [int(x) if x.isdigit() else x.lower() for x in re.split(r"(\d+)", str(p))]

def yt_id(v):
    m = re.search(r"(?:v=|youtu\.be/|embed/|shorts/)([\w-]{11})", v)
    return m.group(1) if m else (v if re.fullmatch(r"[\w-]{11}", v) else None)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--video", action="append", default=[])
    a = ap.parse_args()
    old = {x.get("pdf"): x for x in load() if x.get("pdf")}
    keep = [x for x in load() if not x.get("pdf")]
    out = []
    for f in sorted(PDFS.rglob("*.pdf"), key=nat):
        rel = f.relative_to(ROOT).as_posix()
        info = subprocess.run(["pdfinfo", str(f)], capture_output=True, text=True).stdout
        pages = int(re.search(r"Pages:\s+(\d+)", info).group(1))
        sz = re.search(r"Page size:\s+([\d.]+) x ([\d.]+)", info)
        e = dict(old.get(rel, {}))
        sub = " / ".join(f.parent.relative_to(PDFS).parts) or "Lectures"
        e.update({"id": pid(rel), "subject": sub, "title": f.stem.replace("_", " "), "slides": pages,
                  "aspect": f"{round(float(sz.group(1)))}/{round(float(sz.group(2)))}" if sz else "16/9",
                  "pdf": rel, "v": gitsha(f.read_bytes())})
        out.append(e)
    for spec in a.video:
        path, url = spec.rsplit("=", 1)
        for e in out:
            if e["pdf"] == path:
                v = yt_id(url) or sys.exit("bad YouTube link")
                e["video"] = v
        else: pass
    body = json.dumps(keep + out, ensure_ascii=False, indent=1)
    INDEX.write_text("window.LECTURES = " + body + ";\n", encoding="utf-8")
    print(f"{len(out)} PDF lecture(s) registered")
    for e in out: print(" ", e["subject"], "|", e["title"], "|", e["slides"], "pages")

main()
