/**
 * HeritageLens — Scroll Math & Easing Primitives
 * Normalized progress ranges, cubic easing, and sticky pin helpers.
 */
window.HLScrollMath = (function () {
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const smoothstep = (t) => t * t * (3 - 2 * t);
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInQuad = (t) => t * t;

  /**
   * Progress (0..1) through a tall section whose child is position: sticky.
   * 0 when section top meets viewport top; 1 when sticky child begins to unpin.
   */
  function pinProgress(el) {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const span = Math.max(1, rect.height - vh);
    return { p: clamp(-rect.top / span), rect, vh };
  }

  return {
    clamp,
    lerp,
    range,
    smoothstep,
    easeOutCubic,
    easeInQuad,
    pinProgress
  };
})();
