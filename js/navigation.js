/**
 * HeritageLens — Shared Navigation, Theme Switcher, Preloader, Toast & Footer
 */
window.HLUI = (function () {
  function getCurrentPage() {
    const raw = (window.location.pathname.split('/').pop() || 'index').toLowerCase().replace(/\.html$/, '');
    return (raw || 'index') + '.html';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('hlThemeToggle');
    if (btn) {
      const isLight = theme === 'light';
      btn.setAttribute('aria-label', isLight ? 'Switch to Obsidian Dark Mode' : 'Switch to Ivory Light Mode');
      btn.setAttribute('title', isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode');
      btn.innerHTML = isLight ? '<i data-lucide="moon" style="width:18px;height:18px;"></i>' : '<i data-lucide="sun" style="width:18px;height:18px;"></i>';
      if (window.lucide) window.lucide.createIcons();
    }
  }

  function showToast(message, icon = 'sparkles') {
    let container = document.getElementById('hlToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'hlToastContainer';
      container.className = 'hl-toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'hl-toast';
    toast.innerHTML = `
      <i data-lucide="${icon}" style="width:18px;height:18px;color:var(--hl-gold);flex-shrink:0;"></i>
      <span class="small">${escapeHtml(message)}</span>
    `;
    container.appendChild(toast);
    if (window.lucide) window.lucide.createIcons();
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3200);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderNavbar() {
    const page = getCurrentPage();
    const isActive = (href) => (page === href ? 'active' : '');
    const isExploreActive = ['gallery.html', 'timeline.html', 'dynasties.html', 'exhibitions.html', 'audio-guide.html'].includes(page);
    const isVisitActive = ['booking.html', 'my-tickets.html', 'visitor-info.html'].includes(page);
    const isInteractiveActive = ['virtual-museum.html', 'quiz.html', 'collection.html'].includes(page);
    const currentUser = window.HLAuth ? window.HLAuth.getUser() : null;
    const accountNavHtml = currentUser
      ? `
        <div class="dropdown">
          <button class="btn-icon-circle" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Account Menu (${escapeHtml(currentUser.fullName.split(' ')[0])})" title="Signed in as ${escapeHtml(currentUser.fullName)}">
            <i data-lucide="user-check" style="width:18px;height:18px;color:var(--hl-gold);"></i>
          </button>
          <ul class="dropdown-menu dropdown-menu-end hl-dropdown-menu">
            <li class="px-3 py-1 small fw-semibold">${escapeHtml(currentUser.fullName)}</li>
            <li class="px-3 pb-1 small text-muted">${escapeHtml(currentUser.email)}</li>
            <li><hr class="dropdown-divider" style="border-color:var(--border-subtle);"></li>
            <li><a class="dropdown-item" href="my-tickets.html"><i data-lucide="qr-code" style="width:15px;height:15px;"></i> My Tickets</a></li>
            <li><a class="dropdown-item" href="collection.html"><i data-lucide="bookmark" style="width:15px;height:15px;"></i> My Collection</a></li>
            <li><button type="button" class="dropdown-item text-danger" id="hlLogoutNavBtn"><i data-lucide="log-out" style="width:15px;height:15px;"></i> Sign Out</button></li>
          </ul>
        </div>
      `
      : `
        <div class="dropdown">
          <button class="btn-icon-circle" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Visitor Profile & Optional Account" title="Visitor Profile">
            <i data-lucide="user" style="width:18px;height:18px;"></i>
          </button>
          <ul class="dropdown-menu dropdown-menu-end hl-dropdown-menu">
            <li class="px-3 py-1 small text-muted">Browsing as Guest</li>
            <li><hr class="dropdown-divider" style="border-color:var(--border-subtle);"></li>
            <li><a class="dropdown-item" href="my-tickets.html"><i data-lucide="qr-code" style="width:15px;height:15px;"></i> My Tickets</a></li>
            <li><a class="dropdown-item" href="collection.html"><i data-lucide="bookmark" style="width:15px;height:15px;"></i> My Collection</a></li>
            <li><hr class="dropdown-divider" style="border-color:var(--border-subtle);"></li>
            <li><a class="dropdown-item" href="login.html"><i data-lucide="log-in" style="width:15px;height:15px;"></i> Sign In (Optional)</a></li>
            <li><a class="dropdown-item" href="register.html"><i data-lucide="user-plus" style="width:15px;height:15px;"></i> Create Account (Optional)</a></li>
          </ul>
        </div>
      `;

    const navHtml = `
      <a href="#main-content" class="skip-link">Skip to main content</a>
      <nav class="navbar navbar-expand-xl hl-navbar fixed-top" aria-label="Primary Museum Navigation">
        <div class="container">
          <a class="navbar-brand hl-brand" href="index.html">
            <img src="assets/icons/heritagelens-logo.svg" alt="HeritageLens Logo" width="38" height="38">
            <span class="hl-brand-text">
              <span class="hl-brand-title">HERITAGELENS</span>
              <span class="hl-brand-sub">Regional Museum Guide</span>
            </span>
          </a>

          <div class="d-flex align-items-center gap-2 order-xl-3">
            <button type="button" id="hlSearchTrigger" class="btn-icon-circle" title="Global Search (Ctrl+K)" aria-label="Open Global Search (Ctrl+K)">
              <i data-lucide="search" style="width:18px;height:18px;"></i>
            </button>
            <button type="button" id="hlThemeToggle" class="btn-icon-circle" title="Toggle viewing theme" aria-label="Toggle viewing theme">
              <i data-lucide="sun" style="width:18px;height:18px;"></i>
            </button>
            ${accountNavHtml}
            <a href="booking.html" class="btn-museum-gold d-none d-md-inline-flex py-2 px-3" style="font-size:0.84rem;">
              <i data-lucide="ticket" style="width:16px;height:16px;"></i>
              <span>Book Tickets</span>
            </a>
            <button class="navbar-toggler border-0 text-light p-1" type="button" data-bs-toggle="collapse" data-bs-target="#hlMainNav" aria-controls="hlMainNav" aria-expanded="false" aria-label="Toggle navigation menu" style="color:var(--text-primary)!important;">
              <i data-lucide="menu" style="width:24px;height:24px;"></i>
            </button>
          </div>

          <div class="collapse navbar-collapse order-xl-2" id="hlMainNav">
            <ul class="navbar-nav mx-auto mb-2 mb-xl-0 gap-xl-1">
              <li class="nav-item">
                <a class="nav-link hl-nav-link ${isActive('index.html')}" href="index.html">Home</a>
              </li>
              <li class="nav-item dropdown">
                <a class="nav-link hl-nav-link dropdown-toggle ${isExploreActive ? 'active' : ''}" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  Explore
                </a>
                <ul class="dropdown-menu hl-dropdown-menu">
                  <li><a class="dropdown-item ${isActive('gallery.html')}" href="gallery.html"><i data-lucide="image" style="width:15px;height:15px;"></i> Artifact Gallery</a></li>
                  <li><a class="dropdown-item ${isActive('timeline.html')}" href="timeline.html"><i data-lucide="clock" style="width:15px;height:15px;"></i> Historical Timeline</a></li>
                  <li><a class="dropdown-item ${isActive('dynasties.html')}" href="dynasties.html"><i data-lucide="crown" style="width:15px;height:15px;"></i> Dynasties</a></li>
                  <li><a class="dropdown-item ${isActive('exhibitions.html')}" href="exhibitions.html"><i data-lucide="sparkles" style="width:15px;height:15px;"></i> Exhibitions</a></li>
                  <li><a class="dropdown-item ${isActive('audio-guide.html')}" href="audio-guide.html"><i data-lucide="headphones" style="width:15px;height:15px;"></i> Audio Guide</a></li>
                </ul>
              </li>
              <li class="nav-item">
                <a class="nav-link hl-nav-link ${isActive('virtual-museum.html')}" href="virtual-museum.html">3D Virtual Museum</a>
              </li>
              <li class="nav-item dropdown">
                <a class="nav-link hl-nav-link dropdown-toggle ${isInteractiveActive ? 'active' : ''}" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  Engage
                </a>
                <ul class="dropdown-menu hl-dropdown-menu">
                  <li><a class="dropdown-item ${isActive('collection.html')}" href="collection.html"><i data-lucide="bookmark" style="width:15px;height:15px;"></i> My Collection</a></li>
                  <li><a class="dropdown-item ${isActive('quiz.html')}" href="quiz.html"><i data-lucide="trophy" style="width:15px;height:15px;"></i> Heritage Quiz</a></li>
                </ul>
              </li>
              <li class="nav-item dropdown">
                <a class="nav-link hl-nav-link dropdown-toggle ${isVisitActive ? 'active' : ''}" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  Visit
                </a>
                <ul class="dropdown-menu hl-dropdown-menu">
                  <li><a class="dropdown-item ${isActive('booking.html')}" href="booking.html"><i data-lucide="ticket" style="width:15px;height:15px;"></i> Book Tickets</a></li>
                  <li><a class="dropdown-item ${isActive('my-tickets.html')}" href="my-tickets.html"><i data-lucide="qr-code" style="width:15px;height:15px;"></i> My Tickets</a></li>
                  <li><a class="dropdown-item ${isActive('visitor-info.html')}" href="visitor-info.html"><i data-lucide="info" style="width:15px;height:15px;"></i> Visitor Information</a></li>
                </ul>
              </li>
              <li class="nav-item">
                <a class="nav-link hl-nav-link ${isActive('about.html')}" href="about.html">About</a>
              </li>
            </ul>
            <div class="d-md-none mt-2 pb-2 d-grid gap-2">
              <a href="booking.html" class="btn-museum-gold w-100">
                <i data-lucide="ticket" style="width:16px;height:16px;"></i> Book Museum Tickets
              </a>
            </div>
          </div>
        </div>
      </nav>
    `;

    const headerMount = document.getElementById('hl-header-mount');
    if (headerMount) {
      headerMount.innerHTML = navHtml;
    } else {
      document.body.insertAdjacentHTML('afterbegin', navHtml);
    }

    const navbarEl = document.querySelector('.hl-navbar');
    window.addEventListener('scroll', () => {
      if (!navbarEl) return;
      navbarEl.classList.toggle('is-scrolled', window.scrollY > 24);
    }, { passive: true });

    const themeToggle = document.getElementById('hlThemeToggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const next = HLStorage.getTheme() === 'light' ? 'dark' : 'light';
        HLStorage.setTheme(next);
        applyTheme(next);
        showToast(`Switched to ${next === 'light' ? 'Warm Ivory Light' : 'Obsidian Dark'} Mode`, next === 'light' ? 'sun' : 'moon');
      });
    }

    const searchTrigger = document.getElementById('hlSearchTrigger');
    if (searchTrigger) {
      searchTrigger.addEventListener('click', () => {
        if (window.HLSearch) window.HLSearch.open();
      });
    }

    const logoutBtn = document.getElementById('hlLogoutNavBtn');
    if (logoutBtn && window.HLAuth) {
      logoutBtn.addEventListener('click', async () => {
        await window.HLAuth.logout();
        showToast('Signed out — continuing as Guest', 'log-out');
        setTimeout(() => window.location.reload(), 300);
      });
    }
  }

  function renderFooter() {
    const footerHtml = `
      <footer class="hl-footer no-print">
        <div class="container">
          <div class="row g-4">
            <div class="col-lg-4">
              <div class="d-flex align-items-center gap-2 mb-3">
                <img src="assets/icons/heritagelens-logo.svg" alt="HeritageLens Emblem" width="36" height="36">
                <div>
                  <div class="font-display fw-bold text-white" style="letter-spacing:0.08em;">HERITAGELENS</div>
                  <div class="small" style="color:#C9A227;">Discover the Past. Experience the Heritage.</div>
                </div>
              </div>
              <p class="small mb-3" style="color:#D8C3A5;">
                A university web application case study transforming regional museum exploration across Karnataka and Indian cultural heritage into an accessible digital experience.
              </p>
              <p class="small mb-0" style="color:#A99F8D;">
                <strong>Prototype Notice:</strong> All ticket bookings, seat capacities, schedules, and QR passes operate locally in your browser via LocalStorage for demonstration only.
              </p>
            </div>
            <div class="col-6 col-lg-2">
              <h5>Explore</h5>
              <ul class="list-unstyled d-grid gap-2 mb-0">
                <li><a href="gallery.html">Artifact Gallery</a></li>
                <li><a href="virtual-museum.html">3D Virtual Museum</a></li>
                <li><a href="timeline.html">Historical Timeline</a></li>
                <li><a href="dynasties.html">Dynasties</a></li>
                <li><a href="exhibitions.html">Exhibitions</a></li>
              </ul>
            </div>
            <div class="col-6 col-lg-3">
              <h5>Visitor Services</h5>
              <ul class="list-unstyled d-grid gap-2 mb-0">
                <li><a href="audio-guide.html">Interactive Audio Guide</a></li>
                <li><a href="booking.html">Book Timed Entry</a></li>
                <li><a href="my-tickets.html">My Digital Tickets</a></li>
                <li><a href="collection.html">My Collection</a></li>
                <li><a href="quiz.html">Heritage Quiz</a></li>
              </ul>
            </div>
            <div class="col-lg-3">
              <h5>Visitor Information</h5>
              <ul class="list-unstyled small d-grid gap-2 mb-3" style="color:#D8C3A5;">
                <li><strong style="color:#F5F0E6;">Hours (Demo):</strong> Tue–Sun, 9:00 AM – 5:00 PM</li>
                <li><strong style="color:#F5F0E6;">Closed:</strong> Mondays</li>
                <li><strong style="color:#F5F0E6;">Demo Contact:</strong> guide@heritagelens.example</li>
                <li><a href="visitor-info.html">Guidelines, Accessibility & FAQs</a></li>
                <li><a href="about.html">About & Data Reset</a></li>
                <li><a href="login.html">Visitor Account (Optional)</a></li>
              </ul>
            </div>
          </div>
          <div class="hl-footer-bottom d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
            <div>&copy; 2026 HeritageLens Case Study &bull; Crafted by <strong>Sathvik B H</strong></div>
            <div class="d-flex gap-3">
              <button type="button" class="btn btn-sm btn-outline-light py-1 px-2" style="font-size:0.78rem;" onclick="if(window.HLSearch) window.HLSearch.open();">Search (Ctrl+K)</button>
              <a href="visitor-info.html#accessibility">Accessibility</a>
              <a href="about.html">Credits & Sources</a>
            </div>
          </div>
        </div>
      </footer>
    `;
    const footerMount = document.getElementById('hl-footer-mount');
    if (footerMount) {
      footerMount.innerHTML = footerHtml;
    } else {
      document.body.insertAdjacentHTML('beforeend', footerHtml);
    }
  }

  function hidePreloader() {
    const loader = document.getElementById('hlPreloader');
    if (loader) {
      setTimeout(() => loader.classList.add('is-hidden'), 180);
    }
  }

  function handleImageFallbacks() {
    document.addEventListener('error', (e) => {
      const target = e.target;
      if (target && target.tagName === 'IMG' && !target.dataset.fallbackApplied) {
        target.dataset.fallbackApplied = 'true';
        const alt = target.alt || 'Heritage Artifact';
        const wrap = target.parentElement;
        if (wrap) {
          target.style.display = 'none';
          const box = document.createElement('div');
          box.className = 'img-fallback-box';
          box.innerHTML = `<i data-lucide="landmark" style="width:32px;height:32px;margin-bottom:8px;"></i><span class="small fw-medium">${escapeHtml(alt)}</span>`;
          wrap.appendChild(box);
          if (window.lucide) window.lucide.createIcons();
        }
      }
    }, true);
  }

  function initCommon() {
    const savedTheme = window.HLStorage ? HLStorage.getTheme() : 'dark';
    applyTheme(savedTheme);
    renderNavbar();
    renderFooter();
    applyTheme(savedTheme);
    handleImageFallbacks();
    if (window.lucide) window.lucide.createIcons();
    if (window.HLSearch) window.HLSearch.init();
    hidePreloader();
  }

  return {
    initCommon,
    applyTheme,
    showToast,
    escapeHtml
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  window.HLUI.initCommon();
});
