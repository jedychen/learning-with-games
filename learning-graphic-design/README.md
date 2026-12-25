# Good Eye · 好眼力

A game for learning graphic design from scratch, in English and Chinese. A short picture lesson teaches each principle before you are tested on it. Then you take nine jobs from clients, see what is wrong with each piece, train the skill behind it, and fix the piece yourself. Every judgement in the game is measured, and the rule behind it is always one click away.

## Open it

Double-click `index.html`. It is a single file with nothing to install and no network access. Progress is saved in the browser.

Language, light or dark appearance, sound, and **Reset progress** are under Settings.

## What is in it

| Part | What you do |
|---|---|
| **Home** | A poster you can play with (drag the shapes, tap to recolour, shuffle), then four ways in: today's five, the sprint, the free studio and the playgrounds. |
| **Lessons** | Eleven lessons, one for every topic the game tests: hierarchy, alignment, space and grouping, typefaces, letters and spacing, setting text, colour, contrast, the grid, the Swiss style and design history. Each opens before its test. See "Lessons" below. |
| **Jobs** | Nine pieces, one skill each: hierarchy, alignment, proximity, typefaces, text setting, colour, contrast, a Swiss poster on a grid, and a final poster that needs everything. Each job lists its lessons first, then a few practice rounds, then the studio. |
| **Studio** | Fix the client's piece: drag, resize by the corner handle, change typeface, colour, alignment, line height and letter-spacing. Each check has a meter that fills as you get closer. Squint, greyscale and margin views, hold to compare with the original, and a hint when you are stuck. Hide the checklist before your first change to earn the third star. |
| **Free studio** | No brief. Add text, squares and circles, rotate and layer them, pick a page size or a starting template, and save the page to My work. |
| **Practice** | Sixteen short rounds, each with a button to its lessons: click the flaw on a page, compare two pages and watch the fix animate, tune a page by eye with a slider that shows no numbers, judge contrast, same colour or not, name the scheme, match a colour, match it from memory, build a scheme on the wheel, name the typeface family, kerning, set a paragraph, align and space by eye, find the block that left the grid, name the movement, and name the Swiss habit a poster is missing. |
| **Sprint** | Sixty seconds, one click per question. A wrong answer costs two seconds; three right in a row double the points and six triple them. |
| **Today's five** | Five mixed tasks that change every day. Doing them on consecutive days builds a streak. |
| **Library** | The lessons come first, then playgrounds rather than pages: a slider for each of the 13 rules with its pass band · a design history time machine · a Swiss Style switchboard that rebuilds a poster one principle at a time · a grid you can paint on · a colour lab with a draggable wheel, colour-vision views, a simultaneous-contrast demo and a contrast checker that can fix a pair · a glossary of about 40 terms, each with an everyday comparison. |
| **My work** | Rank, points, lessons read, 16 badges, your free-studio pages, and a before/after of every piece you handed in. |

Underlined words anywhere in the game open the glossary panel.

## Lessons

**Format.** A lesson is a short deck of pictures in the same frame as the tests: one picture on the stage, a few sentences beside it (below it on a phone). The subject is visual, so the picture carries the point and the text only names what you are looking at. Using the test's own frame means the lesson runs straight into its test, and every picture has an id, so a wrong answer can send you back to the exact picture that explains it.

