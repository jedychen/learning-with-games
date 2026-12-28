/* Make Your Mark: the proofs of sheets 09 and 10. Policing a brand's rules, choosing files, sizing signs and repairing a misused logo;
   then naming a brand's architecture, placing names on the spectrum, counting how close two marks are, and deciding whether to rebrand. */
(function (root) {
'use strict';
const C = root.MYM || require('./core.js'), MK = root.MK || require('./marks.js'), K = root.KIT || require('./kit.js'), DR = root.DRAW || require('./draw.js'), LZ = root.LESSONS || require('./lessons.js'), TK = root.TASKS || require('./tasks.js');
if (!LZ.W) require('./parts.js');
const X0 = LZ.BRAND, W = LZ.W, T = C.STD, { fit, warp } = W, S = W.SIGN, r1 = v => C.round(v, 1), f1 = v => +(+v).toFixed(2);
const SHORT = MK.NAMES.filter(n => n.length <= 9 && !/\s/.test(n)), PALS = MK.PAL.filter(p => !C.neutral(p[0]) && C.ratio(p[0], '#F4F1EA') >= 4.5);
/* an invented brand with a one colour logo: symbol and name side by side */
const brand = (r, o = {}) => { const pal = o.pal || C.pick(r, PALS), name = o.name || C.pick(r, SHORT); let s = MK.make(r, 'combo', { pal, name, box: 'none' }); if (!s.name) s = { k: 'combo', g: 'drop', w: 10, box: 'none', c: pal[0], name, font: 'geo', wt: 700, lay: 'h' }; return { ...s, caps: 0, cw: s.c }; };
const sector = r => C.pick(r, MK.SECTORS);

/* ================= sheet 09 · applications and guidelines ================= */
/* a poster with the logo on it. st: sx (width as % of its true width), h (height of the symbol, px), gap (clear space to the headline, in x),
   ground, ink (a recolouring, or null), rev (the white version), rot (degrees). x is half the height of the symbol. */
const HEAD = ['Open late', 'all summer'];
const poster = (spec, st, L, o = {}) => { const Wd = 320, Ht = 206, [w0, h0] = MK.size(spec, 'h'), h = st.h, x = h / 2, lx = 32, ly = 30, dw = h * w0 / h0 * st.sx / 100, on = C.on(st.ground), ny = ly + h + st.gap * x;
  return K.svg(Wd, Ht + 28, DR.sheet(6, 6, Wd - 12, Ht - 12, K.rect(0, 0, Wd - 12, Ht - 12, st.ground) + K.m({ ...K.icon(spec), ex: [], pc: null }, 190, 62, 170, { mono: C.mix(st.ground, on, .1), bg: st.ground }))
    + (o.guides ? K.rect(lx - x, ly - x, dw + 2 * x, h + 2 * x, 'none', { s: K.CY, dash: '4 3' }) + K.dim(lx + dw + x + 8, ly + h, lx + dw + x + 8, ly + h + x, 'x', { c: K.CYT }) : '')
    + warp(spec, lx, ly, dw, h, { lay: 'h', mono: st.ink || (st.rev ? '#FFFFFF' : null), bg: st.ground, rot: st.rot })
    + K.head(lx, ny, HEAD, 25, on) + (ny + 78 < Ht - 14 ? K.textRows(lx, ny + 58, 150, Math.min(3, Math.floor((Ht - 16 - ny - 58) / 10)), on, 10) : '')
    + K.cap(8, Ht + 17, L ? '色板' : 'Palette') + [spec.c, '#16181D', '#FFFFFF'].map((c, i) => K.rect((L ? 44 : 66) + i * 30, Ht + 4, 24, 18, c, { s: K.LINE, r: 2 })).join('') + K.t(Wd - 8, Ht + 17, L ? 'x = 图形高度的一半' : 'x = half the symbol’s height', { a: 'end', sz: 9.5, c: K.CYT, w: 600 })); };
const inkOf = (spec, st) => st.ink || (st.rev ? '#FFFFFF' : spec.c), contrast = (spec, st) => r1(C.ratio(inkOf(spec, st), st.ground));
/* a ground too close to the brand colour, and a colour that is not in the palette but still reads on the ground */
const weak = c => { for (const t of [.35, .3, .25, .2, .15, .1]) { const g2 = C.mix(c, '#FFFFFF', t), q = C.ratio(c, g2); if (q >= 1.2 && q <= 1.8) return g2; } return C.mix(c, '#FFFFFF', .2); };
const offPal = (c, ground) => { const [h, s] = C.toHsl(c); for (let l = .4; l >= .14; l -= .04) { const k = C.hsl((h + 150) % 360, Math.max(s, .6), l); if (C.ratio(k, ground) >= 4.5) return k; } return C.hsl((h + 150) % 360, .7, .14); };
const RK = ['stretch', 'clear', 'small', 'ground', 'colour', 'turn'];
const RULE = {
  stretch: { n: ['Stretched', '被拉伸'], rule: ['Width and height scale by the same amount.', '宽和高按同一个比例缩放。'] },
  clear: { n: ['Crowded', '被挤占'], rule: [`At least ${T.clear} x of clear space on every side.`, `四周至少各留 ${T.clear} x 的安全空间。`] },
  small: { n: ['Too small', '太小'], rule: [`The symbol is at least ${W.MINH} px high.`, `图形至少高 ${W.MINH} 像素。`] },
  ground: { n: ['Weak ground', '底色太近'], rule: [`Contrast with the ground of at least ${T.con}:1.`, `与底色的对比度至少 ${T.con}:1。`] },
  colour: { n: ['Recoloured', '改了颜色'], rule: ['Only the brand colour, black or white.', '只用品牌色、黑色或白色。'] },
  turn: { n: ['Rotated', '被旋转'], rule: ['The logo is never turned: 0°.', '标志从不旋转：0°。'] } };
W.RULE = RULE;
const fact = (k, spec, st) => (k === 'stretch' ? (st.sx === 100 ? ['width 100%, height 100%: the same', '宽 100%，高 100%：相同'] : [`width ${st.sx}%, height 100%: not the same`, `宽 ${st.sx}%，高 100%：不相同`])
  : k === 'clear' ? [`clear space ${st.gap} x: ${st.gap >= T.clear ? 'enough' : 'under ' + T.clear + ' x'}`, `安全空间 ${st.gap} x：${st.gap >= T.clear ? '够了' : '不到 ' + T.clear + ' x'}`]
  : k === 'small' ? [`symbol ${st.h} px high: ${st.h >= W.MINH ? 'enough' : 'under ' + W.MINH + ' px'}`, `图形高 ${st.h} 像素：${st.h >= W.MINH ? '够了' : '不到 ' + W.MINH + ' 像素'}`]
  : k === 'ground' ? [`contrast ${contrast(spec, st)}:1: ${contrast(spec, st) >= T.con ? 'enough' : 'under ' + T.con + ':1'}`, `对比度 ${contrast(spec, st)}:1：${contrast(spec, st) >= T.con ? '够了' : '不到 ' + T.con + ':1'}`]
  : k === 'colour' ? (st.ink ? [`colour ${st.ink}: not in the palette`, `颜色 ${st.ink}：不在色板里`] : [`colour ${spec.c}: the brand colour`, `颜色 ${spec.c}：是品牌色`])
  : [`turned ${Math.abs(st.rot)}°${st.rot ? ': the rule is 0°' : ''}`, `转了 ${Math.abs(st.rot)}°${st.rot ? '：规则是 0°' : ''}`]);
const factsLine = (spec, st, L) => (L ? `宽 ${st.sx}% · 高 100% · 安全空间 ${st.gap} x · 图形高 ${st.h} 像素 · 对比度 ${contrast(spec, st)}:1 · 颜色 ${inkOf(spec, st)} · 转角 ${Math.abs(st.rot)}°`
  : `width ${st.sx}% · height 100% · clear space ${st.gap} x · symbol ${st.h} px high · contrast ${contrast(spec, st)}:1 · colour ${inkOf(spec, st)} · turned ${Math.abs(st.rot)}°`);
TK.add('police', { plate: 'apply/donts', n: ['Brand police', '品牌警察'],
  make(r, i) { const bad = RK[(i + C.int(r, 0, 5)) % 6], spec = brand(r), good = { sx: 100, h: C.pick(r, [28, 32, 36]), gap: bad === 'turn' ? 2 : C.pick(r, [1.5, 2]), ground: C.pick(r, ['#FFFFFF', '#F4F1EA']), ink: null, rot: 0 }, st = { ...good };
    if (bad === 'stretch') st.sx = C.pick(r, [60, 70, 130, 140, 150]); else if (bad === 'clear') st.gap = C.pick(r, [.2, .3, .4]); else if (bad === 'small') st.h = C.pick(r, [8, 9, 10]); else if (bad === 'ground') st.ground = weak(spec.c); else if (bad === 'colour') st.ink = offPal(spec.c, st.ground); else st.rot = C.pick(r, [-15, -12, 12, 15]);
    const opts = C.shuffle(r, [bad, ...C.sample(r, RK.filter(k => k !== bad), 3)]);
    return { t: 'pick', spec, st, bad, ask: ['This poster breaks exactly one rule of the brand’s sheet. Which one?', '这张海报有一处不符合品牌规范。你能找出来吗？'], fig: L => poster(spec, st, L) + `<p class="pf-facts">${factsLine(spec, st, L)}</p>`,
      opts: opts.map(k => ({ cap: [RULE[k].n[0] + ': ' + RULE[k].rule[0], RULE[k].n[1] + '：' + RULE[k].rule[1]], k })), ans: opts.indexOf(bad), per: opts.map(k => fact(k, spec, st)),
      why: [`${RULE[bad].n[0]}. ${RULE[bad].rule[0]} Measured here: ${fact(bad, spec, st)[0]}. Every other measure is inside its rule.`, `${RULE[bad].n[1]}。${RULE[bad].rule[1]}这里量出来的是：${fact(bad, spec, st)[1]}。其余每一项都在规则以内。`],
      after: L => poster(spec, good, L, { guides: 1 }) }; } });

/* the right file for the job. Each job is decided by one stated fact. */
const FILES = { svg: ['SVG (vector, for screens)', 'SVG（矢量，用于屏幕）'], pdf: ['PDF (vector, for print)', 'PDF（矢量，用于印刷）'], png: ['PNG (pixels, the ground can be transparent)', 'PNG（像素，底可以透明）'], jpg: ['JPEG (pixels, no transparent ground)', 'JPEG（像素，底不能透明）'] }, FK = Object.keys(FILES);
const JOBS = [
  { k: 'van', ans: 'pdf', t: ['A sign maker will cut {0}’s logo out of vinyl, 2 m wide, for the side of a van. The workshop asks for a print file.', '做招牌的师傅要用贴膜切出 {0} 的标志，宽 2 米，贴在货车侧面。工坊要一份印刷用的文件。'] },
  { k: 'web', ans: 'svg', t: ['{0}’s logo goes in the header of its website. It must stay sharp on every screen, from a phone to a wall display.', '{0} 的标志要放在网站的页头。从手机到大屏幕，它在每一块屏幕上都得清楚。'] },
  { k: 'card', ans: 'pdf', t: ['A print shop will print 500 business cards for {0} and asks for the logo.', '一家印刷店要给 {0} 印 500 张名片，来要标志文件。'] },
  { k: 'avatar', ans: 'png', t: ['A social platform asks for a profile picture and accepts only PNG or JPEG. {0} uploads its symbol, which has flat colour and sharp edges.', '一个社交平台要一张头像，只接受 PNG 或 JPEG。{0} 要上传自己的图形，它是平涂的颜色，边缘很清晰。'] },
  { k: 'slide', ans: 'png', t: ['A partner will place {0}’s logo on a coloured slide. Their program takes only pixel pictures, and no white box may show around the logo.', '一位合作伙伴要把 {0} 的标志放到一张有底色的幻灯片上。对方的软件只接受像素图片，而且标志周围不能露出白框。'] },
  { k: 'photo', ans: 'jpg', t: ['{0}’s website needs a photograph of the new shop front.', '{0} 的网站需要一张新店面的照片。'] },
  { k: 'news', ans: 'pdf', t: ['A newspaper will print an advertisement for {0} and asks for the logo.', '一家报纸要刊登 {0} 的广告，来要标志文件。'] },
  { k: 'app', ans: 'svg', t: ['{0}’s web app shows the logo small in the menu and large on the welcome screen, from one file.', '{0} 的网页应用要用同一个文件显示标志：菜单里小，欢迎页上大。'] },
  { k: 'person', ans: 'jpg', t: ['A magazine’s website wants a photograph of {0}’s founder for an article.', '一家杂志的网站想要一张 {0} 创始人的照片，配在文章里。'] },
  { k: 'mail', ans: 'png', t: ['{0}’s logo goes into an email signature. The mail program takes only PNG or JPEG, and the logo has flat colours and sharp edges.', '{0} 的标志要放进邮件签名。邮件软件只接受 PNG 或 JPEG，而标志是平涂的颜色，边缘很清晰。'] }];
const FWHY = { pdf: ['It will be printed or cut, so it must scale: a vector file. For print that is a PDF.', '印刷或切割时可能要把标志放得很大。这里应交付保留矢量路径的 PDF，放大后轮廓依然清晰。'], svg: ['On screens at many sizes it must scale: a vector file. For screens that is an SVG.', '标志要适应不同大小的屏幕，适合用 SVG。它能随页面缩放，边缘依然清晰。'],
  png: ['Only pixel files are accepted, and a logo has flat colour and sharp edges: PNG keeps them exactly and can have a transparent ground.', '对方只接受位图。PNG 能保留清晰的边缘和均匀的色块，还支持透明背景。'], jpg: ['It is a photograph. JPEG is made for photographs and is used for nothing else in this game.', '这次要交付的是照片。本游戏中，照片选用 JPEG。'] };
const FNOT = { pdf: { svg: ['vector, but SVG is the format for screens', '是矢量，但 SVG 是给屏幕用的'], png: ['pixels: enlarged for print they show as squares', '像素：放大去印，小方块就露出来了'], jpg: ['pixels, and smudged edges as well', '像素，而且边缘还有污迹'] },
  svg: { pdf: ['vector, but PDF is the format for print', '是矢量，但 PDF 是给印刷用的'], png: ['pixels: sharp at one size only', '像素：只在一个尺寸下清楚'], jpg: ['pixels: sharp at one size only, with smudged edges', '像素：只在一个尺寸下清楚，边缘还有污迹'] },
  png: { svg: ['vector files are not accepted here', '这里不接受矢量文件'], pdf: ['vector files are not accepted here', '这里不接受矢量文件'], jpg: ['no transparent ground, and smudges around sharp edges', '底不能透明，清晰的边缘周围还会有污迹'] },
  jpg: { svg: ['vector is for drawn shapes, not photographs', '矢量是给画出来的图形用的，不是给照片用的'], pdf: ['vector is for drawn shapes, not photographs', '矢量是给画出来的图形用的，不是给照片用的'], png: ['it keeps every pixel exactly, so a photograph becomes a very large file', '它把每个像素都原样存下，照片会变成一个非常大的文件'] } };
const scene = (k, spec, L) => { const c = spec.c, on = C.on(c); let b;
  if (k === 'van') b = K.van(spec, 56, 22, 208) + K.dim(56, 140, 193, 140, '2 m', { side: 'b' });
  else if (k === 'web' || k === 'app') b = K.tab(spec, 30, 10, 260, spec.name) + DR.sheet(30, 44, 260, 100, k === 'web' ? K.lock(spec, 14, 10, 15) + K.print(['Work', 'About', 'Shop'].map((t, i) => K.t(172 + i * 28, 20, t, { sz: 7.5, c: K.INK })).join('')) + K.rect(0, 34, 260, 66, c) + K.head(14, 48, ['Made by hand,', 'made to last'], 17, on) : K.rect(0, 0, 66, 100, K.SOFT) + K.lock(spec, 9, 9, 9) + ['Home', 'Orders', 'Clients', 'Files', 'Settings'].map((t, i) => K.t(9, 34 + i * 12.5, t, { sz: 7, c: i ? K.MUT : K.INK, w: i ? 400 : 600 })).join('') + fit(spec, 163, 50, 150, 40));
  else if (k === 'card') b = K.card(spec, 78, 28, 164);
  else if (k === 'avatar') b = K.avatar(spec, 104, 78, 44);
  else if (k === 'slide') b = DR.sheet(46, 14, 228, 128, K.rect(0, 0, 228, 128, c) + K.fit(spec, 16, 16, 120, 22, { mono: on, bg: c, left: 1 }) + K.head(16, 74, ['Results for', 'the spring'], 21, on));
  else if (k === 'photo') b = DR.sheet(62, 6, 196, 144, K.shop(spec, 6, 5, 184));
  else if (k === 'news') b = DR.sheet(60, 6, 200, 144, K.head(12, 10, ['Ferry returns to the river'], 14.5, K.INK, { f: 'old' }) + [0, 1].map(i => K.textRows(12 + i * 91, 30, 85, 5, '#3B4048', 9, 4, { f: 'old', from: i * 23 })).join('') + K.rect(12, 82, 176, 52, 'none', { s: K.INK, sw: .8 }) + fit(spec, 100, 108, 150, 30), { bg: '#FBFAF6' });
  else if (k === 'person') b = DR.clip(96, 8, 128, 140, K.rect(96, 8, 128, 140, '#C9D3CF') + K.rect(96, 8, 46, 140, '#D9E0DC') + `<path d="M104 148C104 118 124 110 146 106H172C196 110 216 118 216 148Z" fill="#2B3A46"/><path d="M147 88H173V108C173 116 166 121 160 121S147 116 147 108Z" fill="#B98563"/><ellipse cx="160" cy="70" rx="23" ry="29" fill="#C99573"/><path d="M135 74C130 44 142 32 161 32S191 45 185 74C184 60 178 54 170 52C158 54 142 54 135 74Z" fill="#2A211D"/><path d="M146 106L160 122L174 106L182 109L160 134L138 109Z" fill="#F2EFE8"/>`);
  else b = DR.sheet(40, 10, 240, 136, K.t(14, 20, 'Thank you for your order', { sz: 10, c: K.INK, w: 600 }) + K.textRows(14, 30, 206, 3, K.LINE, 11) + K.line(14, 72, 226, 72, K.LINE) + K.lock(spec, 14, 82, 18) + K.textRows(14, 110, 130, 2, K.LINE, 9));
  return K.svg(320, 156, b); };
TK.add('file', { plate: 'apply/files', n: ['The right file', '选对文件'],
  make(r, i, seed) { const j = C.shuffle(C.rng(seed + 11), JOBS)[i % JOBS.length], spec = brand(r), opts = C.shuffle(r, FK), fill = s => s.replace('{0}', spec.name);
    return { t: 'pick', job: j, spec, ask: ['Which file do you send?', '你会给对方发送哪种格式的文件？'], text: [fill(j.t[0]), fill(j.t[1])], fig: L => scene(j.k, spec, L), opts: opts.map(k => ({ cap: FILES[k], k })), ans: opts.indexOf(j.ans), why: FWHY[j.ans],
      per: opts.map(k => (k === j.ans ? [['right: vector for print', '对：印刷用的矢量'], ['right: vector for screens', '对：屏幕用的矢量'], ['right: clean pixels', '对：干净的像素'], ['right: made for photographs', '对：为照片而生']][['pdf', 'svg', 'png', 'jpg'].indexOf(k)] : FNOT[j.ans][k])) }; } });

/* a sign and how far away it is read from */
const board = (h, need) => { const bh = C.clamp(h / need * 20, 4, 44), sz = bh / .7; return K.svg(160, 100, K.rect(8, 10, 144, 62, '#16181D', { op: .16 }) + K.rect(8, 8, 144, 62, '#17483A') + K.rect(11, 11, 138, 56, 'none', { s: '#6E9385', sw: .7 }) + DR.t(80, 39 + bh / 2, 'OPEN', { size: f1(sz), face: 'cond', w: 400, a: 'middle', fill: '#F7F4EC', track: .03 }) + K.t(80, 91, h + ' mm', { a: 'middle', sz: 11.5, c: K.INK, w: 600 })); };
TK.add('sign', { plate: 'apply/sign', n: ['Size the sign', '给招牌定尺寸'],
  make(r) { const d = C.pick(r, [6, 9, 12, 15, 18, 24, 30, 45, 60]), need = d / S.per * S.mm, rd = v => Math.round(v / 5) * 5, right = rd(need * C.pick(r, [1.2, 1.5])), hs = C.shuffle(r, [right, rd(need * .3), rd(need * .5), rd(need * .7)]), spec = brand(r);
    return { t: 'pick', d, need, ask: [`The sign is read from ${d} m away. Which letter height is tall enough?`, `要让人站在 ${d} 米外也能看清招牌，应该选哪种字高？`], text: [`The rule of thumb in this game: ${S.mm} mm of letter height for every ${S.per} m of viewing distance.`, `这个游戏用的经验法则：观看距离每 ${S.per} 米，字高 ${S.mm} 毫米。`],
      fig: L => K.svg(320, 164, K.shop(spec, 190, 45, 122, {}) + K.line(8, 132, 312, 132, '#9AA1AB') + K.person(34, 86, 46, K.INK) + K.dim(34, 144, 190, 144, d + ' m', { side: 'b' })),
      opts: hs.map(h => ({ fig: () => board(h, need), h })), ans: hs.indexOf(right), per: hs.map(h => [`${h} mm reads to ${r1(h / S.mm * S.per)} m`, `${h} 毫米能看到 ${r1(h / S.mm * S.per)} 米`]),
      why: [`${d} m ÷ ${S.per} × ${S.mm} = ${need} mm. Only ${right} mm reaches that. It is a rule of thumb, so a sign maker would still test it on the wall.`, `${d} 米 ÷ ${S.per} × ${S.mm} = ${need} 毫米。只有 ${right} 毫米达到了。这只是经验法则，做招牌的人仍然会贴到墙上试一试。`] }; } });

/* a misused logo on a poster, and the controls to put it right */
TK.add('misuse', { plate: 'apply/donts', n: ['Repair the poster', '修好海报'],
  make(r) { const spec = brand(r), sx = C.pick(r, [60, 70, 130, 140, 150]), grounds = [weak(spec.c), '#FFFFFF', spec.c], st = s => ({ sx: s.lock ? 100 : sx, h: s.h, gap: s.gap, ground: grounds[s.g], rev: s.rev, ink: null, rot: 0 });
    return { t: 'tune', spec, ask: ['Someone made this poster in a hurry. Repair it until all four rules pass.', '有人匆匆忙忙做了这张海报。把它修到四条规则全部通过。'],
      ctl: [{ id: 'lock', k: 't', n: ['Lock the proportions', '锁住比例'], v: 0 }, { id: 'h', k: 'r', min: 8, max: 40, step: 2, v: C.pick(r, [8, 10, 12]), n: ['Symbol height', '图形高度'], u: ' px' }, { id: 'gap', k: 'r', min: 0, max: 2.5, step: .25, v: C.pick(r, [0, .25, .5]), n: ['Clear space', '安全空间'], u: ' x' },
        { id: 'g', k: 's', o: [['Tint', '浅色'], ['White', '白色'], ['Brand colour', '品牌色']], v: C.pick(r, [0, 0, 2]), n: ['Ground', '底色'] }, { id: 'rev', k: 't', n: ['Use the white logo', '用白色的标志'], v: 0 }],
      sol: { lock: 1, h: 32, gap: 1.5, g: 1, rev: 0 }, fig: (L, s) => poster(spec, st(s), L, { guides: 1 }),
      checks: s => { const q = st(s), con = contrast(spec, q); return [
        { id: 'scale', ok: !!s.lock, n: ['Proportions', '比例'], v: [`width ${q.sx}%, height 100%`, `宽 ${q.sx}%，高 100%`], m: s.lock ? 1 : .4 },
        { id: 'size', ok: s.h >= W.MINH, n: ['Size', '尺寸'], v: [`symbol ${s.h} px high (needs ${W.MINH})`, `图形高 ${s.h} 像素（需要 ${W.MINH}）`], m: Math.min(1, s.h / W.MINH) },
        { id: 'clear', ok: s.gap >= T.clear, n: ['Clear space', '安全空间'], v: [`${s.gap} x (needs ${T.clear} x)`, `${s.gap} x（需要 ${T.clear} x）`], m: Math.min(1, s.gap / T.clear) },
        { id: 'ground', ok: con >= T.con, n: ['Ground', '底色'], v: [`contrast ${con}:1 (needs ${T.con}:1)`, `对比度 ${con}:1（需要 ${T.con}:1）`], m: Math.min(1, con / T.con) }]; },
      why: ['Nothing was redrawn. The proportions were locked, the logo was given its size and its empty margin, and it was put on a ground it can stand out from. On the brand colour the white logo passes too.', '不用重画标志。保持原有比例，留够安全空间，确保尺寸达标，再选择对比度合适的背景。在品牌色背景上改用白色标志也能通过。'] }; } });
TK.proof('apply', { id: 'police', n: ['Brand police', '品牌警察'], tasks: ['police'], q: 6 });
TK.proof('apply', { id: 'file', n: ['The right file', '选对文件'], tasks: ['file'], q: 5 });
TK.proof('apply', { id: 'sign', n: ['Size the sign', '给招牌定尺寸'], tasks: ['sign'], q: 4 });
TK.proof('apply', { id: 'misuse', n: ['Repair the poster', '修好海报'], tasks: ['misuse'], q: 3 });

/* ================= sheet 10 · architecture, rebrands and trademarks ================= */
const ARCH = W.ARCH, PARENTS = [{ name: 'Marlo', g: 'peak', c: '#1F3A93' }, { name: 'Oakmere', g: 'tree', c: '#14532D' }, { name: 'Calloway', g: 'anchor', c: '#9D174D' }, { name: 'Quillo', g: 'bird', c: '#7C2D12' }, { name: 'Sablewood', g: 'leaf', c: '#3F6212' }], TAGSET = [['Bank', '银行'], ['Travel', '旅行'], ['Energy', '能源'], ['Homes', '住宅'], ['Foods', '食品'], ['Books', '图书'], ['Cycles', '自行车'], ['Coffee', '咖啡'], ['Tools', '工具']];
const parent = p => ({ k: 'combo', g: p.g, w: 10, box: 'none', c: p.c, name: p.name, font: 'grot', wt: 700, lay: 'h', cw: p.c });
/* a family tree reduced to dots, for an answer card */
const archMini = kind => { const P = '#1F3A93', cs = kind === 0 ? [P, P, P] : ['#C2410C', '#0F6E8C', '#5B2A86'];
  return K.svg(160, 110, K.circ(80, 26, 13, kind === 2 ? '#FFFFFF' : P, kind === 2 ? { s: K.MUT, dash: '3 3', sw: 1.5 } : {}) + [34, 80, 126].map((x, i) => K.line(80, 39, x, 62, K.LINE, 1.5, kind === 2 ? '3 4' : null) + K.circ(x, 78, 15, cs[i]) + (kind === 1 ? K.circ(x + 13, 91, 6, P, { s: '#FFFFFF', sw: 1.5 }) : '')).join('')); };
const REQ = [
  { ans: 0, t: ['{0} is trusted by nine buyers in ten. It wants every new product to start with that trust from the first day, and to pay for building one brand only.', '十位买家里有九位信任 {0}。它希望每个新产品从第一天起就带着这份信任，而且只花钱养一个品牌。'], why: ['Trust travels through what is shared. To pass on all of it, the products share everything: the name and the mark.', '希望顾客把对老品牌的信任延续到新产品上，可以让所有产品共用同一个品牌名和标志。'] },
  { ans: 2, t: ['{0} sells a budget product and a luxury one, and a third that is risky. A failure of one must never touch the others, and buyers of one should not think of the others.', '{0} 卖一个平价产品、一个奢侈产品，还有一个有风险的产品。一个出事绝不能连累其他，买其中一个的人也不该想到其他几个。'], why: ['Trouble travels through what is shared too. To keep the products apart, they share nothing a buyer can see.', '共用品牌名或标志，一个产品出了问题，其他产品的声誉也可能受影响。想降低这种风险，就让顾客看到彼此独立的产品品牌。'] },
  { ans: 1, t: ['{0}’s three products each speak to a different kind of buyer and need their own names and characters. Each should still borrow a little trust from {0}.', '{0} 的三个产品各自面对不同的买家，需要有自己的名字和个性。但每一个仍然要向 {0} 借一点信任。'], why: ['Own name and mark for the character, and the parent named in small for the borrowed trust.', '让每款产品用自己的名字和标志体现个性，再用较小的字标出母公司名称，借助母品牌的信誉赢得顾客信任。'] }];
TK.add('arch', { plate: 'protect/house', n: ['Family tree', '品牌架构'],
  make(r, i) { const p = C.pick(r, PARENTS), par = parent(p), names = C.sample(r, SHORT.filter(n => n !== p.name), 3), pals = C.sample(r, PALS.filter(x => x[0] !== p.c), 3), kids = names.map((n, j) => brand(r, { name: n, pal: pals[j] })), tags = C.sample(r, TAGSET, 3);
    if (i % 2 === 0) { const kind = (Math.floor(i / 2) + C.int(r, 0, 2)) % 3, opts = C.shuffle(r, [0, 1, 2]);
      return { t: 'pick', kind, ask: ['Which brand architecture is this family?', '这家公司采用了哪种品牌架构？'], fig: L => K.svg(360, 168, W.tree(L, kind, { par, kids, tags })), opts: opts.map(k => ({ cap: ARCH[k].n, k })), ans: opts.indexOf(kind), per: opts.map(k => ARCH[k].by),
        why: [[`All three carry the name ${p.name} and its mark. Only the describing word changes: a branded house.`, `三个产品都用 ${p.name} 这个名字和它的标志，只有说明用的词不同：单一品牌。`], [`Each product has its own name and mark, and “by ${p.name}” stands beside each: endorsed brands.`, `每个产品有自己的名字和标志，旁边都写着“${p.name} 旗下”：背书品牌。`], ['Each product has its own name and mark, and nothing on them shows the owner: a house of brands.', '每个产品有自己的名字和标志，上面看不出它属于谁：多品牌。']][kind] }; }
    const q = REQ[(Math.floor(i / 2) + C.int(r, 0, 2)) % 3], opts = C.shuffle(r, [0, 1, 2]), fill = s => s.replace(/\{0\}/g, p.name);
    return { t: 'pick', req: q, ask: ['Which structure fits what the company wants?', '哪一种结构符合这家公司的要求？'], text: [fill(q.t[0]), fill(q.t[1])], opts: opts.map(k => ({ fig: () => archMini(k), cap: ARCH[k].n, k })), ans: opts.indexOf(q.ans), per: opts.map(k => ARCH[k].sh), why: q.why }; } });

/* names on the five steps, by the goods they are used for. cls: 0 generic, 1 descriptive, 2 suggestive, 3 arbitrary, 4 fanciful */
const SP = W.STEPS, NAMESETS = [
  { goods: ['a bakery', '一家面包店'], n: [['Bread', '面包'], ['Fresh Loaf', '新鲜面包'], ['Morning Rise', '清晨升起'], ['Thimble', '顶针'], ['Zolvy', null]] },
  { goods: ['a bike courier', '一家自行车快递'], n: [['Courier', '快递'], ['Fast Delivery', '快速送达'], ['Swiftwing', '迅捷的翅膀'], ['Teapot', '茶壶'], ['Quivo', null]] },
  { goods: ['a juice bar', '一家果汁店'], n: [['Juice', '果汁'], ['Fresh Squeezed', '鲜榨'], ['Sunsip', '啜一口阳光'], ['Ladder', '梯子'], ['Yondo', null]] },
  { goods: ['a savings bank', '一家储蓄银行'], n: [['Bank', '银行'], ['Safe Savings', '安全储蓄'], ['Steadyoak', '稳稳的橡树'], ['Mitten', '连指手套'], ['Bralto', null]] },
  { goods: ['a swim school', '一家游泳学校'], n: [['Swimming Lessons', '游泳课'], ['Learn to Swim', '学游泳'], ['Little Otters', '小水獭'], ['Lantern', '灯笼'], ['Plimsa', null]] },
  { goods: ['a bookshop', '一家书店'], n: [['Books', '书'], ['Cheap Books', '便宜的书'], ['Pageturn', '翻页'], ['Pepper', '胡椒'], ['Ombry', null]] }];
/* the same words on other goods, where they become the name of the thing itself */
const TWIST = [{ goods: ['a shop that sells ladders', '一家卖梯子的店'], n: ['Ladder', '梯子'] }, { goods: ['a shop that sells teapots', '一家卖茶壶的店'], n: ['Teapot', '茶壶'] }, { goods: ['a shop that sells lanterns', '一家卖灯笼的店'], n: ['Lantern', '灯笼'] }];
const nameShow = n => [n[1] ? n[0] : `${n[0]} (a made-up word)`, n[1] ? `${n[0]}（意思是“${n[1]}”）` : `${n[0]}（生造的词，没有意思）`];
const CLSWHY = (n, goods) => [
  [`${n[0]} is the word for the goods themselves, so for ${goods[0]} it is generic. Nobody can own it.`, `${n[0]} 就是这种商品本身的叫法，所以对${goods[1]}来说它是通用名称。谁也不能独占。`],
  [`${n[0]} says directly what the goods are or how good they are: descriptive. It is protected only after buyers have learned to link it with one maker.`, `${n[0]} 直接说明了商品的特点，属于描述性名称。只有当顾客能凭它认出商品来源时，它才可能获得商标保护。`],
  [`${n[0]} does not name the goods. It hints at a quality and the buyer makes the link: suggestive.`, `${n[0]} 让人联想到商品的某种特点，却没有直接说出商品是什么，所以属于暗示性名称。`],
  [`${n[0]} is a real word that has nothing to do with the goods of ${goods[0]}: arbitrary.`, `${n[0]} 是真实存在的词，但和${goods[1]}的商品毫无关系：任意性。`],
  [`${n[0]} meant nothing before it was used as a name: fanciful, the strongest step.`, `${n[0]} 是专门为品牌新造的词，属于臆造词。在本题中，这类名称的显著性最高。`]];
const signFig = (name, goods, L) => K.svg(320, 100, X0.sign(name, 40, 10, 240, 54, '#1D3557') + K.t(160, 86, goods[L], { a: 'middle', sz: 11.5 }));
TK.add('spectrum', { plate: 'protect/spectrum', n: ['Strong names', '名称的显著性'],
  make(r, i) { const set = C.pick(r, NAMESETS), form = i % 3;
    if (form === 0) { const top = C.pick(r, [3, 4]), ks = C.shuffle(r, [0, 1, 2, top]);
      return { t: 'pick', set, ask: [`Which of these names is the strongest for ${set.goods[0]}?`, `给${set.goods[1]}起名，哪个名字的显著性最强？`], opts: ks.map(k => ({ cap: nameShow(set.n[k]), k })), ans: ks.indexOf(top), per: ks.map(k => [`step ${k + 1}: ${SP[k].n[0]}`, `第 ${k + 1} 级：${SP[k].n[1]}`]),
        why: [`${set.n[top][0]} stands on step ${top + 1} of 5 (${SP[top].n[0]}), higher than the other three. The higher the step, the easier the name is to protect.`, `${set.n[top][0]} 的显著性在本题中排第 ${top + 1} 级（${SP[top].n[1]}），高于另外三个名字。显著性越强，顾客就越容易凭这个名字辨认商品来源。`] }; }
    let goods = set.goods, cls = (Math.floor(i / 3) + C.int(r, 0, 4)) % 5, n = set.n[cls];
    if (form === 2 && r() < .5) { const tw = C.pick(r, TWIST); goods = tw.goods; n = tw.n; cls = 0; }
    const others = C.shuffle(r, [0, 1, 2, 3, 4].filter(k => k !== cls && !(cls === 1 && k === 2) && !(cls === 2 && k === 1))).slice(0, 3), ks = C.shuffle(r, [cls, ...others]);
    return { t: 'pick', goods, name: n, cls, ask: [`On which step does this name stand for ${goods[0]}?`, `用在${goods[1]}上，这个名字属于哪一类？`], text: nameShow(n).map((x, j) => (j ? `名字：${x}。商品：${goods[1]}。` : `Name: ${x}. Goods: ${goods[0]}.`)), fig: L => signFig(n[0], goods, L),
      opts: ks.map(k => ({ cap: [`${SP[k].n[0]}: ${SP[k].gl[0].replace(' to bread', ' to the goods')}`, `${SP[k].n[1]}：${SP[k].gl[1].replace('和面包无关', '和这种商品无关')}`], k })), ans: ks.indexOf(cls), why: CLSWHY(n, goods)[cls] }; } });

/* how close two marks are: picture, outer shape and the name said aloud */
const PICT = MK.GLYPHS.filter(k => MK.G[k].k === 'pict'), BOXES = ['circle', 'square', 'shield', 'hex', 'round'], BOXN = { circle: ['circle', '圆形'], square: ['square', '方形'], round: ['rounded square', '圆角方形'], shield: ['shield', '盾形'], hex: ['hexagon', '六边形'] };
const SOUND = [['Tamsin', 'Tamsyn'], ['Lumby', 'Loomo'], ['Kiln', 'Kyln'], ['Fennel', 'Fenel'], ['Pippin', 'Pipin'], ['Mossa', 'Mosa'], ['Tessel', 'Tesel'], ['Sundry', 'Sundri'], ['Nimbu', 'Nimboo'], ['Zephra', 'Sefra'], ['Calloway', 'Kaloway'], ['Arlow', 'Arloe']].filter(([a, b]) => C.soundsLike(a, b));
const FONTS = ['geo', 'grot', 'slab', 'round'], M3 = W.M3, matches = W.matches, ABC = ['A', 'B', 'C'];
const quiet = (r, taken, n) => { const out = []; for (const x of C.shuffle(r, SHORT)) { if (out.length === n) break; if (![...taken, ...out].some(t => C.soundsLike(t, x) || t === x)) out.push(x); } return out; };
const vcard = (s, o = {}) => TK.card(s, { lay: 'v', W: o.W || 150, H: o.H || 132, max: o.max || 104 });
const tally = (m, L) => { const same = M3.filter((x, i) => m[i]).map(x => x[L]), n = same.length; return n ? (L ? `${same.join('、')}相同：3 项里 ${n} 项` : `same ${same.join(' and ').replace(/ and (?=.* and )/, ', ')}: ${n} of 3`) : (L ? '没有相同的：3 项里 0 项' : 'nothing the same: 0 of 3'); };
const describe = (s, L) => (L ? `图画：${MK.G[s.g].n[1]} · 外形：${BOXN[s.box][1]} · 名字：${s.name}` : `picture: ${MK.G[s.g].n[0]} · shape: ${BOXN[s.box][0]} · name: ${s.name}`);
TK.add('clash', { plate: 'protect/clash', n: ['Too close', '太像了'],
  make(r, i) { const gs = C.sample(r, PICT, 3), bs = C.sample(r, BOXES, 3), pr = C.pick(r, SOUND), ns = quiet(r, pr, 3), cols = C.sample(r, MK.PAL, 4).map(p => p[0]), fs = C.shuffle(r, FONTS), goods = sector(r), type = ['ps', 'pn', 'sn', 'psn'][(i + C.int(r, 0, 3)) % 4];
    const mine = W.vmark(gs[0], bs[0], cols[0], pr[0], fs[0]), hit = W.vmark(type.includes('p') ? gs[0] : gs[1], type.includes('s') ? bs[0] : bs[1], cols[1], type.includes('n') ? pr[1] : ns[0], fs[1]);
    const d1 = W.vmark(gs[0], bs[2], cols[2], ns[1], fs[2]), d2 = W.vmark(gs[2], r() < .5 ? bs[0] : bs[2], cols[3], ns[2], fs[3]), opts = C.shuffle(r, [hit, d1, d2]);
    return { t: 'pick', mine, opts0: opts, ask: ['Which registered mark does your new mark clash with?', '你的新标志最容易和哪个已注册的标志混淆？'], text: [`All four are used for the same kind of goods: ${goods[0]}. Count picture, outer shape and the name said aloud. At least ${T.sim} of 3 is a clash. Colour and typeface are not counted.`, `四个标志都用于同一类商品（${goods[1]}）。请比较图案、外轮廓和名称读音。至少有 ${T.sim} 项相同，游戏就判定有冲突。颜色和字体不计入评分。`],
      fig: L => vcard(mine, { W: 320, H: 150, max: 118 }) + `<p class="pf-facts">${L ? '你的新标志 · ' : 'your new mark · '}${describe(mine, L)}</p>`, opts: opts.map(s => ({ fig: () => vcard(s), s })), ans: opts.indexOf(hit), per: opts.map(s => [tally(matches(mine, s), 0), tally(matches(mine, s), 1)]),
      why: [`With ${hit.name}: ${tally(matches(mine, hit), 0)}, which reaches ${T.sim}. The other two match on one thing at most. This is a first check and not legal advice.`, `和 ${hit.name} 比：${tally(matches(mine, hit), 1)}，达到了 ${T.sim} 项。另外两个最多只有一项相同。这只是第一道检查，不是法律意见。`] }; } });

/* design around three registered marks: change picture, shape and name until none of them is too close */
TK.add('around', { plate: 'protect/clash', n: ['Design around', '绕开已注册的标志'],
  make(r) { const gs = C.sample(r, PICT, 4), bs = C.sample(r, BOXES, 4), pr = C.pick(r, SOUND), ns = quiet(r, pr, 4), cols = C.sample(r, MK.PAL, 4).map(p => p[0]), goods = sector(r), names = [pr[0], ns[0], ns[1]];
    const rivals = [W.vmark(gs[0], bs[0], cols[1], pr[1], 'slab'), W.vmark(gs[1], bs[0], cols[2], ns[2], 'grot'), W.vmark(gs[0], bs[1], cols[3], ns[3], 'round')], mine = s => W.vmark(gs[s.g], bs[s.b], cols[0], names[s.n], 'geo');
    return { t: 'tune', rivals, ask: ['Your sketch is too close to a registered mark. Change it until it clashes with none of the three.', '你的草图和一个已注册的标志太相似。试着修改，让它和三个现有标志都能明显区分开。'], text: [`All are used for the same kind of goods: ${goods[0]}. At least ${T.sim} of 3 the same (picture, outer shape, name said aloud) is a clash.`, `这些标志都用于同一类商品（${goods[1]}）。图案、外轮廓和名称读音中至少有 ${T.sim} 项相同，游戏就判定有冲突。`],
      ctl: [{ id: 'g', k: 's', o: gs.map(k => MK.G[k].n), v: 0, n: ['Picture', '图案'] }, { id: 'b', k: 's', o: bs.map(k => BOXN[k]), v: 0, n: ['Outer shape', '外形'] }, { id: 'n', k: 's', o: names.map(x => [x, x]), v: 0, n: ['Name', '名字'] }], sol: { g: 2, b: 2, n: 1 },
      fig: (L, s) => K.svg(320, 214, LZ.H.panel(6, 6, 150, 202, L ? '你的标志' : 'your mark') + fit(mine(s), 81, 112, 126, 150, { lay: 'v' }) + LZ.H.panel(164, 6, 150, 202, L ? '已注册' : 'registered') + rivals.map((R, j) => K.circ(182, 52 + j * 62, 9, K.INK) + K.t(182, 55.5 + j * 62, ABC[j], { a: 'middle', sz: 10, c: '#FFFFFF', w: 700 }) + fit(R, 252, 52 + j * 62, 104, 54, { lay: 'v' })).join('')),
      checks: s => rivals.map((R, j) => { const m = matches(mine(s), R), n = m.filter(Boolean).length; return { id: 'r' + j, ok: n < T.sim, n: [`Mark ${ABC[j]}`, `标志 ${ABC[j]}`], v: [tally(m, 0), tally(m, 1)], m: 1 - n / 3 }; }),
      why: ['A mark is designed around the ones that already exist. Colour and typeface would not have helped: only the picture, the outer shape and the sound of the name are counted. In real life a name that sounds the same can be enough alone, so a careful designer changes that too.', '本题只比较图案、外轮廓和名称读音，换颜色或字体不会改变结果。实际项目里，即使只是读音相同也值得进一步排查，必要时还得考虑改名。'] }; } });

/* keep, evolve or replace: by a real fault and by the share of buyers who recognise the mark */
const DO = [['Keep it as it is', '原样保留'], ['Evolve it: mend the fault and keep what people know', '逐步改进，保留顾客熟悉的特征'], ['Replace it with a new mark', '换成一个新标志']];
const BORED = [['The owner is bored with it.', '老板看腻了它。'], ['A rival has just launched a new logo.', '一个竞争对手刚刚发布了新标志。'], ['The new marketing director would like a mark of their own.', '新来的市场总监想要一个属于自己的标志。']];
const mend = s => { const boxed = s.box && s.box !== 'none', m = { k: s.k, g: s.g, ini: s.ini, font: s.font, wt: s.wt, box: s.box, w: boxed ? 12 : 10, c: s.c, knock: 1 }; return s.g && !MK.fails(m).length ? m : null; };
TK.add('rebrand', { plate: 'protect/rec', n: ['Rebrand or not', '需要换标志吗？'],
  make(r, i) { const kind = (i + C.int(r, 0, 2)) % 3, lo = T.rec[0], hi = T.rec[1], goods = sector(r), name = C.pick(r, SHORT), rec = kind === 2 ? C.pick(r, [4, 7, 9, 12]) : kind === 1 ? C.pick(r, [72, 78, 85, 91]) : C.pick(r, [6, 14, 38, 76, 90]);
    const spec = kind === 0 ? MK.make(r, C.pick(r, ['pict', 'abs']), { name }) : MK.flawed(r, C.pick(r, ['thin', 'busy', 'rainbow', 'blob'])), bad = MK.fails(spec)[0], CH = TK.CHK, bore = C.pick(r, BORED), opts = C.shuffle(r, [0, 1, 2]), fixed = kind === 1 ? mend(spec) : null;
    const state = kind === 0 ? [`It passes all four tests and the business has not changed. ${bore[0]}`, `旧标志通过了全部四项测试，公司的业务也没有变化。${bore[1]}`] : [`It fails one of the four tests: ${CH[bad].n[0].toLowerCase()}. ${CH[bad].rule[0]}`, `旧标志有一项测试没通过，问题出在${CH[bad].n[1]}。${CH[bad].rule[1]}`];
    const per = [kind === 0 ? ['no fault, so no reason to change', '目前用起来没问题，建议保留'] : ['it fails a test, so it cannot stay as it is', '有一项测试没通过，需要修改'],
      kind === 0 ? ['there is no fault to mend', '目前没有需要改进的地方'] : kind === 1 ? [`${rec}% is over ${hi}%: too much to throw away`, `认知度为 ${rec}%，高于 ${hi}%，建议保留主要特征`] : [`only ${rec}% know it, under ${lo}%: little to protect`, `只有 ${rec}% 的顾客认得它，低于 ${lo}%，可以考虑重新设计`],
      kind === 0 ? [`no fault, and ${rec}% recognition would be thrown away`, `旧标志用起来没问题，而且有 ${rec}% 的顾客认得它`] : kind === 1 ? [`${rec}% recognition would be thrown away`, `换掉标志后，原本认得它的 ${rec}% 的顾客可能认不出新标志`] : [`${rec}% is under ${lo}%: nothing to lose`, `认知度为 ${rec}%，低于 ${lo}%，可以考虑重新设计`]];
    return { t: 'pick', kind, rec, spec, ask: ['The client asks for a new logo. What do you advise?', '客户想要一个新标志。你怎么建议？'], text: [`${name}, ${goods[0]}. ${rec} of 100 buyers recognise the mark. ${state[0]}`, `${name}，${goods[1]}。100 位买家里有 ${rec} 位认得这个标志。${state[1]}`],
      fig: L => K.svg(320, 158, fit(spec, 84, 70, 120, 104) + K.cap(84, 150, L ? '现在的标志' : 'the mark today', { a: 'middle' }) + W.dots(184, 16, rec, 12.4) + K.cap(240, 150, L ? `100 人里有 ${rec} 人认得` : `recognised by ${rec} in 100`, { a: 'middle' })) + `<p class="pf-facts">${TK.factLine(spec, L)}</p>`,
      opts: opts.map(k => ({ cap: DO[k], k })), ans: opts.indexOf(kind), per: opts.map(k => per[k]),
      why: kind === 0 ? ['A rebrand needs a reason, and boredom is not one. The mark passes every test, so it stays.', '旧标志通过了全部测试，业务也没变。即使天天看它的人已经看腻了，顾客仍然可以靠它认出品牌，所以建议保留。'] : kind === 1 ? [`It has a real fault, and ${rec}% of buyers know it. Over ${hi}% is too much to throw away: mend the fault in a small step and keep what people recognise.`, `旧标志确实需要改，但已有 ${rec}% 的顾客认得它，超过了本题设定的 ${hi}%。建议只修改没通过测试的部分，保留顾客熟悉的特征。`]
        : [`It has a real fault, and only ${rec}% of buyers know it. Under ${lo}% there is nothing to lose, so a new mark is free to fix everything at once.`, `旧标志有一项测试没通过，只有 ${rec}% 的顾客认得它，低于本题设定的 ${lo}%。这时可以考虑重新设计，先解决旧标志在测试中暴露出的问题。`],
      after: fixed ? L => K.svg(320, 130, K.m(spec, 50, 16, 84) + K.path('M150 58H178M171 51l7 7l-7 7', '', { s: K.MAG, sw: 1.5 }) + K.m(fixed, 194, 16, 84) + K.cap(92, 122, L ? '之前' : 'before', { a: 'middle' }) + K.cap(236, 122, L ? '演进以后' : 'evolved', { a: 'middle' })) : null }; } });
TK.proof('protect', { id: 'arch', n: ['Family tree', '品牌架构'], tasks: ['arch'], q: 6 });
TK.proof('protect', { id: 'names', n: ['Strong names', '名称的显著性'], tasks: ['spectrum'], q: 6 });
TK.proof('protect', { id: 'clash', n: ['Too close', '标志容易混淆吗？'], tasks: ['clash', 'clash', 'around'], q: 6 });
TK.proof('protect', { id: 'rebrand', n: ['Rebrand or not', '需要换标志吗？'], tasks: ['rebrand'], q: 6 });
})(typeof globalThis !== 'undefined' ? globalThis : this);
