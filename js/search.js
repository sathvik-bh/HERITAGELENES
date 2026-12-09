/**
 * HeritageLens — Global Search Interface (Ctrl+K)
 * Searches across Artifacts, Dynasties, Historical Timeline Events, Exhibitions, and Audio Guides.
 */
window.HLSearch = (function () {
  let modalEl = null;
  let bsModal = null;
  let activeIdx = -1;
  let currentResults = [];

  function buildIndex() {
    const items = [];
    (window.HL_ARTIFACTS || []).forEach(a => {
      items.push({
        type: 'Artifact',
        id: a.id,
        title: a.name,
        subtitle: `${a.dynasty} • ${a.period} • ${a.region}`,
        keywords: `${a.name} ${a.dynasty} ${a.material} ${a.category} ${a.region} ${a.shortDesc}`,
        thumb: a.image,
        action: () => {
          if (window.HLArtifactViewer) {
            window.HLArtifactViewer.open(a.id);
          } else {
            window.location.href = `gallery.html?artifact=${encodeURIComponent(a.id)}`;
          }
        }
      });
      items.push({
        type: 'Audio Guide',
        id: `audio-${a.id}`,
        title: `${a.name} (Audio Narration)`,
        subtitle: `Transcript & Web Speech Narration • ${a.dynasty}`,
        keywords: `${a.name} audio narration transcript ${a.dynasty}`,
        thumb: a.image,
        action: () => {
          window.location.href = `audio-guide.html?artifact=${encodeURIComponent(a.id)}`;
        }
      });
    });

    (window.HL_DYNASTIES || []).forEach(d => {
      items.push({
        type: 'Dynasty',
        id: d.id,
        title: d.name,
        subtitle: `${d.period} • ${d.region.split('(')[0].trim()}`,
        keywords: `${d.name} ${d.period} ${d.rulers.join(' ')} ${d.overview}`,
        thumb: d.image,
        action: () => {
          window.location.href = `dynasties.html#${encodeURIComponent(d.id)}`;
        }
      });
    });

    (window.HL_TIMELINE || []).forEach(t => {
      items.push({
        type: 'Timeline Event',
        id: t.id,
        title: t.title,
        subtitle: `${t.period} • ${t.eraLabel}`,
        keywords: `${t.title} ${t.period} ${t.eraLabel} ${t.summary}`,
        thumb: t.image,
        action: () => {
          window.location.href = `timeline.html#${encodeURIComponent(t.id)}`;
        }
      });
    });

    (window.HL_EXHIBITIONS || []).forEach(e => {
      items.push({
        type: 'Exhibition',
        id: e.id,
        title: e.title,
        subtitle: `${e.hall} • ${e.duration}`,
        keywords: `${e.title} ${e.theme} ${e.description}`,
        thumb: e.banner,
        action: () => {
          window.location.href = `exhibitions.html#${encodeURIComponent(e.id)}`;
        }
      });
    });

    return items;
  }

  function ensureModal() {
    if (modalEl) return;
    const html = `
      <div class="modal fade hl-modal" id="hlGlobalSearchModal" tabindex="-1" aria-labelledby="hlSearchModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header border-bottom-0 pb-2">
              <div class="d-flex align-items-center gap-2 w-100">
                <i data-lucide="search" style="width:20px;height:20px;color:var(--hl-gold);"></i>
                <label for="hlGlobalSearchInput" id="hlSearchModalLabel" class="visually-hidden">Global Heritage Search</label>
                <input id="hlGlobalSearchInput" type="search" class="form-control hl-input border-0 shadow-none" placeholder="Search artifacts, dynasties, Hampi, Hoysala, Ashoka, audio guides..." autocomplete="off">
                <span class="badge border" style="color:var(--text-muted);border-color:var(--border-subtle)!important;">ESC</span>
              </div>
            </div>
            <div class="px-3 pb-2 d-flex flex-wrap gap-2 align-items-center" id="hlSearchSuggestions">
              <span class="small text-muted">Try:</span>
              <button type="button" class="btn btn-sm btn-outline-warning py-0 px-2 hl-suggest-chip" data-q="Hoysala">Hoysala</button>
              <button type="button" class="btn btn-sm btn-outline-warning py-0 px-2 hl-suggest-chip" data-q="Hampi">Hampi</button>
              <button type="button" class="btn btn-sm btn-outline-warning py-0 px-2 hl-suggest-chip" data-q="Ashoka">Ashoka</button>
              <button type="button" class="btn btn-sm btn-outline-warning py-0 px-2 hl-suggest-chip" data-q="Badami">Badami</button>
              <button type="button" class="btn btn-sm btn-outline-warning py-0 px-2 hl-suggest-chip" data-q="Coin">Coins</button>
            </div>
            <div class="modal-body pt-2" id="hlGlobalSearchResults" style="min-height:240px;max-height:60vh;"></div>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);
    modalEl = document.getElementById('hlGlobalSearchModal');
    bsModal = new bootstrap.Modal(modalEl);

    const input = document.getElementById('hlGlobalSearchInput');
    const resultsBox = document.getElementById('hlGlobalSearchResults');

    modalEl.addEventListener('shown.bs.modal', () => {
      input.focus();
      renderResults(input.value);
    });

    input.addEventListener('input', () => {
      activeIdx = -1;
      renderResults(input.value);
    });

    input.addEventListener('keydown', (e) => {
      if (!currentResults.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % currentResults.length;
        highlightActive();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + currentResults.length) % currentResults.length;
        highlightActive();
      } else if (e.key === 'Enter' && activeIdx >= 0) {
        e.preventDefault();
        const chosen = currentResults[activeIdx];
        bsModal.hide();
        chosen.action();
      }
    });

    modalEl.querySelectorAll('.hl-suggest-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        input.value = btn.dataset.q;
        input.focus();
        renderResults(input.value);
      });
    });

    resultsBox.addEventListener('click', (e) => {
      const row = e.target.closest('.search-result-item');
      if (!row) return;
      const idx = Number(row.dataset.idx);
      const chosen = currentResults[idx];
      if (chosen) {
        bsModal.hide();
        chosen.action();
      }
    });

    if (window.lucide) window.lucide.createIcons();
  }

  function highlightActive() {
    const rows = document.querySelectorAll('#hlGlobalSearchResults .search-result-item');
    rows.forEach((r, idx) => r.classList.toggle('is-active', idx === activeIdx));
    if (rows[activeIdx]) rows[activeIdx].scrollIntoView({ block: 'nearest' });
  }

  function renderResults(query) {
    const resultsBox = document.getElementById('hlGlobalSearchResults');
    const all = buildIndex();
    const q = (query || '').trim().toLowerCase();
    const esc = window.HLUI ? window.HLUI.escapeHtml : (s => s);

    if (!q) {
      currentResults = all.filter(i => i.type === 'Artifact' || i.type === 'Dynasty').slice(0, 8);
    } else {
      currentResults = all.filter(i => i.keywords.toLowerCase().includes(q) || i.title.toLowerCase().includes(q)).slice(0, 18);
    }

    if (!currentResults.length) {
      resultsBox.innerHTML = `
        <div class="text-center py-5">
          <i data-lucide="search-x" style="width:40px;height:40px;color:var(--hl-gold);opacity:0.7;"></i>
          <h6 class="mt-3 mb-1 font-display">No matching heritage entries found</h6>
          <p class="small text-muted mb-0">Try searching for "Vijayanagara", "Belur", "Ashoka", "Chalukya", or "Bronze".</p>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    resultsBox.innerHTML = `
      <div class="small text-muted mb-2">${q ? `Showing ${currentResults.length} results for "${esc(query)}"` : 'Featured Suggestions'}</div>
      <div class="d-grid gap-2">
        ${currentResults.map((item, idx) => `
          <div class="search-result-item" data-idx="${idx}" role="button" tabindex="0">
            <img src="${esc(item.thumb)}" alt="${esc(item.title)}" width="52" height="52" style="object-fit:cover;border-radius:6px;flex-shrink:0;">
            <div class="flex-grow-1 min-w-0">
              <div class="d-flex align-items-center gap-2 flex-wrap">
                <span class="fw-semibold text-truncate">${esc(item.title)}</span>
                <span class="museum-badge">${esc(item.type)}</span>
              </div>
              <div class="small text-muted text-truncate">${esc(item.subtitle)}</div>
            </div>
            <i data-lucide="arrow-right" style="width:16px;height:16px;color:var(--hl-gold);flex-shrink:0;"></i>
          </div>
        `).join('')}
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
  }

  function open() {
    ensureModal();
    bsModal.show();
  }

  function init() {
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open();
      }
    });
  }

  return { init, open };
})();
