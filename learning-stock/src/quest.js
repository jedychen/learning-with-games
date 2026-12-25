/* Progress and mini-games: levels, XP, ranks, badges, daily goals, the discipline score and the question makers. No screens here, so node can test it. */
(function (root) {
'use strict';
const T = root.TP || require('./engine.js'), Q = {};
/* ---------- practice rounds ---------- every text is [English, 中文]. Nothing is locked; story.js says which case each belongs to. */
/* kind: guide, snap, desk (lesson chart), bend, stop, hunt, free, lab, three. */
Q.LV = [
 { id: 'guide', kind: 'guide', n: ['Your first trade', '第一笔交易'], b: ['Buy one real stock, protect it, and sell it. I will tell you what to press.', '跟着提示，用真实行情模拟买入、设置止损和卖出。'] },
 { id: 's_vol', kind: 'snap', topic: 'vol', n: ['Read the volume', '读懂成交量'], b: ['Eight real days. Decide what the volume bar is telling you.', '观察八个真实交易日的量价变化，判断成交量透露了什么信息。'] },
 { id: 'vol', kind: 'desk', lesson: 0 },
 { id: 'b_rsi', kind: 'bend', tool: 'rsi', n: ['Bend the RSI', '拖动价格，改变RSI'], b: ['Three puzzles. Drag the price until RSI does what is asked.', '三道题。拖动价格，让RSI达到题目要求。'] },
 { id: 's_rsi', kind: 'snap', topic: 'rsi', n: ['Read the RSI', '读懂RSI'], b: ['Eight real days. Which RSI signal has just appeared?', '根据八个真实交易日的走势，分别判断当天出现了哪种RSI信号。'] },
 { id: 'rsi', kind: 'desk', lesson: 1 },
 { id: 'b_macd', kind: 'bend', tool: 'macd', n: ['Bend the MACD', '拖动价格，改变MACD'], b: ['Three puzzles. Make the lines cross, or stop them from crossing.', '三道题。让双线按要求交叉。'] },
 { id: 's_macd', kind: 'snap', topic: 'macd', n: ['Read the MACD', '读懂MACD'], b: ['Eight real crosses. Golden or death, above zero or below?', '观察八次MACD交叉，判断是金叉还是死叉，以及交叉发生在零轴上方还是下方。'] },
 { id: 'macd', kind: 'desk', lesson: 2 },
 { id: 'stop', kind: 'stop', n: ['Place the stop', '止损放在哪里'], b: ['Six real buys that worked in the end. Place a stop that survives the dip and stays as close as you dare.', '这六段真实行情在买入后最终都上涨了。试着在不触发止损的前提下，尽量缩短止损距离。'] },
 { id: 'atr', kind: 'desk', lesson: 3 },
 { id: 'f_us', kind: 'free', market: 'US', n: ['A random US stock', '随机美股'], b: ['Nobody picked this chart, so there may be no good trade in it. Your decisions count more than the profit.', '这张图没有经过挑选，也许根本没有好机会。决策质量比盈利更重要。'] },
 { id: 'h_rev', kind: 'hunt', pool: ['double_bottom', 'double_top', 'hs_top', 'hs_bottom', 'v_bottom'], size: 5, leads: 5, n: ['Where trends turn', '找出反转形态'], b: ['Find five reversal shapes in real charts by marking their points.', '在真实行情中找出五个反转形态，依次点出关键点。'] },
 { id: 's_candle', kind: 'snap', topic: 'candle', n: ['Name the candle', '认识K线组合'], b: ['Eight circled candles. Pick the right name.', '观察圈出的八组K线，分别选出对应的名称。'] },
 { id: 'h_con', kind: 'hunt', pool: ['bull_flag', 'asc_triangle', 'desc_triangle', 'rectangle', 'bear_flag', 'sym_triangle'], size: 5, leads: 5, n: ['Where trends rest', '找出整理形态'], b: ['Find five shapes that form while a trend takes a break.', '在趋势暂时停顿的地方，找出五个整理形态。'] },
 { id: 'flow', kind: 'desk', lesson: 4 },
 { id: 'top', kind: 'desk', lesson: 5 },
 { id: 'h_boss', kind: 'hunt', pool: null, size: 8, leads: 3, n: ['Any shape, three leads', '全形态挑战'], b: ['Eight shapes out of all sixty, and only three leads.', '从60种形态中随机抽取8种。你只有3根铅芯。'] },
 { id: 's_stage', kind: 'snap', topic: 'stage', n: ['Read the big trend', '看清大趋势'], b: ['Eight weekly charts with their 30-week average. Name the stage.', '观察八张周K图，结合30周均线判断行情所处的阶段。'] },
 { id: 'knife', kind: 'desk', lesson: 6 },
 { id: 'lab', kind: 'lab', n: ['Build a factor recipe', '搭建因子方案'], b: ['Mix factors that beat the average in the practice years. Then open the sealed years and see whether it was skill.', '调整因子权重，争取在练习期跑赢平均水平。再用封存期的数据检验，看看优势能否保持。'] },
 { id: 'all', kind: 'desk', lesson: 7 },
 { id: 'f_etf', kind: 'free', market: 'ETF', n: ['A random industry ETF', '随机行业ETF'], b: ['Buying only, T+1, and no picked chart. Trade it, or decide that it is not worth trading.', '随机抽取一段行情，只能做多，当天买入次日才能卖出。找不到合适的机会也可以观望。'] },
 { id: 'three', kind: 'three', n: ['Three in a row', '三连战'], b: ['Three random charts, 40 days each. One result for all three. Survive first, then earn.', '连续挑战三段随机行情，每段40天，最后合计成绩。记得控制每一局的风险。'] }
];
Q.GOALS = {
 guide: [['Buy on the signal day or after it', '在信号出现后买入'], ['Protect the profit with a trailing stop', '用移动止损保护利润'], ['Finish with a profit', '以盈利结束']],
 snap: [['5 of 8 right', '答对5题'], ['7 of 8 right', '答对7题'], ['All 8 right', '全部答对']],
 bend: [['Solve one puzzle', '解出1题'], ['Solve two', '解出2题'], ['Solve all three', '解出3题']],
 stop: [['8 points', '得8分'], ['11 points', '得11分'], ['14 points', '得14分']],
 hunt: [['Find half', '找到一半'], ['Find three quarters', '找到四分之三'], ['Find them all', '全部找到']],
 desk: [['Discipline 60 or more', '纪律分达到60'], ['Reach {0}', '成绩达到{0}'], ['Reach {0}', '成绩达到{0}']],
 knife: [['Discipline 60 or more', '纪律分达到60'], ['Finish at 0R or better', '成绩不低于0R'], ['The same, with at most one trade', '成绩不低于0R，且最多交易一次']],
 free: [['Discipline 60 or more', '纪律分达到60'], ['Do not lose money', '不亏钱'], ['Earn 1.5R', '盈利达到1.5R']],
 three: [['Average discipline 60 or more', '平均纪律分达到60'], ['Total above 0R', '总成绩高于0R'], ['Total 3R or more', '总成绩达到3R']],
 lab: [['Mix your own recipe of at least three factors', '自己搭建方案，至少使用三个因子'], ['Beat the average in the practice years', '练习期跑赢平均水平'], ['Still beat it in the sealed years', '封存期仍然跑赢']]
};
/* ---------- ranks ---------- */
Q.RANK = [[0, 'Intern', '实习生'], [120, 'Chart reader', '看盘学徒'], [300, 'Junior trader', '初级交易员'], [550, 'Trader', '交易员'], [900, 'Senior trader', '高级交易员'], [1350, 'Risk manager', '风控经理'], [1900, 'Analyst', '分析师'], [2600, 'Strategist', '策略师'], [3500, 'Fund manager', '基金经理'], [4700, 'Chief investor', '首席投资官'], [6200, 'Market veteran', '市场老将'], [8000, 'Turning point master', '拐点大师']];
Q.rank = xp => { let i = 0; while (i + 1 < Q.RANK.length && xp >= Q.RANK[i + 1][0]) i++; const a = Q.RANK[i][0], b = Q.RANK[i + 1] ? Q.RANK[i + 1][0] : null; return { i, n: [Q.RANK[i][1], Q.RANK[i][2]], from: a, to: b, part: b == null ? 1 : (xp - a) / (b - a) }; };
Q.SKINS = [['', 0, 'Open sky', '晴空'], ['paper', 2, 'Graph paper', '坐标纸'], ['ink', 4, 'Ink and rice paper', '水墨宣纸'], ['term', 6, 'Trading terminal', '交易终端'], ['gold', 9, 'Gold leaf', '鎏金']];
/* ---------- discipline ---------- 100 points for how a trade was made, none for how lucky it was */
Q.trade = (s, x, on = ['vol', 'rsi', 'macd', 'flow']) => { const tools = d => new Set(x.ev.filter(e => e.dir === d).map(e => e.tool)).size, f = tools(x.dir), a = tools(-x.dir), k = x.stopAtr, rows = [];
  rows.push(['why', f >= 2 ? 35 : f === 1 ? 26 : 0, 35, f]); rows.push(['clash', a ? 0 : 10, 10, a]); rows.push(['room', k >= 1.5 && k <= 3.5 ? 25 : k >= 1 && k <= 5 ? 12 : 0, 25, k]);
  const A = T.study(s).atr[x.at], risk = Math.abs(x.entry - x.stop0), peak = x.best * risk / A, kept = x.dir * (x.exit - x.entry) / A;
  rows.push(['leave', x.widened ? 0 : x.why === 'stopped' && kept <= 0 ? 30 : peak >= 3 ? (kept >= peak * .5 ? 30 : kept > 0 ? 18 : 6) : kept < 0 && x.why === 'sold' ? (T.evidence(s, x.out - 1, on).some(e => e.dir === -x.dir) ? 30 : 16) : 30, 30, x.widened ? 'wide' : x.why === 'stopped' && kept <= 0 ? 'cut' : peak >= 3 ? (kept >= peak * .5 ? 'ran' : 'gave') : kept < 0 && x.why === 'sold' ? 'early' : 'ok']);
  return { rows, sum: rows.reduce((t, r) => t + r[1], 0) }; };
Q.discipline = (s, r, calm) => { if (!r.trades.length) return { score: calm ? 100 : 40, none: true, calm, trades: [] }; const tr = r.trades.map(x => Q.trade(s, x, r.cfg && r.cfg.tools ? r.cfg.tools.filter(k => k !== 'atr') : undefined)); let score = tr.reduce((t, x) => t + x.sum, 0) / tr.length; const over = r.trades.length > 5; if (over) score -= 10; return { score: Math.round(Math.max(0, score)), trades: tr, over }; };
Q.grade = v => v >= 90 ? 'S' : v >= 75 ? 'A' : v >= 60 ? 'B' : v >= 40 ? 'C' : 'D';
Q.DISC = { why: { 2: ['Two tools agreed when you entered', '进场时有两个指标发出同向信号'], 1: ['One tool supported the entry', '进场时有一个指标支持你的判断'], 0: ['No signal supported the entry', '进场时没有信号支持'] }, clash: [['Nothing pointed the other way', '没有相反信号'], ['A tool pointed the other way', '有指标发出相反信号']], room: ['Stop at {0} ATR', '止损距离{0}倍ATR'],
 leave: { wide: ['You moved the stop further away', '你扩大了止损距离'], cut: ['You let the stop do its job', '按计划止损离场'], ran: ['You kept most of the gain', '保住了大部分利润'], gave: ['Most of the gain slipped away', '大部分利润又吐了回去'], early: ['You sold at a loss with no signal against you', '尚未出现反向信号，你就亏损离场了'], ok: ['A clean exit', '离场干脆'] } };
/* ---------- XP ---------- */
Q.deskXP = (score, R, hid) => { const a = [['play', 15], ['disc', Math.round(score * .5)]]; if (R > 0) a.push(['profit', Math.round(Math.min(6, R) * 8)]); if (hid) a.push(['solo', 15]); return a; };
Q.XPN = { play: ['Finished a chart', '完成一局'], disc: ['Discipline', '纪律'], profit: ['Profit', '盈利'], solo: ['Opinion hidden: you decided alone', '隐藏分析提示，独立判断'], right: ['Right answers', '答对'], combo: ['Best streak', '最长连对'], shape: ['Shapes found', '找到形态'], call: ['Right calls', '方向判断正确'], points: ['Stop points', '止损得分'], puz: ['New puzzles solved', '新解出的题'], star: ['New stars', '新增星星'], daily: ['Chart of the day', '每日一图'], mission: ['Daily goal', '每日目标'], badge: ['Badge', '徽章'], lab: ['Recipe tested', '验证方案'], case: ['Case solved', '解开谜题'], guessR: ['Right guess', '猜对结果'], near: ['Close estimate', '估计准确'], exam: ['Final exam', '最终检验'] };
/* ---------- daily goals ---------- [counter, how many, text] */
Q.MISSIONS = [['snap', 8, 'Answer {0} quick calls right', '快速判断答对{0}题'], ['shape', 3, 'Find {0} shapes', '找到{0}个形态'], ['good', 1, 'Finish a chart with grade A or better', '完成一局，纪律评级达到A'], ['stopok', 4, 'Place {0} stops that survive', '设置止损且未触发，累计{0}次'], ['word', 3, 'Look up {0} new terms', '查看{0}个新名词'], ['run', 2, 'Finish {0} charts', '完成{0}局实战'], ['puz', 1, 'Solve a curve puzzle', '解出一道曲线题']];
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
Q.seed = d => hash('turning-point' + d) % 2147483647;
Q.missions = d => { const R = T.rng(Q.seed(d)), p = Q.MISSIONS.slice(), o = []; while (o.length < 3) o.push(p.splice(Math.floor(R() * p.length), 1)[0]); return o; };
Q.dayBefore = d => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() - 1); return t.toISOString().slice(0, 10); };
/* ---------- badges ---------- [id, mark, name, how, test on the saved state] */
const cs = n => q => Object.keys(q.cs || {}).length >= n, st = (k, n) => q => (q.st[k] || 0) >= n, found = n => q => Object.keys(q.found).length >= n;
Q.BADGES = [
 ['run1', '1', ['First chart', '初次实战'], ['Finish a chart', '完成一局实战'], st('run', 1)], ['green', '+', ['In the green', '首次盈利'], ['End a chart with a profit', '以盈利结束一局'], st('profit', 1)], ['r5', '5R', ['Let it run', '让利润奔跑'], ['Earn 5R on one chart', '单局盈利达到5R'], st('bestR', 5)], ['r10', '10R', ['Big fish', '大鱼'], ['Earn 10R on one chart', '单局盈利达到10R'], st('bestR', 10)],
 ['s1', 'S', ['By the book', '教科书操作'], ['Get grade S for discipline', '纪律评级达到S级'], st('s', 1)], ['a10', 'A', ['Steady hand', '稳扎稳打'], ['Grade A or better on 10 charts', '累计10局纪律评级达到A级或以上'], st('good', 10)], ['solo', '独', ['Own judgement', '独立判断'], ['Grade A with my opinion hidden', '隐藏分析提示，纪律评级达到A'], st('solo', 1)], ['stay', '0', ['Hands off', '管住手'], ['Finish "The falling knife" without a trade', '在“飞刀”练习中全程不交易'], st('stay', 1)],
 ['c8', '8×', ['On a roll', '连战连胜'], ['8 quick calls right in a row', '快速判断连续答对8题'], st('combo', 8)], ['c20', '20×', ['Sharp eyes', '火眼金睛'], ['20 quick calls right in a row', '快速判断连续答对20题'], st('combo', 20)], ['q100', '100', ['Hundred calls', '百题斩'], ['100 quick calls right', '快速判断累计答对100题'], st('snap', 100)],
 ['p10', '10', ['Collector', '形态收藏家'], ['Find 10 different shapes', '找到10种形态'], found(10)], ['p30', '30', ['Half the atlas', '半部图鉴'], ['Find 30 different shapes', '找到30种形态'], found(30)], ['p60', '60', ['Full atlas', '图鉴大全'], ['Find all 60 shapes', '集齐60种形态'], found(60)],
 ['stop20', 'ATR', ['Room to breathe', '进退有度'], ['Place 20 stops that survive', '设置止损且未触发，累计20次'], st('stopok', 20)], ['puz8', '∿', ['Curve bender', '曲线大师'], ['Solve all 8 curve puzzles', '解出全部8道曲线题'], q => Object.keys(q.puz).length >= 8], ['w25', '词', ['Speaks the language', '行话入门'], ['Look up 25 terms', '查看25个名词'], q => Object.keys(q.words).length >= 25], ['one', '封', ['One look', '只看一次'], ['Open the sealed years once and still beat the average', '只打开一次封存期，仍然跑赢平均水平'], st('onelook', 1)],
 ['d3', '3', ['Three days', '连续三天'], ['Play the chart of the day 3 days in a row', '连续3天完成每日一图'], st('streak', 3)], ['d7', '7', ['A full week', '坚持一周'], ['Play the chart of the day 7 days in a row', '连续7天完成每日一图'], st('streak', 7)],
 ['cs1', '?', ['First case', '初次探究'], ['Solve your first case', '解开第一个谜题'], cs(1)], ['cs4', '4', ['Halfway', '渐入佳境'], ['Solve four cases', '解开4个谜题'], cs(4)], ['cs8', '8', ['Case closed', '全部解开'], ['Solve all eight cases', '解开全部8个谜题'], cs(8)], ['m1', '法', ['My own rules', '自成一法'], ['Test your method for the first time', '第一次检验自己的方法'], st('method', 1)], ['mx', '验', ['Final exam', '最终检验'], ['Take your method to the years it has never seen', '用预留年份的行情检验自己的方法'], st('exam', 1)]
];
/* ---------- quick calls ---------- the answer is always something measured, never a guess about the future */
const near = (s, i, id) => { for (let k = 0; k < 4; k++) if (T.signals[id](s, i - k)) return true; return false; };
Q.ASK = {
 vol: { q: ['What does the last day\'s volume tell you?', '最后一天的成交量说明了什么？'], o: { climaxU: ['Panic was absorbed: huge volume after a fall, closing off the low', '恐慌盘被承接：下跌后大幅放量，收盘价高于低点'], climaxD: ['Buyers met heavy selling: huge volume after a rise, closing off the high', '上方抛压沉重：上涨后大幅放量，收盘价低于高点'], push: ['Real selling: already falling, high volume, closing near the low', '卖压较重：下跌途中放量，收在低点附近'], quiet: ['Nothing much: far fewer trades than normal', '意义不大：成交远低于平时'] },
  /* only clear days: a climax closes in the far third of its range, and "real selling" has no rise before it */
  is(s, i) { const t = T.study(s), v = t.vr[i], g = T.signals.vol_climax(s, i), p = (s.c[i] - s.l[i]) / (s.h[i] - s.l[i] || 1), run = (s.c[i - 1] - s.c[i - 11]) / (t.atr[i - 1] || 1); return g > 0 && v > 2.1 ? (p >= .65 ? 'climaxU' : null) : g < 0 && v > 2.1 ? (p <= .35 ? 'climaxD' : null) : v > 1.9 && s.c[i] < s.c[i - 1] && p < .2 && run < -1 ? 'push' : v < .5 ? 'quiet' : null; },
  /* what the next 20 days did to the climax day's extreme: 0 = it held, n = broken n days later */
  broke(s, i, a) { for (let j = i + 1; j <= i + 20 && j < s.c.length; j++) if (a === 'climaxU' ? s.l[j] < s.l[i] : s.h[j] > s.h[i]) return j - i; return 0; } },
 rsi: { q: ['Which RSI signal has just appeared?', '刚刚出现的是哪种RSI信号？'], o: { backU: ['RSI climbed back over 30', 'RSI重新站上30'], backD: ['RSI dropped back under 70', 'RSI跌回70以下'], divU: ['Lower low in price, higher low in RSI', '价格创新低，RSI未创新低（底背离）'], divD: ['Higher high in price, lower high in RSI', '价格创新高，RSI未创新高（顶背离）'] },
  is(s, i) { const t = T.study(s), r = t.rsi, a = T.signals.rsi_turn(s, i), d = T.signals.rsi_div(s, i); if (a && !d && ![1, 2, 3].some(k => T.signals.rsi_div(s, i - k))) return (a > 0 ? r[i - 1] <= 29 && r[i] >= 31 : r[i - 1] >= 71 && r[i] <= 69) ? (a > 0 ? 'backU' : 'backD') : null; if (d && ![0, 1, 2, 3].some(k => T.signals.rsi_turn(s, i - k))) { const e = T.divergence(s, r, i), p = d > 0 ? s.l : s.h; if (Math.abs(e.b - e.a) >= 8 && Math.abs(p[e.b] - p[e.a]) >= .2 * t.atr[i] && Math.abs(r[e.b] - r[e.a]) >= 3) return d > 0 ? 'divU' : 'divD'; } return null; } },
 macd: { q: ['Which cross has just appeared?', '刚刚出现的是哪种交叉？'], o: { gLo: ['Golden cross below zero', '零轴下方金叉'], gHi: ['Golden cross above zero', '零轴上方金叉'], dHi: ['Death cross above zero', '零轴上方死叉'], dLo: ['Death cross below zero', '零轴下方死叉'] },
  is(s, i) { const t = T.study(s), x = T.signals.macd_cross(s, i), A = t.atr[i]; if (!x || Math.abs(t.dif[i]) < .35 * A) return null; for (let k = 1; k < 8; k++) if (T.signals.macd_cross(s, i - k)) return null; return x > 0 ? (t.dif[i] < 0 ? 'gLo' : 'gHi') : t.dif[i] > 0 ? 'dHi' : 'dLo'; } },
 stage: { q: ['Which stage is this weekly chart in?', '这张周K图处于哪个阶段？'], o: { 1: ['Rising: above a rising average', '上升段：价格在向上的均线之上'], 2: ['Pullback or top: below a rising average', '回调或做头：价格跌破向上的均线'], 3: ['Falling: below a falling average', '下跌段：价格在向下的均线之下'], 4: ['Bounce or base: above a falling average', '反弹或筑底：价格站上向下的均线'] },
  is(s, i) { const g = T.stages(s, 'W')[i]; if (!g || i < 250) return null; for (const k of [5, 10]) if (T.stages(s, 'W')[i - k] !== g && k === 5) return null; const f = T.frame(s, 'W', i), m = T.study(f).ma30, n = f.c.length - 1; if (m[n - 4] == null) return null; const far = Math.abs(f.c[n] / m[n] - 1), sl = Math.abs(m[n] / m[n - 4] - 1); return far > .025 && sl > .008 ? String(g) : null; } }
};
/* ---------- the rules behind the quick calls ----------
   Q.rules(topic, s, i) = { o: { answer: [[text, met on this day, measured value]] }, terms }. These repeat the tests in Q.ASK[topic].is, one condition at a time. */
