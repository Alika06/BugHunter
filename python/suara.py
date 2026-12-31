"""
suara.py - Efek suara sederhana untuk versi terminal (tanpa library tambahan).

Cara kerjanya:
  * Windows : modul bawaan `winsound` bisa membunyikan nada (frekuensi Hz, durasi ms).
  * Lainnya : kita kirim karakter "bel" (\\a). Terminal akan berbunyi "ting"
              jika pengaturan bel-nya aktif.

Dipakai oleh quiz_cli.py dan bug_runner.py:
    from suara import bunyi
    bunyi("benar")
"""
try:
    import winsound          # hanya tersedia di Windows
except ImportError:
    winsound = None

AKTIF = True                 # diubah oleh opsi --senyap

# Setiap efek = daftar (frekuensi_hz, durasi_ms). Frekuensi tinggi = nada tinggi.
NADA = {
    "klik":   [(700, 40)],
    "benar":  [(660, 80), (880, 80), (1175, 150)],          # naik = "yeay"
    "salah":  [(220, 160), (147, 300)],                     # turun = "yah"
    "bug":    [(880, 50), (660, 50), (440, 50), (200, 140)],
    "error":  [(180, 110), (140, 110), (180, 110), (120, 260)],
    "sukses": [(523, 90), (659, 90), (784, 90), (1047, 220)],
    "menang": [(523, 100), (659, 100), (784, 100), (1047, 100), (784, 100), (1319, 300)],
    "kalah":  [(392, 200), (349, 200), (311, 200), (262, 400)],
}


def bunyi(nama):
    """Membunyikan efek berdasarkan namanya. Diam-diam gagal jika tidak didukung."""
    if not AKTIF or nama not in NADA:
        return
    try:
        if winsound:
            for frekuensi, durasi in NADA[nama]:
                winsound.Beep(frekuensi, durasi)
        else:
            print("\a", end="", flush=True)
    except Exception:
        pass                 # suara hanya pemanis; jangan sampai game crash
