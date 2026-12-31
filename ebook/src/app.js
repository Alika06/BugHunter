/* =========================================================
   app.js (ebook) - Semua komponen interaktif buku ini.
   Catatan: file ini memakai KODE ASLI game:
     - effects.js & sound.js  -> demo gerak dan suara
     - highlight() dari game.js -> pewarna kode
   Jadi yang kamu coba di buku = yang berjalan di game.
   ========================================================= */
'use strict';

/* ---------- Utilitas ---------- */
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const richText = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const rich = s => richText(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const colorLines = (lines, lang) => (lang === 'html' ? highlightDoc(lines) : lines.map(l => highlight(l, lang)));
const store = {
  get(k, d) { try { const v = localStorage.getItem('bughunter.ebook.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bughunter.ebook.' + k, JSON.stringify(v)); } catch { /* abaikan */ } }
};
/** Menjalankan fungsi hanya saat elemen terlihat di layar (hemat CPU untuk animasi). */
function whenVisible(target, onEnter, onLeave) {
  const io = new IntersectionObserver(es => es.forEach(e => (e.isIntersecting ? onEnter(e.target) : onLeave && onLeave(e.target))), { threshold: 0.25 });
  io.observe(target);
}
/** Pastikan suara bisa dibunyikan (pengguna sudah berinteraksi & tidak dimatikan). */
function audioReady() { Sound.unlock(); if (!Sound.sfx) Sound.toggleSfx(); }

/* ---------- Data buku ---------- */
const CHECKS = {
  script: { q: 'Mengapa urutan <script> di index.html penting?', opts: ['Supaya halaman berwarna', 'game.js memakai data dan fungsi dari file sebelumnya, jadi file itu harus dimuat lebih dulu', 'Browser hanya membaca script terakhir', 'Sebenarnya tidak penting'], ans: 1, why: 'JavaScript dibaca dari atas ke bawah. Jika game.js dimuat sebelum data.js, muncul error `GAME_DATA is not defined`.' },
  hidden: { q: 'Apa fungsi atribut `hidden` pada `<section>` layar?', opts: ['Menghapus elemen dari file', 'Menyembunyikan elemen sampai JavaScript menampilkannya', 'Membuat elemen transparan 50%', 'Mengunci elemen agar tidak bisa diklik'], ans: 1, why: '`hidden` menyembunyikan elemen. Fungsi `show()` menambah/mencabutnya untuk berpindah layar.' },
  locked: { q: 'Mengapa `answerQuiz` diawali `if (state.locked) return;`?', opts: ['Agar kode lebih pendek', 'Supaya klik ganda tidak menambah skor dua kali', 'Untuk mempercepat timer', 'Untuk menyembunyikan soal'], ans: 1, why: 'Setelah jawaban dipilih, `locked` menjadi true sehingga klik berikutnya diabaikan.' },
  score: { q: 'Kombo 4, sisa waktu 10 detik, tanpa petunjuk. Berapa poin jawaban itu? (base 100, bonus waktu 4/detik, bonus kombo 25)', opts: ['165', '190', '215', '240'], ans: 2, why: '100 + 10 x 4 + (4-1) x 25 = 100 + 40 + 75 = **215**.' },
  hz: { q: 'Nada A4 = 440 Hz. Satu oktaf di atasnya (A5) kira-kira berapa Hz?', opts: ['660', '880', '1320', '450'], ans: 1, why: 'Naik satu oktaf = frekuensi dikali 2. Dengan rumus semitone: 440 x 2^(12/12) = 880.' },
  env: { q: 'Mengapa amplop suara turun ke `0.0001`, bukan `0`?', opts: ['Agar suara tetap terdengar selamanya', 'Kurva eksponensial tidak bisa mencapai nol murni', 'Karena 0 dianggap teks', 'Agar file lebih kecil'], ans: 1, why: '`exponentialRampToValueAtTime` menghitung rasio. Rasio ke 0 tidak terdefinisi, jadi dipakai angka sangat kecil.' },
  reflow: { q: 'Untuk apa baris `void el.offsetWidth` di `playClass`?', opts: ['Menghitung lebar elemen untuk ditampilkan', 'Memaksa browser menghitung ulang agar animasi yang sama bisa diputar ulang', 'Menghapus elemen', 'Mengunci scroll'], ans: 1, why: 'Tanpa "trik reflow", menghapus lalu menambah class dalam satu momen dianggap tidak berubah, sehingga animasi tidak mengulang.' },
  waapi: { q: 'Teknik mana yang paling pas untuk partikel dengan arah dan jarak ACAK?', opts: ['`transition` CSS', '`@keyframes` tetap di CSS', '`element.animate()` dari JavaScript', 'Atribut HTML `animate`'], ans: 2, why: 'Nilai acak dihitung di JavaScript, lalu diberikan ke animasi lewat Web Animations API.' },
  logic: { q: 'Program Python berjalan mulus tetapi hasilnya salah. Jenis bug apa itu?', opts: ['Syntax error', 'Runtime error', 'Bug logika', 'Bug jaringan'], ans: 2, why: 'Bug logika tidak memicu pesan error. Kita hanya tahu dari membandingkan hasil dengan harapan.' },
  cr: { q: 'Apa fungsi `\\r` pada animasi teks di terminal?', opts: ['Menghapus seluruh layar', 'Mengembalikan kursor ke awal baris sehingga teks berikutnya menimpa', 'Membunyikan bel', 'Membuat baris baru'], ans: 1, why: '`\\r` (carriage return) memindahkan kursor ke awal baris tanpa turun. Itulah dasar animasi satu baris.' }
};

const CHALLENGES = [
  { id: 1, lv: 'Pemula', t: 'Ganti warna aksen game', where: 'web/css/style.css', p: 'Ubah nilai `--sun` (kuning) menjadi warna favoritmu. Muat ulang halaman dan lihat semua tombol berubah sekaligus.', h: 'Cari blok `:root { ... }` di bagian atas. Semua warna dipakai lewat `var(--sun)`, jadi cukup mengubah satu baris. Coba `#ff7ab8` atau `#7cf0c9`.' },
  { id: 2, lv: 'Pemula', t: 'Ubah aturan main', where: 'web/js/game.js', p: 'Jadikan nyawa 5 dan waktu tiap soal kuis 30 detik. Tebak: apa yang terjadi pada tingkat kesulitan?', h: 'Cari objek `CONFIG` di bagian atas file. Ubah `lives` dan `quiz.seconds`. Tidak ada logika lain yang perlu disentuh.' },
  { id: 3, lv: 'Pemula', t: 'Tambah 3 soal kuis baru', where: 'data/game-data.json', p: 'Tulis tiga soal kuis tentang topik yang baru kamu pelajari, lalu jalankan build agar muncul di game web DAN game Python.', h: 'Salin satu objek soal di bagian `"quiz"`, ubah isinya, lalu jalankan `python tools/build.py`. Pakai Pembuat Soal di Bab 10 agar tidak salah tulis.' },
  { id: 4, lv: 'Pemula', t: 'Ganti kalimat maskot', where: 'web/js/game.js', p: 'Tambahkan lima kalimat semangat versimu sendiri (boleh bahasa daerah!) ke daftar ucapan maskot.', h: 'Cari objek `SAY`. Tiap kunci (`good`, `bad`, ...) berisi array. Cukup tambah teks baru di dalam array.' },
  { id: 5, lv: 'Menengah', t: 'Rancang nada "benar" versimu', where: 'web/js/sound.js', p: 'Ganti efek `correct` dengan melodi lima nada buatanmu. Coba dulu di Studio Suara pada Bab 6, lalu salin kodenya.', h: 'Di objek `SFX`, ubah array frekuensi di `correct`. Gunakan tabel nada di Bab 6. Coba `type: \'sine\'` untuk suara lebih lembut.' },
  { id: 6, lv: 'Menengah', t: 'Buat soal Buru Bug dari bug-mu sendiri', where: 'data/game-data.json', p: 'Ingat satu bug yang pernah membuatmu bingung. Jadikan soal: kode, nomor baris, pesan error, penjelasan, dan versi perbaikan.', h: 'Salin satu objek di `"hunt"`. Nomor `bug` dimulai dari 1. Jalankan `python tools/build.py` lalu tes di game web dan `quiz_cli.py`.' },
  { id: 7, lv: 'Menengah', t: 'Tambah Lab ke-6', where: 'data/game-data.json', p: 'Buat proyek mini rusak baru. Ide: gambar tidak muncul karena tanda kutip kurang, atau tombol yang mengubah teks salah target.', h: 'Salin satu objek di `"labs"`. Tandai tepat SATU baris dengan `"fix"`. `build.py` otomatis membuat tab baru dan file `broken.html`/`fixed.html`.' },
  { id: 8, lv: 'Menengah', t: 'Banner "Waktu habis!"', where: 'web/js/effects.js + game.js', p: 'Saat waktu habis, tampilkan banner besar seperti banner kombo, lengkap dengan bunyi khusus.', h: 'Tiru `comboBanner(n)`: buat fungsi `timeoutBanner()` yang menerima teks. Panggil di `judge()` ketika parameter `late` bernilai true. Tambah efek baru di `SFX`.' },
  { id: 9, lv: 'Mahir', t: 'Tingkat kesulitan', where: 'index.html + game.js', p: 'Tambahkan pilihan Mudah / Normal / Sulit di menu yang mengubah nyawa, waktu, dan bonus.', h: 'Buat objek `LEVELS` berisi tiga versi `CONFIG`. Simpan pilihan di variabel, lalu ganti semua pemakaian `CONFIG` agar membaca dari level aktif.' },
  { id: 10, lv: 'Mahir', t: 'Riwayat 5 skor terakhir', where: 'web/js/game.js', p: 'Simpan lima skor terakhir di `localStorage` dan tampilkan sebagai daftar kecil di menu.', h: 'Gunakan objek `store` yang sudah ada. Simpan array, tambah di depan dengan `unshift`, potong dengan `slice(0, 5)`. Tampilkan di `refreshBest()`.' },
  { id: 11, lv: 'Mahir', t: 'Bug ke-6 di Python Bug Runner', where: 'python/bug_lab + bug_runner.py', p: 'Tulis file rusak baru (mis. `NameError` atau `ZeroDivisionError`), versi benarnya, dan daftarkan ke `LAB`.', h: 'Buat `06_nama.py` di `bug_lab/` dan `fixed/`. Tambahkan satu dict ke daftar `LAB` di `bug_runner.py`. Jalankan `python python/bug_runner.py`.' },
  { id: 12, lv: 'Mahir', t: 'Mode dua pemain bergantian', where: 'web/js/game.js', p: 'Dua pemain bergantian menjawab dalam satu layar. Tampilkan skor keduanya dan tentukan pemenang.', h: 'Ubah `state.score` menjadi array `[0, 0]` dan tambah `state.turn`. Ganti giliran setiap `nextRound()`. Tampilan HUD menampilkan pemain aktif.' }
];

const ERRS = [
  ['JS', 'Uncaught TypeError: Cannot read properties of null', 'Mengakses properti/metode dari sesuatu yang `null`.', 'Elemen tidak ditemukan: id salah, atau skrip jalan sebelum elemen dimuat.', 'Cek id/selector; letakkan `<script>` di akhir `<body>`.'],
  ['JS', 'ReferenceError: x is not defined', 'Nama variabel/fungsi tidak dikenal.', 'Salah ketik, lupa `let/const`, atau file yang mendefinisikannya belum dimuat.', 'Periksa ejaan dan urutan `<script>`.'],
  ['JS', 'SyntaxError: Unexpected token', 'Ada tanda baca yang tidak pada tempatnya.', 'Kurung/kurawal/kutip tidak berpasangan, koma berlebih.', 'Baca baris yang ditunjuk dan baris SEBELUMNYA.'],
  ['JS', 'NaN pada hasil hitungan', 'Hasil operasi angka yang tidak valid.', 'Argumen kurang (`undefined`) atau teks non-angka dikalikan.', 'Cetak nilai dengan `console.log` sebelum menghitung.'],
  ['JS', 'Hasil `"23"` alih-alih `5`', 'Penyambungan teks, bukan penjumlahan.', 'Nilai `input.value` selalu teks.', 'Bungkus dengan `Number()`.'],
  ['JS', 'Tombol tidak bereaksi, tanpa error', 'Event tidak pernah terpasang atau elemen salah.', 'Selector salah, atau `onclick` menimpa dirinya sendiri.', 'Cek Console dan pastikan `addEventListener` dijalankan.'],
  ['CSS', 'Properti tidak berlaku', 'Nilai/properti dicoret di DevTools.', 'Salah ejaan, titik koma hilang, atau aturan lain lebih kuat.', 'Inspect elemen, lihat panel Styles (yang dicoret = gagal).'],
  ['CSS', 'Animasi tidak jalan', 'Elemen diam padahal `animation` sudah ditulis.', 'Nama `@keyframes` tidak sama persis.', 'Samakan nama; cek tab Animations di DevTools.'],
  ['CSS', 'Elemen `hidden` tetap tampil', 'Atribut hidden tidak menyembunyikan.', '`display` di CSS lebih kuat dari `hidden`.', 'Tambah `[hidden] { display: none !important; }`.'],
  ['HTML', 'Tampilan berantakan setelah satu tag', 'Layout bergeser tanpa pesan.', 'Tag tidak ditutup atau salah tutup (`<h1>...</h2>`).', 'Pakai validator (validator.w3.org) atau format ulang kode.'],
  ['Python', 'IndentationError: expected an indented block', 'Blok tanpa indentasi.', 'Isi `def/if/for` tidak menjorok.', 'Tambah 4 spasi; jangan campur tab dan spasi.'],
  ['Python', 'SyntaxError: expected \':\'', 'Titik dua hilang.', '`if/for/while/def` wajib diakhiri `:`.', 'Tambahkan `:` di akhir baris.'],
  ['Python', 'NameError: name \'x\' is not defined', 'Variabel belum dibuat.', 'Salah ketik atau dipakai sebelum diberi nilai.', 'Periksa ejaan dan urutan baris.'],
  ['Python', 'TypeError: can only concatenate str', 'Teks digabung dengan angka.', '`"a" + 5`', 'Pakai `str(5)` atau f-string.'],
  ['Python', 'IndexError: list index out of range', 'Indeks di luar batas list.', '`range` terlalu besar.', 'Pakai `range(len(daftar))`.'],
  ['Python', 'KeyError: \'kunci\'', 'Kunci tidak ada di dict.', 'Salah ketik kunci.', 'Cek ejaan atau pakai `dict.get()`.'],
  ['Python', 'ZeroDivisionError', 'Pembagian dengan nol.', 'Pembagi bernilai 0.', 'Periksa dulu `if pembagi != 0`.'],
  ['Python', 'ModuleNotFoundError', 'Modul tidak ditemukan.', 'Belum di-install atau salah nama.', '`pip install nama-modul`.'],
  ['Python', 'FileNotFoundError', 'File tidak ada.', 'Path salah atau folder kerja berbeda.', 'Jalankan dari folder yang tepat; cek nama file.']
];

const LAB_TIPS = {
  'tombol-mati': 'Buka Console (F12). Baca pesan merah paling atas: "Cannot read properties of null". Artinya elemen tidak ditemukan. Bandingkan id di HTML dengan id di `getElementById`.',
  'kotak-miring': 'Tidak ada error di Console. Klik kanan kotak biru, pilih Inspect, lihat panel Styles: `justify-content` tampak tidak berlaku karena `display: block`.',
  'animasi-diam': 'Inspect bola, lihat nilai `animation-name`. Cari `@keyframes` dengan nama yang sama. Jika tidak ada, itu typo.',
  'kalkulator-23': 'Tambahkan `console.log(typeof a)` sebelum menjumlah. Hasilnya "string": itulah penyebabnya.',
  'tema-gelap': 'Inspect `<body>`, lalu klik tombol. Class `gelp` muncul tetapi tidak ada aturan CSS yang cocok. Samakan ejaan class di JS dan CSS.'
};

const STEPPER = [
  ['Baca error', 'Baca pesan dari ATAS. Baris pertama biasanya penyebab, sisanya akibat.'],
  ['Reproduksi', 'Pastikan kamu bisa memunculkan bug berulang kali. Bug yang tidak bisa diulang tidak bisa diperbaiki.'],
  ['Persempit', 'Matikan bagian kode satu per satu, atau cetak nilai dengan `console.log` / `print`, sampai lokasinya ketemu.'],
  ['Perbaiki satu hal', 'Ubah SATU hal saja per percobaan. Kalau ubah lima hal sekaligus, kamu tidak tahu mana yang berhasil.'],
  ['Uji ulang', 'Jalankan lagi. Pastikan bug hilang dan tidak ada bug baru. Catat pelajarannya.']
];

const TERMS = {
  cover: [['d', '> membuka game.js ...', 500], ['e', '✖ Uncaught TypeError: Cannot read properties of null', 700], ['d', '> menelusuri baris 13 ...', 600], ['y', '! id "tambah" tidak ada. yang benar: "btn-tambah"', 700], ['g', '✔ bug diperbaiki. kamu siap belajar!', 1500]],
  runner: [['d', '$ python python/bug_runner.py', 700], ['y', ' Bug 3/5  IndexError: melewati batas list', 500], ['d', '⠙ python 03_index_error.py', 700], ['e', ' PROGRAM BERHENTI!', 300], ['e', ' IndexError: list index out of range', 500], ['c', ' Traceback menunjuk baris 6:', 300], ['e', '  6 |     print(i, buah[i])  <-- di sini', 700], ['d', '$ python fixed/03_index_error.py', 600], ['g', ' 0 apel · 1 jeruk · 2 mangga  ✔ bug diperbaiki!', 2200]]
};

/* =========================================================
   KOMPONEN
   ========================================================= */

/* ---- Kode statis: <script type="text/plain" data-code> diganti blok kode berwarna ---- */
function initCodeBlocks() {
  $$('script[data-code]').forEach(s => {
    const lang = s.dataset.lang || 'js';
    // Di dalam <script type="text/plain"> kita menulis <\/script> agar tidak menutup tag; di sini dikembalikan.
    const lines = s.textContent.replace(/<\\\/script>/g, '</' + 'script>').replace(/^\n/, '').replace(/\s+$/, '').split('\n');
    const raw = lines.join('\n');
    const box = el('div', 'codeblock');
    box.innerHTML = `<div class="cap"><span>${esc(s.dataset.cap || lang)}</span><button class="copy" type="button">Salin</button></div><pre></pre>`;
    $('pre', box).innerHTML = colorLines(lines, lang === 'sh' ? 'py' : lang).join('\n');
    $('.copy', box).onclick = async e => {
      try { await navigator.clipboard.writeText(raw); e.target.textContent = 'Tersalin!'; } catch { e.target.textContent = 'Blok teks lalu Ctrl+C'; }
      setTimeout(() => { e.target.textContent = 'Salin'; }, 1600);
    };
    s.replaceWith(box);
  });
}

/* ---- Walkthrough: kode + penjelasan per langkah ---- */
function buildWalk(box, w) {
  const colored = colorLines(w.code, w.lang);
  box.innerHTML = `
    <div class="walk-head"><b>${esc(w.title)}</b><span>${esc(w.file)}</span></div>
    <div class="walk-body">
      <div class="walk-code" tabindex="0">${colored.map((c, i) => `<div class="wl"><span class="ln">${i + 1}</span><span>${c}</span></div>`).join('')}</div>
      <div class="walk-say">
        <div class="walk-step"></div>
        <div class="walk-text" aria-live="polite"></div>
        <div class="walk-ctl">
          <button class="wbtn" data-a="prev" type="button">Sebelumnya</button>
          <button class="wbtn main" data-a="next" type="button">Lanjut</button>
          <button class="wbtn" data-a="auto" type="button">Putar otomatis</button>
          <span class="dots">${w.steps.map(() => '<i></i>').join('')}</span>
        </div>
      </div>
    </div>`;
  const rows = $$('.wl', box), code = $('.walk-code', box), text = $('.walk-text', box);
  const stepLbl = $('.walk-step', box), prev = $('[data-a=prev]', box), next = $('[data-a=next]', box), auto = $('[data-a=auto]', box);
  const dots = $$('.dots i', box);
  let i = 0, timer = null;

  function go(n) {
    i = n;
    const [a, b, say] = w.steps[i];
    box.classList.add('focus');
    rows.forEach((r, k) => r.classList.toggle('on', k + 1 >= a && k + 1 <= b));
    code.scrollTo({ top: Math.max(0, rows[a - 1].offsetTop - 60), behavior: prefersReduced ? 'auto' : 'smooth' });
    stepLbl.textContent = `Langkah ${i + 1} dari ${w.steps.length}  ·  baris ${a === b ? a : a + '-' + b}`;
    text.style.animation = 'none'; void text.offsetWidth; text.style.animation = '';
    text.innerHTML = rich(say);
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    prev.disabled = i === 0;
    next.textContent = i === w.steps.length - 1 ? 'Ulangi' : 'Lanjut';
  }
  function stop() { clearInterval(timer); timer = null; auto.textContent = 'Putar otomatis'; }
  prev.onclick = () => { stop(); go(Math.max(0, i - 1)); };
  next.onclick = () => { stop(); go(i === w.steps.length - 1 ? 0 : i + 1); Sound.unlock(); Sound.play('pop'); };
  auto.onclick = () => {
    if (timer) return stop();
    auto.textContent = 'Berhenti';
    timer = setInterval(() => { if (i >= w.steps.length - 1) return stop(); go(i + 1); }, 4200);
  };
  dots.forEach((d, k) => { d.onclick = () => { stop(); go(k); }; d.style.cursor = 'pointer'; });
  go(0);
}
function initWalks() { $$('.walk[data-walk]').forEach(b => { const w = WALKS[b.dataset.walk]; if (w) buildWalk(b, w); }); }

/* ---- Pohon folder ---- */
function initTrees() {
  $$('.tree').forEach(tree => {
    const info = tree.nextElementSibling;
    $$('button', tree).forEach((b, i) => {
      b.style.setProperty('--i', i);
      b.onclick = () => { $$('button', tree).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); info.innerHTML = rich(b.dataset.info || ''); Sound.unlock(); Sound.play('click'); };
    });
    whenVisible(tree, () => tree.classList.add('go'));
  });
}

