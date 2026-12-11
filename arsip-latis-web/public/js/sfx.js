/* =========================================================
   Arsip Latis — Custom MP3 Sound Effects Manager (8 MP3)
   Menggunakan seluruh file audio MP3 asli dari pengguna di:
     - assets/sfx/reveal.mp3    : Whoosh & kilau animasi Reveal Kartu
     - assets/sfx/hasil.mp3     : Jingle penemuan saat Hasil Kartu tampil
     - assets/sfx/lock.mp3      : Chime saat kamera AR mengunci kartu
     - assets/sfx/like.mp3      : Chime tombol Like/Favorit & Shutter AR
     - assets/sfx/flip.mp3      : Whoosh balik kartu 3D ke depan & Pindai
     - assets/sfx/flip-back.mp3 : Whoosh balik kartu 3D ke belakang & Error
     - assets/sfx/tap.mp3       : Sentuhan tab kategori & slide Cara Main
     - assets/sfx/pop.mp3       : Efek sentuhan lembut (unlike)
   Memakai Web Audio API AudioBuffer (0ms latency + aman di iOS/Android)
   dengan fallback otomatis ke HTMLAudioElement.
   ========================================================= */

const FILES = {
  reveal: 'assets/sfx/reveal.mp3?v=2',
  hasil: 'assets/sfx/hasil.mp3',
  lock: 'assets/sfx/lock.mp3',
  like: 'assets/sfx/like.mp3',
  flip: 'assets/sfx/flip.mp3?v=2',
  flipBack: 'assets/sfx/flip-back.mp3',
  tap: 'assets/sfx/tap.mp3',
  pop: 'assets/sfx/pop.mp3'
};

let ctx = null;
const rawCache = new Map();
const bufferCache = new Map();
const decodeCache = new Map();

function getCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function fetchRaw(key) {
  if (!rawCache.has(key)) {
    const url = FILES[key];
    rawCache.set(
      key,
      fetch(url)
        .then(r => (r.ok ? r.arrayBuffer() : null))
        .catch(() => null)
    );
  }
  return rawCache.get(key);
}

async function getBuffer(key) {
  if (bufferCache.has(key)) return bufferCache.get(key);
  const ac = getCtx();
  if (!ac) return null;

  if (!decodeCache.has(key)) {
    decodeCache.set(key, (async () => {
      const raw = await fetchRaw(key);
      if (!raw) return null;
      try {
        const decoded = await ac.decodeAudioData(raw.slice(0));
        bufferCache.set(key, decoded);
        return decoded;
      } catch (_) {
        return null;
      }
    })());
  }
  return decodeCache.get(key);
}

/** Preload ringan + buka izin audio pada sentuhan pertama (iOS Safari / Chrome Mobile). */
export function initAudioUnlock() {
  Object.keys(FILES).forEach(fetchRaw);

  const unlock = () => {
    const ac = getCtx();
    if (ac && ac.state === 'suspended') {
      ac.resume().catch(() => {});
    }
    Object.keys(FILES).forEach(k => { getBuffer(k); });
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
}

function playSfx(key, { volume = 0.85, rate = 1.0, delayMs = 0 } = {}) {
  let stopped = false;
  let activeSource = null;
  let activeEl = null;
  let timer = 0;

  const stop = () => {
    stopped = true;
    clearTimeout(timer);
    if (activeSource) {
      try { activeSource.stop(); } catch (_) {}
      activeSource = null;
    }
    if (activeEl) {
      try {
        activeEl.pause();
        activeEl.currentTime = 0;
      } catch (_) {}
      activeEl = null;
    }
  };

  const trigger = () => {
    if (stopped) return;
    const ac = getCtx();
    const cached = bufferCache.get(key);

    if (ac && cached) {
      const src = ac.createBufferSource();
      const gain = ac.createGain();
      src.buffer = cached;
      src.playbackRate.value = rate;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(ac.destination);
      activeSource = src;
      src.start(0);
      return;
    }

    if (ac) {
      getBuffer(key).then((buf) => {
        if (stopped) return;
        if (buf) {
          const src = ac.createBufferSource();
          const gain = ac.createGain();
          src.buffer = buf;
          src.playbackRate.value = rate;
          gain.gain.value = volume;
          src.connect(gain);
          gain.connect(ac.destination);
          activeSource = src;
          src.start(0);
        } else {
          playFallbackEl();
        }
      });
    } else {
      playFallbackEl();
    }
  };

  const playFallbackEl = () => {
    if (stopped) return;
    try {
      const audio = new Audio(FILES[key]);
      audio.volume = Math.max(0, Math.min(1, volume));
      audio.playbackRate = rate;
      activeEl = audio;
      audio.play().catch(() => {});
    } catch (_) {}
  };

  if (delayMs > 0) {
    timer = setTimeout(trigger, delayMs);
  } else {
    trigger();
  }

  return stop;
}

/* ============================================================
   EFEK SUARA PUBLIK (8 MP3 KUSTOM PENGGUNA)
   ============================================================ */

/** Animasi Reveal Kartu (4.6 dtk): whoosh + sparkle cascade. */
export function playCardReveal() {
  return playSfx('reveal', { volume: 0.9, delayMs: 0 });
}

/** Layar Hasil Identifikasi Kartu 3D tampil. */
export function playHasilAppear() {
  return playSfx('hasil', { volume: 0.85 });
}

/** Efek balik kartu 3D pada Hasil Scan & Detail Kartu (depan <-> belakang). */
export function playCardFlip(toBack = false) {
  return toBack
    ? playSfx('flipBack', { volume: 0.8 })
    : playSfx('flip', { volume: 0.82 });
}

/** Kamera AR berhasil mengunci kartu & memunculkan 3D (jeda anti-spam). */
let lastLockSoundAt = 0;
export function playARLocked() {
  const now = performance.now();
  if (now - lastLockSoundAt < 1500) return;
  lastLockSoundAt = now;
  return playSfx('lock', { volume: 0.82 });
}

/** Tombol "Pindai Sekarang" / masuk kamera AR. */
export function playScanStart() {
  return playSfx('flip', { volume: 0.72 });
}

/** Tombol "Identifikasi Kartu" saat kartu terkunci. */
export function playShutter() {
  return playSfx('like', { volume: 0.85 });
}

/** Toast "Kartu tidak teridentifikasi". */
export function playErrorToast() {
  return playSfx('flipBack', { volume: 0.76 });
}

/** Tombol favorit (hati) pada Detail Kartu. */
export function playLike(liked = true) {
  return liked
    ? playSfx('like', { volume: 0.8 })
    : playSfx('pop', { volume: 0.65 });
}

/** Sentuhan UI halus (tab kategori & langkah Cara Main). */
export function playUiTap() {
  return playSfx('tap', { volume: 0.65 });
}
