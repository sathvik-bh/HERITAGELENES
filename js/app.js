/**
 * HeritageLens 2.0 — Homepage Interactive Logic & Engine Boot
 * Populates live stats, dynasty dossiers, featured exhibitions, bookmark syncing,
 * modal-Lenis locking, and boots the single-rAF scroll engine.
 */
document.addEventListener('DOMContentLoaded', () => {
  const esc = window.HLUI ? window.HLUI.escapeHtml : (s) => s;
  const artifacts = window.HL_ARTIFACTS || [];
  const dynasties = window.HL_DYNASTIES || [];
  const exhibitions = window.HL_EXHIBITIONS || [];
  const timeline = window.HL_TIMELINE || [];

  // 1. Live Data-Driven Statistics
  const statArtifacts = document.getElementById('statTotalArtifacts');
  const statDynasties = document.getElementById('statTotalDynasties');
  const statExhibitions = document.getElementById('statTotalExhibitions');
  const statPeriods = document.getElementById('statTotalPeriods');

  if (statArtifacts) statArtifacts.textContent = artifacts.length;
  if (statDynasties) statDynasties.textContent = dynasties.length;
  if (statExhibitions) statExhibitions.textContent = exhibitions.length;
  if (statPeriods) statPeriods.textContent = timeline.length;

  // 2. Explore by Dynasty Cards (8 Dynasties)
  const dynastyContainer = document.getElementById('homeDynastiesGrid');
  if (dynastyContainer) {
    dynastyContainer.innerHTML = dynasties
      .map(
        (d, i) => `
      <div class="col-sm-6 col-lg-3" data-reveal style="--i:${i}">
        <a href="dynasties.html#${esc(d.id)}" class="text-decoration-none d-block h-100">
          <div class="museum-card h-100 d-flex flex-column">
            <div class="museum-card-img-wrap" style="aspect-ratio:16/10;">
              <img src="${esc(d.image)}" alt="${esc(d.name)}" loading="lazy">
            </div>
            <div class="p-3 d-flex flex-column flex-grow-1">
              <span class="small fw-semibold mb-1" style="color:var(--hl-gold);">${esc(d.period)}</span>
              <h3 class="h6 font-display mb-1">${esc(d.name)}</h3>
              <p class="small text-muted mb-2 flex-grow-1">${esc(d.region.split('(')[0].trim())}</p>
              <span class="small fw-medium" style="color:var(--hl-gold);">Explore Dynasty &rarr;</span>
            </div>
          </div>
        </a>
      </div>
    `
      )
      .join('');
  }

  // 3. Featured Exhibitions (Top 3)
  const exContainer = document.getElementById('homeExhibitionsGrid');
  if (exContainer) {
    exContainer.innerHTML = exhibitions
      .slice(0, 3)
      .map(
        (ex, i) => `
      <div class="col-lg-4" data-reveal style="--i:${i}">
        <div class="museum-card h-100 d-flex flex-column">
          <div class="museum-card-img-wrap">
            <img src="${esc(ex.banner)}" alt="${esc(ex.title)}" loading="lazy">
            <span class="museum-badge position-absolute top-0 start-0 m-3" style="background:rgba(11,11,15,0.82);">
              ${esc(ex.duration)}
            </span>
          </div>
          <div class="p-4 d-flex flex-column flex-grow-1">
            <div class="small mb-1" style="color:var(--hl-gold);">${esc(ex.hall)}</div>
            <h3 class="h5 font-display mb-2">${esc(ex.title)}</h3>
            <p class="small text-muted flex-grow-1 mb-3">${esc(ex.description)}</p>
            <div class="d-flex justify-content-between align-items-center pt-2 border-top" style="border-color:var(--border-sandstone)!important;">
              <span class="small text-muted">${ex.artifactIds.length} Exhibits</span>
              <a href="exhibitions.html#${esc(ex.id)}" class="small fw-semibold">View Exhibition &rarr;</a>
            </div>
          </div>
        </div>
      </div>
    `
      )
      .join('');
  }

  // 4. Bookmark Clicks & Sync on Homepage
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav-id]');
    if (!btn) return;
    const id = btn.dataset.favId;
    const res = HLStorage.toggleBookmark(id);
    btn.classList.toggle('is-saved', res.saved);
    HLUI.showToast(res.saved ? 'Added artifact to My Collection' : 'Removed artifact from My Collection', 'bookmark');
  });

  document.addEventListener('hl:bookmarks-changed', () => {
    document.querySelectorAll('[data-fav-id]').forEach((btn) => {
      btn.classList.toggle('is-saved', HLStorage.isBookmarked(btn.dataset.favId));
    });
  });

  // 5. Boot Single-rAF Scroll Engine, Stages & Reveals
  if (window.HLScrollEngine) {
    window.HLScrollEngine.startScroll();

    // Pause Lenis while any Bootstrap modal is open so internal modal scrolling works cleanly
    document.addEventListener('show.bs.modal', (e) => {
      window.HLScrollEngine.pauseForModal(true);
      const body = e.target && e.target.querySelector('.modal-body');
      if (body) body.setAttribute('data-lenis-prevent', '');
    });
    document.addEventListener('hidden.bs.modal', () => {
      window.HLScrollEngine.pauseForModal(false);
    });

    // Route in-page hash anchors through Lenis
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute('href');
      if (!hash || hash === '#' || a.dataset.bsToggle) return;
      const target = hash === '#top' ? 0 : document.querySelector(hash);
      if (target !== null) {
        e.preventDefault();
        window.HLScrollEngine.scrollToTarget(hash);
      }
    });
  }

  if (window.HLHomeStages) {
    window.HLHomeStages.init();
  }

  if (window.HLScrollReveals) {
    window.HLScrollReveals.watchReveals(document);
  }

  if (window.lucide) window.lucide.createIcons();
});
