/**
 * HeritageLens 2.0 — Cinematic Homepage Stages
 */
window.HLHomeStages = (function () {
  const cleanups = [];

  function initPreloader() {
    const loader = document.getElementById('stPreloader');
    const fill = document.getElementById('stPreloaderFill');
    if (!loader) return () => {};

    let progress = 0.25;
    let dismissed = false;
    const setProg = (p) => {
      progress = Math.max(progress, Math.min(1, p));
      if (fill) fill.style.transform = `scaleX(${progress})`;
      if (progress >= 1 && !dismissed) dismiss();
    };

    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      if (fill) fill.style.transform = 'scaleX(1)';
      try { sessionStorage.setItem('hl_preloader_seen', '1'); } catch {}
      loader.classList.add('is-done');
      loader.setAttribute('aria-hidden', 'true');
    };

    // Fast-lift within the same browsing session while still awaiting core hero layer decode
    const seen = (() => {
      try { return sessionStorage.getItem('hl_preloader_seen') === '1'; } catch { return false; }
    })();

    const heroImgs = [
      document.querySelector('#stHeroStage [data-layer="sky"] img'),
      document.querySelector('#stHeroStage [data-layer="monument"] img'),
      document.querySelector('#stHeroStage [data-layer="arch"] img')
    ].filter(Boolean);

    if (!heroImgs.length) {
      setProg(1);
    } else {
      let doneCount = 0;
      const onDone = () => {
        doneCount++;
        setProg(0.25 + (doneCount / heroImgs.length) * 0.75);
      };
      const waitImg = (img) => {
        const fin = () => {
          if (typeof img.decode === 'function') img.decode().catch(() => {}).finally(onDone);
          else onDone();
        };
        if (img.complete) fin();
        else {
          img.addEventListener('load', fin, { once: true });
          img.addEventListener('error', onDone, { once: true });
        }
      };
      heroImgs.forEach(waitImg);
      if (seen) window.setTimeout(dismiss, 80);
    }

    const failsafe = window.setTimeout(dismiss, 950);
    cleanups.push(() => window.clearTimeout(failsafe));
    return setProg;
  }

  /* ---------------- Act I: 6-Layer Heritage Parallax + Dust Canvas (SELENE) ---------------- */
  function initHeroStage() {
    const stage = document.getElementById('stHeroStage');
    if (!stage) return;

    const { clamp, easeOutCubic, lerp, range, pinProgress } = window.HLScrollMath;
    const { onFrame, isReducedMotion } = window.HLScrollEngine;

    const layers = Object.fromEntries(
      Array.from(stage.querySelectorAll('[data-layer]')).map((el) => [el.dataset.layer, el])
    );
    const titleEl = stage.querySelector('.st-hero-title');
    const copyEl = stage.querySelector('.st-hero-copy');
    const hudEl = stage.querySelector('.st-hud');
    const eraEl = document.getElementById('stHudEra');
    const elevEl = document.getElementById('stHudElev');
    const dustCanvas = document.getElementById('stDustCanvas');

    const setLayer = (name, yVh, scale = 1, opacity = 1) => {
      const el = layers[name];
      if (!el) return;
      el.style.transform = `translate3d(0, ${yVh.toFixed(3)}vh, 0) scale(${scale.toFixed(4)})`;
      el.style.opacity = String(opacity);
    };

    // Procedural golden dust motes
    let ctx = null;
    const motes = [];
    if (dustCanvas) {
      ctx = dustCanvas.getContext('2d');
      let seed = 17;
      const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 120; i++) {
        motes.push({
          x: rand(),
          y: rand(),
          r: 0.5 + rand() * 1.6,
          s: 0.25 + rand() * 0.85,
          a: 0.16 + rand() * 0.45
        });
      }
      const syncSize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        dustCanvas.width = Math.round((dustCanvas.clientWidth || 1) * dpr);
        dustCanvas.height = Math.round((dustCanvas.clientHeight || 1) * dpr);
      };
      syncSize();
      const ro = new ResizeObserver(syncSize);
      ro.observe(dustCanvas);
      cleanups.push(() => ro.disconnect());
    }

    let lastP = -1;
    let lastTime = 0;

    const applyAt = (p, time, dt) => {
      // Ambient golden dust motes settle gently on screen while stage is visible
      if (ctx && dustCanvas) {
        const dustVis = 1 - range(p, 0.55, 0.92);
        if (dustVis > 0.01) {
          const w = dustCanvas.clientWidth;
          const h = dustCanvas.clientHeight;
          const dpr = dustCanvas.width / Math.max(1, w);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);
          ctx.fillStyle = '#E2C04D';
          const reduced = isReducedMotion();
          for (const m of motes) {
            if (!reduced) {
              m.x += 0.004 * m.s * dt;
              m.y -= 0.005 * m.s * dt;
              if (m.x > 1) m.x -= 1;
              if (m.y < 0) m.y += 1;
            }
            ctx.globalAlpha = m.a * dustVis;
            ctx.beginPath();
            ctx.arc(m.x * w, (m.y - p * 0.35) * h, m.r * (1 + p * 1.4), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }

      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const push = easeOutCubic(range(p, 0, 0.78));
      const exit = range(p, 0.72, 1);

      // Far -> Near parallax layers stay alive cleanly until apron sweep
      setLayer('sky', lerp(0, -4, p), lerp(1.06, 1.0, push), 1);
      setLayer('horizon', lerp(0, -6, p), lerp(1.03, 1.14, push), 1);
      setLayer('monument', lerp(0, -4, p), lerp(1.0, 1.18, push), 1);
      setLayer('sunbeam', lerp(-2, 4, p), lerp(1.0, 1.18, push), lerp(0.55, 0.92, push) * (1 - exit * 0.6));

      // Carved Makara-Torana gateway opens outward around the viewer
      const archScale = lerp(1.04, 1.58, easeOutCubic(range(p, 0, 0.78)));
      const archAlpha = 1 - range(p, 0.56, 0.92);
      setLayer('arch', -exit * 28, archScale, archAlpha);

      // Nearest carved balustrade & apron hold the frame and transition smoothly into Act II
      const groundY = lerp(16, 0, easeOutCubic(range(p, 0.08, 0.52))) - exit * 16;
      setLayer('ground', groundY, 1.02, clamp(0.75 + p * 0.5) * (1 - exit * 0.55));

      // Sandwiched hero copy drifts up gently and fades as monument opens
      if (copyEl) {
        const copyOut = 1 - range(p, 0.52, 0.84);
        copyEl.style.opacity = String(copyOut);
        copyEl.style.transform = `translate3d(0, ${(-p * 9).toFixed(2)}vh, 0)`;
      }
      if (titleEl) {
        const t = easeOutCubic(range(p, 0, 0.32));
        titleEl.style.letterSpacing = `${lerp(-0.02, 0.015, t).toFixed(4)}em`;
      }

      // Live telemetry HUD
      if (hudEl) {
        hudEl.style.opacity = String(1 - range(p, 0.66, 0.88));
      }
      if (eraEl) {
        const yr = Math.round(lerp(-3300, 2026, p));
        eraEl.textContent = yr < 0 ? `${Math.abs(yr)} BCE` : `${yr} CE`;
      }
      if (elevEl) {
        elevEl.textContent = `${(lerp(4.2, 18.6, push)).toFixed(1)}°`;
      }
    };

    // Initial paint at p=0
    applyAt(0, 0, 1 / 60);

    const off = onFrame((time) => {
      const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 1 / 60;
      lastTime = time;
      const { p, rect, vh } = pinProgress(stage);
      if (rect.bottom < 0 || rect.top > vh) return;
      applyAt(p, time, dt);
    });
    cleanups.push(off);
  }

  /* ---------------- Act III: Sideways Featured Artifact Reel (SELENE MissionLog) ---------------- */
  function initArtifactReel() {
    const stage = document.getElementById('stReelStage');
    const track = document.getElementById('stReelTrack');
    const bar = document.getElementById('stReelBar');
    const nowEl = document.getElementById('stReelNow');
    const totalEl = document.getElementById('stReelTotal');
    if (!stage || !track) return;

    const esc = window.HLUI ? window.HLUI.escapeHtml : (s) => s;
    const artifacts = (window.HL_ARTIFACTS || []).filter((a) => a.featured).slice(0, 6);
    const reelImages = {
      'art-01': 'assets/reel/art-01.webp',
      'art-02': 'assets/reel/art-02.webp',
      'art-07': 'assets/reel/art-07.webp',
      'art-08': 'assets/reel/art-08.webp',
      'art-10': 'assets/reel/art-10.webp',
      'art-12': 'assets/reel/art-12.webp'
    };

    if (totalEl) totalEl.textContent = String(artifacts.length).padStart(2, '0');

    track.innerHTML = artifacts
      .map((art, i) => {
        const saved = window.HLStorage && window.HLStorage.isBookmarked(art.id);
        const src = reelImages[art.id] || art.image;
        return `
          <li class="st-reel__card">
            <article class="st-reel__article">
              <div class="st-reel__frame">
                <img src="${esc(src)}" alt="${esc(art.name)}" width="840" height="1120" loading="lazy" decoding="async">
                <button type="button" class="btn-fav position-absolute top-0 end-0 m-3 ${saved ? 'is-saved' : ''}" data-fav-id="${esc(art.id)}" aria-label="Bookmark ${esc(art.name)}" title="Save to My Collection">
                  <i data-lucide="bookmark" style="width:16px;height:16px;"></i>
                </button>
                <span class="museum-badge position-absolute bottom-0 start-0 m-3" style="background:rgba(11,11,15,0.84);backdrop-filter:blur(6px);">
                  0${i + 1} &bull; ${esc(art.exhibitType)}
                </span>
              </div>
              <div class="st-reel__body">
                <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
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
          </li>
        `;
      })
      .join('');

    if (window.lucide) window.lucide.createIcons();

    const cards = Array.from(track.querySelectorAll('.st-reel__card'));
    const imgs = cards.map((c) => c.querySelector('img'));
    const { clamp, range } = window.HLScrollMath;
    const { drive, isReducedMotion } = window.HLScrollEngine;

    const FOCUS = 0.64;
    const viewport = track.parentElement;
    const off = drive(stage, (p) => {
      const vw = window.innerWidth || 1280;
      const boxW = viewport ? viewport.clientWidth : vw;
      const k = range(p, 0.04, 0.96);
      const travel = Math.max(0, track.scrollWidth - boxW + 24);
      track.style.transform = `translate3d(${(-k * travel).toFixed(1)}px, 0, 0)`;

      let nearest = 0;
      let best = Infinity;
      const rects = cards.map((c) => c.getBoundingClientRect());
      const reduced = isReducedMotion();

      rects.forEach((r, i) => {
        const offFrac = (r.left + r.width / 2 - vw * FOCUS) / vw;
        const a = clamp(Math.abs(offFrac) * 1.5);
        cards[i].style.opacity = reduced ? '1' : String((1 - a * 0.45).toFixed(3));
        cards[i].style.transform = reduced ? 'none' : `scale(${(1 - a * 0.06).toFixed(4)})`;
        if (imgs[i]) {
          imgs[i].style.transform = reduced
            ? 'none'
            : `translate3d(${(offFrac * -48).toFixed(1)}px, 0, 0) scale(1.14)`;
        }
        if (Math.abs(offFrac) < best) {
          best = Math.abs(offFrac);
          nearest = i;
        }
      });

      if (bar) bar.style.transform = `scaleX(${k.toFixed(4)})`;
      if (nowEl) nowEl.textContent = String(nearest + 1).padStart(2, '0');
    });
    cleanups.push(off);
  }

  /* ---------------- Act IV: Scroll-Drawn Historical Chronicle (SELENE Trajectory) ---------------- */
  function initChronicleRoute() {
    const stage = document.getElementById('stRouteStage');
    if (!stage) return;

    const timeline = window.HL_TIMELINE || [];
    const milestones = timeline.filter((t) =>
      ['tl-indus', 'tl-maurya', 'tl-chalukya', 'tl-hoysala', 'tl-vijayanagara', 'tl-wodeyar'].includes(t.id)
    );
    if (!milestones.length) return;

    const legs = Array.from(stage.querySelectorAll('.st-route-leg'));
    const rider = document.getElementById('stRouteRider');
    const yearEl = document.getElementById('stRouteYear');
    const eraTagEl = document.getElementById('stRouteEraTag');
    const titleEl = document.getElementById('stRouteTitle');
    const bodyEl = document.getElementById('stRouteBody');
    const linkEl = document.getElementById('stRouteLink');
    const barsWrap = document.getElementById('stRouteBars');

    if (barsWrap) {
      barsWrap.innerHTML = milestones.map((_, i) => `<span class="${i === 0 ? 'is-on' : ''}"></span>`).join('');
    }
    const barSpans = barsWrap ? Array.from(barsWrap.querySelectorAll('span')) : [];

    const { clamp, easeOutCubic, lerp, range } = window.HLScrollMath;
    const { drive } = window.HLScrollEngine;
    const WINDOW = [0.06, 0.92];
    let current = -1;

    const updateStep = (idx) => {
      if (idx === current) return;
      current = idx;
      const m = milestones[idx];
      if (!m) return;
      if (eraTagEl) eraTagEl.textContent = `${m.period} · Era ${idx + 1}/${milestones.length}`;
      if (titleEl) titleEl.textContent = m.title;
      if (bodyEl) bodyEl.textContent = m.summary;
      if (linkEl) linkEl.href = `timeline.html#${m.id}`;
      barSpans.forEach((sp, i) => sp.classList.toggle('is-on', i <= idx));
    };

    updateStep(0);

    const off = drive(stage, (p) => {
      const u = range(p, WINDOW[0], WINDOW[1]) * legs.length;
      const active = clamp(Math.floor(u), 0, legs.length - 1);

      legs.forEach((path, i) => {
        const k = easeOutCubic(clamp(u - i));
        path.style.strokeDashoffset = String(1 - k);
        if (i === active && rider) {
          const totalLen = path.getTotalLength();
          const pt = path.getPointAtLength(totalLen * k);
          rider.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
        }
      });

      if (yearEl) {
        const yr = Math.round(lerp(-3300, 1947, range(p, WINDOW[0], WINDOW[1])));
        yearEl.textContent = yr < 0 ? `${Math.abs(yr)} BCE` : `${yr} CE`;
      }

      updateStep(Math.min(milestones.length - 1, active));
    });
    cleanups.push(off);
  }

  /* ---------------- Act V: Monument Frame-Scrubbing Showcase (NAIADE Pattern) ---------------- */
  function initMonumentFilm() {
    const stage = document.getElementById('stFilmStage');
    const canvas = document.getElementById('stFilmCanvas');
    if (!stage || !canvas || !window.HLScrollFilm) return;

    const { clamp, easeOutCubic, range } = window.HLScrollMath;
    const { drive } = window.HLScrollEngine;
    const { createRemap, loadFrames, nearest, drawCover, focalAt, sizeCanvas } = window.HLScrollFilm;

    const COUNT = 120;
    const FPS = 24;
    const DURATION = (COUNT - 1) / FPS;

    const BEATS = [
      [0.00, 0.0],
      [0.08, 0.0],          // Hold at courtyard gateway while intro fades
      [0.24, 1.55],         // Push through gateway to Vittala Stone Chariot
      [0.42, 1.55],         // Hold — Monument Card 01 (Stone Chariot)
      [0.56, 3.35],         // Pan across courtyard to Dravidian Mandapa & Gopuram
      [0.74, 3.35],         // Hold — Monument Card 02 (Vijayanagara Gopuram)
      [0.86, DURATION],     // Pull back to panoramic sanctuary
      [0.96, 0.0],          // Fast rewind back to wide gateway frame
      [1.00, 0.0]
    ];

    const CARDS = [
      { inA: 0.25, inB: 0.30, outA: 0.38, outB: 0.43, side: 'right' },
      { inA: 0.57, inB: 0.62, outA: 0.70, outB: 0.75, side: 'left' }
    ];

    const FOCAL = [
      [0.00, 0.50, 0.50],
      [1.55, 0.42, 0.54],
      [3.35, 0.64, 0.48],
      [DURATION, 0.50, 0.50]
    ];

    const remap = createRemap(BEATS);
    const ctx = canvas.getContext('2d', { alpha: false });
    const frames = new Array(COUNT);
    const set = window.innerWidth < 768 ? 'm' : 'd';

    const cardEls = [
      document.getElementById('stFilmCard0'),
      document.getElementById('stFilmCard1')
    ];
    const introEl = document.getElementById('stFilmIntro');
    const outroEl = document.getElementById('stFilmOutro');
    const railEl = document.getElementById('stChapterRail');

    let cw = 1, ch = 1, dpr = 1;
    let lastFrame = 0;
    const syncSize = () => {
      const sz = sizeCanvas(canvas);
      cw = sz.w;
      ch = sz.h;
      dpr = sz.dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingQuality = 'high';
      paint(lastFrame, 0, 0, -1, 0);
    };

    const cardAmount = (u, w) => {
      if (u <= w.inA || u >= w.outB) return 0;
      if (u < w.inB) return easeOutCubic(range(u, w.inA, w.inB));
      if (u <= w.outA) return 1;
      const t = range(u, w.outA, w.outB);
      return 1 - t * t * t;
    };

    const styleCard = (el, e, side, isMobile) => {
      if (!el) return;
      const off = (1 - e) * 100;
      el.style.transform = isMobile
        ? `translate3d(0, ${off}%, 0)`
        : `translate3d(${side === 'left' ? -off : off}%, 0, 0)`;
      el.style.visibility = e < 0.004 ? 'hidden' : 'visible';
      el.style.pointerEvents = e > 0.6 ? 'auto' : 'none';
      el.querySelectorAll('.st-film-card__k').forEach((n, i) => {
        const t = clamp((e - 0.28 - i * 0.07) / 0.48);
        n.style.opacity = String(t);
        n.style.transform = `translate3d(0, ${((1 - t) * 18).toFixed(1)}px, 0)`;
      });
    };

    const paint = (frameIdx, sec, activeIdx, activeE, outroK) => {
      const img = nearest(frames, frameIdx);
      if (!img) return;

      const isMobile = window.innerWidth < 768;
      let rx = 0, ry = 0, rw = cw, rh = ch;
      if (activeIdx >= 0 && cardEls[activeIdx]) {
        const card = cardEls[activeIdx];
        if (isMobile) {
          rh = ch - (card.offsetHeight || ch * 0.55) * activeE;
        } else {
          const cardW = (card.offsetWidth || cw * 0.38) * activeE;
          rw = cw - cardW;
          if (CARDS[activeIdx].side === 'left') rx = cardW;
        }
      }

      const [fx, fy] = focalAt(FOCAL, sec);
      const zoom = 1 + 0.05 * Math.max(0, activeE);
      ctx.fillStyle = '#0B0B0F';
      ctx.fillRect(0, 0, cw, ch);
      drawCover(ctx, img, rx, ry, rw, rh, fx, fy, zoom);

      if (outroK > 0) {
        ctx.fillStyle = `rgba(11, 11, 15, ${(outroK * 0.56).toFixed(3)})`;
        ctx.fillRect(0, 0, cw, ch);
      }
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);
    cleanups.push(() => ro.disconnect());

    const priority = [0, 38, 82, 119];
    const cancelLoad = loadFrames({
      basePath: 'assets/film',
      set,
      count: COUNT,
      priority,
      prefix: 'f',
      ext: 'webp',
      onFrame: (i, img) => {
        frames[i] = img;
        if (i === lastFrame || i === 0) {
          paint(lastFrame, 0, -1, 0, 0);
        }
      }
    });
    cleanups.push(cancelLoad);

    const off = drive(stage, (u) => {
      const isMobile = window.innerWidth < 768;
      const sec = remap(u);
      lastFrame = clamp(Math.round(sec * FPS), 0, COUNT - 1);

      let activeIdx = -1;
      let activeE = 0;
      CARDS.forEach((w, i) => {
        const e = cardAmount(u, w);
        styleCard(cardEls[i], e, w.side, isMobile);
        if (e > activeE) {
          activeE = e;
          activeIdx = i;
        }
      });

      if (introEl) {
        const hk = range(u, 0.01, 0.14);
        introEl.style.opacity = String(1 - hk);
        introEl.style.transform = `translate3d(0, ${(-hk * 24).toFixed(1)}px, 0)`;
        introEl.style.visibility = hk >= 1 ? 'hidden' : 'visible';
      }

      const outroK = range(u, 0.89, 0.97);
      if (outroEl) {
        outroEl.style.visibility = outroK <= 0.01 ? 'hidden' : 'visible';
        outroEl.querySelectorAll('.st-film-outro__line').forEach((n, i) => {
          const t = clamp((outroK - i * 0.18) / 0.72);
          const e = easeOutCubic(t);
          n.style.transform = `translate3d(0, ${((1 - e) * 110).toFixed(1)}%, 0)`;
        });
      }

      if (railEl) {
        const chapter = u < 0.12 || u > 0.90 ? -1 : u < 0.46 ? 0 : u < 0.78 ? 1 : 2;
        const fill = range(u, 0.12, 0.88);
        railEl.style.opacity = chapter < 0 ? '0' : '1';
        railEl.style.setProperty('--fill', fill.toFixed(4));
        railEl.querySelectorAll('[data-ch]').forEach((n, i) => n.toggleAttribute('data-on', i === chapter));
      }

      paint(lastFrame, sec, activeIdx, activeE, outroK);
    });
    cleanups.push(off);
  }

  /* ---------------- Act VI: WebGL2 Mist, Wordmark Inspector, Magnetic CTA & IST Hours ---------------- */
  function initClosingBand() {
    const panel = document.getElementById('stClosingPanel');
    const mistCanvas = document.getElementById('stMistCanvas');
    const overlayCanvas = document.getElementById('stOverlayCanvas');
    const svg = document.getElementById('stWordmarkSvg');
    const hideDot = document.getElementById('stGwHideDot');
    const showDot = document.getElementById('stGwShowDot');
    const chip = document.getElementById('stInspectChip');
    const wordWrap = document.getElementById('stWordWrap');
    const card = document.getElementById('stHoursCard');

    // 1. Live Museum Hours (Asia/Kolkata IST)
    const statusDot = document.getElementById('stLiveDot');
    const statusText = document.getElementById('stLiveStatus');
    const clockText = document.getElementById('stLiveClock');
    const updateClock = () => {
      try {
        const now = new Date();
        const parts = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          weekday: 'short',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).formatToParts(now);
        const get = (t) => (parts.find((p) => p.type === t) || {}).value || '';
        const day = get('weekday');
        const hh = Number(get('hour'));
        const mm = get('minute');
        const isMonday = day.toLowerCase().startsWith('mon');
        const open = !isMonday && hh >= 9 && hh < 17;
        if (statusDot) statusDot.classList.toggle('is-closed', !open);
        if (statusText) {
          statusText.textContent = isMonday
            ? 'Closed Mondays · Virtual Galleries Open 24/7'
            : open
              ? 'Sanctuary Open Today · 9:00 AM – 5:00 PM IST'
              : 'Physical Hours Resume 9:00 AM IST · 3D Tour Open';
        }
        if (clockText) clockText.textContent = `${String(hh).padStart(2, '0')}:${mm} IST · Hampi / Bengaluru`;
      } catch {}
    };
    updateClock();
    const clockTimer = window.setInterval(updateClock, 30000);
    cleanups.push(() => window.clearInterval(clockTimer));

    // 2. Magnetic CTA Pointer Bloom
    document.querySelectorAll('.st-mag').forEach((btn) => {
      const fill = btn.querySelector('.st-mag__fill');
      const place = (e) => {
        if (!fill) return;
        const r = btn.getBoundingClientRect();
        fill.style.left = `${e.clientX - r.left}px`;
        fill.style.top = `${e.clientY - r.top}px`;
      };
      btn.addEventListener('pointerenter', (e) => {
        place(e);
        btn.dataset.hover = '1';
      });
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--tx', `${((e.clientX - (r.left + r.width / 2)) * 0.18).toFixed(1)}px`);
        btn.style.setProperty('--ty', `${((e.clientY - (r.top + r.height / 2)) * 0.28).toFixed(1)}px`);
      });
      btn.addEventListener('pointerleave', (e) => {
        place(e);
        delete btn.dataset.hover;
        btn.style.setProperty('--tx', '0px');
        btn.style.setProperty('--ty', '0px');
      });
    });

    if (!panel || !svg) return;

    // 3. WebGL2 Mist Shader + SVG Glyph Wordmark Inspector
    const reduced = window.HLScrollEngine.isReducedMotion();
    const mist = mistCanvas && window.HLMistShader ? new window.HLMistShader.Mist(mistCanvas, reduced) : null;
    if (mist && mist.ok) panel.dataset.mist = '1';
    if (mist) cleanups.push(() => mist.dispose());

    const FS = 140;
    const LEAD = 0.95;
    const LINES = ['HERITAGE', 'LENS'];
    let layout = null;

    const buildWordmark = async () => {
      try {
        if (document.fonts) {
          await document.fonts.load(`700 ${FS}px Cinzel`);
          await document.fonts.ready;
        }
      } catch {}

      const m0 = document.getElementById('stGwMeasure0');
      const m1 = document.getElementById('stGwMeasure1');
      const fillGroup = document.getElementById('stGwFillGroup');
      const antsGroup = document.getElementById('stGwAntsGroup');
      if (!m0 || !m1 || !fillGroup || !antsGroup) return;

      const glyphs = [];
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      [m0, m1].forEach((el, li) => {
        const line = LINES[li];
        const y = li * LEAD * FS;
        for (let i = 0; i < line.length; i++) {
          if (line[i] === ' ') continue;
          glyphs.push({
            ch: line[i],
            i: glyphs.length,
            line: li,
            x: el.getStartPositionOfChar(i).x,
            x1: el.getEndPositionOfChar(i).x,
            y
          });
        }
        const b = el.getBBox();
        x0 = Math.min(x0, b.x);
        y0 = Math.min(y0, b.y);
        x1 = Math.max(x1, b.x + b.width);
        y1 = Math.max(y1, b.y + b.height);
      });

      if (!glyphs.length) return;
      const pad = FS * 0.04;
      const box = { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
      layout = { glyphs, box, fontSize: FS };

      svg.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`);
      const big = 3000;
      const maskAttr = { x: box.x - big, y: box.y - big, width: box.w + big * 2, height: box.h + big * 2 };
      ['stGwHideMask', 'stGwShowMask', 'stGwHideRect'].forEach((id) => {
        const node = document.getElementById(id);
        if (!node) return;
        node.setAttribute('x', maskAttr.x);
        node.setAttribute('y', maskAttr.y);
        node.setAttribute('width', maskAttr.width);
        node.setAttribute('height', maskAttr.height);
      });

      const NS = 'http://www.w3.org/2000/svg';
      fillGroup.innerHTML = '';
      antsGroup.innerHTML = '';

      const updateDots = () => {
        const s = Math.min(svg.clientWidth / box.w, svg.clientHeight / box.h) || 1;
        const dot = (1.6 / s).toFixed(2);
        const gap = (5.4 / s).toFixed(2);
        antsGroup.querySelectorAll('text').forEach((t) => {
          t.setAttribute('stroke-width', dot);
          t.setAttribute('stroke-dasharray', `0 ${gap}`);
          t.style.setProperty('--dash', `${gap}px`);
        });
      };

      glyphs.forEach((g) => {
        const tf = document.createElementNS(NS, 'text');
        tf.setAttribute('x', g.x);
        tf.setAttribute('y', g.y);
        tf.setAttribute('fill', `url(#stGwFill${g.line})`);
        tf.textContent = g.ch;
        fillGroup.appendChild(tf);

        const ta = document.createElementNS(NS, 'text');
        ta.setAttribute('x', g.x);
        ta.setAttribute('y', g.y);
        ta.setAttribute('class', 'st-gw-ants');
        ta.setAttribute('fill', 'rgba(245, 240, 230, 0.06)');
        ta.setAttribute('stroke', '#E2C04D');
        ta.setAttribute('stroke-opacity', '0.92');
        ta.setAttribute('stroke-linecap', 'round');
        ta.setAttribute('stroke-linejoin', 'round');
        ta.textContent = g.ch;
        antsGroup.appendChild(ta);
      });

      updateDots();
      const ro = new ResizeObserver(updateDots);
      ro.observe(svg);
      cleanups.push(() => ro.disconnect());
    };

    buildWordmark();

    if (overlayCanvas && hideDot && showDot && window.HLWordmarkInspector) {
      const inspector = new window.HLWordmarkInspector.Inspector({
        panel,
        overlay: overlayCanvas,
        svg,
        hideDot,
        showDot,
        chip,
        card,
        mist,
        layout: () => layout
      });
      cleanups.push(() => inspector.dispose());
    }

    // 4. Scroll-linked clip-path panel entrance
    const { onFrame } = window.HLScrollEngine;
    const { clamp, easeOutCubic } = window.HLScrollMath;
    const offScroll = onFrame(() => {
      const r = panel.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (r.top > vh || r.bottom < 0) return;
      const p = clamp((vh - r.top) / (vh * 0.85));
      const e = reduced ? 1 : easeOutCubic(p);
      panel.style.clipPath = `inset(${((1 - e) * 4).toFixed(2)}% ${((1 - e) * 3).toFixed(2)}% 0% ${((1 - e) * 3).toFixed(2)}% round 28px)`;
      if (wordWrap) {
        wordWrap.style.transform = `translate3d(0, ${((1 - e) * 12).toFixed(2)}%, 0)`;
      }
    });
    cleanups.push(offScroll);
  }

  function init() {
    initPreloader();
    initHeroStage();
    initArtifactReel();
    initChronicleRoute();
    initMonumentFilm();
    initClosingBand();
  }

  function destroy() {
    while (cleanups.length) {
      const fn = cleanups.pop();
      try { fn(); } catch {}
    }
  }

  return { init, destroy };
})();