/* ---- Tab generik ---- */
function initTabs() {
  $$('.tabgroup').forEach(g => {
    const btns = $$('.tabbtn', g), panes = $$('.tabpane', g);
    btns.forEach((b, i) => { b.onclick = () => { btns.forEach((x, k) => x.setAttribute('aria-selected', String(k === i))); panes.forEach((p, k) => { p.hidden = k !== i; }); }; });
    btns[0].click();
  });
}

/* ---- Cek pemahaman ---- */
function initChecks() {
  $$('.check[data-check]').forEach(box => {
    const c = CHECKS[box.dataset.check]; if (!c) return;
    box.classList.add('demo');
    box.innerHTML = `<h4>Cek pemahaman</h4><p>${richText(c.q)}</p><div class="opts"></div><div class="result-msg" hidden></div>`;
    const opts = $('.opts', box), msg = $('.result-msg', box);
    c.opts.forEach((o, i) => {
      const b = el('button', 'opt', richText(o)); b.type = 'button';
      b.onclick = () => {
        $$('.opt', box).forEach(x => { x.disabled = true; });
        const ok = i === c.ans;
        b.classList.add(ok ? 'right' : 'wrong'); if (!ok) $$('.opt', box)[c.ans].classList.add('right');
        msg.hidden = false; msg.className = 'result-msg ' + (ok ? 'good' : 'bad'); msg.innerHTML = (ok ? '<b>Tepat.</b> ' : '<b>Belum tepat.</b> ') + rich(c.why);
        audioReady(); Sound.play(ok ? 'correct' : 'wrong');
        if (ok) burstAt(b, '#4be3a3', 14);
      };
      opts.appendChild(b);
    });
  });
}

