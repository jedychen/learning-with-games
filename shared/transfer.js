/* Progress code: carries saved progress to another browser, phone or computer as one piece of text.
   The same file is packed into every game of Learning with Games and into the home page.
   Nothing is stored on a server: the code is made and read in the browser, and the person carries it across,
   as a QR picture to scan, as a link to open (the code sits after the # of the address), or as the bare code.
   (The second half of this file is the other way to share progress: an account that keeps signed-in devices in step. See LWG_SYNC below.)
   A code holds one game or several; reading it never runs anything, and nothing is replaced without a yes.

   LWG_CODE.make(['learning-parenting'])  ->  Promise of 'LWG1-....-ab12'
   LWG_CODE.read(text)                    ->  Promise of { ok, at, games, data } or { ok: false, why }
   LWG_CODE.apply(result)                 ->  writes the saved progress it holds and returns the games written
   why is one of: 'empty', 'shape' (not a progress code), 'broken' (cut off or changed), 'newer' (made by a later version),
   'cannot' (this browser cannot unpack it), 'none' (a real code that holds no game this page knows).
   LWG_CODE.open({ folder, lang, accent }) shows the window for all of this: scan a picture, copy a link, paste a link or a code.
   A page opened from such a link shows the same window by itself, asking whether to use the progress it carries. */
(function (root) {
'use strict';
/* every game: the folder it lives in, the keys it saves under, its name. A code can only ever write these keys. */
const GAMES = {
  'learning-stock': { keys: ['turning-point'], n: ['Turning Point', '拐点'] },
  'learning-graphic-design': { keys: ['good-eye'], n: ['Good Eye', '好眼力'] },
  'learning-philosophy': { keys: ['think-again'], n: ['Think Again', '三思'] },
  'learning-linear-algebra': { keys: ['square-one'], n: ['Square One', '从一格开始'] },
  'learning-parenting': { keys: ['little-by-little'], n: ['Little by Little', '慢慢长大'] },
  'learning-logo-design': { keys: ['make-your-mark'], n: ['Make Your Mark', '金字招牌'] },
  'learning-gym': { keys: ['show-up'], n: ['Show Up', '练起来'] }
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

async function read(text) { let code = String(text || '').replace(/\s+/g, ''); const cut = code.indexOf(HASH); if (cut >= 0) code = code.slice(cut + HASH.length); if (!code) return { ok: false, why: 'empty' };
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

/* ---------- the link and the picture ----------
   A link carries the code after the # sign, the part of an address a browser never sends to a server.
   LWG_CODE.link(code, base)  ->  the address of the page, then '#lwg=LWG1-...'
   LWG_CODE.qr(text)          ->  { n, at(x, y) } the QR picture of the text as n × n cells, or null when the text is too long for a picture
   LWG_CODE.qrSvg(text)       ->  the same as SVG text, or '' */
const HASH = '#lwg=';
const link = (code, base) => String(base || '').replace(/[#?].*$/, '') + HASH + code;
/* QR maker: byte mode, error correction level L, versions 1 to 32 (up to 1952 bytes). Written here so that nothing is loaded from outside. */
const QR_ECC = [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30];
const QR_BLOCKS = [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17];
const qrRaw = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v >= 7) r -= 36; } return r; };
const qrRoom = v => (qrRaw(v) >> 3) - QR_ECC[v] * QR_BLOCKS[v];
const gmul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = ((z << 1) ^ ((z >>> 7) * 0x11D)) & 0xFF; z ^= ((y >>> i) & 1) * x; } return z; };
function qr(text) { const bytes = new TextEncoder().encode(String(text)); let v = 1;
  for (; v <= 32; v++) if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= qrRoom(v) * 8) break; if (v > 32) return null;
  /* the data: mode, length, bytes, then padding to fill the room */
  const room = qrRoom(v), bits = [], put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(bytes.length, v < 10 ? 8 : 16); for (const b of bytes) put(b, 8); put(0, Math.min(4, room * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  for (let pad = 0xEC; bits.length < room * 8; pad ^= 0xEC ^ 0x11) put(pad, 8);
  const data = []; for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; data.push(b); }
  /* error correction: split into blocks, add the check bytes of each, weave the blocks together */
  const nb = QR_BLOCKS[v], ecl = QR_ECC[v], rawCw = qrRaw(v) >> 3, nShort = nb - rawCw % nb, shortLen = Math.floor(rawCw / nb), div = new Array(ecl).fill(0); div[ecl - 1] = 1;
  for (let i = 0, rt = 1; i < ecl; i++) { for (let j = 0; j < ecl; j++) { div[j] = gmul(div[j], rt); if (j + 1 < ecl) div[j] ^= div[j + 1]; } rt = gmul(rt, 2); }
  const blocks = []; for (let i = 0, k = 0; i < nb; i++) { const dat = data.slice(k, k + shortLen - ecl + (i < nShort ? 0 : 1)); k += dat.length; const rem = new Array(ecl).fill(0);
    for (const b of dat) { const f = b ^ rem.shift(); rem.push(0); for (let j = 0; j < ecl; j++) rem[j] ^= gmul(div[j], f); } if (i < nShort) dat.push(0); blocks.push(dat.concat(rem)); }
  const all = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - ecl || j >= nShort) all.push(b[i]); });
  /* the square: fixed patterns first, then the data in the cells left over */
  const n = 17 + 4 * v, m = new Uint8Array(n * n), fn = new Uint8Array(n * n), set = (x, y, d) => { m[y * n + x] = d ? 1 : 0; fn[y * n + x] = 1; };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && x < n && y >= 0 && y < n) set(x, y, d !== 2 && d !== 4); }
  if (v > 1) { const na = Math.floor(v / 7) + 2, step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2, pos = [6]; for (let p = n - 7; pos.length < na; p -= step) pos.splice(1, 0, p);
    for (let i = 0; i < na; i++) for (let j = 0; j < na; j++) { if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(pos[i] + dx, pos[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); } }
  const format = mask => { const d = (1 << 3) | mask; let rem = d; for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537); const b = ((d << 10) | rem) ^ 0x5412, bit = i => (b >>> i) & 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i)); set(8, n - 8, 1); };
  format(0);
  if (v >= 7) { let rem = v; for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25); const b = (v << 12) | rem; for (let i = 0; i < 18; i++) { const d = (b >>> i) & 1, a = n - 11 + i % 3, c = Math.floor(i / 3); set(a, c, d); set(c, a, d); } }
  for (let right = n - 1, i = 0; right >= 1; right -= 2) { if (right === 6) right = 5;
    for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? n - 1 - vert : vert; if (!fn[y * n + x] && i < all.length * 8) { m[y * n + x] = (all[i >>> 3] >>> (7 - (i & 7))) & 1; i++; } } }
  /* the mask: each of the eight is tried, and the one a camera reads most easily is kept */
  const MASK = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
  const flip = k => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fn[y * n + x] && MASK[k](x, y)) m[y * n + x] ^= 1; };
  const cost = () => { let c = 0, dark = 0;
    for (let a = 0; a < 2; a++) for (let i = 0; i < n; i++) { let run = 0, last = -1, row = ''; for (let j = 0; j < n; j++) { const d = a ? m[j * n + i] : m[i * n + j]; row += d; if (d === last) { run++; if (run === 5) c += 3; else if (run > 5) c++; } else { last = d; run = 1; } }
      for (let p = row.indexOf('10111010000'); p >= 0; p = row.indexOf('10111010000', p + 1)) c += 40; for (let p = row.indexOf('00001011101'); p >= 0; p = row.indexOf('00001011101', p + 1)) c += 40; }
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const d = m[y * n + x]; if (d === m[y * n + x + 1] && d === m[(y + 1) * n + x] && d === m[(y + 1) * n + x + 1]) c += 3; }
    for (const d of m) dark += d; return c + (Math.ceil(Math.abs(dark * 20 - n * n * 10) / (n * n)) - 1) * 10; };
  let best = 0, low = Infinity; for (let k = 0; k < 8; k++) { flip(k); format(k); const c = cost(); if (c < low) { low = c; best = k; } flip(k); }
  flip(best); format(best);
  return { n, version: v, at: (x, y) => m[y * n + x] === 1 }; }
