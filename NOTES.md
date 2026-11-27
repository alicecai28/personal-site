# alice cai — site notes

No build step; every page is plain HTML served as-is.

| file | holds |
|---|---|
| `site.css` | type, palette, hamburger + dropdown, back control, blob layer — **shared by every page** |
| `menu.js` | dropdown behaviour, shared |
| `notes.js` | places footnote echoes in an article's left margin |
| `images/` | photos used in pieces |
| `blobs.js` | background blob field (`mountBlobField`), for pages where blobs are scenery |
| `index.html` | hero, bio, and all eight thought overlays (its blobs are interactive, so it keeps its own engine) |
| `reading.html`, `writing.html`, `cooking.html`, `projects.html` | standalone pages built on the shared files |
| `liebestraum.html`, `man-on-the-bus.html`, `unfinished-things.html`, `simmering-questions.html` | pieces; any works as the template to copy |

Fonts are self-hosted in `fonts/`. Faces are set only through two tokens in
`site.css`, `--serif` (Instrument Serif, regular + italic only, no bold) and
`--sans` (Libre Franklin, a variable font covering weights 100 to 900, plus italic). Never write a family name into a page; use the token.

The nav lives in `site.css` rather than being copied per page so the hamburger
lands in the same spot everywhere. `.back` is drawn to the hamburger's own
geometry so the two top corners balance: the same 4px padding around a 26 x 16
mark, a 2px stroke matching the bar thickness, the same full-strength ink, and
the same 50px from its edge. Sized as a small icon beside a text label it read
as an afterthought next to the much heavier bars.

**Type scale** — also in `site.css`, taken from `writing.html`. A page sets
layout, never sizes, so a new page can't invent its own:

| token | use | value |
|---|---|---|
| `--fs-title` | page heading (`.page h1`) | `clamp(56px, 8vw, 96px)` |
| `--fs-title-sm` | article heading (`.article h1`) | `clamp(38px, 5.4vw, 66px)` |
| `--fs-lead` | section headings, standfirsts (`.section-title`) | `clamp(22px, 2.8vw, 30px)` |
| `--fs-body` | lists and running text | `clamp(15px, 1.8vw, 18px)` |
| `--fs-prose` | long-form article text | `clamp(15px, 1.15vw, 16px)` |
| `--fs-small` | labels and captions | `12px` |