/* ---- Mini Buru Bug (memakai soal asli dari game) ---- */
function initHunts() {
  $$('.mini-hunt[data-hunt]').forEach(box => {
    const h = HUNTS.find(x => x.id === box.dataset.hunt); if (!h) return;
    box.classList.add('demo');
    box.innerHTML = `<h4>Coba sendiri: temukan bugnya</h4><p class="hint">${esc(h.title)}. Klik baris yang salah.</p><div class="hunt-code"></div><div class="controls"><button class="chip-btn" type="button">Petunjuk</button></div><div class="result-msg" hidden></div>`;
    const codeBox = $('.hunt-code', box), msg = $('.result-msg', box), colored = colorLines(h.lines, h.lang);
    h.lines.forEach((_, i) => {
      const b = el('button', 'hl-line', `<span class="ln">${i + 1}</span><span>${colored[i] || ' '}</span>`); b.type = 'button';
      b.onclick = () => {
        $$('.hl-line', box).forEach(x => { x.disabled = true; });
        const ok = i + 1 === h.bug;
        b.classList.add(ok ? 'right' : 'wrong'); if (!ok) $$('.hl-line', box)[h.bug - 1].classList.add('right');
        msg.hidden = false; msg.className = 'result-msg ' + (ok ? 'good' : 'bad');
        msg.innerHTML = `<b>${ok ? 'Bug tertangkap!' : 'Bukan baris itu.'}</b> <code>${esc(h.error)}</code><br>${rich(h.why)}<br>Perbaikan: <code>${esc(h.fix.trim())}</code>`;
        audioReady(); Sound.play(ok ? 'correct' : 'wrong'); if (ok) burstAt(b, '#4be3a3', 14);
      };
      codeBox.appendChild(b);
    });
    $('.chip-btn', box).onclick = e => { e.target.textContent = h.hint; e.target.disabled = true; };
  });
}

