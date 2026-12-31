# Make Your Mark · 金字招牌

A game for learning logo design and brand design from scratch, in English and Chinese.

## Format

You run a small identity studio, and the game is the studio's work on 54 sheets in six parts: the mark, lettering, colour and versions, the brand, practice, history and people. The main thing you do is what a brand designer does all day: look at a mark and judge it, repair a mark that fails, build one on a construction grid, shrink it to 16 pixels and print it in one colour to see whether it survives, pick the direction that fits a brief, assemble the parts of an identity into one system and police how it is used. The game opens with a client's home-made logo pinned to a test wall, already failing, and the first job is to fix it.

Every sheet has a picture lesson and proofs. The lesson goes from the basics to the point where the rule breaks: what it is, how it works, why it works, how to measure it, real cases, when good designers break the rule, common faults, and what to look for in the proofs. The proofs are measured tasks on invented brands, or a set of picture questions, or both. Ten of the sheets also sign one page of your own brand book, which fills up as you go and ends as a complete identity.

Wherever a thing can be measured, a pass or a fail is a number against a stated rule (a stroke of at least 1 px at 16 px, at most 7 shapes, at most 3 colours, clear space of 1x, a hue at least 30 degrees from the nearest rival), and the number is shown. There is no sprint, no daily round and no free canvas: a logo is judged slowly and against a brief, so the format has no clock and no blank page.

## Open it

Open `index.html` in a browser. Nothing is installed and nothing is fetched: the page is one file of about 7 MB with every picture, typeface and artwork file inside it.

Address options: `?lang=en` or `?lang=zh` sets the language, `?theme=dark` or `?theme=light` the theme, `?seed=7` makes the questions repeatable.

## The look

A printer's proof on a designer's pasteboard. A cool grey board, white sheets with crop marks, the four process inks (magenta leads, cyan draws the guides and grids, yellow, black), a colour bar under the top bar, quiet captions in sentence case, geometric display type, pill buttons, a registration target as the game's own mark, and a green rubber stamp when a page is approved. Sounds are short print room clicks and a stamp. Pictures always sit on white paper, also in the dark theme, because a mark is judged on its real ground.

## What is in it

| | |
|---|---|
| Sheets | 54 in six parts, each with a lesson and proofs. Ten of them sign a page of the brand book |
| Lesson pictures | 741, of which 470 have something to move (sliders, switches, choices, a point to drag) |
| Real cases | 143 lesson pictures about real work, credited, with a link where a usable page was found. 112 real marks and works, 82 of them shown from artwork files |
| Tasks | 93 kinds: 39 measured ones, 10 of them repairs you make with controls, and one set of picture questions for each of the 54 lessons (531 questions in all) |
| Proofs | 87 short runs, made fresh from a seed each time |
| The numbers | 87 rules in the library, each linked to the picture that explains it |
| Designers and marks | 24 stories: 14 designers on one timeline and 10 marks |
| Words | 163 terms in both languages, by part |
| Brand book | 10 pages of a brand of your own in one of 8 trades, each page signed only when its checks pass |
| Invented brands | 16 with a full identity (symbol, wordmark, colours, type, pattern, voice), used in the lessons and questions, and an engine that draws endless small marks for the measured tasks |
| Objects | 18 rendered blanks (cup, tin, bag, book, shop, sign, cards and so on) on which any identity can be printed live, and 8 rendered examples of a material (foil, embossing, neon, enamel, a seal and so on) |

| Part | Sheets |
|---|---|
| A · The mark | 01 Seven kinds of mark · 02 What makes a mark good · 03 Where marks come from · 04 Form and construction · 05 Negative space · 06 Geometry and construction · 07 Optical correction · 08 Curves and joints · 09 From picture to sign · 10 Symmetry and rhythm · 11 Weight and small sizes · 12 Monograms · 13 Emblems and badges · 14 Mascots · 15 Marks that move |
| B · Lettering | 16 Lettering and wordmarks · 17 Drawing a wordmark · 18 Spacing a name · 19 Changing a typeface · 20 Chinese wordmarks · 21 Two scripts, one mark |
| C · Colour and versions | 22 Colour and one colour · 23 One ink · 24 Print, screen and special inks · 25 Dark grounds and photographs · 26 Colour for everyone · 27 The logo family |
| D · The brand | 28 Strategy before visuals · 29 Positioning · 30 Naming and voice · 31 The identity system · 32 Brand typefaces · 33 Pattern and image style · 34 Icon families · 35 Layout that belongs to the brand · 36 Identities that change · 37 Packaging · 38 Wayfinding and signs · 39 Digital products · 40 Applications and guidelines · 41 Architecture, rebrands and trademarks |
| E · Practice | 42 The brief · 43 Finding the idea · 44 From sketch to vector · 45 Presenting the work · 46 Critique · 47 Testing recognition · 48 Rebrands · 49 Trademark sense |
| F · History and people | 50 The modernists · 51 The corporate age · 52 Japan · 53 China and Hong Kong · 54 Today |

