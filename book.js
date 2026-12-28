{
const $ = id => document.getElementById(id), stage = $('stage'), cv = $('book'), g = cv.getContext('2d'), av = $('air'), a = av.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, LAST = 21, ASP = 1.4143;
let W = 0, H = 0, bw = 0, bh = 0, bx = 0, by = 0, dpr = 1, page = 0, fxi = 0, started = false, busy = false, words = false, fill = false;
const mine = {};           // 번호 → 사용자가 넣은 그림(Blob)
const pics = {};           // 번호 → 그릴 수 있는 그림
const spreads = new Map(); // 화면 크기에 맞춘 펼침면

// ---------- 저장 (이 기기 안에만) ----------
const db = new Promise(ok => { try { const r = indexedDB.open('santa-book', 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch (e) { ok(null); } });
const store = async (mode, f) => { const d = await db; if (!d) return null; return new Promise(ok => { try { const t = d.transaction('img', mode), r = f(t.objectStore('img')); t.oncomplete = () => ok(r && r.result !== undefined ? r.result : true); t.onerror = t.onabort = () => ok(null); } catch (e) { ok(null); } }); };

// ---------- 그림 ----------
const decode = blob => new Promise((ok, no) => { const u = URL.createObjectURL(blob), i = new Image(); i.onload = () => { ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('그림을 열 수 없어요')); }; i.src = u; });
const blobs = {};
const inline = u => { if (u instanceof Blob) return u; const d = atob(u.slice(u.indexOf(',') + 1)), q = new Uint8Array(d.length); for (let i = 0; i < d.length; i++) q[i] = d.charCodeAt(i); return new Blob([q], { type: 'image/jpeg' }); };
const base = n => blobs[n] || window.BOOK_IMG && (blobs[n] = Promise.resolve(inline(BOOK_IMG[n]))) || (blobs[n] = fetch(`img/${String(n).padStart(2, '0')}.jpg`).then(r => { if (!r.ok) throw 0; return r.blob(); }).catch(() => { delete blobs[n]; return null; }));
async function pic(n) {
  if (pics[n]) return pics[n];
  let b = mine[n]; if (!b && n >= 0 && n <= 20) b = await base(n);
  const p = b ? await decode(b).catch(() => null) : null; if (p) pics[n] = p;
  for (const k of Object.keys(pics)) if (Math.abs(k - page) > 2 && +k !== n) { URL.revokeObjectURL(pics[k].src); delete pics[k]; }
  return p;
}
function fit(c, im, x, y, w, h, sx = 0, sw = im.width, mode) {
  // 기본: 그림 전체가 보이게 맞추고 가장자리만 아주 조금 다듬습니다. 남는 자리는 같은 그림을 흐리게 깔아 채웁니다. mode 'cover': 잘라서 꽉 채움
  const lo = Math.min(w / sw, h / im.height), hi = Math.max(w / sw, h / im.height), s = mode === 'cover' ? hi : Math.min(hi, lo * 1.06), dw = sw * s, dh = im.height * s, X = x + (w - dw) / 2, Y = y + (h - dh) * (dh > h + 1 ? .3 : .5);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (dw < w - 1 || dh < h - 1) { const z = hi * 1.2; try { c.filter = `blur(${Math.round(w / 40)}px)`; } catch (e) {} c.drawImage(im, sx, 0, sw, im.height, x + (w - sw * z) / 2, y + (h - im.height * z) / 2, sw * z, im.height * z); try { c.filter = 'none'; } catch (e) {} c.fillStyle = 'rgba(10,8,30,.45)'; c.fillRect(x, y, w, h); }
  c.drawImage(im, sx, 0, sw, im.height, X, Y, dw, dh); c.restore(); return [X, Y, dw, dh];
}
function starPath(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, t = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } c.closePath(); }
function cover(c, x, w, h, back) {      // 표지 그림이 없을 때
  const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#8f1c22'); l.addColorStop(1, '#c23a34'); c.fillStyle = l; c.fillRect(x, 0, w, h);
  c.strokeStyle = '#f6c64f'; c.lineWidth = w * .012; c.strokeRect(x + w * .05, w * .05, w * .9, h - w * .1);
  c.textAlign = 'center'; c.fillStyle = '#fff6e3'; const F = s => c.font = `${s}px Jua,"Apple SD Gothic Neo","Noto Sans KR",sans-serif`;
  if (back) { F(w * .12); c.fillText('메리', x + w / 2, h * .44); c.fillText('크리스마스!', x + w / 2, h * .55); c.fillStyle = '#f6c64f'; starPath(c, x + w / 2, h * .28, w * .09); c.fill(); return; }
  c.fillStyle = '#f6c64f'; F(w * .125); c.fillText('산타 성의', x + w / 2, h * .2); c.fillText('비밀 탐험대', x + w / 2, h * .3);
  const T = (tx, tw, th) => { const bt = h * .8; c.fillStyle = '#fff6e3'; c.fillRect(x + w * tx, bt - h * th, w * tw, h * th); c.fillStyle = '#f3dcae'; c.fillRect(x + w * (tx + tw * .68), bt - h * th, w * tw * .32, h * th); c.fillStyle = '#5d1015'; c.beginPath(); c.moveTo(x + w * (tx - .02), bt - h * th); c.lineTo(x + w * (tx + tw / 2), bt - h * (th + .11)); c.lineTo(x + w * (tx + tw + .02), bt - h * th); c.fill(); c.fillStyle = '#f6c64f'; c.beginPath(); c.arc(x + w * (tx + tw / 2), bt - h * th * .72, w * .022, 0, 7); c.fill(); };
  T(.2, .15, .2); T(.65, .15, .2); T(.38, .24, .3); c.fillStyle = '#5d1015'; c.beginPath(); c.arc(x + w / 2, h * .72, w * .07, Math.PI, 0); c.rect(x + w * .43, h * .72, w * .14, h * .08); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + w * .056, h * .82); c.quadraticCurveTo(x + w * .3, h * .74, x + w * .55, h * .81); c.quadraticCurveTo(x + w * .8, h * .85, x + w * .944, h * .78); c.lineTo(x + w * .944, h - w * .056); c.lineTo(x + w * .056, h - w * .056); c.fill();
  c.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(x + w * (.1 + (i * 37 % 80) / 100), h * (.08 + (i * 53 % 66) / 100), w * .006, 0, 7); c.fill(); }
}
async function spread(n) {
  if (n < 0 || n > LAST) return null; if (spreads.has(n)) return spreads.get(n);
  const c = document.createElement('canvas'); c.width = bw; c.height = bh; const k = c.getContext('2d'), h2 = bw / 2, im = await pic(n < LAST ? n : 0), w0 = bw;
  if (c.width !== bw || w0 !== bw) return spread(n);
  if (n === 0) { if (!im) cover(k, h2, h2, bh); else if (im.width > im.height) c.m = fit(k, im, 0, 0, bw, bh, 0, im.width, fill ? 'cover' : 0); else fit(k, im, h2, 0, h2, bh); }
  else if (n === LAST) {                         // 엔딩의 배경: 표지 그림을 흐리고 어둡게
    const l = k.createLinearGradient(0, 0, 0, bh); l.addColorStop(0, '#070a2e'); l.addColorStop(1, '#16246a'); k.fillStyle = l; k.fillRect(0, 0, bw, bh);
    if (im) { try { k.filter = `blur(${Math.round(bw / 110)}px)`; } catch (e) {} const z = Math.max(bw / im.width, bh / im.height) * 1.08; k.globalAlpha = .75; k.drawImage(im, (bw - im.width * z) / 2, (bh - im.height * z) / 2, im.width * z, im.height * z); k.globalAlpha = 1; try { k.filter = 'none'; } catch (e) {} }
    const d = k.createLinearGradient(0, 0, 0, bh); d.addColorStop(0, 'rgba(5,7,40,.82)'); d.addColorStop(.55, 'rgba(8,10,50,.6)'); d.addColorStop(1, 'rgba(10,14,60,.72)'); k.fillStyle = d; k.fillRect(0, 0, bw, bh);
  }
  else { if (im) c.m = fit(k, im, 0, 0, bw, bh, 0, im.width, fill ? 'cover' : 0); else { k.fillStyle = '#fff6e3'; k.fillRect(0, 0, bw, bh); } }
  const sh = (x0, x1, v) => { const l = k.createLinearGradient(x0, 0, x1, 0); l.addColorStop(0, `rgba(40,15,10,${v})`); l.addColorStop(1, 'rgba(40,15,10,0)'); k.fillStyle = l; k.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), bh); };
  if (n > 0 && n < LAST) sh(h2, h2 - bw * .045, .36); if (n < LAST) sh(h2, h2 + bw * .045, .36);
  c.tint = n === LAST ? '#070a2e' : tint(im); spreads.set(n, c);
  for (const key of spreads.keys()) if (Math.abs(key - page) > 2) spreads.delete(key);
  return c;
}
function tint(im) { if (!im) return '#3a1216'; const c = document.createElement('canvas'); c.width = c.height = 1; const k = c.getContext('2d', { willReadFrequently: true }); k.imageSmoothingQuality = 'high'; const t = document.createElement('canvas'); t.width = t.height = 16; t.getContext('2d').drawImage(im, 0, 0, 16, 16); k.drawImage(t, 0, 0, 1, 1); const d = k.getImageData(0, 0, 1, 1).data; return `rgb(${[0, 1, 2].map(i => Math.round(d[i] * .3 + 10)).join()})`; }

