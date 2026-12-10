/* =========================================================
   Arsip Latis — SPA Router & Halaman Interaktif
   Rute:
     #/koleksi             #/koleksi/:cat
     #/pencarian
     #/artefak/:slug
     #/cara-main           #/cara-main/:step (1..7)
     #/scan                (Tips Scan Kartu)
     #/scan/kamera         (MindAR Live 3D Camera + Modal)
     #/scan/reveal/:slug   (Animasi Reveal 4.6 dtk)
     #/scan/hasil/:slug    (Hasil Identifikasi Kartu)
   ========================================================= */

import { ARTEFAK, KATEGORI, LANGKAH, AR_TARGETS, DEFAULT_RECENT_SEARCHES, bySlug, arTargetBySlug } from './data.js';
import { tiltable } from './tilt.js';
import {
  initAudioUnlock,
  playCardReveal,
  playHasilAppear,
  playCardFlip,
  playARLocked,
  playScanStart,
  playShutter,
  playErrorToast,
  playLike,
  playUiTap
} from './sfx.js';

initAudioUnlock();

const app = document.getElementById('app');
const stage = document.getElementById('stage');
const nav = document.getElementById('nav');

const CHEV_L = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`;
const CHEV_R = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;

const el = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad2 = (n) => String(n).padStart(2, '0');
const go = (hash) => { location.hash = hash; };

/* ---------- Persistensi ringan (pencarian terakhir & favorit) ---------- */
const STORAGE_RECENT = 'arsip_latis_recent_v1';
const STORAGE_FAV = 'arsip_latis_fav_v1';

function getRecentSearches() {
  try {
    const raw = localStorage.getItem(STORAGE_RECENT);
    if (!raw) return [...DEFAULT_RECENT_SEARCHES];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [...DEFAULT_RECENT_SEARCHES];
  } catch {
    return [...DEFAULT_RECENT_SEARCHES];
  }
}

function saveRecentSearch(term) {
  const clean = term.trim();
  if (!clean) return;
  const list = getRecentSearches().filter(x => x.toLowerCase() !== clean.toLowerCase());
  list.unshift(clean);
  try { localStorage.setItem(STORAGE_RECENT, JSON.stringify(list.slice(0, 6))); } catch {}
}

function clearRecentSearches() {
  try { localStorage.setItem(STORAGE_RECENT, JSON.stringify([])); } catch {}
}

function getFavorites() {
  try { return new Set(JSON.parse(localStorage.getItem(STORAGE_FAV) || '[]')); }
  catch { return new Set(); }
}

function toggleFavorite(slug) {
  const favs = getFavorites();
  if (favs.has(slug)) favs.delete(slug); else favs.add(slug);
  try { localStorage.setItem(STORAGE_FAV, JSON.stringify([...favs])); } catch {}
  return favs.has(slug);
}

/* ---------- Helper Sunburst 24-Ray SVG (Exact Figma Reveal & Hasil) ---------- */
function sunburstMarkup() {
  const lines = [];
  for (let i = 0; i < 24; i++) {
    const angle = (i * 15) * (Math.PI / 180);
    const x1 = 550 + Math.cos(angle) * 90;
    const y1 = 550 + Math.sin(angle) * 90;
    const x2 = 550 + Math.cos(angle) * 530;
    const y2 = 550 + Math.sin(angle) * 530;
    lines.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" pathLength="1" />`);
  }
  return `<svg class="sunburst-svg" viewBox="0 0 1100 1100" aria-hidden="true">${lines.join('')}</svg>`;
}

const memo = { cat: 'semua', q: '', koleksiScroll: 0 };

/* ============================================================
   1. KOLEKSI ARTEFAK
   ============================================================ */