/* ---- Alur lima langkah debugging ---- */
function initStepper() {
  const box = $('#stepper'); if (!box) return;
  box.innerHTML = `<div class="steps"></div><div class="stp-say" aria-live="polite"></div>`;
  const wrap = $('.steps', box), say = $('.stp-say', box);
  STEPPER.forEach(([t, d], i) => {
    const b = el('button', 'stp', `<b>${i + 1}. ${t}</b><span>${d.split('.')[0]}.</span>`); b.type = 'button';
    b.onclick = () => { $$('.stp', box).forEach(x => x.classList.remove('on')); b.classList.add('on'); say.innerHTML = rich(d); audioReady(); Sound.play('pop'); };
    wrap.appendChild(b);
  });
  $$('.stp', box)[0].click();
}

/* ---- Terminal palsu yang mengetik sendiri ---- */
function initTerms() {
  $$('.term[data-term]').forEach(t => {
    const script = TERMS[t.dataset.term]; if (!script) return;
    t.innerHTML = `<div class="term-bar"><i></i><i></i><i></i><span>terminal</span></div><pre class="caret"></pre>`;
    const pre = $('pre', t); let run = 0, alive = false;
    async function play() {
      const me = ++run; alive = true; pre.innerHTML = '';
      for (const [cls, txt, pause] of script) {
        const line = el('span', cls); pre.appendChild(line);
        for (const ch of txt) { if (me !== run) return; line.textContent += ch; await new Promise(r => setTimeout(r, prefersReduced ? 0 : 14)); }
        pre.appendChild(document.createTextNode('\n'));
        await new Promise(r => setTimeout(r, pause));
      }
      await new Promise(r => setTimeout(r, 2200)); if (me === run && alive) play();
    }
    whenVisible(t, () => { if (!alive) play(); }, () => { alive = false; run++; });
  });
}