// ---------- 책장 ----------
function stack(n, L, Rr) { if (!bx) return;                    // 남은 종이 두께
  const e = Math.max(1, bw * .0016), l = Math.min(6, Math.ceil(n / 3.5)), r = Math.min(6, Math.ceil((LAST - n) / 3.5));
  g.fillStyle = 'rgba(0,0,0,.28)'; const lx = L ? bx - l * e : bx + bw / 2, rx = Rr ? bx + bw + r * e : bx + bw / 2; g.fillRect(lx + e * 3, by + e * 5, rx - lx, bh + e * 2);
  if (L) for (let i = l; i > 0; i--) { g.fillStyle = i % 2 ? '#e8d7b6' : '#fbefd5'; g.fillRect(bx - i * e, by + i * e * .5, e * 2, bh); }
  if (Rr) for (let i = r; i > 0; i--) { g.fillStyle = i % 2 ? '#e8d7b6' : '#fbefd5'; g.fillRect(bx + bw + (i - 2) * e, by + i * e * .5, e * 2, bh); }
}
function draw(A, B, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  const h2 = bw / 2, cx = bx + h2, cy = by + bh / 2, n = t < .5 ? page0 : page0 + 1; stack(n, page0 > 0 || t >= 1, B ? page0 + 1 < LAST || t < 1 : page0 < LAST);
  if (!B || t <= 0) { g.drawImage(A, bx, by); return; } if (t >= 1) { g.drawImage(B, bx, by); return; }
  g.drawImage(A, 0, 0, h2, bh, bx, by, h2, bh); g.drawImage(B, h2, 0, h2, bh, cx, by, h2, bh);
  const N = 56, ph = Math.PI * t, bend = Math.sin(Math.PI * t) * 1.25, D = 7.5, P = [[0, 0]], S = []; let x = 0, z = 0;
  for (let i = 0; i < N; i++) { const th = Math.min(Math.PI, Math.max(0, ph + bend * ((i + .5) / N - .42))); x += Math.cos(th) / N; z += Math.sin(th) / N; P.push([x, z]); S.push(th); }
  // 바닥 그림자
  const sx = P[N][0] * h2, sa = .34 * Math.sin(Math.PI * t); const sg = g.createLinearGradient(cx, 0, cx + (sx || 1) * 1.25, 0); sg.addColorStop(0, `rgba(20,8,5,${sa})`); sg.addColorStop(.75, `rgba(20,8,5,${sa * .7})`); sg.addColorStop(1, 'rgba(20,8,5,0)'); g.fillStyle = sg; g.fillRect(sx > 0 ? cx : Math.max(bx, cx + sx * 1.25), by, Math.min(h2, Math.abs(sx) * 1.25), bh);
  const q = P.map(([x, z]) => { const s = D / (D - z); return [cx + x * s * h2, s]; });
  [...Array(N).keys()].sort((i, j) => (P[i][1] + P[i + 1][1]) - (P[j][1] + P[j + 1][1])).forEach(i => {
    const x0 = Math.round(q[i][0]), x1 = Math.round(q[i + 1][0]), w = Math.abs(x1 - x0); if (!w) return;
    const s = (q[i][1] + q[i + 1][1]) / 2, front = x1 > x0, hh = bh * s, l = Math.min(x0, x1), u = i / N, sw = h2 / N;
    if (front) g.drawImage(A, h2 + u * h2, 0, sw, bh, l, cy - hh / 2, w, hh); else g.drawImage(B, h2 - (u + 1 / N) * h2, 0, sw, bh, l, cy - hh / 2, w, hh);
    const d = front ? .5 * (1 - Math.cos(S[i])) : .42 * (1 + Math.cos(S[i])); g.fillStyle = `rgba(35,14,8,${Math.min(.5, d).toFixed(3)})`; g.fillRect(l, cy - hh / 2, w, hh);
    const hl = Math.max(0, 1 - Math.abs(S[i] - (front ? .55 : 2.35)) * 3.2) * .22 * Math.sin(Math.PI * t); if (hl > .01) { g.fillStyle = `rgba(255,250,235,${hl.toFixed(3)})`; g.fillRect(l, cy - hh / 2, w, hh); }
  });
}
let page0 = 0, FL = null;
async function begin(dir) {
  const to = page + dir; if (busy || to < 0 || to > LAST) return false; busy = true; nstop(); EndPage.show(false);
  const [x, y] = await Promise.all([spread(page), spread(to)]);
  page0 = Math.min(page, to); FL = { dir, A: dir > 0 ? x : y, B: dir > 0 ? y : x, t: dir > 0 ? 0 : 1, snd: false }; return true;
}
function run(target, ms) {
  const f = FL, s = f.t, t0 = performance.now(), len = Math.max(180, ms * Math.abs(target - s)); if (Math.abs(target - s) > .4 && !f.snd) { f.snd = true; Sound.play('page'); }
  return new Promise(ok => { const go = n => { const k = Math.min(1, (n - t0) / len), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; f.t = s + (target - s) * e; draw(f.A, f.B, f.t); k < 1 ? requestAnimationFrame(go) : ok(); }; requestAnimationFrame(go); });
}
async function finish(done) {
  const f = FL; await run(done ? (f.dir > 0 ? 1 : 0) : (f.dir > 0 ? 0 : 1), 950);
  if (done) { page += f.dir; arrive(f.dir > 0); } else nplay(); FL = null; busy = false; page0 = page; await still();
}
const special = dir => { const e = dir > 0 && page < LAST && SCENES[page + 1].enter; return e && !calm && SP[e[0]] ? e : null; };
async function turn(dir) {
  if (window.__tn) __tn.push([page, dir]);
  const en = special(dir); if (!en) { if (await begin(dir)) await finish(true); return; }
  if (busy) return; busy = true; nstop(); const to = page + 1, [A, B] = await Promise.all([spread(page), spread(to)]);
  await SP[en[0]](A, B, to, en); page = page0 = to; busy = false; arrive(true, true); await still(); glOff();
}
const play = (ms, f) => new Promise(ok => { const t0 = performance.now(), go = n => { const k = Math.min(1, (n - t0) / ms); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); f(k); k < 1 ? requestAnimationFrame(go) : ok(); }; requestAnimationFrame(go); });
const ez = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
function twirl(im, cx, cy, amt, zoom) {          // 가운데로 갈수록 더 많이 도는 소용돌이
  const n = 14, m = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  for (let k = n; k >= 1; k--) { const u = 1 - k / n, z = 1 + (zoom - 1) * u; g.save(); g.beginPath(); g.arc(cx, cy, m * k / n + 1, 0, 7); g.clip(); g.translate(cx, cy); g.rotate(amt * (.12 + u * u)); g.scale(z, z); g.translate(-cx, -cy); g.drawImage(im, bx, by); g.restore(); }
}
const SWC = ['#f6c64f', '#c9a6ff', '#8fd3ff', '#fff'];
const SP2 = {
  async warp(A, B, to) {                          // 별빛 소용돌이로 빨려 들어가 다른 세상으로
    Sound.play('warp'); const ax = bx + bw * .73, ay = by + bh * .33, zx = bx + bw * .17, zy = by + bh * .16; let mid = false;
    for (let i = 0; i < 150; i++) bits.push({ k: 'sw', cx: ax, cy: ay, r: R(.15, .95) * W, th: R(0, 7), l: R(1, 1.5), c: SWC[i % 4], s: R(2, 7) });
    await play(2800, k => {
      if (k < .5) { const p = k / .5; twirl(A, ax, ay, p * p * 9, 1 - .6 * p * p); g.fillStyle = `rgba(24,10,70,${(p * .85).toFixed(3)})`; g.fillRect(0, 0, W, H); return; }
      if (!mid) { mid = true; flash('on'); setMood(SCENES[to].mood); airs = SCENES[to].air; for (let i = 0; i < 150; i++) bits.push({ k: 'sw', cx: zx, cy: zy, out: 1, r: R(0, .06) * W, th: R(0, 7), l: R(.9, 1.5), c: SWC[i % 4], s: R(2, 7) }); }
      const e = 1 - (1 - (k - .5) / .5) ** 2; twirl(B, zx, zy, -(1 - e) * 8, 1 + .7 * (1 - e)); g.fillStyle = `rgba(24,10,70,${((1 - e) * .75).toFixed(3)})`; g.fillRect(0, 0, W, H);
    });
  },
  async rise(A, B, to, en) {                      // 위로 올라가기
    Sound.play(en[1]); await play(1600, k => { const e = Math.round(ez(k) * H); g.drawImage(A, bx, by + e); g.drawImage(B, bx, by - H + e); });
  },
  async iris(A, B, to, en, col = '14,6,10') {     // 어두워졌다가 동그랗게 열리기
    Sound.play(en[1]); const cx = W / 2, cy = H / 2, m = Math.hypot(cx, cy) * 1.05; let mid = false;
    await play(2200, k => {
      if (k < .4) { g.drawImage(A, bx, by); g.fillStyle = `rgba(${col},${Math.min(1, k / .34).toFixed(3)})`; g.fillRect(0, 0, W, H); return; }
      if (!mid) { mid = true; setMood(SCENES[to].mood); airs = SCENES[to].air; }
      const r = Math.max(2, ez((k - .4) / .6) * m), l = g.createRadialGradient(cx, cy, r * .7, cx, cy, r); l.addColorStop(0, `rgba(${col},0)`); l.addColorStop(1, `rgba(${col},1)`);
      g.drawImage(B, bx, by); g.fillStyle = l; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.fillStyle = `rgb(${col})`; g.beginPath(); g.rect(0, 0, W, H); g.arc(cx, cy, r - 1, 0, 7); g.fill('evenodd');
    });
  },
  glow(A, B, to, en) { return SP2.iris(A, B, to, en, '255,226,150'); }   // 금빛으로 열리기
};
async function still() { const n = page, s = await spread(n); if (busy || n !== page) return; page0 = page; draw(s, null, 0); document.body.style.backgroundColor = s.tint; for (const k of [n + 1, n - 1]) spread(k); }
async function jump(n) { if (busy) return; nstop(); page = n; arrive(); await still(); }
const TENSE = ['chase', 'hurry', 'tower', 'hush', 'monster', 'creep', 'fall'], WARM = ['gift', 'joy', 'happy', 'tidy', 'sleigh', 'end'];
function setMood(m) { Sound.scene(MOODS[m]); stage.dataset.m = TENSE.includes(m) ? 'tense' : WARM.includes(m) ? 'warm' : ''; }
function arrive(fwd, shown) {
  const S = SCENES[page]; fxi = 0; dots(); setMood(S.mood); EndPage.show(page === LAST); airs = S.air; if (started) $('start').hidden = page > 0;
  if (fwd && S.enter && !shown) { const q = [].concat(S.enter[1] || []); q.forEach((x, i) => setTimeout(() => Sound.play(x), i * 700)); vis(S.enter[2]); }
  nplay();
}
// ---------- 빛과 렌즈 효과 (WebGL). 그림 자체를 휘고, 밀고 들어가고, 빛을 비춥니다 ----------
const glc = $('gl'), GU = {}; let gl = null, glTok = 0;
const TINT = { gold: [1, .85, .5], ice: [.8, .92, 1], white: [1, 1, 1], warm: [1, .9, .72], red: [1, .5, .35] };
const MODE = { warp: 0, door: 1, spot: 2, pan: 3, glint: 4, ripple: 5, quake: 6, rays: 7, swirl: 8, dim: 9, bloom: 10, walk: 11, focus: 12, solve: 13, match: 14 };
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x+1.,1.-a.y)*.5;gl_Position=vec4(a,0.,1.);}';
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D A,B;uniform float p,t,asp,mode,amt;uniform vec2 c,c2;uniform vec3 tint;varying vec2 v;vec2 sh;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
vec2 rot(vec2 d,float a){float s=sin(a),k=cos(a);return vec2(d.x*k-d.y*s,d.x*s+d.y*k);}
// 한 점을 중심으로 비틀고(tw), 당기고(zoom), 번지게(blur) 읽습니다. 색이 살짝 갈라져 렌즈처럼 보입니다.
vec3 lens(sampler2D T,vec2 ce,float tw,float zoom,float blur){
  vec2 d=(v+sh-ce)*vec2(asp,1.);float a=tw*exp(-length(d)*2.4),j=h(v*917.+t);vec3 col=vec3(0.);
  for(int i=0;i<12;i++){float k=(float(i)+j)/12.,s=1.+blur*(k-.5);vec2 u=abs(ce+rot(d,a*(1.+blur*(k-.5)*.08))*zoom*s/vec2(asp,1.));u=1.-abs(1.-u);
    col+=texture2D(T,u).rgb*vec3(1.3-k*.6,1.,.7+k*.6);}
  return col/12.;}
