/* The Today screen: fetch one stock through the local server (scripts/serve.py) and read it with the game's own rules.
   The only screen that needs the server. All analysis happens here in the page (src/today.js). */
(function (root) {
'use strict';
const W = {
 h: ['Today\'s reading', '今日解读'], lead: ['Fetch the latest prices for one stock or fund. The page then reads today hour by hour and the last weeks, using the same rules as the rest of the game.', '获取一只股票或基金的最新行情。页面会用游戏里的同一套规则，解读今天每个小时的走势和最近几周的情况。'],
 code: ['Stock or fund code', '股票或基金代码'], ph: ['159915, 600519 or AAPL', '159915、600519 或 AAPL'], go: ['Fetch latest', '获取最新行情'], again: ['Fetch again', '重新获取'], pick: ['Quick picks', '快速选择'], wait: ['Fetching {0}…', '正在获取 {0}…'],
 e_code: ['That code cannot be read. Use six digits for China (159915) or a US ticker (AAPL).', '无法识别这个代码。A股和基金请输入六位数字（如159915），美股请输入代码（如AAPL）。'], e_unknown: ['The price source has no stock with this code.', '行情源里没有这个代码。'], e_short: ['This one has less than a year of history. That is too little for the indicators.', '它的历史不足一年，指标算不出来。'],
 e_source: ['The price source did not answer. Try again in a moment.', '行情源没有响应，请稍后再试。'], e_net: ['The local server did not answer. Check that it is still running.', '本地服务器没有响应，请确认它还在运行。'], e_bad: ['The data came back in a form this page cannot read.', '返回的数据格式无法解读。'],
 noSrvH: ['This screen needs the local server', '这个页面需要本地服务器'], noSrv: ['A page cannot download prices by itself, so a small program on your computer does it. In the game folder, run this command, then open the address below it. The rest of the game works without it.', '网页本身无法下载行情，需要电脑上的一个小程序来完成。请在游戏文件夹中运行下面的命令，然后打开它下方的地址。游戏的其他部分不需要它。'],
 checking: ['Looking for the local server…', '正在查找本地服务器…'],
 asOf: ['Prices to {0}, {1} time', '行情截至{1}时间 {0}'], tzCN: ['Beijing', '北京'], tzUS: ['New York', '纽约'], open: ['The market is open. The last hour is unfinished, so today\'s numbers will change.', '正在交易中。最后一个小时尚未走完，今天的数字还会变化。'], shut: ['The market is closed. This is the full session of {0}.', '已收盘。以下是{0}完整一天的情况。'],
 today: ['The latest session, hour by hour', '最近一个交易日：逐小时'], weeks: ['The last weeks', '最近几周'], mine: ['My reading', '我的看法'], tools: ['What each indicator says', '各项指标怎么说'], watch: ['Levels to watch next', '接下来留意的价位'],
 p_trendU: ['Rising through the session. Price is near the day\'s high.', '全天逐步走高，价格在当日高点附近。'], p_trendD: ['Falling through the session. Price is near the day\'s low.', '全天逐步走低，价格在当日低点附近。'],
 p_revU: ['Dropped early, then recovered. Price is near the day\'s high.', '早盘下探，之后回升，价格在当日高点附近。'], p_revD: ['Rose early, then gave it back. Price is near the day\'s low.', '早盘冲高，之后回落，价格在当日低点附近。'],
 p_firm: ['Price is in the upper part of the day\'s range.', '价格在当日区间的上部。'], p_weak: ['Price is in the lower part of the day\'s range.', '价格在当日区间的下部。'], p_mixed: ['Moved both ways. Price is near the middle of the day\'s range.', '上下都走过，价格在当日区间的中部。'],
 p_flat: ['A quiet session: the range is under 0.6 of a normal day.', '波动很小：振幅不到平常一天的0.6倍。'], p_early: ['Only one hour so far. It is too early to read the day.', '目前只有一个小时的数据，判断全天还太早。'],
 gap0: ['Opened almost unchanged from the previous close.', '开盘与前一日收盘基本持平。'], gapU: ['Opened {0} above the previous close ({1} ATR).', '开盘比前一日收盘高{0}（{1}倍ATR）。'], gapD: ['Opened {0} below the previous close ({1} ATR).', '开盘比前一日收盘低{0}（{1}倍ATR）。'],
 rng: ['Price is at {0}% of the day\'s range, where 0 is the low and 100 is the high. The range is {1}× a normal day (ATR).', '价格位于当日区间的{0}%处（0为最低，100为最高）。振幅是平常一天（ATR）的{1}倍。'],
 pace: ['Volume is {0}× what these hours usually trade.', '成交量是这几个小时平常水平的{0}倍。'],
 v_upHeavy: ['The rise came on heavy volume: buyers were active.', '上涨伴随放量：买方积极。'], v_upLight: ['The rise came on light volume: fewer buyers stood behind it.', '上涨时成交清淡：跟进的买盘不多。'], v_dnHeavy: ['The fall came on heavy volume: sellers were active.', '下跌伴随放量：卖方积极。'], v_dnLight: ['The fall came on light volume: there was little forced selling.', '下跌时成交清淡：没有出现恐慌抛售。'],
 y_above: ['Above the previous day\'s high ({0}).', '高于前一日最高价（{0}）。'], y_below: ['Below the previous day\'s low ({0}).', '低于前一日最低价（{0}）。'], y_inside: ['Inside the previous day\'s range ({0} to {1}).', '仍在前一日的区间内（{0}至{1}）。'],
 hr: ['On the hourly chart: RSI is {0}, the MACD line is {1} its signal line, and price is {2} the 20-hour average.', '小时图上：RSI为{0}，MACD线在信号线{1}，价格在20小时均线{2}。'], above: ['above', '上方'], below: ['below', '下方'],
 hrSig: ['Hourly signal', '小时级信号'], hAgo: ['{0} hours ago', '{0}小时前'], hNow: ['in the latest hour', '最近一小时'],
 capH: ['60-minute bars for about six sessions. The dashed line is the first hour of the latest session.', '约六个交易日的60分钟K线。虚线是最近一个交易日的第一个小时。'],
 thT: ['Hour ending', '截止时间'], thC: ['Change', '涨跌'], thP: ['Price', '价格'], thV: ['Volume against the usual for this hour', '成交量与该时段平常水平之比'], unf: ['unfinished', '未走完'], noBase: ['no comparison', '无可比数据'],
 d1: ['1 day', '1日'], d5: ['5 days', '5日'], d20: ['20 days', '20日'], d60: ['60 days', '60日'],
 stand: ['It is {0} below its 60-day high and {1} above its 60-day low.', '距60日高点{0}，高出60日低点{1}。'], runU: ['It has risen {0} days in a row.', '已连续上涨{0}天。'], runD: ['It has fallen {0} days in a row.', '已连续下跌{0}天。'],
 sigH: ['Daily signals in the last few days', '最近几天的日线信号'], none: ['None.', '没有。'], dAgo: ['{0} days ago', '{0}天前'], dNow: ['latest day', '最近一天'],
 odds: ['In the game\'s data it won {0}% of {1} times; a random entry won {2}%.', '在游戏的数据里，它出现{1}次，胜率{0}%；随机进场的胜率是{2}%。'], chance: ['That gap is within chance.', '这个差距在偶然范围之内。'],
 patH: ['Shapes finished in the last 20 days', '近20日完成的形态'],
 n_macd: ['MACD', 'MACD'], n_rsi: ['RSI', 'RSI'], n_vol: ['Volume', '成交量'], n_flow: ['大单 (large orders)', '大单'], n_atr: ['ATR', 'ATR'],
 l_hi20: ['20-day high. A close above it is a breakout.', '20日高点。收盘站上即为突破。'], l_heldHi: ['The earlier 20-day high, now below price. Staying above it keeps the breakout.', '此前的20日高点，现在在价格下方。守住它，突破才算有效。'],
 l_lo20: ['20-day low. A close below it means sellers are still in control.', '20日低点。收盘跌破，说明卖方仍占上风。'], l_lostLo: ['The earlier 20-day low, now above price. It tends to act as resistance.', '此前的20日低点，现在在价格上方，容易成为压力。'],
 l_ma20s: ['20-day average, below price. Often support in a rise.', '20日均线，在价格下方。上涨中常起支撑作用。'], l_ma20r: ['20-day average, above price. Often resistance in a fall.', '20日均线，在价格上方。下跌中常成为压力。'],
 l_ma60s: ['60-day average, below price. The slower line of support.', '60日均线，在价格下方。是更慢的一道支撑。'], l_ma60r: ['60-day average, above price. The slower line of resistance.', '60日均线，在价格上方。是更慢的一道压力。'],
 l_stop: ['Where a stop would sit for a buy at this price: 2 ATR below.', '如果按现价买入，止损的位置：下方2倍ATR。'],
 wL: ['Level', '价位'], wP: ['Price', '价格'], wD: ['Distance', '距离'],
 note: ['Your computer downloads the prices from Sina (China) or Yahoo (US). This page then calculates the reading with fixed rules; nothing is sent to an AI model. It is a rule-based reading of the chart, not a forecast and not investment advice.', '行情由你的电脑从新浪（A股）或雅虎（美股）下载，再由本页面按固定规则计算，不会发送给任何AI模型。这是按规则对图表做出的解读，不是预测，也不构成投资建议。'],
};
const PICKS = [['159915', 'ChiNext ETF', '创业板ETF'], ['510300', 'CSI 300 ETF', '沪深300ETF'], ['588000', 'STAR 50 ETF', '科创50ETF'], ['600519', 'Kweichow Moutai', '贵州茅台'], ['AAPL', 'Apple', '苹果']];
root.LIVE = c => { const { $, $$, L, M, save, AN, P, fmtPrice, pp, upDn, CW, cw, evText, tfBar, reframe, stageRow } = c, D = root.TODAY;
 const w = (k, ...a) => L(W[k]).replace(/\{(\d)\}/g, (_, i) => a[i]), esc = x => String(x).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
 const V = { q: '', st: 'idle', err: '', r: null, tf: 'D', server: null, n: 0 };
 const ping = () => { if (V.server !== null) return; if (!/^https?:$/.test(location.protocol)) { V.server = false; return; } V.server = 'wait'; fetch('/api/ping').then(r => r.ok ? r.json() : Promise.reject()).then(j => { V.server = !!j.ok; }, () => { V.server = false; }).then(() => { if (c.view() !== 'live') return; const k = V.want; V.want = ''; if (V.server === true && k) load(k); else c.refresh(); }); };
 const load = code => { code = String(code || '').trim().toUpperCase(); V.q = code; if (!code) return; if (V.server !== true) { V.want = code; return; } V.st = 'load'; V.err = ''; const my = ++V.n; c.refresh();
  return fetch('/api/quote?code=' + encodeURIComponent(code)).then(r => r.json().then(j => r.ok ? j : Promise.reject(j.error || 'source'), () => Promise.reject('source')), () => Promise.reject('net'))
   .then(raw => { if (my !== V.n) return; V.r = D.read(raw, AN); V.st = 'ok'; V.tf = 'D'; M.live = [[raw.k, raw.en, raw.zh], ...(M.live || []).filter(x => x[0] !== raw.k)].slice(0, 6); save(); })
   .catch(e => { if (my !== V.n) return; V.st = 'err'; V.err = typeof e === 'string' && W['e_' + e] ? e : e && e.message === 'short' ? 'short' : 'bad'; }).then(() => { if (my === V.n && c.view() === 'live') c.refresh(); }); };
 const pips = n => `<span class="pips" role="img" aria-label="${cw(CW.of, n)}">${[0, 1, 2, 3].map(i => `<i class="${i < n ? 'y' : ''}"></i>`).join('')}</span>`;
 const side = (ck, u) => { const n = ck.ok.filter(Boolean).length; return `<div class="lck"><h3>${L(CW['case' + u])} ${pips(n)}</h3><ul class="ck">${['t', 'a', 'w', 'f'].map((k, i) => `<li class="${ck.ok[i] ? 'y' : ''}"><i aria-hidden="true">${ck.ok[i] ? '✓' : '·'}</i><span>${cw(CW.ck[k + u], ck.tools)}</span><b>${L(ck.ok[i] ? CW.yes : CW.no)}</b></li>`).join('')}</ul></div>`; };
 const toolSay = (k, q) => { const v = k === 'atr' ? [0, q[2][1].toFixed(1), q[2][2].toFixed(1)] : [q[2][0], q[2][1] == null ? '' : q[2][1].toFixed(k === 'rsi' ? 0 : 1)]; return cw(CW.read[k][q[0]], ...v); };
 const body = () => { const r = V.r, { s, today: d, recent: z } = r, nm = `${esc(L([s.en, s.zh]))} <span class="mut">${esc(s.k)}</span>`, px = fmtPrice, up = d.path === 'trendU' || d.path === 'revU' || d.path === 'firm', dn = d.path === 'trendD' || d.path === 'revD' || d.path === 'weak';
  const pts = [Math.abs(d.gapPct) < .002 ? w('gap0') : w(d.gapPct > 0 ? 'gapU' : 'gapD', pp(Math.abs(d.gapPct)).replace('+', ''), Math.abs(d.gap).toFixed(1)), w('rng', Math.round(100 * d.pos), d.span.toFixed(1)),
   ...(d.pace == null ? [] : [w('pace', d.pace.toFixed(1)) + ((up || dn) && (d.pace >= 1.3 || d.pace <= .75) ? ' ' + w('v_' + (up ? 'up' : 'dn') + (d.pace >= 1.3 ? 'Heavy' : 'Light')) : '')]),
   w('y_' + d.vsY, d.vsY === 'above' ? px(d.yHi) : px(d.yLo), px(d.yHi)), w('hr', d.hour.rsi.toFixed(0), w(d.hour.up ? 'above' : 'below'), w(d.hour.above ? 'above' : 'below')),
   ...d.hour.ev.map(e => `${w('hrSig')}: ${evText(e)} (${e.ago ? w('hAgo', e.ago) : w('hNow')})`)];
  const vmax = Math.max(2, ...d.bars.map(b => b.rel || 0)), hours = d.bars.map(b => `<tr><th scope="row">${b.t}${b.open ? ` <small>${w('unf')}</small>` : ''}</th><td class="${upDn(b.chg)}">${pp(b.chg)}</td><td>${px(b.c)}</td><td>${b.rel == null ? `<span class="mut">${w('noBase')}</span>` : `<span class="vb"><i style="width:${(100 * b.rel / vmax).toFixed(1)}%"></i><u style="left:${(100 / vmax).toFixed(1)}%"></u></span><b>${b.rel.toFixed(1)}×</b>`}</td></tr>`).join('');
  const sig = z.ev.length ? `<ul class="lpts">${z.ev.map(e => `<li>${evText(e)} <span class="mut">(${e.ago ? w('dAgo', e.ago) : w('dNow')})</span>${e.odds ? `<small>${w('odds', Math.round(100 * e.odds.win), e.odds.n.toLocaleString('en-US'), Math.round(100 * e.odds.base))}${e.odds.edge ? '' : ' ' + w('chance')}</small>` : ''}</li>`).join('')}</ul>` : `<p>${w('none')}</p>`;
  const pat = z.pats.length ? `<div class="chips">${z.pats.map(x => `<button class="btn sm" data-pt="${x.id}">${L(P[x.id].n)} <span class="mut">${x.date.slice(5)}</span></button>`).join('')}</div>` : `<p>${w('none')}</p>`;
  const plan = CW.plan[z.plan.id], lean = q => q[1] > 0 ? ['leanU', 'pos'] : q[1] < 0 ? ['leanD', 'neg'] : null;
  const val = { macd: (z.hist > 0 ? '+' : '') + c.fmtFine(z.hist, z.c), rsi: z.rsi.toFixed(0), vol: z.vr == null ? '' : z.vr.toFixed(1) + '×', flow: z.f5 == null ? '' : pp(z.f5), atr: `${px(z.A)} (${(100 * z.atrPct).toFixed(1)}%)` };
  const rows = ['macd', 'rsi', 'vol', 'flow', 'atr'].filter(k => z.reads[k]).map(k => { const q = z.reads[k], ln = lean(q); return `<div class="lrd"><div><b>${w('n_' + k)}</b><span>${val[k]}</span>${ln ? `<em class="${ln[1]}">${L(CW[ln[0]])}</em>` : ''}</div><p>${toolSay(k, q)}</p></div>`; }).join('');
  const lv = r.watch.map(([id, p, a]) => `<tr><td>${w('l_' + id)}</td><td>${px(p)}</td><td class="${upDn(a)}">${pp(p / z.c - 1)}<small>${Math.abs(a).toFixed(1)} ATR</small></td></tr>`).join('');
  return `<section class="panel lhead"><div><h2>${nm}</h2><p class="mut">${w('asOf', esc(r.quote.at), w(s.m === 'US' ? 'tzUS' : 'tzCN'))}. ${r.live ? w('open') : w('shut', d.date)}</p></div><div class="lpx"><b>${px(d.c)}</b><span class="${upDn(d.chg)}">${pp(d.chg)}</span><button class="btn sm" id="tyr">${w('again')}</button></div></section>
  <div class="lgrid"><section class="panel"><h2>${w('today')}</h2><p class="mut">${d.date}</p><p class="lverd">${w('p_' + d.path)}</p><ul class="lpts">${pts.map(x => `<li>${x}</li>`).join('')}</ul><div class="fig lfig"><canvas id="lh" role="img" aria-label="${w('capH')}"></canvas></div><p class="mut sm">${w('capH')}</p>
   <table class="lhr"><thead><tr><th scope="col">${w('thT')}</th><th scope="col">${w('thC')}</th><th scope="col">${w('thP')}</th><th scope="col">${w('thV')}</th></tr></thead><tbody>${hours}</tbody></table></section>
  <section class="panel"><h2>${w('weeks')}</h2><div class="ltiles">${['d1', 'd5', 'd20', 'd60'].map(k => `<div><b class="${upDn(z[k])}">${z[k] == null ? '' : pp(z[k])}</b>${w(k)}</div>`).join('')}</div>
   <p>${w('stand', pp(Math.abs(z.off60)).replace('+', ''), pp(z.up60).replace('+', ''))}${Math.abs(z.run) >= 3 ? ' ' + w(z.run > 0 ? 'runU' : 'runD', Math.abs(z.run)) : ''}</p><dl class="read lst">${stageRow(s, z.n).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
   <div id="ltf">${tfBar(s, z.n, V.tf)}</div><div class="fig lfig2"><canvas id="ld" role="img" aria-label="${c.t('chartAria')}"></canvas></div><h3>${w('sigH')}</h3>${sig}<h3>${w('patH')}</h3>${pat}</section></div>
  <div class="lgrid3"><section class="panel"><h2>${w('mine')}</h2><p class="lverd">${plan[M.lang]}</p><p>${plan[2 + M.lang].replace('{0}', '0.0')}</p>${side(z.plan.up, 'U')}${side(z.plan.dn, 'D')}</section>
  <section class="panel"><h2>${w('tools')}</h2>${rows}</section>
  <section class="panel"><h2>${w('watch')}</h2><table class="lwt"><thead><tr><th scope="col">${w('wL')}</th><th scope="col">${w('wP')}</th><th scope="col">${w('wD')}</th></tr></thead><tbody>${lv}</tbody></table></section></div>`; };
 const screen = () => { ping(); const rec = (M.live || []).filter(x => !PICKS.some(p => p[0] === x[0])), picks = [...PICKS, ...rec];
  const state = V.server === false ? `<section class="panel lsrv"><h2>${w('noSrvH')}</h2><p>${w('noSrv')}</p><pre class="noterm"><code>python3 scripts/serve.py</code></pre><pre class="noterm"><code>http://127.0.0.1:4188</code></pre></section>` : V.server !== true ? `<p class="mut" role="status">${w('checking')}</p>`
   : V.st === 'load' ? `<p class="lwait" role="status"><i class="spin" aria-hidden="true"></i>${w('wait', esc(V.q))}</p>` : V.st === 'err' ? `<p class="note lerr" role="alert">${w('e_' + V.err)}</p>` : V.st === 'ok' ? body() : '';
  $('main').innerHTML = `<div class="wrap tdy">${c.sub()}<h1>${w('h')}</h1><p class="lead">${w('lead')}</p>
  <form class="lform" id="lf"><label for="lq">${w('code')}</label><div><input id="lq" type="search" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" placeholder="${w('ph')}" value="${esc(V.q)}" ${V.server === true ? '' : 'disabled'}><button class="btn pri" ${V.server === true && V.st !== 'load' ? '' : 'disabled'}>${w('go')}</button></div></form>
  <div class="chips lpick" role="group" aria-label="${w('pick')}">${picks.map(([k, en, zh]) => `<button class="btn sm" data-lk="${esc(k)}" ${V.server === true ? '' : 'disabled'}>${esc(L([en, zh]))} <span class="mut">${esc(k)}</span></button>`).join('')}</div>
  <div id="lv">${state}</div><p class="mut sm lnote">${w('note')}</p></div>`;
  $('#lf').onsubmit = e => { e.preventDefault(); load($('#lq').value); }; $$('[data-lk]').forEach(b => b.onclick = () => load(b.dataset.lk));
  if (V.server !== true || V.st !== 'ok') return; const r = V.r, s = r.s, n = s.c.length - 1, hn = r.hs.c.length - 1, per = s.m === 'US' ? 7 : 4;
  $('#tyr').onclick = () => load(s.k); $$('[data-pt]').forEach(b => b.onclick = () => c.detail(b.dataset.pt));
  c.chart($('#lh')).set({ s: r.hs, a: Math.max(0, hn - 6 * per + 1), b: hn, blank: 1, panes: ['vol', 'macd'], mas: [['ma20', 'ochre']], vline: r.at[0] });
  const dc = c.chart($('#ld')), draw = () => dc.set(reframe({ s, a: Math.max(0, n - ($('#ld').clientWidth < 520 ? 58 : 90)), b: n, blank: 2, panes: r.recent.tools, mas: [['ma20', 'ochre'], ['ma60', 'mut']] }, V.tf, true, null)); draw();
  $$('#ltf button').forEach(b => b.onclick = () => { V.tf = b.dataset.tf; $$('#ltf button').forEach(q => q.setAttribute('aria-pressed', q === b)); draw(); }); };
 return { screen, load, V, W };
};
root.LIVE.W = W; if (typeof module !== 'undefined') module.exports = root.LIVE;
})(globalThis);
