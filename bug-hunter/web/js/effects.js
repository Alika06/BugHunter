/* =========================================================
   effects.js - Semua efek visual ada di sini.
   Idenya: JavaScript hanya MENAMBAH / MENGHAPUS class atau elemen,
   sedangkan animasinya sendiri dikerjakan CSS (@keyframes).
   ========================================================= */
'use strict';

// Utilitas kecil untuk memilih elemen. Dipakai juga oleh game.js.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Apakah pengguna meminta animasi dikurangi? (pengaturan aksesibilitas OS)
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Memutar animasi CSS sesaat pada sebuah elemen.
 * Caranya: tambah class -> tunggu animasi selesai -> hapus class,
 * supaya efek bisa diputar ulang di lain waktu.
 */
function playClass(el, className) {
  if (!el || prefersReduced) return;
  el.classList.remove(className);
  void el.offsetWidth; // "trik reflow": memaksa browser menganggap class benar-benar baru
  el.classList.add(className);
  el.addEventListener('animationend', () => el.classList.remove(className), { once: true });
}

const shake = el => playClass(el, 'shake');
const glitch = el => playClass(el, 'glitch');

/** Teks angka yang melayang naik dari posisi sebuah elemen (mis. "+120"). */
function floatText(anchor, text, kind = 'good') {
  const box = (anchor || document.body).getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'float ' + kind;
  el.textContent = text;
  el.style.left = box.left + Math.min(box.width / 2, 200) + 'px';
  el.style.top = box.top + box.height / 2 + 'px';
  $('#fx').appendChild(el);
  el.addEventListener('animationend', () => el.remove());
}

/** Hujan confetti: 70 kepingan dengan posisi, warna, dan kecepatan acak. */
function confetti() {
  if (prefersReduced) return;
  const colors = ['#ffd23f', '#4be3a3', '#6fd6ff', '#ff9ecb', '#ffa94d'];
  const fx = $('#fx');
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = 2 + Math.random() * 2.2 + 's';
    c.style.animationDelay = Math.random() * 0.6 + 's';
    // Variabel CSS khusus tiap kepingan, dibaca oleh @keyframes fall
    c.style.setProperty('--drift', (Math.random() * 160 - 80) + 'px');
    c.style.setProperty('--spin', (Math.random() * 720 - 360) + 'deg');
    fx.appendChild(c);
    c.addEventListener('animationend', () => c.remove());
  }
}

/** Mengetik teks satu huruf demi satu, seperti terminal. onChar(i) dipanggil tiap huruf (untuk bunyi "tik"). */
function typewriter(el, text, speed = 18, onChar = null) {
  clearInterval(el._tw);
  if (prefersReduced) { el.textContent = text; return; }
  el.textContent = '';
  let i = 0;
  el._tw = setInterval(() => {
    el.textContent = text.slice(0, ++i);
    if (onChar) onChar(i);
    if (i >= text.length) clearInterval(el._tw);
  }, speed);
}

/** Serangga berlari ke baris kode lalu terlindas (dipakai saat bug tertangkap). */
function squash(host) {
  host.insertAdjacentHTML('beforeend', '<svg class="bug-fx" aria-hidden="true"><use href="#bug"/></svg>');
  // Serangga baru "terlindas" di 0,55 detik, jadi ledakan dan suara ditunda sedikit.
  setTimeout(() => { burstAt(host, '#ffd23f', 18); Sound.play('squash'); }, 550);
}

/* =========================================================
   GERAKAN TAMBAHAN
   ========================================================= */

/**
 * Ledakan partikel dari titik (x, y).
 * Memakai Web Animations API: element.animate([keyframe awal, keyframe akhir], opsi)
 * Ini "CSS @keyframes versi JavaScript", cocok untuk gerakan yang arahnya acak.
 */
function burst(x, y, color = '#ffd23f', count = 14) {
  if (prefersReduced) return;
  const fx = $('#fx');
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('i');
    dot.className = 'spark';
    dot.style.left = x + 'px';
    dot.style.top = y + 'px';
    dot.style.background = color;
    fx.appendChild(dot);

    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;   // arah menyebar melingkar
    const dist = 40 + Math.random() * 70;                            // jarak acak
    const anim = dot.animate([
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist}px)) scale(0)`, opacity: 0 }
    ], { duration: 500 + Math.random() * 350, easing: 'cubic-bezier(.15,.8,.3,1)' });
    anim.onfinish = () => dot.remove();
  }
}

/** Ledakan dari tengah sebuah elemen (dibatasi agar tidak melenceng di elemen yang sangat lebar). */
function burstAt(el, color, count) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + Math.min(r.width / 2, 260), r.top + r.height / 2, color, count);
}

/** Kilatan warna di tepi layar (merah = salah, hijau = benar). */
function flash(color) {
  if (prefersReduced) return;
  const f = document.createElement('div');
  f.className = 'flash';
  f.style.setProperty('--flash', color);
  $('#fx').appendChild(f);
  f.addEventListener('animationend', () => f.remove());
}

/** Tulisan besar "Kombo xN" yang membal di tengah layar. */
function comboBanner(n) {
  const b = document.createElement('div');
  b.className = 'combo-banner' + (n >= 5 ? ' hot' : '');
  b.textContent = `Kombo x${n}!`;
  $('#fx').appendChild(b);
  b.addEventListener('animationend', () => b.remove());
}

/** Angka berputar naik/turun dengan easing (requestAnimationFrame = "jalankan tiap frame layar"). */
function countUp(el, to, ms = 550) {
  const from = Number(el.textContent) || 0;
  if (prefersReduced || from === to) { el.textContent = to; return; }
  const t0 = performance.now();
  const frame = now => {
    const p = Math.min(1, (now - t0) / ms);
    const eased = 1 - Math.pow(1 - p, 3);                 // cepat di awal, melambat di akhir
    el.textContent = Math.round(from + (to - from) * eased);
    if (p < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  playClass(el, 'bump');
}

/** Kartu miring 3D mengikuti pointer (hanya untuk perangkat dengan mouse). */
function enableTilt(cards) {
  if (prefersReduced || !window.matchMedia('(hover: hover)').matches) return;
  cards.forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;    // -0.5 (kiri) ... +0.5 (kanan)
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${px * 12}deg) rotateX(${-py * 12}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

/**
 * Maskot serangga: mesin keadaan (state machine) kecil.
 * Keadaannya disimpan di atribut data-mood, dan CSS yang menentukan gerakannya:
 *   idle (bernapas pelan) | cheer (loncat & berputar) | hurt (bergetar & merah)
 */
const mascot = {
  timer: null,
  react(mood, text) {
    const el = $('#mascot');
    if (!el) return;
    el.dataset.mood = 'idle';
    void el.offsetWidth;                  // paksa reflow supaya animasi bisa diulang
    el.dataset.mood = mood;
    if (text) {
      const bubble = $('#mascot-say');
      bubble.textContent = text;
      bubble.classList.add('on');
    }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      el.dataset.mood = 'idle';
      $('#mascot-say').classList.remove('on');
    }, 2200);
  }
};
