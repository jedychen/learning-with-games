# Turning Point · 拐点

Open `index.html` in a browser. It is one file and works offline, in English and 中文.
直接用浏览器打开 `index.html` 即可，单个文件，可离线，中英双语。

## What is inside

- **Explore 探索**: eight real cases. Each asks a question, lets you guess, plays the future, shows the clue, asks how often it works in 100 cases, gives the real number, and leaves you one rule. Nothing is locked. Cases are in `src/story.js` and `src/cases.js`; `test/story.test.js` checks each case against the prices.
- **My method 我的方法**: combine the rules you earned (signals, conditions, stop, exit) and run them on 1,000 real charts from 2018 to 2022, next to random buying and buy-and-hold. The years from 2023 are a separate final exam. The engine is `src/method.js`. Its error range is taken between calendar quarters, because shares move together.
- **Practice 练习**: quick calls, placing a stop, curve puzzles, pattern hunt, and full trading rounds. Each case also links three matching exercises with up to three stars (`src/quest.js`, `src/arcade.js`).
- **Lessons 课程**: under Learn. Fifteen lessons, one for each idea the game tests, and each is read before its test. A lesson has eight parts, in this order: what it is (with a picture from daily life), how to recognise it, real examples from the game's own data (one where it worked, one where it failed, one for each answer of its quick call), why it matters for a turn, how it is calculated, common misreadings, the exact rules its tests are marked by, and **Test yourself**, which starts its test. How the pieces fit:
  - The lesson list and the three steps of each lesson are in `src/lessons.js`. What was added to each lesson (calculation, why it matters, marking rules in words, the finder of worked and failed examples) is in `src/teach.js`, which has no screen code so node can test it.
  - A lesson reuses what was there: the indicator guide and its traps (`src/text.js`), the rule lists of the quick calls (`Q.rules`, the same list the Rules button shows during a test), the goal lists of the tests, the measured rows of the per-example analysis (`src/explain.js`, `src/notes.js`), the measured odds of its case, the term panels (`src/terms.js`) and the atlas shapes. Longer theory stays in the term panels and the atlas; the lesson links to them.
  - Lesson first: the card of a test and the Investigate button of a case offer the lesson first until it has been read, with a button to skip it. Every test screen has a lesson button (in a trading round it is in the Goals tab), and the lesson's return button leads back to the same question. Examples in a lesson opened from a question never use that question's stock.
  - A wrong answer links to the part of the lesson that explains it (the rule list of the right answer, the stop rule, the discipline rules, how to find a shape) and returns to the same result.
  - The measured odds of a lesson's case show in the lesson only after that case is solved, because estimating them is step 4 of the case.
  - A lesson counts as read when its Test yourself section has been reached or one of its tests was started from it. "Lessons read" is the fourth part of the progress record `lwg:learning-stock`, next to cases, stars and shapes.
- **Rewards**: XP, 12 ranks, 25 badges, daily goals, a chart of the day and four colour themes. A round is scored mostly on discipline (a signal at entry, a sensible stop, a planned exit), not on luck.
- **Top left and More games 左上角与更多游戏**: Explore is the game's home page, the screen it opens on. The bar starts with the game's mark and name on every screen: away from home it goes to the home page, on the home page it is not a button (`shell()` in `src/app.js`). No bar links to the other games. The way there is one **More games 更多游戏** card, with the line "All learning games 全部学习游戏", at the end of the home page's content and only there; it leads to `../index.html` (`SCREENS.map` in `src/cases.js`, class `hub`). Screens without a bar (a case, a trading round, a quick call, the stop game, a shape hunt) keep their own way out.
- **Look**: `src/style.css` and `src/world.js`. The mountain ridges are drawn from real closing prices. New interface text is in `src/words.js`.
- **Today 今日**: under Market. Type a code (159915, 600519, AAPL) to fetch the latest daily and 60-minute bars for one stock or fund. The page then reads the latest session hour by hour and the last weeks: opening gap, path of the day, volume against the usual for each hour, weekly and monthly stage, signals with their tested odds, finished shapes, the buy and sell checklist, and the price levels to watch. The rules are in `src/today.js`, the screen in `src/live.js`. Nothing is sent to an AI model. This is the only screen that needs the local server, see below.
- **Industry ETFs 行业ETF**: 46 Chinese industries, one fund each, with the latest chart and readings. Sort by any column, then practise on a fund.
- **Factors 因子**: score the 300 largest A-shares each month with nine factors, starting from recipes by MSCI, Two Sigma, AQR, Liu-Stambaugh-Yuan and a Chinese broker, or your own weights. 2023 to 2026 stays sealed until you open it. Also lists the weights these institutions have published.
- **Analysis 解析**: after every chosen chart, the review explains why that chart suits its exercise, checks it against what a good example needs, and says what to be careful about. Random charts, real pattern and signal examples, the drawn-price curves, the statistics tables and the factor recipes each have their own analysis. The words are in `src/notes.js` and the numbers are measured by `src/explain.js`. After new data, run the tests: they fail if a chart has no note or if one of the main statistical claims is no longer true. Other wording about single charts has to be reread by hand.
- **Clickable terms 名词解释**: any dotted word opens a panel with a plain explanation, a picture from daily life and how to use it. Words and aliases are in `src/terms.js`, the finder and panel in `src/gloss.js`. The 60 形态 names open their atlas text.
- **Opinion 我的看法**: while playing, the side panel shows a buy or sell opinion, the four conditions behind it, and a reading of MACD, RSI, ATR, volume and large orders. The rules are in `src/coach.js`, and `scripts/coach.js` measures how well they did. It can be hidden with the button or the H key.
- **Pattern hunt 形态猎手**: find 60 形态 in real charts by marking their points.
- **Indicators 指标台**: bend a price line and watch RSI, MACD and ATR react. Includes the tested result of every signal.
- **Atlas 形态图鉴**: all 60 shapes with a drawing, the reasoning, a trade plan, real examples and real odds.
- **Progress code 进度码**: Settings can copy a progress code or take one from another device. It comes from `../shared/transfer.js`, which `scripts/build.js` packs into `index.html`.

