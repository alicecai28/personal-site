/* Piece pages: the essay scrolls inside the box (see "Piece pages" in
   site.css). This keeps the hairline indicator in step with it, fades the
   text only at an edge with more beyond it, lets the indicator be clicked or
   dragged, and sends scrolling anywhere on the page into the essay. */
(() => {
  const sc = document.querySelector('.pc-scroll');
  const rail = document.querySelector('.pc-rail');
  if (!sc || !rail) return;
  const thumb = rail.querySelector('.pc-thumb');
  const narrow = matchMedia('(max-width: 860px)');

  function update() {
    const max = sc.scrollHeight - sc.clientHeight;
    sc.classList.toggle('has-above', sc.scrollTop > 2);
    sc.classList.toggle('has-below', max - sc.scrollTop > 2);
    rail.hidden = max <= 2;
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
  // anywhere (over the title, the sidebar) moves the essay instead
  addEventListener('wheel', e => {
    if (narrow.matches || sc.contains(e.target)) return;
    sc.scrollTop += e.deltaY;
  }, { passive: true });

  // Keys scroll the essay without clicking into it first
  if (!narrow.matches) sc.focus({ preventScroll: true });

  sc.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
  update();
})();
