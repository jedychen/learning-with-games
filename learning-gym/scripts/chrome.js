/* A very small way to drive a headless Chrome from node, with nothing to install: Chrome's own debugging pipe.
   const c = await open(url, { w: 375, h: 760, mobile: true });  await c.run('code that returns a value or a promise');
   await c.shot('out.png');  await c.go(url);  c.errors is every page error so far;  await c.close();
   Chrome is looked for in the usual places; set CHROME to its path if it lives elsewhere. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const PLACES = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
const find = () => PLACES.find(p => fs.existsSync(p));
async function open(url, o = {}) {
  const bin = find(); if (!bin) throw new Error('Chrome was not found: set CHROME to its path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'showup-chrome-'));
  /* the 3D body needs a WebGL context; headless Chrome gives a software one with this flag. GL=0 in the environment leaves it out. */
  const ch = spawn(bin, ['--headless=new', '--disable-gpu', ...(process.env.GL === '0' ? [] : ['--enable-unsafe-swiftshader']), '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files', `--user-data-dir=${dir}`, '--remote-debugging-pipe', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  let id = 0, buf = ''; const wait = new Map(), on = new Map(), errors = [];
  ch.stdio[4].on('data', d => { buf += d.toString('utf8'); let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); if (m.id && wait.has(m.id)) { const [ok, no] = wait.get(m.id); wait.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); } else if (m.method && on.has(m.method)) on.get(m.method)(m.params, m.sessionId); } });
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const n = ++id; wait.set(n, [ok, no]); ch.stdio[3].write(JSON.stringify({ id: n, method, params, ...(sessionId ? { sessionId } : {}) }) + '\0'); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId: S } = await send('Target.attachToTarget', { targetId, flatten: true });
  const cmd = (m, p) => send(m, p, S);
  on.set('Runtime.exceptionThrown', p => errors.push((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text));
  on.set('Runtime.consoleAPICalled', p => { if (p.type === 'error') errors.push('console: ' + p.args.map(a => a.value || a.description).join(' ')); });
  let loaded = null; const done = () => { if (loaded) { loaded(); loaded = null; } }; for (const ev of ['Page.loadEventFired', 'Page.frameStoppedLoading', 'Page.navigatedWithinDocument']) on.set(ev, done);
  /* an alert, confirm or prompt would stop the page for ever: answer it and remember that it came up */
  const boxes = []; on.set('Page.javascriptDialogOpening', p => { boxes.push(`${p.type}: ${String(p.message).slice(0, 120)}`); cmd('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
  await cmd('Page.enable'); await cmd('Runtime.enable');
  const size = (w, h, mobile) => cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: o.scale || (mobile ? 2 : 1), mobile: !!mobile });
  await size(o.w || 1280, o.h || 800, o.mobile);
  if (o.mobile) await cmd('Emulation.setTouchEmulationEnabled', { enabled: true });
  const go = async u => { const p = new Promise(r => { loaded = r; }); await cmd('Page.navigate', { url: u }); await Promise.race([p, new Promise(r => setTimeout(r, 8000))]); await new Promise(r => setTimeout(r, 60)); };
  const reload = async () => { const p = new Promise(r => { loaded = r; }); await cmd('Page.reload'); await Promise.race([p, new Promise(r => setTimeout(r, 8000))]); await new Promise(r => setTimeout(r, 30)); };
  const run = async code => { const r = await cmd('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text); return r.result.value; };
  const shot = async (file, full) => { let clip; if (full) { const m = await cmd('Page.getLayoutMetrics'); clip = { x: 0, y: 0, width: m.cssContentSize.width, height: Math.min(m.cssContentSize.height, 16000), scale: 1 }; } const r = await cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!full, ...(clip ? { clip } : {}) }); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); return file; };
  const close = async () => { try { await send('Browser.close'); } catch (e) { /* already gone */ } try { ch.kill(); } catch (e) { /* already gone */ } try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* in use */ } };
  if (url) await go(url);
  return { go, reload, run, shot, size, close, errors, boxes, cmd };
}
module.exports = { open, find };
