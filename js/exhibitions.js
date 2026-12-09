/**
 * HeritageLens — Exhibitions Catalog Controller
 */
document.addEventListener('DOMContentLoaded', () => {
  const esc = window.HLUI.escapeHtml;
  const exhibitions = window.HL_EXHIBITIONS || [];
  const artifacts = window.HL_ARTIFACTS || [];

  const carouselInner = document.getElementById('exCarouselInner');
  const carouselIndicators = document.getElementById('exCarouselIndicators');
  const gridEl = document.getElementById('exhibitionsGrid');

  if (carouselInner && carouselIndicators) {
    const slides = exhibitions.slice(0, 4);
    carouselIndicators.innerHTML = slides.map((_, i) => `
      <button type="button" data-bs-target="#exhibitionsCarousel" data-bs-slide-to="${i}" class="${i === 0 ? 'active' : ''}" aria-label="Slide ${i + 1}"></button>
    `).join('');

    carouselInner.innerHTML = slides.map((ex, i) => `
      <div class="carousel-item ${i === 0 ? 'active' : ''}">
        <div class="position-relative" style="height:420px;background:#0B0B0F;">
          <img src="${esc(ex.banner)}" class="d-block w-100 h-100" alt="${esc(ex.title)}" style="object-fit:cover;opacity:0.48;">
          <div class="position-absolute inset-0 d-flex align-items-end p-4 p-lg-5" style="top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg, transparent 20%, rgba(11,11,15,0.94) 95%);">
            <div style="max-width:680px;">
              <span class="museum-badge mb-2">${esc(ex.dates)}</span>
              <h2 class="font-display text-white mb-2">${esc(ex.title)}</h2>
              <p class="small mb-3" style="color:#D8C3A5;">${esc(ex.description)}</p>
              <div class="d-flex flex-wrap gap-2">
                <a href="#${esc(ex.id)}" class="btn-museum-gold py-2 px-3">Explore Exhibition</a>
                <a href="virtual-museum.html?room=${encodeURIComponent(ex.virtualRoomId)}" class="btn-museum-outline py-2 px-3" style="color:#F5F0E6;">Enter Virtual Hall</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  if (gridEl) {
    gridEl.innerHTML = exhibitions.map(ex => {
      const exArtifacts = (ex.artifactIds || []).map(id => artifacts.find(a => a.id === id)).filter(Boolean);
      return `
        <div class="col-12" id="${esc(ex.id)}">
          <article class="museum-card p-4">
            <div class="row g-4 align-items-center">
              <div class="col-lg-4">
                <div class="museum-card-img-wrap rounded">
                  <img src="${esc(ex.banner)}" alt="${esc(ex.title)}" loading="lazy">
                </div>
              </div>
              <div class="col-lg-8">
                <div class="d-flex flex-wrap gap-2 align-items-center mb-2">
                  <span class="museum-badge">${esc(ex.hall)}</span>
                  <span class="museum-badge museum-badge-bronze">${esc(ex.duration)}</span>
                  <span class="small text-muted">${esc(ex.dates)}</span>
                </div>
                <h3 class="h4 font-display mb-1">${esc(ex.title)}</h3>
                <div class="small fw-semibold mb-2" style="color:var(--hl-gold);">${esc(ex.theme)}</div>
                <p class="small mb-3">${esc(ex.description)}</p>

                <div class="mb-3">
                  <div class="small fw-bold text-uppercase mb-2" style="color:var(--hl-gold);">Featured Exhibits (${exArtifacts.length})</div>
                  <div class="d-flex flex-wrap gap-2">
                    ${exArtifacts.map(art => `
                      <button type="button" class="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-2" style="border-color:var(--border-subtle);color:var(--text-primary);" onclick="window.HLArtifactViewer.open('${esc(art.id)}')">
                        <img src="${esc(art.image)}" alt="" width="24" height="24" style="object-fit:cover;border-radius:4px;">
                        <span>${esc(art.name)}</span>
                      </button>
                    `).join('')}
                  </div>
                </div>

                <div class="d-flex flex-wrap gap-2 pt-2">
                  <a href="virtual-museum.html?room=${encodeURIComponent(ex.virtualRoomId)}" class="btn-museum-gold py-2 px-3">
                    <i data-lucide="box" style="width:16px;height:16px;"></i> Enter Virtual Hall
                  </a>
                  <a href="booking.html" class="btn-museum-outline py-2 px-3">
                    <i data-lucide="ticket" style="width:16px;height:16px;"></i> Book Demo Visit
                  </a>
                </div>
              </div>
            </div>
          </article>
        </div>
      `;
    }).join('');
  }

  if (window.lucide) window.lucide.createIcons();
});