function viewKoleksi({ cat }) {
  const validCat = KATEGORI.map(k => k.toLowerCase()).includes(cat) ? cat : 'semua';
  memo.cat = validCat;

  const root = el(`
    <section class="view v-koleksi" aria-label="Koleksi Artefak">
      <header class="app-header">
        <a href="#/koleksi" aria-label="Arsip Latis">
          <img class="logo" src="assets/brand/logo.svg" alt="Arsip Latis">
        </a>
      </header>
      <div class="k-bg">
        <div class="k-hero">
          <p class="eyebrow-gold">Museum Mpu Purwa</p>
          <h1>Koleksi Artefak</h1>
          <p class="k-sub">Temukan jejak peradaban</p>
        </div>
        <div class="k-filter">
          <div class="search-trigger ${memo.q ? 'has-query' : ''}" role="button" tabindex="0" data-act="open-search" aria-label="Cari artefak">
            <img src="assets/icons/search.svg" alt="" width="20" height="20">
            <span class="q-text">${memo.q ? esc(memo.q) : 'Cari artefak...'}</span>
            ${memo.q ? '<button type="button" class="search-clear" data-act="clear-search" aria-label="Hapus pencarian">×</button>' : ''}
          </div>
          <div class="tabs" role="tablist" aria-label="Filter kategori">
            ${KATEGORI.map(k => `<button role="tab" class="tab" data-cat="${k.toLowerCase()}">${k}</button>`).join('')}
          </div>
        </div>
        <p class="k-count" aria-live="polite"></p>
        <div class="k-grid"></div>
        <div class="k-foot"><span></span><p class="k-foot-label">Akan Segera diperbarui</p><span></span></div>
      </div>
    </section>
  `);

  const grid = root.querySelector('.k-grid');
  const count = root.querySelector('.k-count');
  const footLabel = root.querySelector('.k-foot-label');

  const paint = () => {
    root.querySelectorAll('.tab').forEach(t => {
      const on = t.dataset.cat === memo.cat;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on);
    });

    const q = memo.q.trim().toLowerCase();
    const list = ARTEFAK.filter(a =>
      (memo.cat === 'semua' || a.kategori.toLowerCase() === memo.cat) &&
      (!q || a.nama.toLowerCase().includes(q) || (a.namaDetail || '').toLowerCase().includes(q) || a.kategori.toLowerCase().includes(q))
    );

    if (q) {
      count.textContent = list.length
        ? `${list.length} artefak ditemukan untuk “${memo.q.trim()}”`
        : `Artefak tidak ditemukan untuk “${memo.q.trim()}”`;
      footLabel.textContent = 'Semua hasil telah ditampilkan';
    } else {
      count.textContent = `${list.length} artefak ditampilkan`;
      footLabel.textContent = 'Akan Segera diperbarui';
    }

    grid.innerHTML = list.map(a => `
      <a class="card" href="#/artefak/${a.slug}">
        <img src="assets/cards/${a.slug}.png" alt="Kartu ${esc(a.nama)}" loading="lazy" width="381" height="533">
        <h3>${esc(a.nama)}</h3>
        <p>${esc(a.kategori)}</p>
      </a>
    `).join('');
  };

  root.addEventListener('click', (e) => {
    const clearBtn = e.target.closest('[data-act="clear-search"]');
    if (clearBtn) {
      e.stopPropagation();
      memo.q = '';
      render();
      return;
    }
    if (e.target.closest('[data-act="open-search"]')) {
      go('#/pencarian');
      return;
    }
    const tab = e.target.closest('.tab');
    if (tab) {
      playUiTap();
      memo.cat = tab.dataset.cat;
      history.replaceState(null, '', `#/koleksi/${memo.cat}`);
      paint();
    }
  });

  root.querySelector('.search-trigger').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      go('#/pencarian');
    }
  });

  paint();
  requestAnimationFrame(() => { root.scrollTop = memo.koleksiScroll; });

  return {
    el: root,
    nav: 'koleksi',
    destroy() { memo.koleksiScroll = root.scrollTop; }
  };
}

/* ============================================================
   2. PENCARIAN ARTEFAK (1472:13106)
   ============================================================ */
