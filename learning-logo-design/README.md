# Make Your Mark · 金字招牌

A game for learning logo design and brand design from scratch, in English and Chinese.

## Format

You run a small identity studio, and the game is the studio's work on ten sheets in two parts. Part A is the mark: its kind, what makes it good, form, lettering, colour, the logo family. Part B is the brand around it: strategy, the identity system, applications and guidelines, then architecture, rebrands and trademark sense. The main thing you do is what a brand designer does all day: look at a mark and judge it, repair a mark that fails, build one on a construction grid, shrink it to 16 pixels and print it in one colour to see whether it survives, pick the direction that fits a brief, assemble the parts of an identity into one system and police how it is used. The game opens with a client's home-made logo pinned to a test wall, already failing, and the first job is to fix it. Every sheet of the studio manual has the same three steps: a short picture lesson with something to move on almost every picture, then proofs (measured tasks on invented brands), then one page of your own brand book, which fills up as you go and ends as a complete identity drawn on a shop front, an app icon, a cup and a card. Nothing is judged by taste: every pass or fail is a number against a stated rule (a stroke of at least 1 px at 16 px, at most 7 shapes, at most 3 colours, clear space of 1x, a hue at least 30 degrees from the nearest rival), and the number is shown. There is no sprint, no daily round and no free canvas: a logo is judged slowly and against a brief, so the format has no clock and no blank page.

## Open it

Open `index.html` in a browser. Nothing is installed and nothing is fetched: the page is one file with every picture drawn in code.

Address options: `?lang=en` or `?lang=zh` sets the language, `?theme=dark` or `?theme=light` the theme, `?seed=7` makes the questions repeatable.

## The look

A printer's proof on a designer's pasteboard. A cool grey board, white sheets with crop marks, the four process inks (magenta leads, cyan draws the guides and grids, yellow, black), a colour bar under the top bar, small monospaced captions, geometric display type, pill buttons, a registration target as the game's own mark, and a green rubber stamp when a page is approved. Sounds are short print room clicks and a stamp. Pictures always sit on white paper, also in the dark theme, because a mark is judged on its real ground.

## What is in it

| | |
|---|---|
| Sheets | 10, each with a lesson, proofs and one brand book page |
| Lesson pictures | 113, of which 73 have something to move (sliders, switches, choices, a point to drag). Every lesson has the principle, how it works, why it matters, real cases, common faults and what the proofs will ask |
| Real cases inside lessons | 25, each credited. 35 real marks are shown from artwork files, the rest are drawn in code |
| Tasks | 39 kinds, 10 of them repairs you make with controls; the rest are choices between drawn options |
| Proofs | 33 short runs, 169 questions in a full pass, made fresh from a seed each time |
| The numbers | 43 measured rules in the library, each linked to the picture that explains it |
| Designers and marks | 17 stories: 12 designers on one timeline (Behrens, Rand, Kamekura, Bass, Aicher, Vignelli, Chen Hanmin, Henry Steiner, Kan Tai-keung, Chen Shaohua, Kenya Hara, Kashiwa Sato) and 5 marks with a story |
| Words | 47 terms in both languages, grouped by sheet |
| Brand book | 10 pages of a brand of your own in one of 8 trades, each page signed only when its checks pass |
| Drawn symbols | 31, combined with 5 frames, 8 typeface families and 8 kinds of decoration into the invented marks |

The ten sheets: 01 Seven kinds of mark · 02 What makes a mark good · 03 Form and construction · 04 Lettering and wordmarks · 05 Colour and one colour · 06 The logo family · 07 Strategy before visuals · 08 The identity system · 09 Applications and guidelines · 10 Architecture, rebrands and trademarks.

The game opens with a client's home-made logo that fails all four tests. Taking the job opens the lesson first (it can be skipped), then the repair. After that every sheet is open, in any order.

## How answers are marked

Nothing is marked by taste. Every pass or fail is a number against a rule the lesson states, and the number is printed in the explanation. A wrong answer links to the picture that explains it, and coming back returns to the same question. The main numbers, all in `C.STD` in `src/core.js`:

| Rule | Number |
|---|---|
| Small | at 16 px no stroke or gap is thinner than 1 px |
| Simple | at most 7 separate shapes |
| Colours | at most 3; and every part still separate in 1 ink |
| Contrast | a mark 3 : 1 on its ground, small text 4.5 : 1 (the web accessibility thresholds) |
| Hue | at least 30° from the nearest rival |
| Overshoot | a circle 1.07 to 1.16 times the square beside it |
| Visual centre | a triangle moved 0.11 to 0.22 of its width toward its point |
| Kerning | the white in every space within 10% of the mean |
| Clear space | at least 1 x on every side, where x is half the symbol's height |
| Logo family | full version from 160 px wide, lockup from 64 px, symbol alone below that |
| Position | at least 25 from the nearest rival on a map 100 wide |
| Voice | a line of at most 12 words, or 20 Chinese characters |
| Palette | 60 / 30 / 10, each share within 5 |
| Too close | 2 of 3 shared (picture, outer shape, sound) with a mark for the same goods |
| Rebrand | under 20% recognition replace, over 60% evolve |

