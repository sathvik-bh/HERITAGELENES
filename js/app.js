/**
 * HeritageLens — Homepage Interactive Logic
 * Renders featured artifacts, dynasty cards, exhibitions, live data-driven stats,
 * timeline preview, 3D hover tilt, and GSAP ScrollTrigger animations.
 */
document.addEventListener('DOMContentLoaded', () => {
  const esc = window.HLUI ? window.HLUI.escapeHtml : (s => s);
  const artifacts = window.HL_ARTIFACTS || [];
  const dynasties = window.HL_DYNASTIES || [];
  const exhibitions = window.HL_EXHIBITIONS || [];
  const timeline = window.HL_TIMELINE || [];

  // 1. Live Data-Driven Statistics (never fabricated)
  const statArtifacts = document.getElementById('statTotalArtifacts');
  const statDynasties = document.getElementById('statTotalDynasties');
  const statExhibitions = document.getElementById('statTotalExhibitions');
  const statPeriods = document.getElementById('statTotalPeriods');

  if (statArtifacts) statArtifacts.textContent = artifacts.length;
  if (statDynasties) statDynasties.textContent = dynasties.length;
  if (statExhibitions) statExhibitions.textContent = exhibitions.length;
  if (statPeriods) statPeriods.textContent = timeline.length;

  // 2. Featured Artifacts Grid
  const featuredContainer = document.getElementById('featuredArtifactsGrid');
  if (featuredContainer) {
    const featuredList = artifacts.filter(a => a.featured).slice(0, 6);
    featuredContainer.innerHTML = featuredList.map(art => {
      const saved = window.HLStorage && HLStorage.isBookmarked(art.id);
      return `
        <div class="col-md-6 col-lg-4">
          <article class="museum-card tilt-card h-100 d-flex flex-column">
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
              <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                <span class="small fw-semibold" style="color:var(--hl-gold);">${esc(art.dynasty)}</span>
                <span class="small text-muted">${esc(art.period)}</span>
              </div>
              <h3 class="h5 font-display mb-2">${esc(art.name)}</h3>
              <p class="small text-muted flex-grow-1 mb-3">${esc(art.shortDesc)}</p>
              <button type="button" class="btn-museum-outline w-100 py-2" onclick="window.HLArtifactViewer.open('${esc(art.id)}')">
                <span>Explore Artifact</span>
                <i data-lucide="arrow-up-right" style="width:16px;height:16px;"></i>
              </button>
            </div>
          </article>
        </div>
      `;
    }).join('');
  }

  // 3. Explore by Dynasty Cards (8 Dynasties)
  const dynastyContainer = document.getElementById('homeDynastiesGrid');
  if (dynastyContainer) {
    dynastyContainer.innerHTML = dynasties.map(d => `
      <div class="col-sm-6 col-lg-3">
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
    `).join('');
  }

  // 4. Featured Exhibitions (Top 3)
  const exContainer = document.getElementById('homeExhibitionsGrid');
  if (exContainer) {
    exContainer.innerHTML = exhibitions.slice(0, 3).map(ex => `
      <div class="col-lg-4">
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
    `).join('');
  }

  // 5. Historical Timeline Preview (6 milestone nodes)
  const tlPreview = document.getElementById('homeTimelinePreview');
  if (tlPreview) {
    const milestones = timeline.filter(t => ['tl-indus', 'tl-maurya', 'tl-chalukya', 'tl-hoysala', 'tl-vijayanagara', 'tl-wodeyar'].includes(t.id));
    tlPreview.innerHTML = milestones.map(item => `
      <div class="col-md-6 col-lg-4">
        <a href="timeline.html#${esc(item.id)}" class="text-decoration-none d-block h-100">
          <div class="p-4 rounded h-100" style="background:var(--bg-surface);border:1px solid var(--border-subtle);transition:border-color 0.25s;">
            <span class="museum-badge mb-2">${esc(item.period)}</span>
            <h4 class="h6 font-display mb-2">${esc(item.title)}</h4>
            <p class="small text-muted mb-0">${esc(item.summary)}</p>
          </div>
        </a>
      </div>
    `).join('');
  }

  // Bookmark clicks on Homepage
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav-id]');
    if (!btn) return;
    const id = btn.dataset.favId;
    const res = HLStorage.toggleBookmark(id);
    btn.classList.toggle('is-saved', res.saved);
    HLUI.showToast(res.saved ? 'Added artifact to My Collection' : 'Removed artifact from My Collection', 'bookmark');
  });

  document.addEventListener('hl:bookmarks-changed', () => {
    document.querySelectorAll('[data-fav-id]').forEach(btn => {
      btn.classList.toggle('is-saved', HLStorage.isBookmarked(btn.dataset.favId));
    });
  });

  // Subtle 3D Tilt Hover on Featured Cards (desktop only)
  if (window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.tilt-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // GSAP Entrance & ScrollTrigger Animations
  if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    gsap.from('.hero-stagger', {
      y: 16,
      duration: 0.55,
      stagger: 0.08,
      ease: 'power2.out',
      clearProps: 'all'
    });

    gsap.from('.hero-arch-frame', {
      scale: 0.96,
      duration: 0.65,
      delay: 0.1,
      ease: 'power2.out',
      clearProps: 'all'
    });

    document.querySelectorAll('.reveal-section').forEach(sec => {
      gsap.from(sec, {
        y: 28,
        opacity: 0,
        duration: 0.75,
        ease: 'power2.out',
        clearProps: 'all',
        scrollTrigger: {
          trigger: sec,
          start: 'top 86%',
          once: true
        }
      });
    });
  }

  if (window.lucide) window.lucide.createIcons();
});
