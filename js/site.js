{
const S = SITES, N = S.length, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const stage = $('.stage'), crowd = $('.crowd'), spots = $('.spots'), view = $('#view'), frame = $('.frame'), INK = '#0c0c0d', LIGHT = '#e4e4e6';
const ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.500 4H12v6.500"/></svg>';
const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
$('#count').textContent = words[N] || N;

/* ---- build the page from the list in sites.js */
// the line-up: every site's person, with the empty spot for the visitor's brand in the middle. n = place in sites.js, slot(n) = place in the line-up
const P = S.map((s, n) => ({ ...s, n, src: `img/people/${s.slug}.webp` })), M = Math.ceil(N / 2), slot = n => n < M ? n : n + 1;
P.splice(M, 0, { you: 1, name: 'Your brand', short: 'Your brand', img: [828, 1412], src: 'img/people/you.webp', ink: INK });
const mid = (P.length - 1) / 2;
P.forEach((p, i) => {
  const im = p.el = new Image(); im.src = p.src; im.alt = ''; im.width = p.img[0]; im.height = p.img[1]; im.decoding = 'async'; im.draggable = false;
  im.style.left = -p.img[0] / 2 + 'px'; p.z = 20 - Math.round(Math.abs(i - mid) * 2) + (i < mid ? 1 : 0); im.style.zIndex = p.z; crowd.append(im);
  p.x = { v: 0, d: 0, t: 0 }; p.y = { v: 0, d: 0, t: 0 }; p.s = { v: .4, d: 0, t: .4 };
  const a = p.a = document.createElement('a'); if (p.you) a.className = 'you'; a.href = p.you ? '#yours' : '#' + p.slug; a.setAttribute('aria-label', p.you ? 'An empty spot for your brand' : `Open the ${p.name} website`);
  a.innerHTML = `<span><em>${p.you ? '' : 'Open&nbsp;'}</em>${p.short || p.name}</span>`; spots.append(a);
});
const veil = document.createElement('div'); veil.className = 'veil'; veil.style.zIndex = 30; crowd.append(veil);
$('.names ul').innerHTML = S.map(s => `<li><a href="#${s.slug}">${s.name}${ARROW}</a></li>`).join('');
$('.deck').innerHTML = S.map((s, i) => `<article class="card" style="z-index:${i + 1}"><a class="win" href="#${s.slug}" tabindex="-1" aria-hidden="true"><video muted loop playsinline preload="none" poster="video/${s.slug}.jpg" data-src="video/${s.slug}.mp4"></video></a><div class="cap"><div><h3>${s.name}</h3><p>${s.text}</p></div><a class="go" href="#${s.slug}" aria-label="Open the ${s.name} website">Open website</a></div></article>`).join('');
const names = $$('.names li'), cards = $$('.card'), list = $('.list');
/* ---- view counter: the home page, each brand site when it opens, and each request. No cookies. Off without a code */
let count = () => { };
if (/^[a-z0-9-]+$/i.test(window.GOATCOUNTER || '')) {
  const early = [], g = document.createElement('script'); let ready = false;
  const send = v => { try { window.goatcounter.count(v) } catch { } };
  window.goatcounter = { no_onload: true, no_events: true };
  count = (path, title, event = false) => { const v = { path, title, event }; ready ? send(v) : early.push(v) };
  g.async = true; g.src = 'https://gc.zgo.at/count.js'; g.dataset.goatcounter = `https://${GOATCOUNTER}.goatcounter.com/count`;
  g.onload = () => { ready = true; early.splice(0).forEach(send) }; document.head.append(g);
  count('/', 'Home');
}
$$('.em').forEach(a => { a.href = 'mailto:' + CONTACT; a.textContent = CONTACT });
$('#ask').onsubmit = e => {
  e.preventDefault(); const f = new FormData(e.target), v = k => (f.get(k) || '').trim(), more = [v('link') && 'Website or Instagram: ' + v('link'), v('about') && 'What we make: ' + v('about')].filter(Boolean).join('\n');
  const body = ['Hi Esperion,', `I'd like a homepage mockup for ${v('brand')}.`, more, 'Thanks!'].filter(Boolean).join('\n\n');
  count('request-mockup', 'Mockup request opened', true);
  location.href = `mailto:${CONTACT}?subject=${encodeURIComponent('Mockup request: ' + v('brand'))}&body=${encodeURIComponent(body)}`;
  $('#sent').textContent = 'Your email app should be open now, so press send there. If nothing opened, write to the address below.';
};
$('#cp').onclick = async e => { const b = e.target; try { await navigator.clipboard.writeText(CONTACT); b.textContent = 'Copied' } catch { b.textContent = 'Select the address to copy it' } setTimeout(() => b.textContent = 'Copy email', 2500) };

/* ---- where everyone stands. Each person moves on springs, so any move can be interrupted */
let W, H, wall, head, gapX, topY, mode = 'wall', hot = -1, pos = { v: M, d: 0, t: M }, drag = null, px = 0, py = 0, mx = 0, my = 0, off = { v: 0, d: 0, t: 0 }, born = 0, born0 = 0;
const rise = [.02, .13, -.03, .08, .16, .04, .1, -.02, .03, .1, 0, .08];
const jump = o => { o.v = o.t; o.d = 0 };
function measure() {
  W = stage.clientWidth; H = stage.clientHeight; wall = W >= 1024;
  head = wall ? Math.min(H * .158, W * .092) : Math.min(H * .2, W * .36); gapX = wall ? (W - head * 1.45) / (P.length - 1) : Math.min(W * .56, head * 2.1);
  topY = H - head * (wall ? 3.7 : 3.55) - (wall ? 0 : 20);
  P.forEach((p, i) => { p.cx = wall ? head * .725 + i * gapX : W / 2; p.a.style.cssText = wall ? `left:${p.cx - gapX / 2}px;width:${gapX}px;top:${topY - head * .3}px` : `left:15%;width:70%;top:${topY}px;visibility:${i === Math.round(pos.t) ? 'visible' : 'hidden'}` });
  veil.style.setProperty('--m0', topY - head * .25 + 'px'); veil.style.setProperty('--m1', topY + head * .9 + 'px');
  word(cur, true);
}
function aim() {
  const near = Math.round(pos.t);
  P.forEach((p, i) => {
    let x, y, s = head / 300;
    if (mode === 'open') {
      const f = W >= 700 ? p.fit : p.fitPhone, h = H;
      if (i === hot && f) { s = (W >= 700 ? f[0] * h : f[0] * W) / p.img[1]; x = f[2] * W; y = Math.max(f[1] * h, (W < 700 && p.headPhone) || p.head || 0) }
      else { const side = i < hot ? -1 : 1; x = p.cx0 ?? p.cx; x = side < 0 ? Math.min(x, W * .5) - W * .75 : Math.max(x, W * .5) + W * .75; y = topY + head * .4; s *= 1.05 }
    } else if (wall) {
      x = p.cx; y = topY - rise[i % rise.length] * head;
      if (hot >= 0) { if (i === hot) { s *= 1.13; y -= head * .22 } else { const d = i - hot; x += Math.sign(d) * head * .34 / Math.abs(d) ** .8; y += head * .05 } }
      const depth = (p.z - 8) / 12; x -= mx * 16 * depth; y -= my * 7 * depth;
      y = Math.max(y, H - p.img[1] * s + 2);
    } else {
      const d = i - pos.v, k = clamp(1 - Math.abs(d) * .2, .55); s *= k * 1.02; x = W / 2 + d * gapX; y = topY + Math.min(1.4, Math.abs(d)) * head * .32; y = Math.max(y, H - p.img[1] * s + 2);
      p.el.style.zIndex = 60 - Math.round(Math.abs(d) * 10);
    }
    if (born < 1 && performance.now() - born0 < 90 + Math.abs(i - mid) * 75) { y = H + 60 }
    p.x.t = x; p.y.t = y; p.s.t = s;
  });
}
const spring = (o, dt, w) => { const e = o.v - o.t, j = (o.d + w * e) * dt, k = Math.exp(-w * dt); o.v = o.t + (e + j) * k; o.d = (o.d - w * j) * k; if (Math.abs(o.v - o.t) < .0004 && Math.abs(o.d) < .002) { o.v = o.t; o.d = 0; return 0 } return 1 };
let last = 0, raf = 0, awake = true;
function tick(t) {
  raf = 0; const dt = Math.min(.034, (t - last) / 1000 || .016); last = t; let busy = 0;
  if (Math.abs(px - mx) + Math.abs(py - my) > .002) { mx += (px - mx) * (1 - Math.exp(-dt * 6)); my += (py - my) * (1 - Math.exp(-dt * 6)); busy = 1 }
  if (!drag) busy |= spring(pos, dt, 13);
  busy |= spring(off, dt, 9);
  if (born < 1) { busy = 1; if (t - born0 > 1100) born = 1 }
  aim();
  const w = mode === 'open' ? 6.6 : born < 1 || closing ? 6.6 : 11, live = !wall && mode === 'wall';
  P.forEach(p => {
    if (CALM) { jump(p.x); jump(p.y); jump(p.s) }
    else if (live && !closing && born === 1) { p.x.v = p.x.t; p.x.d = 0; busy |= spring(p.y, dt, 20) | spring(p.s, dt, 20) }
    else busy |= spring(p.x, dt, w) | spring(p.y, dt, w) | spring(p.s, dt, w);
    p.el.style.transform = `translate3d(${p.x.v.toFixed(2)}px,${p.y.v.toFixed(2)}px,0) scale(${p.s.v.toFixed(4)})`;
  });
  stage.style.transform = off.v ? `translate3d(0,${off.v.toFixed(1)}px,0)` : '';
  if (busy && awake) wake();
}
const wake = () => { if (!raf && awake) raf = requestAnimationFrame(tick) };

/* ---- the big word behind everyone */
let cur = 'Esperion', bgOn = 0;
const wordEl = $('.word');
let wp = null; // the word on screen now. Only one can stay, however fast the pointer moves
function word(txt, keep) {
  let p = wp;
  if (!p || p.dataset.t !== txt) {
    for (const o of [...wordEl.children]) { if (o.className !== 'in') { if (o.className !== 'gone') o.remove(); continue } o.className = 'gone'; setTimeout(() => o.remove(), 900) }
    p = wp = document.createElement('p'); p.dataset.t = txt; p.innerHTML = [...txt].map((c, i) => `<s style="--i:${i}"><i>${c === ' ' ? '&nbsp;' : c}</i></s>`).join(''); wordEl.append(p);
    if (keep || CALM) p.className = 'in'; else { p.getBoundingClientRect(); requestAnimationFrame(() => requestAnimationFrame(() => { if (p === wp) p.className = 'in' })) }
  } else if (!keep) return;
  cur = txt;
  const n = txt.length, st = n <= 4 ? 125 : n <= 8 ? 112 : 82; p.style.fontStretch = st + '%'; p.style.fontSize = '100px';
  const w = p.offsetWidth, size = Math.min((W - (wall ? 60 : 30)) / w * 100, H * (wall ? .42 : .3)), base = topY + head * .34;
  p.style.fontSize = size + 'px'; p.style.top = Math.max(base - size * .37, (wall ? 74 : 112) + size * .37) + 'px';
}
function scene(p) { // background and colours follow the person you point at
  const bg = p?.bg || LIGHT, a = $$('.bg'); if (bg !== scene.on) { bgOn ^= 1; a[1].style.background = bgOn ? bg : a[1].style.background; if (!bgOn) a[0].style.background = bg; a[1].style.opacity = bgOn; scene.on = bg }
  veil.style.background = bg; stage.style.setProperty('--on', p?.dark ? '#fff' : INK); wordEl.style.color = p?.ink || INK; word(p ? p.name : 'Esperion');
}
function point(i) {
  if (mode !== 'wall' || i === hot) return; if (hot >= 0) { P[hot].a.classList.remove('hot'); const q = P[hot]; clearTimeout(q.zt); q.zt = setTimeout(() => { if (hot !== P.indexOf(q)) q.el.style.zIndex = q.z }, 160) }
  hot = i; clearTimeout(point.t); const p = P[i];
  if (p) { p.a.classList.add('hot'); clearTimeout(p.zt); p.el.style.zIndex = 40; if (!p.you) warm(p.n) } veil.style.opacity = p ? .55 : 0;
  point.t = setTimeout(() => scene(p), p ? 50 : 160); wake();
}
const ready = new Set(); const warm = i => { const s = S[i]; if (!s || ready.has(i) || navigator.connection?.saveData) return; clearTimeout(warm.t); warm.t = setTimeout(() => { if (hot !== slot(i) && active !== i) return; ready.add(i); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = `work/${s.slug}/index.html?v=10`; document.head.append(l) }, 220) };
spots.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && wall) { const a = e.target.closest('a'); if (a) point(P.findIndex(p => p.a === a)) } });
spots.addEventListener('pointerleave', () => { if (wall) point(-1) });
spots.addEventListener('focusin', e => { if (wall && e.target.matches(':focus-visible')) point(P.findIndex(p => p.a === e.target)) });
spots.addEventListener('focusout', () => { if (wall && !spots.matches(':hover')) point(-1) });
stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && wall) { px = e.clientX / W * 2 - 1; py = e.clientY / H * 2 - 1; wake() } });

