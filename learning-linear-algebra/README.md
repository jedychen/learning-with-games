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
- **Theory cards**: 25 reference cards with the complete mathematics behind the game, one for every idea it touches. They open in a panel beside the work from a Theory button on every step, real use, question, chapter and in the playground, and from any underlined word in the text. See the next section.
- **Notebook**: the real uses with their pictures, the list of all theory cards, 51 words each with a comparison, a tiny example and the usual trap, and a one page summary.
- **Me**: rank (Point, Line, Plane, Space, Hyperspace), badges, numbers per chapter.
- **Settings**: language, look (paper or blackboard), sound, and Reset progress.

## Theory cards

The game teaches by moving pictures. The cards are for the moment you want the whole theory written down. The 25 cards are: vectors, adding and scaling, length, linear combinations and span, independence, basis and dimension, linear transformations, the matrix, the named moves, matrix times vector, the product, the inverse, the determinant, its sign and zero, systems of equations, elimination, the number of solutions, the dot product, angles, projection, least squares, eigenvectors, powers, coordinates in a basis, and diagonalization.

Every card has the same parts, in both languages:

1. The idea in one plain sentence.
2. A picture you can move (drag an arrow or a point, or press a button), with the numbers that go with it.
3. The definition with its notation, also for n dimensions where the idea is general.
4. The formulas, for 2 by 2 and in general form.
5. A worked example with real numbers, step by step.
6. Why it is true.
7. Common mistakes.
8. The words on this card, the cards it builds on and leads to, and the places where the idea is played.

**How a card opens.** On a wide screen (1240 px and more) the card is a side panel and the page makes room for it, so the step stays usable beside it. On a narrower screen the panel slides over the page, and on a phone it covers the screen. Close (or the Escape key) always leads back to the same page at the same scroll position. A link inside a card opens the next card and a Back button appears; Back returns to the card before, at the line where you left it. "All cards" shows the list.

**Where it is played.** Each card lists its chapter, steps and real use. Pressing one goes there and shows a small "Back to: ..." button at the bottom of the screen. It returns to the page, the scroll position and the card you came from.

**During a question.** While a question has no answer yet, the picture on a card stands still and shows no numbers, so it cannot be used as a calculator for that question. The links to steps are switched off for the whole round, so a round is never lost by accident. The worked examples never use the matrices that the questions draw from. After the answer the picture moves again.

**One source, two sizes.** The glossary (`src/terms.js`) is the short form and a card is the full form. Every glossary word belongs to exactly one card (`words` on the card). Pressing a word anywhere opens its card with the short entry for that word on top, marks the word as read (as before) and marks the card as opened. The traps of the words are listed first under "Common mistakes".

### Adding a card

Cards live in `src/theory-a.js` (chapters 1 to 3), `src/theory-b.js` (4 to 6) and `src/theory-c.js` (7 to 9). The order in the files is the order in the list. A card is one object passed to `T.add`:

```js
{ id: 'dot', ch: 'dot', n: ['The dot product', '点积'],
  words: ['dot', 'perpendicular'],          // glossary words that belong to this card
  pre: ['length'], next: ['angle'],         // cards it builds on and leads to
  one: [en, zh],                            // the idea in one sentence
  def: [[en, zh], ...],                     // paragraphs of the definition
  fx: [['u·v = u₁·v₁ + u₂·v₂', [en, zh]]],  // formulas, each with an optional note
  ex: { q: [en, zh], steps: [[en, zh], ...],
        check: () => [['11', fmt(dot([4, 2], [1, 3]))]] },  // each number the text states, with the same number computed by LA
  why: [[en, zh], ...], traps: [[en, zh], ...],
  pic: { S: { u: [3, 1] },                  // the state of the picture
         tip: [en, zh],
         draw: S => ({ r: 6, vecs: [{ v: S.u, c: 'u', id: 'u' }] }),  // a PLANE picture; an id makes a thing draggable and names the key of S it moves
         read: S => [[[en, zh], value]],    // the numbers under the picture
         btns: S => [['more', [en, zh]]], press: (S, id) => { ... } } }  // optional buttons
```

Writing formulas, in `fx` and between backticks inside any text: `[a, b; c, d]` is a matrix (first column red, second green, as everywhere in the game), `[x; y]` a column, `[2, 1 | 7; 0, 1 | 3]` a table with a bar, `{a // b}` a fraction. Small raised and lowered characters (`v₁`, `A⁻¹`, `aᵢⱼ`) are typed as they are and set as real sub and superscripts. Words of the glossary are turned into links by themselves, once per part of a card.

Then tell the game where the idea is played. In `src/theory.js`: every step is matched to cards through the glossary words it lists (`terms` on the step in `src/chapters.js`, read by `ofStop`), every kind of question to one card (`KIND`) and every real use to one card (`STORY`). A new glossary word needs its card, and a new word form that should be found in text goes into `ALIAS`.

