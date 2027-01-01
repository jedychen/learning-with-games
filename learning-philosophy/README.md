# Think Again · 三思

A bilingual (English / 中文) game for learning philosophy, East and West, ancient and modern.
It is a **storybook**: for every thinker you first read what happened to them (a trial, an exile, a failed experiment, a famous anecdote), then that thinker's philosophy in short, each idea with the original text from their own book. Nothing else is on the page.

Its look is a **light paper storybook**: warm paper, dark ink, large reading type, a framed page for each story. Every thinker has their own small sign, and a star map shows who shaped whom. A night look is still there in Settings. (Each learning game in this family has its own look; this one shares nothing visual with the stock or design games.)

Open `index.html` with a double click. Nothing is loaded from the network and progress stays in the browser on this device.

## What is in it

| | |
|---|---|
| **114 stories** | Two for every thinker: something from their life, and the story they are remembered for. Each is marked as from life, a legend, or a story they told themselves, and names its source. |
| **57 thinkers** | 37 from Greece, Rome, Europe and America; 20 from China, India, Japan and the Islamic world. From Laozi and Heraclitus to Rawls and Peter Singer. |
| **66 ideas** | Each with a definition, a comparison from daily life, an example and the usual misunderstanding. |
| **30 schools** | Who belongs, what they share, when and where. |
| **14 thought experiments** | The runaway tram, Plato's cave, the ship of Theseus, Zhuangzi's butterfly, Mencius's child at the well, the experience machine, the veil of ignorance, the ring of Gyges, Singer's pond, the Chinese room, the chariot, Sisyphus, the state of nature, Mencius's sheep. |
| **13 East and West pairs** | The same thought found twice, and where the two part ways. |
| **Logic** | Seven argument forms and ten common fallacies. |
| **57 signs** | One small drawing per thinker for the idea they are remembered for: Zhuangzi's butterfly, Kant's starry sky, Popper's one black swan, Camus's boulder. The frame shows the tradition, the colour shows the school. |
| **6 everyday problems** | A colleague takes credit for your work, a safe job or the one you love, grief, your phone. Four thinkers answer each. |

## How it plays

