# Little by Little · 慢慢长大

Raising a child from birth to five years, body and mind, in English and 中文. The body is growth, feeding, sleep, movement, teeth, health and safety. The mind is attachment, language, play, feelings, behaviour and learning.

Three ages are written: **8 to 12 months, 12 to 18 months, 18 months to 2 years**. Birth to 8 months, 2 to 3 years and 3 to 5 years will be added later: they are on the path as marked placeholders that say what they will hold.

Open `index.html` with a double click. Nothing is installed and nothing is sent anywhere.

## Read this first

This is general information for parents, taken from the WHO, the American Academy of Pediatrics, the CDC, the NHS and Chinese national guidance. It does not replace the child's own doctor. The game says so on its first screen, on the home screen, in the guide and at the foot of every page, and the button **When to call** is in the top bar of every screen.

Rules the content keeps, checked by `LB.validate` and by the tests:

- Every card names its sources, each one an `https` address of a health body. Where bodies or countries differ, the card says who says what.
- Every explanation shows where it comes from. A moment ends with the card behind it and that card's sources; a hands-on piece and every check-up answer show their own source chips (`src`), or those of the card they name (`card`). A check-up question or a piece without either fails the build.
- Ages are ranges, not single dates, and the text says that children vary.
- **No medicine or supplement amounts anywhere.** A sentence with a dose in it fails the build. Doses belong to her doctor.
- Growth uses the WHO standards for girls (weight and length for age, 0 to 60 months). Nothing else is said to differ between girls and boys unless a source says so.
- Each age has cards with a "see her doctor if" line, and the "When to call" list has three levels: emergency now, call today, bring up at the next visit.
- Every choice in a moment has its own reason (what the advice is, who says it, why), its own sources and its own picture of what follows. Every wrong answer in a check-up says why it is wrong.
- Every guide card has a picture of its own (`icon`), a figure (`fig`), a small picture for each point (`ico`), and `says`: what at least two of its sources say, each in its own words.
- The setting is a home as many Chinese and East Asian families live it: a grandmother who looks after her in the day, the family bed, congee, warm clothes, cooling teas and tonics, "do not lose at the starting line". At least five cards per age carry `home`: how the advice meets the way many families do it, said with respect and without pretending the bodies agree where they do not. Where no health body has said anything about a custom, the text says exactly that.

## Format

Every learning game starts by choosing the format that fits its subject. Looking after a small child is not learned as a list of facts; it is learned as a run of small decisions, usually made tired and with someone crying. So each age opens with **real moments of one day**, told as a short story with a drawn scene: she stands in the cot at two in the morning, she eats three bites and turns away, she hits another child in the sandpit. You choose what to do first, and only then read what the health bodies advise and why. Between the moments there is **something for the hands** on real data: a growth chart with three girls on it, a plate to fill, a room to make safe, a day to put right, bars of ages to read, things to sort, a conversation to keep going. Because the subject is one real child, there is a page for **her**: her age, her own points on the WHO chart, and small things to try with her today.

## What is inside