The tests fail when a chapter, step, kind of question or real use has no card, when a word is on no card or on two, when a part or a language is missing, when a link leads nowhere, when a number in a worked example differs from what `LA` computes or appears in the text without being checked, when a picture has nothing to move, or when an example uses a matrix from the question pools.

## Files

| File | What it holds |
|---|---|
| `src/core.js` | The maths, the question generators, ranks. No screen code, so it runs in node. |
| `src/plane.js` | Draws every picture (grid, arrows, shapes) and handles dragging. |
| `src/chapters.js` | The nine chapters and their 54 steps. |
| `src/stories.js`, `src/terms.js` | The text of the 18 real uses and the 51 glossary words. |
| `src/scenes.js` | The small engine that plays a moving picture: a drawing kit, the parts, buttons and the pointer. |
| `src/scenes-a.js`, `-b.js`, `-c.js` | The 18 moving pictures, one for each real use, with the same id as its text. |
| `src/theory.js` | The engine of the theory cards: the list, which card belongs to which step, question and real use, the formula writer and the word links. No screen code, so it runs in node. |
| `src/theory-a.js`, `-b.js`, `-c.js` | The 25 theory cards, by chapter. |
| `src/thpanel.js` | The panel that shows a card: side panel or phone sheet, Back, the list of all cards, the way back from a step. |
| `src/text.js` | Every label, as a pair `[English, 中文]`. |
| `src/stops.js`, `src/drills.js` | Run a step; run a round of questions and the playground. |
| `src/app.js` | Screens, saved progress, rewards, settings. |
| `src/style.css` | The graph paper notebook look. |
| `../shared/transfer.js` | The progress code under Settings (move progress to another device). Shared by all the games and packed into `index.html` by the build. |

Progress is saved in this browser under `square-one` (now also which theory cards were opened). The game also writes `lwg:learning-linear-algebra` for the home page of all games (steps solved, stars, real uses seen).

## Build and test

```bash
node scripts/build.js
```

Packs `src/` into the single `index.html`.

```bash
node --test test/
```

Checks the content, every step, every question generator over 300 seeds, the labels in both languages, every moving picture (each part, in both languages), the theory cards (see above) and the build.

```bash
node scripts/check-content.js
```

Checks the real uses (four paragraphs each), the glossary and the theory cards on their own. `node scripts/check-content.js theory` checks only the cards.

```bash
node scripts/check-scenes.js
```

Presses every button under every moving picture, in each of the four parts, and lists the ones that change nothing. A button is shown only in the parts where it acts: a scene lists them in `on: { key: [parts] }` (for a picture you drag, `on: { drag: [parts] }`). In the other parts the page says that the picture plays by itself. The test suite fails when a shown button does nothing or a working button is hidden.

`scripts/walk.browser.js` plays the whole game in a browser through the real buttons. Serve the folder, open `index.html?fast=1&seed=3`, load the script in the page and run `await __walk()`; it returns a report.

`scripts/walk-theory.browser.js` presses everything that has to do with the theory cards, in the same way: `await __walkTheory()` (or one part: `'pages'`, `'cards'`, `'quiz'`). It opens every Theory button and every underlined word on every step, real use, chapter, question and notebook page and checks that Close leads back to the same place and scroll position. Inside every card it presses every picture button, drags every handle, follows every link and comes Back, goes to every place where the idea is played and returns with the way back. It also checks what a finger would hit in the middle of each button. Run it at desktop width, at about 1000 px and at 375 px: the panel is laid out differently in each.

`scripts/walk-rounds.browser.js` checks the rounds of questions: `await __walkRounds()`. A round must stop when it is left (through the header, by Quit, or at its end): no clock and no key listener may stay alive, and a sprint must not end on another page. A round must also go on where it was when the page is drawn again, for a new language, look or sound in the settings: same question, same score, same clock. The script turns the clock by hand, so a sprint takes no time.

`scripts/walk-header.browser.js` checks the top row on every screen, in both languages: `await __walkHeader()`. The rule: on every screen the first thing in the top left corner is the mark and name of the game. Away from the home page of the game (the Path screen it opens on) they lead to it; on the home page they go to the top of the page. No link to all games is in the top row. The way to all games is one card, "More games / 更多游戏" (class `hub`), at the end of the home page and nowhere else. Nothing may be covered and no page may scroll sideways. The row runs the full width of the window so that the corner is the corner. Run the script on a desktop width, at 375 px and at 320 px.

Address options for testing: `?lang=en|zh`, `?fast=1` (no waiting), `?seed=n` (same questions each time), `?day=yyyymmdd` (pretend it is another day).