/* ---- swiping on narrow screens */
function settle(i) { i = clamp(i, 0, P.length - 1); pos.t = i; const p = P[i]; P.forEach((q, j) => q.a.style.visibility = j === i ? 'visible' : 'hidden'); $('#op span').textContent = p.you ? 'Request a mockup' : 'Open ' + (p.short || p.name); $('#pv').style.opacity = i ? 1 : .35; $('#nx').style.opacity = i < P.length - 1 ? 1 : .35; if (settle.on !== i || scene.w !== wall) { settle.on = i; scene(p) } scene.w = wall; wake() }
stage.addEventListener('pointerdown', e => { if (wall || mode !== 'wall' || e.target.closest('.pick,header')) return; drag = { x: e.clientX, p: pos.v, h: [[e.timeStamp, e.clientX]], id: e.pointerId, moved: 0 } });
addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x; if (!drag.moved && Math.abs(dx) < 8) return; if (!drag.moved) { drag.moved = 1; drag.x = e.clientX; try { stage.setPointerCapture(e.pointerId) } catch { } return } let v = drag.p - (e.clientX - drag.x) / gapX; const m = P.length - 1; if (v < 0) v *= .35; if (v > m) v = m + (v - m) * .35; pos.v = v; drag.h.push([e.timeStamp, e.clientX]); if (drag.h.length > 6) drag.h.shift(); wake() });
const drop = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.moved) return; const a = d.h[0], b = d.h.at(-1), v = e.type === 'pointercancel' ? 0 : -(b[1] - a[1]) / Math.max(16, b[0] - a[0]) * 1000 / gapX; pos.d = v; const from = Math.round(d.p); settle(clamp(Math.round(pos.v + v * .16), from - 2, from + 2)); stage.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => stage.removeEventListener('click', stop, true), 60) };
const stop = e => { e.preventDefault(); e.stopPropagation() };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
$('#pv').onclick = () => settle(pos.t - 1); $('#nx').onclick = () => settle(pos.t + 1);
$('#op').onclick = () => { const p = P[pos.t]; p.you ? glide('#yours') : openSite(p.n, 'stage') };

