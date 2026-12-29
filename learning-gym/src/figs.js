/* Show Up: the moving diagrams of the lessons. FIGS[name](t, L, c) returns the inside of an <svg viewBox="0 0 320 180"> at time t (seconds).
   L turns a [English, 中文] pair into the language in use. c carries what the player has entered (c.kg body weight, c.days, c.walk minutes).
   Every number drawn here is the number in the lesson text beside it, which names its source. */
const FIGS = (() => {
const f1 = n => Math.round(n * 10) / 10, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u), loop = (t, d) => (t % d) / d;
const tx = (x, y, s, cls = 'fg-t', a = 'start') => `<text x="${f1(x)}" y="${f1(y)}" class="${cls}" text-anchor="${a}">${s}</text>`;
const bar = (x, y, w, h, cls, r = 3) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" rx="${r}" class="${cls}"/>`;
const line = (x1, y1, x2, y2, cls = 'fg-ax') => `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" class="${cls}"/>`;
const dot = (x, y, r = 5, cls = 'fg-dot') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" class="${cls}"/>`;
const path = (pts, cls) => `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join('')}" class="${cls}"/>`;
/* grow in over the first part of a loop, hold, then start again */
const grow = (t, d = 6, up = 1.6) => ease(clamp(((t % d)) / up));

const FIGS = {
  /* who can start: three lanes, lit one after the other */
  gate(t, L) { const i = Math.floor(loop(t, 9) * 3), rows = [[['No symptoms, no known disease', '没有症状，没有已知疾病'], ['Start light to moderate, build up', '从轻到中等强度开始，逐步增加'], 'fg-a'], [['Known heart, metabolic or kidney disease', '已知的心脏、代谢或肾脏疾病'], ['Ask a doctor first', '先问医生'], 'fg-b'], [['Chest pain, breathlessness, dizziness', '胸痛、气短、头晕'], ['Ask a doctor before any exercise', '任何运动之前都先问医生'], 'fg-b']];
    return rows.map((r, k) => { const y = 12 + k * 54, on = k === i; return `<g opacity="${on ? 1 : .42}">${bar(10, y, 300, 46, 'fg-card', 10)}${bar(10, y, 6, 46, r[2], 3)}${tx(26, y + 19, L(r[0]), 'fg-t')}${tx(26, y + 36, '→ ' + L(r[1]), 'fg-tb')}</g>`; }).join(''); },
  /* a week: strength days as blocks, walking minutes filling toward 150 */
  week(t, L, c = {}) { const days = c.wdays && c.wdays.length ? c.wdays : [0, 2, 4], g = grow(t, 7, 3), mins = Math.round(150 * g), names = [['M', '一'], ['T', '二'], ['W', '三'], ['T', '四'], ['F', '五'], ['S', '六'], ['S', '日']];
    let out = ''; for (let d = 0; d < 7; d++) { const x = 14 + d * 42, on = days.includes(d); out += bar(x, 14, 36, 62, 'fg-card', 8) + tx(x + 18, 30, L(names[d]), 'fg-ts', 'middle') + (on ? bar(x + 6, 38, 24, 30, 'fg-ink', 5) + tx(x + 18, 58, L(['lift', '力量']), 'fg-inv', 'middle') : bar(x + 6, 68 - 30 * clamp(g * 1.4 - d * .06), 24, 30 * clamp(g * 1.4 - d * .06), 'fg-a', 5)); }
    out += tx(14, 104, L(['Moderate activity this week', '本周中等强度活动']), 'fg-t') + bar(14, 112, 292, 16, 'fg-track', 8) + bar(14, 112, 292 * (mins / 300), 16, 'fg-a', 8) + line(14 + 146, 108, 14 + 146, 134, 'fg-tick') + tx(14 + 146, 148, '150', 'fg-ts', 'middle') + tx(306, 148, '300', 'fg-ts', 'end') + tx(14, 170, mins + ' ' + L(['min', '分钟']), 'fg-num') + tx(306, 170, L(['+ strength on 2 or more days', '+ 每周 2 天或以上的力量练习']), 'fg-ts', 'end');
    return out; },
  /* energy in and out, and the store that shrinks when out is larger */
  balance(t, L) { const u = loop(t, 8), inn = 100 - 22 * ease(clamp(u * 2.5)), store = 60 - 16 * ease(clamp((u - .3) / .6));
    return tx(70, 20, L(['Eaten', '吃进来的']), 'fg-t', 'middle') + tx(160, 20, L(['Used', '用掉的']), 'fg-t', 'middle') + tx(254, 20, L(['Stored fat', '储存的脂肪']), 'fg-t', 'middle')
      + bar(46, 150 - inn, 48, inn, 'fg-ink', 6) + bar(136, 50, 48, 100, 'fg-a', 6) + bar(230, 150 - store, 48, store, 'fg-b', 6) + line(20, 150, 300, 150, 'fg-ax')
      + (inn < 99 ? `<path d="M254 ${f1(150 - store - 16)}v10m-4 -4l4 4l4 -4" class="fg-arrow"/>` : '') + tx(160, 170, inn < 99 ? L(['Used more than eaten: the store goes down', '用掉的比吃进来的多：储存减少']) : L(['Equal: weight stays the same', '相等：体重不变']), 'fg-ts', 'middle'); },
  /* the 2011 abdominal trial: curl-ups went up, abdominal fat did not move */
  spot(t, L) { const g = grow(t, 7, 2);
    return tx(12, 18, L(['After 6 weeks of abdominal exercises', '做了 6 周腹部练习之后']), 'fg-t') + tx(12, 44, L(['Curl-ups in a row', '连续卷腹个数']), 'fg-ts')
      + bar(12, 50, 216 * 32 / 47, 16, 'fg-track', 5) + tx(216 * 32 / 47 + 18, 63, '32 ' + L(['no training', '没练']), 'fg-ts') + bar(12, 70, 216 * (32 + 15 * g) / 47, 16, 'fg-a', 5) + tx(216 * (32 + 15 * g) / 47 + 18, 83, Math.round(32 + 15 * g) + ' ' + L(['trained', '练了']), 'fg-tb')
      + tx(12, 116, L(['Abdominal fat', '腹部脂肪']), 'fg-ts') + bar(12, 122, 200, 16, 'fg-b', 5) + bar(12, 142, 200, 16, 'fg-b', 5) + tx(220, 135, L(['before', '之前']), 'fg-ts') + tx(220, 155, L(['after: no change', '之后：没有变化']), 'fg-tb'); },
  /* more weekly sets, more growth, smaller steps */
  sets(t, L, c = {}) { const u = .5 - .5 * Math.cos(loop(t, 8) * Math.PI * 2), f = x => 1 - Math.exp(-x / 9), X = x => 34 + x * 11, Y = v => 150 - v * 128, pts = []; for (let x = 0; x <= 24; x += .5) pts.push([X(x), Y(f(x))]); const s = u * 24;
    return line(34, 150, 306, 150, 'fg-ax') + line(34, 150, 34, 14, 'fg-ax') + path(pts, 'fg-curve') + line(X(10), 150, X(10), Y(f(10)), 'fg-tick') + tx(X(10), 164, '10', 'fg-ts', 'middle') + tx(X(20), 164, '20', 'fg-ts', 'middle') + tx(306, 176, L(['sets a week for one muscle', '一块肌肉每周的组数']), 'fg-ts', 'end') + tx(40, 22, L(['growth', '增长']), 'fg-ts')
      + dot(X(s), Y(f(s)), 6) + tx(Math.min(250, X(s) + 10), Y(f(s)) + 18, Math.round(s) + ' ' + L(['sets', '组']), 'fg-tb') + (c.sets ? tx(306, 134, L(['your plan: about ', '你的计划：约 ']) + c.sets, 'fg-tb', 'end') : ''); },
  /* a set: each rep a little slower, two left in the tank */
  effort(t, L) { const n = 10, u = loop(t, 9), done = Math.min(n, Math.floor(u * 13)); let out = tx(12, 20, L(['One set of 12 possible repetitions', '最多能做 12 次的一组']), 'fg-t');
    for (let i = 0; i < 12; i++) { const x = 14 + i * 24.5, h = 30 + i * 5.5; out += i < n ? bar(x, 136 - h, 18, h, i < done ? (i >= 8 ? 'fg-b' : 'fg-ink') : 'fg-track', 4) : `<rect x="${f1(x)}" y="${f1(136 - h)}" width="18" height="${f1(h)}" rx="4" class="fg-ghost"/>`; out += tx(x + 9, 150, i + 1, 'fg-ts', 'middle'); }
    return out + tx(14, 170, L(['Bars: how slow and hard each one feels', '柱子越高，表示这一次越慢、越吃力']), 'fg-ts') + tx(306, 37, L(['2 left: stop here', '还剩 2 次：在这里停']), 'fg-tb', 'end'); },
  /* reps climb to the top of the range, then the weight goes up and the reps start again */
  overload(t, L) { const steps = [[8, 0], [9, 0], [10, 0], [12, 0], [8, 1], [9, 1], [11, 1], [12, 1], [8, 2]], u = loop(t, 9), k = Math.min(steps.length - 1, Math.floor(u * (steps.length + 1))), X = i => 30 + i * 32, Y = r => 132 - (r - 7) * 18;
    let out = bar(20, Y(12) - 4, 290, Y(8) - Y(12) + 8, 'fg-band', 6) + tx(24, Y(12) - 10, L(['range 8 to 12', '范围 8 到 12 次']), 'fg-ts');
    steps.forEach((s, i) => { out += (i <= k ? dot(X(i), Y(s[0]), 6, ['fg-dot', 'fg-dota', 'fg-dotb'][s[1]]) : dot(X(i), Y(s[0]), 4, 'fg-dotoff')) + (i <= k ? tx(X(i), Y(s[0]) - 10, s[0], 'fg-ts', 'middle') : ''); if (i && s[1] !== steps[i - 1][1]) out += line(X(i) - 16, 20, X(i) - 16, 150, 'fg-tick'); });
    return out + tx(X(1.5), 166, L(['5 kg', '5 公斤']), 'fg-tb', 'middle') + tx(X(5.5), 166, L(['6 kg', '6 公斤']), 'fg-tb', 'middle') + tx(X(8), 166, L(['8 kg', '8 公斤']), 'fg-tb', 'middle') + tx(24, 16, L(['session by session', '一次一次训练']), 'fg-ts'); },
  /* rest between sets: the band from 60 to 90 seconds */
  restbar(t, L) { const u = loop(t, 6), s = Math.round(u * 120), X = v => 20 + v * 2.3;
    return tx(20, 26, L(['Rest between sets', '组间休息']), 'fg-t') + bar(20, 70, 276, 22, 'fg-track', 11) + bar(X(60), 70, X(90) - X(60), 22, 'fg-a', 4) + bar(20, 70, X(s) - 20, 22, 'fg-fill', 11) + dot(X(s), 81, 8)
      + [0, 30, 60, 90, 120].map(v => tx(X(v), 110, v, 'fg-ts', 'middle')).join('') + tx(X(75), 60, L(['slightly better for growth', '对增长略好']), 'fg-tb', 'middle') + tx(20, 150, s + ' s', 'fg-num') + tx(306, 150, L(['more than 90 s: no clear extra gain', '超过 90 秒：看不出更多好处']), 'fg-ts', 'end'); },
  /* the two week study: fat lost with 8.5 and with 5.5 hours in bed */
  sleep(t, L) { const g = grow(t, 7, 2);
    return tx(12, 20, L(['Fat lost in two weeks on the same food', '同样的饮食，两周减掉的脂肪']), 'fg-t') + tx(12, 52, L(['8.5 hours in bed', '在床上 8.5 小时']), 'fg-ts') + bar(12, 58, 180 * g, 24, 'fg-a', 6) + tx(180 * g + 20, 76, '1.4 kg', 'fg-num2')
      + tx(12, 112, L(['5.5 hours in bed', '在床上 5.5 小时']), 'fg-ts') + bar(12, 118, 180 * .6 / 1.4 * g, 24, 'fg-b', 6) + tx(180 * .6 / 1.4 * g + 20, 136, '0.6 kg', 'fg-num2') + tx(12, 168, L(['10 adults, 14 days: a small study', '10 名成年人，14 天：一项小型研究']), 'fg-ts'); },
  /* protein per kg a day: the reference intake, the range for people who lift, and the rough plateau */
  protein(t, L, c = {}) { const kg = c.kg || 70, X = v => 20 + v * 118, u = .5 - .5 * Math.cos(loop(t, 8) * Math.PI * 2), v = .75 + u * 1.25;
    return tx(20, 20, L(['Protein a day, per kg of body weight', '每天每公斤体重的蛋白质']), 'fg-t') + line(20, 90, 304, 90, 'fg-ax') + [0, .5, 1, 1.5, 2].map(x => line(X(x), 86, X(x), 94, 'fg-ax') + tx(X(x), 108, x, 'fg-ts', 'middle')).join('')
      + bar(X(1.4), 70, X(2) - X(1.4), 14, 'fg-a', 4) + tx(X(1.7), 62, L(['people who lift: 1.4 to 2.0', '练力量的人：1.4 到 2.0']), 'fg-tb', 'middle') + line(X(1.03), 46, X(2.2), 46, 'fg-whisk') + dot(X(1.62), 46, 4, 'fg-dotb') + tx(304, 38, L(['gains level off near 1.62 (1.03 to 2.20)', '增益在 1.62 附近走平（1.03 到 2.20）']), 'fg-ts', 'end')
      + line(X(.75), 76, X(.75), 100, 'fg-tick') + tx(X(.75), 122, L(['basic need 0.75', '基本需要 0.75']), 'fg-ts', 'middle') + dot(X(v), 90, 6)
      + tx(20, 152, Math.round(kg * 1.4) + ' ' + L(['to', '到']) + ' ' + Math.round(kg * 2) + ' g', 'fg-num') + tx(20, 170, L(['a day for a body weight of ', '每天，按体重 ']) + kg + ' kg', 'fg-ts'); },
  /* soreness over the days after a new session */
  doms(t, L) { const X = d => 30 + d * 44, f = d => d <= 0 ? 0 : Math.pow(d / 2, 1.6) * Math.exp(1.6 * (1 - d / 2)), Y = v => 138 - v * 96, pts = []; for (let d = 0; d <= 6; d += .1) pts.push([X(d), Y(f(d))]); const d = loop(t, 9) * 6;
    return line(30, 138, 300, 138, 'fg-ax') + path(pts, 'fg-curve') + [0, 1, 2, 3, 4, 5, 6].map(k => tx(X(k), 154, k, 'fg-ts', 'middle')).join('') + tx(300, 172, L(['days after a new session', '新训练之后的天数']), 'fg-ts', 'end') + tx(30, 20, L(['soreness', '酸痛']), 'fg-ts')
      + bar(X(1), 14, X(3) - X(1), 8, 'fg-b', 4) + tx(X(3) + 7, 22, L(['sets in: day 1 to 3', '出现：第 1 到 3 天']), 'fg-tb') + tx(300, 66, L(['rarely past day 5', '很少超过第 5 天']), 'fg-ts', 'end') + dot(X(d), Y(f(d)), 6); },
  /* a heartbeat line, and the signs that end a session */
  pulse(t, L) { const u = loop(t, 2.4), beat = x => { const p = (x / 80 + u) % 1; return p < .06 ? -p * 120 : p < .12 ? -7.2 + (p - .06) * 520 : p < .18 ? 24 - (p - .12) * 500 : p < .22 ? -6 + (p - .18) * 150 : 0; }, pts = []; for (let x = 0; x <= 300; x += 2) pts.push([10 + x, 46 + beat(x)]);
    const signs = [['Chest pain or pressure', '胸痛或胸闷'], ['Dizziness', '头晕'], ['Unusual breathlessness', '异常气短'], ['Pounding or irregular heartbeat', '心跳剧烈或不规律']], i = Math.floor(loop(t, 8) * 4);
    return path(pts, 'fg-beat') + signs.map((s, k) => { const y = 90 + k * 22; return `<g opacity="${k === i ? 1 : .5}">${bar(10, y, 300, 19, 'fg-card', 6)}${bar(10, y, 5, 19, 'fg-b', 2)}${tx(24, y + 13, L(s), 'fg-ts2')}</g>`; }).join('') + tx(310, 84, L(['Stop the session', '结束这次训练']), 'fg-tb', 'end'); },
  /* blood pressure during a maximal lift: breath held, and breathing out */
  breath(t, L) { const g = grow(t, 7, 2), H = v => v * .33;
    return tx(12, 20, L(['Blood pressure during a maximal leg press', '最大重量腿举时的血压']), 'fg-t') + line(20, 150, 300, 150, 'fg-ax')
      + bar(60, 150 - H(311) * g, 40, H(311) * g, 'fg-b', 5) + bar(104, 150 - H(284) * g, 40, H(284) * g, 'fg-b2', 5) + tx(102, 150 - H(311) * g - 6, '311 / 284', 'fg-tb', 'middle') + tx(102, 166, L(['breath held', '憋气']), 'fg-ts', 'middle')
      + bar(196, 150 - H(198) * g, 40, H(198) * g, 'fg-a', 5) + bar(240, 150 - H(175) * g, 40, H(175) * g, 'fg-a2', 5) + tx(238, 150 - H(198) * g - 6, '198 / 175', 'fg-tb', 'middle') + tx(238, 166, L(['breathing out slowly', '慢慢呼气']), 'fg-ts', 'middle'); },
  /* a break: strength falls, then returns faster than it was first built. The shape only, not measured values. */
  break(t, L) { const X = w => 24 + w * 9.2, Y = v => 136 - v * 96, a = w => w <= 10 ? .62 * (1 - Math.exp(-w / 4.5)) / (1 - Math.exp(-10 / 4.5)) : w <= 20 ? .62 - .3 * (w - 10) / 10 : Math.min(1, .32 + .68 * (1 - Math.exp(-(w - 20) / 3))), p1 = [];
    for (let w = 0; w <= 30; w += .5) p1.push([X(w), Y(a(w))]); const w = loop(t, 10) * 30;
    return bar(X(10), 20, X(20) - X(10), 116, 'fg-band', 4) + tx(X(15), 128, L(['10 weeks off', '停练 10 周']), 'fg-tb', 'middle') + line(24, 136, 304, 136, 'fg-ax') + line(24, Y(1), 304, Y(1), 'fg-dash') + tx(28, Y(1) - 5, L(['where 20 weeks straight ended', '连续练 20 周达到的水平']), 'fg-ts') + path(p1, 'fg-curve') + dot(X(w), Y(a(w)), 6)
      + tx(X(5), 152, L(['train 10 weeks', '训练 10 周']), 'fg-ts', 'middle') + tx(X(25), 152, L(['train again', '重新训练']), 'fg-ts', 'middle') + tx(304, 172, L(['The shape of the finding, not measured values', '示意走势，不是测量数值']), 'fg-ts', 'end'); }
};
return FIGS; })();
if (typeof module !== 'undefined') module.exports = { FIGS };
