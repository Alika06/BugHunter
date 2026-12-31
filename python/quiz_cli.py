#!/usr/bin/env python3
"""
quiz_cli.py - Bug Hunter versi TERMINAL (Python)

Membaca data yang SAMA dengan versi web (data/game-data.json), jadi soal
yang kamu tambah di satu tempat muncul di kedua versi.

Cara menjalankan (dari folder utama proyek):
    python python/quiz_cli.py              -> menu pilihan
    python python/quiz_cli.py --mode kuis  -> langsung kuis
    python python/quiz_cli.py --mode bug   -> langsung buru bug
    python python/quiz_cli.py --cepat      -> tanpa animasi (terminal lambat)

Konsep Python yang dipakai di sini:
    json, random, pathlib, fungsi, f-string, try/except, argparse,
    animasi terminal (\\r), dan efek suara (lihat suara.py).
"""
import argparse
import json
import os
import random
import re
import sys
import time
from pathlib import Path

import suara                     # efek suara (lihat suara.py)
from suara import bunyi

# ---------------------------------------------------------------
# 1. KONFIGURASI
# ---------------------------------------------------------------
DATA_FILE = Path(__file__).resolve().parent.parent / "data" / "game-data.json"

JUMLAH_SOAL = {"kuis": 10, "bug": 6}
NYAWA_AWAL = 3
POIN_DASAR = 100
BONUS_KOMBO = 25
BONUS_CEPAT = 4          # poin per detik yang "dihemat" (batas 20 detik)

# Kode warna ANSI: teks di terminal bisa diwarnai dengan urutan escape khusus.
RESET, BOLD, DIM = "\033[0m", "\033[1m", "\033[2m"
MERAH, HIJAU, KUNING, BIRU, CYAN = "\033[91m", "\033[92m", "\033[93m", "\033[94m", "\033[96m"
BG_MERAH = "\033[41m"

CEPAT = False            # diubah oleh opsi --cepat


# ---------------------------------------------------------------
# 2. FUNGSI BANTU TAMPILAN
# ---------------------------------------------------------------
def aktifkan_warna_windows():
    """Di Windows lama, perintah kosong ini 'membangunkan' dukungan warna ANSI."""
    if os.name == "nt":
        os.system("")


def warna(teks, kode):
    return f"{kode}{teks}{RESET}"


def kode_inline(teks):
    """Ubah `kode` (di antara backtick) menjadi teks berwarna cyan."""
    return re.sub(r"`([^`]+)`", lambda m: warna(m.group(1), CYAN), teks)


def ketik(teks, jeda=0.015, akhir="\n"):
    """Efek mesin ketik: cetak huruf satu per satu."""
    if CEPAT:
        print(teks, end=akhir)
        return
    for huruf in teks:
        print(huruf, end="", flush=True)   # flush=True: tampilkan SEKARANG, jangan ditahan
        time.sleep(jeda)
    print(end=akhir)


def glitch(teks, kode=MERAH, putaran=7):
    """Efek 'error rusak': huruf acak berganti simbol, lalu teks asli muncul."""
    if CEPAT:
        print(warna(teks, kode))
        return
    simbol = "#@%&$?!*<>/\\|"
    for _ in range(putaran):
        rusak = "".join(random.choice(simbol) if h != " " and random.random() < 0.28 else h for h in teks)
        print("\r" + warna(rusak, kode), end="", flush=True)   # \r = kembali ke awal baris
        time.sleep(0.06)
    print("\r" + warna(teks, kode) + " " * 4)


def animasi_bug(lebar=34):
    """Serangga kecil merayap dari kiri ke kanan, lalu... terlindas."""
    if CEPAT:
        return
    for pos in range(lebar):
        print("\r" + " " * pos + warna("(o)=", KUNING) + " " * (lebar - pos), end="", flush=True)
        time.sleep(0.025)
    print("\r" + " " * lebar + warna("  *splat*", MERAH))


def garis(panjang=54):
    print(warna("-" * panjang, DIM))


def tanya(prompt, pilihan_valid):
    """Meminta input sampai pengguna mengetik salah satu dari pilihan_valid."""
    while True:
        try:
            jawab = input(prompt).strip().lower()
        except (EOFError, KeyboardInterrupt):     # Ctrl+C / Ctrl+D
            print()
            sys.exit(0)
        if jawab in pilihan_valid:
            return jawab
        print(warna(f"  Pilihan tidak dikenal. Coba: {', '.join(pilihan_valid)}", DIM))