/* ---- scrolling */
let lenis = null; if (!CALM && self.Lenis) { lenis = new Lenis({ duration: 1.1, easing: t => Math.min(1, 1.001 - 2 ** (-10 * t)), smoothWheel: true }); const r = t => { lenis.raf(t); requestAnimationFrame(r) }; requestAnimationFrame(r) }
const glide = (to, now) => { const y = to === '#top' ? 0 : typeof to === 'number' ? to : $(to).getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, now ? { immediate: true, force: true } : { duration: 1.3 }) : scrollTo(0, y) };
let active = -1, listTop = 0, step = 1;
const sizeList = () => { list.style.height = wall ? N * 62 + 100 + 'vh' : ''; const r = list.getBoundingClientRect(); listTop = r.top + scrollY; step = wall ? (list.offsetHeight - innerHeight) / (N - .4) : 1; onScroll() };
const atCard = i => wall ? listTop + (i + .12) * step : cards[i].getBoundingClientRect().top + scrollY - innerHeight * .15;
function play(i) { if (i === active) return; active = i; names.forEach((n, j) => n.classList.toggle('on', j === i)); cards.forEach((c, j) => { const v = $('video', c); if (j === i) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => { }) } else v.pause() }) }
function onScroll() {
  const y = scrollY; if (inside) return;
  const seen = y < H * .98; if (seen !== awake && mode === 'wall') { awake = seen; wake() }
  if (wall) {
    const p = clamp((y - listTop) / step, 0, N - 1), i = Math.floor(p), f = p - i, k = clamp((f - .42) / .5), e = i + k * k * (3 - 2 * k);
    cards.forEach((c, j) => { const d = j - e; c.style.transform = d > 0 ? `translate3d(0,${Math.min(1, d) * 101}%,0)` : `scale(${1 - Math.min(1, -d) * .06})`; c.style.visibility = Math.abs(d) >= 1 ? 'hidden' : 'visible' });
    y > listTop - innerHeight * .8 && y < listTop + list.offsetHeight ? play(Math.round(e)) : play(-1);
  } else { let b = -1, m = innerHeight * .42; cards.forEach((c, j) => { const r = $('.win', c).getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight / 2); if (d < m) { m = d; b = j } }); play(b) }
}
addEventListener('scroll', onScroll, { passive: true });