/* ---- Hitung skor ---- */
function initScoreCalc() {
  const box = $('#scorecalc'); if (!box) return;
  const [t, c, h] = ['#sc-time', '#sc-combo', '#sc-hint'].map(s => $(s, box)), out = $('#sc-out', box), tot = $('#sc-total', box), bar = $('#sc-bar', box);
  const CFG = { base: 100, tb: 4, cb: 25, hint: 40 };
  function upd() {
    const time = +t.value * CFG.tb, combo = (+c.value - 1) * CFG.cb, pen = h.checked ? CFG.hint : 0;
    const total = Math.max(20, CFG.base + time + combo - pen);
    $('#sc-time-v', box).textContent = t.value + ' dtk'; $('#sc-combo-v', box).textContent = 'x' + c.value;
    out.textContent = `poin = base + sisaWaktu x ${CFG.tb} + (kombo - 1) x ${CFG.cb} - petunjuk\n     = ${CFG.base} + ${t.value} x ${CFG.tb} + (${c.value} - 1) x ${CFG.cb} - ${pen}\n     = ${CFG.base} + ${time} + ${combo} - ${pen}`;
    tot.textContent = total;
    const sum = CFG.base + time + combo || 1;
    bar.innerHTML = `<i style="flex:${CFG.base};background:#3a56b4"></i><i style="flex:${time || 0.001};background:#1aa7dd"></i><i style="flex:${combo || 0.001};background:#ffd23f"></i>`;
  }
  [t, c, h].forEach(x => x.addEventListener('input', upd)); upd();
}

