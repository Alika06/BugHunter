/* =========================================================
   sound.js - Suara game, DIBUAT dengan kode (Web Audio API).
   Tidak ada file mp3/wav sama sekali.

   Ide dasarnya:
     Oscillator (pembangkit gelombang)  ->  Gain (pengatur volume)  ->  speaker
     - Oscillator menghasilkan nada: sine (lembut), triangle, square (8-bit), sawtooth (kasar).
     - Gain diatur naik cepat lalu meredup = "amplop suara" (envelope), supaya
       nada terdengar seperti "ting" dan bukan bunyi "tiiit" terus-menerus.
     - Noise (bunyi acak) + filter = suara "splat" atau desis.
   Browser mewajibkan suara dimulai setelah pengguna menyentuh halaman,
   makanya ada fungsi unlock().
   ========================================================= */
'use strict';

const Sound = (() => {
  const KEY = 'bughunter.audio';
  const prefs = { sfx: true, music: false };
  let ctx = null;          // AudioContext: "studio" tempat semua suara diproses
  let bus = {};            // jalur volume: bus.sfx dan bus.music
  let noiseBuf = null;     // 1 detik bunyi acak, dipakai ulang
  let musicTimer = null;
  let step = 0;

  // Muat pengaturan tersimpan (aman jika storage diblokir)
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* abaikan */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* abaikan */ } };

  /** Membuat AudioContext saat pertama kali pengguna berinteraksi. */
  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      bus.sfx = ctx.createGain();   bus.sfx.gain.value = 0.8;
      bus.music = ctx.createGain(); bus.music.gain.value = 0.5;
      bus.sfx.connect(ctx.destination);
      bus.music.connect(ctx.destination);

      // Buffer bunyi acak (white noise)
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    if (prefs.music) startMusic();
  }

  const on = kind => ctx && prefs[kind];

  /** Satu nada. freq = Hz, to = frekuensi akhir (meluncur), at = tunda (detik). */
  function tone({ freq, to, dur = 0.15, type = 'sine', vol = 0.25, at = 0, kind = 'sfx' }) {
    if (!on(kind)) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    // Amplop: naik cepat (0.01 dtk), lalu meredup sampai hening
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(bus[kind]);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  /** Bunyi acak yang disaring: mirip "splat" atau desis. */
  function noise({ dur = 0.12, vol = 0.2, at = 0, freq = 1000 }) {
    if (!on('sfx')) return;
    const t0 = ctx.currentTime + at;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();
    src.buffer = noiseBuf;
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    amp.gain.setValueAtTime(vol, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(amp).connect(bus.sfx);
    src.start(t0);
    src.stop(t0 + dur + 0.03);
  }

  /* ----- Daftar efek. Setiap efek = gabungan beberapa nada. ----- */
  const SFX = {
    click:   () => tone({ freq: 620, dur: 0.06, type: 'square', vol: 0.07 }),
    blip:    () => tone({ freq: 1500, dur: 0.02, type: 'square', vol: 0.035 }),
    tick:    () => tone({ freq: 900, dur: 0.04, type: 'square', vol: 0.07 }),
    // Benar: empat nada naik (C E G C) seperti tangga
    correct: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
               tone({ freq: f, dur: 0.18, type: 'triangle', vol: 0.22, at: i * 0.07 })),
    // Salah: nada meluncur turun + desis
    wrong:   () => { tone({ freq: 220, to: 70, dur: 0.45, type: 'sawtooth', vol: 0.2 });
                     noise({ dur: 0.25, vol: 0.08, freq: 400 }); },
    heart:   () => tone({ freq: 520, to: 110, dur: 0.3, type: 'triangle', vol: 0.2 }),
    // Serangga terlindas: "splat" (noise) + nada jatuh
    squash:  () => { noise({ dur: 0.14, vol: 0.26, freq: 900 });
                     tone({ freq: 380, to: 50, dur: 0.18, type: 'square', vol: 0.15 }); },
    // Kombo: makin tinggi kombo, makin tinggi nadanya (rumus semitone: 2^(n/12))
    combo:   n => [0, 4, 7].forEach((s, i) =>
               tone({ freq: 440 * 2 ** ((Math.min(n, 9) + s) / 12), dur: 0.12, type: 'square', vol: 0.11, at: 0.14 + i * 0.06 })),
    scan:    () => tone({ freq: 200, to: 1500, dur: 0.9, type: 'sawtooth', vol: 0.09 }),
    fix:     () => [659, 880, 1319].forEach((f, i) => tone({ freq: f, dur: 0.2, type: 'sine', vol: 0.24, at: i * 0.09 })),
    error:   () => { tone({ freq: 140, dur: 0.14, type: 'square', vol: 0.16 });
                     tone({ freq: 110, dur: 0.22, type: 'square', vol: 0.16, at: 0.16 }); },
    win:     () => [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) =>
               tone({ freq: f, dur: 0.2, type: 'triangle', vol: 0.22, at: i * 0.11 })),
    lose:    () => [392, 349.2, 311.1, 261.6].forEach((f, i) =>
               tone({ freq: f, dur: 0.3, type: 'sawtooth', vol: 0.15, at: i * 0.18 })),
    pop:     () => tone({ freq: 300, to: 900, dur: 0.1, type: 'sine', vol: 0.2 })
  };

  /* ----- Musik latar: arpeggio 8-bit yang dibuat berulang ----- */
  const ARP = [220, 261.63, 329.63, 392, 329.63, 261.63, 293.66, 349.23];   // nada-nada Am
  const BASS = [110, 110, 87.31, 98];
  function musicStep() {
    if (!on('music')) return;
    const s = step++;
    tone({ freq: ARP[s % 8] * (s % 32 >= 16 ? 1.122 : 1), dur: 0.16, type: 'square', vol: 0.03, kind: 'music' });
    if (s % 4 === 0) tone({ freq: BASS[(s / 4) % 4 | 0], dur: 0.5, type: 'triangle', vol: 0.07, kind: 'music' });
  }
  function startMusic() {
    if (!ctx || musicTimer) return;
    musicTimer = setInterval(musicStep, 190);
  }
  function stopMusic() { clearInterval(musicTimer); musicTimer = null; }

  return {
    unlock,
    play(name, arg) { if (SFX[name]) SFX[name](arg); },
    /** Untuk demo di ebook: bunyikan nada bebas. */
    tone, noise,
    get sfx() { return prefs.sfx; },
    get music() { return prefs.music; },
    toggleSfx()   { prefs.sfx = !prefs.sfx; save(); return prefs.sfx; },
    toggleMusic() {
      prefs.music = !prefs.music; save();
      if (prefs.music) { unlock(); startMusic(); } else stopMusic();
      return prefs.music;
    }
  };
})();
