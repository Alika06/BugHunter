/*
 * build_slides.js - membuat slides/BugHunter.pptx
 * Jalankan (butuh Node.js + pptxgenjs, react-icons, react, react-dom, sharp):
 *     node slides/build_slides.js
 */
const path = require('path');
const pptxgen = require('pptxgenjs');
const sharp = require('sharp');
const React = require('react');
const RDS = require('react-dom/server');
const fa = require('react-icons/fa');

// ---------- Palet (sama dengan game) ----------
const C = {
  ink: '0D1B4C', deep: '081334', panel: '142A70', line: '3A56B4', paper: 'F2F6FF', white: 'FFFFFF',
  sun: 'FFD23F', sunDeep: 'B98F08', err: 'FF6B6B', ok: '4BE3A3', cyan: '6FD6FF', pink: 'FF9ECB', orange: 'FFA94D',
  tx: '15214E', mute: '4A5888', mute2: 'A7B9EE'
};
const F = 'Calibri', M = 'Courier New';

// ---------- Ikon & gambar ----------
async function faIcon(name, color) {
  const Comp = fa[name];
  if (!Comp) throw new Error('Ikon tidak ada: ' + name);
  const svg = RDS.renderToStaticMarkup(React.createElement(Comp, { color: '#' + color, size: '256' }));
  const buf = await sharp(Buffer.from(svg), { density: 300 }).resize(256, 256).png().toBuffer();
  return 'image/png;base64,' + buf.toString('base64');
}
const bugSvg = (c, m) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g fill="none" stroke="#${c}" stroke-width="3" stroke-linecap="round"><path d="M27 9 21 2M37 9l6-7"/><path d="M18 30 6 24M18 40 5 42M21 51 10 60"/><path d="M46 30l12-6M46 40l13 2M43 51l11 9"/></g><ellipse cx="32" cy="38" rx="15" ry="19" fill="#${c}"/><circle cx="32" cy="16" r="9" fill="#${c}"/><path d="M32 24v32" stroke="#${m}" stroke-width="2.5"/><circle cx="25.5" cy="36" r="3" fill="#${m}"/><circle cx="38.5" cy="45" r="3" fill="#${m}"/></svg>`;
async function svgPng(svg, w = 512, h = 512) {
  const buf = await sharp(Buffer.from(svg), { density: 400 }).resize(w, h).png().toBuffer();
  return 'image/png;base64,' + buf.toString('base64');
}
function waveSvg(type) {
  const W = 200, H = 70, pts = [];
  for (let x = 0; x <= W; x += 2) {
    const p = (x / W) * 2 * Math.PI * 2;
    let y;
    if (type === 'sine') y = Math.sin(p);
    else if (type === 'triangle') y = (2 / Math.PI) * Math.asin(Math.sin(p));
    else if (type === 'square') y = Math.sin(p) >= 0 ? 0.85 : -0.85;
    else y = 2 * ((p / (2 * Math.PI)) % 1) - 1;
    pts.push(`${x},${(H / 2 - y * 26).toFixed(1)}`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><polyline points="${pts.join(' ')}" fill="none" stroke="#${C.ink}" stroke-width="3" stroke-linejoin="round"/></svg>`;
}

