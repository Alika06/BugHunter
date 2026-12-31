#!/usr/bin/env python3
"""
bug_runner.py - "Bioskop error": menjalankan proyek Python yang rusak dan
menampilkan errornya dengan animasi, langkah demi langkah.

Alur untuk setiap file di bug_lab/:
    1. Jalankan file rusak memakai subprocess (proses Python terpisah).
    2. Tangkap pesan error (stderr) tanpa membuat program ini ikut crash.
    3. Cari nomor baris penyebab dari teks traceback (regex).
    4. Tampilkan kode dengan baris bermasalah disorot + penjelasan.
    5. Jalankan versi perbaikan di bug_lab/fixed/ dan bandingkan hasilnya.

Cara menjalankan (dari folder utama proyek):
    python python/bug_runner.py            -> interaktif (Enter untuk lanjut)
    python python/bug_runner.py --auto     -> jalan sendiri, cocok untuk demo
    python python/bug_runner.py --cepat    -> tanpa animasi
"""
import argparse
import os
import re
import subprocess
import sys
import time
from pathlib import Path

import suara                     # efek suara (lihat suara.py)
from suara import bunyi

BASE = Path(__file__).resolve().parent / "bug_lab"

RESET, BOLD, DIM = "\033[0m", "\033[1m", "\033[2m"
MERAH, HIJAU, KUNING, CYAN = "\033[91m", "\033[92m", "\033[93m", "\033[96m"
BG_MERAH = "\033[41m"

# Catatan pelajaran untuk tiap file. Jenis "error" = program berhenti dengan
# pesan; jenis "logika" = program jalan mulus tapi hasilnya salah.
LAB = [
    {"file": "01_indentasi_error.py", "jenis": "error",
     "judul": "IndentationError: blok tanpa indentasi",
     "pelajaran": "Isi fungsi harus menjorok (4 spasi). Di Python, indentasi adalah sintaks."},
    {"file": "02_type_error.py", "jenis": "error",
     "judul": "TypeError: teks + angka",
     "pelajaran": "Python tidak menyambung str dan int otomatis. Pakai str(umur) atau f-string."},
    {"file": "03_index_error.py", "jenis": "error",
     "judul": "IndexError: melewati batas list",
     "pelajaran": "List 3 elemen hanya punya indeks 0-2. Pakai range(len(daftar))."},
    {"file": "04_key_error.py", "jenis": "error",
     "judul": "KeyError: kunci dictionary salah ketik",
     "pelajaran": "Kunci harus persis sama. Untuk aman, pakai dict.get('kunci', 'bawaan')."},
    {"file": "05_logika_salah.py", "jenis": "logika",
     "judul": "Bug logika: hasil salah tanpa error",
     "harapan": "Rata-rata: 80.0",
     "pelajaran": "Pembagian dikerjakan sebelum penjumlahan. Gunakan sum(nilai) / len(nilai)."},
]

CEPAT = False
AUTO = False


# ---------------------------------------------------------------
# Fungsi bantu tampilan
# ---------------------------------------------------------------
def warna(teks, kode):
    return f"{kode}{teks}{RESET}"


def jeda(detik):
    if not CEPAT:
        time.sleep(detik)


def ketik(teks, kode="", kecepatan=0.012):
    for h in teks:
        print(kode + h + (RESET if kode else ""), end="", flush=True)
        jeda(kecepatan)
    print()


def spinner(pesan, detik=0.9):
    """Animasi putar | / - \\ selama beberapa saat."""
    if CEPAT:
        print(pesan)
        return
    frame = "|/-\\"
    akhir = time.time() + detik
    i = 0
    while time.time() < akhir:
        print(f"\r  {warna(frame[i % 4], KUNING)} {pesan}", end="", flush=True)
        time.sleep(0.08)
        i += 1
    print(f"\r  {warna('*', HIJAU)} {pesan}")


def glitch(teks, putaran=8):
    """Teks error 'bergetar' dengan simbol acak sebelum tampil utuh."""
    import random
    if CEPAT:
        print("  " + warna(teks, MERAH))
        return
    simbol = "#@%&$?!*<>/\\|"
    for _ in range(putaran):
        rusak = "".join(random.choice(simbol) if h != " " and random.random() < 0.3 else h for h in teks)
        print("\r  " + warna(rusak, MERAH), end="", flush=True)
        time.sleep(0.05)
    print("\r  " + warna(teks, MERAH) + "   ")


def tunggu(pesan):
    if AUTO:
        jeda(0.6)
        return
    try:
        input(warna(f"\n  {pesan} ", DIM))
    except (EOFError, KeyboardInterrupt):
        print()
        sys.exit(0)