What is approximate. These are working defaults that most identity designers would recognise, turned into numbers so that a game can mark them. They are not laws, and good marks have broken each of them on purpose; the library says so. The measuring engine knows its own drawings exactly (it counts the shapes it draws and knows the thinnest part of each), but it cannot measure a logo from outside the game. Lettering widths are estimates for system fonts, so the same word looks slightly different from one computer to another. The trademark sheet is good sense for a designer, not legal advice: the two-of-three count is a first check, and real cases are decided by an office or a court.

## Sources and real marks

The stories and dated facts were checked against museum, company and press sources before they were written, and nobody is quoted word for word. Where sources differ, the text says "reported" or "about".

Real logos are trademarks. Every exercise and every test uses an invented brand (Morrowleaf, Pedalo, Tidewell, Halden and others).

The real cases and the designers' stories show the real marks. The owner of this game asked for that, so that the lesson is about the thing itself and not a stand-in. A real mark comes from one of two places, and the line under each picture says which.

1. An artwork file: the mark as its owner drew it. 35 of the marks are shown this way. The files were taken from Wikimedia Commons and Wikipedia, cleaned, and saved in `art/`. `art/sources.json` names the source page and the licence of each one, and the table below lists them. `node scripts/art.js` packs them into `src/real-art.js`, and `src/real-swap.js` puts each in the place of the drawing of the same name. Nothing is loaded when the game runs: the files are inside the page.
2. A drawing in code by this game, in `src/real-a.js` to `src/real-f.js`. It is used where no file was found: the Munich running pictogram, the MIT Media Lab identity of 2011, the New York subway signs, the AEG honeycomb mark, the Song dynasty printing plate (shown beside a photograph of the plate), the Shell shells of 1900 and 1904, the Starbucks siren of 1971, the Underground signs of 1908 and 1917, the two Tropicana cartons and the Tiffany box (its name is a file). These are close, not exact, and their credits say so.

Cleaning a vector file means flattening it: every shape keeps its outline and its colour, and groups, style sheets, editor data, scripts and links are dropped. Each cleaned file was drawn over the file it came from and compared pixel by pixel; none differed. Where a file held more than the mark (a registered sign, a company name under a wordmark), that part was left out, and the table says so. The American Airlines wordmark was only found as a picture on a white ground, so its colours were lifted off the white.

Licences. 34 files are public domain on Wikimedia Commons or under a free licence, usually because the mark is made of plain letters and shapes. Public domain there is about copyright only: every mark is still its owner's trademark. 5 files are not free: the Starbucks siren of 2011, the Shell pecten, the Michelin logo of 2017, the Tokyo 2020 emblem and the Beijing 2008 bid emblem are copyrighted logos that Wikipedia shows as fair use. They are here because the owner of this game asked for the real artwork for their own study. The site is public, so read the switches below before publishing.

Two switches in `src/real.js`, then rebuild:

| Switch | Effect |
|---|---|
| `REAL.art = 'all'` | Every artwork file is shown (the setting now) |
| `REAL.art = 'free'` | Only public domain and free licence files are shown. The 5 others go back to the drawing in code |
| `REAL.art = 'off'` | No file is shown: every real mark is the drawing in code |
| `REAL.on = false` | No real mark at all: every picture goes back to the plain study it had first, a simplified drawing of the idea labelled "After …" |

A switch changes what is shown, not what the page carries. To take a file out of the page as well, delete it from `art/` and from `art/sources.json` and run `node scripts/art.js` and `node scripts/build.js`.

The address of the page each file was taken from is in `art/sources.json`.

