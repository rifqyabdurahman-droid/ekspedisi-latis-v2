/* =========================================================
   Kartu 3D Interaktif:
   - Drag / geser untuk memiringkan kartu (3D tilt mengikuti jari)
   - Pada Detail Kartu (`flippable: true`), geser horizontal jauh
     atau tap kartu membalik depan <-> belakang (Smart Animate
     0.6s cubic-bezier(1, -0.697, 0, 1.779) sesuai prototype Figma)
   ========================================================= */

export function tiltable(el, { max = 20, flippable = false, flipEl = null, lockTouch = false, onFlip = null } = {}) {
  let startX = 0;
  let startY = 0;
  let active = false;
  let moved = false;
  let lastDx = 0;

  const doFlip = () => {
    if (!flippable || !flipEl) return;
    const isBack = flipEl.classList.toggle('is-back');
    onFlip?.(isBack);
  };

  const applyTilt = (rx, ry, ms) => {
    el.style.transition = ms ? `transform ${ms}ms cubic-bezier(0.22, 1, 0.36, 1)` : 'none';
    el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const down = (e) => {
    if (e.button && e.button !== 0) return;
    active = true;
    moved = false;
    lastDx = 0;
    startX = e.clientX;
    startY = e.clientY;
    el.setPointerCapture?.(e.pointerId);
  };

  const move = (e) => {
    if (!active) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    lastDx = dx;
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
    const clamp = (v) => Math.max(-max, Math.min(max, v));
    applyTilt(clamp(-dy * 0.16), clamp(dx * 0.2), 0);
  };

  const up = (e) => {
    if (!active) return;
    active = false;
    try { el.releasePointerCapture?.(e.pointerId); } catch (_) {}
    applyTilt(0, 0, 380);

    // Figma prototype ON_DRAG: flip kartu depan <-> belakang jika geser horizontal > 55px
    if (Math.abs(lastDx) > 55) doFlip();
  };

  const onClick = (e) => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    doFlip();
  };

  el.style.touchAction = lockTouch ? 'none' : 'pan-y';
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('click', onClick, true);

  return () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
    el.removeEventListener('click', onClick, true);
  };
}
