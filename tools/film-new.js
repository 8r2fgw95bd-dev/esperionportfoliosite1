// Films a redesigned site on a fake clock, its own videos included, so slow rendering still gives smooth video.
// node tools/film-new.js slug mockup.html outDir   then: ffmpeg -framerate 24 -i outDir/%04d.jpg -vf scale=1120:700 -c:v libx264 -crf 25 -pix_fmt yuv420p -movflags +faststart video/slug.mp4
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [, , slug, file, out] = process.argv, F = 1000 / 24;
// what happens in each film: hold(n) = n frames, scroll(to, n) = glide to a height, click/drag as a visitor would
const PLAN = {
  sp5der: async a => { await a.hold(40); await a.scroll(1500, 50); await a.scroll(a.top('#shop'), 26); await a.hold(12); await a.scroll(a.top('#tv'), 26); await a.hold(20); await a.scroll(a.top('#fit'), 24); await a.click('#rnd'); await a.hold(34) },
  gap: async a => { await a.hold(46); for (let i = 0; i < 4; i++) { await a.click('#up'); await a.hold(44) } },
  polo: async a => { await a.hold(30); for (let i = 0; i < 5; i++) { await a.click('[data-by="1"]'); await a.hold(40) } },
  uniqlo: async a => { await a.hold(44); await a.scroll(900, 50); await a.hold(20); await a.scroll(1700, 40); await a.hold(10); await a.scroll(0, 26); await a.click('[data-view="c"]'); await a.hold(46) },
  'north-face': async a => { await a.hold(18); await a.scroll(11200, 226, 1) },
  nike: async a => { await a.hold(40); await a.scroll(a.top('#shop'), 260, 1); await a.hold(12) },
  stussy: async a => { await a.hold(38); await a.click('#list button:nth-child(6)'); await a.hold(38); await a.click('#x'); await a.hold(20); await a.click('#tidy'); await a.hold(50); await a.click('[data-go="skate"]'); await a.hold(46); await a.click('[data-go="eight"]'); await a.hold(44) },
  comfrt: async a => { await a.hold(40); await a.scroll(a.top('#am'), 34); await a.hold(12); await a.scroll(a.top('#pm'), 36); await a.hold(12); await a.scroll(a.top('#nap'), 36); await a.hold(12); await a.scroll(a.top('#night'), 30); await a.click('#lamp'); await a.hold(26) }
};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); p.on('pageerror', e => console.log(slug, 'ERR', e.message.slice(0, 200)));
  await p.addInitScript(() => {
    self.__lvl = 4; let t = 1000, id = 1, q = new Map(), T = new Map(); const D = Date.now(), on = new Set(), M = HTMLMediaElement.prototype;
    performance.now = () => t; Date.now = () => D + t;
    requestAnimationFrame = f => { q.set(++id, f); return id }; cancelAnimationFrame = i => q.delete(i);
    setTimeout = (f, ms = 0, ...a) => { T.set(++id, [t + (+ms || 0), f, a, 0]); return id }; clearTimeout = clearInterval = i => T.delete(i); setInterval = (f, ms = 0, ...a) => { T.set(++id, [t + ms, f, a, ms || 16]); return id };
    // videos do not play by themselves: each step moves them on by the same amount as the clock
    M.play = function () { if (!on.has(this)) { on.add(this); this.dispatchEvent(new Event('play')); this.dispatchEvent(new Event('playing')) } return Promise.resolve() }; M.pause = function () { if (on.delete(this)) this.dispatchEvent(new Event('pause')) };
    Object.defineProperty(M, 'paused', { get() { return !on.has(this) } }); Object.defineProperty(M, 'autoplay', { get() { return false }, set() { } });
    const vf = new Map(); if (self.HTMLVideoElement) { HTMLVideoElement.prototype.requestVideoFrameCallback = function (f) { vf.set(this, f); return 1 }; HTMLVideoElement.prototype.cancelVideoFrameCallback = function () { vf.delete(this) } }
    self.__cold = () => [...on].some(v => v.tagName !== 'AUDIO' && v.readyState < 2 && !v.error);
    self.__step = async ms => {
      t += ms; document.getAnimations().forEach(a => { if (a.playState !== 'finished') { a.pause(); a.currentTime = (a.currentTime || 0) + ms } });
      await Promise.all([...on].map(v => { if (v.tagName === 'AUDIO' || !v.duration || v.readyState < 2) return; return new Promise(r => { v.addEventListener('seeked', r, { once: true }); const n = v.currentTime + ms / 1000 * (v.playbackRate || 1); v.currentTime = n >= v.duration ? (v.loop ? n % v.duration : v.duration - .01) : n }) }));
      for (const [v, f] of [...vf]) if (on.has(v)) { vf.delete(v); try { f(t, { mediaTime: v.currentTime }) } catch (e) { } }
      for (const [i, x] of [...T]) if (x[0] <= t) { x[3] ? x[0] = t + x[3] : T.delete(i); try { typeof x[1] === 'function' && x[1](...x[2]) } catch (e) { console.error(e) } }
      const r = [...q.values()]; q.clear(); for (const f of r) try { f(t) } catch (e) { console.error(e) }
    };
  });
  await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(2500);
  for (let i = 0; i < 50; i++) { await p.evaluate(ms => __step(ms), F); if (i % 6 === 0) await p.waitForTimeout(60) }
  let n = 0, y = 0; const T0 = Date.now();
  const frame = async () => { for (let k = 0; k < 40 && await p.evaluate(() => __cold()); k++) await p.waitForTimeout(50); await p.evaluate(ms => __step(ms), F); await p.screenshot({ path: `${out}/${String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88 }) };
  const a = {
    top: s => ({ s }), hold: async k => { for (; k--;) await frame() }, click: s => p.evaluate(s => document.querySelector(s).click(), s),
    scroll: async (to, k, even) => { if (to.s) to = await p.evaluate(s => document.querySelector(s).getBoundingClientRect().top + scrollY, to.s); const y0 = y; for (let i = 1; i <= k; i++) { const u = i / k, e = even ? u : u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; y = y0 + (to - y0) * e; await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await frame() } }
  };
  await PLAN[slug](a); console.log(slug, n, 'frames', ((Date.now() - T0) / 1000).toFixed(0) + 's'); await b.close();
})();
