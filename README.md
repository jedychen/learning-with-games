# Learning with Games · 边玩边学

Small bilingual (English / 中文) games for learning a subject from scratch. Each game is one self-contained `index.html` that opens with a double click.

| Folder | Game | Subject |
|---|---|---|
| `learning-stock/` | Turning Point · 拐点 | Reading price charts: MACD, RSI, ATR, volume, large orders, chart patterns |
| `learning-graphic-design/` | Good Eye · 好眼力 | Graphic design: design history, Swiss style, grid systems, colour theory |
| `learning-philosophy/` | Think Again · 三思 | Philosophy, East and West, ancient and modern |
| `learning-linear-algebra/` | Square One · 从一格开始 | Linear algebra you can see: vectors, matrices, determinants, equations, eigenvectors |
| `learning-parenting/` | Little by Little · 慢慢长大 | Raising a child from birth to five, body and mind: feeding, sleep, growth, safety, language, play, feelings. Filled in for 8 months to 2 years |
| `learning-logo-design/` | Make Your Mark · 金字招牌 | Logo and brand design: what makes a mark work, form, lettering, colour, the logo family, then strategy, the identity system, applying it and protecting it. Ends in a brand book of your own |
| `learning-gym/` | Show Up · 练起来 | A training tool that teaches as you use it: a plan from your own starting point, goals, days and equipment, a session timer, 32 movements as animated figures with their common mistakes, what to do after a break, and 14 short lessons with sources |

`index.html` at the top is the home page and the progress dashboard: one overall ring, a bar for each game, and on each card the percentage, the rank and when it was last played. It passes its language on (`?lang=en` or `?lang=zh`). Each game's top bar has an "All games" button at its top left that goes back to it (`../index.html`, in the game's current language), so the games expect to sit in a folder next to the home page. Each game has its own README, sources in `src/`, a build script and tests.

## Progress

Every game saves its own progress in the browser and also writes one small shared record that the home page reads:

```js
localStorage['lwg:<folder>'] = { v: 1, pct: 0.42, parts: [[['Label', '标签'], done, outOf], ...], rank: ['Name', '名称'], xp: 120, at: 1766400000000 }
```

`pct` is the average of the three parts, `at` is the time of the last change (0 means not started). The record is written by `share()` in each game's `src/app.js`, on every save and when the game opens. Progress stays in the browser it was made in: another browser or another device starts from zero unless a progress code is carried over (see below), and Reset in a game's Settings clears that game's record too. A game that was last played before this record existed shows as not started until it is opened once.

## Progress code

Without an account, progress lives in one browser. A progress code carries it to another browser, phone or computer, with no account and no server. The window offers it three ways, simplest first:

- **A QR picture** to scan with the other device's camera. It holds a link to the same page with the code after the `#` of the address, the part a browser never sends to a server. A picture holds up to 1952 characters; past that the window says to use the link.
- **A link** ("Copy link", and "Send link" where the device has a share sheet). Opening it shows the window by itself, which says what the link holds and asks before anything is replaced. The code is taken out of the address at once.
- **The bare code** ("Use a code instead"), to copy on one device and paste on the other. The paste box takes a link as well.

- **In a game** (Settings, "Move progress to another device") the code is that game's alone. It holds only that game, and a code entered there replaces only that game. A code made in another game is refused with a line saying which game it belongs to.
- **On the home page** ("Move progress to another device") one code holds every game that has been started, and entering it replaces each game the code holds. Games the code does not hold are left alone.

A code looks like `LWG1-<text>-<4 letters>`: the saved data, packed and written in letters that survive a chat app, then four check letters, so a code with a missing or changed part is refused instead of half applied. Before anything is replaced, the window says when the code was made and which games it holds, and asks. What was replaced is kept once under `lwg-before-code`.

All of it is `shared/transfer.js` (the code, the checks, the QR maker and the window, in both languages; nothing is loaded from outside). Each game's `scripts/build.js` packs that file into its `index.html`; the home page carries its own copy between two marker comments, written by:

```bash
node shared/pack.js
```

After changing `shared/transfer.js`, run that and rebuild every game (`node scripts/build.js` in each folder, which `deploy.sh` also does). The table `GAMES` at the top of `shared/transfer.js` lists, for each game, the storage keys its progress lives under: a code can only ever write those keys.

## Accounts and sync

Signing in is optional. Someone who does not sign in plays exactly as before: progress stays in that browser and nothing is sent anywhere. Someone who signs in on the home page stays signed in on that device (for a year, renewed on use), and every signed-in device keeps the same progress in all games.

- **In the pages:** the second half of `shared/transfer.js` (`LWG_SYNC`). It is packed into every page with the progress code, so a game needs no code of its own: listing its saved keys in `GAMES` there is enough. When a game opens it takes the account's copy if another device saved a newer one, and it sends its own a few seconds after each change. If both changed, the person chooses, and the other copy is kept. Signing out gives the device back the progress it had before signing in.
- **On the server:** `server/sync.py`, one Python file with no packages to install, keeping one SQLite file. It answers at `/learning/api/` through Nginx and listens on the server's own address only. There is no sign-up: accounts are made on the server. Passwords are stored as salted hashes, sign-in tries are limited, the last 10 copies of each game are kept, and the data file is copied every night.

```bash
python3 server/test_sync.py          # the server program's tests
node server/walk.js                  # two devices and one account, in real browsers, against a copy running on this computer
./server/remote.sh install           # put it on the server (or update it); what it changes there is listed in server/setup.sh
./server/remote.sh adduser NAME      # make an account
./server/remote.sh backup            # fetch the nightly copies into server-backups/ (git ignores it)
```

Set the server up before uploading pages that show the sign-in button. After changing `shared/transfer.js`, run `node shared/pack.js` and rebuild every game.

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
2. Add one entry to the `GAMES` list in the top-level `index.html`, a small drawing for it in `ART`, a palette class in the styles, and a plain link in `#shelf` for browsers without scripts. The covers of the two design games are pictures of their own work: `node shared/covers/make.js` takes them again from the built games and puts them into the page.
3. Make it write the shared progress record `lwg:learning-<subject>` (see Progress above), so the dashboard shows it, and give it two ways out, also at phone widths: the first thing at the top left of its top bar, on every screen, is the game's own mark and name, which goes to the game's own home page; and at the end of the content of that home page there is a clear "More games / 更多游戏" button linking to `../index.html?lang=` (class `hub`). There is no "All games" link in the top bar.
4. Add it to `GAMES` in `shared/transfer.js` with the key it saves under, pack that file in its build, and put the "Move progress to another device" row in its Settings (`LWG_CODE.open({ folder, lang, accent })`), so its progress can travel like the others'. Then run `node shared/pack.js`.
5. Give it its own look. Every game here has a visual identity that fits its subject; the home page draws each card in that game's style.
