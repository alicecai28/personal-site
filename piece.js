/* Piece, reading and dinner pages: content scrolls inside the box (see
   "Piece pages" and "Dinner pages" in site.css). This keeps the hairline
   indicator in step with it, fades the text only at an edge with more beyond
   it, lets the indicator be clicked or dragged, and sends scrolling anywhere
   on the page into the content.

   A page can have more than one candidate scroller (`.pc-scroll` or
   `.dn-scroll`); CSS decides which one actually scrolls at the current
   width, and this follows whichever that is. */
(() => {
  const all = [...document.querySelectorAll('.pc-scroll, .dn-scroll')];
  const rail = document.querySelector('.pc-rail');
  if (!all.length || !rail) return;
  const thumb = rail.querySelector('.pc-thumb');
  const narrow = matchMedia('(max-width: 860px)');

  const scrolls = el => /auto|scroll/.test(getComputedStyle(el).overflowY);
  let sc = all[0];
  const pick = () => { sc = all.find(scrolls) || all[0]; };

  function update() {
    for (const el of all) if (el !== sc) el.classList.remove('has-above', 'has-below');
    const max = sc.scrollHeight - sc.clientHeight;
    sc.classList.toggle('has-above', sc.scrollTop > 2);
    sc.classList.toggle('has-below', max - sc.scrollTop > 2);
    rail.hidden = max <= 2 || !scrolls(sc);
    const H = rail.clientHeight;
    const h = Math.max(28, H * sc.clientHeight / sc.scrollHeight);
    const p = max > 0 ? sc.scrollTop / max : 0;
    thumb.style.height = h + 'px';
    thumb.style.transform = `translateY(${p * (H - h)}px)`;
  }

  // Click or drag along the hairline: the pill's centre follows the pointer
  function seek(e) {
    const r = rail.getBoundingClientRect();
    const h = thumb.offsetHeight;
    const p = Math.min(1, Math.max(0, (e.clientY - r.top - h / 2) / (r.height - h)));
    sc.scrollTop = p * (sc.scrollHeight - sc.clientHeight);
  }
  rail.addEventListener('pointerdown', e => {
    rail.setPointerCapture(e.pointerId);
    rail.classList.add('is-dragging');
    seek(e);
  });
  rail.addEventListener('pointermove', e => { if (rail.classList.contains('is-dragging')) seek(e); });
  const stop = () => rail.classList.remove('is-dragging');
  rail.addEventListener('pointerup', stop);
  rail.addEventListener('pointercancel', stop);

  // The page itself doesn't scroll on a wide screen, so a wheel or trackpad
  // anywhere (over the title, the sidebar) moves the content instead
  addEventListener('wheel', e => {
    if (narrow.matches || sc.contains(e.target) || e.target.closest('.dn-viewer')) return;
    sc.scrollTop += e.deltaY;
  }, { passive: true });

  for (const el of all) el.addEventListener('scroll', () => { if (el === sc) update(); }, { passive: true });
  addEventListener('resize', () => { pick(); update(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
  addEventListener('load', update);
  pick();
  update();

  // Keys scroll the content without clicking into it first
  if (!narrow.matches) sc.focus({ preventScroll: true });
})();