The game opens with a client's home-made logo that fails all four tests. Taking the job opens the lesson first (it can be skipped), then the repair. After that every sheet is open, in any order.

## How answers are marked

Nothing is marked by taste. In the measured tasks every pass or fail is a number against a rule the lesson states, and the number is printed in the explanation. In the picture questions the options differ in the one thing the lesson taught, and the explanation says why. A wrong answer links to the picture that explains it, and coming back returns to the same question. The main numbers, all in `C.STD` in `src/core.js`:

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

What is approximate. These are working defaults that most identity designers would recognise, turned into numbers so that a game can mark them. They are not laws, and good marks have broken each of them on purpose; the library says so. The measuring engine knows its own drawings exactly (it counts the shapes it draws and knows the thinnest part of each), but it cannot measure a logo from outside the game. Latin lettering is measured on the ten embedded typefaces. Chinese stays on the reader's own fonts, except where a wordmark is drawn as outlines, so it looks slightly different from one computer to another. The trademark sheet is good sense for a designer, not legal advice: the two-of-three count is a first check, and real cases are decided by an office or a court.

## Sources and real marks

The stories and dated facts were checked against museum, company and press sources before they were written, and nobody is quoted word for word. Where sources differ, the text says "reported" or "about".

Real logos are trademarks. Every exercise and every test uses an invented brand (Morrowleaf, Pedalo, Tidewell, Halden and others).

The real cases and the designers' stories show the real marks. The owner of this game asked for that, so that the lesson is about the thing itself and not a stand-in. A real work comes from one of three places, and the line under each picture says which.

1. An artwork file: the mark as its owner drew it, or a photograph of the thing itself. 82 are shown this way, from 86 files. They were taken from Wikimedia Commons, Wikipedia and two open collections of logo files (Simple Icons and SVG Logos, both CC0), cleaned, and saved in `art/`. `art/sources.json` names the source page and the licence of each one, and the table below lists them. `node scripts/art.js` packs them into `src/real-art.js`, `src/real-swap.js` puts each in the place of the drawing of the same name, and `src/real-more-art.js` adds the marks that never had a drawing. Files from Simple Icons are in one colour, and the pictures say so. Nothing is loaded when the game runs: the files are inside the page.
2. A drawing in code by this game, in `src/real-a.js` to `src/real-f.js`. It is used where no file was found: the MIT Media Lab identity of 2011, the New York subway signs, the AEG honeycomb mark, the Song dynasty printing plate (shown beside a photograph of the plate), the Underground sign of 1917 and the two Tropicana cartons (the drawn labels are printed on a rendered carton). These are close, not exact, and their credits say so.
3. A labelled study, for a work that is not a mark and has no free file: the posters of Munich 1972, the Isotype charts, the signs of Schiphol, the layout of the Volkswagen advertisements, the Unigrid of the National Park Service and a few others. The study shows the principle, says that it is one, and usually links to a page with the work itself.

Cleaning a vector file means flattening it: every shape keeps its outline and its colour, and groups, style sheets, editor data, scripts and links are dropped. Each cleaned file was drawn over the file it came from and compared pixel by pixel; none differed. Where a file held more than the mark (a registered sign, a company name under a wordmark), that part was left out, and the table says so. The American Airlines wordmark was only found as a picture on a white ground, so its colours were lifted off the white.