| File here | Taken from | Site | Licence there | Changed |
|---|---|---|---|---|
| `art/ibm1956.svg` | IBM Logo 1956 1972.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/ibm1972.svg` | IBM logo.svg | Wikimedia Commons | Public domain | Registered sign left out |
| `art/fedex.svg` | FedEx Corporation - 2016 Logo.svg | Wikimedia Commons | Public domain | The word under the wordmark left out |
| `art/nasa.svg` | NASA Worm logo.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/britishrail.svg` | British Rail - Flame Red logo.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/mastercard2016.svg` | Mastercard-logo.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/mastercard2019.svg` | Mastercard 2019 logo.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/hsbc.svg` | HSBC logo (2018).svg.svg) | Wikimedia Commons | Public domain | The symbol alone, without the letters |
| `art/nike.svg` | Logo NIKE.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/cocacola.svg` | Coca-Cola logo.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/uniqlo_kana.svg` | Uniqlo logo Japanese.svg | Wikimedia Commons | Public domain | The left half of the file |
| `art/uniqlo_latin.svg` | Uniqlo logo Japanese.svg | Wikimedia Commons | Public domain | The right half of the file |
| `art/muji_latin.svg` | MUJI logo.svg | Wikimedia Commons | Public domain | The upper line of the file |
| `art/muji_kanji.svg` | MUJI logo.svg | Wikimedia Commons | Public domain | The lower line of the file |
| `art/gap1986.svg` | Gap logo.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/tokyo1964.svg` | Tokyo 1964 Summer Olympics logo.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/chinarailway.svg` | China Railways.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/bankofchina.svg` | Bank of China Holdings Logo.svg | Wikimedia Commons | Public domain | The symbol alone, without the name |
| `art/icbc.svg` | ICBC China logo.svg | Wikimedia Commons | Public domain | The symbol alone, without the letters |
| `art/next1986.svg` | NeXT logo.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/xiaomi2021.svg` | Xiaomi logo (2021-).svg.svg) | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/bass.svg` | Bass logo.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/ilny.svg` | I Love New York.svg | Wikimedia Commons | Public domain | Registered sign left out |
| `art/lufthansa.svg` | Lufthansa Logo 2018 crane.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/mitml2014.svg` | MIT Media Lab logo.svg | Wikimedia Commons | Public domain | The symbol alone, without the words |
| `art/tiffany_word.svg` | Tiffany Logo.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/muji.svg` | MUJI logo.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/att1983.svg` | AT&T logo 12-bar vertical lockup.svg | Wikimedia Commons | Public domain | The globe alone, without the letters |
| `art/tokyo2020_sano.svg` | 2020 Summer Olympics logo.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/tokyo2020_tokolo.svg` | 2020 Summer Olympics logo new.svg | Wikipedia | Not free: shown there as fair use | Flattened to plain shapes |
| `art/starbucks2011.svg` | Starbucks Corporation Logo 2011.svg | Wikipedia | Not free: shown there as fair use | Trade mark sign left out |
| `art/shell1971.svg` | Shell logo.svg | Wikipedia | Not free: shown there as fair use | Flattened to plain shapes |
| `art/bibendum_later.svg` | Michelin (2017).svg.svg) | Wikipedia | Not free: shown there as fair use | Flattened to plain shapes |
| `art/beijing2008bid.svg` | Beijing 2008 Olympic bid logo.svg | Wikipedia | Not free: shown there as fair use | Flattened to plain shapes |
| `art/gap2010.svg` | Gap logo in October 2010.svg | Wikimedia Commons | Public domain | The 174 steps of the blue blend thinned to 9 |
| `art/bibendum1898.jpg` | Michelin Poster 1898.jpg | Wikimedia Commons | Public domain | The whole poster, made smaller |
| `art/aa1967.png` | Logo text American Airlines (1967-2013).png.png) | Wikimedia Commons | Public domain | Lifted off its white ground, registered sign left out, made smaller |
| `art/aa1967_ink.png` | Logo text American Airlines (1967-2013).png.png) | Wikimedia Commons | Public domain | The same shapes in one dark colour, for the lesson on the missing space |
| `art/rabbit_photo.jpg` | Bronze printing plate for an advertisement.jpg | Wikimedia Commons | CC BY-SA 3.0, by BabelStone | The photograph, made smaller |

To add a file: save a flat SVG (plain shapes with their own fill, no script, style sheet, link, id or text) or a JPEG or PNG in `art/` under the name of the mark in `src/real-*.js`, add its row to `art/sources.json`, and run `node scripts/art.js`. The content check refuses anything else.

Invented marks are kept away from famous ones too, because a game that teaches "too close to another mark" must not be close itself. The wheel has six spokes and none points straight up. The moon is a full disc with the edge of its shadow cut through it, since a crescent alone in red is a protected emblem. The symbol set has no pair of chevrons, no two rings side by side, no square of four equal panes and no eye inside a plain almond. Construction marks never have three arms at equal thirds and never form an upright cross. A random lettermark never gets initials on the list `MK.TAKEN` in `src/marks.js`. The takeaway cup has a dark lid, the mark printed on its white wall and a tea bag tag for the tea house. Short invented names can still match a real company somewhere; the check was made against marks, not against every trade register.

## How one screen leads to the next

A sheet is a run of steps: its lesson, its proofs in order, its page of the brand book. One rule in `src/flow.js` names the step that comes next, and every screen that ends uses it.

| Where you are | The button that leads on |
|---|---|
| The last picture of a lesson | The first proof of the sheet still to pass |
| The result of a proof, passed or not | The next step of the same sheet still to do. A proof that was not passed can be left behind: Run it again and the next step are both offered, and the proof stays the next thing to do on its sheet |
| A signed page of the brand book | The first step still to do in the whole game, counted from sheet 01 |
| The last step of a sheet | The same: usually the lesson of the next sheet |
| A sheet | Its next step, or the next sheet once it is finished |
| Jobs, after the first job | Carry on opens the next step itself, not its sheet |
| Nothing left anywhere | My studio |

The button goes straight to the step with no stop at the sheet. Back from a step reached that way leads to the sheet the step belongs to. A lesson skipped on purpose is offered last of all, and the pages of the brand book are offered in order.

A sheet says what is done. Each of its three steps carries a state (Done, a count such as 7 / 12 read or 1 / 3 passed, Not started), every picture of the lesson gets a tick once it was opened, every passed proof gets one too, and only the next thing to do has a filled button. A lesson counts as read once every one of its pictures was opened.

## Progress

Progress is kept in this browser under the key `make-your-mark`. The game also writes the shared record `lwg:learning-logo-design` for the home page: lessons read, proofs passed, brand book pages, rank and points. Settings has language, theme, sound, "Move progress to another device" (the shared progress code) and Reset.

## Development

No dependencies. Plain JavaScript in `src/`, packed into one page.

```bash
node scripts/build.js
```

```bash
node --test test/
```

```bash
node scripts/check.js
```

| Script | What it does |
|---|---|
| `scripts/build.js` | Packs `src/*` and `../shared/transfer.js` into `index.html` |
| `scripts/art.js` | Packs the artwork files of `art/` into `src/real-art.js`, and refuses a file that is not flat or has no source and licence |
| `scripts/check.js` | The content check: every text is a pair in both languages with no dashes, every picture draws at both ends of every control, every task makes 240 sound questions from 40 seeds, every repair starts failing and its given solution passes, stories are credited and quote nobody, the brand book fails at the start and passes for a sound brand. `node scripts/check.js form,letter` checks only those sheets |
| `scripts/contact.js` | Contact sheets for checking pictures by eye: `node scripts/contact.js lesson good zh` or `node scripts/contact.js tasks kern` |
| `scripts/walk.browser.js` | Paste into the browser console on the game's page and run `await __walk()`. It presses every control on every screen in both languages, plays the whole game from the first job to My studio by the one button that leads on, and fails on a screen that ends with no next step, a sheet that does not say what is done, dead controls, jumps with no way back or back to the wrong height, sideways scrolling, squeezed text, icons with no room to draw in, cards with an empty band over 72 px high, captions that leave their picture or lie over each other, and controls hidden under a sticky bar. Run it at desktop width, 375 px and 320 px |

| File | What it holds |
|---|---|
| `src/core.js` | The standards, the seeded random numbers, colour and contrast maths, the kerning maths |
| `src/marks.js` | The mark engine: draws an invented mark from a short description and measures it |
| `src/real.js` | The real marks: the list, the two switches `REAL.on` and `REAL.art`, and the credit line |
| `src/real-a.js` to `src/real-f.js` | The real marks drawn in code |
| `src/real-art.js` | The artwork files of `art/`, packed by `scripts/art.js`. Do not edit |
| `src/real-swap.js` | Puts each artwork file in the place of the drawing of the same name |
| `art/` | The cleaned artwork files and `sources.json`, the list of where each came from |
| `src/kit.js` | The drawing kit: captions, dimensions, grids, and the places a mark goes (shop, tab, phone, cup, card, bag, van, stamp) |
| `src/lessons.js`, `src/lesson-*.js` | The ten lessons |
| `src/tasks.js`, `src/tasks-*.js` | The tasks and proofs |
| `src/book.js` | The brand book |
| `src/flow.js` | What comes next: the one rule every Next button uses. No screen in it, so the tests can play it |
| `src/stories.js`, `src/terms.js` | The library: designers and marks, words |
| `src/text.js`, `src/fx.js`, `src/app.js`, `src/style.css` | Interface text, sounds and the stamp, the screens and the router, the look |

The page exposes `window.__MYM__` for tests and the walk. Every CSS class carries the prefix of its feature (`tb-` top bar, `lz-` lesson, `pf-` proof, `st-` settings, `bp-` brand book, `ps-` stories and so on), and no class is a bare prefix: `st` once meant both the settings window and a star icon, and the icon drew nothing. The only bare words are a short list of states (`on`, `ok`, `no`, `done` and so on), and each is always joined to a prefixed class in its style rule. `scripts/check.js` fails on any class that breaks this.
