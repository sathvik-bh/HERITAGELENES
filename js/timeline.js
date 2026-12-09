/**
 * HeritageLens — Historical Timeline Controller
 * Supports horizontal desktop / vertical mobile track, era & dynasty filtering,
 * previous/next controls, overlapping-dynasty context, and linked artifact modal.
 */
document.addEventListener('DOMContentLoaded', () => {
  const esc = window.HLUI.escapeHtml;
  const allEvents = window.HL_TIMELINE || [];
  const allArtifacts = window.HL_ARTIFACTS || [];

  const trackEl = document.getElementById('timelineTrack');
  const trackWrap = document.getElementById('timelineTrackWrap');
  const detailEl = document.getElementById('timelineDetailPanel');
  const dynastyFilter = document.getElementById('tlDynastyFilter');
  const rangeFilter = document.getElementById('tlRangeFilter');
  const prevBtn = document.getElementById('tlPrevBtn');
  const nextBtn = document.getElementById('tlNextBtn');
  const counterEl = document.getElementById('tlCounter');

  let filteredEvents = allEvents.slice();
  let activeIndex = 0;

  function applyFilters() {
    const dyn = dynastyFilter.value;
    const range = rangeFilter.value;
    filteredEvents = allEvents.filter(ev => {
      if (dyn && ev.dynastyId !== dyn) return false;
      if (range === 'bce' && ev.sortYear >= 0) return false;
      if (range === 'classical' && (ev.sortYear < 0 || ev.sortYear > 1000)) return false;
      if (range === 'medieval' && ev.sortYear <= 1000) return false;
      return true;
    });
    activeIndex = 0;
    renderTrack();
    renderDetail();
  }

  function renderTrack() {
    if (!filteredEvents.length) {
      trackEl.innerHTML = `<div class="p-4 text-muted">No timeline eras match this filter combination.</div>`;
      counterEl.textContent = '0 / 0';
      return;
    }

    trackEl.innerHTML = filteredEvents.map((ev, idx) => `
      <div class="timeline-node-card ${idx === activeIndex ? 'is-active' : ''}" data-tl-idx="${idx}" id="${esc(ev.id)}" role="button" tabindex="0">
        <div class="timeline-dot"></div>
        <div class="timeline-node-body">
          <div class="small fw-semibold mb-1" style="color:var(--hl-gold);">${esc(ev.period)}</div>
          <h3 class="h6 font-display mb-1">${esc(ev.title)}</h3>
          <div class="small text-muted">${esc(ev.eraLabel)}</div>
        </div>
      </div>
    `).join('');

    counterEl.textContent = `Era ${activeIndex + 1} of ${filteredEvents.length}`;

    const activeNode = trackEl.querySelector('.timeline-node-card.is-active');
    if (activeNode && trackWrap && window.innerWidth >= 768) {
      activeNode.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }

  function renderDetail() {
    if (!filteredEvents.length) {
      detailEl.innerHTML = '';
      return;
    }
    const ev = filteredEvents[activeIndex];
    const linked = (ev.artifactIds || []).map(id => allArtifacts.find(a => a.id === id)).filter(Boolean);

    detailEl.innerHTML = `
      <div class="p-4 p-lg-5 rounded" style="background:var(--bg-surface);border:1px solid var(--border-strong);box-shadow:var(--shadow-md);">
        <div class="row g-4 align-items-start">
          <div class="col-lg-5">
            <div class="rounded overflow-hidden border mb-3" style="border-color:var(--border-subtle)!important;">
              <img src="${esc(ev.image)}" alt="${esc(ev.title)}" style="width:100%;height:300px;object-fit:cover;">
            </div>
            <div class="p-3 rounded small" style="background:var(--bg-secondary);border:1px solid var(--border-subtle);">
              <div class="fw-semibold mb-1" style="color:var(--hl-gold);">Chronological Overlap Context</div>
              <p class="mb-0 text-muted">${esc(ev.overlapNote)}</p>
            </div>
          </div>
          <div class="col-lg-7">
            <div class="d-flex flex-wrap gap-2 mb-2">
              <span class="museum-badge">${esc(ev.period)}</span>
              <span class="museum-badge museum-badge-bronze">${esc(ev.eraLabel)}</span>
            </div>
            <h2 class="font-display mb-2">${esc(ev.title)}</h2>
            <p class="small text-muted mb-3"><i data-lucide="map-pin" style="width:14px;height:14px;color:var(--hl-gold);"></i> ${esc(ev.region)}</p>
            <p class="font-serif-narrative mb-4">${esc(ev.summary)}</p>

            <div class="row g-3 mb-4">
              <div class="col-md-6">
                <h6 class="text-uppercase small fw-bold" style="color:var(--hl-gold);">Cultural Achievements</h6>
                <ul class="small ps-3 mb-0">
                  ${(ev.achievements || []).map(a => `<li class="mb-1">${esc(a)}</li>`).join('')}
                </ul>
              </div>
              <div class="col-md-6">
                <h6 class="text-uppercase small fw-bold" style="color:var(--hl-gold);">Architectural Contributions</h6>
                <p class="small mb-2">${esc(ev.architecture)}</p>
                <h6 class="text-uppercase small fw-bold mt-3" style="color:var(--hl-gold);">Verified Facts</h6>
                <ul class="small ps-3 mb-0">
                  ${(ev.facts || []).map(f => `<li class="mb-1">${esc(f)}</li>`).join('')}
                </ul>
              </div>
            </div>

            <div>
              <h6 class="text-uppercase small fw-bold mb-2" style="color:var(--hl-gold);">Associated Artifacts &amp; Monuments</h6>
              <div class="row g-2">
                ${linked.map(art => `
                  <div class="col-sm-6">
                    <div class="p-2 rounded d-flex align-items-center gap-2 border" style="background:var(--bg-secondary);border-color:var(--border-subtle)!important;cursor:pointer;" onclick="window.HLArtifactViewer.open('${esc(art.id)}')">
                      <img src="${esc(art.image)}" alt="${esc(art.name)}" width="48" height="48" style="object-fit:cover;border-radius:6px;flex-shrink:0;">
                      <div class="min-w-0">
                        <div class="small fw-semibold text-truncate">${esc(art.name)}</div>
                        <div class="small text-muted text-truncate">${esc(art.period)}</div>
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
  }

  trackEl.addEventListener('click', (e) => {
    const node = e.target.closest('[data-tl-idx]');
    if (!node) return;
    activeIndex = Number(node.dataset.tlIdx);
    renderTrack();
    renderDetail();
  });

  prevBtn.addEventListener('click', () => {
    if (!filteredEvents.length) return;
    activeIndex = (activeIndex - 1 + filteredEvents.length) % filteredEvents.length;
    renderTrack();
    renderDetail();
  });

  nextBtn.addEventListener('click', () => {
    if (!filteredEvents.length) return;
    activeIndex = (activeIndex + 1) % filteredEvents.length;
    renderTrack();
    renderDetail();
  });

  dynastyFilter.addEventListener('change', applyFilters);
  rangeFilter.addEventListener('change', applyFilters);

  // Jump to hash if provided
  const hashId = window.location.hash.replace('#', '');
  if (hashId) {
    const idx = filteredEvents.findIndex(e => e.id === hashId);
    if (idx >= 0) activeIndex = idx;
  }

  renderTrack();
  renderDetail();
});
