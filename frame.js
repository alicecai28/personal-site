/* Section pages (writing, reading, cooking, projects).

   1. The frame: the four edges of .sf-box drawn as SVG segments, each cut
      12px short of any .sf-txt element crossing it, so the lines stop
      around the title and the menu with nothing painted behind them.
   2. The drawer, where a page has one: each .sf-card opens its matching
      .sf-item (aria-controls) in the panel on the right. The open item is
      kept in the address as #id, so a link can open a page on a piece. */
(() => {
  const box = document.querySelector('.sf-box');
  const svg = document.querySelector('.sf-frame');
  const stage = document.querySelector('.sf');
  const PAD = 12;
  const narrow = window.matchMedia('(max-width: 860px)');

  const cut = (a, b, holes) => {
    let segs = [[a, b]];
    for (const [h0, h1] of holes) segs = segs.flatMap(([s0, s1]) => {
      if (h1 <= s0 || h0 >= s1) return [[s0, s1]];
      const out = [];
      if (h0 > s0) out.push([s0, h0]);
      if (h1 < s1) out.push([h1, s1]);
      return out;
    });
    return segs;
  };

  function drawFrame() {
    if (!box || !svg || narrow.matches) return;
    const o = stage.getBoundingClientRect(), f = box.getBoundingClientRect();
    const l = f.left - o.left, t = f.top - o.top, r = f.right - o.left, b = f.bottom - o.top;
    const holes = [...stage.querySelectorAll('.sf-txt')].map(e => {
      const q = e.getBoundingClientRect();
      return [q.left - o.left - PAD, q.top - o.top - PAD, q.right - o.left + PAD, q.bottom - o.top + PAD];
    });
    let d = '';
    for (const y of [t, b])
      for (const [x0, x1] of cut(l, r, holes.filter(h => h[1] <= y && h[3] >= y).map(h => [h[0], h[2]])))
        d += `M${x0},${y}H${x1}`;
    for (const x of [l, r])
      for (const [y0, y1] of cut(t, b, holes.filter(h => h[0] <= x && h[2] >= x).map(h => [h[1], h[3]])))
        d += `M${x},${y0}V${y1}`;
    svg.innerHTML = `<path d="${d}"/>`;
  }
  addEventListener('resize', () => requestAnimationFrame(drawFrame));
  if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(drawFrame)).observe(stage);
  document.fonts.ready.then(drawFrame);
  addEventListener('load', drawFrame);
  drawFrame();

  // ── Drawer ──
  const drawer = document.querySelector('.sf-drawer');
  if (!drawer) return;
  const cards = [...document.querySelectorAll('.sf-card')];
  const items = [...drawer.querySelectorAll('.sf-item')];
  const setHash = id => { try { history.replaceState(null, '', id ? '#' + id : location.pathname); } catch (e) {} };

  function open(id, focus) {
    const item = items.find(i => i.id === id);
    if (!item) return;
    items.forEach(i => { i.hidden = i !== item; });
    cards.forEach(c => c.setAttribute('aria-expanded', String(c.getAttribute('aria-controls') === id)));
    drawer.classList.remove('is-shut');
    drawer.scrollTop = 0;
    if (focus) drawer.querySelector('.sf-close').focus({ preventScroll: true });
    if (narrow.matches && focus) drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function shut() {
    const was = cards.find(c => c.getAttribute('aria-expanded') === 'true');
    drawer.classList.add('is-shut');
    cards.forEach(c => c.setAttribute('aria-expanded', 'false'));
    setHash('');
    if (was) was.focus();
  }

  cards.forEach(c => c.addEventListener('click', () => {
    const id = c.getAttribute('aria-controls');
    if (c.getAttribute('aria-expanded') === 'true') return shut();
    open(id, false);
    setHash(id);
  }));
  drawer.querySelector('.sf-close').addEventListener('click', shut);
  drawer.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
  addEventListener('hashchange', () => open(decodeURIComponent(location.hash.slice(1)), false));

  // Open the piece named in the address; otherwise, on a wide screen, the
  // item marked data-default, if the page marks one. A page with no
  // data-default (writing) arrives with the drawer shut. Nothing opens on its
  // own on a phone.
  const fromHash = decodeURIComponent(location.hash.slice(1));
  const first = items.find(i => i.hasAttribute('data-default'));
  if (items.some(i => i.id === fromHash)) open(fromHash, false);
  else if (!narrow.matches && first) open(first.id, false);
  else drawer.classList.add('is-shut');
})();