const sg = (x, d = 1) => (x < 0 ? '−' : '+') + Math.abs(x).toFixed(d), pc = x => Math.round(100 * x) + '%';
Q.RT = {
 fell: ['Price fell more than 2.5 ATR over the 10 days before', '此前10天累计下跌超过2.5倍ATR'], rose: ['Price rose more than 2.5 ATR over the 10 days before', '此前10天累计上涨超过2.5倍ATR'], fell1: ['Price fell more than 1 ATR over the 10 days before', '此前10天累计下跌超过1倍ATR'],
 v21: ['Volume is more than 2.1× the 20-day average', '成交量超过20日均量的2.1倍'], v19: ['Volume is more than 1.9× the 20-day average', '成交量超过20日均量的1.9倍'], v05: ['Volume is less than half the 20-day average', '成交量不到20日均量的一半'],
 top3: ['The close is in the upper part of the day\'s range (65% or higher)', '收盘价在当天波动区间的上部（65%以上）'], bot3: ['The close is in the lower part of the day\'s range (35% or lower)', '收盘价在当天波动区间的下部（35%以下）'], bot5: ['The close is in the lowest fifth of the day\'s range (under 20%)', '收盘价在当天波动区间的最低五分之一（20%以下）'],
 low10: ['The day\'s low is the lowest of the last 11 days', '当天最低价是近11天的最低'], high10: ['The day\'s high is the highest of the last 11 days', '当天最高价是近11天的最高'], down: ['The close is below yesterday\'s close', '收盘价低于前一天收盘价'],
 y29: ['Yesterday RSI was 29 or lower', '前一天RSI不高于29'], t31: ['Today RSI is 31 or higher', '当天RSI不低于31'], y71: ['Yesterday RSI was 71 or higher', '前一天RSI不低于71'], t69: ['Today RSI is 69 or lower', '当天RSI不高于69'], nodiv: ['No divergence in the last 4 days (otherwise the divergence is the answer)', '最近4天没有出现背离（否则答案是背离）'],
 pLow: ['Low B in price is below low A by at least 0.2 ATR', '价格的低点B比低点A至少低0.2倍ATR'], rUp: ['RSI at B is at least 3 points above RSI at A', 'B处的RSI比A处至少高3'], pHigh: ['High B in price is above high A by at least 0.2 ATR', '价格的高点B比高点A至少高0.2倍ATR'], rDn: ['RSI at B is at least 3 points below RSI at A', 'B处的RSI比A处至少低3'], apart: ['A and B are at least 8 days apart', 'A和B至少相隔8天'], a40: ['RSI at A was under 40', 'A处的RSI低于40'], a60: ['RSI at A was over 60', 'A处的RSI高于60'], nocross: ['RSI did not cross 30 or 70 in the last 4 days', '最近4天RSI没有穿越30或70'],
 xUp: ['DIF crossed above DEA today', '当天DIF由下向上穿过DEA'], xDn: ['DIF crossed below DEA today', '当天DIF由上向下穿过DEA'], dNeg: ['DIF is below zero by at least 0.35 ATR', 'DIF在零轴下方，距离零轴至少0.35倍ATR'], dPos: ['DIF is above zero by at least 0.35 ATR', 'DIF在零轴上方，距离零轴至少0.35倍ATR'], lone: ['No other cross in the 7 days before', '此前7天没有其他交叉'],
 pAb: ['Price is more than 2.5% above the 30-week average', '价格高于30周均线2.5%以上'], pBe: ['Price is more than 2.5% below the 30-week average', '价格低于30周均线2.5%以上'], mUp: ['The 30-week average rose more than 0.8% in 4 weeks', '30周均线在4周内上升超过0.8%'], mDn: ['The 30-week average fell more than 0.8% in 4 weeks', '30周均线在4周内下降超过0.8%']
};
Q.TERMS = { vol: ['climax', 'thin', 'atr'], rsi: ['over', 'div', 'rsi'], macd: ['cross', 'zero', 'dif'], stage: ['stage', 'ma', 'trend'], candle: ['kline', 'pattern', 'ohlc'] };
Q.rules = (topic, s, i) => { const t = T.study(s), R = Q.RT, o = {}; 
  if (topic === 'vol') { const A = t.atr[i - 1] || 1, run = (s.c[i - 1] - s.c[i - 11]) / A, v = t.vr[i], p = (s.c[i] - s.l[i]) / (s.h[i] - s.l[i] || 1), rv = sg(run) + ' ATR', vv = v.toFixed(1) + '×', lo = s.l[i] <= Math.min(...s.l.slice(i - 10, i)), hi = s.h[i] >= Math.max(...s.h.slice(i - 10, i));
    o.climaxU = [[R.fell, run < -2.5, rv], [R.v21, v > 2.1, vv], [R.top3, p >= .65, pc(p)], [R.low10, lo, '']]; o.climaxD = [[R.rose, run > 2.5, rv], [R.v21, v > 2.1, vv], [R.bot3, p <= .35, pc(p)], [R.high10, hi, '']]; o.push = [[R.fell1, run < -1, rv], [R.v19, v > 1.9, vv], [R.down, s.c[i] < s.c[i - 1], ''], [R.bot5, p < .2, pc(p)]]; o.quiet = [[R.v05, v < .5, vv]]; }
  if (topic === 'rsi') { const r = t.rsi, a = r[i].toFixed(0), b = r[i - 1].toFixed(0), e = T.divergence(s, r, i), nd = ![0, 1, 2, 3].some(k => T.signals.rsi_div(s, i - k)), nc = ![0, 1, 2, 3].some(k => T.signals.rsi_turn(s, i - k)), at = t.atr[i] || 1;
    const dv = d => { const ok = e && e.dir === d, x = d > 0 ? s.l : s.h, gp = ok ? (x[e.b] - x[e.a]) / at : 0, gr = ok ? r[e.b] - r[e.a] : 0, n = ok ? Math.abs(e.b - e.a) : 0, z = ok ? '' : '—'; return [[d > 0 ? R.pLow : R.pHigh, ok && d * gp <= -.2, z || sg(gp) + ' ATR'], [d > 0 ? R.rUp : R.rDn, ok && d * gr >= 3, z || sg(gr, 0)], [R.apart, ok && n >= 8, z || String(n)], [d > 0 ? R.a40 : R.a60, ok && (d > 0 ? r[e.a] < 40 : r[e.a] > 60), z || r[e.a].toFixed(0)], [R.nocross, nc, '']]; };
    o.backU = [[R.y29, r[i - 1] <= 29, b], [R.t31, r[i] >= 31, a], [R.nodiv, nd, '']]; o.backD = [[R.y71, r[i - 1] >= 71, b], [R.t69, r[i] <= 69, a], [R.nodiv, nd, '']]; o.divU = dv(1); o.divD = dv(-1); }
  if (topic === 'macd') { const x = T.signals.macd_cross(s, i), d = t.dif[i] / (t.atr[i] || 1), dv = sg(d, 2) + ' ATR'; let lone = true; for (let k = 1; k < 8; k++) if (T.signals.macd_cross(s, i - k)) lone = false;
    o.gLo = [[R.xUp, x > 0, ''], [R.dNeg, d <= -.35, dv], [R.lone, lone, '']]; o.gHi = [[R.xUp, x > 0, ''], [R.dPos, d >= .35, dv], [R.lone, lone, '']]; o.dHi = [[R.xDn, x < 0, ''], [R.dPos, d >= .35, dv], [R.lone, lone, '']]; o.dLo = [[R.xDn, x < 0, ''], [R.dNeg, d <= -.35, dv], [R.lone, lone, '']]; }
  if (topic === 'stage') { const f = T.frame(s, 'W', i), m = T.study(f).ma30, n = f.c.length - 1, far = f.c[n] / m[n] - 1, sl = m[n] / m[n - 4] - 1, fv = sg(100 * far) + '%', sv = sg(100 * sl) + '%', ab = [R.pAb, far > .025, fv], be = [R.pBe, far < -.025, fv], up = [R.mUp, sl > .008, sv], dn = [R.mDn, sl < -.008, sv];
    o[1] = [ab, up]; o[2] = [be, up]; o[3] = [be, dn]; o[4] = [ab, dn]; }
  for (const k in o) for (const c of o[k]) c[1] = !!c[1]; return { o, terms: Q.TERMS[topic] }; };