function viewPencarian() {
  const root = el(`
    <section class="view v-pencarian" aria-label="Pencarian Artefak">
      <header class="app-header">
        <a href="#/koleksi" aria-label="Arsip Latis">
          <img class="logo" src="assets/brand/logo.svg" alt="Arsip Latis">
        </a>
      </header>
      <div class="p-panel">
        <h1>Pencarian Artefak</h1>
        <p class="k-sub">Temukan jejak peradaban</p>

        <form class="p-searchbar" autocomplete="off">
          <button type="button" class="p-back" data-act="back" aria-label="Kembali ke Koleksi">
            <img src="assets/icons/back-gold.svg" alt="">
          </button>
          <input type="search" name="q" value="${esc(memo.q)}" placeholder="Ketik nama artefak..." aria-label="Kata kunci pencarian">
          <button type="submit" class="p-submit" aria-label="Cari">
            <img src="assets/icons/search.svg" alt="">
          </button>
        </form>

        <div class="p-recent-head">
          <h2>Pencarian terakhir</h2>
          <button type="button" class="p-clear-all" data-act="clear-all">Hapus semua</button>
        </div>
        <div class="p-chips"></div>
      </div>
    </section>
  `);

  const input = root.querySelector('input');
  const chipsWrap = root.querySelector('.p-chips');

  const paintChips = () => {
    const recent = getRecentSearches();
    if (!recent.length) {
      chipsWrap.innerHTML = `<p class="p-empty-recent">Belum ada riwayat pencarian</p>`;
      return;
    }
    chipsWrap.innerHTML = recent.map(term => `
      <button type="button" class="p-chip" data-term="${esc(term)}">${esc(term)}</button>
    `).join('');
  };

  const commitSearch = (term) => {
    const clean = term.trim();
    memo.q = clean;
    if (clean) saveRecentSearch(clean);
    memo.koleksiScroll = 0;
    go(`#/koleksi/${memo.cat}`);
  };

  root.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    commitSearch(input.value);
  });

  root.addEventListener('click', (e) => {
    const back = e.target.closest('[data-act="back"]');
    if (back) return go(`#/koleksi/${memo.cat}`);

    const clearAll = e.target.closest('[data-act="clear-all"]');
    if (clearAll) {
      clearRecentSearches();
      paintChips();
      return;
    }

    const chip = e.target.closest('.p-chip');
    if (chip) commitSearch(chip.dataset.term);
  });

  paintChips();
  requestAnimationFrame(() => input.focus());

  return { el: root, nav: 'koleksi' };
}

/* ============================================================
   3. DETAIL KARTU (1472:15896 — 3D Flip + Orbits + Heart Toggle)
   ============================================================ */
function viewDetail({ slug }) {
  const a = bySlug(slug);
  if (!a) { go('#/koleksi'); return viewKoleksi({ cat: 'semua' }); }

  const nama = a.namaDetail || a.nama;
  let isFav = getFavorites().has(a.slug);

  const root = el(`
    <section class="view v-detail" aria-label="Detail ${esc(a.nama)}">
      <div class="d-top">
        <div class="bokeh b1"></div>
        <div class="bokeh b2"></div>

        <img class="d-spark sp-left" src="assets/icons/sparkle-left.svg" alt="" aria-hidden="true">
        <img class="d-spark sp-right" src="assets/icons/sparkle-right.svg" alt="" aria-hidden="true">

        <div class="d-orbits" aria-hidden="true">
          <img class="do-3" src="assets/icons/orbit-3.svg" alt="">
          <img class="do-1" src="assets/icons/orbit-1.svg" alt="">
          <img class="do-2" src="assets/icons/orbit-2.svg" alt="">
        </div>

        <div class="top-bar">
          <button class="round-btn sm" data-act="back" aria-label="Kembali">
            <img src="assets/icons/back.svg" alt="">
          </button>
          <h2>Detail Kartu</h2>
          <button class="round-btn heart-btn" data-act="fav" aria-label="Simpan favorit" aria-pressed="${isFav}">
            <img src="assets/icons/${isFav ? 'heart-on' : 'heart-off'}.svg" alt="">
          </button>
        </div>

        <div class="d-card" title="Geser atau ketuk untuk memutar kartu">
          <div class="flip">
            <div class="flip-in is-back">
              <img class="face front" src="assets/cards/${a.slug}.png" alt="Kartu ${esc(a.nama)}" draggable="false">
              <img class="face back" src="assets/detail/card-back.png" alt="Bagian belakang kartu" draggable="false">
            </div>
          </div>
        </div>
      </div>

      <div class="d-sheet">
        <p class="eyebrow-rust">Kategori · ${esc(a.kategori)}</p>
        <h1 class="d-name">${esc(nama)}</h1>
        <p class="d-sub">${esc(a.subjudul)}</p>

        <figure class="d-photo">
          <div class="well">
            <img src="assets/detail/${a.slug}-photo.png" alt="${esc(a.foto)}">
          </div>
          <figcaption>
            <strong>${esc(a.foto)}</strong>
            <span>${esc(a.fotoKredit)}</span>
          </figcaption>
          <img class="d-ornament" src="assets/icons/ornament.svg" alt="" aria-hidden="true">
        </figure>

        <dl class="d-stats">
          <div><dt>Material</dt><dd>${esc(a.material)}</dd></div>
          <div><dt>Asal</dt><dd>${esc(a.asal)}</dd></div>
          <div><dt>Tahun</dt><dd>${esc(a.tahun)}</dd></div>
        </dl>

        <article class="d-desc">
          <h3>${esc(a.judul)}</h3>
          <p>${esc(a.deskripsi)}</p>
          <p class="note">
            <img src="assets/icons/info-circle.svg" alt="" width="15" height="15">
            <span>Informasi pada halaman ini merujuk pada keterangan koleksi Museum Mpu Purwa.</span>
          </p>
        </article>
      </div>
    </section>
  `);

  const flipEl = root.querySelector('.flip-in');
  const stopTilt = tiltable(root.querySelector('.d-card'), {
    max: 20,
    flippable: true,
    flipEl,
    onFlip: (isBack) => playCardFlip(isBack)
  });

  // Prototype Figma: AFTER_TIMEOUT 0.05s -> Smart Animate 0.6s (balik belakang -> depan)
  const flipTimer = setTimeout(() => {
    flipEl.classList.remove('is-back');
    playCardFlip(false);
  }, 60);

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'back') go(`#/koleksi/${memo.cat}`);
    if (b.dataset.act === 'fav') {
      isFav = toggleFavorite(a.slug);
      playLike(isFav);
      b.setAttribute('aria-pressed', isFav);
      b.querySelector('img').src = `assets/icons/${isFav ? 'heart-on' : 'heart-off'}.svg`;
    }
  });

  return {
    el: root,
    nav: null,
    destroy() {
      clearTimeout(flipTimer);
      stopTilt();
    }
  };
}

