/* FILE INI DIHASILKAN OTOMATIS oleh tools/build.py
   Jangan diedit manual. Ubah data/game-data.json lalu jalankan:
   python tools/build.py */
const GAME_DATA = {
 "meta": {
  "nama": "Bug Hunter",
  "versi": "1.0"
 },
 "quiz": [
  {
   "cat": "HTML",
   "q": "Tag HTML mana yang dipakai untuk membuat tautan (link) ke halaman lain?",
   "opts": [
    "`<link>`",
    "`<a>`",
    "`<href>`",
    "`<url>`"
   ],
   "ans": 1,
   "why": "Tag `<a>` (anchor) dengan atribut `href`, contoh: `<a href=\"https://contoh.com\">Klik</a>`. Tag `<link>` dipakai di `<head>` untuk menghubungkan file CSS."
  },
  {
   "cat": "HTML",
   "q": "Atribut apa yang sebaiknya selalu ada pada `<img>` agar tetap informatif saat gambar gagal dimuat dan ramah pembaca layar?",
   "opts": [
    "`title`",
    "`alt`",
    "`name`",
    "`label`"
   ],
   "ans": 1,
   "why": "Atribut `alt` berisi teks pengganti gambar. Ini dibaca oleh screen reader dan tampil jika gambar gagal dimuat."
  },
  {
   "cat": "HTML",
   "q": "Elemen semantik yang paling tepat untuk menu navigasi utama situs adalah…",
   "opts": [
    "`<menu>`",
    "`<div class=\"nav\">`",
    "`<nav>`",
    "`<header>`"
   ],
   "ans": 2,
   "why": "`<nav>` memberi makna: 'ini kumpulan tautan navigasi'. Mesin pencari dan pembaca layar memahaminya, berbeda dengan `<div>` yang tidak bermakna."
  },
  {
   "cat": "HTML",
   "q": "Apa fungsi `<!DOCTYPE html>` di baris pertama dokumen?",
   "opts": [
    "Menampilkan judul halaman",
    "Memberi tahu browser bahwa dokumen memakai HTML5",
    "Memuat file CSS",
    "Membuat komentar"
   ],
   "ans": 1,
   "why": "Tanpa DOCTYPE, browser masuk 'quirks mode' dan bisa menampilkan halaman dengan aturan lama yang membingungkan."
  },
  {
   "cat": "CSS",
   "q": "Cara menengahkan anak elemen secara horizontal DAN vertikal dengan Flexbox?",
   "opts": [
    "`display:flex; justify-content:center; align-items:center;` pada parent",
    "`text-align:center` pada anak",
    "`margin:center` pada parent",
    "`position:middle` pada anak"
   ],
   "ans": 0,
   "why": "Flexbox diatur di parent. `justify-content` mengatur sumbu utama (horizontal), `align-items` sumbu silang (vertikal)."
  },
  {
   "cat": "CSS",
   "q": "Selector mana yang memilih semua elemen ber-class `kartu`?",
   "opts": [
    "`.kartu`",
    "`#kartu`",
    "`kartu`",
    "`*kartu`"
   ],
   "ans": 0,
   "why": "Titik (`.`) untuk class, tanda pagar (`#`) untuk id, dan nama tanpa tanda untuk tag HTML."
  },
  {
   "cat": "CSS",
   "q": "Apa efek `box-sizing: border-box`?",
   "opts": [
    "Menambah bayangan pada kotak",
    "Padding dan border ikut dihitung di dalam width/height",
    "Menghilangkan margin",
    "Membuat sudut membulat"
   ],
   "ans": 1,
   "why": "Dengan `border-box`, `width: 200px` benar-benar 200px total, sudah termasuk padding dan border. Ukuran jadi lebih mudah diprediksi."
  },
  {
   "cat": "CSS",
   "q": "Properti apa yang mengatur urutan tumpukan elemen yang saling menimpa?",
   "opts": [
    "`order`",
    "`z-index`",
    "`stack`",
    "`layer`"
   ],
   "ans": 1,
   "why": "`z-index` bekerja pada elemen yang punya `position` selain `static` (atau item flex/grid). Angka lebih besar tampil di depan."
  },
  {
   "cat": "CSS",
   "q": "Kamu menulis `animation: goyang 1s;` tetapi elemen tidak bergerak sama sekali. Penyebab paling mungkin?",
   "opts": [
    "Browser tidak mendukung animasi",
    "`@keyframes goyang` tidak ada atau namanya salah ketik",
    "Harus memakai JavaScript",
    "Warna belum diatur"
   ],
   "ans": 1,
   "why": "Nama di `animation` harus sama persis dengan nama di `@keyframes`. Kalau beda satu huruf, CSS diam saja tanpa pesan error."
  },
  {
   "cat": "JavaScript",
   "q": "Manakah pernyataan yang benar tentang `let` dan `var`?",
   "opts": [
    "`let` hanya ada di Python",
    "`let` punya cakupan blok, `var` punya cakupan fungsi",
    "`var` lebih baru daripada `let`",
    "Tidak ada bedanya"
   ],
   "ans": 1,
   "why": "`let` (dan `const`) hanya hidup di dalam blok `{ }` tempat ia dibuat, sehingga lebih aman dari bug tak sengaja."
  },
  {
   "cat": "JavaScript",
   "q": "Hasil dari `5 === '5'` adalah…",
   "opts": [
    "`true`",
    "`false`",
    "Error",
    "`undefined`"
   ],
   "ans": 1,
   "why": "`===` membandingkan nilai DAN tipe tanpa konversi. Angka 5 dan teks '5' beda tipe, jadi hasilnya `false`."
  },
  {
   "cat": "JavaScript",
   "q": "Hasil dari `'5' + 3` di JavaScript adalah…",
   "opts": [
    "`8`",
    "`'53'`",
    "Error",
    "`NaN`"
   ],
   "ans": 1,
   "why": "Jika salah satu sisi `+` adalah teks, JavaScript menyambung teks (concatenation), bukan menjumlah. Inilah bug klasik pada input form."
  },
  {
   "cat": "JavaScript",
   "q": "Cara yang benar memilih elemen ber-id `kirim`?",
   "opts": [
    "`document.getElementById(\"kirim\")`",
    "`document.getClass(\"kirim\")`",
    "`document.select(\"#kirim\")`",
    "`document.id(\"kirim\")`"
   ],
   "ans": 0,
   "why": "`getElementById` memilih berdasarkan id. Alternatif modern: `document.querySelector(\"#kirim\")`."
  },
  {
   "cat": "JavaScript",
   "q": "`[1, 2, 3].map(x => x * 2)` menghasilkan…",
   "opts": [
    "`6`",
    "`[2, 4, 6]`",
    "`[1, 2, 3, 2, 4, 6]`",
    "`undefined`"
   ],
   "ans": 1,
   "why": "`map` menjalankan fungsi pada setiap elemen dan mengembalikan array baru tanpa mengubah array asli."
  },
  {
   "cat": "JavaScript",
   "q": "Untuk apa `addEventListener` dipakai?",
   "opts": [
    "Menambah elemen HTML baru",
    "Menjalankan fungsi ketika suatu peristiwa terjadi (klik, ketik, dll.)",
    "Menyimpan data ke server",
    "Membuat animasi CSS"
   ],
   "ans": 1,
   "why": "Contoh: `tombol.addEventListener(\"click\", fungsi)` berarti 'saat tombol diklik, jalankan fungsi'."
  },
  {
   "cat": "JavaScript",
   "q": "Pesan `Cannot read properties of null` biasanya berarti…",
   "opts": [
    "Koneksi internet putus",
    "Kamu mengakses properti dari sesuatu yang bernilai `null` (mis. elemen tidak ditemukan)",
    "Komputer kehabisan memori",
    "Ada titik koma yang kurang"
   ],
   "ans": 1,
   "why": "`getElementById` mengembalikan `null` jika id tidak ada. Memanggil `.addEventListener` pada `null` memicu error ini."
  },
  {
   "cat": "Python",
   "q": "Apa output dari `print(type([]))`?",
   "opts": [
    "`<class 'list'>`",
    "`<class 'array'>`",
    "`list`",
    "`[]`"
   ],
   "ans": 0,
   "why": "`[]` adalah list kosong. Fungsi `type()` mengembalikan kelas objeknya."
  },
  {
   "cat": "Python",
   "q": "Python menandai blok kode (isi fungsi, `if`, `for`) dengan…",
   "opts": [
    "Kurung kurawal `{ }`",
    "Indentasi (spasi di awal baris)",
    "Kata kunci `begin`/`end`",
    "Titik koma"
   ],
   "ans": 1,
   "why": "Indentasi di Python bukan hiasan, melainkan sintaks. Salah indentasi berujung `IndentationError`."
  },
  {
   "cat": "Python",
   "q": "`range(3)` menghasilkan urutan…",
   "opts": [
    "1, 2, 3",
    "0, 1, 2",
    "0, 1, 2, 3",
    "3, 2, 1"
   ],
   "ans": 1,
   "why": "`range(n)` mulai dari 0 dan berhenti SEBELUM n. Karena itu `range(len(daftar))` aman dipakai untuk indeks."
  },
  {
   "cat": "Python",
   "q": "`'3' + 4` di Python menghasilkan…",
   "opts": [
    "`7`",
    "`'34'`",
    "`TypeError`",
    "`0`"
   ],
   "ans": 2,
   "why": "Python tidak mau mencampur teks dan angka secara otomatis. Ubah dulu: `int('3') + 4` atau `'3' + str(4)`."
  },
  {
   "cat": "Python",
   "q": "Error apa yang muncul saat mengakses `daftar[10]` padahal isinya hanya 3 elemen?",
   "opts": [
    "`KeyError`",
    "`IndexError`",
    "`ValueError`",
    "`NameError`"
   ],
   "ans": 1,
   "why": "`IndexError: list index out of range`. Indeks valid untuk 3 elemen hanya 0, 1, dan 2."
  },
  {
   "cat": "Python",
   "q": "Struktur data yang menyimpan pasangan kunci-nilai adalah…",
   "opts": [
    "`list`",
    "`tuple`",
    "`dict`",
    "`set`"
   ],
   "ans": 2,
   "why": "`dict`, contoh: `{\"nama\": \"Sari\", \"umur\": 20}`. Salah ketik kunci menyebabkan `KeyError`."
  }
 ],
 "hunt": [
  {
   "id": "html-tag",
   "lang": "html",
   "title": "Judul yang tidak tertutup benar",
   "lines": [
    "<!DOCTYPE html>",
    "<html>",
    "<body>",
    "  <h1>Selamat Datang</h2>",
    "  <p>Halo, dunia!</p>",
    "</body>",
    "</html>"
   ],
   "bug": 4,
   "error": "Validator: End tag 'h2' does not match the open tag 'h1'.",
   "why": "Tag pembuka dan penutup harus sepasang: `<h1>` ditutup `</h1>`. Browser sering memperbaikinya diam-diam, sehingga bug ini bisa lolos tanpa terlihat.",
   "fix": "  <h1>Selamat Datang</h1>",
   "hint": "Cocokkan pasangan tag pembuka dan penutup."
  },
  {
   "id": "html-quote",
   "lang": "html",
   "title": "Gambar yang hilang",
   "lines": [
    "<!DOCTYPE html>",
    "<html>",
    "<body>",
    "  <img src=\"kucing.jpg\" alt=\"Kucing lucu>",
    "  <p>Kucing kesayanganku</p>",
    "</body>",
    "</html>"
   ],
   "bug": 4,
   "error": "Peringatan: tanda kutip penutup tidak ditemukan; sisa halaman terbaca sebagai isi atribut alt.",
   "why": "Nilai atribut harus diapit sepasang tanda kutip. Kutip penutup yang hilang membuat browser 'menelan' baris-baris berikutnya sebagai isi atribut.",
   "fix": "  <img src=\"kucing.jpg\" alt=\"Kucing lucu\">",
   "hint": "Hitung tanda kutip pada baris `<img>`."
  },
  {
   "id": "css-semicolon",
   "lang": "css",
   "title": "Kartu tanpa ukuran",
   "lines": [
    ".kartu {",
    "  width: 200px",
    "  height: 100px;",
    "  background: tomato;",
    "}"
   ],
   "bug": 2,
   "error": "DevTools: Invalid property value. Deklarasi 'width' dan 'height' dicoret.",
   "why": "Tanpa titik koma, CSS membaca `200px height: 100px` sebagai satu nilai. Karena tidak valid, dua properti sekaligus diabaikan.",
   "fix": "  width: 200px;",
   "hint": "Periksa akhir setiap baris deklarasi."
  },
  {
   "id": "css-typo",
   "lang": "css",
   "title": "Menu yang tidak jadi flex",
   "lines": [
    ".menu {",
    "  display: felx;",
    "  gap: 12px;",
    "  justify-content: center;",
    "}"
   ],
   "bug": 2,
   "error": "DevTools: Invalid property value 'felx'. Properti dicoret, layout tidak berubah.",
   "why": "CSS tidak pernah menampilkan error di halaman. Nilai yang salah eja diabaikan begitu saja, jadi `gap` dan `justify-content` tidak berfungsi.",
   "fix": "  display: flex;",
   "hint": "Baca ejaan nilai `display` huruf demi huruf."
  },
  {
   "id": "js-nan",
   "lang": "js",
   "title": "Luas yang aneh",
   "lines": [
    "function hitungLuas(p, l) {",
    "  return p * l;",
    "}",
    "let hasil = hitungLuas(5);",
    "console.log(\"Luas: \" + hasil);"
   ],
   "bug": 4,
   "error": "Console: Luas: NaN",
   "why": "Fungsi butuh 2 argumen, tetapi hanya 1 dikirim. Parameter `l` bernilai `undefined`, dan `5 * undefined` menghasilkan `NaN`.",
   "fix": "let hasil = hitungLuas(5, 3);",
   "hint": "Bandingkan jumlah parameter fungsi dengan jumlah argumen saat dipanggil."
  },
  {
   "id": "js-loop",
   "lang": "js",
   "title": "Perulangan tanpa henti",
   "lines": [
    "for (let i = 0; i <= 3; i--) {",
    "  console.log(\"Hitung: \" + i);",
    "}"
   ],
   "bug": 1,
   "error": "Peringatan: Halaman tidak merespons. Perulangan tidak pernah berhenti.",
   "why": "`i--` membuat `i` terus mengecil (0, -1, -2, ...) sehingga kondisi `i <= 3` selalu benar. Seharusnya `i++`.",
   "fix": "for (let i = 0; i <= 3; i++) {",
   "hint": "Perhatikan arah perubahan `i` pada bagian ketiga."
  },
  {
   "id": "js-assign",
   "lang": "js",
   "title": "Kondisi yang selalu benar",
   "lines": [
    "let umur = 17;",
    "if (umur = 18) {",
    "  console.log(\"Boleh membuat KTP\");",
    "}"
   ],
   "bug": 2,
   "error": "Tidak ada error! Tetapi umur diam-diam berubah menjadi 18 dan kondisi selalu true.",
   "why": "Satu tanda `=` artinya mengisi nilai, bukan membandingkan. Gunakan `===` atau operator lain seperti `>=`.",
   "fix": "if (umur >= 17) {",
   "hint": "Satu tanda sama dengan itu memberi nilai, bukan membandingkan."
  },
  {
   "id": "js-typo",
   "lang": "js",
   "title": "Panjang array yang hilang",
   "lines": [
    "const data = [1, 2, 3];",
    "console.log(data.lenght);"
   ],
   "bug": 2,
   "error": "Console: undefined",
   "why": "Nama properti salah eja (`lenght`). JavaScript tidak error; ia mengembalikan `undefined` untuk properti yang tidak ada.",
   "fix": "console.log(data.length);",
   "hint": "Eja nama properti array dengan teliti."
  },
  {
   "id": "py-indent",
   "lang": "py",
   "title": "Fungsi tanpa isi",
   "lines": [
    "def sapa(nama):",
    "print(\"Halo, \" + nama)",
    "",
    "sapa(\"Sari\")"
   ],
   "bug": 2,
   "error": "IndentationError: expected an indented block after function definition on line 1",
   "why": "Isi fungsi wajib menjorok ke dalam (biasanya 4 spasi). Di Python, indentasi adalah bagian dari sintaks.",
   "fix": "    print(\"Halo, \" + nama)",
   "hint": "Apa yang harus ada di awal baris isi fungsi?"
  },
  {
   "id": "py-type",
   "lang": "py",
   "title": "Umur yang tidak bisa disambung",
   "lines": [
    "umur = 20",
    "print(\"Umur saya \" + umur)"
   ],
   "bug": 2,
   "error": "TypeError: can only concatenate str (not \"int\") to str",
   "why": "Python tidak menyambung teks dengan angka secara otomatis. Ubah angka menjadi teks dengan `str()`, atau pakai f-string.",
   "fix": "print(\"Umur saya \" + str(umur))",
   "hint": "Bisakah teks digabung langsung dengan angka?"
  },
  {
   "id": "py-index",
   "lang": "py",
   "title": "Buah yang tidak ada",
   "lines": [
    "buah = [\"apel\", \"jeruk\", \"mangga\"]",
    "for i in range(4):",
    "    print(buah[i])"
   ],
   "bug": 2,
   "error": "IndexError: list index out of range",
   "why": "List 3 elemen hanya punya indeks 0, 1, 2. `range(4)` mencoba indeks 3. Pakai `range(len(buah))` agar selalu pas.",
   "fix": "for i in range(len(buah)):",
   "hint": "Indeks terakhir sebuah list 3 elemen adalah berapa?"
  },
  {
   "id": "py-colon",
   "lang": "py",
   "title": "Kondisi yang tidak lengkap",
   "lines": [
    "skor = 80",
    "if skor >= 75",
    "    print(\"Lulus\")"
   ],
   "bug": 2,
   "error": "SyntaxError: expected ':'",
   "why": "Baris `if`, `for`, `while`, dan `def` di Python selalu diakhiri tanda titik dua (`:`).",
   "fix": "if skor >= 75:",
   "hint": "Baris `if` di Python diakhiri tanda apa?"
  }
 ],
 "labs": [
  {
   "id": "tombol-mati",
   "title": "Tombol Mati",
   "kind": "error",
   "autoclick": true,
   "symptom": "Tombol +1 Poin diklik, tetapi skor tidak pernah naik.",
   "tryit": "Klik tombol di preview. Skor harus bertambah.",
   "why": "`getElementById(\"tambah\")` mencari id yang tidak ada (id aslinya `btn-tambah`), sehingga hasilnya `null`. Baris berikutnya memanggil `.addEventListener` pada `null` dan skrip berhenti total. Selalu baca pesan error di Console (F12) dari atas: baris pertama biasanya penyebab utamanya.",
   "lines": [
    {
     "t": "<!DOCTYPE html>"
    },
    {
     "t": "<html lang=\"id\">"
    },
    {
     "t": "<head>"
    },
    {
     "t": "  <meta charset=\"UTF-8\">"
    },
    {
     "t": "  <title>Lab 1 - Tombol Mati</title>"
    },
    {
     "t": "</head>"
    },
    {
     "t": "<body>"
    },
    {
     "t": "  <h2>Skor: <span id=\"skor\">0</span></h2>"
    },
    {
     "t": "  <button id=\"btn-tambah\">+1 Poin</button>"
    },
    {
     "t": ""
    },
    {
     "t": "  <script>"
    },
    {
     "t": "    let skor = 0;"
    },
    {
     "t": "    const tombol = document.getElementById(\"tambah\");",
     "bug": true,
     "fix": "    const tombol = document.getElementById(\"btn-tambah\");"
    },
    {
     "t": "    tombol.addEventListener(\"click\", () => {"
    },
    {
     "t": "      skor++;"
    },
    {
     "t": "      document.getElementById(\"skor\").textContent = skor;"
    },
    {
     "t": "    });"
    },
    {
     "t": "  </script>"
    },
    {
     "t": "</body>"
    },
    {
     "t": "</html>"
    }
   ]
  },
  {
   "id": "kotak-miring",
   "title": "Kotak Tidak di Tengah",
   "kind": "silent",
   "autoclick": false,
   "symptom": "Kotak hijau harusnya berada di tengah layar biru, tetapi menempel di pojok kiri atas.",
   "tryit": "Lihat posisi kotak hijau. Setelah diperbaiki ia harus tepat di tengah.",
   "why": "`justify-content` dan `align-items` hanya bekerja jika parent-nya `display: flex` (atau grid). Dengan `display: block`, dua properti itu diabaikan tanpa pesan error. Buka DevTools (F12), pilih elemen `.layar`, dan lihat panel Styles: propertinya tampak 'abu-abu' karena tidak berlaku.",
   "lines": [
    {
     "t": "<!DOCTYPE html>"
    },
    {
     "t": "<html lang=\"id\">"
    },
    {
     "t": "<head>"
    },
    {
     "t": "  <meta charset=\"UTF-8\">"
    },
    {
     "t": "  <title>Lab 2 - Kotak Tidak di Tengah</title>"
    },
    {
     "t": "  <style>"
    },
    {
     "t": "    body { margin: 0; }"
    },
    {
     "t": "    .layar {"
    },
    {
     "t": "      display: block;",
     "bug": true,
     "fix": "      display: flex;"
    },
    {
     "t": "      justify-content: center;"
    },
    {
     "t": "      align-items: center;"
    },
    {
     "t": "      height: 200px;"
    },
    {
     "t": "      background: #1e293b;"
    },
    {
     "t": "    }"
    },
    {
     "t": "    .kotak {"
    },
    {
     "t": "      width: 80px;"
    },
    {
     "t": "      height: 80px;"
    },
    {
     "t": "      background: #22c55e;"
    },
    {
     "t": "      border-radius: 12px;"
    },
    {
     "t": "    }"
    },
    {
     "t": "  </style>"
    },
    {
     "t": "</head>"
    },
    {
     "t": "<body>"
    },
    {
     "t": "  <div class=\"layar\">"
    },
    {
     "t": "    <div class=\"kotak\"></div>"
    },
    {
     "t": "  </div>"
    },
    {
     "t": "</body>"
    },
    {
     "t": "</html>"
    }
   ]
  },
  {
   "id": "animasi-diam",
   "title": "Animasi Tidak Jalan",
   "kind": "silent",
   "autoclick": false,
   "symptom": "Bola oranye seharusnya memantul naik-turun, tetapi diam saja.",
   "tryit": "Bola harus memantul terus-menerus.",
   "why": "Properti `animation: lompat` memanggil `@keyframes lompat`, tetapi yang tertulis `@keyframes lompt` (kurang satu huruf 'a'). Nama harus sama persis. CSS tidak menampilkan error, jadi animasi tampak 'mati'. Cek di DevTools > tab Animations atau baca ulang nama keyframes.",
   "lines": [
    {
     "t": "<!DOCTYPE html>"
    },
    {
     "t": "<html lang=\"id\">"
    },
    {
     "t": "<head>"
    },
    {
     "t": "  <meta charset=\"UTF-8\">"
    },
    {
     "t": "  <title>Lab 3 - Animasi Tidak Jalan</title>"
    },
    {
     "t": "  <style>"
    },
    {
     "t": "    body { margin: 0; background: #0f172a; }"
    },
    {
     "t": "    .bola {"
    },
    {
     "t": "      width: 60px;"
    },
    {
     "t": "      height: 60px;"
    },
    {
     "t": "      margin: 110px auto 0;"
    },
    {
     "t": "      border-radius: 50%;"
    },
    {
     "t": "      background: #f97316;"
    },
    {
     "t": "      animation: lompat 0.7s infinite alternate ease-in;"
    },
    {
     "t": "    }"
    },
    {
     "t": "    @keyframes lompt {",
     "bug": true,
     "fix": "    @keyframes lompat {"
    },
    {
     "t": "      from { transform: translateY(0); }"
    },
    {
     "t": "      to   { transform: translateY(-90px); }"
    },
    {
     "t": "    }"
    },
    {
     "t": "  </style>"
    },
    {
     "t": "</head>"
    },
    {
     "t": "<body>"
    },
    {
     "t": "  <div class=\"bola\"></div>"
    },
    {
     "t": "</body>"
    },
    {
     "t": "</html>"
    }
   ]
  },
  {
   "id": "kalkulator-23",
   "title": "Kalkulator yang Salah Hitung",
   "kind": "silent",
   "autoclick": true,
   "symptom": "2 + 3 menghasilkan 23, bukan 5.",
   "tryit": "Klik Hitung. Hasil harus 5.",
   "why": "Nilai dari `input.value` selalu berupa TEKS. Jika kedua sisi `+` adalah teks, JavaScript menyambungnya: '2' + '3' = '23'. Solusinya ubah dulu ke angka dengan `Number()`. Tidak ada error, jadi bug ini hanya ketahuan kalau kamu menguji hasilnya.",
   "lines": [
    {
     "t": "<!DOCTYPE html>"
    },
    {
     "t": "<html lang=\"id\">"
    },
    {
     "t": "<head>"
    },
    {
     "t": "  <meta charset=\"UTF-8\">"
    },
    {
     "t": "  <title>Lab 4 - Kalkulator</title>"
    },
    {
     "t": "</head>"
    },
    {
     "t": "<body>"
    },
    {
     "t": "  <input id=\"a\" value=\"2\" size=\"4\"> +"
    },
    {
     "t": "  <input id=\"b\" value=\"3\" size=\"4\">"
    },
    {
     "t": "  <button id=\"hitung\">Hitung</button>"
    },
    {
     "t": "  <h2 id=\"hasil\">Hasil: ?</h2>"
    },
    {
     "t": ""
    },
    {
     "t": "  <script>"
    },
    {
     "t": "    document.getElementById(\"hitung\").onclick = function () {"
    },
    {
     "t": "      const a = document.getElementById(\"a\").value;"
    },
    {
     "t": "      const b = document.getElementById(\"b\").value;"
    },
    {
     "t": "      const total = a + b;",
     "bug": true,
     "fix": "      const total = Number(a) + Number(b);"
    },
    {
     "t": "      document.getElementById(\"hasil\").textContent = \"Hasil: \" + total;"
    },
    {
     "t": "    };"
    },
    {
     "t": "  </script>"
    },
    {
     "t": "</body>"
    },
    {
     "t": "</html>"
    }
   ]
  },
  {
   "id": "tema-gelap",
   "title": "Mode Gelap Tidak Berubah",
   "kind": "silent",
   "autoclick": true,
   "symptom": "Tombol Ganti tema diklik, tetapi halaman tetap terang.",
   "tryit": "Klik Ganti tema. Latar harus berubah gelap.",
   "why": "JavaScript menambahkan class `gelp`, sedangkan CSS menunggu class `gelap`. Kode jalan tanpa error, class memang berubah (cek di DevTools > Elements), tetapi tidak ada aturan CSS yang cocok. Salah ketik nama class adalah bug paling sering di dunia web.",
   "lines": [
    {
     "t": "<!DOCTYPE html>"
    },
    {
     "t": "<html lang=\"id\">"
    },
    {
     "t": "<head>"
    },
    {
     "t": "  <meta charset=\"UTF-8\">"
    },
    {
     "t": "  <title>Lab 5 - Mode Gelap</title>"
    },
    {
     "t": "  <style>"
    },
    {
     "t": "    body { font-family: sans-serif; padding: 24px; background: #ffffff; color: #111827; transition: 0.4s; }"
    },
    {
     "t": "    body.gelap { background: #111827; color: #f9fafb; }"
    },
    {
     "t": "  </style>"
    },
    {
     "t": "</head>"
    },
    {
     "t": "<body>"
    },
    {
     "t": "  <h2>Halo, Developer!</h2>"
    },
    {
     "t": "  <button id=\"ganti\">Ganti tema</button>"
    },
    {
     "t": ""
    },
    {
     "t": "  <script>"
    },
    {
     "t": "    document.getElementById(\"ganti\").onclick = function () {"
    },
    {
     "t": "      document.body.classList.toggle(\"gelp\");",
     "bug": true,
     "fix": "      document.body.classList.toggle(\"gelap\");"
    },
    {
     "t": "    };"
    },
    {
     "t": "  </script>"
    },
    {
     "t": "</body>"
    },
    {
     "t": "</html>"
    }
   ]
  }
 ]
};