/* ---- going into a website and coming back out */
let inside = false, now = -1, from = 'stage', closing = false, job = 0, spacer = null, keepY = 0, lastFocus = null;
const wait = ms => new Promise(r => setTimeout(r, ms));
const say = t => { $('#say').textContent = t };
function lift(on, y = 0) { // the line-up becomes the full-screen backdrop
  if (on && !spacer) { spacer = document.createElement('div'); spacer.className = 'gap'; stage.after(spacer); stage.classList.add('top'); off.v = off.t = 0; off.v = y; W = stage.clientWidth; H = stage.clientHeight }
  if (!on && spacer) { spacer.remove(); spacer = null; stage.classList.remove('top', 'off'); off.v = off.t = off.d = 0; stage.style.transform = '' }
}
function load(i, my) {
  const s = S[i], f = document.createElement('iframe'), line = $('.bar i'); f.title = s.name + ' concept website'; f.src = `work/${s.slug}/index.html?v=10`; f.allow = 'autoplay';
  line.className = ''; line.getBoundingClientRect(); line.className = 'go1';
  $('.bar').className = 'bar'; const nx = S[(i + 1) % N]; $('#nt span').innerHTML = `Next<em>: ${nx.short || nx.name}</em>`; $('#nt').setAttribute('aria-label', `Next website: ${nx.name}`); view.setAttribute('aria-label', s.name + ' website');
  frame.append(f); return new Promise(r => { f.onload = () => r(f); setTimeout(() => r(f), 25000) }).then(f => { if (my === job) line.className = 'go2'; return f });
}
async function openSite(i, src, quick) {
  if (i === now && inside) return; const my = ++job, s = S[i]; closing = false; lastFocus = document.activeElement; from = src; now = i; inside = true; play(-1); lenis?.stop(); root.classList.add('shut'); say(`Opening ${s.name}`); count('/' + s.slug, s.name);
  if (location.hash !== '#' + s.slug) history.pushState(null, '', '#' + s.slug);
  view.hidden = false; view.getBoundingClientRect(); view.classList.add('on'); $$('iframe', frame).forEach(f => { f.classList.remove('in'); setTimeout(() => f.remove(), 450) });
  const got = load(i, my);
  if (src === 'card') await grow(i, true);
  else { if (hot >= 0) P[hot].a.classList.remove('hot'); if (!spacer) lift(true, scrollY < H ? -scrollY : H); keepY = 0; mode = 'open'; hot = slot(i); veil.style.opacity = 0; P.forEach(p => { p.el.style.zIndex = p === P[hot] ? 50 : p.z }); scene(P[hot]); awake = true; wake(); await wait(quick || CALM ? 300 : 1050) }
  const f = await got; if (my !== job) return f.remove(); await wait(280); if (my !== job) return f.remove();
  f.classList.add('in'); f.focus({ preventScroll: true }); await wait(650); if (my !== job) return;
  stage.classList.toggle('off', !!spacer); if (spacer) awake = false; $$('.grow').forEach(g => g.remove());
}
function grow(i, out) { // the little screen in the list grows to fill the window, or shrinks back
  const win = $('.win', cards[i]), v = $('video', win), r = win.getBoundingClientRect(), g = document.createElement('div'), c = document.createElement('canvas'), full = { left: '0px', top: '0px', width: innerWidth + 'px', height: innerHeight + 'px', borderRadius: '0px' }, small = { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: '22px' };
  g.className = 'grow'; c.width = 1120; c.height = 700; const x = c.getContext('2d'), put = m => { try { x.drawImage(m, 0, 0, 1120, 700) } catch { } };
  if (v.readyState > 1) put(v); else { const im = new Image(); im.onload = () => put(im); im.src = v.poster }
  g.append(c); $$('.grow').forEach(e => e.remove()); document.body.append(g); Object.assign(g.style, out ? full : small); if (CALM) return Promise.resolve();
  return g.animate(out ? [small, full] : [full, small], { duration: out ? 850 : 700, easing: 'cubic-bezier(.3,0,.1,1)' }).finished.catch(() => { });
}
async function closeSite(hist = true, to) { // to: leave for another part of the page, like the request form
  if (!inside) return; const my = ++job, i = now, f = $$('iframe', frame); say('Back to the portfolio'); if (hist && location.hash) history.pushState(null, '', location.pathname + location.search);
  view.classList.remove('on'); stage.classList.remove('off'); now = -1;
  if (to) {
    awake = true; if (spacer) { lift(false); reset() } measure(); glide(to, true); f.forEach(e => { e.style.transitionDuration = '.4s'; e.classList.remove('in') }); await wait(420); f.forEach(e => e.remove()); $$('.grow').forEach(g => g.remove());
  } else if (from === 'card') {
    inside = false; measure(); sizeList(); glide(atCard(i), true); onScroll(); if (spacer) { lift(false); reset() }
    const back = grow(i, false); f.forEach(e => { e.style.transitionDuration = '.2s'; e.classList.remove('in') }); await back; $$('.grow').forEach(g => g.remove()); f.forEach(e => e.remove());
  } else {
    awake = true; wake(); f.forEach(e => { e.style.transitionDuration = '.4s'; e.classList.remove('in') }); glide(0, true); await wait(CALM ? 60 : 330); f.forEach(e => e.remove()); if (my !== job) return;
    closing = true; reset(slot(i)); await wait(CALM ? 0 : 520); if (my !== job) return; lift(false); measure(); wake(); await wait(500); if (my === job) closing = false;
  }
  if (my !== job) return; inside = false; view.hidden = true; root.classList.remove('shut'); lenis?.start(); onScroll(); if (lastFocus?.isConnected && lastFocus !== document.body && !to) lastFocus.focus({ preventScroll: true });
}
function reset(i) { mode = 'wall'; hot = -1; P.forEach(p => { p.a.classList.remove('hot'); p.el.style.zIndex = p.z }); veil.style.opacity = 0; if (i != null) P[i].el.style.zIndex = 50; setTimeout(() => { if (mode === 'wall' && wall && hot !== i) P[i ?? 0].el.style.zIndex = P[i ?? 0].z }, 700); if (wall) scene(null); else { if (i != null) { pos.v = pos.t = i; pos.d = 0 } settle.on = -1; settle(pos.t) } wake() }
$('#bk').onclick = () => closeSite(); $('#nt').onclick = () => { const i = (now + 1) % N; if (from === 'card') { if (!spacer) lift(true); keepFrom = 'card' } openSite(i, 'stage').then(() => { }); if (keepFrom) { from = keepFrom; keepFrom = null } };
let keepFrom = null;
addEventListener('message', e => { if (!$$('iframe', frame).some(f => f.contentWindow === e.source)) return; if (/^bar-/.test(e.data)) $('.bar').className = 'bar ' + e.data.slice(4); if (e.data === 'esperion-close') closeSite(); if (e.data === 'esperion-request') closeSite(true, '#yours') });
addEventListener('keydown', e => { if (inside) { if (e.key === 'Escape') closeSite() } else if (!wall && scrollY < H / 2) { if (e.key === 'ArrowRight') settle(pos.t + 1); if (e.key === 'ArrowLeft') settle(pos.t - 1) } });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); const h = a.hash.slice(1), i = S.findIndex(s => s.slug === h); if (i >= 0) openSite(i, a.closest('.stage') ? 'stage' : 'card'); else glide(a.hash) });
addEventListener('popstate', () => { const i = S.findIndex(s => s.slug === location.hash.slice(1)); i >= 0 ? openSite(i, 'stage') : closeSite(false) });