/* ============================================================
   4. SCAN — TIPS SCAN KARTU (1472:12105)
   ============================================================ */
function viewTips() {
  const root = el(`
    <section class="view v-tips" aria-label="Tips Scan Kartu">
      <img class="tips-bg" src="assets/ar-cards/dwarapala-2.png" alt="" aria-hidden="true">
      <div class="tips-shade"></div>
      <div class="bokeh b3"></div>
      <div class="bokeh b4"></div>

      <div class="top-bar">
        <button class="round-btn sm" data-go="#/koleksi" aria-label="Kembali">
          <img src="assets/icons/back.svg" alt="">
        </button>
        <h2>Tips Scan Kartu</h2>
        <button class="round-btn" data-go="#/scan/kamera" aria-label="Buka kamera AR">
          <img src="assets/icons/camera.svg" alt="">
        </button>
      </div>

      <div class="tips-body">
        <h1>Arahkan kamera<br>ke kartu</h1>
        <p class="tips-sub">Posisikan seluruh kartu di dalam bingkai</p>

        <div class="guide">
          <img class="guide-card" src="assets/ar-cards/dwarapala-2.png" alt="Contoh posisi kartu artefak">
          <i class="corner tl"></i>
          <i class="corner tr"></i>
          <i class="corner bl"></i>
          <i class="corner br"></i>
          <span class="scanline"></span>
        </div>

        <div class="pill">
          <img src="assets/icons/hint-sparkle.svg" alt="" width="22" height="22">
          <p><b>Cahaya kurang?</b> Pastikan kartu terlihat jelas.</p>
        </div>
      </div>

      <button class="btn-gold" data-go="#/scan/kamera">Pindai Sekarang</button>
    </section>
  `);

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) {
      if (b.dataset.go === '#/scan/kamera') playScanStart();
      go(b.dataset.go);
    }
  });

  return { el: root, nav: null };
}

/* ============================================================
   5. SCAN — KAMERA AR (MindAR + Modal Cara Scan + Toast)
   ============================================================ */
