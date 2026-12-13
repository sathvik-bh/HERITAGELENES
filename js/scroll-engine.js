/**
 * HeritageLens — Single rAF Loop & Lenis Smooth Scroll Engine
 * Drives all scroll-linked stages without per-frame layout thrashing or state churn.
 */
window.HLScrollEngine = (function () {
  const subscribers = new Set();
  let lenis = null;
  let rafId = 0;
  let running = false;
  let pausedForModal = false;

  function isReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function startScroll() {
    if (running) return stopScroll;
    running = true;

    const reduced = isReducedMotion();
    if (!reduced && typeof window.Lenis === 'function') {
      try {
        lenis = new window.Lenis({
          lerp: 0.09,
          smoothWheel: true,
          wheelMultiplier: 0.9
        });
      } catch (err) {
        console.warn('Lenis initialization skipped:', err);
        lenis = null;
      }
    }

    const loop = (time) => {
      if (!running) return;
      if (lenis && !pausedForModal) {
        lenis.raf(time);
      }
      subscribers.forEach((fn) => {
        try {
          fn(time);
        } catch (err) {
          console.error('Scroll subscriber error:', err);
        }
      });
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return stopScroll;
  }

  function stopScroll() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (lenis) {
      lenis.destroy();
      lenis = null;
    }
  }

  function onFrame(fn) {
    subscribers.add(fn);
    return () => subscribers.delete(fn);
  }

  /**
   * Drives render(p, rect, vh) for a sticky stage only while visible and when progress moves.
   */
  function drive(section, render) {
    if (!section) return () => {};
    let last = -1;
    const { pinProgress } = window.HLScrollMath;
    return onFrame(() => {
      const { p, rect, vh } = pinProgress(section);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - last) < 0.00005) return;
      last = p;
      render(p, rect, vh);
    });
  }

  function scrollToTarget(hashOrY) {
    const target = typeof hashOrY === 'number'
      ? hashOrY
      : (hashOrY === '#top' ? 0 : document.querySelector(hashOrY));
    if (target == null) return;
    if (lenis && !isReducedMotion()) {
      lenis.scrollTo(target, { duration: 1.5 });
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'auto' });
    } else {
      target.scrollIntoView({ behavior: 'auto' });
    }
  }

  function pauseForModal(shouldPause) {
    pausedForModal = Boolean(shouldPause);
    if (!lenis) return;
    if (pausedForModal) lenis.stop();
    else lenis.start();
  }

  return {
    startScroll,
    stopScroll,
    onFrame,
    drive,
    scrollToTarget,
    pauseForModal,
    isReducedMotion,
    getLenis: () => lenis
  };
})();
