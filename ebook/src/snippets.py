"""
snippets.py - Mengambil potongan kode ASLI dari file proyek untuk ebook.
Dengan cara ini kode di ebook tidak pernah "basi" atau salah ketik.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent

# id: (file, pola_awal, pola_akhir, lewati, sertakan_baris_akhir)
SNIPPETS = {
    "config":    ("web/js/game.js", r"^const CONFIG = ", r"^\};", 0, True),
    "state":     ("web/js/game.js", r"^const state = ", r"^\};", 0, True),
    "show":      ("web/js/game.js", r"^/\*\* Menampilkan satu layar", r"^\}", 0, True),
    "startgame": ("web/js/game.js", r"^function startGame", r"^\}", 0, True),
    "render_q":  ("web/js/game.js", r"^function renderQuestion", r"^\}", 0, True),
    "answer_q":  ("web/js/game.js", r"^function answerQuiz", r"^\}", 0, True),
    "judge":     ("web/js/game.js", r"^ \* Menilai satu jawaban", r"^\}", 0, True),
    "timer":     ("web/js/game.js", r"^function startTimer", r"^\}", 0, True),
    "highlight": ("web/js/game.js", r"^/\*\* Mengubah satu baris kode", r"^\}", 0, True),
    "pickline":  ("web/js/game.js", r"^function pickLine", r"^\}", 0, True),
    "srcdoc":    ("web/js/game.js", r"^/\*\* Menyisipkan HOOK", r"^\}", 0, True),
    "labmsg":    ("web/js/game.js", r"^/\*\* Pesan dari iframe", r"^\}", 0, True),
    "fixlab":    ("web/js/game.js", r"^function fixLab", r"^\}", 0, True),
    "tone":      ("web/js/sound.js", r"^  /\*\* Satu nada", r"^  \}", 0, True),
    "sfx":       ("web/js/sound.js", r"^  const SFX = ", r"^  \};", 0, True),
    "burst":     ("web/js/effects.js", r"^ \* Ledakan partikel dari titik", r"^\}", 0, True),
    "playclass": ("web/js/effects.js", r"^ \* Memutar animasi CSS sesaat", r"^\}", 0, True),
    "countup":   ("web/js/effects.js", r"^/\*\* Angka berputar", r"^\}", 0, True),
    "mascot":    ("web/js/effects.js", r"^const mascot = ", r"^\};", 0, True),
    "py_glitch": ("python/quiz_cli.py", r"^def glitch", r"^def animasi_bug", 0, False),
    "py_run":    ("python/bug_runner.py", r"^def jalankan", r"^def pesan_error", 0, False),
    "py_suara":  ("python/suara.py", r"^def bunyi", r"^\Z", 0, True),
    "build":     ("tools/build.py", r"^def lab_source", r"^def write_labs", 0, False),
    "css_glitch":("web/css/style.css", r'^/\* Efek "glitch"', r"^\}", 0, True),
    "css_btn":   ("web/css/style.css", r"^/\* Tombol utama", r"^\.btn\.ghost:active", 0, True),
    "css_hidden":("web/css/style.css", r"^/\* Atribut \[hidden\]", r"^\[hidden\]", 0, True),
    "css_mascot":("web/css/style.css", r"^\.mascot \{", r"^\.bubble\.on", 0, True),
    "html_quiz": ("web/index.html", r"^    <!-- ===== LAYAR 2: KUIS", r"^    </section>", 0, True),
    "html_audio":("web/index.html", r"^  <!-- Maskot serangga", r"^  </div>\s*$", 1, True),
}

def grab(sid):
    file, start, end, skip, incl = SNIPPETS[sid]
    lines = (ROOT / file).read_text(encoding="utf-8").splitlines()
    # cari awal
    i0 = next((i for i, l in enumerate(lines) if re.search(start, l)), None)
    if i0 is None:
        raise ValueError(f"awal tidak ditemukan: {sid}")
    if end == r"^\Z":
        i1 = len(lines) - 1
    else:
        seen = 0; i1 = None
        for j in range(i0 + (1 if incl else 0), len(lines)):
            if re.search(end, lines[j]):
                if seen == skip:
                    i1 = j if incl else j - 1
                    break
                seen += 1
        if i1 is None:
            raise ValueError(f"akhir tidak ditemukan: {sid}")
    # Jika awalnya di tengah komentar blok, mundur ke baris pembuka "/**"
    while lines[i0].startswith(" *"):
        i0 -= 1
    chunk = lines[i0:i1 + 1]
    while chunk and not chunk[-1].strip():
        chunk.pop()
    return chunk, file

if __name__ == "__main__":
    for sid in SNIPPETS:
        chunk, file = grab(sid)
        print(f"\n##### {sid}  ({file}, {len(chunk)} baris)")
        for n, l in enumerate(chunk, 1):
            print(f"{n:>3} {l}")
