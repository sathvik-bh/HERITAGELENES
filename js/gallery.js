/**
 * HeritageLens — Artifact Gallery Controller
 * Supports simultaneous filtering (Search, Dynasty, Material, Century, Category, Region),
 * sorting (Oldest, Newest, A-Z, Z-A), Grid/List views, URL params, and LocalStorage bookmarks.
 */
document.addEventListener('DOMContentLoaded', () => {
  const esc = window.HLUI.escapeHtml;
  const artifacts = window.HL_ARTIFACTS || [];

  const searchInput = document.getElementById('gallerySearch');
  const dynastySel = document.getElementById('filterDynasty');
  const materialSel = document.getElementById('filterMaterial');
  const centurySel = document.getElementById('filterCentury');
  const categorySel = document.getElementById('filterCategory');
  const regionSel = document.getElementById('filterRegion');
  const sortSel = document.getElementById('gallerySort');
  const resetBtn = document.getElementById('resetFiltersBtn');
  const gridViewBtn = document.getElementById('gridViewBtn');
  const listViewBtn = document.getElementById('listViewBtn');
  const resultCountEl = document.getElementById('galleryResultCount');
  const gridContainer = document.getElementById('galleryContainer');

  let viewMode = 'grid';

  function populateSelect(selectEl, values) {
    const unique = Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
    unique.forEach(val => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = val;
      selectEl.appendChild(opt);
    });
  }

  populateSelect(dynastySel, artifacts.map(a => a.dynasty));
  populateSelect(materialSel, artifacts.map(a => a.material));
  populateSelect(centurySel, artifacts.map(a => a.century));
  populateSelect(categorySel, artifacts.map(a => a.category));
  populateSelect(regionSel, artifacts.map(a => a.region));

  // Read optional query parameters
  const params = new URLSearchParams(window.location.search);
  if (params.get('dynasty')) {
    const target = params.get('dynasty').toLowerCase();
    const match = Array.from(dynastySel.options).find(o => o.value.toLowerCase().includes(target));
    if (match) dynastySel.value = match.value;
  }
  if (params.get('category')) {
    categorySel.value = params.get('category');
  }

  function getFiltered() {
    const q = (searchInput.value || '').trim().toLowerCase();
    const fDyn = dynastySel.value;
    const fMat = materialSel.value;
    const fCen = centurySel.value;
    const fCat = categorySel.value;
    const fReg = regionSel.value;

    let list = artifacts.filter(a => {
      if (fDyn && a.dynasty !== fDyn) return false;
      if (fMat && a.material !== fMat) return false;
      if (fCen && a.century !== fCen) return false;
      if (fCat && a.category !== fCat) return false;
      if (fReg && a.region !== fReg) return false;
      if (q) {
        const hay = `${a.name} ${a.dynasty} ${a.material} ${a.category} ${a.region} ${a.period} ${a.shortDesc} ${a.exhibitType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sortBy = sortSel.value;
    list = list.slice().sort((a, b) => {
      if (sortBy === 'oldest') return a.sortYear - b.sortYear;
      if (sortBy === 'newest') return b.sortYear - a.sortYear;
      if (sortBy === 'az') return a.name.localeCompare(b.name);
      if (sortBy === 'za') return b.name.localeCompare(a.name);
      return 0;
    });
    return list;
  }

  function render() {
    const list = getFiltered();
    resultCountEl.textContent = `Showing ${list.length} of ${artifacts.length} documented exhibits`;

    if (!list.length) {
      gridContainer.innerHTML = `
        <div class="col-12">
          <div class="text-center py-5 px-3 rounded" style="background:var(--bg-surface);border:1px solid var(--border-subtle);">
            <i data-lucide="search-x" style="width:44px;height:44px;color:var(--hl-gold);opacity:0.75;"></i>
            <h4 class="font-display mt-3 mb-2">No Artifacts Match Your Current Filters</h4>
            <p class="small text-muted mb-3">Try broadening one or more filter selections or clearing your search query.</p>
            <button type="button" class="btn-museum-gold" id="emptyResetBtn">Reset All Filters</button>
          </div>
        </div>
      `;
      const emptyReset = document.getElementById('emptyResetBtn');
      if (emptyReset) emptyReset.addEventListener('click', resetAll);
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    if (viewMode === 'list') {
      gridContainer.innerHTML = list.map(art => {
        const saved = HLStorage.isBookmarked(art.id);
        return `
          <div class="col-12">
            <article class="museum-card gallery-list-card">
              <div class="museum-card-img-wrap">
                <img src="${esc(art.image)}" alt="${esc(art.name)}" loading="lazy">
                <button type="button" class="btn-fav position-absolute top-0 end-0 m-2 ${saved ? 'is-saved' : ''}" data-fav-id="${esc(art.id)}" aria-label="Bookmark ${esc(art.name)}">
                  <i data-lucide="bookmark" style="width:16px;height:16px;"></i>
                </button>
              </div>
              <div class="p-4 d-flex flex-column justify-content-between flex-grow-1">
                <div>
                  <div class="d-flex flex-wrap gap-2 align-items-center mb-2">
                    <span class="museum-badge">${esc(art.dynasty)}</span>
                    <span class="museum-badge museum-badge-bronze">${esc(art.period)}</span>
                    <span class="small text-muted">${esc(art.exhibitType)}</span>
                  </div>
                  <h3 class="h5 font-display mb-2">${esc(art.name)}</h3>
                  <p class="small text-muted mb-3">${esc(art.shortDesc)}</p>
                </div>
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2 border-top" style="border-color:var(--border-sandstone)!important;">
                  <div class="small text-muted">
                    <strong>Material:</strong> ${esc(art.material)} &bull; <strong>Region:</strong> ${esc(art.region)}
                  </div>
                  <button type="button" class="btn-museum-gold py-2 px-3" onclick="window.HLArtifactViewer.open('${esc(art.id)}')">
                    <span>Inspect Exhibit</span>
                    <i data-lucide="arrow-up-right" style="width:16px;height:16px;"></i>
                  </button>
                </div>
              </div>
            </article>
          </div>
        `;
      }).join('');
    } else {
      gridContainer.innerHTML = list.map(art => {
        const saved = HLStorage.isBookmarked(art.id);
        return `
          <div class="col-md-6 col-xl-4">
            <article class="museum-card h-100 d-flex flex-column">
              <div class="museum-card-img-wrap">
                <img src="${esc(art.image)}" alt="${esc(art.name)}" loading="lazy">
                <button type="button" class="btn-fav position-absolute top-0 end-0 m-3 ${saved ? 'is-saved' : ''}" data-fav-id="${esc(art.id)}" aria-label="Bookmark ${esc(art.name)}" title="Save to My Collection">
                  <i data-lucide="bookmark" style="width:16px;height:16px;"></i>
                </button>
                <span class="museum-badge position-absolute bottom-0 start-0 m-3" style="background:rgba(11,11,15,0.82);backdrop-filter:blur(6px);">
                  ${esc(art.exhibitType)}
                </span>
              </div>
              <div class="p-4 d-flex flex-column flex-grow-1">
                <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                  <span class="small fw-semibold" style="color:var(--hl-gold);">${esc(art.dynasty)}</span>
                  <span class="small text-muted">${esc(art.period)}</span>
                </div>
                <h3 class="h5 font-display mb-2">${esc(art.name)}</h3>
                <p class="small text-muted flex-grow-1 mb-3">${esc(art.shortDesc)}</p>
                <div class="small text-muted mb-3">
                  <span>${esc(art.category)}</span> &bull; <span>${esc(art.material)}</span>
                </div>
                <button type="button" class="btn-museum-outline w-100 py-2" onclick="window.HLArtifactViewer.open('${esc(art.id)}')">
                  <span>Explore Details</span>
                  <i data-lucide="eye" style="width:16px;height:16px;"></i>
                </button>
              </div>
            </article>
          </div>
        `;
      }).join('');
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function resetAll() {
    searchInput.value = '';
    dynastySel.value = '';
    materialSel.value = '';
    centurySel.value = '';
    categorySel.value = '';
    regionSel.value = '';
    sortSel.value = 'oldest';
    render();
    HLUI.showToast('Gallery filters reset', 'rotate-ccw');
  }

  [searchInput, dynastySel, materialSel, centurySel, categorySel, regionSel, sortSel].forEach(el => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  resetBtn.addEventListener('click', resetAll);

  gridViewBtn.addEventListener('click', () => {
    viewMode = 'grid';
    gridViewBtn.classList.add('active');
    listViewBtn.classList.remove('active');
    render();
  });

  listViewBtn.addEventListener('click', () => {
    viewMode = 'list';
    listViewBtn.classList.add('active');
    gridViewBtn.classList.remove('active');
    render();
  });

  gridContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav-id]');
    if (!btn) return;
    const id = btn.dataset.favId;
    const res = HLStorage.toggleBookmark(id);
    btn.classList.toggle('is-saved', res.saved);
    HLUI.showToast(res.saved ? 'Saved to My Collection' : 'Removed from My Collection', 'bookmark');
  });

  document.addEventListener('hl:bookmarks-changed', render);

  render();

  const openId = params.get('artifact');
  if (openId && window.HLArtifactViewer) {
    setTimeout(() => window.HLArtifactViewer.open(openId), 200);
  }
});