## Rules the game follows

- Orders fill at the next day's open. Stops that are gapped through fill at the open, not at the stop price.
- Charts switch between 2-hour, day, week and month bars (keys 1 to 4). Longer bars include only days already played, so the last week or month is unfinished. 2-hour bars exist from August 2022 for China and January 2024 for the US.
- Stage: price above or below its 30-week (10-month) average, and whether that average is rising.
- Each trade risks 1% of the account (1R). No borrowing.
- A-shares and ETFs: long only, lots of 100, T+1. A buy order cannot fill on a day that opens or closes at limit-up (涨停). It waits for the next open and is sized again for 1R. This is strict: an order that could have filled before the price ran to the limit is also held back. ETFs pay no stamp duty. Short selling is available on US charts only.
- Factors: only accounts already announced that day, bought at the next open, held to the next month-end, trading costs charged. Limit-up and suspended stocks are skipped.
- Indicators, signals and patterns use past bars only. `test/` checks this.
- A question shows what it is marked by. Before the answer, the chart shows every series the answer and its explanation depend on: MACD, RSI, ATR, volume, large orders, the averages that define a shape, and the weekly chart with its 30-week average where the text speaks of weeks. After the answer the same panes stay and read the question day, so the numbers match the explanation. `Q.sight(kind, q)` in `src/quest.js` is the one place that says what each question kind draws, `C.SEE` and `C.TF` in `src/story.js` say it for the cases, and `test/sight.test.js` fails if a marking rule reads a series that was not drawn.
- Nothing shown before the answer gives it away: charts stop at the question day, and the lesson of a question does not use its stock.

## Limits

- Charts in the cases and exercises were chosen with hindsight so the idea is visible. Free charts and the charts in My method are random.
- In My method almost every combination of rules lands within chance of random buying. That is a finding, not a fault. Trying many versions makes it more likely that one looks good by luck.
- The stocks are well-known names that survived, so buying looks better here than it would across a whole market. Many of the 2026 additions were picked because they are large today, which makes this stronger.
- "Within chance" uses a margin grouped by calendar month, because these charts rise and fall together. Counting every case as independent would show four times as many false discoveries.
- Factor results leave out companies that were later delisted, because the source does not have them. That flatters every recipe. Analyst forecasts, a large part of the Barra weights, have no free history and are left out. The feed holds the latest version of each report, so later corrections can leak in.
- The factor recipes follow published descriptions with simpler stand-ins. They are not the institutions' own models. Two Sigma and Citadel do not publish their signals or weights.
- Pattern rules are my own definitions of textbook shapes. Another definition gives other counts and odds.
- On a narrow screen a trading round shows volume and one more pane under the price. The "Pane" button next to the timeframes switches it, and the Indicators tab lists every reading.
- `test/sight.test.js` covers quick calls, the stop game, the shape hunt, the curve puzzles, the discipline score and the cases. The factor task and the self-check questions inside a lesson have no chart question and are not covered.
- Large-order flow is Sina's estimate. US charts have none, because no free public source was found. ETF history starts in early 2025, so older ETF charts hide that pane.
- Some funds are young: satellites and aerospace start in 2025, grid equipment in 2024.

## Today screen: the local server

    python3 scripts/serve.py               # then open http://127.0.0.1:4188

A page cannot download prices by itself, so `scripts/serve.py` serves this folder and answers one request, `/api/quote?code=159915`, with fresh bars from Sina (China) or Yahoo (US). It needs only Python 3, listens only on this computer, and accepts nothing but a six-digit code or a US ticker. `npx http-server` or `python3 -m http.server` show the game too, but cannot fetch prices, so the Today screen will ask for this server. Add a port number to use another port.

## Update the data

Run these from this folder. Needs Python 3 and Node 20, nothing to install.

    python3 scripts/fetch_data.py          # prices, 2-hour bars and 大单; a few minutes. Add CN, ETF, US or a code to fetch less
    python3 scripts/fetch_factors.py       # valuations and accounts for the factor screen; about 5 minutes
    node scripts/analyse.js
    node scripts/coach.js
    node scripts/factors.js
    node --test test/
    node scripts/build.js

`test/sight.test.js` checks that every question shows what it is marked by, and `test/lessons.test.js` that every test, case and quick-call topic has a lesson with all its parts in both languages and a real worked and failed example.

`scripts/walk.browser.js` is a check to run in the browser: open the game with `?fast` in the address, paste the file into the console and run `await __walk()`. It presses every control on every screen, checks on each question screen that the chart shows what the answer needs before and after answering, walks every lesson, follows the wrong-answer links there and back, and returns `{ errs: [...] }`; an empty list means every rule held. It puts the saved progress back when it ends.

`scripts/balance.js` compares a coin-flip trader with one who waits for signals.
To change the stock list, edit the top of `scripts/fetch_data.py`.

Designed with the rules and checks of [Game-Anything](https://github.com/HKUDS/Game-Anything) (native mode).
US prices: Yahoo Finance. China prices and 大单: Sina Finance. Valuations and accounts: Eastmoney. Keep the data for personal use. Font: Barlow, SIL Open Font License.
Not investment advice. 不构成投资建议。
