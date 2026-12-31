/* =========================================================
   game.js - Otak dari Bug Hunter.

   Peta isi file:
     1. Konfigurasi & state         6. Buru Bug
     2. Utilitas                    7. Lab Bug
     3. Penyorot kode (highlight)   8. Layar hasil
     4. Layar, HUD, timer, skor     9. Suara & gerakan (kontrol)
     5. Kuis                       10. Inisialisasi
   Alur besar:  GAME_DATA (data.js) -> state -> render ke HTML -> event klik -> ubah state -> render lagi
   ========================================================= */
'use strict';

/* ---------- 1. KONFIGURASI & STATE ---------- */

// Semua angka "aturan main" dikumpulkan di sini supaya mudah diubah.
const CONFIG = {
  quiz: { rounds: 10, seconds: 20 },  // jumlah soal & detik per soal
  hunt: { rounds: 6,  seconds: 30 },
  lives: 3,          // nyawa awal
  base: 100,         // poin dasar tiap jawaban benar
  timeBonus: 4,      // bonus per detik yang tersisa
  comboBonus: 25,    // bonus per jawaban benar beruntun
  hintCost: 40       // harga petunjuk
};

const LANG_LABEL = { html: 'HTML', css: 'CSS', js: 'JavaScript', py: 'Python' };

// Kalimat yang diucapkan maskot. Dipilih acak dari daftar.
const SAY = {
  start: ['Ayo mulai!', 'Siap berburu bug?'],
  good:  ['Mantap!', 'Tepat sasaran!', 'Bug-nya kabur!', 'Kamu jago!'],
  bad:   ['Aduh, hampir!', 'Baca lagi errornya.', 'Tenang, coba lagi.'],
  late:  ['Waktu habis!'],
  fixed: ['Bug beres!', 'Sekarang jalan!']
};
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

const RANKS = [
  { min: 90, name: 'Bug Slayer',      text: 'Nyaris tidak ada bug yang lolos dari matamu.' },
  { min: 70, name: 'Senior Debugger', text: 'Kamu membaca error dengan tenang dan tepat.' },
  { min: 40, name: 'Junior Debugger', text: 'Dasarnya sudah ada. Baca penjelasan tiap jawaban, lalu ulangi.' },
  { min: 0,  name: 'Trainee',         text: 'Semua ahli pernah di titik ini. Buka ebook, lalu coba lagi.' }
];

// "State" = ingatan game saat ini. Tampilan selalu mengikuti isi state.
const state = {
  mode: null,        // 'quiz' | 'hunt'
  list: [],          // soal yang terpilih untuk ronde ini
  idx: 0,            // nomor soal saat ini (mulai dari 0)
  score: 0,
  lives: 0,
  combo: 0,
  bestCombo: 0,
  right: 0,          // jumlah jawaban benar
  timeLeft: 0,
  timerId: null,
  locked: false,     // true = jawaban sudah dipilih, klik lain diabaikan
  hintUsed: false,
  lastTick: 0,       // detik terakhir yang sudah dibunyikan "tik"-nya
  current: null      // data soal kuis yang sedang tampil
};

/* ---------- 2. UTILITAS ---------- */

/** Mengacak urutan array (algoritma Fisher-Yates), tanpa mengubah array asli. */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const sample = (arr, n) => shuffle(arr).slice(0, n);

/** Mengamankan teks agar tanda < > & tidak dianggap tag HTML oleh browser. */
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

/** Teks biasa + `kode` menjadi <code>kode</code>. */
const richText = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');

