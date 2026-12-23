# Learning with Games · 边玩边学

Small bilingual (English / 中文) games for learning a subject from scratch. Each game is one self-contained `index.html` that opens with a double click.

| Folder | Game | Subject |
|---|---|---|
| `learning-stock/` | Turning Point · 拐点 | Reading price charts: MACD, RSI, ATR, volume, large orders, chart patterns |
| `learning-graphic-design/` | Good Eye · 好眼力 | Graphic design: design history, Swiss style, grid systems, colour theory |
| `learning-philosophy/` | Think Again · 三思 | Philosophy, East and West, ancient and modern |
| `learning-linear-algebra/` | Square One · 从一格开始 | Linear algebra you can see: vectors, matrices, determinants, equations, eigenvectors |

`index.html` at the top is the home page and the progress dashboard: one overall ring, a bar for each game, and on each card the percentage, the rank and when it was last played. It passes its language on (`?lang=en` or `?lang=zh`). Each game's top bar has an "All games" button that goes back to it (`../index.html`, in the game's current language), so the games expect to sit in a folder next to the home page. Each game has its own README, sources in `src/`, a build script and tests.

## Progress

Every game saves its own progress in the browser and also writes one small shared record that the home page reads:

```js
localStorage['lwg:<folder>'] = { v: 1, pct: 0.42, parts: [[['Label', '标签'], done, outOf], ...], rank: ['Name', '名称'], xp: 120, at: 1766400000000 }
```

`pct` is the average of the three parts, `at` is the time of the last change (0 means not started). The record is written by `share()` in each game's `src/app.js`, on every save and when the game opens. Progress stays in the browser it was made in: another browser or another device starts from zero, and Reset in a game's Settings clears that game's record too. A game that was last played before this record existed shows as not started until it is opened once.

## Deploy

```bash
./deploy.sh
```

Rebuilds each game, then uploads the home page and each game's `index.html` to the portfolio web server, into `/var/www/jedychen/learning/`. It asks for the server password once.

The server address is not in this repository. `deploy.sh` reads it from `deploy.local`, a one-line file next to it that git ignores: `SERVER="user@host"`.

- Home page: https://jedychen.com/learning/index.html
- A game: https://jedychen.com/learning/learning-stock/index.html

```bash
./deploy.sh --dry-run
```

Rebuilds, then lists what would be uploaded without changing the server.

```bash
./deploy.sh --no-build
```

Uploads the `index.html` files as they are.

Only the `index.html` files are uploaded. Sources, tests, market data and scripts stay on this machine. The portfolio's own `deploy.sh` (in `portfolio-v3-nuxt4`) excludes `/learning/`, so deploying the portfolio does not delete the games.

One feature does not work on the web server: "check one stock today" in Turning Point needs the local helper (`python3 learning-stock/scripts/serve.py 4188`), because it fetches fresh quotes. Online, the game shows that feature as unavailable; everything else works.

## Add a game

1. Put its folder next to the others, named `learning-<subject>`, with an `index.html` inside (and `scripts/build.js` if it has a build step). `deploy.sh` picks it up by name.
2. Add one entry to the `GAMES` list in the top-level `index.html`, and a small drawing for it in `ART`.
3. Make it write the shared progress record `lwg:learning-<subject>` (see Progress above), so the dashboard shows it, and give it an "All games" link to `../index.html?lang=`.
4. Give it its own look. Every game here has a visual identity that fits its subject; the home page draws each card in that game's style.