def cetak_kode(path, tandai=None, warna_tanda=BG_MERAH):
    """Cetak isi file dengan nomor baris; baris `tandai` disorot."""
    for i, baris in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        if i == tandai:
            print("  " + warna(f"{i:>2} | {baris}  <-- di sini", warna_tanda))
        else:
            print("  " + warna(f"{i:>2} |", DIM) + f" {baris}")
        jeda(0.04)


# ---------------------------------------------------------------
# Inti: menjalankan file dan membaca hasilnya
# ---------------------------------------------------------------
def jalankan(path):
    """
    Menjalankan file Python di proses terpisah.
    Mengembalikan objek hasil dengan .returncode, .stdout, .stderr.
    timeout=5 mencegah program macet selamanya jika ada loop tak berujung.
    """
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    return subprocess.run(
        [sys.executable, str(path)],
        capture_output=True, text=True, timeout=5, env=env,
    )


def cari_baris_error(stderr, nama_file):
    """
    Traceback berisi potongan seperti:  File "/.../03_index_error.py", line 6, in <module>
    Kita ambil nomor baris TERAKHIR yang menyebut file kita.
    """
    cocok = re.findall(rf'File ".*?{re.escape(nama_file)}", line (\d+)', stderr)
    return int(cocok[-1]) if cocok else None


def pesan_error(stderr):
    """Baris terakhir traceback adalah ringkasan errornya."""
    baris = [b for b in stderr.strip().splitlines() if b.strip()]
    return baris[-1] if baris else "(tidak ada pesan)"


def mainkan(nomor, total, item):
    rusak = BASE / item["file"]
    benar = BASE / "fixed" / item["file"]

    print()
    print(warna("=" * 60, DIM))
    print(warna(f" Bug {nomor}/{total}  {item['judul']}", BOLD + KUNING))
    print(warna("=" * 60, DIM))

    print(warna("\n  Kode rusak:", CYAN))
    cetak_kode(rusak)
    tunggu("Tekan Enter untuk menjalankan kode ini...")

    spinner(f"python {item['file']}")
    hasil = jalankan(rusak)

    if hasil.returncode != 0:
        # --- Jenis 1: program berhenti dengan error ---
        print()
        bunyi("error")
        glitch("PROGRAM BERHENTI!")
        baris_err = cari_baris_error(hasil.stderr, item["file"])
        ketik("  " + pesan_error(hasil.stderr), MERAH)
        if baris_err:
            print(warna(f"\n  Traceback menunjuk baris {baris_err}:", CYAN))
            cetak_kode(rusak, tandai=baris_err)
    else:
        # --- Jenis 2: berjalan mulus tapi hasilnya salah ---
        print(warna("\n  Program selesai tanpa error, keluarannya:", CYAN))
        for b in hasil.stdout.strip().splitlines():
            print("   " + b)
        if item.get("harapan"):
            bunyi("salah")
            glitch("Tapi hasilnya SALAH! Harapan: " + item["harapan"])
        print(warna("  Bug logika tidak diberitahu oleh Python. Kamu harus mengujinya sendiri.", DIM))

    print(warna(f"\n  Pelajaran: {item['pelajaran']}", KUNING))
    tunggu("Tekan Enter untuk melihat versi perbaikan...")

    spinner(f"python fixed/{item['file']}")
    hasil2 = jalankan(benar)
    if hasil2.returncode == 0:
        for b in hasil2.stdout.strip().splitlines():
            print("   " + warna(b, HIJAU))
        bunyi("sukses")
        print(warna("  Bug diperbaiki!", HIJAU))
    else:
        print(warna("  Versi perbaikan masih error: " + pesan_error(hasil2.stderr), MERAH))


def main():
    global CEPAT, AUTO
    parser = argparse.ArgumentParser(description="Animasi proyek Python yang error")
    parser.add_argument("--auto", action="store_true", help="tanpa menunggu Enter")
    parser.add_argument("--cepat", action="store_true", help="tanpa animasi")
    parser.add_argument("--senyap", action="store_true", help="tanpa suara")
    args = parser.parse_args()
    CEPAT, AUTO = args.cepat, args.auto
    suara.AKTIF = not args.senyap
    if os.name == "nt":
        os.system("")           # aktifkan warna ANSI di Windows

    print(warna("\n  BUG RUNNER - lihat error Python beraksi\n", BOLD + KUNING))
    for i, item in enumerate(LAB, start=1):
        mainkan(i, len(LAB), item)
    print(warna("\n  Selesai. Sekarang coba sendiri: buka file di bug_lab/, jalankan, lalu perbaiki!\n", BOLD))


if __name__ == "__main__":
    main()