- **Path**: six ages on a measuring tape. Three are written; three are placeholders. The Continue button always knows what comes next, and starts at her own age once her birthday is filled in. Nothing is locked.
- **41 moments** across the three ages. Each has a drawn scene and three choices rated "fits the advice", "works" or "better not". Choosing one changes the picture to what follows from it and shows its reason and sources. After the best choice the other choices stay open: the game invites you to open each one, counts the reasons read, and gives a small reward once all three are read. Then comes the guide card behind the moment.
- **21 hands-on pieces** of nine kinds: growth chart, plate, room, day planner, age bars, sorting (drag the card onto a pile), serve and return, reading her signals (the same few moves, a different right one each turn), and dressing her for where she is (nothing tells you the answer but feeling her chest). Three stars for a piece done without a slip.
- **Quick round**: ten small picture cards dealt from the guide's "do / leave out" figures, her own age first. Drag each left or right, press a side, or use the arrow keys. A missed card links to the guide card it came from.
- **A check-up** per age: eight questions, five to pass. Each answer names the pages it comes from, and each wrong answer can be opened to read why it is wrong.
- **Guide**: 49 cards, one or more for each of the 13 topics. Each card has one sentence, a figure, the points with a small picture each, what each source says, how it meets the way many families do it, where bodies differ, when to see her doctor, and its sources.
- **My collection**: a Save button on every moment, hands-on piece, guide card and check-up question. Saved things wait on their own tab with their answers, a note of your own for each, and "Copy as text" to paste them into your notes. Reset progress keeps the collection.
- **Find an answer**: the search box on the guide, and the quick questions on the home screen. It looks through every sentence of every card, every moment, every thing to try and the "when to call" list, in both languages at once. A whole question can be typed ("can she have honey?"); words from another country's English find the same thing (diaper and nappy, crib and cot).
- **When to call**: one tap away on every screen, in three levels, shown for her age when it is known.
- **Try with her**: its own tab. 90 small things to do in real life, each tagged with what it is for (music, dance, sport, hand skills, talking, thinking, feelings, daily life, safe home), how long it takes, where it is done and what it needs. Filters by her age and by purpose work together, with indoors, outdoors, "needs nothing" and "5 minutes or less"; every chip shows how many it would give, an empty answer offers the nearest choices, and the choice is remembered. Until an age is chosen the list follows her own age. Each card opens to how, what it builds, when to stop and its sources, can be ticked off and saved. Inside an age there are also the CDC milestone lists for 9, 12, 15, 18 and 24 months as plain checklists.
- **Her page**: name, birthday, weeks born early (the corrected age is used under 2 years for a baby born 3 or more weeks early), a log of weight and length drawn on the WHO girls' chart with a plain reading of it, and what has been collected.
- **Settings**: language, text size, sound, "Move progress to another device" (a progress code for this game alone, see the top README), and Reset progress.

## Files

| File | What it holds |
|---|---|
| `src/who.js` | The WHO growth standards for girls, as monthly L, M, S values for weight and length, 0 to 60 months. |
| `src/core.js` | Age and corrected age, the growth maths, the day rules, progress, ranks, the search, and `validate`, the checker every age has to pass. No screen code, so it runs in node. |
| `src/pics.js` | Draws every scene from a short list of names: `['kitchen', 'inchair:smile', 'gran:stand:smile@240,164', 'bowl@150,100,.8']`, and every small picture (`PIC.icon`). About 145 names. |
| `src/figs.js` | Draws a guide card's figure: `yesno` (do / leave out), `range` (bars of ages or amounts), `steps`, `count` (how many of each), `day` (a 24-hour strip) or `scene`. |
| `src/stages.js` | The six ages with their months, names and placeholder lists, and `LBL_STAGE`, which fills one in. |
| `src/stage-8-12.js`, `stage-12-18.js`, `stage-18-24.js` | One file per written age: moments, hands-on pieces, guide cards, things to try, milestones, check-up. |
| `src/try-8-12.js`, `try-12-18.js`, `try-18-24.js` | More things to try for a written age, added with `LBL_TRY('<age>', [...])`. Each has `aims` (1 to 3 purposes), `mins`, `where` (`in`, `out`, `any`), `need`, `how`, `builds`, `stop`, `src` and `pic`. The checker asks for at least 5 per age for music, dance and sport and 3 for every other purpose. |
| `src/sources.js`, `sources-8-12.js`, `sources-12-18.js`, `sources-18-24.js`, `sources-try.js` | Every source: the body, the title and the address. A per-age file adds its own with `LBL_SOURCES_ADD`. One address has one id. |
| `src/calls.js` | The "when to call" list, each line with its level, its ages and its sources. |
| `src/text.js` | Every label as a pair `[English, 中文]`, and the quick questions. |
| `src/toys.js` | The nine hands-on pieces and the growth chart. |
| `src/app.js` | Screens, routing with a way back from every jump, saved progress, the collection, the quick round, her page, settings. |
| `../shared/transfer.js` | The progress code, shared by every game and packed in by the build. |
| `src/style.css` | The look: a nursery in cut paper. Light only. |
| `scripts/build.js` | Packs everything into one `index.html`. |
| `scripts/check.js` | Runs the content checker and prints what each age holds. `node scripts/check.js 12-18` lists one age only. |
| `scripts/sheet.js` | Draws every moment of an age with the picture after each choice on one sheet (`node scripts/sheet.js 8-12 out.svg`), or its card figures (`cards:8-12`), for looking at them side by side. |
| `scripts/walk.browser.js` | Plays the whole game and presses every control in a real browser. |
| `scripts/kit.html` | A sheet of every drawing, for looking at them side by side. |

