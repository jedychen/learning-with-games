# Think Again · 三思

A bilingual (English / 中文) game for learning philosophy, East and West, ancient and modern.
It is a **storybook**: for every thinker you first read what happened to them (a trial, an exile, a failed experiment, a famous anecdote), and the idea comes last, as the thing that grew out of the story.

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

- **Stories first.** The home page opens on the next unread story and a story of the day. Each story is one page: where and when, three or four short paragraphs, then a guess (which idea did they take from this?) and the ending, "What grew out of it", with the idea itself. The guess is not scored against you. Reading a story lights that thinker's star.
- **Thinker cards** lead with the two stories. The summary, the three ideas and the details come after them.
- **Eight big questions** (How should I live? What is right? What can I know? What is real? Who am I? How should we live together? Does life have meaning? What now?). Each is six steps: take a stand, read the thinkers' stories, who said it, match ideas, put in order, name the idea.
- **Thought Lab.** No answer is marked right. Each choice shows which thinkers stand with you and what the others would reply. Some scenes can be played with: replace the ship's planks one by one, draw your lot from behind the veil.
- **Ask the sages.** Six everyday problems. Four pieces of advice with no names; pick the one you would follow, then see whose it was and why they said it.
- **Practice.** Twelve kinds of round, starting with **Whose story?** (one line from a life, pick the thinker), a 60 second sprint, and today's five (one puzzle and four questions, with a daily streak). **The debate** puts two real opponents side by side and asks you to hand four claims to the right one. A wrong answer also explains the option you picked, and goes into a **review deck** that empties as you get those questions right.
- **Library.** The bookshelf of all 114 stories in chapters by age, with a filter by tradition and a tick on the ones you have read; the star map (time from left to right, one band of sky per tradition; point at a star to light up who shaped it, who it shaped and who it argued with), the thinker gallery, schools, ideas, East meets West, and logic. Names of thinkers and ideas inside any explanation open their card.
- **Stars.** A star is dim until you read one of the thinker's stories or open their card, lit once you have met them, and shines after three right answers about them. The home screen shows the whole sky filling in.
- **Me.** A radar of seven leanings built from your own stands, the three thinkers who think most like you, badges, and your record of stands.
- **Settings.** Language, Paper (the default) or Night, sound, and Reset progress.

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
- No quotation from anyone who died after 1900. Their views are paraphrased. Sayings are given only for earlier thinkers and name the source.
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

`check.js` validates the content files against the fixed lists of thinkers, ideas and schools. `check-stories.js` validates the story files (two per thinker, lengths in both languages, a teaser that does not name the thinker, the two stories of a thinker leading to two different ideas, no quotation from the recent dead). `build.js` packs `src/` into `index.html`. The tests cover the content, every reference, the fairness rules across 300 seeds, the logic forms by brute force, both languages of every label, the build, and the second edition: a unique sign for every thinker, a star map with no overlapping stars, debates, the review deck and the everyday problems; and the storybook edition: all 114 stories, fair Whose story? questions, the guess before the ending, and both looks.

| File | What it holds |
|---|---|
| `src/thinkers-west1.js`, `thinkers-west2.js`, `thinkers-east.js` | The 57 thinker records |
| `src/stories-west1.js`, `stories-west2.js`, `stories-east.js` | The 114 stories, two per thinker |
| `src/ideas.js` | Ideas and schools |
| `src/labs.js` | Thought experiments, leanings, pairs, fallacies, logic sets, the eight questions |
| `src/ask.js` | The six everyday problems and four thinkers' advice for each |
| `src/core.js` | The engine: the story order, next unread story, story of the day and the guess; question builders, fairness rules, debates, review reshuffle, star levels, scores, ranks, leanings, the daily set |
| `src/view.js` | The 57 signs and their frames, the star-map layout, the puzzle scenes in a paper and a night palette, the radar |
| `src/drills.js`, `play.js`, `app.js` | Rounds and sprint; thought lab, library and bookshelf; shell, story reader, cards, progress, settings |
| `src/text.js`, `style.css`, `fx.js` | Interface words in both languages; styling; sound and confetti |

URL flags for testing: `?lang=en` or `?lang=zh`, `?seed=5` (repeatable questions), `?day=20261222` (pretend it is that day). Test hook: `window.__TA__`. Storage key: `think-again`.
