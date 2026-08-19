/* Hamburger dropdown. Shared by every page so the menu behaves identically
   wherever it appears. Safe to include on a page with no nav. */
(() => {
  const toggle = document.getElementById('nav-toggle');
  const menu   = document.getElementById('menu');
  if (!toggle || !menu) return;

  const links = Array.from(menu.querySelectorAll('a'));

  function setOpen(open) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    // Keep closed items out of the tab order, so keyboard focus never
    // lands on something invisible
    links.forEach(a => a.tabIndex = open ? 0 : -1);
  }

  setOpen(false);

  toggle.addEventListener('click', e => {
    e.stopPropagation();
    setOpen(!document.body.classList.contains('menu-open'));
  });

  // Clicking anywhere outside dismisses it
  document.addEventListener('click', e => {
    if (document.body.classList.contains('menu-open') &&
        !e.target.closest('.nav')) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
})();