/* ---- Demo pewarna kode ---- */
function initHighlightDemo() {
  const box = $('#hl-demo'); if (!box) return;
  const ta = $('textarea', box), sel = $('select', box), out = $('#hl-out', box);
  const samples = { js: 'let umur = 17;\nif (umur >= 17) {\n  console.log("Boleh membuat KTP"); // ok\n}', py: 'def sapa(nama):\n    print("Halo, " + nama)  # salam\nsapa("Sari")', html: '<h1 class="judul">Halo</h1>\n<!-- komentar -->', css: '.kartu {\n  width: 200px;\n  background: #ff6347;\n}' };
  const upd = () => { const lines = ta.value.split('\n'); out.innerHTML = colorLines(lines, sel.value).join('\n'); };
  sel.onchange = () => { ta.value = samples[sel.value]; upd(); }; ta.oninput = upd;
  ta.value = samples.js; upd();
}

/* ---- Playground CSS ---- */
function initCssPlay() {
  const box = $('#csslab'); if (!box) return;
  const stage = $('.stage', box), btn = $('.btn', stage);
  const get = id => $(id, box), s = get('#cl-size'), r = get('#cl-radius'), d = get('#cl-depth'), a = get('#cl-alpha'), out = get('#cl-out');
  function upd() {
    stage.style.backgroundSize = `${s.value}px ${s.value}px`;
    stage.style.backgroundImage = `linear-gradient(rgba(111,214,255,${a.value / 100}) 1px, transparent 1px), linear-gradient(90deg, rgba(111,214,255,${a.value / 100}) 1px, transparent 1px)`;
    btn.style.borderRadius = r.value + 'px'; btn.style.boxShadow = `0 ${d.value}px 0 #b98f08`;
    out.textContent = `background-size: ${s.value}px ${s.value}px;   /* jarak garis grid */\nborder-radius: ${r.value}px;              /* kebulatan tombol */\nbox-shadow: 0 ${d.value}px 0 #b98f08;      /* "ketebalan" tombol */`;
  }
  [s, r, d, a].forEach(x => x.addEventListener('input', upd)); upd();
  btn.addEventListener('pointerdown', () => { audioReady(); Sound.play('click'); });
}
function initGlitchDemo() {
  const box = $('#glitchlab'); if (!box) return;
  const target = $('.gl-target', box);
  $('#gl-go', box).onclick = () => { audioReady(); glitch(target); shake(target); Sound.play('error'); };
}

/* ---- Studio Suara ---- */
function initStudio() {
  const box = $('#studio'); if (!box) return;
  const g = s => $(s, box);
  const type = g('#st-type'), f = g('#st-freq'), to = g('#st-to'), dur = g('#st-dur'), vol = g('#st-vol'), out = g('#st-out'), cv = g('canvas');
  const ctx2 = cv.getContext('2d'); let boost = 0, phase = 0, visible = false;
  const cfg = () => ({ freq: +f.value, to: +to.value || undefined, dur: +dur.value / 1000, type: type.value, vol: +vol.value / 100 });
  function label() {
    const c = cfg();
    g('#st-freq-v').textContent = f.value + ' Hz'; g('#st-to-v').textContent = +to.value ? to.value + ' Hz' : 'mati'; g('#st-dur-v').textContent = dur.value + ' ms'; g('#st-vol-v').textContent = vol.value + '%';
    out.textContent = `tone({ freq: ${c.freq},${c.to ? ' to: ' + c.to + ',' : ''} dur: ${c.dur}, type: '${c.type}', vol: ${c.vol} })`;
  }
  function play() { audioReady(); Sound.tone(cfg()); boost = 1; }
  function wave(p) {
    const t = type.value, x = p % (Math.PI * 2);
    if (t === 'sine') return Math.sin(p);
    if (t === 'square') return Math.sin(p) >= 0 ? 0.85 : -0.85;
    if (t === 'triangle') return (2 / Math.PI) * Math.asin(Math.sin(p));
    return 2 * (x / (Math.PI * 2)) - 1;
  }
  function draw() {
    const W = cv.width = cv.clientWidth * 2, H = cv.height = cv.clientHeight * 2;
    ctx2.clearRect(0, 0, W, H);
    ctx2.strokeStyle = 'rgba(111,214,255,.15)'; ctx2.lineWidth = 2; ctx2.beginPath(); ctx2.moveTo(0, H / 2); ctx2.lineTo(W, H / 2); ctx2.stroke();
    const cycles = Math.min(14, Math.max(1.5, +f.value / 90)), amp = (H / 2 - 12) * (0.35 + +vol.value / 100 * 0.65) * (0.7 + boost * 0.3);
    ctx2.strokeStyle = boost > 0.05 ? '#ffd23f' : '#6fd6ff'; ctx2.lineWidth = 3; ctx2.beginPath();
    for (let x = 0; x <= W; x += 3) { const y = H / 2 - wave((x / W) * cycles * Math.PI * 2 - phase) * amp; x ? ctx2.lineTo(x, y) : ctx2.moveTo(x, y); }
    ctx2.stroke(); phase += 0.12 + +f.value / 4000; boost *= 0.94;
    if (visible) requestAnimationFrame(draw);
  }
  whenVisible(cv, () => { visible = true; draw(); }, () => { visible = false; });
  [type, f, to, dur, vol].forEach(x => x.addEventListener('input', label)); label();
  g('#st-play').onclick = play;
  // Piano satu oktaf memakai pengaturan gelombang di atas
  const notes = [['C', 261.63], ['C#', 277.18], ['D', 293.66], ['D#', 311.13], ['E', 329.63], ['F', 349.23], ['F#', 369.99], ['G', 392], ['G#', 415.3], ['A', 440], ['A#', 466.16], ['B', 493.88], ['C', 523.25]];
  const keys = g('.keys');
  notes.forEach(([n, hz]) => {
    const k = el('button', 'key' + (n.includes('#') ? ' black' : ''), n); k.type = 'button'; k.title = hz + ' Hz';
    k.onpointerdown = () => { audioReady(); Sound.tone({ freq: hz, dur: Math.max(0.25, +dur.value / 1000), type: type.value, vol: +vol.value / 100 }); boost = 1; f.value = Math.round(hz); label(); };
    keys.appendChild(k);
  });
  // Resep efek game asli
  $$('[data-sfx]', box).forEach(b => { b.onclick = () => { audioReady(); Sound.play(b.dataset.sfx, b.dataset.arg ? +b.dataset.arg : undefined); boost = 1; }; });
  const mus = g('#st-music'); mus.onclick = () => { audioReady(); const on = Sound.toggleMusic(); mus.textContent = on ? 'Hentikan musik latar' : 'Putar musik latar'; };
}