Licences. 81 files are public domain on Wikimedia Commons, CC0, or under a free licence. That is about copyright in the file only: every mark is still its owner's trademark. 5 files are not free: the Starbucks siren of 2011, the Shell pecten, the Michelin logo of 2017, the Tokyo 2020 emblem and the Beijing 2008 bid emblem are copyrighted logos that Wikipedia shows as fair use. They are here because the owner of this game asked for the real artwork for their own study. The site is public, so read the switches below before publishing.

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
| `art/hsbc.svg` | HSBC logo (2018).svg | Wikimedia Commons | Public domain | The symbol alone, without the letters |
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
| `art/xiaomi2021.svg` | Xiaomi logo (2021-).svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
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
| `art/bibendum_later.svg` | Michelin (2017).svg | Wikipedia | Not free: shown there as fair use | Flattened to plain shapes |
| `art/beijing2008bid.svg` | Beijing 2008 Olympic bid logo.svg | Wikipedia | Not free: shown there as fair use | Flattened to plain shapes |
| `art/gap2010.svg` | Gap logo in October 2010.svg | Wikimedia Commons | Public domain | The 174 steps of the blue blend thinned to 9 |
| `art/bibendum1898.jpg` | Michelin Poster 1898.jpg | Wikimedia Commons | Public domain | The whole poster, made smaller |
| `art/aa1967.png` | Logo text American Airlines (1967-2013).png | Wikimedia Commons | Public domain | Lifted off its white ground, registered sign left out, made smaller |
| `art/aa1967_ink.png` | Logo text American Airlines (1967-2013).png | Wikimedia Commons | Public domain | The same shapes in one dark colour, for the lesson on the missing space |
| `art/rabbit_photo.jpg` | Bronze printing plate for an advertisement.jpg | Wikimedia Commons | CC BY-SA 3.0, by BabelStone | The photograph, made smaller |
| `art/deutschebank.svg` | deutschebank.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/chase.svg` | chase.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/cbs.svg` | cbs.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/sony.svg` | sony.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/vw.svg` | volkswagen.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/airbnb.svg` | airbnb.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/instagram.svg` | instagram.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/bk2021.svg` | burgerking.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/ge.svg` | generalelectric.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/mitsubishi.svg` | mitsubishi.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/kodak.svg` | kodak.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/nbc.svg` | nbc.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/bmw.svg` | bmw.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/citroen.svg` | citroen.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/airchina.svg` | airchina.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/mtr.svg` | mtr.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/jr.svg` | jrgroup.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/jal.svg` | japanairlines.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/android.svg` | android.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/toyota.svg` | toyota.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/tfl.svg` | transportforlondon.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/apple.svg` | apple.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/cnn.svg` | cnn.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/motorola.svg` | motorola.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/playstation.svg` | playstation.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/ups.svg` | ups.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/puma.svg` | puma.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/target.svg` | target.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/adidas.svg` | adidas.svg | Simple Icons | CC0 | Cropped to the shape and given its colour |
| `art/google.svg` | google.svg | SVG Logos | CC0 | Cropped to the shape |
| `art/slack.svg` | slack-icon.svg | SVG Logos | CC0 | Cropped to the shape |
| `art/dureradmono.svg` | Albrecht Dürer Monogramm.svg | Wikimedia Commons | Public domain | Cropped to the shape |
| `art/lv.svg` | Louis Vuitton SVG Monogram Logo.svg | Wikimedia Commons | Public domain | Cropped to the shape |
| `art/chanel.svg` | Chanel logo-no words.svg | Wikipedia | Public domain | Cropped to the shape |
| `art/cn1960.svg` | CN Railway logo.svg | Wikimedia Commons | Public domain | Flattened to plain shapes |
| `art/shell1900.png` | Shell logo 1900.png | Wikimedia Commons | Public domain | Nothing |
| `art/shell1904.jpg` | Shell logo 1904.png | Wikimedia Commons | Public domain | Saved as a JPEG |
| `art/starbucks1971.jpg` | Original Starbucks (2021).jpg | Wikimedia Commons | Public domain, photograph by Srikar Devaguptapu | Cropped to the work and made smaller |
| `art/underground1908.jpg` | Old-style London Transport roundel at Ealing Broadway station - geograph.org.uk - 7154494.jpg | Wikimedia Commons | CC BY-SA 2.0, photograph by Stefan Czapski | Cropped to the work and made smaller |
| `art/munich_run.jpg` | Olympic games 1972 pictogramms olympic station 0877 a.jpg | Wikimedia Commons | CC BY 1.0, photograph by Henning Schlottmann | Cropped to the work and made smaller |
| `art/munich_football.jpg` | Olympic games 1972 pictogramms olympic station 0877 a.jpg | Wikimedia Commons | CC BY 1.0, photograph by Henning Schlottmann | Cropped to the work and made smaller |
| `art/munich_swim.jpg` | Olympic games 1972 pictogramms swimming hall 0525 a.jpg | Wikimedia Commons | CC BY 1.0, photograph by Henning Schlottmann | Cropped to the work and made smaller |
| `art/tiffany.jpg` | Tiffany & Co - Boxes (49790579546).jpg | Wikimedia Commons | CC BY 2.0, photograph by Ajay Suresh | Made smaller |
| `art/tiffany_ribbon.jpg` | Tiffany blue box 2.jpg | Wikimedia Commons | CC BY-SA 3.0, photograph by AdrianaGórak | Made smaller |
| `art/lv_canvas.jpg` | Delightful Monogram MM - Flickr - love.jsc.jpg | Wikimedia Commons | CC BY 2.0, photograph by Janine | Cropped to the work and made smaller |
| `art/aeg_poster.jpg` | 1907 Peter Behrens Plakat AEG-Metallfadenlampe.jpg | Wikimedia Commons | Public domain | Made smaller |
| `art/aeg_kettle.jpg` | Electric kettle, Model 3381, designed by Peter Behrens, AEG, Berlin, 1907, nickel-plated brass, pewter-plated interior, rattan, wood - Museum für Angewandte Kunst Köln - Cologne, Germany - DSC09633.jpg | Wikimedia Commons | CC0, photograph by Daderot | Made smaller |

