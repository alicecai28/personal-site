# alice cai — site notes

No build step; every page is plain HTML served as-is.

| file | holds |
|---|---|
| `site.css` | type, palette, home blob, breadcrumbs, section frame, blob layer — **shared by every page** |
| `frame.js` | section pages: draws the frame and runs the card drawer |
| `notes.js` | places footnote echoes in a piece's margin |
| `piece.js` | piece, reading and dinner pages: the scroll indicator, edge fades, wheel and keys |
| `projects.js` | Opens the big pictures on the projects page (theory of change) |
| `dinner.js` | dinner pages: the large photo viewer |
| `images/` | photos used in pieces |
| `blobs.js` | background blob field (`mountBlobField`), for pages where blobs are scenery |
| `index.html` | hero, bio, and all eight thought overlays (its blobs are interactive, so it keeps its own engine) |
| `reading.html`, `writing.html`, `cooking.html`, `projects.html` | section pages in the frame design (see Structure) |
| `liebestraum.html`, `man-on-the-bus.html`, `unfinished-things.html`, `simmering-questions.html` | pieces; any works as the template to copy |

Fonts are self-hosted in `fonts/`. Faces are set only through two tokens in
`site.css`, `--serif` (Instrument Serif, regular + italic only, no bold) and
`--sans` (Libre Franklin, a variable font covering weights 100 to 900, plus italic). Never write a family name into a page; use the token.
Every page preloads the three faces it uses most (serif regular and italic, sans
regular) with `<link rel="preload">` in its `<head>`, and the `@font-face` rules use
`font-display: block`. Together they stop text drawing in a stand-in font and then
visibly shrinking when the real one arrives. A new page needs the same three
preload lines.

There is no hamburger menu (removed December 2026): the home page's own text
menu ("I've done some: …") is the way into each section. Section pages lead
home two ways: `.home-blob` in the top-left corner (a see-through blob that
changes shape and colour, with "AC" on top in a darker shade of the same
colour; it's on every page, including the landing page, where on an open
thought it closes the thought) and a breadcrumb, "Alice Cai /"
in `.crumb` in front of the h1. Piece and dinner pages use the same frame,
with "Alice Cai / Writing /" (or Cooking) in front of the full title, each part a
link. There is no back arrow any more.
The blob's animation runs off the clock (a one-line script in every page's
`<head>` sets `--blob-t9` / `--blob-t16`), so it carries on from page to page
instead of restarting. The current page in the section menu is upright, not
italic, so the menu text doesn't shift between pages.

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

