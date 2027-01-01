/* Two devices, one account, in real browsers: node server/walk.js
   Starts server/sync.py on this computer with a throwaway data folder, serves the games from it, and drives two (then three) separate
   headless Chromes through: playing as a guest, signing in, progress crossing from one device to the other, both changing at once, signing out.
   Nothing here touches the real server. Needs python3 and Chrome. */
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), root = path.join(__dirname, '..'), { open } = require(path.join(root, 'learning-gym/scripts/chrome.js'));
const PORT = 8791, BASE = `http://127.0.0.1:${PORT}/learning/`, DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'lwg-walk-')), env = { ...process.env, LWG_DATA: DATA, LWG_INSECURE: '1' }, PW = 'walk-' + Math.random().toString(36).slice(2, 10);
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0;
const ok = (what, cond, more) => { if (!cond) fails++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${what}${!cond && more !== undefined ? '  -> ' + JSON.stringify(more).slice(0, 300) : ''}`); };
const LIB = `const wait = ms => new Promise(r => setTimeout(r, ms)), ls = k => localStorage.getItem(k), J = k => { try { return JSON.parse(ls(k)); } catch (e) { return null; } };
  const tap = () => window.dispatchEvent(new Event('pointerdown'));
  const api = async p => { const r = await fetch(new URL((/learning-[a-z-]+\\/[^/]*$/.test(location.pathname) ? '../' : '') + 'api/' + p, location.href), { headers: { 'X-LWG': '1' } }); return { s: r.status, j: await r.json() }; };
  const calls = () => performance.getEntriesByType('resource').filter(e => /\\/api\\//.test(e.name)).length;`;
const G = 'learning-gym', K = 'show-up', REC = 'lwg:' + G;
/* a saved game and its home-page record, written the way a game writes them: after a tap, through localStorage */
const save = (tag, pct) => `tap(); localStorage.setItem('${K}', JSON.stringify({ v: 1, tag: '${tag}' })); localStorage.setItem('${REC}', JSON.stringify({ v: 1, pct: ${pct}, parts: [], at: Date.now() }));`;
const signIn = async (c, name, pw) => { await c.run(LIB + `document.getElementById('acct').click(); await wait(200); document.getElementById('lwgs-name').value = ${JSON.stringify(name)}; document.getElementById('lwgs-pw').value = ${JSON.stringify(pw)}; document.getElementById('lwgs-go').click(); await wait(1800);`); };
(async () => {
  execFileSync('python3', [path.join(__dirname, 'sync.py'), 'adduser', 'walker', '--password-stdin'], { env, input: PW + '\n' });
  const srv = spawn('python3', [path.join(__dirname, 'sync.py'), 'serve', '--port', String(PORT), '--static', root], { env, stdio: ['ignore', 'ignore', 'pipe'] }); let log = ''; srv.stderr.on('data', d => { log += d; }); await sleep(900);
  const A = await open(null, { w: 1200, h: 820 }), B = await open(null, { w: 375, h: 760, mobile: true });
  try {
    /* a guest: the button is there, nothing is asked of the server */
    await A.go(BASE + 'index.html?lang=en'); await sleep(500);
    let r = await A.run(LIB + `const b = document.getElementById('acct'); return { shown: !b.hidden, text: b.textContent, calls: calls() };`);
    ok('guest home page shows Sign in and asks the server for nothing', r.shown && r.text === 'Sign in' && r.calls === 0, r);
    r = await A.run(LIB + save('guest-A', 0.2) + ` await wait(3200); return { calls: calls(), acct: ls('lwg:acct') };`);
    ok('a guest who plays sends nothing', r.calls === 0 && r.acct === null, r);
    await A.go(BASE + G + '/index.html?lang=en'); await sleep(1500);
    r = await A.run(LIB + `tap(); await wait(3000); return { calls: calls(), hub: document.querySelectorAll('a.hub').length };`);
    ok('a guest inside a game sends nothing', r.calls === 0, r);
    const guestA = await A.run(LIB + `return ls('${K}');`);

    /* a wrong password, then the right one */
    await A.go(BASE + 'index.html?lang=en'); await sleep(400);
    await signIn(A, 'walker', 'not-the-password');
    r = await A.run(LIB + `return { msg: (document.getElementById('lwgs-msg') || {}).textContent, acct: ls('lwg:acct') };`);
    ok('a wrong password is refused with a plain message', /not right/.test(r.msg || '') && r.acct === null, r);
    await signIn(A, 'Walker', PW);
    r = await A.run(LIB + `return { btn: document.getElementById('acct').textContent, acct: J('lwg:acct'), guest: Object.keys(J('lwg:guest') || {}), m: J('lwg:sync'), sv: (await api('state')).j, dlg: !!document.querySelector('dialog.lwgx'), foot: document.getElementById('foot').textContent };`);
    ok('signing in on device A: the button shows the name', r.btn === 'walker' && r.acct && r.acct.name === 'walker' && !r.dlg, r);
    ok('device A: its guest progress is put aside and sent to the account', r.guest.includes(G) && r.sv.games[G] && r.sv.games[G].ver === 1 && r.m[G].ver === 1 && !r.m[G].dirty, r);
    ok('the home page says progress is saved to the account', /signed in/i.test(r.foot), r.foot);
    const atA = await A.run(LIB + `return ls('${K}');`);

    /* the second device signs in and gets it */
    await B.go(BASE + 'index.html?lang=zh'); await sleep(500); await signIn(B, 'walker', PW);
    r = await B.run(LIB + `return { same: ls('${K}') === ${JSON.stringify(atA)}, rec: !!ls('${REC}'), btn: document.getElementById('acct').textContent, row: document.querySelector('#dash .rows').textContent, m: J('lwg:sync') };`);
    ok('device B signs in and has the progress of device A', r.same && r.rec && r.btn === 'walker' && r.m[G].ver === 1, r);

    /* B plays; A opens the game and gets it */
    r = await B.run(LIB + save('from-B', 0.5) + ` await wait(3600); return { m: J('lwg:sync')['${G}'], sv: (await api('state')).j.games['${G}'] };`);
    ok('device B plays: the change reaches the account within a few seconds', r.sv.ver === 2 && r.m.ver === 2 && !r.m.dirty && r.sv.meta.pct === 0.5, r);
    await A.go(BASE + G + '/index.html?lang=en'); await sleep(3500);
    r = await A.run(LIB + `return { tag: (J('${K}') || {}).tag, m: J('lwg:sync')['${G}'], toast: (document.querySelector('.lwgx-toast') || {}).textContent, note: sessionStorage.getItem('lwg:note'), title: document.title };`);
    ok('device A opens the game: it takes the newer progress and loads again', r.tag === 'from-B' && r.m.ver === 2 && !r.m.dirty, r);
    ok('device A says where the progress came from', /updated from your account/i.test(r.toast || ''), r);

    /* opening a game without touching it must not send anything, whatever the game writes while starting */
    await sleep(3500); r = await A.run(LIB + `return (await api('state')).j.games['${G}'].ver;`);
    ok('opening a game without touching it sends nothing', r === 2, r);
    await B.go(BASE + G + '/index.html?lang=zh'); await sleep(3500); r = await B.run(LIB + `return { ver: (await api('state')).j.games['${G}'].ver, tag: (J('${K}') || {}).tag };`);
    ok('the same on device B', r.ver === 2, r);

    /* both change: B first, then A without having looked. A is asked. */
    await B.go(BASE + 'index.html?lang=zh'); await sleep(600); await B.run(LIB + save('B-again', 0.6) + ' await wait(3600);');
    await A.go(BASE + 'index.html?lang=en&x=1'); await sleep(200);
    /* A's page did look when it opened; to make A blind, B saves once more after A has loaded */
    await B.run(LIB + save('B-third', 0.7) + ' await wait(3600);');
    r = await A.run(LIB + save('A-offline', 0.3) + ` await wait(3600); const d = document.querySelector('dialog.lwgx'); return { dlg: !!d, h: d && d.querySelector('h2').textContent, picks: d ? [...d.querySelectorAll('.lwgx-opt')].map(o => o.textContent + (o.classList.contains('on') ? ' [on]' : '')) : [] };`);
    ok('both devices changed: device A is asked which to keep', r.dlg && /Which progress/.test(r.h) && r.picks.length === 2, r);
    ok('the one further along is chosen by default', /Your account70% done.*\[on\]/.test(r.picks[1] || ''), r.picks);
    await A.shot(path.join(DATA, 'ask.png'), false);
    r = await A.run(LIB + `document.querySelector('.lwgx-opt input[value="mine"]').click(); await wait(100); document.getElementById('lwgs-use').click(); await wait(1800); return { dlg: !!document.querySelector('dialog.lwgx'), tag: J('${K}').tag, sv: (await api('state/${G}')).j };`);
    ok('choosing this device sends it to the account', !r.dlg && r.tag === 'A-offline' && JSON.parse(r.sv.data['${K}'.replace(/'/g, '')] || r.sv.data[Object.keys(r.sv.data).find(k => k === 'show-up')]).tag === 'A-offline', r);
    /* and the other way: B is now behind and changes; it chooses the account's copy */
    r = await B.run(LIB + save('B-late', 0.1) + ` await wait(3600); const d = document.querySelector('dialog.lwgx'); if (!d) return { dlg: false }; d.querySelector('.lwgx-opt input[value="theirs"]').click(); await wait(100); document.getElementById('lwgs-use').click(); await wait(1800); return { dlg: true, tag: J('${K}').tag, kept: ((J('lwg:before-sync') || {})['${G}'] || {}).data, m: J('lwg:sync')['${G}'] };`);
    ok('choosing the account takes its copy and keeps the other as a backup', r.dlg && r.tag === 'A-offline' && r.kept && JSON.parse(r.kept['show-up']).tag === 'B-late' && !r.m.dirty, r);
    r = await B.run(LIB + `return (await api('history/${G}')).j.copies.length;`); ok('the account keeps earlier copies', r >= 3, r);

    /* signing out brings the guest progress back on this device; the other device stays signed in */
    await A.run(LIB + `document.getElementById('acct').click(); await wait(250);`); await A.shot(path.join(DATA, 'account.png'), false);
    r = await A.run(LIB + `document.getElementById('lwgs-out').click(); await wait(1500); return { acct: ls('lwg:acct'), m: ls('lwg:sync'), g: ls('lwg:guest'), back: ls('${K}') === ${JSON.stringify(guestA)}, btn: document.getElementById('acct').textContent, me: (await api('me')).j };`);
    ok('signing out on device A brings back what it had as a guest', r.acct === null && r.m === null && r.g === null && r.back && r.btn === 'Sign in' && r.me.user === null, r);
    r = await B.run(LIB + `return (await api('me')).j;`); ok('device B is still signed in', r.user === 'walker', r);
    r = await A.run(LIB + `const n = calls(); ` + save('guest-again', 0.25) + ` await wait(3200); return { more: calls() - n };`);
    ok('device A as a guest again sends nothing', r.more === 0, r);

    /* a third device that already has progress of its own signs in: it is asked once */
    const C = await open(null, { w: 375, h: 760, mobile: true });
    await C.go(BASE + 'index.html?lang=zh'); await sleep(400); await C.run(LIB + save('guest-C', 0.9) + ' await wait(200);'); await signIn(C, 'walker', PW);
    r = await C.run(LIB + `const d = document.querySelector('dialog.lwgx'); return { dlg: !!d, h: d && d.querySelector('h2').textContent, p: d && d.querySelector('p').textContent, on: d ? [...d.querySelectorAll('.lwgx-opt.on')].map(o => o.textContent) : [] };`);
    ok('a device with its own progress is asked once when signing in', r.dlg && /保留哪一份/.test(r.h) && r.on.length === 1 && /这台设备/.test(r.on[0]), r);
    await C.shot(path.join(DATA, 'first.png'), false);
    r = await C.run(LIB + `document.getElementById('lwgs-use').click(); await wait(1800); return { dlg: !!document.querySelector('dialog.lwgx'), sv: JSON.parse((await api('state/${G}')).j.data['show-up']).tag, guest: JSON.parse(J('lwg:guest')['${G}']['show-up']).tag };`);
    ok('its choice is sent, and its guest copy is kept for signing out', !r.dlg && r.sv === 'guest-C' && r.guest === 'guest-C', r);

    /* sign out everywhere from C: B finds out the next time it looks */
    r = await C.run(LIB + `document.getElementById('acct').click(); await wait(250); document.querySelector('details.lwgx-more').open = true; document.getElementById('lwgs-all').click(); await wait(1500); return { acct: ls('lwg:acct'), tag: J('${K}').tag };`);
    ok('signing out everywhere: this device is a guest again', r.acct === null && r.tag === 'guest-C', r);
    await B.go(BASE + G + '/index.html?lang=zh'); await sleep(3000);
    r = await B.run(LIB + `return { a: J('lwg:acct'), toast: (document.querySelector('.lwgx-toast') || {}).textContent, tag: (J('${K}') || {}).tag };`);
    ok('device B learns it was signed out, and keeps its progress', r.a && r.a.ended === true && !!r.tag, r);
    await B.go(BASE + 'index.html?lang=zh'); await sleep(600); r = await B.run(LIB + `return document.getElementById('acct').textContent;`); ok('its home page offers to sign in again', r === '重新登录', r);
    await signIn(B, 'walker', PW); r = await B.run(LIB + `return { a: J('lwg:acct'), btn: document.getElementById('acct').textContent, tag: (J('${K}') || {}).tag, dlg: !!document.querySelector('dialog.lwgx') };`);
    ok('signing in again carries on, with the account\u2019s newer progress', r.a && !r.a.ended && r.btn === 'walker' && r.tag === 'guest-C' && !r.dlg, r);
    for (const c of [A, B, C]) ok('no page errors', c.errors.length === 0, c.errors.slice(0, 3));
    await C.close();
  } catch (e) { fails++; console.log('STOPPED', e && e.stack || e); }
  await A.close(); await B.close(); srv.kill(); if (log.includes('error')) { fails++; console.log('server errors:\n' + log); }
  console.log(fails ? `${fails} problems. Pictures and data left in ${DATA}` : `all good. Pictures in ${DATA}`); process.exit(fails ? 1 : 0);
})();