To add a file: save a flat SVG (plain shapes with their own fill, no script, style sheet, link, id or text) or a JPEG or PNG in `art/` under the name of the mark in `src/real-*.js`, add its row to `art/sources.json`, and run `node scripts/art.js`. The content check refuses anything else.

Invented marks are kept away from famous ones too, because a game that teaches "too close to another mark" must not be close itself. The wheel has six spokes and none points straight up. The moon is a full disc with the edge of its shadow cut through it, since a crescent alone in red is a protected emblem. The symbol set has no pair of chevrons, no two rings side by side, no square of four equal panes and no eye inside a plain almond. Construction marks never have three arms at equal thirds and never form an upright cross. A random lettermark never gets initials on the list `MK.TAKEN` in `src/marks.js`. The takeaway cup has a dark lid, the mark printed on its white wall and a tea bag tag for the tea house. Short invented names can still match a real company somewhere; the check was made against marks, not against every trade register.

## How one screen leads to the next

The top left corner and the way out. The home page of the game is Jobs, the screen it opens on. The first thing in the top bar is the game's own mark and name on every screen: on the home page it is not a button, on every other screen it is a button that leads to Jobs. The way to the other games is one wide card, More games, at the end of the home page and nowhere else. The Back button under the bar is a separate thing and still goes back one step.

A sheet is a run of steps: its lesson, its proofs in order, and its page of the brand book if it has one. One rule in `src/flow.js` names the step that comes next, and every screen that ends uses it.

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

A sheet says what is done. Each of its steps carries a state (Done, a count such as 7 / 12 read or 1 / 3 passed, Not started), every picture of the lesson gets a tick once it was opened, every passed proof gets one too, and only the next thing to do has a filled button. A lesson counts as read once every one of its pictures was opened.

## Progress

Progress is kept in this browser under the key `make-your-mark`. The game also writes the shared record `lwg:learning-logo-design` for the home page: lessons read, proofs passed, brand book pages, rank and points. Settings has language, theme, sound, "Move progress to another device" (the shared progress code) and Reset.

## Development

