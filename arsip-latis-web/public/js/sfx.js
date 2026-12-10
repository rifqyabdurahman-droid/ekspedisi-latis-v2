/* =========================================================
   Arsip Latis — Web Audio API Sound Effects Engine (0 KB)
   Efek suara prosedural bertema museum & ekspedisi:
   - Animasi Reveal Kartu (4.6 dtk, sinkron dengan timeline Figma)
   - Balik Kartu 3D (Hasil Scan & Detail Kartu)
   - Deteksi Kamera AR Lock-On, Shutter, & Toast Gagal
   - Interaksi Favorit & Navigasi Panduan
   ========================================================= */

let ctx = null;
let masterGain = null;
let noiseBuf = null;

function getCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.005;
    comp.release.value = 0.15;

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.72;
    masterGain.connect(comp);
    comp.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function getNoiseBuffer(ac) {
  if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
  const len = Math.floor(ac.sampleRate * 2.0);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  // Pink-ish warm noise for velvety whooshes and paper card flips
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.950 * b2 + white * 0.048;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.4));
  }
  noiseBuf = buf;
  return buf;
}

/** Membuka izin audio Web Audio API pada sentuhan pertama (iOS Safari / Chrome Mobile). */
export function initAudioUnlock() {
  const unlock = () => {
    const ac = getCtx();
    if (ac && ac.state === 'suspended') {
      ac.resume().catch(() => {});
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
}

/* ---------- Primitif Generator Nada & Whoosh ---------- */

function scheduleTone(ac, {
  freq = 440,
  freqEnd = null,
  type = 'sine',
  start = 0,
  attack = 0.015,
  decay = 0.4,
  gain = 0.18,
  detune = 0
}) {
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const g = ac.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + attack + decay);
  }
  if (detune) osc.detune.setValueAtTime(detune, t0);

  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);

  osc.connect(g);
  g.connect(masterGain);

  osc.start(t0);
  osc.stop(t0 + attack + decay + 0.05);
  return { osc, g };
}

/** Nada lonceng emas / gamelan resonan lembut dengan harmonik atas. */
function scheduleChime(ac, { freq, start = 0, duration = 1.4, gain = 0.14 }) {
  const nodes = [];
  nodes.push(scheduleTone(ac, { freq, type: 'sine', start, attack: 0.008, decay: duration, gain }));
  nodes.push(scheduleTone(ac, { freq: freq * 2.0, type: 'sine', start, attack: 0.005, decay: duration * 0.52, gain: gain * 0.34, detune: 3 }));
  nodes.push(scheduleTone(ac, { freq: freq * 3.01, type: 'triangle', start, attack: 0.004, decay: duration * 0.28, gain: gain * 0.12 }));
  return nodes;
}

function scheduleWhoosh(ac, {
  start = 0,
  duration = 0.6,
  freqStart = 240,
  freqPeak = 1100,
  freqEnd = 360,
  q = 2.2,
  gain = 0.22
}) {
  const t0 = ac.currentTime + start;
  const src = ac.createBufferSource();
  src.buffer = getNoiseBuffer(ac);
  src.loop = true;

  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(q, t0);
  filter.frequency.setValueAtTime(freqStart, t0);
  filter.frequency.exponentialRampToValueAtTime(freqPeak, t0 + duration * 0.45);
  filter.frequency.exponentialRampToValueAtTime(freqEnd, t0 + duration);

  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + duration * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  src.connect(filter);
  filter.connect(g);
  g.connect(masterGain);

  src.start(t0);
  src.stop(t0 + duration + 0.05);
  return { src, g };
}

/* ============================================================
   EFEK SUARA PUBLIK
   ============================================================ */

/**
 * Animasi Reveal Kartu 4.6 detik (sinkron dengan Figma 1484:24349):
 * - 0.00s: Atmosfer gradient sweep lembut
 * - 0.24s: Whoosh putaran 3D kartu (0 -> 360 deg)
 * - 1.56s (34%): Kilau aura emas + arpeggio khas Adhiluhung / Karakter
 * - 2.02s (44%): Denting bintang kemilau di puncak lintasan
 * Mengembalikan fungsi cancel() bila user mengetuk layar untuk skip.
 */