Progress is saved in this browser under `little-by-little`. The game also writes `lwg:learning-parenting` for the home page of all games (moments, hands on, check-ups).

## Add an age

An age is content, not code.

1. Add `src/stage-24-36.js` (or `0-8`, `36-60`) that calls `LBL_STAGE('24-36', { intro, pic, moments, toys, cards, dos, marks, check })`. Copy the shape of an existing age.
2. Add its sources in `src/sources-24-36.js` with `LBL_SOURCES_ADD({ id: { org, n, url, y } })` and any new lines to `src/calls.js`. If an address is already listed, use the id it has.
3. Give every check-up question a `card` of this age or its own `src` list, a `why` and a `not` for each wrong answer; every hands-on piece a `card` or `src`; every choice in a moment a full `why`, its `src` and a `pic`; every card `icon`, `fig`, `ico`, `says` and, for at least five cards, `home`.
4. Run the checker. It lists everything that is missing: fewer than 8 moments, a topic without a card, a text without Chinese, a dash, a dose, a source that is not `https`, an answer without a source, an id used twice, a choice without its picture, a card without a figure, a picture name that cannot be drawn.

The build finds the new file by its name; the placeholder becomes a written age on the path, in the guide, in the search and in the progress numbers without any other change. To add a seventh age, add one row to `src/stages.js`.

Write the content from the sources, not from memory, and keep each sentence to what its source supports.

## Build and test

```bash
node scripts/check.js
```

Checks the content and prints what each age holds.

```bash
node scripts/build.js
```

Writes `index.html`.

```bash
node --test test/
```

Runs the tests: the content rules, the placeholders, the checker catching planted mistakes, every label in both languages, the WHO numbers, ages, the day rules, progress, the search, every drawing and figure, the quick round's deck, the progress code (one game only, refused when broken), the save buttons, and that `index.html` and the home page match the sources.

The browser walk needs the page open in a browser. Serve the folder (`python3 -m http.server 4191 --bind 127.0.0.1` from the repository root), open `learning-parenting/index.html?fast=1&lang=en` (or `lang=zh`), and run this in the console:

```js
eval(await (await fetch('scripts/walk.browser.js')).text()); console.log(await __walk({ slip: true }))
```

It empties the game through its own Reset button, plays every moment, piece and check-up of every written age to 100% (opening every choice of the first moments, to see the reward for reading all the reasons), then opens every screen and presses every control on it, saves one thing of each kind and takes it out again, plays a quick round, and opens the progress code window. It reports any control that does nothing (`DEAD`), any control that something else is drawn over (`COVERED`: a scripted click would still work, a finger would not), any jump without a way back to the same place and scroll position, any sheet that moves the page, and any broken text. Run it once at desktop width and once at phone width, because the top bar and the tabs are laid out differently there. On every screen it also checks the top left of the bar and that the page does not scroll sideways: the first thing is always the game's mark and name, which go to the home screen (the path) from every other screen and are plain text on it; the bar never links to the other games; the home screen alone ends with the "More games" card that opens the page of all games. `__walk({ play: false, only: ['home', 'her'] })` presses only those screens and `skip: ['try']` leaves screens out (the Try screen redraws 90 cards on every press and takes most of the time). If the page is not on screen (a hidden pane or a background tab), Chrome slows its timers and the walk can take hours: add `unthrottle: true`. It finishes by emptying the game again. It takes several minutes, because Chrome ignores address changes that come faster than about 200 in 10 seconds and the walk keeps under that.

## Look

A nursery in cut paper: warm milk background, flat round shapes without outlines, a yellow measuring tape for the path. Green is the body, violet is the mind, coral is the game's own voice and the colour of "when to call". It is light only, because it is read at all hours and often with one hand.