Q.CANDLES = { rev1: 1 };
/* One question. R is a seeded random source, env = {S, keys, clean, occ, P, detect}. */
Q.ask = (topic, R, env, used = new Set()) => { const pick = a => a[Math.floor(R() * a.length)];
  if (topic === 'mix') topic = pick(['vol', 'rsi', 'macd', 'stage', 'candle']);
  if (topic === 'candle') { const ids = Object.keys(env.P).filter(i => env.P[i].g !== 'rev' && env.P[i].g !== 'con' && env.P[i].g !== 'gap' && env.occ[i].length && env.P[i].sch.bars);
    for (let g = 0; g < 300; g++) { const id = pick(ids), [k, at] = pick(env.occ[id]); if (used.has(id + k + at)) continue; const s = env.S[k], all = T.detect(s), x = all.find(y => y.id === id && y.t === at); if (!x || !x.mark) continue; const also = new Set(all.filter(y => Math.abs(y.t - at) <= 2).map(y => y.id)), n = env.P[id].sch.bars.length, rest = ids.filter(j => j !== id && !also.has(j)).map(j => [Math.abs(env.P[j].sch.bars.length - n) + R() * 1.5, j]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(a => a[1]); if (rest.length < 3) continue; used.add(id + k + at);
      const opts = [id, ...rest].map(o => [R(), o]).sort((a, b) => a[0] - b[0]).map(a => a[1]); return { topic, k, i: at, a: id, opts, x }; } }
  const A = Q.ASK[topic], opts = Object.keys(A.o); for (let h = 0; h < 12; h++) { const want = pick(opts); for (let g = 0; g < 6000; g++) { const k = pick(env.keys), s = env.S[k], i = 130 + Math.floor(R() * (s.c.length - 160)); if (A.is(s, i) !== want || !env.clean(k, i - 100, i + 20) || used.has(k + i)) continue; used.add(k + i); return { topic, k, i, a: want, opts }; } } return null; };
/* ---------- place the stop ---------- real buys that later gained 2.5 ATR. `need` is how far price dipped first. */
Q.stopCase = (R, env, used = new Set()) => { for (let g = 0; g < 60000; g++) { const k = env.keys[Math.floor(R() * env.keys.length)], s = env.S[k], i = 130 + Math.floor(R() * (s.c.length - 170)); if (!(T.signals.macd_cross(s, i) > 0 || T.signals.rsi_turn(s, i) > 0 || T.signals.rsi_div(s, i) > 0) || used.has(k) || !env.clean(k, i - 70, i + 32)) continue; const c = Q.stopPath(s, i); if (!c || c.need < .7 || c.need > 3.2) continue; used.add(k); return { k, i, ...c }; } return null; };
Q.stopPath = (s, i) => { const A = T.study(s).atr[i], c = s.c[i]; let lo = c; for (let j = i + 1; j <= i + 30 && j < s.c.length; j++) { lo = Math.min(lo, s.l[j]); if (s.h[j] >= c + 2.5 * A) return { need: (c - lo) / A, end: j }; } return null; };
Q.stopPoints = (dist, need) => dist <= need ? 0 : dist <= 2 ? 3 : dist <= 3 ? 2 : 1;
/* ---------- curve puzzles ---------- `ok` reads the drawn part of the curve only */
const some = (s, a, f) => { for (let i = a; i < s.c.length; i++) if (f(i)) return true; return false; }, cnt = (s, a, f) => { let n = 0; for (let i = a; i < s.c.length; i++) if (f(i)) n++; return n; };
Q.PUZ = [
 { id: 'r1', y0: [.6, .62, .58, .6, .57, .6, .58, .6], tool: 'rsi', q: ['Push RSI under 30, then bring it back over 30.', '把RSI压到30以下，再让它回到30以上。'], why: ['RSI needs a fast fall to reach 30, not a low price. A slow slide to the same price hardly moves it.', '股价低不代表RSI就低。试着改变下跌的节奏，观察近期涨跌的相对强弱如何影响RSI。'], ok: (s, a) => some(s, a + 1, i => T.signals.rsi_turn(s, i) > 0) },
 { id: 'r2', y0: [.7, .68, .6, .62, .58, .6, .6, .62], tool: 'rsi', q: ['Make a bullish divergence: a lower low in price with a higher low in RSI.', '做出底背离：价格创新低，RSI未创新低。'], why: ['The second fall has to be slower than the first. Divergence is nothing more than a loss of speed.', '试着让第二次下跌更缓和。股价跌破前低，RSI的低点却抬高了，这就是底背离。'], ok: (s, a) => some(s, a + 8, i => { const d = T.divergence(s, T.study(s).rsi, i); return d && d.dir > 0 && d.a >= a && T.study(s).rsi[d.a] < 40; }) },
 { id: 'r3', y0: [.2, .24, .2, .25, .22, .26, .24, .26], tool: 'rsi', q: ['Keep RSI over 70 for 15 days in a row.', '让RSI连续15天保持在70以上。'], why: ['A steady climb does it. This is why selling only because RSI is high loses money in strong trends.', '稳步上涨就能做到。所以在强势行情里，只因为RSI偏高就卖出很容易吃亏。'], ok: (s, a) => { let n = 0; return some(s, a, i => (n = T.study(s).rsi[i] > 70 ? n + 1 : 0) >= 15); } },
 { id: 'm1', y0: [.8, .78, .74, .7, .64, .58, .5, .44], tool: 'macd', q: ['Make a golden cross below zero, and then get DIF above zero.', '先在零轴下方形成金叉，再让DIF升到零轴上方。'], why: ['Price had already risen a good way before the cross came. That delay is the price of confirmation.', '金叉出现时，价格已经涨了一段。这段滞后就是等待确认的代价。'], ok: (s, a) => { const t = T.study(s); return some(s, a + 1, i => T.signals.macd_cross(s, i) > 0 && t.dif[i] < -.5 && some(s, i, j => t.dif[j] > .5)); } },
 { id: 'm2', y0: [.04, .1, .18, .28, .4, .54, .7, .88], tool: 'macd', q: ['Make the lines cross at least five times.', '让双线至少交叉五次。'], why: ['You drew a sideways market. Every one of those crosses looked like a signal and led nowhere.', '你画出的是横盘行情。每次交叉看起来都像信号，却没有带来趋势。'], ok: (s, a) => cnt(s, a + 1, i => T.signals.macd_cross(s, i) !== 0) >= 5 },
 { id: 'm3', y0: [.3, .28, .3, .27, .3, .28, .3, .28], tool: 'macd', q: ['Price reaches a new high while the MACD bars have shrunk to less than 40% of their peak.', '价格创出新高，MACD柱子却缩短到峰值的四成以下。'], why: ['The rise went on but lost speed. Shrinking bars mean slower, not lower: an early warning, and no more than that.', '上涨还在继续，但速度慢了下来。柱子缩短提示上涨动能减弱，股价未必会马上下跌。'], ok: (s, a) => { const h = T.study(s).hist; let c = -1, m = 0; for (let i = a; i < s.c.length; i++) { m = Math.max(m, h[i]); if (s.c[i] >= c) { c = s.c[i]; if (i > a + 12 && m >= .8 && h[i] < .4 * m && c > s.c[a] + 15) return true; } } return false; } },
 { id: 'a1', y0: [.4, .42, .4, .44, .42, .46, .44, .46], tool: 'atr', q: ['Raise ATR to 5 or more.', '让ATR升到5以上。'], why: ['Only big daily moves raise ATR. It does not care whether they go up or down.', '无论涨跌，只要当天的真实波幅高于此前的平均水平，ATR就会上升。'], ok: (s, a) => some(s, a, i => T.study(s).atr[i] >= 5) },
 { id: 'a2', y0: [.4, .42, .4, .44, .42, .46, .44, .46], tool: 'atr', q: ['Move price by 40 or more while ATR never passes 3.6.', '让价格累计变动40以上，同时ATR始终不超过3.6。'], why: ['A long, even trend. Price can travel far while every single day stays small.', '即使每天波动很小，只要趋势持续，累计涨跌幅也可能很大。'], ok: (s, a) => Math.abs(s.c.at(-1) - s.c[a]) >= 40 && !some(s, a, i => T.study(s).atr[i] > 3.6) }
];
Q.bent = (y, tool) => { const N = 74, warm = 60, R = T.rng(11), c = [], px = u => 60 + 80 * u; for (let i = 0; i < warm; i++) c.push(px(y[0]) + Math.sin(i / 4) * 2 + (R() - .5) * 2); for (let i = 0; i < N; i++) { const q = i / (N - 1) * (y.length - 1), j = Math.min(y.length - 2, Math.floor(q)), u = q - j, e = (1 - Math.cos(Math.PI * u)) / 2; c.push(px(y[j] + (y[j + 1] - y[j]) * (tool === 'macd' || tool === 'rsi' ? e * .5 + u * .5 : u)) + (R() - .5) * 1.5); } const s = { m: 'US', o: [], h: [], l: [], c, v: [] }; for (let i = 0; i < c.length; i++) { const o = i ? c[i - 1] + (R() - .5) * .8 : c[0], w = .5 + R() * 1.5; s.o.push(o); s.h.push(Math.max(o, c[i]) + w); s.l.push(Math.min(o, c[i]) - w); s.v.push(1000); } return { s, warm, N }; };
Q.FLAT = [.5, .5, .5, .5, .5, .5, .5, .5];
/* ---------- what a question puts on the screen, and what its marking reads ----------
   A question may only be marked by things its screen shows before the answer. Q.sight(kind, q) is what that screen draws,
   Q.shown(view) names the series a chart view makes visible, and Q.RS names the series each written rule reads.
   Series: price, vol, rsi, macd, atr, flow, ma5 ma10 ma20 ma60 (daily averages), ma30w (30-week average on weekly bars).
   test/sight.test.js fails when a marking rule or an explanation reads a series the question did not show. */
Q.MAS = { duck_head: ['ma5', 'ma10', 'ma60'], lotus: ['ma5', 'ma10', 'ma20'], guillotine: ['ma5', 'ma10', 'ma20'], immortal: ['ma20'], duofang_pao: ['ma20'], kongfang_pao: ['ma20'] };
Q.maFor = ids => [...new Set([].concat(ids).flatMap(i => Q.MAS[i] || []))].sort((a, b) => a.slice(2) - b.slice(2)).map((k, n) => [k, ['pencil', 'ochre', 'mut'][n % 3]]);
Q.sight = (kind, q) => kind === 'snap' ? (q.topic === 'stage' ? { tf: 'W', panes: [], mas: [['ma30', 'ochre']] } : q.topic === 'candle' ? { tf: 'D', panes: ['vol', 'atr'], mas: Q.maFor(q.opts) } : { tf: 'D', panes: [q.topic, 'atr'], mas: [] })
  : kind === 'stop' ? { tf: 'D', panes: ['atr'], mas: [], band: 1 } : kind === 'hunt' ? { tf: 'D', panes: ['vol', 'atr'], mas: Q.maFor(q.id) } : kind === 'bend' ? { tf: 'D', panes: [q.tool], mas: [] } : null;
Q.shown = v => { const tf = v.tf || v.s && v.s.tf || 'D', z = tf === 'W' ? 'w' : tf === 'M' ? 'm' : tf === 'H' ? 'h' : ''; return new Set(['price', ...(v.panes || []), ...(v.band ? ['atr'] : []), ...(v.mas || []).map(m => m[0] + z)]); };
Q.RS = { fell: ['atr'], rose: ['atr'], fell1: ['atr'], v21: ['vol'], v19: ['vol'], v05: ['vol'], top3: [], bot3: [], bot5: [], low10: [], high10: [], down: [],
 y29: ['rsi'], t31: ['rsi'], y71: ['rsi'], t69: ['rsi'], nodiv: ['rsi'], pLow: ['atr'], pHigh: ['atr'], rUp: ['rsi'], rDn: ['rsi'], apart: [], a40: ['rsi'], a60: ['rsi'], nocross: ['rsi'],
 xUp: ['macd'], xDn: ['macd'], dNeg: ['macd', 'atr'], dPos: ['macd', 'atr'], lone: ['macd'], pAb: ['ma30w'], pBe: ['ma30w'], mUp: ['ma30w'], mDn: ['ma30w'] };
/* the series the rules of one quick call read, and the sentence of numbers under it */
Q.reads = (topic, s, i) => { if (topic === 'candle') return ['atr']; const out = new Set({ vol: ['vol'], rsi: ['rsi'], macd: ['macd'], stage: ['ma30w'] }[topic]), r = Q.rules(topic, s, i).o; for (const k in r) for (const c of r[k]) for (const x of Q.RS[Object.keys(Q.RT).find(n => Q.RT[n] === c[0])]) out.add(x); return [...out]; };
/* First trade: the same clean panic day every time. */
Q.guide = (S, A) => { for (const c of A.levels.vol) { const s = S[c.s], st = T.study(s), i = c.sig, at = st.atr[i]; let ok = true; for (let j = i + 1; j <= i + 18; j++) if (s.l[j] <= s.c[i] - 1.7 * at) ok = false; if (ok && s.c[i + 18] > s.o[i + 1] + 2.5 * at) return { key: c.s, start: i - 4, sig: i }; } return null; };
root.QUEST = Q; if (typeof module !== 'undefined') module.exports = Q;
})(globalThis);