function viewKamera() {
  const root = el(`
    <section class="view v-kamera" aria-label="Scan Kartu AR">
      <div class="ar-stage" id="ar-stage"></div>

      <div class="top-bar">
        <button class="round-btn" data-go="#/koleksi" aria-label="Tutup kamera">
          <img src="assets/icons/close.svg" alt="">
        </button>
        <h2>Scan Kartu</h2>
        <button class="round-btn" data-act="help" aria-label="Cara scan kartu">
          <img src="assets/icons/question.svg" alt="">
        </button>
      </div>

      <div class="pill top">
        <img src="assets/icons/hint-verify.svg" alt="" width="22" height="22">
        <p><b>Mau tau detail kartu kamu?</b> Identifikasi kartu, untuk melihat detail kartu.</p>
      </div>

      <div class="ar-status show" role="status">
        <div class="spin"></div>
        <p>Memuat kamera & pelacak AR…</p>
      </div>

      <div class="ar-badge" aria-live="polite">
        <span class="live-dot"></span>
        <span class="ar-badge-text">Kartu terdeteksi · Objek 3D aktif</span>
      </div>

      <div class="toast-overlay" role="alert">Kartu tidak teridentifikasi</div>

      <div class="scan-bottom">
        <button class="shutter" data-act="identify" aria-label="Identifikasi kartu">
          <span class="ico"></span>
        </button>
        <p>Identifikasi Kartu</p>
      </div>

      <!-- Exact Figma Overlay: Cara scan kartu (1472:8867) -->
      <div class="modal-backdrop" id="help-modal" role="dialog" aria-modal="true" aria-labelledby="help-title">
        <div class="help-card">
          <h3 id="help-title">Cara scan kartu</h3>
          <p class="help-sub">Kenali kartu kamu dan lihat detailnya dalam beberapa langkah mudah.</p>
          <ol class="help-steps">
            <li>
              <span class="help-num">1</span>
              <div>
                <h4>Siapkan satu kartu</h4>
                <p>Letakkan kartu di depan kamera. Pastikan seluruh bagian kartu terlihat.</p>
              </div>
            </li>
            <li>
              <span class="help-num">2</span>
              <div>
                <h4>Pastikan gambar jelas</h4>
                <p>Gunakan cahaya yang cukup dan tahan kamera agar tidak buram.</p>
              </div>
            </li>
            <li>
              <span class="help-num">3</span>
              <div>
                <h4>Identifikasi kartu</h4>
                <p>Tekan “identifikasi kartu” untuk melihat tampilan animasi kartu kamu.</p>
              </div>
            </li>
          </ol>
          <button type="button" class="btn-dark" data-act="close-help">Mengerti</button>
        </div>
      </div>
    </section>
  `);

  const status = root.querySelector('.ar-status');
  const toast = root.querySelector('.toast-overlay');
  const badgeText = root.querySelector('.ar-badge-text');
  const helpModal = root.querySelector('#help-modal');

  let ar = null;
  let dead = false;
  let toastTimer = 0;

  const fail = (title, detail, retry = true) => {
    status.classList.add('show');
    status.innerHTML = `
      <p><b>${title}</b></p>
      <p class="sm">${detail}</p>
      ${retry ? '<button class="btn-gold" data-act="retry">Coba Lagi</button>' : ''}
    `;
  };

  const boot = async () => {
    status.className = 'ar-status show';
    status.innerHTML = '<div class="spin"></div><p>Memuat kamera & pelacak AR…</p>';

    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      return fail(
        'Kamera membutuhkan HTTPS',
        'Buka website ini melalui HTTPS (misalnya link Vercel) atau localhost dengan browser terbaru.',
        false
      );
    }

    try {
      const { startAR } = await import('./ar.js');
      if (dead) return;

      ar = await startAR({
        container: root.querySelector('#ar-stage'),
        onFound: (slug) => {
          const item = arTargetBySlug(slug) || bySlug(slug);
          badgeText.textContent = item
            ? `${item.nama} terdeteksi · 3D AR aktif`
            : 'Kartu terdeteksi · 3D AR aktif';
          root.classList.add('locked');
          playARLocked();
        },
        onLost: () => {
          root.classList.remove('locked');
        }
      });

      if (dead) {
        ar.stop();
        return;
      }
      status.classList.remove('show');
    } catch (err) {
      console.error('MindAR init error:', err);
      if (dead) return;
      const denied = err && (err.name === 'NotAllowedError' || /permission|denied/i.test(String(err.message)));
      fail(
        denied ? 'Izin kamera ditolak' : 'Kamera AR belum bisa dimulai',
        denied
          ? 'Izinkan akses kamera pada pengaturan browser Anda, lalu tekan Coba Lagi.'
          : 'Pastikan koneksi internet aktif dan kamera tidak sedang digunakan aplikasi lain.'
      );
    }
  };

  root.addEventListener('click', (e) => {
    if (e.target === helpModal) {
      helpModal.classList.remove('open');
      return;
    }
    const g = e.target.closest('[data-go]');
    if (g) return go(g.dataset.go);

    const b = e.target.closest('[data-act]');
    if (!b) return;

    if (b.dataset.act === 'help') {
      helpModal.classList.add('open');
    } else if (b.dataset.act === 'close-help') {
      helpModal.classList.remove('open');
    } else if (b.dataset.act === 'retry') {
      ar?.stop();
      ar = null;
      boot();
    } else if (b.dataset.act === 'identify') {
      const slug = ar?.tracked;
      if (slug) {
        playShutter();
        return go(`#/scan/reveal/${slug}`);
      }

      // Figma Prototype: Dissolve 0.3s ease-out overlay "Kartu tidak teridentifikasi"
      playErrorToast();
      toast.classList.add('on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('on'), 1800);
    }
  });

  boot();

  return {
    el: root,
    nav: null,
    destroy() {
      dead = true;
      clearTimeout(toastTimer);
      ar?.stop();
      ar = null;
    }
  };
}

