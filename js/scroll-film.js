/**
 * HeritageLens — Reusable Scroll Film Engine (NAIADE Pattern)
 * Implements coarse-to-fine WebP frame loading, focal-point cover cropping,
 * nearest-frame fallback, and Fritsch-Carlson monotone cubic speed ramping.
 */
window.HLScrollFilm = (function () {
  /**
   * Monotone cubic (Fritsch-Carlson) interpolation through [progress, seconds] beats.
   * Guarantees smooth speed ramps and never reverses film time during forward scroll.
   */
  function createRemap(beats) {
    const n = beats.length;
    const xs = beats.map((b) => b[0]);
    const ys = beats.map((b) => b[1]);
    const d = [];
    for (let i = 0; i < n - 1; i++) {
      d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    }

    const m = new Array(n);
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) {
      m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    }
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) {
        m[i] = m[i + 1] = 0;
        continue;
      }
      const a = m[i] / d[i];
      const b = m[i + 1] / d[i];
      const s = a * a + b * b;
      if (s > 9) {
        const t = 3 / Math.sqrt(s);
        m[i] = t * a * d[i];
        m[i + 1] = t * b * d[i];
      }
    }

    return function at(u) {
      const x = Math.min(xs[n - 1], Math.max(xs[0], u));
      let i = 0;
      while (i < n - 2 && x > xs[i + 1]) i++;
      const h = xs[i + 1] - xs[i];
      const t = (x - xs[i]) / h;
      const t2 = t * t;
      const t3 = t2 * t;
      return (
        (2 * t3 - 3 * t2 + 1) * ys[i] +
        (t3 - 2 * t2 + t) * h * m[i] +
        (-2 * t3 + 3 * t2) * ys[i + 1] +
        (t3 - t2) * h * m[i + 1]
      );
    };
  }

  function loadOrder(count, priority) {
    const seen = new Set();
    const order = [];
    const push = (i) => {
      if (i < 0 || i >= count || seen.has(i)) return;
      seen.add(i);
      order.push(i);
    };
    (priority || []).forEach(push);
    for (let stride = 32; stride >= 1; stride = Math.floor(stride / 2)) {
      for (let i = 0; i < count; i += stride) push(i);
    }
    push(count - 1);
    return order;
  }

  function loadOne(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onerror = () => reject(new Error(`Failed to load ${src}`));
      img.src = src;
      if (img.decode) {
        img.decode().then(() => resolve(img), () => (img.complete ? resolve(img) : (img.onload = () => resolve(img))));
      } else {
        img.onload = () => resolve(img);
      }
    });
  }

  /**
   * Streams frames coarse-to-fine, 6 requests concurrently.
   * Keeps HTMLImageElement references (never ImageBitmap) to stay mobile-memory safe.
   */
  function loadFrames({ basePath, set, count, priority = [0], prefix = 'f', ext = 'webp', onFrame, onError }) {
    const queue = loadOrder(count, priority);
    let cancelled = false;

    const frameUrl = (i) => `${basePath}/${set}/${prefix}${String(i + 1).padStart(3, '0')}.${ext}`;

    const worker = async () => {
      while (!cancelled && queue.length) {
        const i = queue.shift();
        try {
          const img = await loadOne(frameUrl(i));
          if (!cancelled && onFrame) onFrame(i, img);
        } catch (err) {
          if (onError) onError(i, err);
        }
      }
    };

    const first = queue.shift();
    if (first !== undefined) {
      loadOne(frameUrl(first))
        .then((img) => {
          if (!cancelled && onFrame) onFrame(first, img);
        })
        .catch((err) => {
          if (onError) onError(first, err);
        })
        .finally(() => {
          if (cancelled) return;
          for (let k = 0; k < 6; k++) worker();
        });
    }

    return () => {
      cancelled = true;
    };
  }

  function nearest(frames, i) {
    if (frames[i]) return frames[i];
    for (let d = 1; d < frames.length; d++) {
      if (frames[i - d]) return frames[i - d];
      if (frames[i + d]) return frames[i + d];
    }
    return null;
  }

  /**
   * Focal-point cover fit: keeps (fx, fy) in [0..1] framed as canvas aspect or rect narrows.
   */
  function drawCover(ctx, img, rx, ry, rw, rh, fx = 0.5, fy = 0.5, zoom = 1) {
    const { clamp } = window.HLScrollMath;
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih || !rw || !rh) return;
    const s = Math.max(rw / iw, rh / ih) * zoom;
    const vw = rw / s;
    const vh = rh / s;
    const sx = clamp(fx * iw - vw / 2, 0, Math.max(0, iw - vw));
    const sy = clamp(fy * ih - vh / 2, 0, Math.max(0, ih - vh));
    ctx.drawImage(img, sx, sy, vw, vh, rx, ry, rw, rh);
  }

  function focalAt(keyframes, t) {
    const { clamp } = window.HLScrollMath;
    let i = 0;
    while (i < keyframes.length - 2 && t > keyframes[i + 1][0]) i++;
    const [t0, x0, y0] = keyframes[i];
    const [t1, x1, y1] = keyframes[i + 1];
    const k = t1 === t0 ? 0 : clamp((t - t0) / (t1 - t0));
    return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
  }

  function sizeCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    return { w, h, dpr };
  }

  return {
    createRemap,
    loadFrames,
    nearest,
    drawCover,
    focalAt,
    sizeCanvas
  };
})();
