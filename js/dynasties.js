/**
 * HeritageLens — Dynasty Exploration Controller
 */
document.addEventListener('DOMContentLoaded', () => {
  const esc = window.HLUI.escapeHtml;
  const dynasties = window.HL_DYNASTIES || [];
  const artifacts = window.HL_ARTIFACTS || [];
  const timeline = window.HL_TIMELINE || [];

  const navEl = document.getElementById('dynastyTabs');
  const detailEl = document.getElementById('dynastyDetailMount');

  let activeId = window.location.hash.replace('#', '');
  if (!dynasties.some(d => d.id === activeId)) {
    activeId = dynasties[0] ? dynasties[0].id : '';
  }

  function renderNav() {
    navEl.innerHTML = dynasties.map(d => `
      <button type="button" class="btn ${d.id === activeId ? 'btn-museum-gold' : 'btn-museum-outline'} py-2 px-3" data-dyn-id="${esc(d.id)}">
        <span>${esc(d.name)}</span>
      </button>
    `).join('');
  }

  function renderDetail() {
    const dyn = dynasties.find(d => d.id === activeId);
    if (!dyn) return;

    const dynArtifacts = artifacts.filter(a => a.dynastyId === dyn.id);
    const dynTimeline = timeline.filter(t => t.dynastyId === dyn.id);

    detailEl.innerHTML = `
      <article id="${esc(dyn.id)}" class="p-4 p-lg-5 rounded" style="background:var(--bg-surface);border:1px solid var(--border-strong);box-shadow:var(--shadow-md);">
        <div class="row g-4 align-items-start">
          <div class="col-lg-5">
            <div class="rounded overflow-hidden border mb-3" style="border-color:var(--border-subtle)!important;">
              <img src="${esc(dyn.image)}" alt="${esc(dyn.name)}" style="width:100%;height:320px;object-fit:cover;">
            </div>
            <div class="p-3 rounded mb-3" style="background:var(--bg-secondary);border:1px solid var(--border-subtle);">
              <div class="small text-uppercase fw-bold mb-2" style="color:var(--hl-gold);">Notable Rulers</div>
              <div class="d-flex flex-wrap gap-2">
                ${dyn.rulers.map(r => `<span class="museum-badge">${esc(r)}</span>`).join('')}
              </div>
            </div>
            <div class="p-3 rounded" style="background:var(--bg-secondary);border:1px solid var(--border-subtle);">
              <div class="small text-uppercase fw-bold mb-2" style="color:var(--hl-gold);">Significant Monuments</div>
              <ul class="small ps-3 mb-0">
                ${dyn.monuments.map(m => `<li class="mb-1">${esc(m)}</li>`).join('')}
              </ul>
            </div>
          </div>

          <div class="col-lg-7">
            <span class="museum-badge mb-2">${esc(dyn.period)}</span>
            <h2 class="display-6 font-display mb-2">${esc(dyn.name)}</h2>
            <p class="small text-muted mb-3"><i data-lucide="map-pin" style="width:14px;height:14px;color:var(--hl-gold);"></i> ${esc(dyn.region)}</p>
            <p class="font-serif-narrative mb-4">${esc(dyn.overview)}</p>

            <div class="row g-3 mb-4">
              <div class="col-md-6">
                <div class="p-3 rounded h-100" style="background:var(--bg-secondary);border:1px solid var(--border-sandstone);">
                  <h6 class="text-uppercase small fw-bold" style="color:var(--hl-gold);">Cultural Achievements</h6>
                  <ul class="small ps-3 mb-0">
                    ${dyn.achievements.map(a => `<li class="mb-1">${esc(a)}</li>`).join('')}
                  </ul>
                </div>
              </div>
              <div class="col-md-6">
                <div class="p-3 rounded h-100" style="background:var(--bg-secondary);border:1px solid var(--border-sandstone);">
                  <h6 class="text-uppercase small fw-bold" style="color:var(--hl-gold);">Architecture &amp; Artistic Style</h6>
                  <p class="small mb-2"><strong>Architecture:</strong> ${esc(dyn.architecture)}</p>
                  <p class="small mb-0"><strong>Style:</strong> ${esc(dyn.artisticStyle)}</p>
                </div>
              </div>
            </div>

            ${dynTimeline.length ? `
              <div class="mb-4">
                <h6 class="text-uppercase small fw-bold mb-2" style="color:var(--hl-gold);">Timeline Milestones</h6>
                <div class="d-grid gap-2">
                  ${dynTimeline.map(t => `
                    <a href="timeline.html#${esc(t.id)}" class="p-2 px-3 rounded d-flex justify-content-between align-items-center text-decoration-none" style="background:var(--bg-secondary);border:1px solid var(--border-subtle);color:var(--text-primary);">
                      <span class="small"><strong>${esc(t.period)}</strong> &mdash; ${esc(t.title)}</span>
                      <span class="small" style="color:var(--hl-gold);">Timeline &rarr;</span>
                    </a>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <div class="mb-4">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="text-uppercase small fw-bold mb-0" style="color:var(--hl-gold);">Associated Artifacts (${dynArtifacts.length})</h6>
                <a href="gallery.html?dynasty=${encodeURIComponent(dyn.name)}" class="small">Filter in Gallery &rarr;</a>
              </div>
              <div class="row g-2">
                ${dynArtifacts.map(art => `
                  <div class="col-sm-6">
                    <div class="p-2 rounded d-flex align-items-center gap-2 border" style="background:var(--bg-secondary);border-color:var(--border-subtle)!important;cursor:pointer;" onclick="window.HLArtifactViewer.open('${esc(art.id)}')">
                      <img src="${esc(art.image)}" alt="${esc(art.name)}" width="52" height="52" style="object-fit:cover;border-radius:6px;flex-shrink:0;">
                      <div class="min-w-0">
                        <div class="small fw-semibold text-truncate">${esc(art.name)}</div>
                        <div class="small text-muted text-truncate">${esc(art.period)}</div>
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <div>
              <h6 class="text-uppercase small fw-bold mb-1" style="color:var(--hl-gold);">Information Sources</h6>
              <ul class="small text-muted ps-3 mb-0">
                ${dyn.sources.map(s => `<li>${esc(s)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      </article>
    `;
    if (window.lucide) window.lucide.createIcons();
  }

  navEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dyn-id]');
    if (!btn) return;
    activeId = btn.dataset.dynId;
    history.replaceState(null, '', `#${activeId}`);
    renderNav();
    renderDetail();
  });

  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace('#', '');
    if (dynasties.some(d => d.id === h)) {
      activeId = h;
      renderNav();
      renderDetail();
    }
  });

  renderNav();
  renderDetail();
});
