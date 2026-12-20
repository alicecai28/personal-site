/* Projects: a "See full …" button in a drawer opens a large picture over the
   box (e.g. Kaya Guides' theory of change, #kaya-toc). Its numbered circles
   show their notes on hover or tap (CSS). Esc, the × or a click on the
   backdrop closes it, and focus goes back to the button. */
(() => {
  let open = null, from = null;

  function show(view, btn) {
    open = view; from = btn;
    view.classList.add('is-open');
    view.querySelector('.pj-x').focus({ preventScroll: true });
  }
  function hide() {
    if (!open) return;
    open.classList.remove('is-open');
    if (document.activeElement && open.contains(document.activeElement)) document.activeElement.blur();
    open = null;
    if (from) from.focus({ preventScroll: true });
  }

  document.querySelectorAll('.pj-link[data-opens]').forEach(btn => {
    const view = document.getElementById(btn.dataset.opens);
    if (!view) return;
    btn.addEventListener('click', () => show(view, btn));
    view.querySelector('.pj-x').addEventListener('click', hide);
    view.addEventListener('click', e => {
      if (e.target === view || e.target.classList.contains('pj-toc-scroll')) hide();
    });
  });

  // Capture, so Esc shuts only the picture and leaves the drawer open
  document.addEventListener('keydown', e => {
    if (open && e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); hide(); }
  }, true);
})();