No dependencies. Plain JavaScript in `src/`, packed into one page. The scripts that look at pictures use an installed Chrome in the background (set `CHROME` to its path if it is not found).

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
| `scripts/build.js` | Packs `src/*`, the typefaces of `../shared/fonts/` and `../shared/transfer.js` into `index.html`. `--out <file>` writes to another place |
| `scripts/art.js` | Packs the artwork files of `art/` into `src/real-art.js`, and refuses a file that is not flat or has no source and licence |
| `scripts/check.js` | The content check: every text is a pair in both languages with no dashes, every picture draws at both ends of every control, every task makes 240 sound questions from 40 seeds, every repair starts failing and its given solution passes, stories are credited and quote nobody, the brand book fails at the start and passes for a sound brand. `node scripts/check.js form,letter` checks only those sheets, and `--part=1/4` a quarter of the work, so that four can run side by side |
| `scripts/check-lesson.js` | Checks one lesson in detail: the kinds of picture it must have, both languages, every control, the questions and their links |
| `scripts/check-text.js` | Measures the real letters in every lesson picture: text that is squeezed, runs off its picture or lies on other text, and straight quotes. A list to look at, since a picture may show a fault on purpose |
| `scripts/shots.js` | Pictures for checking by eye: `lesson:form`, `cards:form`, `plate:form:grid`, `task:kern`, `screen:home`, with `--lang zh`, `--w 375` and more, explained at the top of the file |
| `scripts/contact.js` | The older contact sheets: `node scripts/contact.js tasks kern` |
| `scripts/mock.js` | Packs the rendered objects of `art/mock/` into `src/mock-art.js`. The 29 objects were rendered for this game with Blender from `art/mock/scenes.py`. Set `BLENDER_USER_RESOURCES` to an empty folder first, so that the render does not touch the add-ons of the Blender on this computer; `art/mock/lib.py` stops if it is not set |
| `scripts/measure-fonts.js` | Measures the embedded typefaces and writes `src/metrics.js` |
| `scripts/walk.js` | Runs the walk below in Chrome, at 1280 and 375 px, cut into parts that run side by side. `node scripts/walk.js 375 --only=6,7` repeats two of the parts |
| `scripts/walk.browser.js` | The walk itself: also `await __walk()` in the browser console on the game's page. It presses every control on every screen in both languages, plays the whole game from the first job to My studio by the one button that leads on, and fails on a screen that ends with no next step, a sheet that does not say what is done, dead controls, jumps with no way back or back to the wrong height, sideways scrolling, squeezed text, icons with no room to draw in, cards with an empty band over 72 px high, captions that leave their picture or lie over each other, and controls hidden under a sticky bar. |

| File | What it holds |
|---|---|
| `src/core.js` | The standards, the seeded random numbers, colour and contrast maths, the kerning maths |
| `src/marks.js` | The mark engine: draws an invented mark from a short description and measures it |
| `src/real.js` | The real marks: the list, the two switches `REAL.on` and `REAL.art`, and the credit line |
| `src/real-a.js` to `src/real-f.js` | The real marks drawn in code |
| `src/real-art.js` | The artwork files of `art/`, packed by `scripts/art.js`. Do not edit |
| `src/real-swap.js` | Puts each artwork file in the place of the drawing of the same name |
| `art/` | The cleaned artwork files and `sources.json`, the list of where each came from |
| `src/real-more-art.js` | The real marks that are shown from a file and never had a drawing |
| `src/draw.js`, `src/metrics.js`, `src/words.js` | The drawing kit of the lessons: shapes, measured type, captions, dimensions, points and handles; the widths of the letters; wordmarks and seal characters as outlines |
| `src/brands.js` | The 16 invented brands: symbol, wordmark, colours, type, pattern, voice |
| `src/mock.js`, `src/mock-art.js` | The rendered objects and how artwork is laid on them. `MOCK.shot` makes a photograph in a frame out of one, also in two inks |
| `src/parts.js`, `src/round.js` | Shared pieces of lesson pictures |
| `src/kit.js` | The older drawing kit, still used by the measured tasks and the brand book |
| `src/lessons.js`, `src/lesson-*.js` | The list of sheets and what a lesson is made of (read the top of the file before adding one), and the 54 lessons |
| `src/cards.js` | Turns the picture questions of every lesson into a proof |
| `src/rules.js` | The numbers in the library |
| `src/tasks.js`, `src/tasks-*.js` | The tasks and proofs |
| `src/book.js` | The brand book |
| `src/flow.js` | What comes next: the one rule every Next button uses. No screen in it, so the tests can play it |
| `src/stories.js`, `src/story-art.js`, `src/terms.js` | The library: designers and marks, their pictures, words |
| `src/text.js`, `src/fx.js`, `src/app.js`, `src/style.css` | Interface text, sounds and the stamp, the screens and the router, the look |

The page exposes `window.__MYM__` for tests and the walk. Every CSS class carries the prefix of its feature (`tb-` top bar, `lz-` lesson, `pf-` proof, `st-` settings, `bp-` brand book, `ps-` stories and so on), and no class is a bare prefix: `st` once meant both the settings window and a star icon, and the icon drew nothing. The only bare words are a short list of states (`on`, `ok`, `no`, `done` and so on), and each is always joined to a prefixed class in its style rule. `scripts/check.js` fails on any class that breaks this.
