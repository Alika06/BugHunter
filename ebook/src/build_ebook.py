"""
build_ebook.py - Merakit ebook.html (satu file, bisa dibuka offline).

Bahan yang digabung:
  ebook.css + CSS efek asli dari game     -> <style>
  body1.html + body2.html                 -> isi buku
  effects.js + sound.js (kode ASLI game)  -> demo gerak & suara di buku
  potongan kode asli (snippets.py) + penjelasan (walks.py) -> walkthrough
  data soal bug & lab dari game-data.json -> mini bug hunt & tab lab
  app.js                                  -> semua komponen interaktif

Cara pakai (dari folder utama proyek):
    python ebook/src/build_ebook.py
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))

from snippets import grab          # noqa: E402
from walks import WALKS            # noqa: E402


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def build_walks():
    """Gabungkan potongan kode asli + langkah penjelasan, sekaligus validasi nomor baris."""
    out = {}
    for wid, (lang, title, steps) in WALKS.items():
        code, file = grab(wid)
        total = len(code)
        for a, b, _ in steps:
            if not (1 <= a <= b <= total):
                raise ValueError(f"Walk '{wid}': langkah ({a},{b}) di luar {total} baris")
        out[wid] = {"lang": lang, "title": title, "file": file, "code": code,
                    "steps": [list(s) for s in steps]}
    return out


def extract_game_css():
    """Ambil bagian 8 dan seterusnya dari style.css (efek, maskot, animasi)."""
    css = read("web/css/style.css")
    idx = css.index("/* ---------- 8. EFEK & ANIMASI ---------- */")
    return css[idx:]


def extract_highlighter():
    """Ambil pewarna kode (RULES + highlight) langsung dari game.js."""
    js = read("web/js/game.js")
    a = js.index("/* ---------- 3. PENYOROT KODE ---------- */")
    b = js.index("/* ---------- 4. LAYAR, HUD, TIMER, SKOR ---------- */")
    return js[a:b]


def safe_json(obj):
    """JSON aman ditanam di <script>: hindari urutan '</' yang bisa menutup tag."""
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


def main():
    data = json.loads(read("data/game-data.json"))
    walks = build_walks()
    labs = [{"id": l["id"], "title": l["title"], "symptom": l["symptom"],
             "why": l["why"], "lines": l["lines"]} for l in data["labs"]]

    body = read("ebook/src/body1.html") + read("ebook/src/body2.html")
    css = read("ebook/src/ebook.css") + "\n\n/* ===== CSS efek asli dari game ===== */\n" + extract_game_css()

    scripts = [
        ("effects.js (asli)", read("web/js/effects.js")),
        ("sound.js (asli)", read("web/js/sound.js")),
        ("data", f"const WALKS = {safe_json(walks)};\nconst LABS_DATA = {safe_json(labs)};\nconst HUNTS = {safe_json(data['hunt'])};"),
        ("highlight dari game.js", "'use strict';\n" + extract_highlighter()),
        ("app.js (ebook)", read("ebook/src/app.js")),
    ]
    script_html = "\n".join(f"<script>/* {name} */\n{code}\n</script>" for name, code in scripts)

    html = f"""<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bug Hunter | Ebook Interaktif</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<style>
{css}
</style>
</head>
<body>
{body}
{script_html}
</body>
</html>
"""
    out = ROOT / "ebook" / "ebook.html"
    out.write_text(html, encoding="utf-8")
    print(f"dibuat: {out.relative_to(ROOT)}  ({len(html)/1024:.0f} KB, {len(walks)} walkthrough)")


if __name__ == "__main__":
    main()