// ---------- Pewarna kode untuk slide ----------
const TOK = { kw: C.pink, st: C.ok, nu: C.orange, cm: '7189D1', tg: C.cyan, at: C.sun, fn: 'B9C8FF' };
const RULES = {
  js: [[/\/\/.*/, 'cm'], [/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`/, 'st'], [/\b\d+(?:\.\d+)?\b/, 'nu'], [/\b(?:const|let|var|function|return|if|else|for|while|new|true|false|null)\b/, 'kw'], [/\b[A-Za-z_]\w*(?=\()/, 'fn']],
  py: [[/#.*/, 'cm'], [/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/, 'st'], [/\b\d+(?:\.\d+)?\b/, 'nu'], [/\b(?:def|return|if|elif|else|for|while|in|import|from|class|True|False|None)\b/, 'kw'], [/\b[A-Za-z_]\w*(?=\()/, 'fn']],
  html: [[/<!--.*?-->/, 'cm'], [/"[^"]*"|'[^']*'/, 'st'], [/<!?\/?[A-Za-z][\w-]*|\/?>/, 'tg'], [/\b[A-Za-z-]+(?==)/, 'at']],
  css: [[/\/\*.*?\*\//, 'cm'], [/"[^"]*"/, 'st'], [/^[.#@]?[\w\s.#:>,%-]*(?=\s*\{)/, 'tg'], [/#[0-9a-fA-F]{3,8}\b/, 'nu'], [/[a-z-]+(?=\s*:)/, 'at'], [/-?\d+(?:\.\d+)?(?:px|rem|em|s|ms|%)?/, 'nu']],
  plain: []
};
function codeRuns(lines, lang) {
  const rules = RULES[lang] || [];
  const out = [];
  lines.forEach((line, li) => {
    const last = li === lines.length - 1;
    const push = (text, color, brk) => out.push({ text, options: { color, breakLine: brk } });
    if (!rules.length || !line) { push(line || ' ', C.paper, !last); return; }
    const re = new RegExp(rules.map(r => '(' + r[0].source + ')').join('|'), 'g');
    let i = 0, m; const parts = [];
    while ((m = re.exec(line))) {
      if (m[0] === '') { re.lastIndex++; continue; }
      const k = m.slice(1).findIndex(g => g !== undefined);
      if (m.index > i) parts.push([line.slice(i, m.index), C.paper]);
      parts.push([m[0], TOK[rules[k][1]]]);
      i = m.index + m[0].length;
    }
    if (i < line.length) parts.push([line.slice(i), C.paper]);
    parts.forEach((p, pi) => push(p[0], p[1], pi === parts.length - 1 && !last));
  });
  return out;
}

async function main() {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_16x9';               // 10 x 5.625 inci
  pres.title = 'Bug Hunter: membuat game debugging';
  pres.author = 'Bug Hunter';

  const bugSun = await svgPng(bugSvg(C.sun, C.ink));
  const bugInk = await svgPng(bugSvg(C.ink, C.paper));
  const bugOk = await svgPng(bugSvg(C.ok, C.ink));
  const bugErr = await svgPng(bugSvg(C.err, C.ink));
  const ic = {};
  const need = [['FaQuestion', C.ink], ['FaSearch', C.ink], ['FaFlask', C.ink], ['FaVolumeUp', C.sun], ['FaMusic', C.ink], ['FaBolt', C.ink], ['FaStar', C.ink], ['FaSortNumericUp', C.ink], ['FaFire', C.ink], ['FaMousePointer', C.ink], ['FaHeartBroken', C.ink], ['FaLock', C.ink], ['FaEyeSlash', C.ink], ['FaUniversalAccess', C.ink], ['FaTerminal', C.ink], ['FaCogs', C.ink], ['FaRocket', C.ink], ['FaGitAlt', C.ink], ['FaLayerGroup', C.ink], ['FaCheck', C.ink], ['FaPython', C.ink], ['FaJsSquare', C.ink], ['FaHtml5', C.ink], ['FaCss3Alt', C.ink], ['FaDatabase', C.ink], ['FaBook', C.sun], ['FaPlay', C.ink], ['FaBug', C.ink]];
  for (const [n, col] of need) ic[n + col] = await faIcon(n, col);
  const I = (n, col = C.ink) => ic[n + col];
  const waves = {};
  for (const t of ['sine', 'triangle', 'square', 'sawtooth']) waves[t] = await svgPng(waveSvg(t), 800, 280);

  // ---------- pembantu ----------
  const shadow = () => ({ type: 'outer', color: '000000', opacity: 0.14, blur: 8, offset: 2, angle: 90 });
  const RR = pres.shapes.ROUNDED_RECTANGLE, OV = pres.shapes.OVAL, RE = pres.shapes.RECTANGLE, LN = pres.shapes.LINE;

  function base(title, notes, opts = {}) {
    const s = pres.addSlide();
    s.background = { color: C.paper };
    s.addText(title, { x: 0.5, y: 0.35, w: 8.0, h: 0.75, fontFace: F, fontSize: 32, bold: true, color: C.ink, isTextBox: true, margin: 0, valign: 'middle' });
    s.addShape(OV, { x: 8.95, y: 0.4, w: 0.6, h: 0.6, fill: { color: C.ink }, line: { color: C.ink, width: 0 } });
    s.addImage({ data: bugSun, x: 9.08, y: 0.53, w: 0.34, h: 0.34 });
    if (notes) s.addNotes(notes);
    return s;
  }
  function card(s, x, y, w, h, fill = C.white) { s.addShape(RR, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: 'D3DDF4', width: 0.75 }, shadow: shadow() }); }
  function badge(s, x, y, d, fill, img) {
    s.addShape(OV, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill, width: 0 } });
    const p = d * 0.24; s.addImage({ data: img, x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p });
  }
  function txt(s, t, x, y, w, h, o = {}) {
    s.addText(t, Object.assign({ x, y, w, h, fontFace: F, fontSize: 14, color: C.tx, isTextBox: true, margin: 0, valign: 'top' }, o));
  }
  function codePanel(s, x, y, w, h, lines, lang, size = 11, cap, pad = 0.2) {
    s.addShape(RR, { x, y, w, h, rectRadius: 0.1, fill: { color: C.deep }, line: { color: C.deep, width: 0 } });
    if (cap) txt(s, cap, x + pad, y + 0.1, w - 2 * pad, 0.25, { fontFace: M, fontSize: 9, color: C.mute2 });
    s.addText(codeRuns(lines, lang), { x: x + pad, y: y + (cap ? 0.4 : 0.15), w: w - 2 * pad, h: h - (cap ? 0.55 : 0.3), fontFace: M, fontSize: size, color: C.paper, isTextBox: true, margin: 0, valign: 'top' });
  }
  function arrow(s, x1, y1, x2, y2, color = C.line) {
    s.addShape(LN, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), flipH: x2 < x1, flipV: y2 < y1, line: { color, width: 2, endArrowType: 'triangle' } });
  }
  function box(s, x, y, w, h, title, sub, dark = false) {
    s.addShape(RR, { x, y, w, h, rectRadius: 0.1, fill: { color: dark ? C.ink : C.white }, line: { color: dark ? C.ink : C.line, width: 1.25 }, shadow: shadow() });
    txt(s, title, x, y + h * 0.16, w, h * 0.4, { fontSize: 14, bold: true, color: dark ? C.white : C.tx, align: 'center', valign: 'middle' });
    if (sub) txt(s, sub, x, y + h * 0.55, w, h * 0.3, { fontSize: 10.5, color: dark ? C.mute2 : C.mute, align: 'center', valign: 'top' });
  }

  // =========================================================
  // 1. JUDUL (gelap)
  // =========================================================
  {
    const s = pres.addSlide(); s.background = { color: C.ink };
    s.addShape(OV, { x: 6.1, y: 0.85, w: 3.7, h: 3.7, fill: { color: C.panel }, line: { color: C.line, width: 1.5 } });
    s.addShape(OV, { x: 5.7, y: 3.9, w: 0.9, h: 0.9, fill: { color: C.ink }, line: { color: C.cyan, width: 1.5 } });
    s.addImage({ data: bugSun, x: 6.95, y: 1.7, w: 2.0, h: 2.0 });
    txt(s, 'Bug Hunter', 0.6, 1.3, 5.5, 1.3, { fontSize: 62, bold: true, color: C.paper, valign: 'middle' });
    txt(s, 'Membuat game debugging dengan HTML, CSS, JavaScript, dan Python. Lengkap dengan suara dan animasi.', 0.6, 2.75, 5.0, 1.2, { fontSize: 20, color: C.mute2 });
    ['HTML', 'CSS', 'JavaScript', 'Python'].forEach((t, i) => {
      const x = 0.6 + [0, 0.95, 1.75, 3.2][i], w = [0.8, 0.7, 1.35, 1.0][i];
      s.addShape(RR, { x, y: 4.45, w, h: 0.42, rectRadius: 0.21, fill: { color: C.sun }, line: { color: C.sun, width: 0 } });
      txt(s, t, x, 4.45, w, 0.42, { fontSize: 13, bold: true, color: C.ink, align: 'center', valign: 'middle' });
    });
    s.addNotes('Sambutan. Bug Hunter adalah game belajar debugging yang kita bangun bersama. Tujuan sesi: memahami bagaimana game ini bekerja sampai kalian bisa mengubah dan mengembangkannya sendiri.');
  }

  // =========================================================
  // 2. TIGA MODE
  // =========================================================
  {
    const s = base('Tiga mode permainan', 'Jelaskan tiga mode. Kuis melatih konsep, Buru Bug melatih membaca kode, Lab Bug melatih memakai DevTools dan melihat dampak bug secara nyata.');
    const modes = [
      ['FaQuestion', 'Kuis IT', '10 soal pilihan ganda dari HTML, CSS, JavaScript, dan Python.', '20 detik per soal'],
      ['FaSearch', 'Buru Bug', 'Klik baris kode yang mengandung bug sebelum waktu habis.', '6 potongan kode'],
      ['FaFlask', 'Lab Bug', 'Proyek mini yang rusak. Lihat bug beraksi, lalu perbaiki.', '5 proyek hidup']
    ];
    modes.forEach((m, i) => {
      const x = 0.5 + i * 3.1;
      card(s, x, 1.35, 2.8, 2.75);
      badge(s, x + 0.25, 1.6, 0.8, C.sun, I(m[0]));
      txt(s, m[1], x + 0.25, 2.55, 2.3, 0.4, { fontSize: 20, bold: true, color: C.ink });
      txt(s, m[2], x + 0.25, 2.98, 2.3, 0.75, { fontSize: 12.5, color: C.tx });
      txt(s, m[3], x + 0.25, 3.72, 2.3, 0.3, { fontSize: 11.5, bold: true, color: C.mute });
    });
    s.addShape(RR, { x: 0.5, y: 4.4, w: 9.0, h: 0.75, rectRadius: 0.12, fill: { color: C.ink }, line: { color: C.ink, width: 0 } });
    s.addImage({ data: I('FaVolumeUp', C.sun), x: 0.75, y: 4.6, w: 0.35, h: 0.35 });
    txt(s, 'Ditambah suara dari rumus (Web Audio), maskot serangga yang bereaksi, ledakan partikel, layar glitch, dan banner kombo.', 1.3, 4.4, 8.0, 0.75, { fontSize: 13.5, color: C.paper, valign: 'middle' });
  }

  // =========================================================
  // 3. ISI PAKET
  // =========================================================
  {
    const s = base('Isi paket zip', 'Tunjukkan struktur folder. Tekankan bahwa data ada di satu file, dan bahwa ada tiga cara belajar: main gamenya, baca ebook, dan kerjakan tantangan.');
    codePanel(s, 0.5, 1.35, 4.7, 3.85, [
      'bug-hunter/', '  data/game-data.json', '  web/', '    index.html', '    css/style.css', '    js/game.js', '    js/sound.js', '    js/effects.js', '  python/', '    quiz_cli.py', '    bug_runner.py', '    bug_lab/  (5 file rusak)', '  bug-lab/web/  (5 proyek)', '  tools/build.py', '  ebook/ebook.html', '  slides/BugHunter.pptx'
    ], 'plain', 11, 'struktur folder');
    const stats = [['22', 'soal kuis'], ['12', 'soal buru bug'], ['5', 'lab web + 5 lab Python'], ['4', 'bahasa: HTML, CSS, JS, Python']];
    stats.forEach((st, i) => {
      const x = 5.5 + (i % 2) * 2.05, y = 1.35 + Math.floor(i / 2) * 1.95;
      card(s, x, y, 1.95, 1.75);
      txt(s, st[0], x, y + 0.2, 1.95, 0.85, { fontSize: 48, bold: true, color: C.ink, align: 'center', valign: 'middle' });
      txt(s, st[1], x + 0.15, y + 1.05, 1.65, 0.6, { fontSize: 12, color: C.mute, align: 'center' });
    });
  }

  // =========================================================
  // 4. ALUR KERJA
  // =========================================================
  {
    const s = base('Cara kerja program', 'Ikuti aliran dari kiri ke kanan: data JSON diubah build.py menjadi data.js, dibaca game.js yang memegang state, lalu ditampilkan ke layar. Bagian bawah menjelaskan pola yang berulang: event, update state, render.');
    const items = [['game-data.json', 'sumber data'], ['build.py', 'pabrik kecil'], ['data.js', 'GAME_DATA'], ['game.js', 'state + logika'], ['Layar', 'HTML + CSS']];
    items.forEach((it, i) => {
      const x = 0.5 + i * 1.875;
      box(s, x, 1.4, 1.5, 0.95, it[0], it[1], i === 1 || i === 3);
      if (i < 4) arrow(s, x + 1.5, 1.875, x + 1.875, 1.875, C.line);
    });
    txt(s, 'Tiga langkah yang terus berulang', 0.5, 2.85, 6, 0.4, { fontSize: 18, bold: true, color: C.ink });
    const loop = [['1', 'Event', 'Pemain mengklik jawaban atau waktu habis'], ['2', 'Update state', 'Skor, nyawa, dan kombo diubah'], ['3', 'Render', 'Tampilan digambar ulang sesuai state']];
    loop.forEach((l, i) => {
      const x = 0.5 + i * 3.1;
      card(s, x, 3.35, 2.8, 1.75);
      s.addShape(OV, { x: x + 0.2, y: 3.55, w: 0.55, h: 0.55, fill: { color: C.ink }, line: { color: C.ink, width: 0 } });
      txt(s, l[0], x + 0.2, 3.55, 0.55, 0.55, { fontSize: 20, bold: true, color: C.sun, align: 'center', valign: 'middle' });
      txt(s, l[1], x + 0.95, 3.55, 1.7, 0.55, { fontSize: 16, bold: true, color: C.ink, valign: 'middle' });
      txt(s, l[2], x + 0.2, 4.25, 2.4, 0.75, { fontSize: 12.5, color: C.tx });
      if (i < 2) arrow(s, x + 2.8, 4.2, x + 3.1, 4.2, C.line);
    });
  }

  // =========================================================
  // 5. HTML
  // =========================================================
  {
    const s = base('HTML: satu layar, satu section', 'HTML hanya kerangka. Setiap layar adalah satu section; yang aktif ditentukan atribut hidden. Isi soal sengaja dikosongkan, nanti diisi JavaScript.');
    codePanel(s, 0.5, 1.35, 5.2, 3.8, [
      '<section class="screen sheet"', '         data-screen="quiz" hidden>', '  <div class="row">', '    <span class="chip" id="quiz-cat"></span>', '    <span class="meta" id="quiz-meta"></span>', '  </div>', '  <h2 id="quiz-q"></h2>', '  <div id="quiz-options"></div>', '  <div class="feedback" id="quiz-feedback"', '       hidden aria-live="polite">', '  </div>', '</section>'
    ], 'html', 11, 'web/index.html');
    const rows = [['FaEyeSlash', 'hidden', 'Menyembunyikan layar sampai JavaScript menampilkannya.'], ['FaLayerGroup', 'data-screen', 'Nama layar. game.js mencocokkannya saat berpindah.'], ['FaUniversalAccess', 'aria-live', 'Pembaca layar mengumumkan umpan balik saat muncul.']];
    rows.forEach((r, i) => {
      const y = 1.35 + i * 1.3;
      badge(s, 6.0, y + 0.1, 0.7, C.sun, I(r[0]));
      txt(s, r[1], 6.9, y, 2.6, 0.35, { fontFace: M, fontSize: 14, bold: true, color: C.ink });
      txt(s, r[2], 6.9, y + 0.38, 2.6, 0.8, { fontSize: 12.5, color: C.tx });
    });
  }

  // =========================================================
  // 6. CSS
  // =========================================================
  {
    const s = base('CSS: variabel dan tombol', 'Ganti satu variabel warna, semua elemen ikut berubah. Tombol terasa bisa ditekan karena bayangan keras tanpa blur yang menipis saat ditekan.');
    const sw = [['ink', C.ink], ['sun', C.sun], ['ok', C.ok], ['err', C.err], ['cyan', C.cyan], ['pink', C.pink]];
    sw.forEach((c, i) => {
      const x = 0.5 + i * 1.5;
      s.addShape(RR, { x, y: 1.35, w: 1.3, h: 0.85, rectRadius: 0.1, fill: { color: c[1] }, line: { color: 'D3DDF4', width: 0.75 } });
      txt(s, '--' + c[0], x, 2.28, 1.3, 0.25, { fontFace: M, fontSize: 10.5, bold: true, color: C.ink, align: 'center' });
      txt(s, '#' + c[1].toLowerCase(), x, 2.5, 1.3, 0.22, { fontFace: M, fontSize: 9.5, color: C.mute, align: 'center' });
    });
    codePanel(s, 0.5, 3.0, 5.6, 2.2, [
      '.btn {', '  background: var(--sun);', '  color: var(--ink);', '  box-shadow: 0 4px 0 var(--sun-deep);', '}', '.btn:active {', '  transform: translateY(3px);', '  box-shadow: 0 1px 0 var(--sun-deep);', '}'
    ], 'css', 11, 'web/css/style.css');
    // tombol tiruan: bayangan keras = ketebalan
    s.addShape(RR, { x: 6.85, y: 3.72, w: 2.3, h: 0.7, rectRadius: 0.12, fill: { color: C.sunDeep }, line: { color: C.sunDeep, width: 0 } });
    s.addShape(RR, { x: 6.85, y: 3.6, w: 2.3, h: 0.7, rectRadius: 0.12, fill: { color: C.sun }, line: { color: C.sun, width: 0 } });
    txt(s, 'Lanjut', 6.85, 3.6, 2.3, 0.7, { fontSize: 18, bold: true, color: C.ink, align: 'center', valign: 'middle' });
    txt(s, 'Bayangan keras tanpa blur tampak sebagai "ketebalan". Saat ditekan, tombol turun sebesar ketebalan itu.', 6.4, 4.5, 3.1, 0.7, { fontSize: 11.5, color: C.mute });
  }

  // =========================================================
  // 7. STATE
  // =========================================================
  {
    const s = base('State: ingatan game', 'State adalah satu objek yang menyimpan semua yang berubah. Aturan emas: tampilan mengikuti state. Guru dapat menunjuk locked sebagai contoh pagar pengaman.');
    codePanel(s, 0.5, 1.35, 5.0, 3.85, [
      'const state = {', '  mode: null,     // quiz | hunt', '  list: [],       // soal terpilih', '  idx: 0,         // nomor soal', '  score: 0,', '  lives: 0,', '  combo: 0,', '  timeLeft: 0,', '  locked: false,  // cegah klik ganda', '  current: null', '};'
    ], 'js', 12, 'web/js/game.js');
    const pts = [['Satu sumber kebenaran', 'Skor, nyawa, dan kombo hanya ada di sini.'], ['Tampilan mengikuti state', 'Ubah state, panggil render, layar ikut berubah.'], ['Pagar pengaman', 'locked mencegah klik ganda menambah skor dua kali.']];
    pts.forEach((p, i) => {
      const y = 1.35 + i * 1.3;
      card(s, 5.8, y, 3.7, 1.15);
      txt(s, p[0], 6.0, y + 0.12, 3.3, 0.35, { fontSize: 15, bold: true, color: C.ink });
      txt(s, p[1], 6.0, y + 0.5, 3.3, 0.6, { fontSize: 12.5, color: C.tx });
    });
  }

  // =========================================================
  // 8. RUMUS SKOR (grafik native)
  // =========================================================
  {
    const s = base('Rumus skor di judge()', 'Bacakan rumusnya lalu contoh 215. Grafik memperlihatkan bahwa bonus kombo membuat skor naik 25 poin untuk setiap jawaban benar beruntun.');
    card(s, 0.5, 1.35, 4.2, 1.6);
    txt(s, 'poin = dasar + sisaWaktu x 4 + (kombo - 1) x 25 - petunjuk', 0.7, 1.45, 3.8, 0.9, { fontFace: M, fontSize: 12.5, bold: true, color: C.ink, valign: 'middle' });
    txt(s, 'Minimal 20 poin (Math.max)', 0.7, 2.45, 3.8, 0.3, { fontSize: 11.5, color: C.mute });
    s.addShape(RR, { x: 0.5, y: 3.2, w: 4.2, h: 1.95, rectRadius: 0.12, fill: { color: C.ink }, line: { color: C.ink, width: 0 } });
    txt(s, 'Contoh', 0.75, 3.32, 3.7, 0.3, { fontSize: 12, color: C.mute2 });
    txt(s, 'Kombo 4, sisa 10 detik', 0.75, 3.62, 3.7, 0.3, { fontSize: 13.5, color: C.paper });
    txt(s, '100 + 40 + 75 =', 0.75, 4.05, 2.0, 0.6, { fontFace: M, fontSize: 14, color: C.paper, valign: 'middle' });
    txt(s, '215', 2.75, 3.95, 1.8, 0.95, { fontSize: 50, bold: true, color: C.sun, valign: 'middle' });
    s.addChart(pres.charts.BAR, [{ name: 'Poin', labels: ['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8'], values: [140, 165, 190, 215, 240, 265, 290, 315] }], {
      x: 5.0, y: 1.3, w: 4.5, h: 3.9, barDir: 'col', chartColors: [C.line], showTitle: true, title: 'Poin per kombo (sisa waktu 10 dtk)', titleFontSize: 13, titleColor: C.ink, titleFontFace: F,
      showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 10, dataLabelColor: C.ink, showLegend: false,
      catAxisLabelColor: C.mute, valAxisLabelColor: C.mute, catAxisLabelFontSize: 10, valAxisLabelFontSize: 10, valGridLine: { color: 'D3DDF4', size: 0.5 }, catGridLine: { style: 'none' }, valAxisMinVal: 0, valAxisMaxVal: 360
    });
  }

  // =========================================================
  // 9. SUARA
  // =========================================================
  {
    const s = base('Suara dari rumus', 'Tidak ada file mp3. Oscillator membuat gelombang, Gain mengatur volume dan amplop, lalu keluar ke speaker. Empat bentuk gelombang memberi warna bunyi berbeda.');
    box(s, 0.5, 1.3, 2.4, 0.95, 'Oscillator', 'membuat gelombang nada');
    box(s, 3.8, 1.3, 2.4, 0.95, 'Gain', 'volume + amplop', true);
    box(s, 7.1, 1.3, 2.4, 0.95, 'Speaker', 'ctx.destination');
    arrow(s, 2.9, 1.775, 3.8, 1.775); arrow(s, 6.2, 1.775, 7.1, 1.775);
    [['sine', 'sine', 'lembut'], ['triangle', 'triangle', 'tumpul'], ['square', 'square', 'khas 8-bit'], ['sawtooth', 'sawtooth', 'kasar']].forEach((w, i) => {
      const x = 0.5 + i * 2.28;
      card(s, x, 2.55, 2.05, 1.65);
      s.addImage({ data: waves[w[0]], x: x + 0.2, y: 2.68, w: 1.65, h: 0.58 });
      txt(s, w[1], x, 3.4, 2.05, 0.3, { fontFace: M, fontSize: 12.5, bold: true, color: C.ink, align: 'center' });
      txt(s, w[2], x, 3.72, 2.05, 0.3, { fontSize: 12, color: C.mute, align: 'center' });
    });
    s.addShape(RR, { x: 0.5, y: 4.45, w: 9.0, h: 0.7, rectRadius: 0.12, fill: { color: C.ink }, line: { color: C.ink, width: 0 } });
    txt(s, 'f = 440 x 2^(n/12)      +1 semitone = x 1,0595      +1 oktaf = x 2', 0.5, 4.45, 9.0, 0.7, { fontFace: M, fontSize: 13, color: C.paper, align: 'center', valign: 'middle' });
  }

  // =========================================================
  // 10. RESEP EFEK
  // =========================================================
  {
    const s = base('Resep efek suara', 'Setiap efek adalah gabungan beberapa nada pendek. Kombo memakai rumus semitone supaya nadanya makin tinggi. Amplop suara: naik cepat lalu meredup, dan tidak menuju nol murni.');
    const H = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink }, fontFace: F, fontSize: 13 } });
    const R = (a, b, c) => [{ text: a, options: { bold: true, color: C.ink, fontFace: F, fontSize: 12.5 } }, { text: b, options: { color: C.tx, fontFace: F, fontSize: 12 } }, { text: c, options: { color: C.mute, fontFace: F, fontSize: 12 } }];
    s.addTable([
      [H('Efek'), H('Resep'), H('Kesan')],
      R('Benar', '4 nada naik: C, E, G, C tinggi (triangle)', 'Tangga, "yeay"'),
      R('Salah', '220 Hz meluncur ke 70 Hz (sawtooth) + desis noise', 'Jatuh, "yah"'),
      R('Squash', 'Noise disaring + nada persegi jatuh cepat', 'Splat'),
      R('Kombo', '440 x 2^(n/12), tiga nada akor', 'Makin tinggi tiap kombo'),
      R('Scan / Fix', 'Sapuan naik 200 ke 1500 Hz, lalu tiga nada cerah', 'Mesin bekerja, beres')
    ], { x: 0.5, y: 1.35, w: 9.0, colW: [1.5, 5.0, 2.5], border: { type: 'solid', color: 'D3DDF4', pt: 0.75 }, fill: { color: C.white }, rowH: 0.42, margin: [0.05, 0.12, 0.05, 0.12], valign: 'middle' });
    codePanel(s, 0.5, 4.0, 9.0, 1.2, [
      'osc.frequency.setValueAtTime(freq, t0);', 'amp.gain.setValueAtTime(0.0001, t0);                       // mulai nyaris hening', 'amp.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);       // naik cepat', 'amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);     // meredup'
    ], 'js', 10.5);
  }

  // =========================================================
  // 11. TIGA TINGKAT ANIMASI
  // =========================================================
  {
    const s = base('Animasi: tiga tingkat', 'Mulai dari yang paling sederhana. transition untuk perubahan A ke B, keyframes untuk rangkaian pose, JavaScript untuk gerak yang bergantung data atau acak.');
    const cols = [
      ['1', 'transition', 'Perubahan A ke B saat keadaan berubah', 'Hover tombol, ikon nyawa mengecil', ['.mode {', '  transition: transform .18s;', '}', '.mode:hover {', '  transform: translateY(-4px);', '}'], 'css'],
      ['2', '@keyframes', 'Rangkaian pose yang tetap', 'Glitch, shake, maskot bersorak', ['@keyframes shake {', '  20% { translate: -9px; }', '  40% { translate: 8px; }', '}', '.shake {', '  animation: shake .4s;', '}'], 'css'],
      ['3', 'JavaScript', 'Gerak yang bergantung data atau acak', 'Partikel, skor berputar, kartu 3D', ['dot.animate([', '  { scale: 1 },', '  { scale: 0 }', '], { duration: 600 });'], 'js']
    ];
    cols.forEach((c, i) => {
      const x = 0.5 + i * 3.1;
      card(s, x, 1.3, 2.8, 3.9);
      s.addShape(OV, { x: x + 0.2, y: 1.5, w: 0.55, h: 0.55, fill: { color: C.ink }, line: { color: C.ink, width: 0 } });
      txt(s, c[0], x + 0.2, 1.5, 0.55, 0.55, { fontSize: 20, bold: true, color: C.sun, align: 'center', valign: 'middle' });
      txt(s, c[1], x + 0.9, 1.5, 1.8, 0.55, { fontFace: M, fontSize: 15, bold: true, color: C.ink, valign: 'middle' });
      txt(s, c[2], x + 0.2, 2.2, 2.4, 0.55, { fontSize: 12.5, color: C.tx });
      txt(s, 'Di game: ' + c[3], x + 0.2, 2.75, 2.4, 0.5, { fontSize: 11.5, color: C.mute });
      codePanel(s, x + 0.1, 3.35, 2.6, 1.75, c[4], c[5], 9, undefined, 0.14);
    });
  }

  // =========================================================
  // 12. KATALOG GERAKAN
  // =========================================================
  {
    const s = base('Katalog gerakan di game', 'Setiap animasi punya pesan: getar berarti salah, ledakan hijau berarti benar, angka berputar berarti skor naik. Animasi memberi tahu pemain apa yang terjadi.');
    const list = [
      ['FaBolt', 'Shake + glitch', 'Jawaban salah. Layar bergetar dan terpecah warna.'],
      ['FaStar', 'Ledakan partikel', 'Jawaban benar. Titik menyebar ke arah acak.'],
      ['FaSortNumericUp', 'Skor berputar', 'Angka naik dengan easing, bukan langsung loncat.'],
      ['FaFire', 'Banner kombo', 'Kombo 3+ memunculkan tulisan besar yang membal.'],
      ['FaBug', 'Maskot serangga', 'Bersorak, terluka, atau berbicara di balon.'],
      ['FaMousePointer', 'Kartu miring 3D', 'Kartu menu mengikuti gerak kursor.']
    ];
    list.forEach((l, i) => {
      const x = 0.5 + (i % 3) * 3.1, y = 1.3 + Math.floor(i / 3) * 2.0;
      card(s, x, y, 2.8, 1.8);
      badge(s, x + 0.2, y + 0.2, 0.62, C.sun, I(l[0]));
      txt(s, l[1], x + 0.95, y + 0.2, 1.75, 0.62, { fontSize: 15, bold: true, color: C.ink, valign: 'middle' });
      txt(s, l[2], x + 0.2, y + 1.0, 2.45, 0.75, { fontSize: 12, color: C.tx });
    });
  }

  // =========================================================
  // 13. MASKOT
  // =========================================================
  {
    const s = base('Maskot: mesin keadaan', 'JavaScript hanya mengganti satu atribut data-mood. CSS yang menentukan gerakannya. Pemisahan tugas: JS memutuskan kapan, CSS memutuskan bagaimana.');
    // tiga keadaan
    s.addShape(OV, { x: 2.0, y: 1.4, w: 1.5, h: 1.5, fill: { color: C.ink }, line: { color: C.ink, width: 0 } });
    s.addImage({ data: bugSun, x: 2.3, y: 1.7, w: 0.9, h: 0.9 });
    txt(s, 'idle', 2.0, 2.98, 1.5, 0.3, { fontFace: M, fontSize: 13, bold: true, color: C.ink, align: 'center' });
    s.addShape(OV, { x: 0.5, y: 3.6, w: 1.4, h: 1.4, fill: { color: C.ink }, line: { color: C.ok, width: 2 } });
    s.addImage({ data: bugOk, x: 0.8, y: 3.9, w: 0.8, h: 0.8 });
    txt(s, 'cheer', 0.5, 5.02, 1.4, 0.25, { fontFace: M, fontSize: 12, bold: true, color: C.ink, align: 'center' });
    s.addShape(OV, { x: 3.6, y: 3.6, w: 1.4, h: 1.4, fill: { color: C.ink }, line: { color: C.err, width: 2 } });
    s.addImage({ data: bugErr, x: 3.9, y: 3.9, w: 0.8, h: 0.8 });
    txt(s, 'hurt', 3.6, 5.02, 1.4, 0.25, { fontFace: M, fontSize: 12, bold: true, color: C.ink, align: 'center' });
    arrow(s, 2.5, 2.95, 1.55, 3.6, C.ok); arrow(s, 3.0, 2.95, 3.95, 3.6, C.err);
    codePanel(s, 5.4, 1.35, 4.1, 3.85, [
      '// JavaScript: ganti satu atribut', 'el.dataset.mood = "idle";', 'void el.offsetWidth;   // reflow', 'el.dataset.mood = mood;', '', '/* CSS: atribut menentukan gerak */', '.mascot[data-mood="cheer"]', '  .mascot-bug {', '  color: var(--ok);', '  animation: mascot-cheer .85s;', '}'
    ], 'js', 11, 'effects.js + style.css');
  }

  // =========================================================
  // 14. LAB BUG
  // =========================================================
  {
    const s = base('Lab Bug: iframe dan postMessage', 'Proyek rusak dijalankan di iframe sandbox supaya tidak merusak game. Pengintai kecil menangkap error dan mengirim surat ke halaman utama lewat postMessage.');
    box(s, 0.5, 1.4, 3.3, 1.9, 'Halaman game', 'onLabMessage(): konsol palsu,\nglitch, bunyi error', true);
    box(s, 6.2, 1.4, 3.3, 1.9, 'iframe (sandbox)', 'proyek mini yang rusak\n+ pengintai LAB_HOOK');
    arrow(s, 6.2, 1.95, 3.8, 1.95, C.err); arrow(s, 3.8, 2.75, 6.2, 2.75, C.sun);
    txt(s, "{ type: 'err', msg }", 3.85, 1.55, 2.3, 0.3, { fontFace: M, fontSize: 10.5, color: C.mute, align: 'center' });
    txt(s, "{ type: 'click' }", 3.85, 2.85, 2.3, 0.3, { fontFace: M, fontSize: 10.5, color: C.mute, align: 'center' });
    const pts = [['FaLock', 'sandbox', 'Kode rusak terkurung; tidak bisa menyentuh halaman utama.'], ['FaCogs', 'srcdoc', 'HTML proyek dimasukkan langsung, pengintai disuntik tepat setelah <head>.'], ['FaCheck', 'fixLab()', 'Garis pemindai, kode diganti, serangga terlindas, preview dimuat ulang.']];
    pts.forEach((p, i) => {
      const x = 0.5 + i * 3.1;
      card(s, x, 3.65, 2.8, 1.55);
      badge(s, x + 0.2, 3.8, 0.55, C.sun, I(p[0]));
      txt(s, p[1], x + 0.9, 3.8, 1.8, 0.55, { fontFace: M, fontSize: 13, bold: true, color: C.ink, valign: 'middle' });
      txt(s, p[2], x + 0.2, 4.45, 2.45, 0.7, { fontSize: 11, color: C.tx });
    });
  }

  // =========================================================
  // 15. LIMA LANGKAH DEBUGGING
  // =========================================================
  {
    const s = base('Lima langkah debugging', 'Ini inti pelajaran. Berlaku untuk semua bahasa. Tekankan: ubah satu hal per percobaan, dan jangan menebak: cetak nilainya.');
    const st = [['Baca error', 'Dari atas. Baris pertama biasanya penyebab.'], ['Reproduksi', 'Pastikan bug bisa diulang kapan saja.'], ['Persempit', 'console.log atau print sampai lokasinya ketemu.'], ['Perbaiki satu hal', 'Ubah satu hal saja per percobaan.'], ['Uji ulang', 'Pastikan bug hilang dan tidak ada bug baru.']];
    st.forEach((t, i) => {
      const x = 0.5 + i * 1.8;
      s.addShape(OV, { x: x + 0.3, y: 1.6, w: 0.9, h: 0.9, fill: { color: C.ink }, line: { color: C.ink, width: 0 } });
      txt(s, String(i + 1), x + 0.3, 1.6, 0.9, 0.9, { fontSize: 32, bold: true, color: C.sun, align: 'center', valign: 'middle' });
      if (i < 4) arrow(s, x + 1.25, 2.05, x + 1.85, 2.05, C.line);
      txt(s, t[0], x, 2.7, 1.5, 0.6, { fontSize: 15, bold: true, color: C.ink, align: 'center' });
      txt(s, t[1], x, 3.3, 1.5, 1.0, { fontSize: 11.5, color: C.tx, align: 'center' });
    });
    s.addShape(RR, { x: 0.5, y: 4.45, w: 9.0, h: 0.7, rectRadius: 0.12, fill: { color: C.ink }, line: { color: C.ink, width: 0 } });
    txt(s, 'Empat jenis bug: syntax (tidak jalan) · runtime (berhenti dengan error) · logika (hasil salah) · diam-diam (CSS)', 0.7, 4.45, 8.6, 0.7, { fontSize: 13, color: C.paper, valign: 'middle' });
  }

  // =========================================================
  // 16. PYTHON
  // =========================================================
  {
    const s = base('Python: Bug Runner', 'Bug Runner menjalankan file rusak sebagai proses terpisah dengan subprocess, menangkap pesan errornya, lalu mencari nomor baris memakai regex dan menampilkannya dengan animasi.');
    s.addShape(RR, { x: 0.5, y: 1.35, w: 4.6, h: 2.6, rectRadius: 0.1, fill: { color: '050B22' }, line: { color: '050B22', width: 0 } });
    s.addText([
      { text: '$ python bug_runner.py', options: { color: '7189D1', breakLine: true } },
      { text: 'Bug 3/5  IndexError', options: { color: C.sun, breakLine: true } },
      { text: 'PROGRAM BERHENTI!', options: { color: C.err, breakLine: true } },
      { text: 'IndexError: list index out of range', options: { color: C.err, breakLine: true } },
      { text: 'Traceback menunjuk baris 6:', options: { color: C.cyan, breakLine: true } },
      { text: '  6 | print(i, buah[i])  <-- di sini', options: { color: C.err, breakLine: true } },
      { text: '$ python fixed/03_index_error.py', options: { color: '7189D1', breakLine: true } },
      { text: '0 apel  1 jeruk  2 mangga', options: { color: C.ok, breakLine: true } },
      { text: 'Bug diperbaiki!', options: { color: C.ok } }
    ], { x: 0.7, y: 1.5, w: 4.2, h: 2.3, fontFace: M, fontSize: 10.5, isTextBox: true, margin: 0, valign: 'top' });
    codePanel(s, 5.3, 1.35, 4.2, 2.6, [
      'def jalankan(path):', '  return subprocess.run(', '    [sys.executable, str(path)],', '    capture_output=True,', '    text=True, timeout=5)', '', 'cocok = re.findall(', '  r\'File ".*", line (\\d+)\', err)', 'baris = int(cocok[-1])'
    ], 'py', 10.5, 'bug_runner.py');
    const flags = [['--cepat', 'tanpa animasi'], ['--senyap', 'tanpa suara'], ['--auto', 'jalan sendiri'], ['--mode bug', 'langsung Buru Bug']];
    flags.forEach((f, i) => {
      const x = 0.5 + i * 2.28;
      card(s, x, 4.2, 2.05, 0.95);
      txt(s, f[0], x + 0.15, 4.3, 1.75, 0.35, { fontFace: M, fontSize: 13, bold: true, color: C.ink });
      txt(s, f[1], x + 0.15, 4.68, 1.75, 0.35, { fontSize: 12, color: C.mute });
    });
  }

  // =========================================================
  // 17. DATA & BUILD
  // =========================================================
  {
    const s = base('Satu data, banyak turunan', 'Single source of truth: soal hanya ditulis sekali di JSON. build.py membuat data.js dan file lab HTML. Game Python membaca JSON yang sama, jadi tidak ada dua salinan yang bisa berbeda.');
    box(s, 3.75, 1.4, 2.5, 1.0, 'game-data.json', 'ditulis sekali', true);
    box(s, 0.5, 3.6, 2.6, 1.05, 'web/js/data.js', 'dibaca game web');
    box(s, 3.7, 3.6, 2.6, 1.05, 'bug-lab/web/*.html', 'broken + fixed');
    box(s, 6.9, 3.6, 2.6, 1.05, 'quiz_cli.py', 'membaca JSON langsung');
    arrow(s, 4.5, 2.4, 1.8, 3.6); arrow(s, 5.0, 2.4, 5.0, 3.6); arrow(s, 5.5, 2.4, 8.2, 3.6);
    txt(s, 'python tools/build.py', 1.0, 2.75, 3.0, 0.3, { fontFace: M, fontSize: 12, bold: true, color: C.ink });
    txt(s, 'Ubah di satu tempat, semua versi ikut berubah.', 0.5, 4.85, 9.0, 0.4, { fontSize: 14, color: C.mute, align: 'center', italic: true });
  }

  // =========================================================
  // 18. TANTANGAN
  // =========================================================
  {
    const s = base('12 tantangan mandiri', 'Dorong peserta mengerjakan berurutan. Setiap tantangan punya petunjuk di ebook. Progres tersimpan di browser.');
    const lv = [
      ['Pemula', '4', C.ok, ['Ganti warna aksen', 'Ubah nyawa & waktu', 'Tambah 3 soal kuis', 'Ganti kalimat maskot']],
      ['Menengah', '4', C.sun, ['Rancang nada "benar"', 'Soal bug dari bugmu', 'Tambah Lab ke-6', 'Banner "Waktu habis"']],
      ['Mahir', '4', C.err, ['Tingkat kesulitan', 'Riwayat 5 skor', 'Bug ke-6 di Python', 'Mode dua pemain']]
    ];
    lv.forEach((l, i) => {
      const x = 0.5 + i * 3.1;
      card(s, x, 1.3, 2.8, 3.0);
      s.addShape(OV, { x: x + 0.2, y: 1.5, w: 0.75, h: 0.75, fill: { color: l[2] }, line: { color: l[2], width: 0 } });
      txt(s, l[1], x + 0.2, 1.5, 0.75, 0.75, { fontSize: 26, bold: true, color: C.ink, align: 'center', valign: 'middle' });
      txt(s, l[0], x + 1.1, 1.5, 1.6, 0.75, { fontSize: 20, bold: true, color: C.ink, valign: 'middle' });
      s.addText(l[3].map((t, k) => ({ text: t, options: { bullet: true, breakLine: k < 3 } })), { x: x + 0.2, y: 2.5, w: 2.45, h: 1.7, fontFace: F, fontSize: 14, color: C.tx, isTextBox: true, margin: 0, valign: 'top', paraSpaceAfter: 8 });
    });
    s.addShape(RR, { x: 0.5, y: 4.5, w: 9.0, h: 0.7, rectRadius: 0.12, fill: { color: C.ink }, line: { color: C.ink, width: 0 } });
    txt(s, 'Tiap tantangan punya petunjuk di ebook (Bab 11). Progresmu tersimpan di browser.', 0.7, 4.5, 8.6, 0.7, { fontSize: 14, color: C.paper, valign: 'middle' });
  }

  // =========================================================
  // 19. JALUR BELAJAR
  // =========================================================
  {
    const s = base('Jalur belajar berikutnya', 'Setelah tantangan, buat game lain dengan pola yang sama. Lalu belajar Git untuk menyimpan dan mempublikasikan proyek, dan dalami framework serta pengujian otomatis.');
    const steps = [['FaCheck', 'Selesaikan tantangan', 'Portofolio kecil pertamamu.'], ['FaRocket', 'Buat game lain', 'Pola sama: data, state, render, event.'], ['FaGitAlt', 'Git dan GitHub Pages', 'Simpan riwayat dan terbitkan gratis.'], ['FaLayerGroup', 'Framework dan tes', 'React, dan unittest untuk Python.']];
    steps.forEach((t, i) => {
      const x = 0.5 + i * 2.28;
      badge(s, x + 0.7, 1.55, 0.95, C.sun, I(t[0]));
      s.addShape(OV, { x: x + 1.45, y: 1.5, w: 0.32, h: 0.32, fill: { color: C.ink }, line: { color: C.paper, width: 1.5 } });
      txt(s, String(i + 1), x + 1.45, 1.5, 0.32, 0.32, { fontSize: 11, bold: true, color: C.sun, align: 'center', valign: 'middle' });
      if (i < 3) arrow(s, x + 1.85, 2.02, x + 2.6, 2.02, C.line);
      txt(s, t[1], x, 2.85, 2.05, 0.6, { fontSize: 15, bold: true, color: C.ink, align: 'center' });
      txt(s, t[2], x, 3.45, 2.05, 0.8, { fontSize: 12.5, color: C.tx, align: 'center' });
    });
    s.addShape(RR, { x: 0.5, y: 4.4, w: 9.0, h: 0.75, rectRadius: 0.12, fill: { color: C.ink }, line: { color: C.ink, width: 0 } });
    txt(s, 'Programmer hebat bukan yang tak pernah bertemu bug, melainkan yang tenang menghadapinya.', 0.7, 4.4, 8.6, 0.75, { fontSize: 14, italic: true, color: C.paper, valign: 'middle' });
  }

  // =========================================================
  // 20. PENUTUP (gelap)
  // =========================================================
  {
    const s = pres.addSlide(); s.background = { color: C.ink };
    s.addShape(OV, { x: 6.5, y: 1.0, w: 3.0, h: 3.0, fill: { color: C.panel }, line: { color: C.line, width: 1.5 } });
    s.addImage({ data: bugSun, x: 7.15, y: 1.65, w: 1.7, h: 1.7 });
    txt(s, 'Selamat berburu bug!', 0.6, 0.9, 5.6, 1.5, { fontSize: 46, bold: true, color: C.paper, valign: 'middle' });
    const to = [['1', 'Buka web/index.html dan mainkan'], ['2', 'Baca ebook/ebook.html, klik Lanjut di tiap kode'], ['3', 'Kerjakan 12 tantangan mandiri']];
    to.forEach((t, i) => {
      const y = 2.75 + i * 0.7;
      s.addShape(OV, { x: 0.6, y, w: 0.5, h: 0.5, fill: { color: C.sun }, line: { color: C.sun, width: 0 } });
      txt(s, t[0], 0.6, y, 0.5, 0.5, { fontSize: 16, bold: true, color: C.ink, align: 'center', valign: 'middle' });
      txt(s, t[1], 1.3, y, 5.0, 0.5, { fontSize: 16, color: C.paper, valign: 'middle' });
    });
    s.addNotes('Penutup. Ajak peserta memainkan game, membaca ebook, dan mengerjakan tantangan. Ingatkan bahwa error adalah latihan debugging yang sebenarnya.');
  }

  const out = path.join(__dirname, 'BugHunter.pptx');
  await pres.writeFile({ fileName: out });
  console.log('dibuat:', out);
}

main().catch(e => { console.error(e); process.exit(1); });