/* ---- Lab Gerak ---- */
function initMotionLab() {
  const box = $('#motionlab'); if (!box) return;
  const stage = $('.stage', box), target = $('.m-target', stage), num = $('.big-number', stage);
  const on = (id, fn) => { $(id, box).onclick = () => { audioReady(); fn(); }; };
  on('#m-shake', () => { shake(target); Sound.play('wrong'); });
  on('#m-glitch', () => { glitch(target); Sound.play('error'); });
  on('#m-confetti', () => { confetti(); Sound.play('win'); });
  on('#m-count', () => { countUp(num, Math.round(Math.random() * 9000 + 500), 1000); Sound.play('pop'); });
  on('#m-combo', () => { comboBanner(3 + Math.floor(Math.random() * 4)); Sound.play('combo', 4); });
  on('#m-flash', () => { flash('rgba(75, 227, 163, .55)'); Sound.play('correct'); });
  on('#m-cheer', () => { mascot.react('cheer', 'Mantap!'); Sound.play('correct'); });
  on('#m-hurt', () => { mascot.react('hurt', 'Aduh, hampir!'); Sound.play('wrong'); });
  on('#m-squash', () => {
    const host = $('.demo-line', stage); $$('.bug-fx', host).forEach(x => x.remove()); squash(host);
  });
  stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; audioReady(); burst(e.clientX, e.clientY, ['#ffd23f', '#4be3a3', '#6fd6ff', '#ff9ecb'][Math.floor(Math.random() * 4)], 16); Sound.play('pop'); });
  enableTilt($$('.tilt-card', box));
}

/* ---- Lab Bug: pratinjau hidup rusak vs benar ---- */
function initLabTabs() {
  const box = $('#labtabs'); if (!box) return;
  box.innerHTML = `<div class="tabs" role="tablist"></div><div class="lab-panes"></div>`;
  const tabs = $('.tabs', box), panes = $('.lab-panes', box);
  LABS_DATA.forEach((l, i) => {
    const b = el('button', 'tabbtn', `${i + 1}. ${esc(l.title)}`); b.type = 'button'; b.setAttribute('role', 'tab'); tabs.appendChild(b);
    // Gaya dasar disisipkan agar pratinjau rapi (sama seperti di game).
    const BASE = '<style>body{font-family:system-ui,sans-serif;color:#1e293b}button{font:600 15px system-ui;padding:8px 14px;border-radius:8px;border:0;background:#2563eb;color:#fff;cursor:pointer}input{font:15px system-ui;padding:5px}</style>';
    const src = fixed => l.lines.map(x => (fixed && x.fix !== undefined ? x.fix : x.t)).join('\n').replace(/<head>/i, '<head>' + BASE);
    const bugIdx = l.lines.findIndex(x => x.bug);
    const pane = el('div', 'tabpane'); pane.hidden = true;
    pane.innerHTML = `
      <p><b>Gejala:</b> ${rich(l.symptom)}</p>
      <div class="codeblock"><div class="cap"><span>Baris ${bugIdx + 1}: yang salah dan perbaikannya</span></div><pre></pre></div>
      <div class="controls" style="align-items:flex-start">
        <div style="flex:1;min-width:220px"><b>Rusak</b><iframe title="rusak" sandbox="allow-scripts" style="width:100%;height:210px;border:1.5px solid var(--red-d);border-radius:12px;background:#fff"></iframe></div>
        <div style="flex:1;min-width:220px"><b>Diperbaiki</b><iframe title="benar" sandbox="allow-scripts" style="width:100%;height:210px;border:1.5px solid var(--green-d);border-radius:12px;background:#fff"></iframe></div>
      </div>
      <div class="note idea" style="margin-top:12px"><b>Cara menemukannya</b><p>${rich(LAB_TIPS[l.id] || '')}</p></div>
      <div class="note ok" style="margin-top:12px"><b>Kenapa terjadi?</b><p>${rich(l.why)}</p></div>`;
    $('pre', pane).innerHTML = `<span class="tk-cm">// rusak</span>\n${highlightDoc([l.lines[bugIdx].t]).join('')}\n<span class="tk-cm">// benar</span>\n${highlightDoc([l.lines[bugIdx].fix]).join('')}`;
    const [f1, f2] = $$('iframe', pane); f1.srcdoc = src(false); f2.srcdoc = src(true);
    panes.appendChild(pane);
    b.onclick = () => { $$('.tabbtn', tabs).forEach((x, k) => x.setAttribute('aria-selected', String(k === i))); $$('.tabpane', panes).forEach((p, k) => { p.hidden = k !== i; }); };
  });
  $$('.tabbtn', tabs)[0].click();
}