- **Stories first.** The home page opens on the next unread story and a story of the day. A story page opens with the person in short, then has two parts and no more: **the story** told in full (six to nine paragraphs, about 500 to 600 English words: a scene, the people in it, a turn, an ending, with no lesson inside it), and **the thinker's philosophy** in short (their core claim and three ideas, taken from the thinker's own record), which stands after the person's last story only, so it is read once. Under each idea stand **the thinker's own words**: the passage from their book, with the place in it. The original is shown whenever it is Chinese or English; anything else is marked as translated. A story counts as read when the end of its text comes into view.
- **A person's stories.** Each person has two stories, side by side in the reading order, and the top of a story says which it is ("Story 1 of 2 about Confucius"); the Next control says the same for the story it leads to. Before the story comes the person in short: a line with the place they lived (each person's `home`) and a line with their dynasty or age and years, which always show, then their one-line description and a few sentences on their life, open on the person's first story and folded on the second. The person's philosophy is read once: it follows their last story. An earlier story ends with a line naming the story the philosophy comes after, and counts as read when that line is reached. All class names of this part start with `stb`.
- **From one story to the next.** Every story page ends with one large control that names the next story and its thinker, a quieter one for the story before, and two small arrows beside the count at the top; on a keyboard the right and left arrow keys do the same. The next story always opens at its top. The order is the list the story was opened from: opened from the home page (or anywhere else) it is all 114 stories in the order the thinkers were born, the same order the home page starts in; opened from the Library with a tradition chosen it is the stories of that tradition, and the count and the control say so ("China · 4 of 24"). On the last story of a list the control leads to a story not read yet (from that list first, then from any), and once every story is read it leads to the list of stories. All of its class names start with `stn`.
- **Original names.** In Chinese, everyone from outside China carries their name in Latin letters: 苏格拉底 Socrates on cards and lists, 凯勒丰（Chaerephon）at first mention inside a story. In English, Chinese people carry their Chinese name: Laozi 老子, Yin Xi (尹喜). Reading a story lights that thinker's star.
- **Thinker cards** lead with the two stories, folded to a title and one line (the first is open in a question's "read the stories" step); opening one shows the story. The summary, the three ideas and the details come after them.
- **Eight big questions** (How should I live? What is right? What can I know? What is real? Who am I? How should we live together? Does life have meaning? What now?). Each is six steps: take a stand, read the thinkers' stories, who said it, match ideas, put in order, name the idea.
- **Thought Lab.** No answer is marked right. Each choice shows which thinkers stand with you and what the others would reply. Some scenes can be played with: replace the ship's planks one by one, draw your lot from behind the veil.
- **Ask the sages.** Six everyday problems. Four pieces of advice with no names; pick the one you would follow, then see whose it was and why they said it.
- **Practice.** Twelve kinds of round, starting with **Whose story?** (one line from a life, pick the thinker), a 60 second sprint, and today's five (one puzzle and four questions, with a daily streak). **The debate** puts two real opponents side by side and asks you to hand four claims to the right one. A wrong answer also explains the option you picked, and goes into a **review deck** that empties as you get those questions right.
- **Library.** The bookshelf of all 114 stories in chapters by age, with a filter by tradition and a tick on the ones you have read; the star map, drawn as a chart of lives (see below), the thinker gallery, schools, ideas, East meets West, and logic. Names of thinkers and ideas inside any explanation open their card.
- **The star map.** One scroll box in which three things stay put: the ruler of years on top, the tradition names on the left, and under the ruler the ribbon of dynasties or ages of the band on screen (Spring and Autumn, Tang, Southern Song; Kamakura, Meiji; Abbasid Caliphate; Classical Greece; Enlightenment, Cold War). Each thinker is a line from birth to death on the true scale of years, with their sign at the birth end and three lines beside it: name, years, and the dynasty or age they mostly lived in. Uncertain dates are drawn dashed, and a living person's line runs to today. Point at a life (or press it) and a window of its years runs down the whole chart, so the people alive at the same time in other traditions stand inside it; the ruler shows the two years, the ribbons mark the periods, and a reading line at the bottom says it in words. Press a period in a ribbon and everyone alive then, in any tradition, stays lit while the rest dim; press it again to clear. With a mouse a hairline follows the pointer and the ruler shows its year. The ruler is uneven on purpose (crowded centuries get more room) and shows a double mark wherever its pace changes. The periods are in `P.PERIODS` in `src/core.js` and the layout is `V.lives` in `src/view.js`; the thinker card shows the period next to the years.
- **Stars.** A star is dim until you read one of the thinker's stories or open their card, lit once you have met them, and shines after three right answers about them. The home screen shows the whole sky filling in.
- **Me.** A radar of seven leanings built from your own stands, the three thinkers who think most like you, badges, and your record of stands.
- **Settings.** Language, Paper (the default) or Night, sound, and Reset progress.

## Moving between screens

- **The top left, and the other games.** The home page is the screen the game opens on. On every screen the top left is the game's own mark and name. Away from the home page it is a button that leads to this game's home page; on the home page it is not a control. The top bar never links to the page of all the games. That link is the last thing on the home page: a card across the page, **More games / 更多游戏** with the line "All learning games / 全部学习游戏" and an arrow. The marked ways back inside the game are unchanged; the mark is extra. Rounds and the sprint hide the bar and keep their own way out.
- **One click does one thing.** One listener opens every story and every card, from four names on a control: `data-st` (story), `data-t` (thinker), `data-i` (idea), `data-s` (school). Those names are kept for that alone. Any other control uses another name. (An answer button once shared `data-st`, so choosing an answer in the Thought Lab also tried to open a story and landed in the Library.)
- **Cards open over the page.** A thinker, idea or school card is a sheet on top of the screen you are on. Close returns to that screen untouched. A card opened from a card has a Back button.
- **Every jump remembers where it started.** Going to a story, a puzzle, Ask the sages, the steps of a question, or a round remembers the place you left: the screen, what it showed, and how far down the page you were. Each of those screens shows one way back, and its words say where it leads ("Back to Me", "All stories", "Back to the library"). It returns to exactly that place.
- **The five screens in the top bar are starting points.** Reaching one clears the trail. Moving from story to story, or puzzle to puzzle, keeps the place you first came from. A round, the sprint and the result page are passed through and never returned to. So after any number of page turns the way back on a story still leads to the home page or the Library list the first story was opened from, with the same tradition chosen.
- **The browser's own Back does the same.** Every remembered step (a screen on the trail, an open card, the settings) is also one step in the browser's history, so the Back button and the swipe-back gesture do what the way back on the screen does: close the card first, then return to the place you came from at the same height. On a top-bar screen nothing is remembered and Back leaves the game. Forward changes nothing. The address never changes.

## Fairness rules for the questions

Every quiz item is generated, and the generator refuses borderline cases:

- A wrong option is never a thinker of the same or a kindred school, a teacher or pupil of the right one, or the other half of an East and West pair.
- A wrong idea is never a neighbour of the right idea (same school, same thinker, or listed as close in `src/core.js`).
- Thinkers whose school label is disputed (Kant, Schopenhauer, Nietzsche, Heidegger, Popper, Camus) are never asked in "Which school?".
- "Who came first?" needs at least 80 years between the two births. "Put in order" needs at least 50 years between neighbours.
- A debate only pairs thinkers who really argued with each other and who are not from kindred schools.
- Every answer shows its evidence: the thinker's core claim and dates, the definition, the dates on a small timeline, or the rule of logic.

## Content rules

- Every text is a pair `[English, 中文]`.
- Every idea of every thinker carries `ref`: the thinker's own words from a named place in a named work (chapter, section, page), checked against a text and not written from memory. Books still in copyright (the author died in 1955 or later, or is alive) are quoted in one short sentence only.
- Apart from those references, nobody who died after 1900 is quoted: their views are paraphrased. The longer `saying` on a card is given only for earlier thinkers and names its source.
- Uncertain dates and legends are marked as such (Laozi, the Buddha, Nāgārjuna, Śaṅkara, Huineng, Diogenes).
- Stories follow the same rule: nothing in quotation marks from anyone who died after 1900. A story that tradition tells but that may not have happened is labelled a legend on screen. The one line teaser of a story never names the thinker, so it can be used as a question.
- The leanings profile is a rough sketch for fun, and says so on screen.

## Working on it

```bash
node scripts/check.js
```

```bash
node scripts/check-stories.js
```

```bash
node scripts/build.js
```

```bash
node --test test/
```

To check how the game moves between screens, open the built page in a browser, paste `scripts/walk.browser.js` into the console and run `await __walk()`. It presses every control on every screen (about 2,800 presses) and plays 40 rounds to the end. It first checks the browser's own Back button at a person's pace (13 checks: a puzzle, a story, cards, settings, a round, the sprint, a result page, Forward). It reports any answer that changes the screen, any card that does not close back onto its page, and any jump whose way back is missing or leads somewhere else. It ends on the star map (also on its own as `__walkSky()`): at four scroll positions the ruler, the tradition names, the ribbon on screen and the reading line must stay put; each of the 59 periods must be under a finger (`document.elementFromPoint`), light the right people when pressed and clear when pressed again; and each of the 57 lives must be reachable, show its period uncut, and stay lit after its card closes. Run it at desktop width and at 375 px. It also turns the pages of the whole storybook (`await __walkStories()` runs that part alone): from the start button of the home page through all 114 stories and through each tradition from the Library, checking on every page that the way on is there, names the right story, can be reached by a finger and opens the next story at its top, that the arrow keys work, that the last page has a way on, that reading is recorded, and that the way back still leads to where the first story was opened. Along the way it also checks that running text is never squeezed (a paragraph of some length is at least 140 px wide, on pages and in cards) and that each switch in the settings sits inside its own row; the names used by the chart styles all start with `sk`, and a test keeps them from being used on any other screen. An empty `errs` list means all of it held.

`check.js` validates the content files against the fixed lists of thinkers, ideas and schools, and that every idea has its reference. `check-stories.js` validates the story files (two per thinker, six to nine paragraphs each, lengths in both languages, a teaser that does not name the thinker, the two stories of a thinker leading to two different ideas, no quotation from the recent dead). `build.js` packs `src/` into `index.html`. The tests cover the content, every reference, the fairness rules across 300 seeds, the logic forms by brute force, both languages of every label, the build, and the second edition: a unique sign for every thinker, a star map with no overlapping stars, the chart of lives (periods in order, every life inside its own band and period, no two lives in a row overlapping, ticks ascending, the frozen parts), debates, the review deck and the everyday problems; and the storybook edition: all 114 stories, fair Whose story? questions, and both looks; and moving between screens: no control wired to two actions, a marked way back on every deeper screen.

| File | What it holds |
|---|---|
| `src/thinkers-west1.js`, `thinkers-west2.js`, `thinkers-east.js` | The 57 thinker records |
| `src/stories-west1.js`, `stories-west2.js`, `stories-east.js` | The 114 stories, two per thinker |
| `src/ideas.js` | Ideas and schools |
| `src/labs.js` | Thought experiments, leanings, pairs, fallacies, logic sets, the eight questions |
| `src/ask.js` | The six everyday problems and four thinkers' advice for each |
| `src/core.js` | The engine: the story order, next unread story, story of the day; question builders, fairness rules, debates, review reshuffle, star levels, scores, ranks, leanings, the daily set |
| `src/view.js` | The 57 signs and their frames, the star-map layout, the puzzle scenes in a paper and a night palette, the radar |
| `src/drills.js`, `play.js`, `app.js` | Rounds and sprint; thought lab, library and bookshelf; shell, story reader, cards, progress, settings |
| `src/text.js`, `style.css`, `fx.js` | Interface words in both languages; styling; sound and confetti |
| `../shared/transfer.js` | The progress code under Settings (move progress to another device). Shared by all the games and packed into `index.html` by the build |

URL flags for testing: `?lang=en` or `?lang=zh`, `?seed=5` (repeatable questions), `?day=20261222` (pretend it is that day). Test hook: `window.__TA__`. Storage key: `think-again`.
