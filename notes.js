/* Margin notes.

   Each footnote is written once — in the list at the foot of the piece — and
   echoed into the left margin beside the line that cites it. The echo is
   filled in from that list rather than typed a second time in the markup; a
   hand-copied echo drifts from the real footnote the moment either is edited.

   Placement is split between CSS and here because it has to be. CSS can put
   the echo out in the margin (absolute, against the paragraph) or align it to
   the citing line (absolute, against an inline anchor) — not both, since those
   need different containing blocks. So the horizontal placement is CSS and the
   vertical is measured: `offsetTop` is relative to the paragraph, because the
   paragraph is positioned, and that is exactly the offset of the line the
   citation falls on. */
(() => {
  const notes = Array.from(document.querySelectorAll('.sidenote'));
  if (!notes.length) return;

  for (const note of notes) {
    const source = document.getElementById(note.dataset.note);
    if (source) note.replaceChildren(...source.cloneNode(true).childNodes);
  }

  function place() {
    for (const note of notes) {
      const ref = document.getElementById(note.dataset.for);
      if (ref) note.style.top = ref.offsetTop + 'px';
    }
  }

  place();
  window.addEventListener('resize', place);
  // Line breaks shift once the webfont lands, so measure again after it does
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
})();