/* ---- Tantangan + progres ---- */
function initChallenges() {
  const list = $('#challenges'); if (!list) return;
  let done = new Set(store.get('chall', []));
  const ringEl = $('#ring'), ringTxt = $('#ring-txt'), sum = $('#ring-sum');
  function paint() {
    const n = done.size, pct = Math.round(n / CHALLENGES.length * 100);
    ringEl.style.setProperty('--p', pct); ringTxt.textContent = n + '/' + CHALLENGES.length;
    sum.textContent = n === CHALLENGES.length ? 'Semua tantangan selesai. Kamu sudah bisa membuat game debugging-mu sendiri!' : `Selesaikan tantangan satu per satu. Sisa ${CHALLENGES.length - n}.`;
  }
  CHALLENGES.forEach(c => {
    const card = el('div', 'chall' + (done.has(c.id) ? ' done' : ''));
    card.innerHTML = `<input type="checkbox" id="ch${c.id}" ${done.has(c.id) ? 'checked' : ''} aria-label="Selesai: ${esc(c.t)}"><h4>${c.id}. ${esc(c.t)}<span class="lvl">${c.lv}</span></h4><div class="where">${esc(c.where)}</div><p>${rich(c.p)}</p><details><summary>Petunjuk</summary><p style="margin-top:6px">${rich(c.h)}</p></details>`;
    $('input', card).onchange = e => {
      e.target.checked ? done.add(c.id) : done.delete(c.id); card.classList.toggle('done', e.target.checked); store.set('chall', [...done]); paint();
      if (e.target.checked) { audioReady(); Sound.play('correct'); burstAt(card, '#4be3a3', 16); if (done.size === CHALLENGES.length) { confetti(); Sound.play('win'); } }
    };
    list.appendChild(card);
  });
  paint();
}

/* ---- Kamus error ---- */
function initErrTable() {
  const box = $('#errtable'); if (!box) return;
  box.innerHTML = `<input class="filter" type="search" placeholder="Cari pesan error atau bahasa (mis. IndexError, CSS, null)..." aria-label="Cari"><div class="tablewrap"><table><thead><tr><th>Bahasa</th><th>Pesan / gejala</th><th>Artinya</th><th>Penyebab umum</th><th>Perbaikan</th></tr></thead><tbody></tbody></table></div>`;
  const tb = $('tbody', box), inp = $('.filter', box);
  const draw = q => { tb.innerHTML = ERRS.filter(r => r.join(' ').toLowerCase().includes(q.toLowerCase())).map(r => `<tr><td>${r[0]}</td><td><code>${esc(r[1])}</code></td><td>${rich(r[2])}</td><td>${rich(r[3])}</td><td>${rich(r[4])}</td></tr>`).join('') || '<tr><td colspan="5">Tidak ada yang cocok.</td></tr>'; };
  inp.oninput = () => draw(inp.value); draw('');
}

/* ---- Pembuat soal ---- */
function initQuizMaker() {
  const box = $('#quizmaker'); if (!box) return;
  const g = s => $(s, box), out = g('#qm-out');
  function upd() {
    const opts = [1, 2, 3, 4].map(n => g('#qm-o' + n).value || `Pilihan ${n}`);
    const obj = { cat: g('#qm-cat').value, q: g('#qm-q').value || 'Tulis pertanyaanmu di sini', opts, ans: +g('#qm-ans').value, why: g('#qm-why').value || 'Tulis penjelasan singkat.' };
    out.innerHTML = colorLines(JSON.stringify(obj, null, 1).split('\n'), 'js').join('\n');
    out.dataset.raw = JSON.stringify(obj, null, 1);
  }
  $$('input, select, textarea', box).forEach(x => x.addEventListener('input', upd)); upd();
  g('#qm-copy').onclick = async e => { try { await navigator.clipboard.writeText(out.dataset.raw); e.target.textContent = 'Tersalin!'; } catch { e.target.textContent = 'Blok lalu Ctrl+C'; } setTimeout(() => { e.target.textContent = 'Salin JSON'; }, 1600); };
}

/* ---- Kerangka: bab, navigasi, progres ---- */
function initChapters() {
  const chapters = $$('.chapter'), toc = $('#toc');
  chapters.forEach((c, i) => {
    const head = el('header', 'ch-head', `<div class="in"><div class="ch-no">Bab ${i + 1}</div><h2>${esc(c.dataset.title)}</h2><p>${esc(c.dataset.sum || '')}</p></div><svg class="deco" aria-hidden="true"><use href="#bug"/></svg>`);
    c.prepend(head);
    const li = el('li', '', `<a href="#${c.id}"><b>${i + 1}</b>${esc(c.dataset.title)}</a>`); toc.appendChild(li);
  });
  const links = $$('#toc a');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); } }), { rootMargin: '-30% 0px -60% 0px' });
  chapters.forEach(c => io.observe(c));
  const bar = $('.progress i');
  const onScroll = () => { const h = document.documentElement; bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1) * 100) + '%'; };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const side = $('.side'), scrim = $('.scrim'), mb = $('.menu-btn');
  const toggle = open => { side.classList.toggle('open', open); scrim.hidden = !open; };
  mb.onclick = () => toggle(!side.classList.contains('open')); scrim.onclick = () => toggle(false);
  links.forEach(a => a.addEventListener('click', () => toggle(false)));
  $$('.reveal, .figure, .demo, .chall-top').forEach(x => { x.classList.add('reveal'); });
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { threshold: 0.08 });
  $$('.reveal').forEach(x => rio.observe(x));
}

function initCover() {
  const h = $('.cover h1'); if (!h) return;
  h.innerHTML = [...h.textContent].map((ch, i) => `<span style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  $('#cover-bug')?.addEventListener('click', () => { audioReady(); Sound.play('squash'); burstAt($('#cover-bug'), '#ffd23f', 18); });
}

/* ---- Mulai ---- */
document.addEventListener('pointerdown', () => Sound.unlock(), { once: true });
initCodeBlocks(); initWalks(); initTrees(); initTabs(); initChecks(); initHunts(); initStepper(); initTerms();
initScoreCalc(); initHighlightDemo(); initCssPlay(); initGlitchDemo(); initStudio(); initMotionLab(); initLabTabs();
initChallenges(); initErrTable(); initQuizMaker(); initChapters(); initCover();