**Parts.** Every lesson has the same six kinds of picture, in this order: the principle (a good and a bad page side by side), how it works (sliders, switches and wheels you move yourself, with the designer's words for what changes), why it matters, in the real world (at least two named works, with designer and year, redrawn by the game as schematics), common mistakes, and what to look for in the test. Design history (20 pictures), colour (15), the grid, the Swiss style and contrast (11 each) are the longest. There are 126 pictures in all.

**Flow.**

- Starting a test opens its lesson first. A test that draws on several lessons shows the list once. "Skip to the test" is always there, and a lesson you have read is not shown again.
- The last picture ends in **Test yourself**, six questions on that lesson alone.
- During a question the **Lessons** button opens the lesson from its first picture and nothing is marked, so it never gives the answer away. Back returns to the same question. In the sprint the clock stands still meanwhile and you return to a fresh question.
- After each answer a button names the picture that explains it, and the result lists the pictures behind every miss. Each opens that picture, and Back returns to where you were.
- Lessons can be reopened from the Library, each job page, each practice card and every playground.

**Progress.** A lesson counts as read when you reach its last picture. Lessons read is one of four equal parts of the progress shown in the hub (with jobs, practice stars and glossary terms), so reading all eleven and finishing the rest reaches 100%.

## The 13 checks

Hierarchy (largest text at least 1.5× the next), size steps (at most 4, each 15% apart), alignment (at most 3 lines, none "almost" aligned), margins (7% of the short side), proximity (gaps inside a group at most 60% of gaps between groups), typefaces (at most 2), letter-spacing, line length (45–75 characters, 18–38 in Chinese), line height (1.35–1.75 for text), contrast (4.5:1, or 3:1 for large text), colour count (at most 3 hues), overlap, and grid. All thresholds are in `GD.STD` in `src/core.js`.

These are good defaults, not laws. The game says so too.

## Notes on what is approximate

- The history posters are new pages drawn by the game in the manner of each period. They are not historical works.
- The real works in the lessons are simplified drawings made by the game, labelled "After" with the designer, the work and the year. They show the idea of the piece, not its exact appearance, and no image of the original is included.
- Kerning targets are an estimate (equal white area between letters), not a type designer's judgement.
- The colour wheel is the screen wheel (red, green, blue). A painter's wheel places partners a little differently.
- Typeface questions use the fonts installed on your computer, so samples differ slightly between machines.

## For development

```
node scripts/build.js    # src/*  ->  index.html
node --test test/        # 24 tests
```

| File | Holds |
|---|---|
| `src/core.js` | Colour maths, the 13 checks, page generators, quiz and drill tasks, scoring. No DOM, so it runs in node. |
| `src/jobs.js` | The nine jobs: the client's piece and one reference solution each. |
| `src/history.js` | Timeline, Swiss Style, grid and colour texts. |
| `src/terms.js` | Glossary. |
| `src/text.js` | Every interface string as `[English, 中文]`, and the wording of each rule. |
| `src/lessons.js` | The lesson registry, the drawing kit for lesson pictures, and the table that maps every rule, flaw, quiz answer, eye task, drill, job and practice round to the lesson picture that explains it. No DOM. |
| `src/lesson-layout.js`, `src/lesson-type.js`, `src/lesson-colour.js`, `src/lesson-swiss.js` | The eleven lessons: texts as `[English, 中文]` and their pictures. |
| `src/learn.js` | The lesson and lesson-list screens, the gate that opens a lesson before a test, the links from answers and results back to a picture. |
| `src/view.js` | Draws a page and measures what the browser laid out. |
| `src/fx.js` | Sound (generated in the browser, no audio files), confetti, count-up numbers. |
| `src/play.js` | The library playgrounds: rule sliders, time machine, Swiss switchboard, grid painter, colour lab. |
| `src/drills.js`, `src/studio.js`, `src/app.js`, `src/gloss.js` | Practice rounds and the sprint, the editor and free studio, screens and badges, glossary panel. |
| `../shared/transfer.js` | The progress code under Settings (move progress to another device). Shared by all the games and packed into `index.html` by the build. |

The tests check, among other things, that in every "which is better" pair the good page passes all checks and the other fails exactly one; that each job's reference solution passes all 13 checks in both languages; that quiz answers stay away from the borders between options; and that every text exists in both languages. For lessons they check that each tested topic has a lesson with all six parts in both languages, that every period and every Swiss habit has its own picture, that every real example carries a source with a year, that every question and practice round maps to a lesson picture, that a lesson's own test asks only about that lesson, and that the gate and the progress record are wired in.

URL flags for testing: `?lang=en|zh`, `?seed=7`, `?day=20261223` (pretend it is that date, to test today's five and the streak).

`scripts/walk.browser.js` is a press-everything check for the lessons. Load it in the page (for example paste it into the browser console on `index.html`) and run `await __walk()`. It opens every lesson picture and moves every control, starts every test and checks the lesson comes first, opens the lesson during a question and checks nothing is marked and Back returns to the same question, answers every lesson test and follows each link to its picture and back, follows the review links on results, presses the lesson buttons on every other screen, and reports controls that did nothing, sideways overflow and stray "undefined". It returns `{ errs, dead, ... }`; `errs` must be empty and `dead` is read by hand. It restores your saved progress when it ends. Run it once in English at desktop width and once in Chinese at 375 px.