**Landing page**: one screen, no scrolling. The 8 drifting blobs live inside
a thin ink frame (the `#hero` box). The name and the page menu ("I've done
some: writing / reading / …") are set into the frame's top edge, the figure
label sits just inside the box under the name, and the bio (ending with the
contact line) straddles its left side, with the icons under the box (the last
one's right edge on the frame's).

- The frame is **not a CSS border**. `drawFrame()` at the bottom of
  `index.html` draws it as SVG segments and cuts each edge 12px short of any
  `.home-text` block crossing it, so lines stop around the words with nothing
  painted behind them. Add a new text block with class `home-text` and the
  frame breaks around it automatically.
- Everything is placed in vw/vh so the composition scales as one piece. Below
  860px it stacks in reading order and the frame becomes a plain border.
- Earlier layout options (split columns, corners, other frames) are kept in the
  private "Home page layouts" artifact:
  https://claude.ai/artifact/ETM2iXvwnftGW7FK8EWuHY

**Section pages** (writing, reading, cooking, projects) use the same frame
as the landing page, at the same 12vh–88vh, with the blobs inside the box.
"Alice Cai / Writing" sits in the top-left edge (the name links home), the
"I've done some: …" menu in the top-right edge with the current page greyed,
and a figure label just inside under the title (fig. 2–5, continuing from the
landing page's fig. 1). Shared styles are under "Section frame" in
`site.css`; `frame.js` draws the frame, cutting it around every `.sf-txt`.
Below 860px the pages stack and the box becomes a plain border.

- **Writing and projects**: cards on the left; clicking one opens its
  `.sf-item` in a drawer over the right of the box (`aria-controls` links a
  card to its item). The open item goes in the address (`writing.html#man-on-the-bus`),
  so a link can open a specific one, and each piece's breadcrumb links back
  to its own card. On arrival a wide screen opens the item marked
  `data-default` if there is one. Neither writing nor projects has one, so
  both arrive with the drawer shut. On projects the subheading is the company,
  tucked close under the title, with the date a little further down (`<p class="meta"><span>…</span><span>…</span></p>`).
  Photos go above the description in a `.pj-shots` block: the first image
  (class `pj-cover`, e.g. a report's title page) large on the left and the
  next four in a 2×2 grid beside it (`images/<project-id>-1.jpg` …).
  A single picture uses `<img class="pj-slide">` instead (Kaya Guides' slide).
  Three landscape photos: `pj-shots pj-shots-3`, one large and two stacked (UChicago EA).
  A "See full …" link that opens a big picture over the box is a
  `<button class="pj-link" data-opens="<id>">` pointing at a `.pj-toc` block
  after the drawer (projects.js opens and closes it). Kaya Guides' theory of
  change has `.pj-spot` circles placed in % over the picture's numbers, each
  followed by its `.pj-note`; add `up` to a note that should open upwards.
  On a phone the picture is 900px wide and pans sideways. A phone opens nothing. Esc or the × shuts it.
- **Reading**: the caption and the asterisked intro on the left, the list
  scrolling inside the box on the right (one title per line).
- **Cooking**: the three menus centred in the box, each linking to its dinner
  page.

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

**Closing pulls the thought back in** (`pullIn` in `index.html`, chosen from the
"Closing a thought" mockups as version 10.2). Every word of the title and body, and
each diagram `svg`, is pulled into the blob over 1.5s: blurring as it goes,
shifting to the blob's resting colour, and landing slightly scattered so it all
piles up as one soft smudge. The page shrinks back in step with the words (same
easing, a constant speed-up from a moving start), with extra blur on its edge so it
never shows as a hard line. The home page only fades back in during the last third.
Opening is see-through too: the swelling bubble gets the same extra edge blur, and
the home page stays visible through it until it's about halfway open. The close ×
sits at 17vh / 13vw in the thought's own colour, and grows slightly on hover
(it never turns).
Nearer words set off later, so everything lands at once. With reduced motion turned
on, the old quick close runs instead.

- Kept smooth on purpose: each word is its own GPU layer (`will-change` on the word
  spans, never on letters), and the colour shift, which needs repainting, is over
  in the first 550ms. Animating colour or blur on whole blocks lagged.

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

In `writing.html`, add a card to `.sf-cards` and a matching `<article
class="sf-item">` to the drawer, with the same id in the card's
`aria-controls` and the article's `id`. Copy an existing pair: the card holds
the small label (publication or date) and the title; the article holds the
title, the full date, an opening excerpt in `.excerpt`, and a "Read the full
piece" link. Order in the markup is order on the page. The writing page opens
with the drawer shut; adding `data-default` to an article would open it on arrival.

Cards are a grid of `repeat(auto-fill, var(--card-w))`, so they fill the left
column and wrap on their own.

For a piece with its own page, copy `liebestraum.html` and change four things:
the title (in `<title>`, the frame `<h1>` after "Alice Cai / Writing /", the
`.pc-side-title` and the `.pc-scroll` aria-label), the date in `.pc-meta`, the
`writing.html#<id>` link in the breadcrumb, and the prose inside `.prose`. Then
link to it from the drawer item.

Piece pages use the section frame ("Piece pages" in `site.css`, and `piece.js`):

- The full title sits in the frame line after "Alice Cai / Writing /", with no menu.
  Inside the box, the left column is just the title and the date; the essay
  scrolls on its own in `.pc-scroll` to the right, in the sans at
  `clamp(12.5px, 0.88vw, 14px)`, line-height 1.55. The text runs nearly to the scroll line, with 13em kept
  free on its right for margin notes.
- The scroll area starts a little below the sidebar's title and stops clear of
  the box's bottom line. Each piece has its own pair of background blobs.
  The text fades only at an edge with more text beyond it: `piece.js` toggles
  `has-above` / `has-below`, so the first line is never faded on arrival, nor
  the last once you reach it.
- The browser's scrollbar is hidden; the indicator is `.pc-rail`, a faint
  hairline with a small dark pill sized to how much of the piece is showing
  (version S2 of the mockups), held in from the box lines. Click or drag along
  it to jump. A wheel anywhere on the page scrolls the essay, and the essay
  has focus on load so the arrow and space keys work straight away.
- Below 860px the frame goes and the page scrolls like a normal article.
- `reading.html` borrows the same scroll: its `.sf-list` also has `pc-scroll`,
  a `.pc-rail`, and loads `piece.js`, and the list uses the essay's text size.
- The prose still uses the `.article` rules below (quotes, lists, footnotes);
  `.sf-piece` only overrides size, spacing and the margin notes.
- `<hr>` is a centred "-" section break.
- **Footnotes** are written once, in the `<ol>` inside `<footer class="footnotes">`
  at the end of the article, and echoed into the margin by `notes.js`:

  ```html
  …don’t know?<sup id="fnref1"><a href="#fn1">1</a></sup><span
    class="sidenote" data-for="fnref1" data-note="fn1" aria-hidden="true"></span>
  ```

  The echo span is **left empty on purpose**: `notes.js` fills it from the
  `<li>` named by `data-note`. Typing the text a second time in the markup lets
  the margin copy drift from the real footnote, which is exactly what happened
  once.

  The echo's vertical position has to be measured. CSS can put it in the
  margin (absolute against the paragraph) or line it up with the citing line
  (absolute against an inline anchor), but not both, since those need different
  containing blocks. So `notes.js` reads the `<sup>`'s `offsetTop`, which is
  relative to the paragraph precisely because the paragraph is positioned.
  On piece pages the echo sits to the **right** of the text (the left is the
  sidebar) and is hidden below 1100px, where the text takes that room back; the footnote at the end still carries it.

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

Below 860px (half a laptop screen and phones) the row becomes a single column,
one larger menu at a time. Above that each menu gets a third of the row, so
the three shrink together and always keep some room from the box's lines.
Menus don't move on hover: they grey a little on hover and more while pressed.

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

The page a menu on `cooking.html` links to. Copy any of the three
(`ea-dinner-spring-26.html`, `june-dinner-26.html`, `ea-dinner-summer-26.html`)
and change the title (in `<title>`, the frame `<h1>` after "Alice Cai / Cooking /",
the `.dn-title` line and the `.dn-wrap` aria-label), the menu `<img>`, the reflection groups, and
the photos. Styles are under "Dinner pages" in `site.css`; the page loads
`piece.js` (scrolling and the hairline) and `dinner.js` (the photo viewer).

**Include every photo in the dinner's Drive folder — don't curate.** First
pass on June picked 6 of its 9 and dropped what looked like duplicates; asked
to redo with all of them. Order is still worth doing (June's 9 run roughly
place setting → starters → salad → main → dessert → everyone at the table),
but which photos make the page is not a call to make unasked.

- **Three columns in the box** ("D3" of the cooking mockups), under the
  title, which has a grid row of its own so the reflections and photos line
  up with the top of the menu: the drawn menu, `--menu-w` = `clamp(220px, 21vw, 340px)` wide; the
  reflections, up to 24em wide (30em once the photos move below); and the
  photos in two columns, each kept narrower than the menu, which
  scroll on their own with the hairline. The text is a fixed 13px.
- **Below 1320px** the photos move underneath the menu and reflections, three
  across, and the whole box scrolls instead. Below 860px everything stacks
  and the page scrolls. Which element scrolls is down to CSS: both
  `.dn-wrap` and `.dn-photos` carry `.dn-scroll`, and `piece.js` follows
  whichever one is scrollable at the current width.
- Each photo is a `<button class="dn-photo">` around its `<img>`, inside
  `.dn-photo-cols`. The columns sit on that inner wrapper, not the scroller:
  CSS columns on an element with a fixed height spill extra photos sideways
  into new columns instead of scrolling down.
- Click a photo and `dinner.js` shows it large over the box, under the frame
  and title so the breadcrumb stays visible. Arrows or ← → step through,
  Esc / × / a click outside closes it, and focus returns to the photo.
- Reflections are labelled groups (`.reflect-group` / `.reflect-label`), each
  a plain list with "-" bullets. The labels are the same sans and size as the
  lists, just heavier. More groups can be added the same way.
- The menu image keeps the `1.2px solid var(--dark)` border of its thumbnail
  on `cooking.html`, so the two read as the same object at two sizes.
- Photos are a masonry wall (CSS `columns`), so each keeps its own crop.
- Photos on Drive live under **`website photos/<dinner name>/`** — a
  subfolder per dinner. Camera photos come in with EXIF orientation set
  rather than the pixels actually rotated; `ImageOps.exif_transpose` before
  resizing, or the crop comes out sideways.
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

- On `projects.html` only the LA DPH report has a description; the other
  three say "More on this soon." The report's cover and sample pages (from
  the Canva mockup) aren't on the page yet: no image files for them.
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
