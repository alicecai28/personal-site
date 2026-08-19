/* Background blob field.

   The same motion and silhouette model the hero uses, with the interactive
   parts stripped out: no labels, no hover freeze, nothing clickable. Pages
   that just want the drifting colour behind their content call

     mountBlobField(layerEl, [{ color, opacity, w, h, hx, hy, rate }, …]);

   where `w`/`h` are any CSS length (clamp() included), `hx`/`hy` are the
   blob's home position as a fraction of the layer, and `rate` scales its
   speed relative to the others.

   Why the positions are computed rather than simulated: a force-based version
   stuck in corners, because two boundary forces met there and cancelled the
   blob's heading. Here every position comes straight from the clock, so there
   are no boundary forces to fight and nothing to get pinned. To keep a fixed
   path from reading as a repeating loop, each axis sums two sines whose
   frequency ratio is irrational — the result is quasi-periodic: smooth and
   bounded, but it never retraces itself. */
(function (global) {
  'use strict';

  /* How close a blob's centre may ever come to an edge, as a fraction of the
     smaller viewport side. */
  const EDGE_MARGIN = 0.09;

  /* Amplitude and frequency are independent knobs: the roam radii set how far
     a blob ranges, while BASE_RATE sets only how fast it travels that path. */
  const BASE_RATE = 0.170;  // rad/s — overall tempo
  const RX = 0.070;         // horizontal roam, as a fraction of width
  const RY = 0.095;         // vertical roam, as a fraction of height

  /* A slow circular drift underneath the wander. Summed sines stall: each
     axis' velocity passes through zero, and when both do so together the blob
     momentarily stops dead. Scaling the motion up only speeds up the stalls. A
     circle is the one closed path with genuinely constant speed, so adding one
     puts a floor under how slow a blob can ever get. */
  const RC = 0.045;   // circle radius, as a fraction of the smaller side
  const WC = 0.11;    // rad/s — one lap every ~57s

  /* The whole field sways gently as one. Every blob gets the same offset, so
     this adds large-scale movement without changing any distance between
     blobs. Kept small: it eats into every blob's edge clearance while adding
     no variety, so the budget is better spent on the per-blob roam. */
  const SWAY_X = 0.030, SWAY_Y = 0.025;

  // The two sine weights sum to 1, so wander never exceeds RX / RY.
  const A = 0.64, B = 0.36;

  // Irrational-ish ratios: the path is dense rather than closed, so it never
  // visibly repeats.
  const K1 = 1.000, K2 = 1.618;   // x axis
  const K3 = 0.874, K4 = 1.347;   // y axis

  const SVG_NS = 'http://www.w3.org/2000/svg';

  /* Closed Catmull-Rom through the radial points, emitted as cubic Beziers.

     Catmull-Rom passes *through* every point rather than being pulled toward
     it, so a point sitting at a small radius genuinely tugs the edge inward
     and the curve goes concave there — which is the whole reason for a path
     over border-radius, which can only round a rectangle's corners and so can
     only ever produce convex shapes. */
  function pathFromRadii(radii, offset) {
    const N = radii.length, P = new Array(N);
    for (let k = 0; k < N; k++) {
      const a = offset + (k / N) * Math.PI * 2;
      P[k] = [50 + Math.cos(a) * radii[k], 50 + Math.sin(a) * radii[k]];
    }
    let d = `M${P[0][0].toFixed(2)},${P[0][1].toFixed(2)}`;
    for (let i = 0; i < N; i++) {
      const p0 = P[(i - 1 + N) % N], p1 = P[i],
            p2 = P[(i + 1) % N],     p3 = P[(i + 2) % N];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += `C${c1x.toFixed(2)},${c1y.toFixed(2)} ` +
           `${c2x.toFixed(2)},${c2y.toFixed(2)} ` +
           `${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
    }
    return d + 'Z';
  }

  function mountBlobField(layer, specs) {
    if (!layer || !specs || !specs.length) return null;

    const blobs = specs.map(spec => {
      /* Resting radii for the outline's control points. Drawing each radius
         independently left neighbours too often at similar distances, and an
         outline whose points all sit at a similar radius is convex — no dents.
         So the radii are spread deliberately across a wide range and then
         shuffled: every blob is guaranteed both deep and shallow points, and
         it is the deep-next-to-shallow pairs that pull the edge inward into
         concave waists. */
      const n = 5 + Math.floor(Math.random() * 3);            // 5–7 points
      const bases = Array.from({ length: n }, (_, k) => 22 + (21 * k) / (n - 1));
      for (let k = n - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        [bases[k], bases[j]] = [bases[j], bases[k]];
      }

      /* preserveAspectRatio="none" lets the 0-100 path stretch to the
         element's own width/height, so per-blob proportions still shape it. */
      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('class', 'bg-blob');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      svg.style.width = spec.w;
      svg.style.height = spec.h;
      svg.style.color = spec.color;
      svg.style.opacity = spec.opacity;
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', '');
      svg.appendChild(path);
      layer.appendChild(svg);

      return {
        el: svg,
        path,
        hx: spec.hx, hy: spec.hy,
        // Viewport-resolved anchor, filled in by resolveAnchors()
        ax: spec.hx, ay: spec.hy,
        w: BASE_RATE * (spec.rate || 1),
        // Independent phases so no two blobs sweep in step
        p1: Math.random() * Math.PI * 2,
        p2: Math.random() * Math.PI * 2,
        p3: Math.random() * Math.PI * 2,
        p4: Math.random() * Math.PI * 2,
        // Where this blob sits on its circular drift, so they don't orbit in step
        pc: Math.random() * Math.PI * 2,

        /* Shape, deliberately independent of movement. Tying the two together
           meant every change of direction was also a change of shape, so the
           faster a blob turned the more it appeared to flinch. */
        sxRate: 0.09 + Math.random() * 0.08,
        syRate: 0.09 + Math.random() * 0.08,
        sxPh:   Math.random() * Math.PI * 2,
        syPh:   Math.random() * Math.PI * 2,
        sxAmt:  0.10 + Math.random() * 0.08,
        syAmt:  0.10 + Math.random() * 0.08,

        // One revolution every 4–10 minutes: the lobes wander around the
        // silhouette without it ever reading as spin
        rot0:    Math.random() * 360,
        rotRate: (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.9),

        pts: bases.map(base => ({
          base,                               // 22–43, spread and shuffled
          amp:  4 + Math.random() * 5,        // ±4–9 — the undulation
          rate: 0.10 + Math.random() * 0.14,  // rad/s → ~45–63s per cycle
          ph:   Math.random() * Math.PI * 2,
        })),
        ptOffset: Math.random() * Math.PI * 2,
        lastMorph: -1,
      };
    });

    let W = 0, H = 0;

    /* Pull each anchor inward by however far its own path could possibly
       stray, so a turning point can never land on a screen edge. A sine is at
       its slowest exactly at its turning points, so wherever a path's extreme
       coincided with an edge the blob would decelerate right there and sit for
       many seconds. Resolved from the live viewport rather than hardcoded,
       because the stray budget is a far larger share of a narrow phone screen
       than of a desktop. */
    function resolveAnchors() {
      const m  = EDGE_MARGIN * Math.min(W, H);
      const bx = (RX * W + RC * Math.min(W, H) + SWAY_X * W + m) / W;
      const by = (RY * H + RC * Math.min(W, H) + SWAY_Y * H + m) / H;
      const fit = (v, lo, hi) => (hi < lo ? 0.5 : Math.max(lo, Math.min(hi, v)));
      for (const b of blobs) {
        b.ax = fit(b.hx, bx, 1 - bx);
        b.ay = fit(b.hy, by, 1 - by);
      }
    }

    function measure() {
      W = layer.offsetWidth;
      H = layer.offsetHeight;
      if (W > 0 && H > 0) resolveAnchors();
    }

    function positionAt(b, t) {
      const swayX = SWAY_X * W * Math.sin(t * 0.021);
      const swayY = SWAY_Y * H * Math.cos(t * 0.017);
      const rc = RC * Math.min(W, H);
      return {
        x: b.ax * W + rc * Math.cos(WC * t + b.pc) +
           RX * W * (A * Math.sin(b.w * K1 * t + b.p1) +
                     B * Math.sin(b.w * K2 * t + b.p2)) + swayX,
        y: b.ay * H + rc * Math.sin(WC * t + b.pc) +
           RY * H * (A * Math.cos(b.w * K3 * t + b.p3) +
                     B * Math.sin(b.w * K4 * t + b.p4)) + swayY,
      };
    }

    function render(t) {
      if (W <= 0 || H <= 0) return;
      for (const b of blobs) {
        const { x, y } = positionAt(b, t);

        const sx  = 1 + Math.sin(t * b.sxRate + b.sxPh) * b.sxAmt;
        const sy  = 1 + Math.sin(t * b.syRate + b.syPh) * b.syAmt;
        const deg = b.rot0 + t * b.rotRate;

        b.el.style.left = x.toFixed(2) + 'px';
        b.el.style.top  = y.toFixed(2) + 'px';
        b.el.style.transform =
          `translate(-50%, -50%) rotate(${deg.toFixed(2)}deg) ` +
          `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;

        /* Repainting a large blurred element is costly, and the morph is slow
           enough that refreshing it ~12x a second is indistinguishable from
           every frame — position keeps updating at the full frame rate, so the
           motion stays smooth either way. */
        if (Math.abs(t - b.lastMorph) > 0.08) {
          b.lastMorph = t;
          const radii = b.pts.map(p =>
            // Bounds keep the curve inside the 0-100 viewBox and stop a lobe
            // pinching so deep the outline crosses itself
            Math.max(14, Math.min(48, p.base + p.amp * Math.sin(t * p.rate + p.ph))));
          b.path.setAttribute('d', pathFromRadii(radii, b.ptOffset));
        }
      }
    }

    measure();
    window.addEventListener('resize', () => { measure(); render(performance.now() / 1000); });
    if (window.ResizeObserver) new ResizeObserver(measure).observe(layer);

    /* Paint once, synchronously. Without this every blob sits stacked at 0,0
       until the first animation frame arrives — and that frame is deferred
       indefinitely in a background tab, so a page restored into one would show
       the whole field piled in the corner. */
    render(0);

    let raf = requestAnimationFrame(function tick(now) {
      raf = requestAnimationFrame(tick);
      render(now / 1000);
    });

    return { destroy() { cancelAnimationFrame(raf); } };
  }

  global.mountBlobField = mountBlobField;
})(window);
