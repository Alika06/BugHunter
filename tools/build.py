"""
build.py - "Pabrik" kecil untuk proyek Bug Hunter.

Kenapa ada file ini?
  Data game (soal kuis, soal bug, isi lab) hanya kita tulis SEKALI di
  data/game-data.json. Skrip ini membuat turunannya:

    data/game-data.json  --->  web/js/data.js               (dibaca game web)
                         --->  bug-lab/web/<lab>/broken.html (versi rusak)
                         --->  bug-lab/web/<lab>/fixed.html  (versi benar)

  Versi Python (python/quiz_cli.py) membaca JSON yang sama secara langsung.
  Prinsipnya disebut "single source of truth": ubah di satu tempat,
  semua versi ikut berubah.

Cara pakai (dari folder utama proyek):
    python tools/build.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "data" / "game-data.json"


def load_data():
    with open(DATA_FILE, encoding="utf-8") as f:
        return json.load(f)


def write_data_js(data):
    """Bungkus JSON menjadi variabel JavaScript global GAME_DATA."""
    target = ROOT / "web" / "js" / "data.js"
    header = (
        "/* FILE INI DIHASILKAN OTOMATIS oleh tools/build.py\n"
        "   Jangan diedit manual. Ubah data/game-data.json lalu jalankan:\n"
        "   python tools/build.py */\n"
    )
    body = "const GAME_DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n"
    target.write_text(header + body, encoding="utf-8")
    print("dibuat:", target.relative_to(ROOT))


def lab_source(lab, fixed):
    """Gabungkan baris-baris lab menjadi satu dokumen HTML."""
    lines = []
    for row in lab["lines"]:
        # Baris yang punya kunci "fix" diganti saat versi perbaikan.
        lines.append(row["fix"] if fixed and "fix" in row else row["t"])
    return "\n".join(lines) + "\n"


def write_labs(data):
    for number, lab in enumerate(data["labs"], start=1):
        folder = ROOT / "bug-lab" / "web" / f"lab{number}-{lab['id']}"
        folder.mkdir(parents=True, exist_ok=True)
        (folder / "broken.html").write_text(lab_source(lab, fixed=False), encoding="utf-8")
        (folder / "fixed.html").write_text(lab_source(lab, fixed=True), encoding="utf-8")
        note = (
            f"Lab {number}: {lab['title']}\n\n"
            f"Gejala : {lab['symptom']}\n"
            f"Coba   : {lab['tryit']}\n\n"
            f"Penyebab & pelajaran:\n{lab['why'].replace('`', '')}\n"
        )
        (folder / "CATATAN.txt").write_text(note, encoding="utf-8")
        print("dibuat:", folder.relative_to(ROOT))


if __name__ == "__main__":
    game_data = load_data()
    write_data_js(game_data)
    write_labs(game_data)
    print("Selesai.")
