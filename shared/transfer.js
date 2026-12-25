/* Progress code: carries saved progress to another browser, phone or computer as one piece of text.
   The same file is packed into every game of Learning with Games and into the home page.
   Nothing is sent anywhere: the code is made and read in the browser, and the person carries it across
   (a message to themselves, a note, an email). A code holds one game or several; reading it never runs anything.

   LWG_CODE.make(['learning-parenting'])  ->  Promise of 'LWG1-....-ab12'
   LWG_CODE.read(text)                    ->  Promise of { ok, at, games, data } or { ok: false, why }
   LWG_CODE.apply(result)                 ->  writes the saved progress it holds and returns the games written
   why is one of: 'empty', 'shape' (not a progress code), 'broken' (cut off or changed), 'newer' (made by a later version),
   'cannot' (this browser cannot unpack it), 'none' (a real code that holds no game this page knows).
   LWG_CODE.open({ folder, lang, accent }) shows the window for all of this: copy a code, paste a code. */
(function (root) {
'use strict';
/* every game: the folder it lives in, the keys it saves under, its name. A code can only ever write these keys. */
const GAMES = {
  'learning-stock': { keys: ['turning-point'], n: ['Turning Point', '拐点'] },
  'learning-graphic-design': { keys: ['good-eye'], n: ['Good Eye', '好眼力'] },
  'learning-philosophy': { keys: ['think-again'], n: ['Think Again', '三思'] },
  'learning-linear-algebra': { keys: ['square-one'], n: ['Square One', '从一格开始'] },
  'learning-parenting': { keys: ['little-by-little'], n: ['Little by Little', '慢慢长大'] },
  'learning-logo-design': { keys: ['make-your-mark'], n: ['Make Your Mark', '金字招牌'] }
};
const keysOf = f => [...GAMES[f].keys, 'lwg:' + f], BACKUP = 'lwg-before-code';
const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = s => { const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/')), out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; };
const pump = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
/* four letters that change if any part of the code is lost or altered */
const mark = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('000' + (h % 1679616).toString(36)).slice(-4); };
const store0 = () => { try { return root.localStorage || null; } catch (e) { return null; } };

async function make(folders, store = store0()) { const g = {};
  for (const f of folders || Object.keys(GAMES)) { if (!GAMES[f] || !store) continue; const o = {}; for (const k of keysOf(f)) { const v = store.getItem(k); if (v != null) o[k] = v; } if (GAMES[f].keys.some(k => o[k] != null)) g[f] = o; }
  const raw = new TextEncoder().encode(JSON.stringify({ v: 1, at: Date.now(), g })); let body = '';
  if (typeof CompressionStream === 'function') { try { body = 'LWG1-' + b64(await pump(raw, new CompressionStream('deflate-raw'))); } catch (e) { body = ''; } }
  if (!body) body = 'LWG0-' + b64(raw);
  return body + '-' + mark(body); }

async function read(text) { const code = String(text || '').replace(/\s+/g, ''); if (!code) return { ok: false, why: 'empty' };
  const m = /^LWG(\d)-([A-Za-z0-9_-]+)-([a-z0-9]{4})$/.exec(code); if (!m) return { ok: false, why: /^LWG\d-/.test(code) ? 'broken' : 'shape' };
  if (mark(`LWG${m[1]}-${m[2]}`) !== m[3]) return { ok: false, why: 'broken' }; if (+m[1] > 1) return { ok: false, why: 'newer' };
  let json; try { let bytes = unb64(m[2]); if (m[1] === '1') { if (typeof DecompressionStream !== 'function') return { ok: false, why: 'cannot' }; bytes = await pump(bytes, new DecompressionStream('deflate-raw')); } json = JSON.parse(new TextDecoder().decode(bytes)); } catch (e) { return { ok: false, why: 'broken' }; }
  if (!json || typeof json !== 'object' || !json.g || typeof json.g !== 'object') return { ok: false, why: 'broken' }; if (json.v > 1) return { ok: false, why: 'newer' };
  const data = {};
  for (const f of Object.keys(GAMES)) { const o = json.g[f]; if (!o || typeof o !== 'object') continue; const keep = {};
    for (const k of keysOf(f)) { const v = o[k]; if (typeof v !== 'string') continue; try { const x = JSON.parse(v); if (x && typeof x === 'object') keep[k] = v; } catch (e) { /* not a saved game: left out */ } }
    if (GAMES[f].keys.some(k => keep[k] != null)) data[f] = keep; }
  const games = Object.keys(data); if (!games.length) return { ok: false, why: 'none' };
  return { ok: true, at: +json.at || 0, games, data }; }

/* Writes what the code holds, for the games asked for (all it holds, if none are named). What was there before is kept once, under one key, so a mistake can be undone by hand. */
function apply(res, only, store = store0()) { if (!res || !res.ok || !store) return []; const done = [], before = {};
  for (const f of res.games) { if (only && !only.includes(f)) continue; for (const k of keysOf(f)) { const old = store.getItem(k); if (old != null) before[k] = old; } }
  try { store.setItem(BACKUP, JSON.stringify({ at: Date.now(), before })); } catch (e) { /* no room for the copy: carry on */ }
  for (const f of res.games) { if (only && !only.includes(f)) continue; try { for (const k of keysOf(f)) { if (res.data[f][k] != null) store.setItem(k, res.data[f][k]); else store.removeItem(k); } done.push(f); } catch (e) { /* storage full or closed */ } }
  return done; }

/* ---------- the window: one small dialog with its own look, the same in every game ----------
   LWG_CODE.open({ folder: 'learning-parenting', lang: 0 or 1, accent: '#E2603F' })   folder left out = every game (the home page)
   With a folder, the window is that game's alone: its code holds only that game, and a code entered there replaces only that game.
   After a code is used the page loads again, so the game reads the progress it was just given. */
const T = {
  h: ['Move your progress', '转移进度'],
  p: ['A progress code carries what you have done to another phone, computer or browser. Nothing is sent anywhere: you carry the code yourself, for example in a message to yourself.', '进度码可以把你的学习进度带到另一部手机、另一台电脑或另一个浏览器。它不会上传到任何地方：由你自己带过去，比如发一条消息给自己。'],
  outH: ['1. Take it from here', '1. 从这里带走'], outOne: ['This code holds your progress in {0}.', '这个进度码里是你在《{0}》的进度。'], outAll: ['This code holds your progress in {0} games: {1}.', '这个进度码里是你在 {0} 个游戏里的进度：{1}。'],
  outNone: ['There is no progress here yet. Play a little first, then come back for a code.', '这里还没有进度。先玩一会儿，再回来取进度码。'],
  copy: ['Copy code', '复制进度码'], copied: ['Copied. Paste it on the other device.', '已复制。到另一台设备上粘贴即可。'], copyHand: ['The code is selected: copy it by hand.', '进度码已选中，请手动复制。'],
  inH: ['2. Bring it here', '2. 带到这里'], inP: ['Paste a code made on another device.', '粘贴在另一台设备上取得的进度码。'], inPh: ['Paste the code here', '在这里粘贴进度码'], use: ['Check this code', '检查进度码'],
  found: ['This code was made on {0}. It holds:', '这个进度码生成于 {0}，里面有：'], warn: ['Using it replaces the progress in this browser for the games listed. This cannot be undone here.', '使用后，这个浏览器里以上游戏的进度会被替换，在这里无法撤销。'],
  yes: ['Replace my progress', '替换我的进度'], no: ['Cancel', '取消'], done: ['Done. Loading your progress…', '完成。正在载入你的进度…'], close: ['Close', '关闭'], fail: ['The progress could not be saved in this browser.', '这个浏览器无法保存进度。'],
  e_empty: ['Paste a code first.', '请先粘贴进度码。'], e_shape: ['This is not a progress code. A code starts with LWG.', '这不是进度码。进度码以 LWG 开头。'], e_broken: ['Part of this code is missing or changed. Copy the whole code again.', '这个进度码不完整或被改动了。请重新完整复制。'],
  e_other: ['This code is for {0}, not for this game. Enter it in that game, or on the home page.', '这个进度码属于《{0}》，不是这个游戏的。请到那个游戏里输入，或在首页输入。'], also: ['The code also holds {0}. Here only this game is replaced; the others are left alone.', '这个进度码里还有《{0}》。在这里只替换这个游戏，其他游戏不受影响。'],
  e_newer: ['This code was made by a newer version of the games. Update this page and try again.', '这个进度码来自更新版本的游戏。请刷新本页面后再试。'], e_cannot: ['This browser is too old to read the code. Try a current browser.', '这个浏览器版本太旧，无法读取进度码。请换用较新的浏览器。'], e_none: ['This code holds no progress for these games.', '这个进度码里没有这些游戏的进度。']
};
const CSS = `dialog.lwgx{border:0;padding:0;border-radius:18px;max-width:min(520px,calc(100vw - 24px));width:100%;background:#fff;color:#2B2622;box-shadow:0 24px 70px rgba(40,30,20,.28);font:inherit}dialog.lwgx::backdrop{background:rgba(40,30,20,.42)}
.lwgx-in{padding:20px 22px 22px;display:grid;gap:14px;font-size:15px;line-height:1.55}.lwgx-top{display:flex;align-items:center;justify-content:space-between;gap:12px}.lwgx h2{margin:0;font-size:20px;line-height:1.25}.lwgx h3{margin:0 0 4px;font-size:15px}.lwgx p{margin:0}
.lwgx-x{border:0;background:#F3EFEA;color:inherit;width:34px;height:34px;min-height:0;padding:0;margin:0;display:grid;place-items:center;flex:none;box-shadow:none;border-radius:50%;font:inherit;font-size:18px;line-height:1;cursor:pointer}.lwgx-box{border:1px solid #E6DFD6;border-radius:14px;padding:14px;display:grid;gap:10px;background:#FBF9F6}
.lwgx textarea{width:100%;box-sizing:border-box;min-height:74px;resize:vertical;border:1px solid #D8CFC4;border-radius:10px;padding:10px;font:13px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#2B2622;background:#fff;word-break:break-all}
.lwgx-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.lwgx-b{border:1.5px solid var(--lwgx,#3F6FB5);background:var(--lwgx,#3F6FB5);color:#fff;border-radius:999px;padding:9px 18px;margin:0;min-height:0;box-shadow:none;text-transform:none;letter-spacing:0;font:inherit;font-weight:700;font-size:14px;line-height:1.3;cursor:pointer}.lwgx-b.g{background:#fff;color:#2B2622;border-color:#CFC6BA}.lwgx-b:disabled{opacity:.45;cursor:default}
.lwgx-msg{font-size:14px;color:#5A5148;min-height:1.4em}.lwgx-msg.bad{color:#B3351F;font-weight:600}.lwgx-msg.ok{color:#2F7D5F;font-weight:600}.lwgx ul{margin:0;padding-left:20px}.lwgx-warn{background:#FFF1DC;border-radius:10px;padding:9px 11px;font-size:14px}.lwgx :focus-visible{outline:3px solid var(--lwgx,#3F6FB5);outline-offset:2px}`;
function open(opt = {}) { const doc = root.document; if (!doc) return null; const li = opt.lang ? 1 : 0, t = (k, ...a) => T[k][li].replace(/\{(\d)\}/g, (_, i) => a[+i]), folders = opt.folder ? [opt.folder] : Object.keys(GAMES), esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), nm = f => LWG_CODE.name(f, li);
  if (!doc.getElementById('lwgx-css')) { const st = doc.createElement('style'); st.id = 'lwgx-css'; st.textContent = CSS; doc.head.appendChild(st); }
  const old = doc.querySelector('dialog.lwgx'); if (old) old.remove();
  const d = doc.createElement('dialog'); d.className = 'lwgx'; d.lang = li ? 'zh-CN' : 'en'; if (opt.accent) d.style.setProperty('--lwgx', opt.accent); d.setAttribute('aria-labelledby', 'lwgx-h');
  d.innerHTML = `<div class="lwgx-in"><div class="lwgx-top"><h2 id="lwgx-h">${t('h')}</h2><button class="lwgx-x" id="lwgx-close" aria-label="${t('close')}">×</button></div><p>${t('p')}</p>
    <div class="lwgx-box"><div><h3>${t('outH')}</h3><p id="lwgx-what"></p></div><textarea id="lwgx-code" readonly rows="3" aria-label="${t('outH')}" hidden></textarea><div class="lwgx-row"><button class="lwgx-b" id="lwgx-copy" hidden>${t('copy')}</button><span class="lwgx-msg" id="lwgx-cmsg" role="status"></span></div></div>
    <div class="lwgx-box"><div><h3>${t('inH')}</h3><p>${t('inP')}</p></div><textarea id="lwgx-in" rows="3" placeholder="${t('inPh')}" aria-label="${t('inPh')}" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><div class="lwgx-row"><button class="lwgx-b" id="lwgx-use">${t('use')}</button></div><div id="lwgx-out" role="status"><p class="lwgx-msg" id="lwgx-imsg"></p></div></div></div>`;
  doc.body.appendChild(d); const $ = id => d.querySelector('#' + id), shut = () => { if (d.open) d.close(); d.remove(); if (opt.onClose) opt.onClose(); };
  /* keys typed here stay here: some games listen for keys on the whole page */
  d.addEventListener('keydown', e => e.stopPropagation());
  $('lwgx-close').onclick = shut; d.addEventListener('cancel', e => { e.preventDefault(); shut(); }); d.addEventListener('click', e => { if (e.target === d) shut(); });
  make(folders).then(code => read(code).then(r => { if (!r.ok) { $('lwgx-what').textContent = t('outNone'); return; } $('lwgx-what').textContent = r.games.length === 1 ? t('outOne', nm(r.games[0])) : t('outAll', r.games.length, r.games.map(nm).join(li ? '、' : ', ')); const ta = $('lwgx-code'); ta.value = code; ta.hidden = false; $('lwgx-copy').hidden = false; }));
  $('lwgx-code').onfocus = e => e.target.select();
  $('lwgx-copy').onclick = async () => { const ta = $('lwgx-code'), m = $('lwgx-cmsg'); let ok = false; try { await root.navigator.clipboard.writeText(ta.value); ok = true; } catch (e) { try { ta.focus(); ta.select(); ok = doc.execCommand('copy'); } catch (e2) { ok = false; } } if (!ok) { ta.focus(); ta.select(); } m.className = 'lwgx-msg ' + (ok ? 'ok' : ''); m.textContent = ''; setTimeout(() => { m.textContent = t(ok ? 'copied' : 'copyHand'); }, 30); };
  const say = (k, cls) => { $('lwgx-out').innerHTML = `<p class="lwgx-msg ${cls || ''}" id="lwgx-imsg">${k ? t(k) : ''}</p>`; };
  $('lwgx-in').oninput = () => say('');
  /* inside a game a code only ever touches that game: a code for another game is refused, and the other games in a code for several are left alone */
  const only = opt.folder ? [opt.folder] : null, sep = li ? '》《' : ', ';
  $('lwgx-use').onclick = async () => { const r = await read($('lwgx-in').value); if (!r.ok) return say('e_' + r.why, 'bad');
    const mine = r.games.filter(f => !only || only.includes(f)), others = r.games.filter(f => !mine.includes(f)); if (!mine.length) { $('lwgx-out').innerHTML = `<p class="lwgx-msg bad" id="lwgx-imsg">${t('e_other', esc(others.map(nm).join(sep)))}</p>`; return; }
    const when = r.at ? new Date(r.at).toLocaleDateString(li ? 'zh-CN' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' }) : '?';
    $('lwgx-out').innerHTML = `<p>${t('found', esc(when))}</p><ul>${mine.map(f => `<li>${esc(nm(f))}</li>`).join('')}</ul>${others.length ? `<p class="lwgx-msg">${t('also', esc(others.map(nm).join(sep)))}</p>` : ''}<p class="lwgx-warn">${t('warn')}</p><div class="lwgx-row"><button class="lwgx-b" id="lwgx-yes">${t('yes')}</button><button class="lwgx-b g" id="lwgx-no">${t('no')}</button></div>`;
    $('lwgx-no').onclick = () => say('');
    $('lwgx-yes').onclick = () => { const done = apply(r, only); if (!done.length) return say('fail', 'bad'); say('done', 'ok'); if (opt.onDone) opt.onDone(done); else setTimeout(() => root.location.reload(), 500); }; };
  d.showModal(); return d; }

const LWG_CODE = { GAMES, BACKUP, make, read, apply, mark, open, T, name: (f, lang) => (GAMES[f] ? GAMES[f].n[lang ? 1 : 0] : f) };
root.LWG_CODE = LWG_CODE; if (typeof module !== 'undefined') module.exports = LWG_CODE;
})(typeof globalThis !== 'undefined' ? globalThis : this);
