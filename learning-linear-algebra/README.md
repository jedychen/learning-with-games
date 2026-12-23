# Square One · 从一格开始

Linear algebra you can see, in English and 中文. You drag two arrows, the whole grid moves, and that one picture carries the subject: vectors, mixing, matrices, products, the determinant, systems of equations, the dot product, eigenvectors and change of basis.

Open `index.html` with a double click. Nothing is installed and nothing is sent anywhere.

## Format

Every learning game starts by choosing the format that fits its subject. For mathematics that format is: do it with your hands, and see where it is used. So the main action here is dragging arrows and watching the grid move, and each chapter opens with a real use of the idea (a game character jumping, a phone zooming, a search engine ranking pages) shown as a small moving picture beside the text. The picture changes with each paragraph, and most of them can be played with. Who invented an idea and when is left out: it does not help you use it.

## What is inside

- **Path**: nine chapters, each one a question (What is a vector? What does a matrix do? ...). A chapter is one trail: a real use, three steps, a second real use, three more steps, a short test. The Continue button always knows what comes next. Nothing is locked.
- **54 steps** of four kinds: drag and see, predict then check, put moves in order, tidy a table of equations. Three stars for a step solved without a hint.
- **18 real uses**, two per chapter, each with its own moving picture: a game jump, a ferry in a current, a claw machine, screen colours, pinch and twist on a photo, fonts, the photo editor, AI layers, digital zoom, the selfie mirror, a recipe, a CT scan, game lighting, search by meaning, a swaying tower, PageRank, the Manhattan grid, JPEG. Each has four short paragraphs; the picture has one part for each, and a button or the pointer lets you try it.
- **Practice**: today's five, a 60 second sprint, mixed ten, six questions per chapter, and "Fix my mistakes", which keeps every question you got wrong until you get it right. Questions are generated, so they are new every time.
- **Playground**: any 2 by 2 matrix. Drag the arrows or press a ready-made move, play it as an animation, and read the determinant, the inverse and the eigenvalues.
- **Notebook**: the real uses with their pictures, 51 words each with a comparison, a tiny example and the usual trap, and a one page summary.
- **Me**: rank (Point, Line, Plane, Space, Hyperspace), badges, numbers per chapter.
- **Settings**: language, look (paper or blackboard), sound, and Reset progress.

## Files

| File | What it holds |
|---|---|
| `src/core.js` | The maths, the question generators, ranks. No screen code, so it runs in node. |
| `src/plane.js` | Draws every picture (grid, arrows, shapes) and handles dragging. |
| `src/chapters.js` | The nine chapters and their 54 steps. |
| `src/stories.js`, `src/terms.js` | The text of the 18 real uses and the 51 glossary words. |
| `src/scenes.js` | The small engine that plays a moving picture: a drawing kit, the parts, buttons and the pointer. |
| `src/scenes-a.js`, `-b.js`, `-c.js` | The 18 moving pictures, one for each real use, with the same id as its text. |
| `src/text.js` | Every label, as a pair `[English, 中文]`. |
| `src/stops.js`, `src/drills.js` | Run a step; run a round of questions and the playground. |
| `src/app.js` | Screens, saved progress, rewards, settings. |
| `src/style.css` | The graph paper notebook look. |

Progress is saved in this browser under `square-one`. The game also writes `lwg:learning-linear-algebra` for the home page of all games (steps solved, stars, real uses seen).

## Build and test

```bash
node scripts/build.js
```

Packs `src/` into the single `index.html`.

```bash
node --test test/
```

Checks the content, every step, every question generator over 300 seeds, the labels in both languages, every moving picture (each part, in both languages) and the build.

```bash
node scripts/check-content.js
```

Checks the real uses (four paragraphs each) and the glossary on their own.

`scripts/walk.browser.js` plays the whole game in a browser through the real buttons. Serve the folder, open `index.html?fast=1&seed=3`, load the script in the page and run `await __walk()`; it returns a report.

Address options for testing: `?lang=en|zh`, `?fast=1` (no waiting), `?seed=n` (same questions each time), `?day=yyyymmdd` (pretend it is another day).
