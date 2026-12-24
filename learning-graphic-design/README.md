# Good Eye · 好眼力

A game for learning graphic design from scratch, in English and Chinese. You take nine jobs from clients, see what is wrong with each piece, train the skill behind it, and then fix the piece yourself. Every judgement in the game is measured, and the rule behind it is always one click away.

## Open it

Double-click `index.html`. It is a single file with nothing to install and no network access. Progress is saved in the browser.

Language, light or dark appearance, sound, and **Reset progress** are under Settings.

## What is in it

| Part | What you do |
|---|---|
| **Home** | A poster you can play with (drag the shapes, tap to recolour, shuffle), then four ways in: today's five, the sprint, the free studio and the playgrounds. |
| **Jobs** | Nine pieces, one skill each: hierarchy, alignment, proximity, typefaces, text setting, colour, contrast, a Swiss poster on a grid, and a final poster that needs everything. Each job is a few practice rounds, then the studio. |
| **Studio** | Fix the client's piece: drag, resize by the corner handle, change typeface, colour, alignment, line height and letter-spacing. Each check has a meter that fills as you get closer. Squint, greyscale and margin views, hold to compare with the original, and a hint when you are stuck. Hide the checklist before your first change to earn the third star. |
| **Free studio** | No brief. Add text, squares and circles, rotate and layer them, pick a page size or a starting template, and save the page to My work. |
| **Practice** | Fifteen short rounds: click the flaw on a page, compare two pages and watch the fix animate, tune a page by eye with a slider that shows no numbers, judge contrast, same colour or not, name the scheme, match a colour, match it from memory, build a scheme on the wheel, name the typeface family, kerning, set a paragraph, align and space by eye, find the block that left the grid, and name the movement. |
| **Sprint** | Sixty seconds, one click per question. A wrong answer costs two seconds; three right in a row double the points and six triple them. |
| **Today's five** | Five mixed tasks that change every day. Doing them on consecutive days builds a streak. |
| **Library** | Playgrounds rather than pages: a slider for each of the 13 rules with its pass band · a design history time machine · a Swiss Style switchboard that rebuilds a poster one principle at a time · a grid you can paint on · a colour lab with a draggable wheel, colour-vision views, a simultaneous-contrast demo and a contrast checker that can fix a pair · a glossary of about 40 terms, each with an everyday comparison. |
| **My work** | Rank, points, 14 badges, your free-studio pages, and a before/after of every piece you handed in. |

Underlined words anywhere in the game open the glossary panel.

## The 13 checks

Hierarchy (largest text at least 1.5× the next), size steps (at most 4, each 15% apart), alignment (at most 3 lines, none "almost" aligned), margins (7% of the short side), proximity (gaps inside a group at most 60% of gaps between groups), typefaces (at most 2), letter-spacing, line length (45–75 characters, 18–38 in Chinese), line height (1.35–1.75 for text), contrast (4.5:1, or 3:1 for large text), colour count (at most 3 hues), overlap, and grid. All thresholds are in `GD.STD` in `src/core.js`.

These are good defaults, not laws. The game says so too.

## Notes on what is approximate

- The history posters are new pages drawn by the game in the manner of each period. They are not historical works.
- Kerning targets are an estimate (equal white area between letters), not a type designer's judgement.
- The colour wheel is the screen wheel (red, green, blue). A painter's wheel places partners a little differently.
- Typeface questions use the fonts installed on your computer, so samples differ slightly between machines.

## For development

```
node scripts/build.js    # src/*  ->  index.html
node --test test/        # 20 tests
```

| File | Holds |
|---|---|
| `src/core.js` | Colour maths, the 13 checks, page generators, quiz and drill tasks, scoring. No DOM, so it runs in node. |
| `src/jobs.js` | The nine jobs: the client's piece and one reference solution each. |
| `src/history.js` | Timeline, Swiss Style, grid and colour texts. |
| `src/terms.js` | Glossary. |
| `src/text.js` | Every interface string as `[English, 中文]`, and the wording of each rule. |
| `src/view.js` | Draws a page and measures what the browser laid out. |
| `src/fx.js` | Sound (generated in the browser, no audio files), confetti, count-up numbers. |
| `src/play.js` | The library playgrounds: rule sliders, time machine, Swiss switchboard, grid painter, colour lab. |
| `src/drills.js`, `src/studio.js`, `src/app.js`, `src/gloss.js` | Practice rounds and the sprint, the editor and free studio, screens and badges, glossary panel. |
| `../shared/transfer.js` | The progress code under Settings (move progress to another device). Shared by all the games and packed into `index.html` by the build. |

The tests check, among other things, that in every "which is better" pair the good page passes all checks and the other fails exactly one; that each job's reference solution passes all 13 checks in both languages; that quiz answers stay away from the borders between options; and that every text exists in both languages.

URL flags for testing: `?lang=en|zh`, `?seed=7`, `?day=20261223` (pretend it is that date, to test today's five and the streak).
