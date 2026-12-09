/**
 * HeritageLens — My Collection & Recently Viewed Controller
 */
document.addEventListener('DOMContentLoaded', () => {
  const esc = window.HLUI.escapeHtml;
  const artifacts = window.HL_ARTIFACTS || [];

  const searchInput = document.getElementById('colSearchInput');
  const dynSel = document.getElementById('colDynastyFilter');
  const catSel = document.getElementById('colCategoryFilter');
  const countEl = document.getElementById('colCountBadge');
  const savedGrid = document.getElementById('colSavedGrid');
  const recentGrid = document.getElementById('colRecentGrid');
  const recGrid = document.getElementById('colRecGrid');

  function populateSelect(sel, vals) {
    Array.from(new Set(vals)).sort().forEach(v => {
      const o = document.createElement('option');
      o.value = v; o.textContent = v;
      sel.appendChild(o);
    });
  }
  populateSelect(dynSel, artifacts.map(a => a.dynasty));
  populateSelect(catSel, artifacts.map(a => a.category));

  function render() {
    const state = HLStorage.getState();
    const savedIds = state.bookmarks || [];
    const savedItems = savedIds.map(id => artifacts.find(a => a.id === id)).filter(Boolean);

    countEl.textContent = `${savedItems.length} Saved`;

    const q = (searchInput.value || '').trim().toLowerCase();
    const fDyn = dynSel.value;
    const fCat = catSel.value;

    const filtered = savedItems.filter(a => {
      if (fDyn && a.dynasty !== fDyn) return false;
      if (fCat && a.category !== fCat) return false;
      if (q && !`${a.name} ${a.dynasty} ${a.region} ${a.shortDesc}`.toLowerCase().includes(q)) return false;
      return true;
    });

    if (!savedItems.length) {
      savedGrid.innerHTML = `
        <div class="col-12">
          <div class="text-center py-5 px-3 rounded" style="background:var(--bg-surface);border:1px solid var(--border-subtle);">
            <i data-lucide="bookmark" style="width:44px;height:44px;color:var(--hl-gold);opacity:0.75;"></i>
            <h4 class="font-display mt-3 mb-2">Your Personal Collection Is Empty</h4>
            <p class="small text-muted mb-3">Bookmark artifacts from the Gallery or Virtual Museum to curate your own Karnataka &amp; Indian heritage shelf.</p>
            <a href="gallery.html" class="btn-museum-gold">Explore Artifact Gallery</a>
          </div>
        </div>
      `;
    } else if (!filtered.length) {
      savedGrid.innerHTML = `<div class="col-12"><div class="p-4 text-center rounded text-muted" style="background:var(--bg-surface);border:1px solid var(--border-subtle);">No saved artifacts match your current filter.</div></div>`;
    } else {
      savedGrid.innerHTML = filtered.map(art => `
        <div class="col-md-6 col-lg-4">
          <article class="museum-card h-100 d-flex flex-column">
            <div class="museum-card-img-wrap">
              <img src="${esc(art.image)}" alt="${esc(art.name)}" loading="lazy">
              <button type="button" class="btn-fav is-saved position-absolute top-0 end-0 m-3" data-remove-id="${esc(art.id)}" aria-label="Remove ${esc(art.name)} from collection" title="Remove from collection">
                <i data-lucide="trash-2" style="width:15px;height:15px;"></i>
              </button>
            </div>
            <div class="p-4 d-flex flex-column flex-grow-1">
              <div class="small fw-semibold mb-1" style="color:var(--hl-gold);">${esc(art.dynasty)} &bull; ${esc(art.period)}</div>
              <h3 class="h5 font-display mb-2">${esc(art.name)}</h3>
              <p class="small text-muted flex-grow-1 mb-3">${esc(art.shortDesc)}</p>
              <button type="button" class="btn-museum-outline w-100 py-2" onclick="window.HLArtifactViewer.open('${esc(art.id)}')">Inspect Exhibit</button>
            </div>
          </article>
        </div>
      `).join('');
    }

    // Recently Viewed
    const recentItems = (state.recentlyViewed || []).map(id => artifacts.find(a => a.id === id)).filter(Boolean).slice(0, 6);
    if (!recentItems.length) {
      recentGrid.innerHTML = `<div class="col-12"><p class="small text-muted mb-0">No artifacts inspected yet in this browser session.</p></div>`;
    } else {
      recentGrid.innerHTML = recentItems.map(art => `
        <div class="col-sm-6 col-lg-4">
          <div class="p-3 rounded d-flex align-items-center gap-3 border" style="background:var(--bg-surface);border-color:var(--border-subtle)!important;cursor:pointer;" onclick="window.HLArtifactViewer.open('${esc(art.id)}')">
            <img src="${esc(art.image)}" alt="${esc(art.name)}" width="58" height="58" style="object-fit:cover;border-radius:8px;flex-shrink:0;">
            <div class="min-w-0">
              <div class="small fw-semibold text-truncate">${esc(art.name)}</div>
              <div class="small text-muted text-truncate">${esc(art.dynasty)}</div>
            </div>
          </div>
        </div>
      `).join('');
    }

    // Continue Exploring Recommendations (unsaved featured/Karnataka items)
    const recs = artifacts.filter(a => !savedIds.includes(a.id)).slice(0, 3);
    recGrid.innerHTML = recs.map(art => `
      <div class="col-md-4">
        <div class="museum-card h-100 p-3 d-flex flex-column justify-content-between">
          <div class="d-flex align-items-center gap-3 mb-3">
            <img src="${esc(art.image)}" alt="${esc(art.name)}" width="64" height="64" style="object-fit:cover;border-radius:8px;flex-shrink:0;">
            <div class="min-w-0">
              <div class="small" style="color:var(--hl-gold);">${esc(art.dynasty)}</div>
              <div class="fw-semibold text-truncate">${esc(art.name)}</div>
            </div>
          </div>
          <div class="d-flex gap-2">
            <button type="button" class="btn-museum-outline py-1 px-2 flex-grow-1 small" onclick="window.HLArtifactViewer.open('${esc(art.id)}')">Explore</button>
            <button type="button" class="btn-museum-gold py-1 px-3 small" data-add-id="${esc(art.id)}">Save</button>
          </div>
        </div>
      </div>
    `).join('');

    if (window.lucide) window.lucide.createIcons();
  }

  savedGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-id]');
    if (!btn) return;
    HLStorage.toggleBookmark(btn.dataset.removeId);
    HLUI.showToast('Removed artifact from My Collection', 'trash-2');
    render();
  });

  recGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add-id]');
    if (!btn) return;
    HLStorage.toggleBookmark(btn.dataset.addId);
    HLUI.showToast('Saved artifact to My Collection', 'bookmark');
    render();
  });

  [searchInput, dynSel, catSel].forEach(el => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  document.addEventListener('hl:bookmarks-changed', render);
  render();
});