/* ============================================================
   6. SCAN — REVEAL (4.6 dtk Figma Motion Sequence: 1484:24349)
      Animasi gradient diagonal menyapu layar, burst sunburst +
      orbit, putaran 3D kartu depan-belakang halus, aura emas,
      kilau diagonal, dan bintang kemilau sesuai kartu yang di-scan.
   ============================================================ */
function viewReveal({ slug }) {
  const t = arTargetBySlug(slug) || AR_TARGETS[0];

  const root = el(`
    <section class="view v-reveal" data-theme="${esc(t.theme)}" aria-label="Kartu ${esc(t.nama)} ditemukan">
      <div class="reveal-grad-sweep" aria-hidden="true"></div>
      <div class="reveal-radial-fade" aria-hidden="true"></div>

      <div class="reveal-burst-group" aria-hidden="true">
        ${sunburstMarkup()}
        <div class="card-orbits">
          <img class="co-1" src="assets/icons/orbit-1.svg" alt="">
          <img class="co-2" src="assets/icons/orbit-2.svg" alt="">
        </div>
      </div>

      <div class="reveal-stage">
        <div class="reveal-card-scale">
          <div class="reveal-card-spin">
            <div class="reveal-aura"></div>
            <div class="reveal-aura-pulse"></div>
            <img class="face front" src="${esc(t.front)}" alt="Kartu ${esc(t.nama)}" draggable="false">
            <img class="face back" src="${esc(t.back)}" alt="Bagian belakang kartu ${esc(t.nama)}" draggable="false">
            <div class="reveal-shine">
              <div class="reveal-shine-bar"></div>
            </div>
            <div class="reveal-stars" aria-hidden="true">
              <img class="star-outer" src="assets/icons/star-reveal-outer.svg" alt="">
              <img class="star-inner" src="assets/icons/star-reveal-inner.svg" alt="">
            </div>
          </div>
        </div>
      </div>
    </section>
  `);

  // Efek suara reveal 4.6 dtk (sinkron dengan animasi gradient, spin 3D, aura & bintang)
  const stopRevealSfx = playCardReveal(t.jenis);

  // Figma prototype: AFTER_DELAY 4.6s -> Scan Hasil (ketuk untuk lanjut cepat)
  const timer = setTimeout(() => go(`#/scan/hasil/${t.slug}`), 4600);
  root.addEventListener('click', () => go(`#/scan/hasil/${t.slug}`));

  return {
    el: root,
    nav: null,
    destroy() {
      clearTimeout(timer);
      stopRevealSfx();
    }
  };
}

/* ============================================================
   7. SCAN — HASIL IDENTIFIKASI (1484:24220)
      Hanya menampilkan kartu 3D interaktif (geser/ketuk untuk
      memutar & membalik depan-belakang), TIDAK berpindah ke
      halaman Detail Kartu saat diklik.
   ============================================================ */