/** Penyimpanan rekor di browser. try/catch supaya game tetap jalan jika storage diblokir. */
const store = {
  get(key, fallback = 0) {
    try {
      const raw = localStorage.getItem('bughunter.' + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('bughunter.' + key, JSON.stringify(value)); } catch { /* abaikan */ }
  }
};

/* ---------- 3. PENYOROT KODE ---------- */
/* Setiap bahasa punya daftar aturan: [pola regex, nama kelas warna].
   Pola pertama yang cocok di posisi paling kiri "menang". */
const RULES = {
  js: [
    [/\/\/.*/, 'cm'],
    [/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`/, 'st'],
    [/\b\d+(?:\.\d+)?\b/, 'nu'],
    [/\b(?:const|let|var|function|return|if|else|for|while|new|true|false|null)\b/, 'kw'],
    [/\b[A-Za-z_]\w*(?=\()/, 'fn']
  ],
  py: [
    [/#.*/, 'cm'],
    [/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/, 'st'],
    [/\b\d+(?:\.\d+)?\b/, 'nu'],
    [/\b(?:def|return|if|elif|else|for|while|in|import|from|class|True|False|None|and|or|not)\b/, 'kw'],
    [/\b[A-Za-z_]\w*(?=\()/, 'fn']
  ],
  html: [
    [/<!--.*?-->/, 'cm'],
    [/"[^"]*"|'[^']*'/, 'st'],
    [/<!?\/?[A-Za-z][\w-]*|\/?>/, 'tg'],
    [/\b[A-Za-z-]+(?==)/, 'at']
  ],
  css: [
    [/\/\*.*?\*\//, 'cm'],
    [/"[^"]*"/, 'st'],
    [/^[.#@]?[\w\s.#:>,%-]*(?=\s*\{)/, 'sl'],   // selector di awal baris
    [/#[0-9a-fA-F]{3,8}\b/, 'nu'],
    [/[a-z-]+(?=\s*:)/, 'at'],                  // nama properti
    [/-?\d+(?:\.\d+)?(?:px|rem|em|vh|vw|ms|s|deg|%)?/, 'nu']
  ]
};

/** Mengubah satu baris kode menjadi HTML berwarna. */
function highlight(line, lang) {
  const rules = RULES[lang] || RULES.js;
  // Gabungkan semua pola menjadi satu regex: (pola1)|(pola2)|...
  const re = new RegExp(rules.map(r => '(' + r[0].source + ')').join('|'), 'g');
  let out = '', last = 0, m;
  while ((m = re.exec(line))) {
    if (m[0] === '') { re.lastIndex++; continue; }        // hindari loop tanpa akhir
    const which = m.slice(1).findIndex(g => g !== undefined); // pola nomor berapa yang cocok?
    out += esc(line.slice(last, m.index));
    out += `<span class="tk-${rules[which][1]}">${esc(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + esc(line.slice(last));
}

/** Untuk dokumen HTML: isi <script> diwarnai sebagai JS, isi <style> sebagai CSS. */
function highlightDoc(lines) {
  let mode = 'html';
  return lines.map(line => {
    let lang = mode;
    if (/<\/(script|style)>/i.test(line)) { lang = mode = 'html'; }
    else if (mode === 'html') {
      if (/<script/i.test(line)) mode = 'js';
      else if (/<style/i.test(line)) mode = 'css';
    }
    return highlight(line, lang);
  });
}

/* ---------- 4. LAYAR, HUD, TIMER, SKOR ---------- */

/** Menampilkan satu layar, menyembunyikan yang lain. */
function show(name) {
  $$('.screen').forEach(s => { s.hidden = s.dataset.screen !== name; });
  $('#hud').hidden = !(name === 'quiz' || name === 'hunt');
  document.body.dataset.view = name;       // dipakai CSS (mis. serangga hanya di menu)
  if (name !== 'result') $$('#fx > *').forEach(el => el.remove());   // hapus sisa confetti
  $('#mascot').hidden = name === 'menu';                              // maskot tidak tampil di menu
  window.scrollTo({ top: 0 });
}

function goMenu() {
  stopTimer();
  clearLabTimers();
  refreshBest();
  show('menu');
}

function refreshBest() {
  $('#best-quiz').textContent = store.get('best.quiz');
  $('#best-hunt').textContent = store.get('best.hunt');
}

function renderHud() {
  countUp($('#hud-score'), state.score);              // angka berputar naik, bukan langsung loncat
  $('#hud-combo').textContent = 'x' + Math.max(1, state.combo);
  $('#hud-combo').classList.toggle('hot', state.combo >= 3);
  $$('#hud-lives .life').forEach((el, i) => el.classList.toggle('lost', i >= state.lives));
}

function startTimer(seconds, onTimeout) {
  stopTimer();
  const bar = $('#timer-bar');
  const t0 = performance.now();
  state.timeLeft = seconds;
  state.lastTick = 0;
  bar.style.transform = 'scaleX(1)';
  state.timerId = setInterval(() => {
    const elapsed = (performance.now() - t0) / 1000;
    state.timeLeft = Math.max(0, seconds - elapsed);
    bar.style.transform = `scaleX(${state.timeLeft / seconds})`;
    bar.classList.toggle('low', state.timeLeft < seconds * 0.25);
    const sisa = Math.ceil(state.timeLeft);
    $('#timer-text').textContent = sisa + ' dtk';
    if (sisa <= 5 && sisa > 0 && sisa !== state.lastTick) { state.lastTick = sisa; Sound.play('tick'); }
    if (state.timeLeft <= 0) { stopTimer(); onTimeout(); }
  }, 100);
}
function stopTimer() { clearInterval(state.timerId); state.timerId = null; }

/**
 * Menilai satu jawaban (dipakai kuis DAN buru bug).
 * Benar: skor + bonus waktu + bonus kombo. Salah: kombo reset, nyawa berkurang.
 */
function judge(ok, anchor, penalty = 0, late = false) {
  if (ok) {
    state.combo++;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.right++;
    const gained = Math.max(20,
      CONFIG.base
      + Math.round(state.timeLeft) * CONFIG.timeBonus
      + (state.combo - 1) * CONFIG.comboBonus
      - penalty);
    state.score += gained;
    floatText(anchor, '+' + gained, 'good');

    // --- suara & gerakan untuk jawaban benar ---
    Sound.play('correct');
    burstAt(anchor, '#4be3a3', 16);
    flash('rgba(75, 227, 163, .55)');
    if (state.combo >= 3) {
      comboBanner(state.combo);
      Sound.play('combo', state.combo);
      mascot.react('cheer', `Kombo x${state.combo}!`);
    } else {
      mascot.react('cheer', pick(SAY.good));
    }
  } else {
    state.combo = 0;
    state.lives--;
    const screen = $('.screen:not([hidden])');
    shake(screen);
    glitch(screen);
    floatText(anchor, '-1 nyawa', 'bad');

    // --- suara & gerakan untuk jawaban salah ---
    Sound.play('wrong');
    flash('rgba(255, 107, 107, .65)');
    mascot.react('hurt', late ? pick(SAY.late) : pick(SAY.bad));
    const heart = $$('#hud-lives .life')[state.lives];      // nyawa yang baru hilang
    if (heart) {
      playClass(heart, 'breaking');
      burstAt(heart, '#ff6b6b', 12);
      setTimeout(() => Sound.play('heart'), 180);
    }
    if (navigator.vibrate) navigator.vibrate(140);          // getar di HP
  }
  renderHud();
}

function showFeedback(sel, ok, title, bodyHtml) {
  const fb = $(sel);
  fb.hidden = false;
  fb.className = 'feedback ' + (ok ? 'good' : 'bad');
  $('.fb-title', fb).textContent = title;
  $('.fb-body', fb).innerHTML = bodyHtml;
  const last = state.lives <= 0 || state.idx + 1 >= state.list.length;
  const btn = $('.next', fb);
  btn.textContent = last ? 'Lihat hasil' : 'Lanjut';
  btn.focus();
}

function nextRound() {
  state.idx++;
  if (state.lives <= 0 || state.idx >= state.list.length) return finish();
  state.mode === 'quiz' ? renderQuestion() : renderHunt();
}

function startGame(mode) {
  state.mode = mode;
  const pool = mode === 'quiz' ? GAME_DATA.quiz : GAME_DATA.hunt;
  state.list = sample(pool, CONFIG[mode].rounds);
  Object.assign(state, { idx: 0, score: 0, lives: CONFIG.lives, combo: 0, bestCombo: 0, right: 0 });
  $('#hud-lives').innerHTML = '<span class="life">&#9829;</span>'.repeat(CONFIG.lives);
  $('#hud-score').textContent = 0;      // reset tampilan sebelum count-up berikutnya
  show(mode);
  renderHud();
  mascot.react('cheer', pick(SAY.start));
  mode === 'quiz' ? renderQuestion() : renderHunt();
}

/* ---------- 5. KUIS ---------- */

function renderQuestion() {
  const q = state.list[state.idx];
  state.locked = false;
  // Acak urutan pilihan, tetapi tetap ingat mana yang benar.
  const order = shuffle(q.opts.map((text, i) => ({ text, ok: i === q.ans })));
  state.current = { q, order };

  $('#quiz-cat').textContent = q.cat;
  $('#quiz-meta').textContent = `Soal ${state.idx + 1} dari ${state.list.length}`;
  $('#quiz-q').innerHTML = richText(q.q);
  $('#quiz-feedback').hidden = true;

  const box = $('#quiz-options');
  box.innerHTML = '';
  order.forEach((opt, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'option';
    b.innerHTML = `<span class="key">${'ABCD'[i]}</span><span>${richText(opt.text)}</span>`;
    b.onclick = () => answerQuiz(i);
    box.appendChild(b);
  });
  startTimer(CONFIG.quiz.seconds, () => answerQuiz(-1));   // -1 = waktu habis
}

function answerQuiz(i) {
  if (state.locked) return;
  state.locked = true;
  stopTimer();

  const { q, order } = state.current;
  const buttons = $$('#quiz-options .option');
  const ok = i >= 0 && order[i].ok;

  buttons.forEach((b, k) => {
    b.disabled = true;
    if (order[k].ok) b.classList.add('right');
  });
  if (i >= 0 && !ok) buttons[i].classList.add('wrong');

  judge(ok, buttons[Math.max(i, 0)], 0, i < 0);
  showFeedback('#quiz-feedback', ok,
    ok ? 'Tepat!' : (i < 0 ? 'Waktu habis' : 'Belum tepat'),
    richText(q.why));
}

/* ---------- 6. BURU BUG ---------- */

function renderHunt() {
  const h = state.list[state.idx];
  state.locked = false;
  state.hintUsed = false;

  $('#hunt-lang').textContent = LANG_LABEL[h.lang];
  $('#hunt-meta').textContent = `Bug ${state.idx + 1} dari ${state.list.length}`;
  $('#hunt-title').textContent = h.title;
  $('#hunt-hint').disabled = false;
  $('#hunt-hint-text').hidden = true;
  $('#hunt-console').hidden = true;
  $('#hunt-feedback').hidden = true;

  const box = $('#hunt-code');
  box.innerHTML = '';
  h.lines.forEach((text, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'code-line';
    b.setAttribute('aria-label', `Baris ${i + 1}: ${text || 'kosong'}`);
    b.innerHTML = `<span class="ln">${i + 1}</span><span class="src">${highlight(text, h.lang)}</span>`;
    b.onclick = () => pickLine(i + 1);
    box.appendChild(b);
  });
  startTimer(CONFIG.hunt.seconds, () => pickLine(0));      // 0 = waktu habis
}

function useHint() {
  if (state.locked || state.hintUsed) return;
  state.hintUsed = true;
  $('#hunt-hint').disabled = true;
  const t = $('#hunt-hint-text');
  t.textContent = state.list[state.idx].hint;
  t.hidden = false;
}

function pickLine(n) {
  if (state.locked) return;
  state.locked = true;
  stopTimer();

  const h = state.list[state.idx];
  const lines = $$('#hunt-code .code-line');
  const bugRow = lines[h.bug - 1];
  const ok = n === h.bug;
  lines.forEach(l => { l.disabled = true; });

  if (ok) {
    bugRow.classList.add('caught');
    squash(bugRow);
  } else {
    if (n > 0) lines[n - 1].classList.add('miss');
    bugRow.classList.add('culprit');
  }

  judge(ok, lines[Math.max(n, 1) - 1], state.hintUsed ? CONFIG.hintCost : 0, n === 0);

  // Pesan error "diketik" di konsol, lalu baris yang benar muncul dengan efek reveal.
  const con = $('#hunt-console');
  con.hidden = false;
  typewriter($('.con-text', con), h.error, 18, i => { if (i % 3 === 0) Sound.play('blip'); });   // bunyi "tik" tiap 3 huruf
  if (!ok) setTimeout(() => Sound.play('error'), 250);
  setTimeout(() => {
    bugRow.classList.remove('miss', 'culprit');
    bugRow.classList.add('fixed');
    $('.src', bugRow).innerHTML = highlight(h.fix, h.lang);
  }, 900);

  showFeedback('#hunt-feedback', ok,
    ok ? 'Bug tertangkap!' : (n === 0 ? 'Waktu habis' : 'Bukan baris itu'),
    richText(h.why));
}

/* ---------- 7. LAB BUG ---------- */

const LABS = GAME_DATA.labs;
const lab = { idx: 0, fixed: false, busy: false, gotError: false, timers: [] };

// Skrip yang disisipkan ke iframe: meneruskan pesan error ke halaman utama.
const LAB_HOOK = `<script>(function(){
  var send = function(t, m){ parent.postMessage({type: t, msg: m}, '*'); };
  window.addEventListener('error', function(e){ send('err', e.message); });
  ['log', 'error'].forEach(function(k){
    var orig = console[k];
    console[k] = function(){
      send(k === 'error' ? 'err' : 'log', Array.prototype.map.call(arguments, String).join(' '));
      orig.apply(console, arguments);
    };
  });
  window.addEventListener('message', function(e){
    if (e.data && e.data.type === 'click') { var b = document.querySelector('button'); if (b) b.click(); }
  });
})();<\/script>`;

// Gaya dasar supaya pratinjau tampak rapi. Gaya milik proyek mini menimpa ini.
const LAB_BASE = `<style>body{font-family:system-ui,sans-serif;color:#1e293b}
button{font:600 16px system-ui;padding:9px 16px;border-radius:8px;border:0;background:#2563eb;color:#fff;cursor:pointer}
input{font:16px system-ui;padding:6px}</style>`;

const labSource = (l, fixed) => l.lines.map(x => (fixed && x.fix !== undefined) ? x.fix : x.t).join('\n');

/** Menyisipkan HOOK dan gaya dasar tepat setelah <head>. */
function buildSrcdoc(src) {
  const inject = LAB_HOOK + LAB_BASE;
  return /<head>/i.test(src)
    ? src.replace(/<head>/i, '<head>' + inject)
    : src.replace(/<html[^>]*>/i, m => m + '<head>' + inject + '</head>');
}

function later(ms, fn) { lab.timers.push(setTimeout(fn, ms)); }
function clearLabTimers() { lab.timers.forEach(clearTimeout); lab.timers = []; }

function log(kind, text) {
  const d = document.createElement('div');
  d.className = 'con-line ' + kind;
  d.textContent = (kind === 'err' ? '✖ ' : '') + text;    // textContent = aman dari injeksi HTML
  const box = $('#lab-log');
  box.appendChild(d);
  box.scrollTop = box.scrollHeight;
}

function buildLabTabs() {
  const tabs = $('#lab-tabs');
  LABS.forEach((l, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tab';
    b.setAttribute('role', 'tab');
    b.textContent = `${i + 1}. ${l.title}`;
    b.onclick = () => selectLab(i);
    tabs.appendChild(b);
  });
}

function openLab() { show('lab'); selectLab(0); }

function selectLab(i) {
  clearLabTimers();
  lab.idx = i;
  lab.busy = false;
  const l = LABS[i];
  $$('#lab-tabs .tab').forEach((t, k) => t.setAttribute('aria-selected', String(k === i)));
  $('#lab-title').textContent = l.title;
  $('#lab-symptom').textContent = l.symptom;
  $('#lab-try').textContent = l.tryit;
  $('#lab-why').hidden = true;
  runLab(false);
}

function renderLabCode(l, fixed) {
  const colored = highlightDoc(l.lines.map(x => (fixed && x.fix !== undefined) ? x.fix : x.t));
  const box = $('#lab-code');
  box.innerHTML = '';
  l.lines.forEach((x, i) => {
    const row = document.createElement('div');
    row.className = 'lab-line' + (x.bug ? (fixed ? ' fixed' : ' bug') : '');
    row.innerHTML = `<span class="ln">${i + 1}</span><span class="src">${colored[i]}</span>`;
    box.appendChild(row);
  });
}

/** Menjalankan proyek mini (rusak atau sudah diperbaiki) di dalam iframe. */
function runLab(fixed) {
  clearLabTimers();
  lab.fixed = fixed;
  lab.gotError = false;
  const l = LABS[lab.idx];

  renderLabCode(l, fixed);
  const st = $('#lab-state');
  st.textContent = fixed ? 'diperbaiki' : 'rusak';
  st.className = 'state ' + (fixed ? 'good' : 'bad');
  $('#lab-fix').disabled = fixed;

  $('#lab-log').innerHTML = '';
  log('sys', fixed ? '▶ Menjalankan versi perbaikan...' : '▶ Menjalankan versi rusak...');

  const frame = $('#lab-frame');
  frame.onload = () => {
    // Klik otomatis supaya kamu langsung melihat bug (atau perbaikannya) bekerja.
    if (l.autoclick) later(650, () => frame.contentWindow.postMessage({ type: 'click' }, '*'));
    later(1400, () => {
      if (lab.gotError) return;
      if (fixed) log('ok', '✔ Tidak ada error. Perilaku sudah sesuai harapan.');
      else if (l.kind === 'silent') log('info', 'Console kosong. Ini bug "diam-diam": periksa tampilan dan DevTools (F12).');
    });
  };
  frame.srcdoc = buildSrcdoc(labSource(l, fixed));
}

function fixLab() {
  if (lab.busy || lab.fixed) return;
  lab.busy = true;
  const panel = $('#lab-code');
  panel.classList.add('scanning');                 // 1) garis pemindai turun
  Sound.play('scan');
  later(950, () => {
    panel.classList.remove('scanning');
    runLab(true);                                  // 2) kode diganti + pratinjau dimuat ulang
    const row = $('.lab-line.fixed');
    if (row) squash(row);                          // 3) serangga terlindas (+ suara & partikel)
    setTimeout(() => { Sound.play('fix'); flash('rgba(75, 227, 163, .45)'); mascot.react('cheer', pick(SAY.fixed)); }, 600);
    const why = $('#lab-why');
    $('.fb-body', why).innerHTML = richText(LABS[lab.idx].why);
    why.hidden = false;                            // 4) tampilkan penjelasan
    lab.busy = false;
  });
}

/** Pesan dari iframe (error / console.log) tampil di konsol palsu kita. */
function onLabMessage(e) {
  if (e.source !== $('#lab-frame').contentWindow) return;   // abaikan pesan dari sumber lain
  const d = e.data || {};
  if (d.type === 'err') { lab.gotError = true; log('err', d.msg); glitch($('#lab-console')); Sound.play('error'); mascot.react('hurt', 'Ada error!'); }
  else if (d.type === 'log') log('log', d.msg);
}

/* ---------- 8. LAYAR HASIL ---------- */

function finish() {
  stopTimer();
  const pct = Math.round((state.right / state.list.length) * 100);
  const rank = RANKS.find(r => pct >= r.min);

  const bestKey = 'best.' + state.mode;
  const isBest = state.score > store.get(bestKey);
  if (isBest) store.set(bestKey, state.score);

  $('#res-rank').textContent = rank.name;
  $('#res-desc').textContent = (state.lives <= 0 ? 'Nyawa habis. ' : '') + rank.text;
  $('#res-score').textContent = 0;
  $('#res-right').textContent = `${state.right}/${state.list.length}`;
  $('#res-combo').textContent = state.bestCombo;
  $('#res-best').hidden = !(isBest && state.score > 0);

  show('result');
  countUp($('#res-score'), state.score, 1100);       // skor akhir berputar naik
  playClass($('#res-rank'), 'pop-in');
  if (pct >= 70) {
    confetti();
    Sound.play('win');
    mascot.react('cheer', 'Hebat!');
  } else {
    Sound.play('lose');
    mascot.react('hurt', 'Ayo coba lagi!');
  }
}

/* ---------- 9. SUARA & GERAKAN (kontrol) ---------- */

/** Menyinkronkan tampilan tombol suara dengan pengaturan yang tersimpan. */
function syncAudioButtons() {
  $('#btn-sfx').setAttribute('aria-pressed', String(Sound.sfx));
  $('#btn-music').setAttribute('aria-pressed', String(Sound.music));
}

function initAudioControls() {
  // Browser hanya mengizinkan suara SETELAH pengguna berinteraksi, jadi kita "buka kunci" di sentuhan pertama.
  const unlockOnce = () => Sound.unlock();
  document.addEventListener('pointerdown', unlockOnce, { once: true });
  document.addEventListener('keydown', unlockOnce, { once: true });

  // Bunyi "klik" untuk tombol-tombol navigasi (bukan pilihan jawaban, supaya tidak bertabrakan)
  document.addEventListener('pointerdown', e => {
    if (e.target.closest('.mode, .btn, .tab, .link-btn')) Sound.play('click');
  });

  $('#btn-sfx').onclick = () => { Sound.unlock(); Sound.toggleSfx(); syncAudioButtons(); Sound.play('pop'); };
  $('#btn-music').onclick = () => { Sound.unlock(); Sound.toggleMusic(); syncAudioButtons(); Sound.play('pop'); };
  syncAudioButtons();
}

/** Serangga di judul: tepuk untuk melihat efek kejutan. */
function initTitleBug() {
  const bug = $('#title-bug');
  bug.onclick = () => {
    Sound.unlock();
    playClass(bug, 'hop');
    Sound.play('squash');
    burstAt(bug, '#ffd23f', 16);
  };
}

/* ---------- 10. INISIALISASI ---------- */

/** Pintasan keyboard: di kuis, tekan 1-4 untuk memilih jawaban. */
function onKey(e) {
  if (document.body.dataset.view === 'quiz' && !state.locked && /^[1-4]$/.test(e.key)) {
    const btn = $$('#quiz-options .option')[Number(e.key) - 1];
    if (btn) btn.click();
  }
}

function init() {
  $$('.mode').forEach(btn => {
    btn.onclick = () => (btn.dataset.mode === 'lab' ? openLab() : startGame(btn.dataset.mode));
  });
  $$('[data-back]').forEach(b => { b.onclick = goMenu; });
  $('#btn-quit').onclick = goMenu;
  $('#btn-again').onclick = () => startGame(state.mode);
  $$('.feedback .next').forEach(b => { b.onclick = nextRound; });
  $('#hunt-hint').onclick = useHint;
  $('#lab-fix').onclick = fixLab;
  $('#lab-reset').onclick = () => { if (!lab.busy) { $('#lab-why').hidden = true; runLab(false); } };

  buildLabTabs();
  refreshBest();
  initAudioControls();
  initTitleBug();
  enableTilt($$('.mode'));
  window.addEventListener('message', onLabMessage);
  document.addEventListener('keydown', onKey);
}

init();