/* the picture as SVG: dark cells on white, with the empty border of four cells that a camera needs */
function qrSvg(text) { const q = qr(text); if (!q) return ''; let d = '';
  for (let y = 0; y < q.n; y++) for (let x = 0; x < q.n; x++) { if (!q.at(x, y)) continue; let w = 1; while (x + w < q.n && q.at(x + w, y)) w++; d += `M${x + 4} ${y + 4}h${w}v1h-${w}z`; x += w - 1; }
  const s = q.n + 8; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges" role="img"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`; }

/* ---------- the window: one small dialog with its own look, the same in every game ----------
   LWG_CODE.open({ folder: 'learning-parenting', lang: 0 or 1, accent: '#E2603F' })   folder left out = every game (the home page)
   With a folder, the window is that game's alone: its code holds only that game, and a code entered there replaces only that game.
   After a code is used the page loads again, so the game reads the progress it was just given. */
const T = {
  h: ['Move your progress', '转移进度'], linkH: ['Progress from your link', '链接带来的进度'],
  p: ['Take what you have done to another phone, computer or browser. Your progress travels inside the picture or the link. It is not stored on any server.', '把学习进度带到另一部手机、另一台电脑或另一个浏览器。进度就装在二维码或链接里，不会存到任何服务器上。'],
  outH: ['1. Take it from here', '1. 从这里带走'], outOne: ['This is your progress in {0}.', '这是你在《{0}》的进度。'], outAll: ['This is your progress in {0} games: {1}.', '这是你在 {0} 个游戏里的进度：{1}。'],
  outNone: ['There is no progress here yet. Play a little first, then come back.', '这里还没有进度。先玩一会儿，再回来。'],
  qrP: ['Scan this picture with the camera of the other phone or tablet.', '用另一部手机或平板的相机扫这个二维码。'], qrBig: ['There is too much progress here to fit in a picture. Use the link.', '这里的进度太多，放不进二维码。请用链接。'], qrAlt: ['QR picture of your progress link', '进度链接的二维码'],
  copyLink: ['Copy link', '复制链接'], share: ['Send link', '发送链接'], linkCopied: ['Copied. Open the link on the other device.', '已复制。在另一台设备上打开这个链接即可。'], linkHand: ['The link is selected: copy it by hand.', '链接已选中，请手动复制。'],
  showCode: ['Use a code instead', '改用进度码'], copy: ['Copy code', '复制进度码'], copied: ['Copied. Paste it on the other device.', '已复制。到另一台设备上粘贴即可。'], copyHand: ['The code is selected: copy it by hand.', '进度码已选中，请手动复制。'],
  inH: ['2. Bring it here', '2. 带到这里'], inP: ['Scan the picture or open the link on this device. You can also paste a link or a code here.', '在这台设备上扫二维码或打开链接即可。也可以把链接或进度码粘贴在这里。'], inPh: ['Paste a link or a code here', '在这里粘贴链接或进度码'], use: ['Check', '检查'],
  found: ['This progress was saved on {0}. It holds:', '这份进度保存于 {0}，里面有：'], warn: ['Using it replaces the progress in this browser for the games listed. This cannot be undone here.', '使用后，这个浏览器里以上游戏的进度会被替换，在这里无法撤销。'],
  yes: ['Replace my progress', '替换我的进度'], no: ['Cancel', '取消'], done: ['Done. Loading your progress…', '完成。正在载入你的进度…'], close: ['Close', '关闭'], fail: ['The progress could not be saved in this browser.', '这个浏览器无法保存进度。'],
  e_empty: ['Paste a link or a code first.', '请先粘贴链接或进度码。'], e_shape: ['This is not a progress link or code. A code starts with LWG.', '这不是进度链接，也不是进度码。进度码以 LWG 开头。'], e_broken: ['Part of this link or code is missing or changed. Copy the whole of it again.', '这个链接或进度码不完整或被改动了。请重新完整复制。'],
  e_other: ['This progress is for {0}, not for this game. Open it in that game, or on the home page.', '这份进度属于《{0}》，不是这个游戏的。请到那个游戏里打开，或在首页打开。'], also: ['It also holds {0}. Here only this game is replaced; the others are left alone.', '里面还有《{0}》。在这里只替换这个游戏，其他游戏不受影响。'],
  e_newer: ['This progress was made by a newer version of the games. Reload this page and try again.', '这份进度来自更新版本的游戏。请刷新本页面后再试。'], e_cannot: ['This browser is too old to read it. Try a current browser.', '这个浏览器版本太旧，无法读取。请换用较新的浏览器。'], e_none: ['This holds no progress for these games.', '里面没有这些游戏的进度。']
};
const CSS = `dialog.lwgx{border:0;padding:0;border-radius:18px;max-width:min(520px,calc(100vw - 24px));width:100%;background:#fff;color:#2B2622;box-shadow:0 24px 70px rgba(40,30,20,.28);font:inherit}dialog.lwgx::backdrop{background:rgba(40,30,20,.42)}
.lwgx-in{padding:20px 22px 22px;display:grid;gap:14px;font-size:15px;line-height:1.55}.lwgx-top{display:flex;align-items:center;justify-content:space-between;gap:12px}.lwgx h2{margin:0;font-size:20px;line-height:1.25}.lwgx h3{margin:0 0 4px;font-size:15px}.lwgx p{margin:0}
.lwgx-x{border:0;background:#F3EFEA;color:inherit;width:34px;height:34px;min-height:0;padding:0;margin:0;display:grid;place-items:center;flex:none;box-shadow:none;border-radius:50%;font:inherit;font-size:18px;line-height:1;cursor:pointer}.lwgx-box{border:1px solid #E6DFD6;border-radius:14px;padding:14px;display:grid;gap:10px;background:#FBF9F6}
.lwgx textarea{width:100%;box-sizing:border-box;min-height:74px;resize:vertical;border:1px solid #D8CFC4;border-radius:10px;padding:10px;font:13px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#2B2622;background:#fff;word-break:break-all}
.lwgx-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.lwgx-b{border:1.5px solid var(--lwgx,#3F6FB5);background:var(--lwgx,#3F6FB5);color:#fff;border-radius:999px;padding:9px 18px;margin:0;min-height:0;box-shadow:none;text-transform:none;letter-spacing:0;font:inherit;font-weight:700;font-size:14px;line-height:1.3;cursor:pointer}.lwgx-b.g{background:#fff;color:#2B2622;border-color:#CFC6BA}.lwgx-b:disabled{opacity:.45;cursor:default}
.lwgx-msg{font-size:14px;color:#5A5148;min-height:1.4em}.lwgx-msg.bad{color:#B3351F;font-weight:600}.lwgx-msg.ok{color:#2F7D5F;font-weight:600}.lwgx ul{margin:0;padding-left:20px;list-style:disc}.lwgx li{display:list-item;margin:0;padding:0}.lwgx #lwgx-out{display:grid;gap:8px}.lwgx-warn{background:#FFF1DC;border-radius:10px;padding:9px 11px;font-size:14px}.lwgx :focus-visible{outline:3px solid var(--lwgx,#3F6FB5);outline-offset:2px}
.lwgx [hidden]{display:none!important}.lwgx-qr{justify-self:center;width:min(100%,400px);box-sizing:border-box;background:#fff;border:1px solid #E6DFD6;border-radius:12px;padding:4px}.lwgx-qr svg{display:block;width:100%;height:auto}
.lwgx-link{width:100%;box-sizing:border-box;border:1px solid #D8CFC4;border-radius:10px;padding:9px 10px;margin:0;font:13px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#2B2622;background:#fff}
.lwgx-more{display:grid;gap:10px}.lwgx-more summary{cursor:pointer;font-size:14px;color:#5A5148;padding:2px 0}`;
function open(opt = {}) { const doc = root.document; if (!doc) return null; const li = opt.lang ? 1 : 0, t = (k, ...a) => T[k][li].replace(/\{(\d)\}/g, (_, i) => a[+i]), folders = opt.folder ? [opt.folder] : Object.keys(GAMES), esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), nm = f => LWG_CODE.name(f, li);
  if (!doc.getElementById('lwgx-css')) { const st = doc.createElement('style'); st.id = 'lwgx-css'; st.textContent = CSS; doc.head.appendChild(st); }
  const old = doc.querySelector('dialog.lwgx'); if (old) old.remove();
  const d = doc.createElement('dialog'); d.className = 'lwgx'; d.lang = li ? 'zh-CN' : 'en'; if (opt.accent) d.style.setProperty('--lwgx', opt.accent); d.setAttribute('aria-labelledby', 'lwgx-h');
  const inc = opt.incoming ? ' hidden' : '';
  d.innerHTML = `<div class="lwgx-in"><div class="lwgx-top"><h2 id="lwgx-h">${t(opt.incoming ? 'linkH' : 'h')}</h2><button class="lwgx-x" id="lwgx-close" aria-label="${t('close')}">×</button></div><p${inc}>${t('p')}</p>
    <div class="lwgx-box"${inc}><div><h3>${t('outH')}</h3><p id="lwgx-what"></p></div><div class="lwgx-qr" id="lwgx-qr" hidden></div><p class="lwgx-msg" id="lwgx-qrp" hidden></p>
      <div class="lwgx-row"><button class="lwgx-b" id="lwgx-linkb" hidden>${t('copyLink')}</button><button class="lwgx-b g" id="lwgx-share" hidden>${t('share')}</button><span class="lwgx-msg" id="lwgx-lmsg" role="status"></span></div><input class="lwgx-link" id="lwgx-link" readonly hidden aria-label="${t('copyLink')}">
      <details class="lwgx-more" id="lwgx-more" hidden><summary>${t('showCode')}</summary><textarea id="lwgx-code" readonly rows="3" aria-label="${t('copy')}"></textarea><div class="lwgx-row"><button class="lwgx-b g" id="lwgx-copy">${t('copy')}</button><span class="lwgx-msg" id="lwgx-cmsg" role="status"></span></div></details></div>
    <div class="lwgx-box"><div${inc}><h3>${t('inH')}</h3><p>${t('inP')}</p></div><textarea id="lwgx-in" rows="3" placeholder="${t('inPh')}" aria-label="${t('inPh')}" autocomplete="off" autocapitalize="off" spellcheck="false"${inc}></textarea><div class="lwgx-row"${inc}><button class="lwgx-b" id="lwgx-use">${t('use')}</button></div><div id="lwgx-out" role="status"><p class="lwgx-msg" id="lwgx-imsg"></p></div></div></div>`;
  doc.body.appendChild(d); const $ = id => d.querySelector('#' + id), shut = () => { if (d.open) d.close(); d.remove(); if (opt.onClose) opt.onClose(); };
  /* keys typed here stay here: some games listen for keys on the whole page */
  d.addEventListener('keydown', e => e.stopPropagation());
  $('lwgx-close').onclick = shut; d.addEventListener('cancel', e => { e.preventDefault(); shut(); }); d.addEventListener('click', e => { if (e.target === d) shut(); });
  make(folders).then(code => read(code).then(r => { if (!r.ok) { $('lwgx-what').textContent = t('outNone'); return; } $('lwgx-what').textContent = r.games.length === 1 ? t('outOne', nm(r.games[0])) : t('outAll', r.games.length, r.games.map(nm).join(li ? '、' : ', '));
    $('lwgx-code').value = code; $('lwgx-more').hidden = false; const url = link(code, root.location.href); $('lwgx-link').value = url; $('lwgx-linkb').hidden = false; if (root.navigator && root.navigator.share) $('lwgx-share').hidden = false;
    const svg = qrSvg(url), q = $('lwgx-qr'), qp = $('lwgx-qrp'); qp.hidden = false; if (svg) { q.innerHTML = svg; q.firstChild.setAttribute('aria-label', t('qrAlt')); q.hidden = false; qp.textContent = t('qrP'); } else qp.textContent = t('qrBig'); }));
  $('lwgx-code').onfocus = e => e.target.select(); $('lwgx-link').onfocus = e => e.target.select();
  /* copy what a field holds; if the browser will not, the field is shown with its text selected, to copy by hand */
  const copyOf = async (el, m, okKey, handKey) => { const was = el.hidden; let ok = false; try { await root.navigator.clipboard.writeText(el.value); ok = true; } catch (e) { try { el.hidden = false; el.focus(); el.select(); ok = doc.execCommand('copy'); } catch (e2) { ok = false; } } el.hidden = ok ? was : false; if (!ok) { el.focus(); el.select(); } m.className = 'lwgx-msg ' + (ok ? 'ok' : ''); m.textContent = ''; setTimeout(() => { m.textContent = t(ok ? okKey : handKey); }, 30); };
  $('lwgx-copy').onclick = () => copyOf($('lwgx-code'), $('lwgx-cmsg'), 'copied', 'copyHand');
  $('lwgx-linkb').onclick = () => copyOf($('lwgx-link'), $('lwgx-lmsg'), 'linkCopied', 'linkHand');
  $('lwgx-share').onclick = () => { try { root.navigator.share({ title: t('h'), url: $('lwgx-link').value }).catch(() => {}); } catch (e) { $('lwgx-linkb').onclick(); } };
  const say = (k, cls) => { $('lwgx-out').innerHTML = `<p class="lwgx-msg ${cls || ''}" id="lwgx-imsg">${k ? t(k) : ''}</p>`; };
  $('lwgx-in').oninput = () => say('');
  /* inside a game a code only ever touches that game: a code for another game is refused, and the other games in a code for several are left alone */
  const only = opt.folder ? [opt.folder] : null, sep = li ? '》《' : ', ';
  $('lwgx-use').onclick = async () => { const r = await read($('lwgx-in').value); if (!r.ok) return say('e_' + r.why, 'bad');
    const mine = r.games.filter(f => !only || only.includes(f)), others = r.games.filter(f => !mine.includes(f)); if (!mine.length) { $('lwgx-out').innerHTML = `<p class="lwgx-msg bad" id="lwgx-imsg">${t('e_other', esc(others.map(nm).join(sep)))}</p>`; return; }
    const when = r.at ? new Date(r.at).toLocaleDateString(li ? 'zh-CN' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' }) : '?';
    $('lwgx-out').innerHTML = `<p>${t('found', esc(when))}</p><ul>${mine.map(f => `<li>${esc(nm(f))}</li>`).join('')}</ul>${others.length ? `<p class="lwgx-msg">${t('also', esc(others.map(nm).join(sep)))}</p>` : ''}<p class="lwgx-warn">${t('warn')}</p><div class="lwgx-row"><button class="lwgx-b" id="lwgx-yes">${t('yes')}</button><button class="lwgx-b g" id="lwgx-no">${t('no')}</button></div>`;
    $('lwgx-no').onclick = () => (opt.incoming ? shut() : say(''));
    $('lwgx-yes').onclick = () => { const done = apply(r, only); if (!done.length) return say('fail', 'bad'); say('done', 'ok'); if (opt.onDone) opt.onDone(done); else setTimeout(() => root.location.reload(), 500); }; };
  d.showModal(); if (opt.incoming) { $('lwgx-in').value = opt.incoming; $('lwgx-use').onclick(); } return d; }

/* A page opened from a progress link. The code is taken out of the address at once, so that a game that keeps its place after the # never sees it
   and a reload does not ask again; the window then opens by itself and asks before anything is replaced. */
function arrive() { const loc = root.location, doc = root.document; if (!loc || !doc || !root.history) return; const h = String(loc.hash || ''); if (h.indexOf(HASH) !== 0) return; const code = h.slice(HASH.length);
  try { root.history.replaceState(root.history.state, '', loc.pathname + loc.search); } catch (e) { return; }
  const f = (/\/(learning-[a-z-]+)\/[^/]*$/.exec(loc.pathname) || [])[1], asked = /[?&]lang=(\w+)/.exec(loc.search);
  const show = () => setTimeout(() => open({ folder: GAMES[f] ? f : undefined, lang: /^zh/i.test((asked && asked[1]) || doc.documentElement.lang || (root.navigator && root.navigator.language) || '') ? 1 : 0, incoming: code }), 250);
  if (doc.readyState === 'complete') show(); else root.addEventListener('load', show); }

const LWG_CODE = { GAMES, BACKUP, HASH, make, read, apply, mark, open, T, link, qr, qrSvg, name: (f, lang) => (GAMES[f] ? GAMES[f].n[lang ? 1 : 0] : f) };
/* ---------- the account: the same progress on every signed-in device ----------
   Someone who never signs in is not touched by any of this: the games keep their progress in the browser as before and ask the network for nothing.
   Signing in (on the home page) is remembered on that device for a year. From then on each game, when it opens, asks the account's server
   whether another device saved newer progress, takes it if so, and sends its own a few seconds after every change.
   The server is the small program in server/sync.py, reached at api/ beside the home page. There is no sign-up here: accounts are made on the server.

   What sits in the browser for this:   lwg:acct   { name }            this device is signed in
                                        lwg:sync   { folder: { ver, dirty } }   which copy of each game this device has, and whether it has changes not sent yet
                                        lwg:guest  { folder: { key: text } }    what the device held before signing in; it comes back on signing out
   LWG_SYNC.open({ lang, accent })   the sign-in window, or the account window when signed in
   LWG_SYNC.state()                  { can, name, ended, at }   can: this page can reach an account server at all
   The page hears 'lwg-sync' on window whenever any of that changes. */
const ACCT = 'lwg:acct', SYNCM = 'lwg:sync', GUEST = 'lwg:guest', KEPT = 'lwg:before-sync', NONE = 'lwg:none';
const ST = {
  inH: ['Sign in', '登录'], inP: ['Sign in to keep the same progress on all your devices. Without signing in, the games work as before and progress stays on this device.', '登录后，你的所有设备会保持同一份进度。不登录也可以照常玩，进度只保存在这台设备上。'],
  name: ['Name', '用户名'], pw: ['Password', '密码'], go: ['Sign in', '登录'], wait: ['Signing in…', '正在登录…'], getting: ['Signed in. Getting your progress…', '已登录。正在取回你的进度…'],
  e401: ['The name or the password is not right.', '用户名或密码不对。'], e429: ['Too many tries. Wait 15 minutes, then try again.', '尝试次数太多。请等 15 分钟再试。'], e0: ['The account service cannot be reached. Check your connection and try again.', '连不上账号服务。请检查网络后再试。'], eFill: ['Type your name and your password.', '请填写用户名和密码。'], eRoom: ['This browser has no room left to sign in safely. Nothing was changed.', '这个浏览器的存储空间不够，无法安全登录。没有做任何改动。'],
  meH: ['Your account', '我的账号'], meP: ['Signed in as {0}. Progress is saved to your account and shared with your other signed-in devices.', '已登录：{0}。进度会保存到你的账号，并同步到你其他已登录的设备。'], meAt: ['Last checked {0}.', '上次同步：{0}。'], meNever: ['Not checked yet.', '还没有同步过。'],
  now: ['Sync now', '立即同步'], syncing: ['Checking…', '正在同步…'], synced: ['Everything is up to date.', '都已是最新。'], syncFail: ['The account service cannot be reached. Your progress is safe on this device and is sent when the connection is back.', '连不上账号服务。进度仍保存在这台设备上，网络恢复后会自动上传。'],
  out: ['Sign out', '退出登录'], outAll: ['Sign out on every device', '在所有设备上退出'], outP: ['After signing out, this device shows the progress it had before you signed in. Your account keeps its progress.', '退出后，这台设备会回到登录之前的进度。账号里的进度仍然保留。'],
  outWarn: ['Some progress on this device has not reached your account yet. If you sign out now, it is lost. Sign out anyway?', '这台设备上有些进度还没有传到账号。现在退出，这些进度会丢失。仍然退出吗？'], outYes: ['Sign out anyway', '仍然退出'],
  more: ['Password and other devices', '密码和其他设备'], pwH: ['Change password', '修改密码'], pwOld: ['Current password', '当前密码'], pwNew: ['New password (6 or more characters)', '新密码（至少 6 位）'], pwGo: ['Change password', '修改密码'], pwOk: ['Password changed. Your other devices are signed out.', '密码已修改。其他设备已退出登录。'], pwBad: ['The current password is not right.', '当前密码不对。'], pwShort: ['The new password needs 6 or more characters.', '新密码至少需要 6 位。'],
  endH: ['Sign in again', '请重新登录'], endP: ['This device was signed out of {0}. Its progress is still here. Sign in again to keep syncing.', '这台设备已退出账号 {0}。进度还在这里。重新登录后继续同步。'],
  askH: ['Which progress do you keep?', '保留哪一份进度？'], askFirst: ['This device and your account both have progress in these games. Choose one for each. The other one is kept as a backup.', '这台设备和你的账号在这些游戏里都有进度。请为每个游戏选一份，另一份会留作备份。'],
  askLater: ['This device has progress that was not sent, and your account has newer progress from another device. Choose one for each game. The other one is kept as a backup.', '这台设备上有还没上传的进度，而账号里有来自另一台设备的更新进度。请为每个游戏选一份，另一份会留作备份。'],
  mine: ['This device', '这台设备'], theirs: ['Your account', '你的账号'], pct: ['{0}% done', '完成 {0}%'], played: ['last played {0}', '上次游玩 {0}'], noDate: ['no date', '没有日期'], use: ['Use these', '就用这些'], later: ['Decide later', '以后再说'],
  got: ['Progress updated from your account.', '已从账号更新进度。'], loading: ['Getting your progress…', '正在取回你的进度…'], ended: ['You were signed out on this device. Progress is saved here only. Sign in again on the home page.', '这台设备已退出登录。进度只保存在这里。请到首页重新登录。'],
  big: ['This game has more progress than the account can hold. It stays on this device.', '这个游戏的进度超出了账号可保存的大小，只能留在这台设备上。'], close: ['Close', '关闭']
};
const SCSS = `.lwgx-f{display:grid;gap:4px;font-size:14px;font-weight:600}.lwgx-f input{width:100%;box-sizing:border-box;border:1px solid #CFC6BA;border-radius:10px;padding:11px 12px;margin:0;font:inherit;font-size:16px;font-weight:400;color:#2B2622;background:#fff;min-height:0;box-shadow:none}
.lwgx-pick{display:grid;gap:8px;border:1px solid #E6DFD6;border-radius:14px;padding:12px;background:#FBF9F6}.lwgx-pick b{font-size:15px}.lwgx-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.lwgx-opt{display:grid;gap:2px;border:1.5px solid #CFC6BA;border-radius:12px;padding:9px 11px;background:#fff;cursor:pointer;font-size:14px;line-height:1.4}.lwgx-opt input{position:absolute;opacity:0;pointer-events:none}.lwgx-opt span{color:#5A5148;font-size:13px}.lwgx-opt.on{border-color:var(--lwgx,#3F6FB5);box-shadow:inset 0 0 0 1.5px var(--lwgx,#3F6FB5)}
.lwgx-toast{position:fixed;left:50%;bottom:calc(86px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483000;max-width:min(440px,calc(100vw - 32px));background:#2B2622;color:#fff;border-radius:12px;padding:10px 16px;font:500 14px/1.45 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25);text-align:center}
.lwgx-veil{position:fixed;inset:0;z-index:2147483000;background:rgba(255,255,255,.86);display:grid;place-items:center;font:600 16px/1.5 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:#2B2622}@media (max-width:420px){.lwgx-opts{grid-template-columns:1fr}}`;
const SYNC = (() => {
  const doc = root.document, loc = root.location, store = store0(), SP = typeof Storage !== 'undefined' ? Storage.prototype : null, set0 = SP && SP.setItem, del0 = SP && SP.removeItem;
  const can = !!(doc && loc && store && SP && /^https?:$/.test(loc.protocol) && typeof root.fetch === 'function');
  const here = loc ? (/\/(learning-[a-z-]+)\/[^/]*$/.exec(loc.pathname) || [])[1] : null, folder = GAMES[here] ? here : null;
  const api = can ? new URL((folder ? '../' : '') + 'api/', loc.href).href : '';
  const get = k => { try { return store.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { set0.call(store, k, v); return true; } catch (e) { return false; } }, del = k => { try { del0.call(store, k); } catch (e) { /* closed */ } };
  const obj = k => { try { const o = JSON.parse(get(k) || 'null'); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } };
  const acct = () => obj(ACCT), meta = () => obj(SYNCM) || {}, setM = (f, patch) => { const m = meta(); m[f] = Object.assign({}, m[f], patch); put(SYNCM, JSON.stringify(m)); return m[f]; };
  const snap = f => { const o = {}; for (const k of keysOf(f)) { const v = get(k); if (v != null) o[k] = v; } return GAMES[f].keys.some(k => o[k] != null) ? o : null; };
  const text = f => JSON.stringify(snap(f) || { [NONE]: '1' });
  /* what the home page would show for a copy: how far, and when it was last played */
  const facts = (f, data) => { try { const r = JSON.parse((data && data['lwg:' + f]) || 'null'); return r && typeof r === 'object' ? { pct: isFinite(r.pct) ? +r.pct : 0, at: +r.at || 0, xp: +r.xp || 0 } : {}; } catch (e) { return {}; } };
  const writeLocal = (f, data) => { let ok = true; for (const k of keysOf(f)) { const v = data[k]; let good = typeof v === 'string'; if (good) { try { const x = JSON.parse(v); good = !!x && typeof x === 'object'; } catch (e) { good = false; } } if (good) ok = put(k, v) && ok; else del(k); } return ok; };
  const call = async (method, path, body, keep) => { try { const r = await root.fetch(api + path, { method, credentials: 'same-origin', cache: 'no-store', keepalive: !!keep, headers: { 'Content-Type': 'application/json', 'X-LWG': '1' }, body: method === 'GET' ? undefined : JSON.stringify(body || {}) });
      let j = null; try { j = await r.json(); } catch (e) { j = null; } return j && typeof j === 'object' ? { s: r.status, j } : { s: 0 }; } catch (e) { return { s: 0 }; } };
  const fire = () => { try { root.dispatchEvent(new root.CustomEvent('lwg-sync')); } catch (e) { /* no events here */ } };
  const li = () => (/^zh/i.test((doc && doc.documentElement.lang) || '') ? 1 : 0), t = (k, l, ...a) => ST[k][l].replace(/\{(\d)\}/g, (_, i) => a[+i]), esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const css = () => { if (!doc.getElementById('lwgx-css')) { const st = doc.createElement('style'); st.id = 'lwgx-css'; st.textContent = CSS; doc.head.appendChild(st); } if (!doc.getElementById('lwgs-css')) { const st = doc.createElement('style'); st.id = 'lwgs-css'; st.textContent = SCSS; doc.head.appendChild(st); } };
  const toast = msg => { if (!doc || !doc.body) return; css(); const el = doc.createElement('div'); el.className = 'lwgx-toast'; el.setAttribute('role', 'status'); el.textContent = msg; doc.body.appendChild(el); setTimeout(() => el.remove(), 5200); };
  const ready = fn => { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', fn); else fn(); };

  let touched = false, watching = false, halted = false, snooze = {}, checking = false, lastCheck = 0; const wrote = {}, frozen = {}, timers = {}, busy = {}, sent = {}, fails = {}, owner = {};
  for (const f in GAMES) for (const k of GAMES[f].keys) owner[k] = f;
  const live = () => { const a = acct(); return can && !halted && a && !a.ended ? a : null; };
  /* a game saved something. Saves made before the first tap or key on a page are the game tidying itself on opening, not progress: they are not sent,
     so a device that only opens a game never overwrites what another device did. */
  function noticed(k) { const f = owner[k]; if (!f || !touched || !live()) return; wrote[f] = true; const m = meta()[f] || {}; if (!m.dirty) setM(f, { dirty: true }); soon(f); }
  const soon = (f, ms) => { if (timers[f]) return; timers[f] = setTimeout(() => { timers[f] = 0; push(f); }, ms || 2500); };
  function watch() { if (watching || !can) return; watching = true;
    SP.setItem = function (k) { if (this === store && frozen[owner[k]]) return undefined; const r = set0.apply(this, arguments); if (this === store) noticed(String(k)); return r; };
    SP.removeItem = function (k) { if (this === store && frozen[owner[k]]) return undefined; const r = del0.apply(this, arguments); if (this === store) noticed(String(k)); return r; };
    const touch = () => { touched = true; }; for (const ev of ['pointerdown', 'keydown', 'touchstart']) root.addEventListener(ev, touch, { capture: true, passive: true });
    doc.addEventListener('visibilitychange', () => { if (doc.hidden) flush(true); else if (Date.now() - lastCheck > 60000) check(); });
    root.addEventListener('pagehide', () => flush(true)); }
  const dirtyOnes = () => { const m = meta(); return Object.keys(GAMES).filter(f => m[f] && m[f].dirty); };
  function flush(keep) { if (!live()) return; for (const f of dirtyOnes()) { if (timers[f]) { clearTimeout(timers[f]); timers[f] = 0; } push(f, { keep }); } }
  function end() { const a = acct(); if (a && !a.ended) { a.ended = true; put(ACCT, JSON.stringify(a)); if (folder) ready(() => toast(t('ended', li()))); } fire(); }

  /* send this device's copy of one game. The server refuses it (409) if another device saved since this one last looked. */
  async function push(f, opt = {}) { if (!live()) return 'off'; if (busy[f]) { busy[f] = 2; return 'busy'; } busy[f] = 1;
    const m = meta()[f] || {}, body = text(f), data = JSON.parse(body);
    const r = await call('PUT', 'state/' + f, { base: m.ver || null, force: !!opt.force, data, meta: facts(f, data) }, opt.keep && body.length < 60000);
    const again = busy[f] === 2; busy[f] = 0;
    if (r.s === 200) { sent[f] = body; fails[f] = 0; const stale = text(f) !== body; setM(f, { ver: r.j.ver, dirty: stale, big: false }); stamp(); if (stale || again) soon(f); return 'ok'; }
    if (r.s === 409) { if (!snooze[f]) ready(() => ask([{ f, server: r.j }], false)); return 'ask'; }
    if (r.s === 401) { end(); return 'off'; }
    if (r.s === 413) { if (!m.big) { setM(f, { big: true }); ready(() => toast(t('big', li()))); } return 'big'; }
    fails[f] = (fails[f] || 0) + 1; if (fails[f] < 6 && !doc.hidden) soon(f, 30000); return 'fail'; }
  const stamp = () => { const a = acct(); if (a) { a.at = Date.now(); put(ACCT, JSON.stringify(a)); } lastCheck = Date.now(); fire(); };
  /* take the account's copy of one game */
  async function take(f) { const r = await call('GET', 'state/' + f); if (r.s !== 200 || !r.j.data || typeof r.j.data !== 'object') return false; if (!writeLocal(f, r.j.data)) return false; sent[f] = text(f); setM(f, { ver: r.j.ver, dirty: false, big: false }); return true; }
  const keepCopy = f => { const s = snap(f); if (!s) return; const k = obj(KEPT) || {}; k[f] = { at: Date.now(), data: s }; put(KEPT, JSON.stringify(k)); };
  /* the page is loaded again so that the game reads what was just written; from here to then the game cannot write over it */
  function reload(fs) { if (!folder) return fire();
    /* loading again is what keeps a game from saving its older picture over the newer one; a page that had to do it five times in a minute stops syncing instead of looping */
    let times = []; try { times = JSON.parse(root.sessionStorage.getItem('lwg:reloads') || '[]').filter(x => Date.now() - x < 60000); } catch (e) { times = []; }
    if (times.length >= 5) { halted = true; ready(() => toast(t('syncFail', li()))); return fire(); }
    for (const f of fs) frozen[f] = true;
    try { root.sessionStorage.setItem('lwg:reloads', JSON.stringify(times.concat(Date.now()))); root.sessionStorage.setItem('lwg:note', 'got'); } catch (e) { /* private mode */ }
    ready(() => { css(); const v = doc.createElement('div'); v.className = 'lwgx-veil'; v.textContent = t('loading', li()); doc.body.appendChild(v); }); setTimeout(() => loc.reload(), 60); }

  /* look at the account: for each game, take what is newer there, send what is newer here, and ask when both changed.
     first: this is the check right after signing in, where the device's own earlier progress counts as a change of its own. */
  async function check(first) { if (!live() || checking) return 'off'; checking = true;
    try { const r = await call('GET', 'state'); if (r.s === 401) { end(); return 'off'; } if (r.s !== 200 || !r.j.games) return 'fail';
      const fs = first || !folder ? Object.keys(GAMES) : [folder], m0 = meta(), todo = [], asks = [], sends = [];
      for (const f of fs) { const sv = r.j.games[f], m = m0[f] || {}, mine = m.dirty || wrote[f];
        if (!sv) { if (mine || (m.ver && snap(f))) sends.push(f); continue; }
        if (sv.ver === m.ver) { if (m.dirty) sends.push(f); continue; }
        if (!mine) { todo.push(f); continue; }
        /* both changed. If one of the two has no progress to speak of, the other is taken without asking. */
        const a = facts(f, snap(f)), b = sv.meta || {};
        if (!(a.pct > 0) && !a.at) todo.push(f); else if (!(b.pct > 0) && !b.at && first) sends.push(f); else if (!snooze[f]) asks.push({ f, server: sv }); }
      const got = []; for (const f of todo) { if (first || (m0[f] || {}).dirty) keepCopy(f); if (await take(f)) got.push(f); }
      for (const f of sends) await push(f, { force: !!first || !(m0[f] || {}).ver });
      stamp(); if (asks.length) ready(() => ask(asks, !!first, got)); else if (got.length) reload(got); return 'ok'; } finally { checking = false; } }

  /* ---------- windows ---------- */
  function box(l, accent, inner, onShut) { css(); const old = doc.querySelector('dialog.lwgx'); if (old) old.remove(); const d = doc.createElement('dialog'); d.className = 'lwgx'; d.lang = l ? 'zh-CN' : 'en'; if (accent) d.style.setProperty('--lwgx', accent); d.setAttribute('aria-labelledby', 'lwgs-h');
    d.innerHTML = `<div class="lwgx-in">${inner}</div>`; doc.body.appendChild(d); const shut = () => { if (d.open) d.close(); d.remove(); if (onShut) onShut(); };
    d.addEventListener('keydown', e => e.stopPropagation()); d.addEventListener('cancel', e => { e.preventDefault(); shut(); }); d.addEventListener('click', e => { if (e.target === d) shut(); });
    const x = d.querySelector('#lwgs-x'); if (x) x.onclick = shut; d.showModal(); return { d, $: id => d.querySelector('#' + id), shut }; }
  const head = (l, h) => `<div class="lwgx-top"><h2 id="lwgs-h">${h}</h2><button class="lwgx-x" id="lwgs-x" aria-label="${t('close', l)}">×</button></div>`;
  const day = (at, l) => (at ? new Date(at).toLocaleDateString(l ? 'zh-CN' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' }) : t('noDate', l));
  const clock = (at, l) => new Date(at).toLocaleString(l ? 'zh-CN' : 'en-GB', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  /* both this device and the account changed a game: the person chooses, game by game */
  let asking = false;
  function ask(list, first, got = []) { if (asking || !doc.body) return; asking = true; const l = li(), rows = list.map(x => { const a = facts(x.f, snap(x.f)), b = x.server.meta || {}, pick = (b.pct || 0) > (a.pct || 0) || ((b.pct || 0) === (a.pct || 0) && (b.at || 0) > (a.at || 0)) ? 'theirs' : 'mine';
      const opt = (who, o, at) => `<label class="lwgx-opt${pick === who ? ' on' : ''}"><input type="radio" name="lwgs-${x.f}" value="${who}"${pick === who ? ' checked' : ''}><b>${t(who, l)}</b><span>${t('pct', l, Math.floor(100 * Math.min(1, Math.max(0, o.pct || 0)) + 1e-9))} · ${t('played', l, day(at, l))}</span></label>`;
      return `<div class="lwgx-pick"><b>${esc(LWG_CODE.name(x.f, l))}</b><div class="lwgx-opts">${opt('mine', a, a.at)}${opt('theirs', b, b.at || x.server.at * 1000)}</div></div>`; }).join('');
    const b = box(l, null, `${head(l, t('askH', l))}<p>${t(first ? 'askFirst' : 'askLater', l)}</p>${rows}<div class="lwgx-row"><button class="lwgx-b" id="lwgs-use">${t('use', l)}</button><button class="lwgx-b g" id="lwgs-later">${t('later', l)}</button><span class="lwgx-msg" id="lwgs-msg" role="status"></span></div>`,
      () => { asking = false; for (const x of list) snooze[x.f] = true; if (got.length) reload(got); });
    b.d.addEventListener('change', () => b.d.querySelectorAll('.lwgx-opt').forEach(o => o.classList.toggle('on', o.querySelector('input').checked)));
    b.$('lwgs-later').onclick = b.shut;
    b.$('lwgs-use').onclick = async () => { b.$('lwgs-use').disabled = true; b.$('lwgs-msg').textContent = t('syncing', l); const done = got.slice(); let bad = false;
      for (const x of list) { const v = (b.d.querySelector(`input[name="lwgs-${x.f}"]:checked`) || {}).value;
        if (v === 'theirs') { keepCopy(x.f); if (await take(x.f)) done.push(x.f); else bad = true; } else if ((await push(x.f, { force: true })) !== 'ok') bad = true; }
      if (bad) { b.$('lwgs-use').disabled = false; b.$('lwgs-msg').className = 'lwgx-msg bad'; b.$('lwgs-msg').textContent = t('e0', l); return; }
      got = []; b.shut(); for (const x of list) snooze[x.f] = false; stamp(); if (done.length) reload(done); }; }

  const restoreGuest = () => { const g = obj(GUEST) || {}; for (const f in GAMES) { for (const k of keysOf(f)) del(k); if (g[f]) for (const k of keysOf(f)) if (typeof g[f][k] === 'string') put(k, g[f][k]); } del(ACCT); del(SYNCM); del(GUEST); };
  async function signIn(name, pw) { const r = await call('POST', 'login', { name, password: pw }); if (r.s !== 200 || !r.j.user) return r.s === 401 || r.s === 400 ? 'e401' : r.s === 429 ? 'e429' : 'e0';
    const old = acct(); if (old && old.name !== r.j.user) restoreGuest();
    if (!old || old.name !== r.j.user) { /* the device's own progress is put aside first, so that signing out can bring it back */
      const g = {}, m = {}; for (const f in GAMES) { const s = snap(f); if (s) { g[f] = s; m[f] = { dirty: true }; } }
      if (!put(GUEST, JSON.stringify(g)) || !put(SYNCM, JSON.stringify(m))) { del(GUEST); del(SYNCM); await call('POST', 'logout'); return 'eRoom'; } }
    put(ACCT, JSON.stringify({ name: r.j.user, at: 0 })); watch(); fire(); await check(!old || old.name !== r.j.user); return 'ok'; }
  async function signOut(all, sure) { const left = []; if (live()) for (const f of dirtyOnes()) { const x = await push(f); if (x !== 'ok') left.push(f); }
    if (left.length && !sure) return 'warn'; await call('POST', all ? 'logout-all' : 'logout'); restoreGuest(); fire(); if (folder) loc.reload(); return 'ok'; }

  function open(opt = {}) { if (!can) return null; const l = opt.lang != null ? (opt.lang ? 1 : 0) : li(), a = acct();
    if (!a || a.ended) { const b = box(l, opt.accent, `${head(l, t(a ? 'endH' : 'inH', l))}<p>${a ? t('endP', l, esc(a.name)) : t('inP', l)}</p>
        <form id="lwgs-form" class="lwgx-box" autocomplete="on"><label class="lwgx-f">${t('name', l)}<input id="lwgs-name" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" value="${a ? esc(a.name) : ''}"></label><label class="lwgx-f">${t('pw', l)}<input id="lwgs-pw" name="password" type="password" autocomplete="current-password"></label>
        <div class="lwgx-row"><button class="lwgx-b" id="lwgs-go" type="submit">${t('go', l)}</button><span class="lwgx-msg" id="lwgs-msg" role="status"></span></div></form>`);
      b.$('lwgs-form').onsubmit = async e => { e.preventDefault(); const n = b.$('lwgs-name').value.trim(), p = b.$('lwgs-pw').value, msg = b.$('lwgs-msg'), say = (k, cls) => { msg.className = 'lwgx-msg ' + (cls || ''); msg.textContent = t(k, l); };
        if (!n || !p) return say('eFill', 'bad'); b.$('lwgs-go').disabled = true; say('wait'); const r = await signIn(n, p);
        if (r !== 'ok') { b.$('lwgs-go').disabled = false; return say(r, 'bad'); } if (!asking) b.shut(); };
      setTimeout(() => b.$(a ? 'lwgs-pw' : 'lwgs-name').focus(), 50); return b.d; }
    const b = box(l, opt.accent, `${head(l, t('meH', l))}<p>${t('meP', l, `<b>${esc(a.name)}</b>`)}</p><div class="lwgx-box"><p class="lwgx-msg" id="lwgs-at">${a.at ? t('meAt', l, clock(a.at, l)) : t('meNever', l)}</p><div class="lwgx-row"><button class="lwgx-b" id="lwgs-now">${t('now', l)}</button><button class="lwgx-b g" id="lwgs-out">${t('out', l)}</button></div><p class="lwgx-msg" id="lwgs-msg" role="status">${t('outP', l)}</p></div>
      <details class="lwgx-more"><summary>${t('more', l)}</summary><div class="lwgx-box"><form id="lwgs-pwf" style="display:grid;gap:10px"><label class="lwgx-f">${t('pwOld', l)}<input id="lwgs-old" type="password" autocomplete="current-password"></label><label class="lwgx-f">${t('pwNew', l)}<input id="lwgs-new" type="password" autocomplete="new-password"></label><div class="lwgx-row"><button class="lwgx-b g" type="submit">${t('pwGo', l)}</button><span class="lwgx-msg" id="lwgs-pmsg" role="status"></span></div></form><div class="lwgx-row"><button class="lwgx-b g" id="lwgs-all">${t('outAll', l)}</button></div></div></details>`);
    const msg = b.$('lwgs-msg'), say = (k, cls) => { msg.className = 'lwgx-msg ' + (cls || ''); msg.textContent = t(k, l); };
    b.$('lwgs-now').onclick = async () => { say('syncing'); for (const f of dirtyOnes()) await push(f); const r = await check(); const x = acct(); if (!x || x.ended) return b.shut(); say(r === 'ok' ? 'synced' : 'syncFail', r === 'ok' ? 'ok' : 'bad'); if (x.at) b.$('lwgs-at').textContent = t('meAt', l, clock(x.at, l)); };
    const out = async (all, btn) => { btn.disabled = true; const r = await signOut(all, btn.dataset.sure === '1'); if (r === 'warn') { btn.disabled = false; btn.dataset.sure = '1'; btn.textContent = t('outYes', l); return say('outWarn', 'bad'); } b.shut(); };
    b.$('lwgs-out').onclick = e => out(false, e.currentTarget); b.$('lwgs-all').onclick = e => out(true, e.currentTarget);
    b.$('lwgs-pwf').onsubmit = async e => { e.preventDefault(); const pm = b.$('lwgs-pmsg'), tell = (k, cls) => { pm.className = 'lwgx-msg ' + (cls || ''); pm.textContent = t(k, l); }, o = b.$('lwgs-old').value, n = b.$('lwgs-new').value;
      if (n.length < 6) return tell('pwShort', 'bad'); const r = await call('POST', 'password', { old: o, new: n });
      if (r.s === 200) { b.$('lwgs-old').value = b.$('lwgs-new').value = ''; return tell('pwOk', 'ok'); } tell(r.s === 401 ? 'pwBad' : r.s === 400 ? 'pwShort' : r.s === 429 ? 'e429' : 'e0', 'bad'); };
    return b.d; }

  /* a page of a signed-in device: watch for saves, and look at the account once now */
  function start() { if (!live()) return; watch(); try { if (root.sessionStorage.getItem('lwg:note') === 'got') { root.sessionStorage.removeItem('lwg:note'); ready(() => toast(t('got', li()))); } } catch (e) { /* private mode */ } check(); }
  return { can, open, start, check, state: () => { const a = acct(); return { can, name: a ? a.name : null, ended: !!(a && a.ended), at: a ? a.at || 0 : 0 }; }, T: ST };
})();

root.LWG_CODE = LWG_CODE; root.LWG_SYNC = SYNC; if (typeof module !== 'undefined') module.exports = LWG_CODE;
try { arrive(); } catch (e) { /* no page here, or one that will not let its address be changed */ }
try { SYNC.start(); } catch (e) { /* no page here, or no account on this device */ }
})(typeof globalThis !== 'undefined' ? globalThis : this);
