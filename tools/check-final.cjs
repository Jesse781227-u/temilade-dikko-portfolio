/* Final pass: type, layout, logos, film, strip drift. */
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9507;
const profile = path.join(os.tmpdir(), 'edge-fin-' + Date.now());
const target = process.argv[2] || 'http://127.0.0.1:4173/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  fs.mkdirSync(profile, { recursive: true });
  const proc = spawn(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars',
    '--autoplay-policy=no-user-gesture-required',
    '--remote-debugging-port=' + PORT, '--user-data-dir=' + profile, '--no-first-run',
    '--no-default-browser-check', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  let list = null;
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`http://127.0.0.1:${PORT}/json/list`); list = await r.json(); if (list.some(t => t.type === 'page')) break; } catch (e) {}
    await sleep(250);
  }
  const page = list.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(); const events = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
    else if (m.method) events.push(m);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const mid = ++id; pending.set(mid, { resolve, reject }); ws.send(JSON.stringify({ id: mid, method, params })); });
  const ev = async (fn, ...args) => {
    const r = await send('Runtime.evaluate', { expression: `(${fn.toString()})(${args.map(a => JSON.stringify(a)).join(',')})`, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable');

  const layout = {};
  for (const w of [1440, 1024, 900, 680, 390]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 700 });
    await send('Page.navigate', { url: target + '?w=' + w });
    await sleep(2300);
    layout[w] = await ev(() => {
      const r = (s) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
      const cs = (s, p) => { const el = document.querySelector(s); return el ? getComputedStyle(el)[p] : null; };
      const imgs = [...document.images];
      return {
        vw: innerWidth,
        overflowX: document.documentElement.scrollWidth - innerWidth,
        docH: document.documentElement.scrollHeight,
        name: r('.hero__name'),
        nameFont: cs('.hero__name', 'fontFamily'),
        nameSize: cs('.hero__name', 'fontSize'),
        portrait: r('.hero__portrait'),
        strip: r('.strip'),
        stripFrame: r('.strip__frame'),
        film: r('.film__frame'),
        sheet: r('.sheet'),
        note: r('.note__text'),
        call: r('.call__tel'),
        fonts: {
          serif: document.fonts.check('16px "Instrument Serif"'),
          archivo: document.fonts.check('16px "Archivo"'),
          plex: document.fonts.check('16px "IBM Plex Mono"')
        },
        logos: [...document.querySelectorAll('.tools__icon img')].map((i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 })),
        brokenImages: imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src')),
        telHrefs: [...document.querySelectorAll('a[href^="tel:"]')].map((a) => a.getAttribute('href')),
        mailtoOrForm: document.querySelectorAll('a[href^="mailto:"], form').length
      };
    });
  }

  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: target });
  await sleep(2300);
  const behaviour = await ev(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const v = document.querySelector('#film');
    document.querySelector('#work').scrollIntoView({ block: 'center' });
    await sleep(400);
    const t0 = getComputedStyle(document.querySelector('#stripTrack')).transform;
    window.scrollBy(0, 240);
    await sleep(400);
    const t1 = getComputedStyle(document.querySelector('#stripTrack')).transform;
    document.querySelector('#filmPlay').click();
    await sleep(1500);
    const playing = !v.paused;
    v.pause();
    document.querySelector('[data-seek="38"]').click();
    await sleep(1000);
    return {
      stripMoved: t0 !== t1, t0, t1,
      playing,
      seeked: Number(v.currentTime.toFixed(1)),
      duration: Number(v.duration.toFixed(1)),
      headerStuck: document.querySelector('#siteHead').classList.contains('is-stuck')
    };
  });

  const errors = events.filter((e) => e.method === 'Runtime.exceptionThrown' || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error'))
    .map((e) => e.method === 'Runtime.exceptionThrown' ? 'EXC: ' + (e.params.exceptionDetails.exception?.description || e.params.exceptionDetails.text) : 'LOG: ' + e.params.entry.text);
  const failed = events.filter((e) => e.method === 'Network.loadingFailed').map((e) => e.params.errorText);

  console.log(JSON.stringify({ layout, behaviour, errors, failed }, null, 1));
  ws.close(); proc.kill(); await sleep(200); process.exit(0);
})().catch((e) => { console.error('CHECK FAIL', e); process.exit(1); });