export function playCardReveal(jenis = 'Adhiluhung') {
  const ac = getCtx();
  if (!ac) return () => {};

  const stopFns = [];
  const timers = [];

  // 1. Swell atmosfer hangat saat gradient mulai menyapu (0.00s -> 1.8s)
  const pad1 = scheduleTone(ac, { freq: 146.83, freqEnd: 220, type: 'sine', start: 0.0, attack: 0.65, decay: 1.5, gain: 0.09 });
  const pad2 = scheduleTone(ac, { freq: 220, freqEnd: 293.66, type: 'triangle', start: 0.08, attack: 0.7, decay: 1.4, gain: 0.045 });
  stopFns.push(() => { try { pad1.osc.stop(); pad2.osc.stop(); } catch (_) {} });

  // 2. Whoosh halus putaran 3D kartu (0.24s -> 1.55s)
  const w1 = scheduleWhoosh(ac, { start: 0.24, duration: 0.88, freqStart: 220, freqPeak: 920, freqEnd: 340, q: 1.8, gain: 0.2 });
  const w2 = scheduleWhoosh(ac, { start: 0.95, duration: 0.72, freqStart: 300, freqPeak: 1450, freqEnd: 460, q: 2.3, gain: 0.16 });
  stopFns.push(() => { try { w1.src.stop(); w2.src.stop(); } catch (_) {} });

  // 3. Momen puncak aura emas & sheen (1.56s = 34% dari 4.6s)
  const isKarakter = String(jenis).toLowerCase().includes('karakter');
  const chord = isKarakter
    ? [523.25, 659.25, 783.99, 987.77, 1174.66]  // Cmaj9 cerah (Karakter Ekspedisi)
    : [293.66, 440.0, 587.33, 659.25, 880.0];    // Dsus2 / nuansa perunggu museum agung (Arca Adhiluhung)

  timers.push(setTimeout(() => {
    const nowAc = getCtx();
    if (!nowAc) return;

    // Kilau cahaya diagonal menyapu permukaan kartu
    scheduleWhoosh(nowAc, { start: 0, duration: 0.45, freqStart: 900, freqPeak: 3200, freqEnd: 1400, q: 3.0, gain: 0.12 });

    // Denting emas berjenjang (arpeggio)
    chord.forEach((f, idx) => {
      scheduleChime(nowAc, {
        freq: f,
        start: idx * 0.065,
        duration: 1.65 - idx * 0.12,
        gain: idx === 0 ? 0.15 : 0.115
      });
    });
  }, 1550));

  // 4. Twinkle bintang saat mencapai puncak kanan atas (2.02s = 44% dari 4.6s)
  timers.push(setTimeout(() => {
    const nowAc = getCtx();
    if (!nowAc) return;
    scheduleChime(nowAc, { freq: isKarakter ? 1567.98 : 1318.51, start: 0, duration: 0.75, gain: 0.09 });
    scheduleChime(nowAc, { freq: isKarakter ? 2093.0 : 1760.0, start: 0.08, duration: 0.65, gain: 0.065 });
  }, 2020));

  return () => {
    timers.forEach(clearTimeout);
    stopFns.forEach(fn => fn());
  };
}

/** Efek lembut saat layar Hasil Kartu 3D tampil. */
export function playHasilAppear() {
  const ac = getCtx();
  if (!ac) return;
  scheduleChime(ac, { freq: 587.33, start: 0, duration: 0.75, gain: 0.09 });
  scheduleChime(ac, { freq: 880.0, start: 0.07, duration: 0.9, gain: 0.08 });
}

/** Efek suara balik kartu 3D (tactile card-flip whoosh + paper snap). */
export function playCardFlip(toBack = false) {
  const ac = getCtx();
  if (!ac) return;
  scheduleWhoosh(ac, {
    start: 0,
    duration: 0.22,
    freqStart: toBack ? 720 : 420,
    freqPeak: toBack ? 1350 : 1750,
    freqEnd: toBack ? 360 : 620,
    q: 2.0,
    gain: 0.22
  });
  scheduleTone(ac, {
    freq: toBack ? 240 : 310,
    freqEnd: toBack ? 130 : 185,
    type: 'triangle',
    start: 0.03,
    attack: 0.004,
    decay: 0.08,
    gain: 0.085
  });
}

/** Efek lock-on halus saat kamera AR berhasil mendeteksi kartu & memunculkan 3D. */
let lastLockSoundAt = 0;
export function playARLocked() {
  const now = performance.now();
  if (now - lastLockSoundAt < 1400) return;
  lastLockSoundAt = now;

  const ac = getCtx();
  if (!ac) return;
  scheduleChime(ac, { freq: 783.99, start: 0, duration: 0.35, gain: 0.1 });
  scheduleChime(ac, { freq: 1174.66, start: 0.08, duration: 0.55, gain: 0.11 });
}

/** Efek tombol "Pindai Sekarang" / buka kamera AR. */
export function playScanStart() {
  const ac = getCtx();
  if (!ac) return;
  scheduleTone(ac, { freq: 392, freqEnd: 587.33, type: 'sine', start: 0, attack: 0.01, decay: 0.16, gain: 0.11 });
  scheduleTone(ac, { freq: 783.99, type: 'sine', start: 0.06, attack: 0.008, decay: 0.2, gain: 0.08 });
}

/** Efek tombol "Identifikasi Kartu" saat kartu sudah terkunci. */
export function playShutter() {
  const ac = getCtx();
  if (!ac) return;
  scheduleWhoosh(ac, { start: 0, duration: 0.1, freqStart: 1200, freqPeak: 2800, freqEnd: 900, q: 1.5, gain: 0.18 });
  scheduleChime(ac, { freq: 880, start: 0.02, duration: 0.28, gain: 0.11 });
}

/** Efek lembut saat toast "Kartu tidak teridentifikasi" muncul. */
export function playErrorToast() {
  const ac = getCtx();
  if (!ac) return;
  scheduleTone(ac, { freq: 311.13, freqEnd: 277.18, type: 'triangle', start: 0, attack: 0.008, decay: 0.14, gain: 0.12 });
  scheduleTone(ac, { freq: 233.08, freqEnd: 207.65, type: 'triangle', start: 0.11, attack: 0.008, decay: 0.18, gain: 0.11 });
}

/** Efek tombol favorit (hati). */
export function playLike(liked = true) {
  const ac = getCtx();
  if (!ac) return;
  if (liked) {
    scheduleChime(ac, { freq: 659.25, start: 0, duration: 0.24, gain: 0.1 });
    scheduleChime(ac, { freq: 987.77, start: 0.06, duration: 0.34, gain: 0.1 });
  } else {
    scheduleTone(ac, { freq: 440, freqEnd: 329.63, type: 'sine', start: 0, attack: 0.006, decay: 0.12, gain: 0.08 });
  }
}

/** Efek sentuhan UI halus (tab, slide panduan). */
export function playUiTap() {
  const ac = getCtx();
  if (!ac) return;
  scheduleTone(ac, { freq: 520, freqEnd: 380, type: 'sine', start: 0, attack: 0.003, decay: 0.045, gain: 0.065 });
}