function viewHasil({ slug }) {
  const t = arTargetBySlug(slug) || AR_TARGETS[0];

  const root = el(`
    <section class="view v-hasil" data-theme="${esc(t.theme)}" aria-label="Hasil scan ${esc(t.nama)}">
      ${sunburstMarkup()}
      <button class="round-btn close-btn" data-go="#/koleksi" aria-label="Tutup">
        <img src="assets/icons/close.svg" alt="">
      </button>

      <div class="hasil-head">
        <h1>${esc(t.nama)}</h1>
        <p class="h-sub">${esc(t.subjudul)}</p>
      </div>

      <div class="hasil-card-area">
        <div class="hasil-dash left" aria-hidden="true">
          <span class="dash-bar b1"></span>
          <span class="dash-bar b2"></span>
        </div>

        <div class="hasil-card-wrap">
          <div class="card-orbits" aria-hidden="true">
            <img class="co-1" src="assets/icons/orbit-1.svg" alt="">
            <img class="co-2" src="assets/icons/orbit-2.svg" alt="">
          </div>
          <div class="hasil-card" role="button" tabindex="0" aria-label="Putar kartu 3D ${esc(t.nama)}" title="Geser atau ketuk untuk memutar kartu 3D">
            <div class="flip">
              <div class="flip-in">
                <img class="face front" src="${esc(t.front)}" alt="Kartu ${esc(t.nama)}" draggable="false">
                <img class="face back" src="${esc(t.back)}" alt="Bagian belakang kartu ${esc(t.nama)}" draggable="false">
              </div>
            </div>
          </div>
        </div>

        <div class="hasil-dash right" aria-hidden="true">
          <span class="dash-bar b1"></span>
          <span class="dash-bar b2"></span>
        </div>
      </div>

      <button class="btn-rust" data-go="#/scan/kamera">Scan Kartu Lain</button>
    </section>
  `);

  const cardEl = root.querySelector('.hasil-card');
  const flipEl = root.querySelector('.flip-in');
  const stopTilt = tiltable(cardEl, {
    max: 24,
    flippable: true,
    flipEl,
    lockTouch: true,
    onFlip: (isBack) => playCardFlip(isBack)
  });

  playHasilAppear();

  cardEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const isBack = flipEl.classList.toggle('is-back');
      playCardFlip(isBack);
    }
  });

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) {
      if (b.dataset.go === '#/scan/kamera') playScanStart();
      go(b.dataset.go);
    }
  });

  return {
    el: root,
    nav: null,
    destroy() { stopTilt(); }
  };
}

/* ============================================================
   8. CARA MAIN (7 Langkah + Figma Orbit & Dot Smart Animate)
   ============================================================ */
