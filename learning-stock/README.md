# Turning Point · 拐点

Open `index.html` in a browser. It is one file and works offline, in English and 中文.
直接用浏览器打开 `index.html` 即可，单个文件，可离线，中英双语。

## What is inside

- **Explore 探索**: eight real cases. Each asks a question, lets you guess, plays the future, shows the clue, asks how often it works in 100 cases, gives the real number, and leaves you one rule. Nothing is locked. Cases are in `src/story.js` and `src/cases.js`; `test/story.test.js` checks each case against the prices.
- **My method 我的方法**: combine the rules you earned (signals, conditions, stop, exit) and run them on 1,000 real charts from 2018 to 2022, next to random buying and buy-and-hold. The years from 2023 are a separate final exam. The engine is `src/method.js`. Its error range is taken between calendar quarters, because shares move together.
- **Practice 练习**: quick calls, placing a stop, curve puzzles, pattern hunt, and full trading rounds. Each case also links three matching exercises with up to three stars (`src/quest.js`, `src/arcade.js`).
- **Rewards**: XP, 12 ranks, 25 badges, daily goals, a chart of the day and four colour themes. A round is scored mostly on discipline (a signal at entry, a sensible stop, a planned exit), not on luck.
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

## Limits

- Charts in the cases and exercises were chosen with hindsight so the idea is visible. Free charts and the charts in My method are random.
- In My method almost every combination of rules lands within chance of random buying. That is a finding, not a fault. Trying many versions makes it more likely that one looks good by luck.
- The stocks are well-known names that survived, so buying looks better here than it would across a whole market. Many of the 2026 additions were picked because they are large today, which makes this stronger.
- "Within chance" uses a margin grouped by calendar month, because these charts rise and fall together. Counting every case as independent would show four times as many false discoveries.
- Factor results leave out companies that were later delisted, because the source does not have them. That flatters every recipe. Analyst forecasts, a large part of the Barra weights, have no free history and are left out. The feed holds the latest version of each report, so later corrections can leak in.
- The factor recipes follow published descriptions with simpler stand-ins. They are not the institutions' own models. Two Sigma and Citadel do not publish their signals or weights.
- Pattern rules are my own definitions of textbook shapes. Another definition gives other counts and odds.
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

`scripts/balance.js` compares a coin-flip trader with one who waits for signals.
To change the stock list, edit the top of `scripts/fetch_data.py`.

Designed with the rules and checks of [Game-Anything](https://github.com/HKUDS/Game-Anything) (native mode).
US prices: Yahoo Finance. China prices and 大单: Sina Finance. Valuations and accounts: Eastmoney. Keep the data for personal use. Font: Barlow, SIL Open Font License.
Not investment advice. 不构成投资建议。
