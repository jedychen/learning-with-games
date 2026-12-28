# Fonts for the design games

Cut-down copies of open-licence fonts, packed into a game's page by its build. All are under the SIL Open Font License; the licence texts are in `licences/`.

| Key | Made from | Used as |
|---|---|---|
| `grot` | Inter | neo-grotesque sans |
| `geo` | Jost | geometric sans |
| `hum` | Cabin | humanist sans |
| `old` | EB Garamond, regular and italic | old-style serif |
| `trans` | Libre Baskerville | transitional serif |
| `didone` | Bodoni Moda | modern serif |
| `slab` | Rokkitt | slab serif |
| `mono` | IBM Plex Mono, regular and medium | monospaced |
| `cond` | League Gothic | condensed display |
| `script` | Pinyon Script | script |

- `fonts.js` gives a build script the `@font-face` rules and the family names.
- `metrics.json` holds each font's measured heights and letter widths, as parts of the type size.
- `cut.py <folder of original fonts> <output folder>` makes the copies. It needs `fonttools` and `brotli`.
