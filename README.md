# alice cai

Source for my personal site.

Static HTML, CSS, and vanilla JavaScript — no build step, no dependencies.
Every page is served exactly as it sits in this repo.

## Running it locally

The fonts are self-hosted, so they won't load over `file://`. Serve the
folder instead:

```bash
python3 -m http.server 3000
```

Then open <http://localhost:3000>.

## Layout

| | |
|---|---|
| `index.html` | landing page — drifting blobs, each opening a thought |
| `writing.html` | index of pieces, each linking to its own page |
| `reading.html` | running list of texts |
| `cooking.html` | dinner party menus, each linking to a writeup |
| `projects.html` | placeholder |
| `site.css` | type scale, palette, nav, and shared page templates |
| `blobs.js`, `menu.js`, `notes.js` | background blob field, dropdown, margin footnotes |

`NOTES.md` documents the conventions and the reasoning behind them.

## Credits

Set in [Instrument Serif](https://github.com/Instrument/instrument-serif) and
[Libre Franklin](https://github.com/googlefonts/Libre-Franklin), both used under the
SIL Open Font License 1.1 (`fonts/OFL-InstrumentSerif.txt`, `fonts/OFL-LibreFranklin.txt`).
