# Bug Hunter

Game belajar debugging (HTML, CSS, JavaScript, Python) lengkap dengan **suara** dan **animasi**,
plus ebook interaktif dan PowerPoint yang menjelaskan logika setiap bagian.

## Mulai dalam 1 menit

| Ingin... | Lakukan |
|---|---|
| Main game web | Ekstrak zip, buka `web/index.html` (klik dua kali) |
| Main game terminal | `python python/quiz_cli.py` |
| Lihat error Python dianimasikan | `python python/bug_runner.py` |
| Belajar logikanya | Buka `ebook/ebook.html` di browser |
| Presentasi | Buka `slides/BugHunter.pptx` |
| Latihan DevTools | Buka `bug-lab/web/lab1-.../broken.html`, tekan F12 |

> Di Mac/Linux, ganti `python` dengan `python3`.
> Python 3.9+ dibutuhkan (memakai `str.removeprefix`).

## Struktur folder

```
bug-hunter/
  data/game-data.json      Soal kuis, soal bug, isi lab (sumber data tunggal)
  web/                     Game versi browser
    index.html             Kerangka semua layar
    css/style.css          Tampilan dan animasi
    js/game.js             Logika game (state, skor, kuis, buru bug, lab)
    js/effects.js          Efek gerak: partikel, glitch, maskot, count-up
    js/sound.js            Suara dan musik (Web Audio API, tanpa file mp3)
    js/data.js             DIHASILKAN OTOMATIS dari game-data.json
  python/
    quiz_cli.py            Game terminal (kuis + buru bug)
    suara.py               Bunyi di terminal
    bug_runner.py          Menjalankan file rusak dengan animasi
    bug_lab/               5 file Python rusak (fixed/ = versi benar)
  bug-lab/web/             5 proyek web rusak (broken.html + fixed.html)
  tools/build.py           JSON -> data.js dan file lab
  ebook/ebook.html         Ebook animasi interaktif (buka offline)
  ebook/src/               Sumber ebook (untuk merakit ulang)
  slides/BugHunter.pptx    Presentasi 20 slide
  slides/build_slides.js   Skrip pembuat PPT
```

## Mengubah dan membangun ulang

- **Tambah soal / bug / lab:** edit `data/game-data.json`, lalu jalankan `python tools/build.py`.
- **Rakit ulang ebook:** `python ebook/src/build_ebook.py`
  (potongan kode di ebook diambil otomatis dari file asli, jadi selalu sinkron).
- **Buat ulang PPT:** `node slides/build_slides.js`
  (butuh Node.js dan paket `pptxgenjs react-icons react react-dom sharp`).

## Catatan

- Font dimuat dari Google Fonts. Tanpa internet, game memakai font cadangan dan tetap jalan.
- Suara: klik halaman sekali dulu (aturan browser). Tombol suara ada di pojok kanan bawah.
- Animasi otomatis dikurangi jika sistem operasimu mengaktifkan "kurangi animasi".
- Lab 1 sengaja memunculkan error merah di Console. Itu bagian dari latihan.

Selamat berburu bug!
