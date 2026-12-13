/**
 * HeritageLens — Epigraphic SVG Wordmark Inspector (Drop a Line Pattern)
 * Dual SVG mask circle swaps filled display letters for crawling dotted vector outlines,
 * draws coordinate reticles & measurement frames on a 2D overlay, and shows glyph Unicode chips.
 */
window.HLWordmarkInspector = (function () {
  const LIFE = 1.5;
  const MAX_FRAMES = 9;
  const OFFSETS = [
    [-1.1, -1.25],
    [0.35, -0.5],
    [-0.75, 0.35],
    [0.55, 0.6],
    [-0.15, -1.05],
    [0.2, 0.15]
  ];

  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const smoothstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  class Inspector {
    constructor(opts) {
      this.o = opts;
      this.ctx = opts.overlay.getContext('2d');
      this.frames = [];
      this.client = { x: 0, y: 0 };
      this.local = { x: 0, y: 0 };
      this.dot = { x: 0, y: 0, r: 0, init: false };
      this.lastSpawn = { x: -1e9, y: -1e9 };
      this.spawnN = 0;
      this.inside = false;
      this.raf = 0;
      this.w = 1;
      this.h = 1;
      this.dpr = 1;
      this.chipText = '';
      this.chipShown = false;

      this.onMove = this.onMove.bind(this);
      this.onLeave = this.onLeave.bind(this);
      this.tick = this.tick.bind(this);

      opts.panel.addEventListener('pointerenter', this.onMove);
      opts.panel.addEventListener('pointermove', this.onMove);
      opts.panel.addEventListener('pointerleave', this.onLeave);

      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(opts.panel);
      this.resize();
    }

    resize() {
      const r = this.o.panel.getBoundingClientRect();
      this.w = Math.max(1, r.width);
      this.h = Math.max(1, r.height);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.o.overlay.width = Math.round(this.w * this.dpr);
      this.o.overlay.height = Math.round(this.h * this.dpr);
      this.kick();
    }

    onMove(e) {
      if (e.pointerType === 'touch') return;
      this.client.x = e.clientX;
      this.client.y = e.clientY;
      this.inside = true;
      this.updateLocal();
      const step = Math.max(38, this.w * 0.034);
      const dx = this.local.x - this.lastSpawn.x;
      const dy = this.local.y - this.lastSpawn.y;
      if (dx * dx + dy * dy > step * step) {
        this.spawn();
        this.lastSpawn = { x: this.local.x, y: this.local.y };
      }
      this.kick();
    }

    onLeave() {
      this.inside = false;
      this.lastSpawn = { x: -1e9, y: -1e9 };
      this.kick();
    }

    updateLocal() {
      const r = this.o.panel.getBoundingClientRect();
      this.local.x = this.client.x - r.left;
      this.local.y = this.client.y - r.top;
    }

    spawn() {
      const size = clamp(this.w * 0.06, 54, 96);
      const [ox, oy] = OFFSETS[this.spawnN % OFFSETS.length];
      const tall = this.spawnN % 3 === 2;
      this.spawnN++;
      const snap = 8;
      const x = Math.round((this.local.x + ox * size) / snap) * snap;
      const y = Math.round((this.local.y + oy * size) / snap) * snap;
      const label = `${Math.round((x / this.w) * 100)}, ${Math.round((y / this.h) * 100)}`;
      this.frames.push({ x, y, w: size, h: tall ? size * 1.25 : size, born: performance.now(), label });
      if (this.frames.length > MAX_FRAMES) this.frames.shift();
    }

    kick() {
      if (!this.raf) this.raf = requestAnimationFrame(this.tick);
    }

    tick(now) {
      this.raf = 0;
      const o = this.o;
      this.updateLocal();

      const L = o.layout();
      let sx = -1e5;
      let sy = -1e5;
      const ctm = o.svg.getScreenCTM();
      if (ctm) {
        const p = new DOMPoint(this.client.x, this.client.y).matrixTransform(ctm.inverse());
        sx = p.x;
        sy = p.y;
      }

      const d = this.dot;
      if (!d.init || d.r < 0.5) {
        d.x = sx;
        d.y = sy;
        d.init = true;
      }
      d.x += (sx - d.x) * 0.32;
      d.y += (sy - d.y) * 0.32;
      d.r += ((this.inside && L ? L.fontSize * 0.56 : 0) - d.r) * 0.14;

      for (const c of [o.hideDot, o.showDot]) {
        c.setAttribute('cx', d.x.toFixed(1));
        c.setAttribute('cy', d.y.toFixed(1));
        c.setAttribute('r', Math.max(0, d.r).toFixed(1));
      }

      this.updateChip(L, sx, sy);

      if (this.inside && o.card) {
        const cr = o.card.getBoundingClientRect();
        o.card.style.setProperty('--mx', `${(this.client.x - cr.left).toFixed(0)}px`);
        o.card.style.setProperty('--my', `${(this.client.y - cr.top).toFixed(0)}px`);
      }
      if (o.mist) o.mist.setPointer(this.client.x, this.client.y, this.inside);

      const framesAlive = this.draw(now);
      if (this.inside || d.r > 0.5 || framesAlive) this.kick();
    }

    updateChip(L, sx, sy) {
      const chip = this.o.chip;
      if (!chip) return;
      let text = '';
      if (L && this.inside) {
        const fs = L.fontSize;
        const g = L.glyphs.find((gl) => sx >= gl.x && sx < gl.x1 && sy >= gl.y - fs * 0.8 && sy <= gl.y + fs * 0.26);
        if (g) {
          const code = g.ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
          text = `${g.ch}  U+${code}  ·  ${Math.round(sx - g.x)}, ${Math.round(g.y - sy)}`;
        }
      }
      if (text && text !== this.chipText) {
        chip.textContent = text;
        this.chipText = text;
      }
      const show = Boolean(text);
      if (show !== this.chipShown) {
        chip.style.opacity = show ? '1' : '0';
        this.chipShown = show;
      }
      if (show) {
        const cw = chip.offsetWidth;
        const x = clamp(this.local.x + 18, 8, this.w - cw - 8);
        const y = clamp(this.local.y + 22, 8, this.h - 34);
        chip.style.transform = `translate3d(${x.toFixed(0)}px, ${y.toFixed(0)}px, 0)`;
      }
    }

    draw(now) {
      const { ctx, w, h } = this;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      while (this.frames.length && (now - this.frames[0].born) / 1000 > LIFE) this.frames.shift();

      const lx = Math.round(this.local.x) + 0.5;
      const ly = Math.round(this.local.y) + 0.5;

      if (this.inside) {
        ctx.setLineDash([]);
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(201, 162, 39, 0.14)';
        ctx.beginPath();
        ctx.moveTo(0, ly);
        ctx.lineTo(w, ly);
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, h);
        ctx.stroke();

        for (let k = -8; k <= 8; k++) {
          if (!k) continue;
          const len = k % 4 === 0 ? 5 : 2.5;
          const fade = 1 - Math.abs(k) / 9;
          ctx.strokeStyle = `rgba(216, 195, 165, ${(0.35 * fade).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(lx + k * 10, ly - len);
          ctx.lineTo(lx + k * 10, ly + len);
          ctx.moveTo(lx - len, ly + k * 10);
          ctx.lineTo(lx + len, ly + k * 10);
          ctx.stroke();
        }
      }

      ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textBaseline = 'alphabetic';
      for (const f of this.frames) {
        const age = (now - f.born) / 1000;
        const a = Math.min(1, age / 0.14) * (1 - smoothstep(LIFE - 0.5, LIFE, age));
        if (a <= 0.002) continue;
        const g = 1 - Math.pow(1 - Math.min(1, age / 0.3), 3);
        const fw = f.w * g;
        const fh = f.h * g;
        const x = f.x + 0.5;
        const y = f.y + 0.5;

        if (this.inside) {
          ctx.setLineDash([2, 4]);
          ctx.strokeStyle = `rgba(201, 162, 39, ${(0.28 * a).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(x + fw / 2, y + fh / 2);
          ctx.lineTo(lx, ly);
          ctx.stroke();
        }

        ctx.setLineDash([]);
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(216, 195, 165, ${(0.35 * a).toFixed(3)})`;
        ctx.strokeRect(x, y, fw, fh);

        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `rgba(201, 162, 39, ${(0.9 * a).toFixed(3)})`;
        const t = 6;
        ctx.beginPath();
        for (const [cx, cy, sx, sy] of [
          [x, y, 1, 1],
          [x + fw, y, -1, 1],
          [x, y + fh, 1, -1],
          [x + fw, y + fh, -1, -1]
        ]) {
          ctx.moveTo(cx + sx * t, cy);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx, cy + sy * t);
        }
        ctx.stroke();

        ctx.fillStyle = `rgba(245, 240, 230, ${(0.78 * a).toFixed(3)})`;
        ctx.fillText(f.label, x + 5, y + 13);
      }

      return this.frames.length > 0;
    }

    dispose() {
      cancelAnimationFrame(this.raf);
      this.ro.disconnect();
      const p = this.o.panel;
      p.removeEventListener('pointerenter', this.onMove);
      p.removeEventListener('pointermove', this.onMove);
      p.removeEventListener('pointerleave', this.onLeave);
    }
  }

  return { Inspector };
})();
