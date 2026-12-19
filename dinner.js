/* Dinner pages: click a photo to see it large over the box (see "Dinner
   pages" in site.css). Step through with the arrows or ← →; Esc, the ×, or a
   click outside the photo closes it, and focus goes back to the photo you
   opened. The viewer is built here so the page markup is just the photos. */
(() => {
  const box = document.querySelector('.sf-box');
  const photos = [...document.querySelectorAll('.dn-photo')];
  if (!box || !photos.length) return;

  const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const viewer = document.createElement('div');
  viewer.className = 'dn-viewer';
  viewer.setAttribute('role', 'dialog');
  viewer.setAttribute('aria-modal', 'true');
  viewer.setAttribute('aria-label', 'Photos');
  viewer.innerHTML = `<img alt=""><span class="dn-count" aria-live="polite"></span>
    <button class="dn-x" type="button" aria-label="Close photos">${icon('M5 5l14 14M19 5L5 19')}</button>
    <button class="dn-prev" type="button" aria-label="Previous photo">${icon('M15 5l-7 7 7 7')}</button>
    <button class="dn-next" type="button" aria-label="Next photo">${icon('M9 5l7 7-7 7')}</button>`;
  box.appendChild(viewer);

  const big = viewer.querySelector('img');
  const count = viewer.querySelector('.dn-count');
  const multi = photos.length > 1;
  viewer.querySelector('.dn-prev').hidden = !multi;
  viewer.querySelector('.dn-next').hidden = !multi;
  let at = 0;

  function show(k) {
    at = (k + photos.length) % photos.length;
    const img = photos[at].querySelector('img');
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    count.textContent = multi ? `${at + 1} / ${photos.length}` : '';
  }
  function open(k) {
    show(k);
    viewer.classList.add('is-open');
    viewer.querySelector('.dn-x').focus({ preventScroll: true });
  }
  function close() {
    if (!viewer.classList.contains('is-open')) return;
    viewer.classList.remove('is-open');
    photos[at].focus({ preventScroll: true });
  }

  photos.forEach((p, k) => p.addEventListener('click', () => open(k)));
  viewer.querySelector('.dn-x').addEventListener('click', close);
  viewer.querySelector('.dn-prev').addEventListener('click', () => show(at - 1));
  viewer.querySelector('.dn-next').addEventListener('click', () => show(at + 1));
  viewer.addEventListener('click', e => { if (e.target === viewer) close(); });
  addEventListener('keydown', e => {
    if (!viewer.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight' && multi) show(at + 1);
    else if (e.key === 'ArrowLeft' && multi) show(at - 1);
  });
})();