function viewCaraMain({ n }) {
  const total = LANGKAH.length;
  const clamp = (v) => Math.min(total, Math.max(1, v || 1));

  const slides = LANGKAH.map((_, i) => i === 0
    ? `<div class="cm-slide s1" data-i="1" aria-hidden="true">
         <div class="orb-bokeh o1"></div>
         <div class="orb-bokeh o2"></div>
         <img class="orbit-svg ring-el-3" src="assets/icons/orbit-3.svg" alt="">
         <img class="orbit-svg ring-el-1" src="assets/icons/orbit-1.svg" alt="">
         <img class="orbit-svg ring-el-2" src="assets/icons/orbit-2.svg" alt="">
         <img class="cm-card cl" src="assets/cara-main/step-1-card-left.png" alt="">
         <img class="cm-card cr" src="assets/cara-main/step-1-card-right.png" alt="">
         <img class="cm-hero" src="assets/cara-main/step-1-arkeolog.png" alt="Ilustrasi Arkeolog">
       </div>`
    : `<div class="cm-slide" data-i="${i + 1}" aria-hidden="true">
         <img class="full-stage" src="assets/cara-main/step-${i + 1}.png" alt="Panduan langkah ${i + 1}">
       </div>`
  ).join('');

  const root = el(`
    <section class="view v-cara" aria-label="Cara Bermain">
      <div class="cm-head">
        <p>PANDUAN BERMAIN</p>
        <span class="cm-count"></span>
      </div>
      <div class="cm-stage">${slides}</div>
      <div class="cm-body">
        <p class="eyebrow-rust cm-eyebrow"></p>
        <h1 class="cm-title"></h1>
        <p class="cm-desc"></p>
        <div class="dots" role="tablist" aria-label="Langkah panduan">
          ${LANGKAH.map((_, i) => `<button class="dot" data-i="${i + 1}" aria-label="Langkah ${i + 1}"></button>`).join('')}
        </div>
        <div class="cm-actions">
          <button class="btn-ghost" data-act="prev">${CHEV_L}<span>Sebelumnya</span></button>
          <button class="btn-rust" data-act="next"><span class="lbl">Selanjutnya</span>${CHEV_R}</button>
        </div>
      </div>
    </section>
  `);

  const $ = (s) => root.querySelector(s);
  const textEls = [$('.cm-eyebrow'), $('.cm-title'), $('.cm-desc')];
  let cur = 0;

  const show = (i, first) => {
    i = clamp(i);
    const d = LANGKAH[i - 1];

    root.querySelectorAll('.cm-slide').forEach(s => {
      const on = +s.dataset.i === i;
      s.classList.toggle('on', on);
      s.setAttribute('aria-hidden', !on);
    });
    root.querySelectorAll('.dot').forEach(b => {
      const on = +b.dataset.i === i;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on);
    });

    $('.cm-count').textContent = `${pad2(i)}/${pad2(total)}`;
    $('.btn-ghost').classList.toggle('disabled', i === 1);
    $('.btn-ghost').setAttribute('aria-disabled', i === 1);
    $('.btn-rust .lbl').textContent = i === total ? 'Mulai Bermain' : 'Selanjutnya';

    const applyText = () => {
      textEls[0].textContent = d.eyebrow;
      textEls[1].textContent = d.judul;
      textEls[2].textContent = d.deskripsi;
      textEls.forEach(t => t.classList.remove('out'));
    };

    if (first || cur === i) {
      applyText();
    } else {
      textEls.forEach(t => t.classList.add('out'));
      setTimeout(applyText, 160);
    }
    cur = i;
  };

  const step = (delta) => {
    const next = cur + delta;
    if (next < 1) return;
    playUiTap();
    if (next > total) return go('#/scan');
    history.replaceState(null, '', `#/cara-main/${next}`);
    show(next);
  };

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.act === 'next') step(1);
    if (b.dataset.act === 'prev') step(-1);
    if (b.classList.contains('dot')) {
      const i = +b.dataset.i;
      if (i !== cur) playUiTap();
      history.replaceState(null, '', `#/cara-main/${i}`);
      show(i);
    }
  });

  // Geser kiri/kanan pada ilustrasi untuk berpindah langkah
  let sx = 0;
  $('.cm-stage').addEventListener('pointerdown', (e) => { sx = e.clientX; });
  $('.cm-stage').addEventListener('pointerup', (e) => {
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
  });

  show(clamp(n), true);

  return {
    el: root,
    nav: 'cara',
    update: ({ n }) => show(clamp(n))
  };
}

/* ============================================================
   HASH ROUTER
   ============================================================ */
const routes = [
  [/^\/koleksi(?:\/([a-z]+))?$/, 'koleksi', (m) => ({ cat: m[1] || 'semua' }), viewKoleksi],
  [/^\/pencarian$/, 'pencarian', () => ({}), viewPencarian],
  [/^\/artefak\/([\w-]+)$/, 'detail', (m) => ({ slug: m[1] }), viewDetail],
  [/^\/cara-main(?:\/(\d))?$/, 'cara', (m) => ({ n: +m[1] || 1 }), viewCaraMain],
  [/^\/scan$/, 'tips', () => ({}), viewTips],
  [/^\/scan\/kamera$/, 'kamera', () => ({}), viewKamera],
  [/^\/scan\/reveal\/([\w-]+)$/, 'reveal', (m) => ({ slug: m[1] }), viewReveal],
  [/^\/scan\/hasil\/([\w-]+)$/, 'hasil', (m) => ({ slug: m[1] }), viewHasil]
];

let current = null;

function render() {
  const path = location.hash.replace(/^#/, '') || '/koleksi';
  for (const [re, name, pick, view] of routes) {
    const m = path.match(re);
    if (!m) continue;
    const params = pick(m);

    if (current && current.name === name && current.view.update) {
      current.view.update(params);
      return;
    }

    current?.view.destroy?.();
    const v = view(params);
    current = { name, view: v };
    v.el.classList.add('enter');
    stage.replaceChildren(v.el);
    app.dataset.nav = v.nav ? 'on' : 'off';

    nav.querySelectorAll('[data-tab]').forEach(a => {
      a.classList.toggle('active', a.dataset.tab === v.nav);
    });
    return;
  }
  go('#/koleksi');
}

window.addEventListener('hashchange', render);
render();
