/**
 * HeritageLens — Scroll Reveals & Fitted Wordmark Sizing
 * Uses IntersectionObserver + MutationObserver so dynamically rendered cards never stay hidden.
 */
window.HLScrollReveals = (function () {
  function watchReveals(root = document) {
    const revealAll = () => {
      root.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
    };

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealAll();
      return () => {};
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.02 }
    );

    const watch = () => {
      root.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
    };
    watch();

    const targetNode = root === document ? document.body : root;
    const mo = new MutationObserver(watch);
    if (targetNode) mo.observe(targetNode, { childList: true, subtree: true });

    // Check reveals immediately & on scroll so instant/fast jumps never leave sections hidden
    const sweep = () => {
      root.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.05 && r.bottom > -40) el.classList.add('is-in');
      });
    };
    window.addEventListener('scroll', sweep, { passive: true });
    sweep();

    const safetyTimer = window.setTimeout(sweep, 900);

    return () => {
      window.removeEventListener('scroll', sweep);
      window.clearTimeout(safetyTimer);
      mo.disconnect();
      io.disconnect();
    };
  }

  /**
   * Sizes a single-line inline-block wordmark to span its parent's content width exactly.
   */
  function fitText(el) {
    if (!el || !el.parentElement) return () => {};
    const parent = el.parentElement;
    const PROBE = 100;

    const fit = () => {
      el.style.fontSize = `${PROBE}px`;
      const cs = getComputedStyle(parent);
      const available = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const natural = el.offsetWidth;
      if (natural > 0 && available > 0) {
        el.style.fontSize = `${(PROBE * available) / natural}px`;
      }
    };

    fit();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fit).catch(() => {});
    }
    const ro = new ResizeObserver(fit);
    ro.observe(parent);
    return () => ro.disconnect();
  }

  return {
    watchReveals,
    fitText
  };
})();