void main(){
  sh=vec2(0.);vec2 d=(v-c)*vec2(asp,1.),d2=(v-c2)*vec2(asp,1.);float r=length(d),r2=length(d2),ang=atan(d.y,d.x);
  float env=smoothstep(0.,.25,p)*(1.-smoothstep(.6,1.,p));vec3 col,sp=vec3(.04,.02,.16),wh=vec3(1.,.97,1.);
  if(mode<.5){                       // 소용돌이로 빨려 들어갔다가 다른 곳에서 풀려나옴
    if(p<.5){float q=p*2.,e=q*q;col=lens(A,c,e*16.,1.+e*2.2,e*.7);
      float st=pow(n(vec2(ang*30.,r*4.+t*5.)),9.)*e*2.;
      col=mix(col,sp,e*.8)+vec3(.75,.7,1.)*st+vec3(.9,.8,1.)*exp(-r*r*30./(.05+e*e))*e*1.1;col=mix(col,wh,smoothstep(.8,1.,q));}
    else{float q=p*2.-1.,i=(1.-q)*(1.-q);col=lens(B,c2,-i*14.,1.-i*.75,i*.6);
      col=mix(col,sp,i*.5)+vec3(.9,.8,1.)*exp(-r2*r2*14.)*i;col=mix(col,wh,1.-smoothstep(0.,.3,q));}
  }else if(mode<1.5){                // 빛나는 문 안으로 밀고 들어감
    vec3 li=mix(tint,vec3(1.),.6);
    if(p<.5){float q=p*2.,e=q*q*(3.-2.*q),ray=.6+.4*n(vec2(ang*9.,t*.7));col=lens(A,c,0.,1.-e*.6,e*.4);
      col+=tint*(exp(-r*(5.-4.2*e))*(.25+e*1.5)+ray*exp(-r*3.)*e*.6);col=mix(col,li,smoothstep(.62,1.,q));}
    else{float q=p*2.-1.,i=(1.-q)*(1.-q);col=mix(lens(B,c2,0.,1.-i*.2,i*.25),li,i);}
  }else if(mode<2.5){                // 어둠 속에서 불빛이 번지듯 드러남
    if(p<.4){float q=p/.4,R=1.5*(1.-q);col=lens(A,c,0.,1.-q*.06,0.)*(1.-smoothstep(R-.35,R,r))*(1.-q*.5);}
    else{float q=(p-.4)/.6,e=q*q*(3.-2.*q),R=e*2.+(n(vec2(atan(d2.y,d2.x)*2.5,t*.8))-.5)*.1*(1.-e);
      col=lens(B,c2,0.,1.-(1.-e)*.07,0.)*((1.-smoothstep(R-.5,R,r2))*.97+.03*e);}
  }else if(mode<3.5){                // 위로 올라감
    float e=p*p*(3.-2.*p),bl=sin(3.14159*p)*.05,j=h(v*917.+t);col=vec3(0.);
    for(int i=0;i<8;i++){float y=v.y-e+((float(i)+j)/8.-.5)*bl;col+=y<0.?texture2D(B,vec2(v.x,y+1.)).rgb:texture2D(A,vec2(v.x,min(y,1.))).rgb;}col/=8.;
  }else if(mode<4.5){                // 반짝이는 빛
    float e=exp(-p*4.5)*smoothstep(0.,.06,p),s=exp(-abs(d.x)*70.)*exp(-abs(d.y)*5.)+exp(-abs(d.y)*70.)*exp(-abs(d.x)*5.);
    col=texture2D(A,v).rgb*(1.+e*.2*amt)+tint*(exp(-r*10.)*1.5+s*1.2+exp(-r*2.5)*.25)*e*amt;
  }else if(mode<5.5){                // 퍼져 나가는 울림
    float R=p*1.5,gk=exp(-(r-R)*(r-R)/.0081)*(1.-p);
    col=texture2D(A,v+normalize(d+1e-5)/vec2(asp,1.)*sin((r-R)*45.)*gk*.018).rgb+tint*gk*.22;
  }else if(mode<6.5){                // 묵직한 흔들림
    float s=sin(3.14159*p);vec2 o=(vec2(n(vec2(t*26.,3.)),n(vec2(7.,t*26.)))-.5)*.016*s*amt;
    col=texture2D(A,clamp((v-.5)*(1.-.03*s)+.5+o,0.,1.)).rgb*(1.-s*.1*amt);
  }else if(mode<7.5){                // 문틈으로 쏟아지는 빛
    float ray=.55+.45*n(vec2(ang*10.,t*.8));col=lens(A,c,0.,1.-env*.04,0.)+tint*(exp(-r*4.5)*1.1+ray*exp(-r*2.2)*.7)*env*amt;
  }else if(mode<8.5){                // 그 자리에서 열리는 소용돌이
    float e=sin(3.14159*p);col=lens(A,c,e*6.,1.+e*.15,e*.3)+vec3(.8,.7,1.)*exp(-r*r*40./(.05+e))*e*.9;
  }else if(mode<9.5){                // 꺼져 가는 불빛
    col=texture2D(A,v).rgb*(1.-env*(.45+.2*sin(p*20.))*smoothstep(.2,1.,length(v-.5)*1.7+.3));
  }else if(mode<10.5){float e=sin(3.14159*p);col=mix(lens(A,vec2(.5),0.,1.-e*.05,e*.3),vec3(1.),e*e);   // 하얗게 번졌다 돌아옴
  }else if(mode<11.5){               // 걷거나 달려서 그쪽으로 다가가며 다음 장면으로 (amt = 걸음 수, 0이면 부드럽게)
    float e=p*p*(3.-2.*p),k=smoothstep(.45,.92,p),on=step(.5,amt)*(1.-smoothstep(.55,.95,p));
    sh=vec2(sin(p*3.14159*amt)*.005,abs(sin(p*3.14159*amt))*.022-.011)*on;vec3 a=lens(A,c,0.,1.-e*(.28+.2*step(.5,amt)),e*.22);
    sh=vec2(0.);col=mix(a,lens(B,c2,0.,1.-(1.-e)*.12,(1.-e)*.14),k)*(1.-.12*sin(3.14159*p));
  }else if(mode<12.5){               // 한 곳에 눈이 가게: 천천히 다가가고 주변은 어둡게
    float e=smoothstep(0.,.22,p)*(1.-smoothstep(.78,1.,p));col=lens(A,c,0.,1.-e*.2*amt,0.)*(1.-e*.5*smoothstep(.2,.75,r))+tint*.07*e*(1.-smoothstep(0.,.35,r));
  }else if(mode<13.5){               // 문제를 푼 자리: 강한 빛이 터지고 그쪽으로 다가감
    float e=smoothstep(0.,.1,p)*(1.-smoothstep(.72,1.,p)),fl=exp(-p*5.5)*smoothstep(0.,.03,p),R=p*1.4,ring=exp(-(r-R)*(r-R)/.003)*(1.-p);
    float ray=.45+.55*n(vec2(ang*12.,t*1.3)),s=exp(-abs(d.x)*55.)*exp(-abs(d.y)*4.)+exp(-abs(d.y)*55.)*exp(-abs(d.x)*4.);
    col=lens(A,c,0.,1.-e*.24,fl*.1)*(1.-e*.6*smoothstep(.16,.7,r));
    col+=mix(tint,vec3(1.),.35)*((exp(-r*12.)*1.9+s*1.3)*fl+(exp(-r*8.)*.45+ray*exp(-r*4.)*.5)*(fl+e*.4)+ring*.4);
  }else{                             // 해결할 물건으로 다가가 화면 가운데에 놓고, 다음 장면의 같은 물건에서 다시 물러남
    vec2 ctr=vec2(.5,.47);float q=p<.5?p*2.:(1.-p)*2.,e=q*q*(3.-2.*q),z=1.-e*.62,k=smoothstep(.43,.57,p);
    vec2 pa=mix(c,ctr,e),pb=mix(c2,ctr,e),pm=mix(pa,pb,k);float rr=length((v-pm)*vec2(asp,1.));
    sh=c-pa;vec3 a=lens(A,c,0.,z,e*.05);sh=c2-pb;vec3 b=lens(B,c2,0.,z,e*.05);sh=vec2(0.);
    col=mix(a,b,k)*(1.-e*.5*smoothstep(.2,.8,rr))+tint*.3*exp(-rr*5.)*sin(3.14159*smoothstep(.38,.62,p));}
  gl_FragColor=vec4(col,1.);}`;
function glInit() {
  try {
    gl = glc.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return;
    const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    for (const k of ['A', 'B', 'p', 't', 'asp', 'mode', 'amt', 'c', 'c2', 'tint']) GU[k] = gl.getUniformLocation(p, k);
    for (const i of [0, 1]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); }
    gl.uniform1i(GU.A, 0); gl.uniform1i(GU.B, 1); glc.addEventListener('webglcontextlost', () => { gl = null; glc.hidden = true; });
  } catch (e) { gl = null; window.__glerr = String(e && e.message || e); }
}
let glq = 1; window.bookQuality = () => glq; window.bookPage = () => page;
function shade(name, ms, A, B, o = {}) {       // 실행하지 못하면 null
  if (!gl || gl.isContextLost() || calm) return null;
  const tok = ++glTok, t0 = performance.now(), gw = Math.round(bw * glq), gh = Math.round(bh * glq); let fr = 0; if (glc.width !== gw || glc.height !== gh) { glc.width = gw; glc.height = gh; }
  Object.assign(glc.style, { left: bx / dpr + 'px', top: by / dpr + 'px', width: bw / dpr + 'px', height: bh / dpr + 'px' }); gl.viewport(0, 0, gw, gh);
  gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, A); if (B) { gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, B); }
  gl.uniform1f(GU.mode, MODE[name]); gl.uniform1f(GU.asp, bw / bh); gl.uniform1f(GU.amt, o.amt ?? 1); gl.uniform2fv(GU.c, o.c || [.5, .5]); gl.uniform2fv(GU.c2, o.c2 || [.5, .5]); gl.uniform3fv(GU.tint, TINT[o.tint] || TINT.white);
  return new Promise(ok => { const go = n => { if (tok !== glTok || !gl) return ok(false); const k = Math.min(1, Math.max(0, (n - t0) / ms)); gl.uniform1f(GU.p, k); gl.uniform1f(GU.t, (n - t0) / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); glc.hidden = false; if (o.mid && k >= .5) { o.mid(); o.mid = null; } fr++; if (k < 1) return requestAnimationFrame(go); const per = (n - t0) / Math.max(1, fr - 1); if (fr > 12 && per > 30 && glq > .5) glq = glq > .8 ? .7 : .5; ok(true); }; requestAnimationFrame(go); });
}
const glOff = () => { glTok++; glc.hidden = true; };
const pt = (sp, at) => { at = at || [.5, .45]; const m = sp && sp.m; return m ? [(m[0] + at[0] * m[2]) / bw, (m[1] + at[1] * m[3]) / bh] : at; };
const SPEC = { warp: ['warp', 3200, 'warp'], door: ['door', 2600, 'glow'], spot: ['spot', 2800, 'iris'], pan: ['pan', 1800, 'rise'], walk: ['walk', 3000, 'glow', 4], run: ['walk', 2000, 'glow', 7], dolly: ['walk', 1900, 'glow', 0], match: ['match', 3800, 'glow'] };   // [효과, 길이, WebGL이 안 될 때 대신 쓸 것]
const SP = {};
for (const k in SPEC) SP[k] = async (A, B, to, en) => {
  const [nm, ms, fb, amt] = SPEC[k], snd = [].concat(en[1] || []), run = shade(nm, ms, A, B, { c: pt(A, en[3]), c2: pt(B, en[4]), tint: en[5], amt, mid: () => { setMood(SCENES[to].mood); airs = SCENES[to].air; if (snd[1]) Sound.play(snd[1]); if (snd[2]) setTimeout(() => Sound.play(snd[2]), 950); } });
  if (!run) { snd.slice(1).forEach((x, i) => setTimeout(() => Sound.play(x), 900 + i * 950)); return SP2[fb](A, B, to, [en[0], snd[0], en[2]]); }
  Sound.play(k === 'warp' ? 'warp' : snd[0]); if (en[2]) setTimeout(() => vis(en[2]), ms * .55); await run;
};
function dots() { $('dots').innerHTML = started ? SCENES[page].fx.map((_, i) => `<i class="${i < fxi ? '' : 'on'}"></i>`).join('') : ''; }

// ---------- 톡 효과 ----------
const retrig = (e, c) => { e.className = ''; void e.offsetWidth; e.className = c; };
function effect(x, y) {
  if (page === LAST) { EndPage.tap(x ?? W / 2, y ?? H * .3); return; }
  const L = SCENES[page].fx; if (!L.length) return; if (fxi >= L.length) fxi = 0; const [, w, s, v, mood, at] = L[fxi++]; dots(); Sound.play(s); if (window.__fx) __fx.push([page, w, $('line').textContent.slice(0, 14)]);
  if (mood) setTimeout(() => setMood(mood), v === 'swirl' ? 1500 : 60); const tintName = L[fxi - 1][6];
  if (words) { const d = $('word'); d.textContent = w; d.style.fontSize = w.length > 6 ? 'clamp(36px,8.5vmin,100px)' : ''; setTimeout(() => retrig(d, 'on'), v === 'swirl' ? 1450 : 0); }
  vis(v, at, tintName);
}
function vis(v, at, tn) {                           // 화면 효과. 빛은 그림 속 at 자리에서 시작합니다
  if (!v || v === 'none' || calm) return; const pg = page;
  spread(pg).then(sp => {
    if (pg !== page || busy) return; const u = pt(sp, at || SCENES[pg].at), X = bx + u[0] * bw, Y = by + u[1] * bh, ok = gl && pg < LAST && (pg > 0 || !!sp.m);
    const lens = (name, ms, o) => { const run = ok && shade(name, ms, sp, null, { c: u, ...o }); if (run) run.then(d => { if (d) glc.hidden = true; }); return !!run; };
    const each = (n, f) => { for (let i = 0; i < n; i++) bits.push(f(i)); };
    const bokeh = n => each(n, () => ({ x: X + R(-.22, .22) * W, y: Y + R(-.08, .28) * H, vx: R(-.4, .4), vy: R(-1.6, -.4), l: R(2, 3.6), s: R(8, 26), c: 'g', al: .5 }));
    const sparks = n => each(n, () => { const t = R(0, 7), q = R(1, 7); return { x: X, y: Y, vx: Math.cos(t) * q, vy: Math.sin(t) * q, l: R(.6, 1.3), s: R(3, 8), c: 'g', dr: .94, g: .03 }; });
    if (v === 'burst') { lens('glint', 1500, { tint: 'gold' }); sparks(14); }
    if (v === 'pop1') { lens('glint', 900, { tint: 'gold', amt: .6 }); sparks(6); }
    if (v === 'rays') { lens('rays', 3200, { tint: 'gold', amt: .55 }); bokeh(16); }
    if (v === 'confetti') { lens('rays', 2800, { tint: 'warm', amt: .32 }); bokeh(34); }
    if (v === 'stars') bokeh(40);
    if (v === 'swirl' && !lens('swirl', 2600)) each(90, i => ({ k: 'sw', cx: X, cy: Y, r: R(.1, .6) * W, th: R(0, 7), l: 1.7, c: 'g', s: R(3, 9) }));
    if (v === 'puff') { lens('quake', 700, { amt: .5 }); each(30, () => ({ x: X + R(-70, 70) * dpr, y: Y, vx: R(-2.5, 2.5), vy: R(-2.6, .2), l: 1.4, s: R(14, 40), c: 'w', gr: .6, al: .4, dr: .96 })); }
    if (v === 'sand') each(140, () => ({ x: X + R(-8, 8) * dpr, y: Y + R(-60, 60) * dpr, vx: R(-.2, .2), vy: R(.6, 2.6), l: R(1, 2.4), s: R(1.5, 3), c: 'g', g: .05 }));
    if (v === 'windy') each(90, () => ({ x: R(-W * .5, 0), y: R(0, H), vx: R(14, 26), vy: R(-1, 1), l: 2.4, s: R(3, 9), c: 'w', al: .7 }));
    if (v === 'ring') lens('ripple', 2400, { tint: 'gold' }) || flash('on');
    if (v === 'focus') lens('focus', 3800, { tint: 'warm' });
    if (v === 'solve') { lens('solve', 3800, { tint: tn || 'gold' }); sparks(22); bokeh(10); }
    if (v === 'white') lens('bloom', 2600) || flash('white');
    if (v === 'dim') lens('dim', 2000) || flash('dim');
    if (/^shake/.test(v) && !lens('quake', v === 'shake' ? 2000 : 1000, { amt: v === 'shake' ? 1 : .55 })) { stage.classList.remove('shake', 'shake2'); void stage.offsetWidth; stage.classList.add(v); setTimeout(() => stage.classList.remove(v), 1500); }
  });
}
const flash = c => { if (!calm) retrig($('flash'), c); };
const R = (p, q) => p + Math.random() * (q - p);
function burst(x, y, n) { return; for (let i = 0; i < n; i++) { const t = R(0, 7), v = R(2, 13); bits.push({ k: 's', x, y, vx: Math.cos(t) * v, vy: Math.sin(t) * v, l: R(.7, 1.5), s: R(5, 15), th: R(0, 7), c: i % 3 ? '#f6c64f' : '#fff' }); } }

// ---------- 눈과 반짝임 ----------
let bits = [], fl = [], airs = 'snow', last = 0;
for (let i = 0; i < 80; i++) fl.push({ x: Math.random(), y: Math.random(), z: R(.4, 1), p: R(0, 7) });
const soft = c0 => { const s = document.createElement('canvas'); s.width = s.height = 64; const k = s.getContext('2d'), l = k.createRadialGradient(32, 32, 0, 32, 32, 32); l.addColorStop(0, c0 + '1)'); l.addColorStop(.35, c0 + '.5)'); l.addColorStop(1, c0 + '0)'); k.fillStyle = l; k.fillRect(0, 0, 64, 64); return s; };
const SW = soft('rgba(255,255,255,'), SG = soft('rgba(255,224,150,'), dot = (im, x, y, r) => a.drawImage(im, x - r, y - r, r * 2, r * 2);
const DRIFT = { snow: [.0004, .0016], up: [.0006, -.003], side: [.004, .0011], dust: [.0002, .0003], gold: [.0002, -.0006] };
function sky(now) {
  requestAnimationFrame(sky); const dt = Math.min(.05, (now - last) / 1000); if (now - last < 26) return; last = now; if (calm) return;
  a.clearRect(0, 0, W, H); const k = dt * 60, T = now / 1000, n = { snow: 70, up: 40, side: 60, dust: 26, gold: 30 }[airs] || 0, v = DRIFT[airs], snowy = airs === 'snow' || airs === 'side' || airs === 'up';
  for (let i = 0; i < n; i++) {                 // 가까운 알갱이는 크고 흐리게, 먼 알갱이는 작고 또렷하게
    const f = fl[i], near = i % 8 === 0; f.x = (f.x + (airs === 'side' ? v[0] : v[0] * Math.sin(T * (airs === 'up' ? 2 : 1) + f.p)) * f.z * k * (near ? 1.8 : 1) + 1) % 1; f.y = (f.y + v[1] * f.z * k * (near ? 1.8 : 1) + 1) % 1;
    a.globalAlpha = near ? .3 : snowy ? .85 * f.z : .2 + .5 * Math.abs(Math.sin(T * 1.3 + f.p)); dot(airs === 'gold' ? SG : SW, f.x * W, f.y * H, (near ? 24 : snowy ? 6 : 4.5) * f.z * dpr);
  }
  bits = bits.filter(b => (b.l -= dt) > 0);
  for (const b of bits) {
    a.globalAlpha = Math.min(1, b.l * 1.4) * (b.al || 1); const im = b.c === 'w' ? SW : SG;
    if (b.k === 'sw') { b.th += (b.out ? .05 : .09) * k; b.r = b.out ? b.r * (1 + .05 * k) + 4 * dpr * k : b.r * (1 - .025 * k); dot(im, (b.cx ?? W / 2) + Math.cos(b.th) * b.r, (b.cy ?? H * .45) + Math.sin(b.th) * b.r * .6, b.s * dpr * 1.6); continue; }
    b.x += b.vx * k * dpr; b.y += b.vy * k * dpr; if (b.dr) { b.vx *= b.dr; b.vy *= b.dr; } b.vy += (b.g || 0) * k; if (b.gr) b.s += b.gr * k; dot(im, b.x, b.y, b.s * dpr * 1.5);
  }
  a.globalAlpha = 1;
}

// ---------- 손가락 ----------
// ---------- 읽어 주기: 목소리를 틀고, 읽는 낱말에 색을 채우고, 그 낱말에서 효과를 터뜨림 ----------
let narr = 'self', ntok = 0, nsrc = [], npaused = false;          // narr: auto 자동 넘김 · hand 직접 넘김 · self 내가 읽기
const NV = window.VOICE || {}, nbuf = new Map(), WHO = { 해설: 'narr', 산타: 'santa', 괴물: 'mon' };
const nOn = () => narr !== 'self' && !!NV[page];
const nload = f => { if (!nbuf.has(f)) nbuf.set(f, (async () => { const v = window.BOOK_VOICE && BOOK_VOICE[f]; const ab = v instanceof ArrayBuffer ? v.slice(0) : await (await fetch(v || 'voice/' + f)).arrayBuffer(); return await Sound.ctx().decodeAudioData(ab); })().catch(() => null)); return nbuf.get(f); };
const npre = n => (NV[n] || []).forEach(l => l.c.forEach(c => nload(c[0])));
function nstop() { ntok++; nsrc.forEach(x => { try { x.stop(); } catch (e) {} }); nsrc = []; $('sub').className = ''; $('next').className = ''; if (npaused) { npaused = false; $('pz').className = ''; Sound.resume(); } Sound.duck(1); }
function npause() { npaused = !npaused; $('pz').className = npaused ? 'on' : ''; npaused ? Sound.pause() : Sound.resume(); }
async function nplay() {
  nstop(); const my = ntok, L = NV[page], ctx = Sound.ctx(); if (narr === 'self' || !L || !started || !ctx) return;
  const wait = sec => new Promise(ok => { const end = ctx.currentTime + sec, go = () => my !== ntok || ctx.currentTime >= end ? ok() : setTimeout(go, 40); go(); });   // 멈춤 중에는 시간이 서 있음
  npre(page); npre(page + 1); await wait(.7); if (my !== ntok) return; Sound.duck(.4);
  for (const l of L) {
    const bufs = await Promise.all(l.c.map(c => nload(c[0]))); if (my !== ntok) return; if (bufs.some(b => !b)) continue;
    const who = $('who'); who.textContent = l.who; who.dataset.k = WHO[l.who] || 'kid';
    const sp = l.w.map(w => { const e = document.createElement('span'); e.textContent = w; e.dataset.w = w; return e; }); $('line').replaceChildren(...sp); $('sub').className = 'on';
    const t0 = ctx.currentTime + .08; let qi = 0, wi = 0;
    nsrc = bufs.map((b, i) => { const x = ctx.createBufferSource(); x.buffer = b; x.playbackRate.value = l.c[i][1]; x.connect(Sound.voice()); x.start(t0 + i * .035); return x; });
    await new Promise(ok => { const go = () => { if (my !== ntok) return ok(); const t = ctx.currentTime - t0;
      while (wi < sp.length && t >= l.t[wi][1]) { sp[wi].style.setProperty('--p', '100%'); sp[wi++].className = 'done'; }
      if (wi < sp.length && t >= l.t[wi][0]) sp[wi].style.setProperty('--p', Math.round(100 * (t - l.t[wi][0]) / (l.t[wi][1] - l.t[wi][0])) + '%');
      while (qi < l.q.length && t >= l.t[l.q[qi]][0] - .05) { qi++; effect(); }
      t < l.d + .05 ? requestAnimationFrame(go) : ok(); }; go(); });
    if (my !== ntok) return; sp.forEach(e => { e.style.setProperty('--p', '100%'); e.className = 'done'; }); while (qi++ < l.q.length) effect();
    await wait(l.who === '해설' ? .3 : .22); if (my !== ntok) return;
  }
  $('sub').className = ''; Sound.duck(1); await wait(1.3); if (my !== ntok) return;
  if (narr === 'auto' && page < LAST) turn(1); else if (page < LAST) $('next').className = 'on';
}
let P = null;
stage.addEventListener('pointerdown', e => { if (P || !e.isPrimary) return; Sound.resume(); P = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), on: 0 }; try { stage.setPointerCapture(e.pointerId); } catch (x) {} });
stage.addEventListener('pointermove', async e => {
  if (!P || e.pointerId !== P.id || !started) return; const dx = e.clientX - P.x; P.dx = dx;
  if (!P.on && Math.abs(dx) > 14 && !busy) { glOff(); const p = P; p.on = 1; p.dir = dx < 0 ? 1 : -1; if (special(p.dir)) { p.sp = 1; turn(1); return; } p.ready = begin(p.dir).then(ok => { p.ok = ok; return ok; }); }
  if (P.on && P.ok && FL) { const m = Math.min(.97, Math.max(0, -P.dir * dx / (bw / dpr * .8))); FL.t = P.dir > 0 ? m : 1 - m; if (m > .12 && !FL.snd) { FL.snd = true; Sound.play('page'); } draw(FL.A, FL.B, FL.t); }
});
const up = async e => {
  if (!P || e.pointerId !== P.id) return; const p = P; P = null; const dx = e.clientX - p.x, dt = performance.now() - p.t;
  if (p.on) { if (p.sp) return; if (await p.ready) await finish(e.type !== 'pointercancel' && -p.dir * dx > (dt < 350 ? 24 : bw / dpr * .16)); return; }
  if (e.type === 'pointercancel' || Math.abs(e.clientY - p.y) > 30) return;
  if (!started) return; const x = e.clientX / innerWidth;
  if (page === 0) { turn(1); return; } if (x > .88) turn(1); else if (x < .12) turn(-1); else if (!busy) { if (nOn()) npause(); else effect(e.clientX * dpr, e.clientY * dpr); }
};
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
addEventListener('keydown', e => { if ($('panel').open || /INPUT|BUTTON/.test(e.target.tagName) && e.key !== 'PageDown' && !/^Arrow/.test(e.key)) return; if (!started) return; if (['ArrowRight', 'PageDown'].includes(e.key)) turn(1); else if (['ArrowLeft', 'PageUp'].includes(e.key)) turn(-1); else if ([' ', 'Enter', 'ArrowUp', 'ArrowDown'].includes(e.key)) { e.preventDefault(); if (nOn()) npause(); else effect(W / 2, H * .4); } });
document.addEventListener('contextmenu', e => e.preventDefault());

// ---------- 시작 ----------
let lock; const awake = async () => { try { lock = await navigator.wakeLock.request('screen'); } catch (e) {} };
document.addEventListener('visibilitychange', () => { if (document.hidden) Sound.pause(); else if (started) { awake(); if (!npaused) Sound.resume(); } });
const openBook = m => { narr = NV[1] ? m : 'self'; document.body.classList.toggle('narr', narr !== 'self'); Sound.init(); awake(); try { const p = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); if (p) p.catch(() => {}); } catch (e) {} started = true; $('start').hidden = true; Sound.play('twinkle'); arrive(); $('start').hidden = true; setTimeout(() => { if (page === 0) turn(1); }, 900); };
$('open').onclick = () => openBook('auto'); $('open2').onclick = () => openBook('hand'); $('open3').onclick = () => openBook('self');
if (!NV[1]) { $('open').textContent = '마법 책 열기'; $('open2').hidden = $('open3').hidden = true; }

// ---------- 설정 ----------
const KEY = 'santa-book-set3'; try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s.va !== undefined) { $('va').value = s.va; $('vf').value = s.vf; $('ws').checked = s.ws; if (s.fs !== undefined) $('fs').checked = s.fs; if (s.vv !== undefined) $('vv').value = s.vv; } } catch (e) {}
const setv = () => { Sound.set('amb', +$('va').value); Sound.set('fx', +$('vf').value); Sound.set('voi', +$('vv').value); words = $('ws').checked; const f = $('fs').checked, ch = f !== fill; fill = f; try { localStorage.setItem(KEY, JSON.stringify({ va: +$('va').value, vf: +$('vf').value, vv: +$('vv').value, ws: words, fs: fill })); } catch (e) {} if (ch && W) size(); };
['va', 'vf', 'vv', 'ws', 'fs'].forEach(i => $(i).addEventListener('input', setv)); setv();
const label = n => n === 0 ? '표지' : n + '번';
let slot = 0;
async function grid() {
  $('grid').innerHTML = [...Array(21).keys()].map(n => `<div><button class="go ${n === page ? 'on' : ''}" data-n="${n}" aria-label="${label(n)}으로 가기"><canvas width="260" height="184"></canvas></button><button class="sw" data-s="${n}">${label(n)} 바꾸기</button></div>`).join('');
  const cs = $('grid').querySelectorAll('canvas');
  for (let n = 0; n < 21; n++) { const b = mine[n] || await base(n), k = cs[n].getContext('2d'); if (!b) { cover(k, 65, 130, 184); continue; } const im = await decode(b).catch(() => null); if (im) { fit(k, im, 0, 0, 260, 184); URL.revokeObjectURL(im.src); } }
}
let quitT; $('quit').onclick = e => {      // 실수로 닫히지 않게 두 번 눌러야 닫힘
  const q = $('quit'); if (!q.classList.contains('ask')) { q.classList.add('ask'); clearTimeout(quitT); quitT = setTimeout(() => q.classList.remove('ask'), 3000); return; }
  Sound.pause(); if (window.SantaApp) { SantaApp.close(); return; }
  const back = () => { try { window.close(); } catch (x) {} setTimeout(() => location.reload(), 150); };
  try { document.fullscreenElement ? document.exitFullscreen().then(back, back) : back(); } catch (x) { back(); }
};
$('gear').onclick = () => { $('panel').showModal(); $('msg').textContent = ''; grid(); };
$('close').onclick = () => $('panel').close();
$('grid').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) { $('panel').close(); jump(+b.dataset.n); } else { slot = +b.dataset.s; $('one').click(); } };
$('put1').onclick = $('put2').onclick = () => $('many').click();
const say = t => { $('msg').textContent = t; $('note').textContent = t; };

// ---------- 그림 넣기 ----------
const toBlob = c => new Promise(ok => c.toBlob(ok, 'image/jpeg', .9));
async function shrink(im, sx = 0, sw = im.width) { const s = Math.min(1, 2200 / Math.max(sw, im.height)), c = document.createElement('canvas'); c.width = Math.round(sw * s); c.height = Math.round(im.height * s); const k = c.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height); k.drawImage(im, sx, 0, sw, im.height, 0, 0, c.width, c.height); return { b: await toBlob(c), w: c.width, h: c.height }; }
let pdfjs; const js = src => new Promise((ok, no) => { const s = document.createElement('script'), t = $(src); s.onload = ok; s.onerror = () => { pdfjs = null; no(new Error('PDF 읽기 도구를 불러오지 못했어요')); }; if (t) { s.textContent = t.textContent; document.head.append(s); ok(); } else { s.src = src; document.head.append(s); } });
const loadPdf = () => pdfjs || (pdfjs = (async () => { await js('lib/pdf.min.js'); if (window.BOOK_APP) await js('lib/pdf.worker.min.js'); pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js'; return pdfjsLib; })());
async function pdf(file) {
  const L = await loadPdf(), d = await L.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise, out = [];
  for (let i = 1; i <= d.numPages && i <= 60; i++) { say(`PDF 읽는 중… ${i} / ${d.numPages}`); const p = await d.getPage(i), v = p.getViewport({ scale: 1 }), q = p.getViewport({ scale: 2000 / Math.max(v.width, v.height) }), c = document.createElement('canvas'); c.width = q.width; c.height = q.height; await p.render({ canvasContext: c.getContext('2d'), viewport: q }).promise; out.push({ b: await toBlob(c), w: c.width, h: c.height, name: '' }); c.width = c.height = 0; p.cleanup(); }
  d.destroy(); return out;
}
async function join(l, r) { const [x, y] = await Promise.all([decode(l.b), decode(r.b)]), c = document.createElement('canvas'); c.height = 1500; c.width = Math.round(1500 * ASP); const k = c.getContext('2d'); fit(k, x, 0, 0, c.width / 2, 1500); fit(k, y, c.width / 2, 0, c.width / 2, 1500); return { b: await toBlob(c), w: c.width, h: c.height, name: '' }; }
function place(list) {                 // 파일 이름 번호 → 장면 번호
  const num = f => { const s = f.name.normalize('NFC'); if (/표지|cover/i.test(s)) return 0; const m = s.match(/\d+/); return m && +m[0] >= 0 && +m[0] <= 20 ? +m[0] : -1; };
  if (list.every(f => f.name)) { const ns = list.map(num); if (!ns.includes(-1) && new Set(ns).size === ns.length) return ns.map((n, i) => [n, list[i]]); list = [...list].sort((x, y) => x.name.localeCompare(y.name, 'ko', { numeric: true })); }
  const s = list.length === 21 || list.length === 22 || (list[0].h > list[0].w && list.length > 1) ? 0 : 1; return list.slice(0, 21 - s).map((f, i) => [i + s, f]);
}
async function put(files) {
  files = [...files]; if (!files.length) return; let list = [], bad = 0;
  try {
    for (const [i, f] of files.entries()) { if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) { const p = await pdf(f); if (files.length > 1 && p.length === 1) p[0].name = f.name; list.push(...p); } else { say(`그림 읽는 중… ${i + 1} / ${files.length}`); try { const im = await decode(f), s = await shrink(im); URL.revokeObjectURL(im.src); s.name = f.name; list.push(s); } catch (e) { bad++; } } }
    if (!list.length) throw new Error('열 수 있는 그림이 없어요. JPG, PNG, PDF로 넣어 주세요');
    if (list.length > 25 && list.every(p => p.h > p.w)) { const o = list.length % 2 || list.length === 42 ? [list.shift()] : []; for (let i = 0; i + 1 < list.length && o.length < 21; i += 2) o.push(await join(list[i], list[i + 1])); if (o.length === 20) { const m = o.map((f, i) => [i + 1, f]); await save(m); return; } list = o; }
    await save(place(list), bad);
  } catch (e) { say(e && e.name === 'PasswordException' ? '암호가 걸린 PDF는 열 수 없어요.' : (e && e.message || '그림을 넣지 못했어요') + '.'); }
}
async function save(map, bad = 0) {
  let kept = true; for (const [n, f] of map) { mine[n] = f.b; delete pics[n]; const r = await store('readwrite', s => s.put(f.b, n)); if (r === null) kept = false; }
  spreads.clear(); const ns = map.map(m => m[0]).sort((x, y) => x - y);
  say(`${map.length}장을 넣었어요 (${ns.length > 3 ? label(ns[0]) + '부터 ' + label(ns[ns.length - 1]) + '까지' : ns.map(label).join(', ')}).` + (bad ? ` ${bad}장은 열지 못했어요.` : '') + (kept ? '' : ' 이 태블릿에 저장하지 못했으니 이 화면을 닫지 마세요.'));
  if ($('panel').open) grid(); await still();
}
$('many').onchange = async e => { const f = [...e.target.files]; e.target.value = ''; await put(f); };
$('one').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const im = await decode(f), s = await shrink(im); await save([[slot, s]]); } catch (x) { say('이 그림은 열 수 없어요. JPG나 PNG로 넣어 주세요.'); } };
let sure = 0; $('reset').onclick = async e => { if (!sure) { sure = setTimeout(() => { sure = 0; e.target.textContent = '처음 그림으로 되돌리기'; }, 4000); e.target.textContent = '한 번 더 누르면 넣은 그림이 지워져요'; return; } clearTimeout(sure); sure = 0; e.target.textContent = '처음 그림으로 되돌리기'; for (const n in mine) delete mine[n]; for (const n in pics) delete pics[n]; await store('readwrite', s => s.clear()); spreads.clear(); say('처음 그림으로 되돌렸어요.'); grid(); still(); };

// ---------- 크기와 첫 화면 ----------
async function size() {
  dpr = Math.min(2, devicePixelRatio || 1); const w = innerWidth, h = innerHeight; if (Math.max(w, h) * dpr > 2400) dpr = 2400 / Math.max(w, h);
  W = Math.round(w * dpr); H = Math.round(h * dpr); for (const c of [cv, av]) { c.width = W; c.height = H; }
  const m = Math.min(W * .965, H * .94 * ASP); bw = Math.round(m / 2) * 2; bh = Math.round(bw / ASP); bx = Math.round((W - bw) / 2); by = Math.round((H - bh) / 2); if (h > w && !started) by = Math.round(H * .08);
  if (w > h) { bw = W - W % 2; bh = H; bx = by = 0; }
  spreads.clear(); EndPage.resize(W, H); if (!busy) await still();
}
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(size, 120); });
(async () => {
  const d = await db; if (d) await new Promise(ok => { try { const r = d.transaction('img').objectStore('img').openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return ok(); mine[c.key] = c.value; c.continue(); }; r.onerror = () => ok(); } catch (e) { ok(); } });
  const n = Object.keys(mine).length; if (n >= 20) $('put1').hidden = $('note').hidden = true; else if (n) $('note').textContent = `넣은 그림 ${n}장이 들어 있어요.`;
  glInit(); EndPage.init($('end')); await size(); requestAnimationFrame(sky); try { await document.fonts.load('40px Jua', '산타'); if (!busy) { spreads.clear(); await still(); } } catch (e) {}
  for (let i = 0; i <= 20; i++) if (!mine[i]) await base(i);   // 인터넷이 끊겨도 넘길 수 있게 미리 받기
})();
}