/* ---- the empty spot plays film of every site */
{ const v = $('.who video'); let k = 0; const nextUp = () => { v.src = `video/${S[k++ % N].slug}.mp4`; v.play().catch(() => { }) }; v.onended = nextUp; new IntersectionObserver(([e]) => { if (e.isIntersecting && !CALM) v.src ? v.play().catch(() => { }) : nextUp(); else v.pause() }).observe($('.who')) }

/* ---- start */
let sw = 0; const size = () => { const w = innerWidth, was = wall; if (w === sw && !matchMedia('(hover:hover)').matches && was != null) return; sw = w; if (inside && spacer) { W = stage.clientWidth; H = stage.clientHeight; wall = W >= 1024; word(cur, true); wake(); return } if (!wall !== !(W >= 1024)) hot = -1; measure(); sizeList(); if (was != null && was !== wall) reset(); wake() };
addEventListener('resize', size);
const begin = () => {
  born0 = performance.now(); size(); P.forEach(p => { p.x.t = p.cx; aim(); }); aim(); P.forEach(p => { jump(p.x); p.s.v = p.s.t; p.y.v = H + 60; p.y.d = 0 }); if (CALM) born = 1;
  $$('.word p').forEach(e => e.remove()); const k = S.findIndex(s => s.slug === location.hash.slice(1)); wall ? scene(null) : settle(pos.t); wake(); root.classList.add('live');
  if (k >= 0) openSite(k, 'stage', true); else if (/^#(websites|yours)$/.test(location.hash)) glide(location.hash, true);
};
history.scrollRestoration = 'manual';
Promise.race([Promise.all([document.fonts?.load('700 40px Mona')?.catch(() => { }), ...P.map(p => p.el.decode().catch(() => { }))]), wait(3500)]).then(begin);
S.forEach(s => { const m = s.bg.match(/url\((.*?)\)/); if (m) new Image().src = m[1] });
}