# ---------------------------------------------------------------
# 3. DATA
# ---------------------------------------------------------------
def muat_data():
    try:
        with open(DATA_FILE, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        sys.exit(f"File data tidak ditemukan: {DATA_FILE}\nPastikan folder proyek tidak dipindah-pindah.")


class Sesi:
    """Menyimpan 'state' satu permainan: skor, nyawa, kombo. (Padanan objek state di game.js)"""

    def __init__(self):
        self.skor = 0
        self.nyawa = NYAWA_AWAL
        self.kombo = 0
        self.kombo_terbaik = 0
        self.benar = 0

    def nilai(self, benar, detik=20.0):
        if benar:
            self.kombo += 1
            self.kombo_terbaik = max(self.kombo_terbaik, self.kombo)
            self.benar += 1
            hemat = max(0, 20 - int(detik))
            dapat = POIN_DASAR + hemat * BONUS_CEPAT + (self.kombo - 1) * BONUS_KOMBO
            self.skor += dapat
            return dapat
        self.kombo = 0
        self.nyawa -= 1
        return 0

    def status(self):
        hati = warna("♥ " * self.nyawa, MERAH) + warna("♥ " * (NYAWA_AWAL - self.nyawa), DIM)
        return f"Skor {warna(self.skor, KUNING)}   Kombo x{max(1, self.kombo)}   Nyawa {hati}"


# ---------------------------------------------------------------
# 4. MODE KUIS
# ---------------------------------------------------------------
def main_kuis(data, jumlah):
    sesi = Sesi()
    soal_terpilih = random.sample(data["quiz"], min(jumlah, len(data["quiz"])))

    for nomor, soal in enumerate(soal_terpilih, start=1):
        if sesi.nyawa <= 0:
            break
        print()
        garis()
        print(sesi.status())
        print(warna(f"[{soal['cat']}] Soal {nomor}/{len(soal_terpilih)}", KUNING))
        print(warna(kode_inline(soal["q"]), BOLD))

        # Acak urutan pilihan, tapi ingat mana yang benar (pasangan: teks, apakah_benar).
        urutan = list(enumerate(soal["opts"]))
        random.shuffle(urutan)
        huruf = "abcd"
        for i, (asli, teks) in enumerate(urutan):
            print(f"  {warna(huruf[i].upper(), KUNING)}. {kode_inline(teks)}")

        mulai = time.time()
        jawab = tanya("Jawabanmu (a/b/c/d): ", list(huruf[: len(urutan)]))
        detik = time.time() - mulai

        dipilih_asli = urutan[huruf.index(jawab)][0]
        benar = dipilih_asli == soal["ans"]
        dapat = sesi.nilai(benar, detik)

        if benar:
            bunyi("benar")
            print(warna(f"  Tepat! +{dapat} poin", HIJAU))
        else:
            benar_huruf = huruf[[a for a, _ in urutan].index(soal["ans"])].upper()
            bunyi("salah")
            glitch(f"  Belum tepat. Jawaban benar: {benar_huruf}")
        print("  " + kode_inline(soal["why"]))

    hasil(sesi, len(soal_terpilih), "kuis")


# ---------------------------------------------------------------
# 5. MODE BURU BUG
# ---------------------------------------------------------------
def tampilkan_kode(baris, tandai=None, ganti=None):
    """Cetak kode dengan nomor baris. `tandai` = nomor baris yang disorot merah."""
    for i, teks in enumerate(baris, start=1):
        isi = ganti if (ganti and i == tandai) else teks
        if i == tandai and not ganti:
            print(f"  {warna(f'{i:>2} | {isi}', BG_MERAH)}")
        elif i == tandai and ganti:
            print(f"  {warna(f'{i:>2} | {isi}', HIJAU)}")
        else:
            print(f"  {warna(f'{i:>2} |', DIM)} {isi}")


def main_bug(data, jumlah):
    sesi = Sesi()
    daftar = random.sample(data["hunt"], min(jumlah, len(data["hunt"])))

    for nomor, h in enumerate(daftar, start=1):
        if sesi.nyawa <= 0:
            break
        print()
        garis()
        print(sesi.status())
        print(warna(f"[{h['lang'].upper()}] Bug {nomor}/{len(daftar)}: {h['title']}", KUNING))
        tampilkan_kode(h["lines"])
        print(warna("  Ketik nomor baris yang salah, atau 'p' untuk petunjuk (-40 poin).", DIM))

        pakai_petunjuk = False
        mulai = time.time()
        valid = [str(i) for i in range(1, len(h["lines"]) + 1)] + ["p"]
        jawab = tanya("Baris bug: ", valid)
        if jawab == "p":
            pakai_petunjuk = True
            print(warna("  Petunjuk: " + h["hint"], KUNING))
            jawab = tanya("Baris bug: ", valid[:-1])
        detik = time.time() - mulai

        benar = int(jawab) == h["bug"]
        dapat = sesi.nilai(benar, detik)
        if benar and pakai_petunjuk:
            sesi.skor -= 40
            dapat -= 40

        print()
        if benar:
            bunyi("bug")
            animasi_bug()
            print(warna(f"  Bug tertangkap! +{dapat} poin", HIJAU))
        else:
            bunyi("salah")
            glitch("  Bukan baris itu.")
        ketik("  console> " + h["error"].removeprefix("Console: "), akhir="\n")
        print(warna("  Setelah diperbaiki:", DIM))
        tampilkan_kode(h["lines"], tandai=h["bug"], ganti=h["fix"])
        print("  " + kode_inline(h["why"]))

    hasil(sesi, len(daftar), "bug")


# ---------------------------------------------------------------
# 6. HASIL AKHIR
# ---------------------------------------------------------------
def hasil(sesi, total, mode):
    persen = round(sesi.benar / total * 100) if total else 0
    if persen >= 90:
        pangkat = "Bug Slayer"
    elif persen >= 70:
        pangkat = "Senior Debugger"
    elif persen >= 40:
        pangkat = "Junior Debugger"
    else:
        pangkat = "Trainee"

    bunyi("menang" if persen >= 70 else "kalah")
    print()
    garis()
    print(warna(f"  {pangkat}", BOLD + KUNING))
    print(f"  Skor {sesi.skor}   Benar {sesi.benar}/{total}   Kombo terbaik x{sesi.kombo_terbaik}")
    garis()

    # Simpan rekor ke file kecil di samping skrip ini.
    berkas = Path(__file__).resolve().parent / ".rekor.json"
    try:
        rekor = json.loads(berkas.read_text(encoding="utf-8")) if berkas.exists() else {}
        if sesi.skor > rekor.get(mode, 0):
            rekor[mode] = sesi.skor
            berkas.write_text(json.dumps(rekor), encoding="utf-8")
            print(warna("  Rekor baru!", HIJAU))
    except (OSError, ValueError):
        pass          # kalau gagal menyimpan, game tetap jalan


# ---------------------------------------------------------------
# 7. MENU UTAMA
# ---------------------------------------------------------------
def menu(data):
    while True:
        print()
        print(warna("  BUG HUNTER (terminal)", BOLD + KUNING))
        print("  1) Kuis IT")
        print("  2) Buru Bug")
        print("  q) Keluar")
        pilih = tanya("Pilih: ", ["1", "2", "q"])
        if pilih == "1":
            main_kuis(data, JUMLAH_SOAL["kuis"])
        elif pilih == "2":
            main_bug(data, JUMLAH_SOAL["bug"])
        else:
            print("Sampai jumpa, semoga bug-mu makin sedikit!")
            return


def main():
    global CEPAT
    parser = argparse.ArgumentParser(description="Bug Hunter versi terminal")
    parser.add_argument("--mode", choices=["kuis", "bug"], help="langsung mulai mode tertentu")
    parser.add_argument("--soal", type=int, help="jumlah soal (bawaan: kuis 10, bug 6)")
    parser.add_argument("--cepat", action="store_true", help="matikan animasi")
    parser.add_argument("--senyap", action="store_true", help="matikan suara")
    args = parser.parse_args()

    CEPAT = args.cepat
    suara.AKTIF = not args.senyap
    aktifkan_warna_windows()
    data = muat_data()

    if args.mode == "kuis":
        main_kuis(data, args.soal or JUMLAH_SOAL["kuis"])
    elif args.mode == "bug":
        main_bug(data, args.soal or JUMLAH_SOAL["bug"])
    else:
        menu(data)


# Blok ini hanya jalan jika file dijalankan langsung (bukan di-import).
if __name__ == "__main__":
    main()