Measures are in `em` (e.g. the reading standfirst's `max-width: 27em`) so the
line count holds as a size clamps. Note the sans used to fall back to Arial Narrow, so `--fs-body` read smaller in
it than in the serif. Libre Franklin is wider, so that difference is gone.

Serve locally — don't open via `file://`, the fonts won't load:

```bash
python3 -m http.server 3000
```

---

## Publishing

Live at **https://alicecai28.github.io/personal-site/**, served by GitHub
Pages from the `main` branch root of `alicecai28/personal-site`.

To publish a change, commit and push — Pages rebuilds on its own, usually
within a minute:

```bash
git add -A && git commit -m "what changed" && git push
```

Two things that make this work, worth not breaking:

- **Every path in the site is relative** (`writing.html`, `images/…`,
  `site.css`) — never `/writing.html`. The site lives in a `/personal-site/`
  subpath, so a leading slash would resolve to the domain root and 404.
  Keep it that way unless the site moves to its own domain.
- The **fonts are self-hosted and OFL-licensed**, so `fonts/OFL-InstrumentSerif.txt` and `fonts/OFL-LibreFranklin.txt` ship
  with them. Redistributing the font files without it is a licence breach;
  it isn't optional decoration.

Commits are authored as `246127850+alicecai28@users.noreply.github.com`
(repo-local `git config user.email`), which keeps the real address out of
public commit metadata. `gh` holds the credentials in the macOS keyring.

---

## Structure

**Landing page** — full-viewport hero with 8 drifting blobs, each labelled with a
thought. Below it, the bio section. Hamburger menu top-right.

**Thought pages** — clicking a blob expands it into a full-screen page. No
navigation; it's an overlay on the same document, with the URL set to `#slug`.

| blob | slug | colour | page contents |
|---|---|---|---|
| progress studies | `progress-studies` | red | 6 connectors |
| ai safety | `ai-safety` | navy | 6 connectors + dotted circle |
| feedback | `feedback` | blue | 5 connectors + spiral |
| absurdism | `absurdism` | red | 6 straight connectors |
| learning pains | `learning-pains` | yellow | spiral backdrop only |
| love? | `love` | pink | 3 connectors |
| good questions | `good-questions` | blue | 6 connectors, one long arc |
| strategy | `strategy` | purple | dotted circle + wave |

Palette (exact): `#d14a38` red · `#7798be` blue · `#e06188` pink · `#ffb927`
yellow · `#184762` navy · `#ab88b2` purple. Background cream `#F5EEE4`.

---

## Blob motion

Positions come from **fixed parametric paths**, not a physics simulation. This was
deliberate: a force-based version stuck in corners (two boundary forces cancelling
a blob's heading) and clumped. Each blob sums two sines per axis at an irrational
frequency ratio, so the path is smooth, bounded, and never retraces itself.

Key properties, all verified by simulating 10 minutes of motion:

- **Amplitude and frequency are independent knobs.** `RX`/`RY` set how far a blob
  ranges (and so how close two can get); `BASE_RATE` sets only speed.
- **A circular drift underlies the wander.** Summed sines stall whenever both
  axes' velocities cross zero together, and scaling speed up just produces faster
  stalls. A circle is the one closed path with constant speed, so it puts a floor
  under how slow a blob can get.
- **Anchors resolve from the live viewport** (`resolveAnchors`), pulled inward by
  each path's own stray budget. Hardcoded fractions that are safe on a laptop push
  blobs into the edges on a phone.
- Shape is **fully decoupled from movement** — coupling them meant every direction
  change was also a shape change, which read as flinching.

Blob outlines are **SVG paths, not `border-radius`** — border-radius only rounds a
rectangle's corners, so it can only ever produce convex shapes. The concave dents
come from control points at deliberately spread radii (shuffled so every blob has
both deep and shallow points).

---

## Thought transition

Two phases: the blob **collapses into an oval** on hover, then that oval
**inflates to flood the screen** on click. Closing reverses it, landing directly on
the blob's real shape and resting opacity.

Things that were fixed and are easy to reintroduce:

- The overlay is `position: fixed` (viewport space) but blobs live in the hero
  (document space). Convert via the hero's live rect, or it jumps by `scrollY`.
- The angle is **held, not unwound** — driving it to zero made blobs spin up to
  280° on click.
- `.blob` is an `<svg>`; `offsetWidth`/`offsetHeight` don't exist on SVG elements
  and silently yield `NaN`. Read size from computed style.
- Nothing paints until the first animation frame, which never arrives in a
  background tab — the layout is rendered once synchronously at load.
- The page's own contents fade out; there is **no cream overlay sheet**. Two
  translucent layers stacked over the hero produced a murky wash.

---

## Mind-map conventions

Applies to every thought page. `mountMindmap(frame, links, opts)`.

- **Frame** is a fixed aspect box; each page sets its own via inline
  `aspect-ratio`. Positions are percentages of it.
- **`is-left`** anchors a node by its left edge rather than its centre, so a label
  and the wider note beneath it share a margin. `left:` is then the left edge;
  `top:` is still the vertical centre.
- **20px** between every label and its note. (Exception: a single short line under
  a wide label wants ~14px — it reads as further away at the same measure.)
- **Line breaks are explicit `<br>`**, matching each reference rather than relying
  on the measure.
- **Connector tuple**: `[from, fromSide, to, toSide, dotted, bow]`.
  - Sides: `left · right · top · bottom · topleft · topright · bottomleft · bottomright`
  - Either endpoint may be `{x, y}` in frame fractions instead of a node id, for
    lines that stop in open space.
  - `bow` is a **fraction of frame width**, not pixels, so curvature holds at any
    screen size. Sign sets which side of the chord it bulges.
- **`opts.decor`** — background shapes that connect nothing: `spiral`, `circle`,
  `wave`. All geometry in frame fractions. `dots: true` adds endpoint dots.
- **Dotted decor reveals through an animated mask.** The draw-on animation works by
  writing `stroke-dasharray`, which is the same property holding the dot pattern —
  so a dotted shape can't stroke itself on directly. The mask's own path must be
  styled **inline**, not with `setAttribute`: it sits inside `.mm-lines`, so the
  connector rule matches it, and any CSS declaration outranks a presentation
  attribute. A mask stroked in the tint instead of white masks by that colour's
  luminance and washes the shape out to pale grey.
- **Reveal order is derived**, not hand-written: nodes appear in document order and
  each connector strokes on once both its endpoints exist.
- Reveal mode is switchable for comparison: `?reveal=trace` (default) `| settle | focus`.
- Below 760px the diagram linearises into an indented outline.

---

## Adding a piece of writing

Edit the `WORKS` array at the bottom of `writing.html` — one line per piece:

```js
{ meta: '8.3.26', title: 'Simmering Questions', href: 'https://…' },
```

`meta` is the small top-left label (a publication or a date), `href` is
optional, and an external one opens in a new tab. Order in the array is order
on the page; the layout needs no attention.

Cards are a grid of `repeat(auto-fit, 148px)` capped by a max-width of five
columns, so they fill left to right and wrap after the fifth. **auto-fit, not
auto-fill** — with fewer than five pieces the empty tracks collapse and a short
row stays centred, rather than being shoved left by columns holding nothing.

For a piece with its own page, copy `liebestraum.html`, swap the `<h1>` and the
paragraphs, and point the card's `href` at it. The article styles all live in
`site.css` under `.article`, so a piece file is boilerplate plus prose:

- `.prose` sets the sans at `--fs-prose` on a **`max-width` in `em`** — one
  number, and the line length holds constant as the type clamps. Currently
  `38em`, about 100 characters at every width down to 760px. Lower it to widen
  the side margins.
- Paragraphs are separated by one blank line; `<hr>` draws the em-dash section
  break, its margin collapsing with the paragraph's, so the `hr` margin alone
  is the whole gap. `<blockquote>` indents an extract on both sides — no rule,
  no quote marks, just the inset. `<figure><img>` runs the column's full width,
  and `<ol>` is indented to match.
- **Footnotes** are written once, in the `<ol>` inside `<footer class="footnotes">`
  at the end of `<main>`, and echoed into the left margin by `notes.js`:

  ```html
  …don’t know?<sup id="fnref1"><a href="#fn1">1</a></sup><span
    class="sidenote" data-for="fnref1" data-note="fn1" aria-hidden="true"></span>
  ```

  The echo span is **left empty on purpose** — `notes.js` fills it from the
  `<li>` named by `data-note`. Typing the text a second time in the markup lets
  the margin copy drift from the real footnote, which is exactly what happened
  once.

  The echo's vertical position has to be measured. CSS can put it out in the
  margin (absolute against the paragraph) or align it to the citing line
  (absolute against an inline anchor) — not both, since those need different
  containing blocks. So `notes.js` reads the `<sup>`'s `offsetTop`, which is
  relative to the paragraph precisely because the paragraph is positioned.
  Hidden below 1000px, where the margin is too narrow to hold it.
- **No hamburger on a piece page.** A piece is a dead end by design: back to
  the writing index is the only way onward, so don't copy the `<nav>` block or
  `menu.js` into one.
- Back on a piece page goes to `writing.html`, not `index.html`, and carries
  `is-sticky` so it stays put while reading. That reverts to `absolute` below
  740px: the centred column reaches back under the arrow around 720px, and a
  pinned one would sit on top of the prose. **If the measure changes, recheck
  that breakpoint** — a wider column crosses under the arrow at a wider
  viewport.
- Titles use `--fs-title-sm`, a step down from the section pages — a piece's
  title is a sentence rather than a single word.

---

## Adding a dinner menu

Drop the image in `images/` and add a line to the `MENUS` array at the bottom
of `cooking.html`. `alt` should say what the menu actually served — the
drawings carry all of their own text, so an empty alt would lose the whole
page for anyone not seeing them.

Menus are a **flex row set to a common height**, not a grid of fixed columns.
Artwork arrives at whatever proportions it was drawn at; matching heights
lines the tops and bottoms up while letting each keep its own width, so a
differently-shaped menu joins the row without being cropped to fit.

The originals are letter-size **2-up print sheets** — two identical copies of
one menu side by side — so a new one needs cropping before it goes in:

1. Find the artwork's bounding box in the left copy. Cap the search short of
   the gutter, but **not so short that it cuts the drawing** — the spring
   menu's "radicchio" label runs out to x=1596 on a 3300px sheet, and a 1560px
   cap silently clipped it. Verify by looking at the export, not the numbers.
2. Centre it on a canvas of the target ratio, filled with the paper colour
   sampled from just outside the artwork. **Pad, never crop** — these are line
   drawings whose labels run right to the edge.
3. Export at a common height (1100px), which is what makes the row align.

June is the exception: its stripes bleed to the sheet edge, so it can't be
matted and is cropped instead — a full panel wide, centred vertically on the
yellow card.

Each menu gets a thin `1.2px solid var(--dark)` border — the two EA menus are
drawn on white paper, which otherwise dissolves into the cream page with no
edge at all; June doesn't need it but is no worse for having it. A menu image
is wrapped in an `<a>` to its own detail page (below); until that page exists,
give it `href: '#'`.

Hover dims and desaturates the artwork (`grayscale(0.8) brightness(0.9)`) as
the click affordance — these are ink drawings with no background a tint could
show against, so the "greyed out" cue the writing cards give with a
background wash has to be carried by the ink itself instead.

---

## Adding a dinner detail page

The page a menu on `cooking.html` links to — `ea-dinner-spring-26.html` and
`june-dinner-26.html` are built so far, either is the template to copy for the
next one. Shared styles live in `site.css` under `.dinner`, the same way
`.article` backs the writing pieces: a page file is boilerplate plus its own
menu image and reflections.

**Include every photo in the dinner's Drive folder — don't curate.** First
pass on June picked 6 of its 9 and dropped what looked like duplicates; asked
to redo with all of them. Order is still worth doing (June's 9 run roughly
place setting → starters → salad → main → dessert → everyone at the table),
but which photos make the page is not a call to make unasked.

- **Two columns, not a measure.** Unlike an article, there's nothing here that
  wants to be read as continuous prose — the menu drawing and the reflections
  list are each read top to bottom on their own, so they sit side by side in
  a grid (`.dinner-grid`) rather than one column being derived from the
  other's width.
- The menu image gets the same `1.2px solid var(--dark)` border as its
  thumbnail on `cooking.html` — carried through so the two feel like the same
  object at two sizes, not a card that opens into unrelated artwork.
- Both headings (`menu`, `reflections`) come from one rule,
  `.dinner-grid > section > h2`, so they can't drift apart. They did once:
  the sans for the reflections' body copy was set on `.dinner-reflections`
  itself, so its `<h2>` inherited it too, while `menu`'s heading — no
  font-family on its own section — stayed in the page serif. Fixed by moving
  that font-family down to `.reflect-group`, which wraps only the lists, not
  the heading.
- Reflections are two labelled groups, `skills gained` and `lessons learned`
  (`.reflect-group` / `.reflect-label`), each a plain bulleted list. More
  groups can be added the same way if a future dinner has different
  categories to reflect in.
- Title uses `--fs-title-sm`, same reasoning as a writing piece: a dinner's
  name is a phrase, not a single word, so the section-page size overshoots.
- **No hamburger**, same reasoning as a writing piece: back goes to
  `cooking.html`, and that's the only way onward.
- **Back is `is-sticky is-wide`, not plain `is-sticky`.** `.is-wide` is a
  second breakpoint (site.css, 1240px) on top of the site's usual one: this
  page's grid runs flush against the page's own padding rather than sitting
  in a narrow centred measure, so the pinned arrow only clears it once the
  viewport is wide enough to give the grid real margin on both sides — see
  the comment above that rule for the arithmetic. Below 1240px it scrolls
  away with the page instead.
- Below 760px the grid collapses to one column, menu first (it's the subject
  of the reflections, so it reads before them).
- **Photos** are a masonry wall (`.photo-gallery`, CSS `columns`), not a
  flex row of matched heights like the menus on `cooking.html` — photos from
  a dinner arrive at whatever crop they were shot in, and forcing a common
  height would mean cropping every one to fit. `columns` lets each keep its
  own ratio and packs them in DOM order; `break-inside: avoid` on the `img`
  stops one from being split across two columns. Same `1.2px solid
  var(--dark)` border as everything else on the page. One column below
  560px.
- Photos on Drive live under **`website photos/<dinner name>/`** — a
  subfolder per dinner, so June and summer already have theirs waiting.
  Camera photos come in with EXIF orientation set rather than the pixels
  actually rotated; `ImageOps.exif_transpose` before resizing, or the crop
  comes out sideways.

---

## Menu hover underline

The underline has to do two things a single element can't: **break around
descenders** and **sweep in from the right**. Skip-ink only comes from a real
`text-decoration`, and a decoration can't be wiped on.

So each menu item carries a second copy of its word, stacked exactly over the
first, glyphs painted `transparent` but `text-decoration-color` solid — and that
copy is revealed with `clip-path`. The copy is a real `<span aria-hidden>`, not a
pseudo-element: pseudo content is announced by most screen readers, which would
make every item read twice.

`text-underline-offset` must keep the rule **high enough to cross** the
descenders. A line sitting below them has nothing to skip and draws unbroken.

---

## Open items

- `projects.html` is a **placeholder** — the page shell and nav are real, the
  content is the words "coming soon". It carries a `min-height: 78vh` that
  the other section pages don't need: the title sits at the same 120px as
  everywhere else, and the min-height keeps the space under it reading as
  room left for something rather than a page whose contents failed to load.
  Both go when there's real content.
- On `cooking.html` the menus are shown at ~380px tall, where the smaller
  labels ("micro-greens", "pine nuts") are legible only as marks — each now
  links through to a full-size detail page. All three dinners have one:
  `ea-dinner-spring-26.html`, `june-dinner-26.html`,
  `ea-dinner-summer-26.html`.
- The bio's social row is LinkedIn and Substack only — the Instagram icon was
  removed rather than given a URL. No `href="#"` remains anywhere on the site.
- Two possible typos carried over verbatim from the reading mockup:
  "simone de beauvior" and "a woman of no important".
- Verification caveat: the preview pane renders at a scale it doesn't report and
  delivers no animation frames, so layout was checked by measuring the DOM rather
  than trusting screenshots.
