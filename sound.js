// 모든 소리는 이 파일에서 즉석으로 만듭니다. 녹음 파일은 없습니다.
// 캐럴은 모두 오래된 전래 곡이고, 긴장·모험 음악은 이 책을 위해 새로 지었습니다.
const Sound = (() => {
  let c, master, amb, fx, voi, rev, noise, cur = null, dk = 1;
  const vol = { amb: .6, fx: .8, voi: 1 };
  const R = (a, b) => a + Math.random() * (b - a), midi = m => 440 * 2 ** ((m - 69) / 12), rep = (a, n) => Array(n).fill(a).flat();

  // ---------- 악보: [음, 박자], 0은 쉼표 ----------
  const jA = [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5]];
  const sA = [[67,1.5],[69,.5],[67,1],[64,3]], sB = [[69,2],[69,1],[72,1.5],[71,.5],[69,1],[67,1.5],[69,.5],[67,1],[64,3]];
  const tA = [[65,.75],[65,.25],[65,1.5],[67,.5],[69,.75],[69,.25],[69,1.5],[69,.5],[67,.5],[69,.5],[70,1],[64,1]];
  const dA = [[67,1.5],[65,.5],[64,1],[62,1],[60,1],[62,1],[64,1],[60,1]];
  const M = {
    jv: [[67,1],[76,1],[74,1],[72,1],[67,3],[67,.5],[67,.5],[67,1],[76,1],[74,1],[72,1],[69,3],[69,1],[69,1],[77,1],[76,1],[74,1],[71,3],[0,1],[79,1],[79,1],[77,1],[74,1],[76,3],[0,1],
      [67,1],[76,1],[74,1],[72,1],[67,4],[67,1],[76,1],[74,1],[72,1],[69,3],[69,1],[69,1],[77,1],[76,1],[74,1],[79,1],[79,1],[79,1],[79,1],[81,1],[79,1],[77,1],[74,1],[72,3],[0,1]],
    jc: [...jA, [76,1],[74,1],[74,1],[76,1],[74,2],[79,2], ...jA, [79,1],[79,1],[77,1],[74,1],[72,4]],
    silent: [...sA, ...sA, [74,2],[74,1],[71,3],[72,2],[72,1],[67,3], ...sB, ...sB, [74,2],[74,1],[77,1.5],[74,.5],[71,1],[72,3],[76,3],[72,1.5],[67,.5],[64,1],[67,1.5],[65,.5],[62,1],[60,3],[0,3]],
    tree: [...tA, [67,1],[65,1],[60,1], ...tA, [67,1],[65,1],[0,.5],[72,.5], [72,.5],[69,.5],[74,1.5],[72,.5],[72,.5],[70,.5],[70,1.5],[70,.5],[70,.5],[67,.5],[72,1.5],[70,.5],[70,.5],[69,.5],[69,1],[60,1], ...tA, [67,1],[65,1],[62,1]],
    wish: [[67,1],[67,.5],[69,.5],[67,.5],[66,.5],[64,1],[64,1],[64,1],[69,1],[69,.5],[71,.5],[69,.5],[67,.5],[66,1],[62,1],[62,1],[71,1],[71,.5],[72,.5],[71,.5],[69,.5],[67,1],[64,1],[62,.5],[62,.5],[64,1],[69,1],[66,1],[67,2],[62,1],
      [67,1],[67,1],[67,1],[66,2],[66,1],[67,1],[66,1],[64,1],[62,2],[69,1],[71,1],[69,.5],[69,.5],[67,.5],[67,.5],[74,1],[62,1],[62,.5],[62,.5],[64,1],[69,1],[66,1],[67,2],[62,1]],
    deck: [...rep([...dA, [62,.5],[64,.5],[65,.5],[62,.5],[64,1.5],[62,.5],[60,1],[59,1],[60,2]], 2), [62,1.5],[64,.5],[65,1],[62,1],[64,1.5],[65,.5],[67,1],[62,1],[64,.5],[66,.5],[67,1],[69,.5],[71,.5],[72,1],[71,1],[69,1],[67,2],
      ...dA, [69,.5],[69,.5],[69,.5],[69,.5],[67,1.5],[65,.5],[64,1],[62,1],[60,2]],
    joy: [[72,2],[71,1.5],[69,.5],[67,3],[65,1],[64,2],[62,2],[60,3],[67,1],[69,3],[69,1],[71,3],[71,1],[72,3],[72,1],[72,1],[71,1],[69,1],[67,1],[67,1.5],[65,.5],[64,1],[72,1],[72,1],[71,1],[69,1],[67,1],[67,1.5],[65,.5],[64,1],[64,1],
      [64,1],[64,1],[64,1],[64,.5],[65,.5],[67,3],[65,.5],[64,.5],[62,1],[62,1],[62,1],[62,.5],[64,.5],[65,3],[64,.5],[62,.5],[60,1],[72,2],[69,1],[67,1.5],[65,.5],[64,1],[65,1],[64,2],[62,2],[60,4],[0,4]],
    happy: [[72,.5],[76,.5],[79,.5],[84,1],[79,.5],[76,1],[77,.5],[81,.5],[84,.5],[81,1],[77,.5],[81,1],[79,.5],[83,.5],[86,.5],[83,1],[79,.5],[83,1],[84,1],[79,.5],[79,.5],[84,2],
      [81,.5],[84,.5],[88,1],[84,.5],[81,.5],[84,1],[81,.5],[84,.5],[89,1],[84,.5],[81,.5],[84,1],[86,.5],[84,.5],[83,.5],[81,.5],[79,.5],[77,.5],[74,.5],[71,.5],[72,1],[76,.5],[79,.5],[84,2]],
    wonder: [[76,2],[81,1],[84,2],[81,1],[79,2],[76,1],[79,3],[76,2],[81,1],[84,2],[86,1],[89,2],[86,1],[88,3]],
    chase: [[74,.5],[77,.5],[81,.5],[77,.5],[74,.5],[77,.5],[81,1],[82,.5],[81,.5],[77,.5],[81,.5],[74,2],[74,.5],[77,.5],[82,.5],[77,.5],[74,.5],[77,.5],[82,1],[81,.5],[79,.5],[76,.5],[73,.5],[76,1],[81,1]],
    puzzle: [[76,1],[0,1],[72,.5],[76,.5],[0,1],[81,1.5],[0,2.5],[77,1],[0,1],[74,.5],[77,.5],[0,1],[76,1.5],[0,2.5]],
    sneak: [[62,.5],[0,.5],[65,.5],[0,.5],[69,.5],[0,.5],[68,.5],[0,.5],[69,.5],[0,.5],[65,.5],[0,.5],[62,1],[0,1],[67,.5],[0,.5],[70,.5],[0,.5],[74,.5],[0,.5],[73,.5],[0,.5],[69,.5],[0,.5],[73,.5],[0,.5],[76,1],[0,1]],
    tower: [[81,4],[82,4],[81,4],[80,4]],
    creep: [[72,1],[75,1],[79,1],[78,2],[75,1],[71,1],[74,1],[77,1],[75,3],[68,1],[72,1],[75,1],[74,2],[71,1],[67,1],[71,1],[74,1],[72,3]],
    monster: [[60,1],[63,1],[67,1],[66,1],[67,.5],[66,.5],[67,.5],[63,.5],[60,2],[65,1],[68,1],[72,1],[71,1],[72,.5],[71,.5],[67,.5],[65,.5],[62,2]]
  };
  const JV = 'C|C|C|F|Dm|G7|G7|C|C|C|C|F|Dm|C|G7|C', JC = 'C|C|C|C|F|F C|D7|G7|C|C|C|C|F|F C|G7|C';
  const SIL = 'C|C|C|C|G7|G7|C|C|F|F|C|C|F|F|C|C|G7|G7|C|C|C|G7|C|C', D4 = 'C|C|Dm C|C G7 C C';
  const CHASE = { m: 4, lead: [['stac', .05, 0], ['stac', .03, -12]], comp: [['ost', .075], ['trem', .016]], sec: [[M.chase, 'Dm|Dm|Bb|A']] };
  const TUNES = {
    silent:  { bpm: 84, m: 3, lead: [['box', .085, 12]], comp: [['arp', .03], ['pad', .014]], sec: [[M.silent, SIL]] },
    dream:   { bpm: 72, m: 3, lead: [['box', .065, 12]], comp: [['pad', .022]], sec: [[M.silent, SIL]] },
    jingle:  { bpm: 186, m: 4, lead: [['box', .075, 12], ['flute', .022, 0]], comp: [['oompah', .06]], perc: ['sleigh', .02], sec: [[M.jv, JV], [M.jc, JC]] },
    jingle2: { bpm: 196, m: 4, lead: [['box', .075, 12], ['brass', .028, 0]], comp: [['oompah', .065]], perc: ['kit', .05], sec: [[M.jc, JC], [M.jv, JV]] },
    wonder:  { bpm: 96, m: 3, lead: [['box', .07, 0]], comp: [['arp', .036], ['pad', .024]], sec: [[M.wonder, 'Am|F|C|Em|Am|F|Dm|E']] },
    chase:   { bpm: 160, perc: ['timp', .13], ...CHASE },
    hurry:   { bpm: 184, perc: ['timptick', .12], ...CHASE },
    happy:   { bpm: 138, m: 4, lead: [['box', .07, 0], ['pizz', .04, -12]], comp: [['oompah', .06]], perc: ['light', .03], sec: [[M.happy, 'C|F|G|C|Am|F|Dm G7|C']] },
    puzzle:  { bpm: 92, m: 4, lead: [['box', .06, 0]], comp: [['two', .06]], perc: ['tick', .03], sec: [[M.puzzle, 'Am|Am|Dm|E']] },
    sneak:   { bpm: 108, m: 4, lead: [['pizz', .1, 0], ['pizz', .05, -12]], comp: [['two', .06]], sec: [[M.sneak, 'Dm|Dm|Gm|A7']] },
    tower:   { bpm: 60, m: 4, lead: [['str', .022, 0]], comp: [['pad', .03], ['trem', .014]], perc: ['heart', .24], sec: [[M.tower, 'Dm|Dm|Eb|Dm']] },
    creep:   { bpm: 84, m: 3, lead: [['toybox', .06, 0]], comp: [['waltz', .022], ['pad', .018]], sec: [[M.creep, 'Cm|Cm|G7|Cm|Ab|G7|G7|Cm']] },
    monster: { bpm: 104, m: 4, lead: [['brass', .06, -12]], comp: [['march', .085]], perc: ['stomp', .11], sec: [[M.monster, 'Cm|Cm|Fm|G7']] },
    deck:    { bpm: 152, m: 4, lead: [['box', .07, 12], ['flute', .022, 12]], comp: [['oompah', .06]], perc: ['light', .03], sec: [[M.deck, [D4, D4, 'G7|C|G|D7 D7 G G', 'C|C|F C|C G7 C C'].join('|')]] },
    joy:     { bpm: 120, m: 4, lead: [['brass', .045, 0], ['box', .06, 12]], comp: [['oompah', .05], ['pad', .02]], perc: ['timpbell', .09], sec: [[M.joy, 'C C G G|C|C G7|C|F|G|C|C|C|C|C|C|C|G7|G7|C C C F|C C C G7|C G7|C|C']] },
    gift:    { bpm: 100, m: 3, lead: [['box', .07, 12], ['flute', .02, 0]], comp: [['waltz', .04], ['pad', .016]], sec: [[M.tree, 'F|F|C7|F|F|F|C7|F|F|Gm|C7|F|F|F|C7|F'], [[...M.wish.slice(0, -1), [60, 1]], 'G|C|A7|D|B7|Em|Am D7 D7|G|G|D|Em|D|G|D|Am D7 D7|G']] },
    wish:    { bpm: 160, m: 3, lead: [['box', .075, 12], ['flute', .022, 0]], comp: [['waltz', .05]], perc: ['bell1', .03], sec: [[M.wish, 'G|C|A7|D|B7|Em|Am D7 D7|G|G|D|Em|D|G|D|Am D7 D7|G']] }
  };
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const chord = s => { const m = /^([A-G])([#b]?)(m?)(7?)$/.exec(s); return { r: (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12, iv: [0, m[3] ? 3 : 4, 7].concat(m[4] ? [10] : []) }; };
  const prep = T => T.S || (T.S = T.sec.map(([mel, ch]) => {
    const bars = ch.split('|').map(b => { const t = b.trim().split(/\s+/).map(chord); return Array.from({ length: T.m }, (_, i) => t[Math.min(t.length - 1, Math.floor(i * t.length / T.m))]); });
    const notes = bars.map(() => []); let b = 0; for (const [n, d] of mel) { const i = Math.floor(b / T.m + 1e-6); if (n && notes[i]) notes[i].push([n, b - i * T.m, d]); b += d; }
    return { bars, notes, off: +(b - bars.length * T.m).toFixed(3) };
  }));

  function init() {
    if (c) { c.resume(); return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    c = new (window.AudioContext || window.webkitAudioContext)();
    c.resume();
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
    master = c.createGain(); master.gain.value = 1.15; const lim = c.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12; const out = c.createGain(); out.gain.value = .9;
    master.connect(comp); comp.connect(lim); lim.connect(out); out.connect(c.destination);
    amb = c.createGain(); amb.gain.value = vol.amb; amb.connect(master);
    fx = c.createGain(); fx.gain.value = vol.fx; fx.connect(master);
    voi = c.createGain(); voi.gain.value = vol.voi; voi.connect(master);       // 읽어 주는 목소리
    const n = c.sampleRate * 3; noise = c.createBuffer(1, n, c.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const ir = c.createBuffer(2, c.sampleRate * 2.2, c.sampleRate);
    for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3; }
    rev = c.createConvolver(); rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .35; rev.connect(rg); rg.connect(master);
  }
  // ---------- 소리 재료 ----------
  const env = (t, a, dur, g) => { const e = c.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(.0001, t + Math.max(dur, a + .02)); return e; };
  function tone(out, f, t, dur, g, o = {}) {
    const s = c.createOscillator(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t);
    if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
    const e = env(t, o.a || .004, dur, g); s.connect(e); e.connect(out); if (o.rev) e.connect(rev);
    s.start(t); s.stop(t + dur + .05); return s;
  }
  function voice(out, f, t, dur, g, o = {}) {         // 길게 끄는 악기용
    const e = c.createGain(), a = o.a || .01, end = Math.max(t + a + .02, t + dur), stop = end + .5; let dst = e;
    e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.setTargetAtTime(0, end, o.rel || .06);
    if (o.lp) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.setValueAtTime(o.sweep ? o.lp * .3 : o.lp, t); if (o.sweep) b.frequency.linearRampToValueAtTime(o.lp, t + .07); b.connect(e); dst = b; }
    for (const d of o.det ? [-o.det, o.det] : [0]) {
      const s = c.createOscillator(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); s.detune.value = d; if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
      if (o.vib) { const l = c.createOscillator(), q = c.createGain(); l.frequency.value = 5.5; q.gain.value = f * .006; l.connect(q); q.connect(s.frequency); l.start(t); l.stop(stop); }
      s.connect(dst); s.start(t); s.stop(stop);
    }
    e.connect(out); if (o.rev) e.connect(rev);
  }
  function hiss(out, t, dur, g, f0, f1, o = {}) {
    const s = c.createBufferSource(); s.buffer = noise; s.loop = true; const b = c.createBiquadFilter(); b.type = o.type || 'bandpass'; b.Q.value = o.q || 1;
    b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur * (o.peak || 1)); if (o.f2) b.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    const e = env(t, o.a || .01, dur, g); s.connect(b); b.connect(e); e.connect(out); if (o.rev) e.connect(rev);
    s.start(t, R(0, 2)); s.stop(t + dur + .05);
  }
  const box = (out, f, t, g, rv = true) => { tone(out, f, t, 1.6, g, { rev: rv }); tone(out, f * 3, t, .5, g * .28); tone(out, f * 5.4, t, .16, g * .12); };
  const bell = (out, f, t, g, len = 5) => [[.5, .5, 1], [1, 1, .9], [1.19, .5, .7], [1.5, .35, .6], [2, .55, .5], [2.74, .3, .3], [3.76, .16, .2]].forEach(([r, a, l]) => tone(out, f * r, t, len * l, g * a, { rev: true }));
  const pluck = (out, f, t, g) => { tone(out, f, t, .28, g, { type: 'triangle' }); tone(out, f * 2, t, .12, g * .4); };
  // 악기: (나갈 곳, 주파수, 시각, 길이(초), 크기)
  const I = {
    box: (o, f, t, d, g) => box(o, f, t, g),
    toybox: (o, f, t, d, g) => { tone(o, f * .988, t, 1.8, g * .7, { rev: true }); tone(o, f * 1.012, t, 1.8, g * .7, { rev: true }); tone(o, f * 3.02, t, .4, g * .2); },
    harp: (o, f, t, d, g) => { tone(o, f, t, 1.1, g, { type: 'triangle', rev: true }); tone(o, f * 2, t, .45, g * .3); },
    pizz: (o, f, t, d, g) => pluck(o, f, t, g),
    bass: (o, f, t, d, g) => { tone(o, f, t, Math.min(.9, d), g, { type: 'triangle', a: .012 }); tone(o, f, t, Math.min(.9, d), g * .8, { a: .012 }); },
    tuba: (o, f, t, d, g) => { voice(o, f, t, Math.min(.3, d * .7), g, { type: 'sawtooth', lp: 380, a: .02 }); tone(o, f, t, .32, g * .9); },
    str: (o, f, t, d, g) => voice(o, f, t, d, g, { type: 'sawtooth', lp: 1500, a: .12, det: 7, rel: .12, rev: true }),
    stac: (o, f, t, d, g) => voice(o, f, t, .07, g, { type: 'sawtooth', lp: 1900, a: .006, det: 6, rel: .035 }),
    brass: (o, f, t, d, g) => voice(o, f, t, Math.max(.14, d * .86), g, { type: 'sawtooth', lp: 2300, a: .03, det: 4, sweep: 1, rel: .05, rev: true }),
    flute: (o, f, t, d, g) => { voice(o, f, t, Math.max(.12, d * .9), g, { a: .04, vib: 1, rel: .05, rev: true }); voice(o, f * 2, t, Math.max(.12, d * .9), g * .18, { a: .04 }); }
  };
  const P = {
    kick: (o, t, g) => tone(o, 125, t, .2, g, { to: 45 }),
    snare: (o, t, g) => { hiss(o, t, .13, g * .8, 2200, 1500, { q: .8 }); tone(o, 190, t, .08, g * .5, { type: 'triangle' }); },
    hat: (o, t, g) => hiss(o, t, .04, g, 8000, 9000, { type: 'highpass' }),
    sleigh: (o, t, g) => { hiss(o, t, .09, g, 7500, 8200, { q: 3 }); tone(o, 5200, t, .08, g * .25); },
    timp: (o, t, g, f = 73) => { tone(o, f * 1.4, t, .75, g, { to: f, glide: .08, type: 'triangle', rev: true }); hiss(o, t, .12, g * .6, 400, 120, { type: 'lowpass' }); },
    block: (o, t, g, hi) => { tone(o, hi ? 1250 : 930, t, .06, g); tone(o, hi ? 2500 : 1860, t, .03, g * .4); },
    heart: (o, t, g) => { tone(o, 105, t, .16, g, { to: 62, type: 'triangle' }); tone(o, 95, t + .17, .13, g * .6, { to: 58, type: 'triangle' }); },
    stomp: (o, t, g) => { tone(o, 110, t, .25, g, { to: 40 }); hiss(o, t, .2, g * .7, 500, 120, { type: 'lowpass' }); },
    crash: (o, t, g) => hiss(o, t, 1.2, g, 6000, 4000, { type: 'highpass', rev: true }),
    ting: (o, t, g) => { tone(o, 4200, t, .7, g, { rev: true }); tone(o, 6300, t, .4, g * .4); }
  };
  // ---------- 반주 만들기 ----------
  const low = (ch, base) => base + ((ch.r - base % 12 + 12) % 12), tri = (ch, base) => ch.iv.slice(0, 3).map(i => base + ((ch.r + i - base % 12 + 120) % 12));
  const COMP = {
    waltz(N, cb, m, g) { N('bass', low(cb[0], 36), 0, 1.6, g * 1.3); for (let b = 1; b < m; b++) tri(cb[b], 57).forEach(n => N('harp', n, b, .6, g * .55)); },
    oompah(N, cb, m, g) { for (let b = 0; b < m; b++) { if (b % 2) tri(cb[b], 57).forEach(n => N('pizz', n, b, .3, g * .5)); else { const r = low(cb[b], 36); N('bass', b % 4 ? (r + 7 > 47 ? r - 5 : r + 7) : r, b, .9, g * 1.3); } } },
    two(N, cb, m, g) { for (let b = 0; b < m; b += 2) { N('pizz', low(cb[b], 36), b, .4, g * 1.4); N('bass', low(cb[b], 36), b, .5, g); } },
    arp(N, cb, m, g) { N('bass', low(cb[0], 36), 0, m * .9, g * 1.2); const p = m === 3 ? [0, 1, 2, 3, 2, 1] : [0, 1, 2, 3, 2, 1, 2, 1]; for (let k = 0; k < m * 2; k++) { const ch = cb[k >> 1], r = low(ch, 48), t4 = [r, r + ch.iv[1], r + 7, r + 12]; N('harp', t4[p[k % p.length]], k / 2, .5, g * (k % 2 ? .7 : 1)); } },
    ost(N, cb, m, g) { for (let k = 0; k < m * 2; k++) { const ch = cb[k >> 1], n = low(ch, 38) + [0, 0, 7, 0, ch.iv[1], 0, 7, 0][k % 8]; N('stac', n, k / 2, .2, g * (k % 2 ? .6 : 1)); if (!(k % 2)) N('stac', n + 12, k / 2, .2, g * .35); } },
    march(N, cb, m, g) { for (let b = 0; b < m; b++) { const r = low(cb[b], 36); N('tuba', b % 2 ? (r + 7 > 47 ? r - 5 : r + 7) : r, b, .45, g); tri(cb[b], 55).forEach(n => N('stac', n, b + .5, .2, g * .3)); } },
    pad(N, cb, m, g) { let s = 0; for (let b = 1; b <= m; b++) if (b === m || cb[b] !== cb[s]) { tri(cb[s], 55).forEach(n => N('str', n, s, b - s, g)); s = b; } },
    trem(N, cb, m, g) { for (let k = 0; k < m * 4; k++) N('stac', tri(cb[k >> 2], 69)[2], k / 4, .1, g * (k % 4 ? .6 : 1)); }
  };
  const PERC = {
    sleigh(o, t, s, m, g) { for (let b = 0; b < m; b++) P.sleigh(o, t + b * s, g * (b ? .7 : 1)); },
    kit(o, t, s, m, g) { for (let b = 0; b < m; b++) { (b % 2 ? P.snare : P.kick)(o, t + b * s, g * (b % 2 ? .7 : 1)); P.hat(o, t + b * s, g * .4); P.hat(o, t + (b + .5) * s, g * .25); P.sleigh(o, t + b * s, g * .4); } },
    light(o, t, s, m, g) { for (let b = 0; b < m; b++) { P.sleigh(o, t + b * s, g * (b % 2 ? 1 : .5)); if (b % 2) P.hat(o, t + b * s, g * .5); } },
    timp(o, t, s, m, g, bi, cb) { const f = midi(low(cb[0], 36)); P.timp(o, t, g, f); P.timp(o, t + (m - 1.5) * s, g * .5, f * 1.5); P.timp(o, t + (m - 1) * s, g * .6, f * 1.5); if (bi % 4 === 3) for (let k = 0; k < 8; k++) P.timp(o, t + (m - 1 + k / 8) * s, g * (.3 + k * .06), f); },
    timptick(o, t, s, m, g, bi, cb) { PERC.timp(o, t, s, m, g, bi, cb); for (let k = 0; k < m * 2; k++) P.block(o, t + k / 2 * s, g * .22, k % 2); },
    tick(o, t, s, m, g) { for (let b = 0; b < m; b++) P.block(o, t + b * s, g, !(b % 2)); },
    heart(o, t, s, m, g) { for (let b = 0; b < m; b += 2) P.heart(o, t + b * s, g); },
    stomp(o, t, s, m, g, bi) { for (let b = 0; b < m; b++) P.stomp(o, t + b * s, g * (b % 2 ? .7 : 1)); if (bi % 4 === 0) P.crash(o, t, g * .25); },
    timpbell(o, t, s, m, g, bi, cb) { P.timp(o, t, g, midi(low(cb[0], 36))); for (let b = 0; b < m; b++) P.sleigh(o, t + b * s, g * .18); if (bi % 4 === 0) P.ting(o, t, g * .3); },
    bell1(o, t, s, m, g) { P.ting(o, t, g); P.sleigh(o, t, g * .6); }
  };
  function playBar(o, T, S, bi, t0) {
    const s = 60 / T.bpm, cb = S.bars[bi], N = (ins, n, b, d, g) => I[ins](o.g, midi(n), t0 + b * s, d * s, g);
    for (const [n, b, d] of S.notes[bi]) for (const [ins, g, tr] of T.lead) N(ins, n + tr, b, d, g * (b % 1 ? .85 : 1));
    for (const [st, g] of T.comp || []) COMP[st](N, cb, T.m, g, bi);
    if (T.perc) PERC[T.perc[0]](o.g, t0, s, T.m, T.perc[1], bi, cb);
  }
  // ---------- 배경음 층 ----------
  const LAYER = {
    tune(o, name) { const T = TUNES[name], S = prep(T), len = T.m * 60 / T.bpm; let si = 0, bi = 0, t = c.currentTime + .12; o.iv.push(setInterval(() => { if (t < c.currentTime) t = c.currentTime + .05; while (t < c.currentTime + .6) { playBar(o, T, S[si], bi, t); t += len; if (++bi >= S[si].bars.length) { bi = 0; si = (si + 1) % S.length; } } }, 120)); },
    wind(o, g, f) {
      const s = c.createBufferSource(); s.buffer = noise; s.loop = true; const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.6;
      const a = c.createGain(); a.gain.value = g * 2.2; const l1 = c.createOscillator(), l2 = c.createOscillator(), d1 = c.createGain(), d2 = c.createGain();
      l1.frequency.value = .11; l2.frequency.value = .073; d1.gain.value = f * .45; d2.gain.value = g; l1.connect(d1); d1.connect(b.frequency); l2.connect(d2); d2.connect(a.gain);
      s.connect(b); b.connect(a); a.connect(o.g); [s, l1, l2].forEach(x => { x.start(); o.src.push(x); });
    },
    loopNoise(o, g, f, type, lfo, depth) { const s = c.createBufferSource(); s.buffer = noise; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; const a = c.createGain(); a.gain.value = g; s.connect(b); b.connect(a); a.connect(o.g); s.start(); o.src.push(s); if (lfo) { const l = c.createOscillator(), d = c.createGain(); l.frequency.value = lfo; d.gain.value = g * depth; l.connect(d); d.connect(a.gain); l.start(); o.src.push(l); } },
    chime(o, every, g) { const S = [84, 86, 88, 91, 93, 96]; loop(o, () => { box(o.g, midi(S[Math.random() * 6 | 0]), c.currentTime + .05, g * R(.5, 1)); return every * R(.5, 1.5); }); },
    pulse(o, bpm, g) { grid(o, 60 / bpm, t => P.heart(o.g, t, g)); },
    drip(o, every, g) { loop(o, () => { tone(o.g, R(700, 1000), c.currentTime + .05, .13, g, { to: 1700, rev: true }); return every * R(.7, 1.3); }); },
    sandloop(o, g) { LAYER.loopNoise(o, g * 1.6, 6000, 'bandpass', .7, .4); loop(o, () => { tone(o.g, R(3500, 6500), c.currentTime + .03, .02, g * .8); return R(.04, .16); }); },
    grind(o, g) { LAYER.loopNoise(o, g * 3, 170, 'lowpass', 9, .7); },
    crackle(o, g) { LAYER.loopNoise(o, g * .5, 260, 'lowpass', .3, .4); loop(o, () => { const t = c.currentTime + .03, big = Math.random() < .15; hiss(o.g, t, big ? .05 : .018, g * (big ? 1.6 : R(.3, .9)), R(1500, 4500), 900, { q: 1.5 }); return R(.05, .32); }); },
    toys(o, g) { loop(o, () => { const t = c.currentTime + .05, n = 3 + Math.random() * 6 | 0; for (let i = 0; i < n; i++) tone(o.g, R(420, 1000), t + i * .085, .06, g, { type: 'triangle' }); return R(1.4, 3.6); }); },
    fallarp(o, g) { let k = 0; grid(o, .11, t => { box(o.g, midi(100 - (k % 18) * 2), t, g * (1 - (k % 18) / 28), false); k++; }); grid(o, 1.5, t => voice(o.g, 660, t, 2.6, g * .45, { type: 'sawtooth', lp: 1200, to: 165, glide: 2.8, a: .7, rel: .3, det: 8, rev: true })); }
  };
  function loop(o, f) { const go = () => { if (o.dead) return; o.tm.push(setTimeout(go, f() * 1000)); if (o.tm.length > 60) o.tm.splice(0, 40); }; o.tm.push(setTimeout(go, R(200, 900))); }
  function grid(o, step, f) { let t = c.currentTime + .15; o.iv.push(setInterval(() => { if (t < c.currentTime) t = c.currentTime + .05; while (t < c.currentTime + .5) { f(t); t += step; } }, 180)); }
  function scene(list) {
    if (!c || !list) return;
    const now = c.currentTime, key = JSON.stringify(list);
    if (cur && cur.key === key) return;            // 같은 분위기면 끊지 않고 이어 갑니다
    if (cur) { const old = cur; old.dead = true; old.tm.forEach(clearTimeout); old.iv.forEach(clearInterval); old.g.gain.setTargetAtTime(0, now, .22); setTimeout(() => { old.src.forEach(s => { try { s.stop(); } catch (e) {} }); old.g.disconnect(); }, 2200); }
    const o = cur = { key, g: c.createGain(), src: [], tm: [], iv: [] }; o.g.gain.setValueAtTime(0, now); o.g.gain.linearRampToValueAtTime(1, now + .5); o.g.connect(amb);
    list.forEach(([k, ...a]) => LAYER[k](o, ...a));
  }

  // ---------- 효과음 ----------
  const up = (t, ns, step, g) => ns.forEach((m, i) => box(fx, midi(m), t + i * step, g));
  const crunch = (t, g) => { hiss(fx, t, .13, g, 1500, 600, { q: 1.2 }); for (let i = 0; i < 4; i++) hiss(fx, t + R(0, .1), .015, g * .6, R(2500, 5000), 2000, { q: 2 }); };
  const creak = (t, dur, f0, f1, g) => { const o = c.createOscillator(), l = c.createOscillator(), d = c.createGain(), a = c.createGain(), b = c.createBiquadFilter(), e = env(t, .05, dur, g); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur); l.type = 'square'; l.frequency.setValueAtTime(18, t); l.frequency.linearRampToValueAtTime(34, t + dur); d.gain.value = .5; a.gain.value = .5; l.connect(d); d.connect(a.gain); b.type = 'bandpass'; b.frequency.value = 950; b.Q.value = 4; o.connect(b); b.connect(a); a.connect(e); e.connect(fx); e.connect(rev); [o, l].forEach(x => { x.start(t); x.stop(t + dur + .1); }); };
  // 두드린 물체의 울림: [주파수, 크기, 울림 길이(초)]를 여러 개 겹침
  const modal = (t, ps, g = 1, rv) => ps.forEach(([f, a, d]) => tone(fx, f, t, d, a * g, { a: .0015, rev: rv }));
  const click = (t, g, f = 3000, d = .012) => hiss(fx, t, d, g, f, f * .6, { q: .7, a: .001 });
  const bar = (t, f, g, len) => { click(t, g * .5, 4500, .008); modal(t, [[f, 1, len], [f * 2.76, .34, len * .3], [f * 5.4, .16, len * .12], [f * 8.93, .07, len * .06]], g, true); tone(fx, f * .5, t, len * .5, g * .18, { type: 'triangle' }); };
  const bubble = (t, f, g) => tone(fx, f, t, R(.012, .04), g, { a: .002, to: f * R(1.05, 1.18) });
  const knock = (t, g, wood) => { const f = wood ? R(380, 900) : R(900, 2200); click(t, g * .7, wood ? 2500 : 5000, .006); modal(t, [[f, 1, wood ? R(.035, .07) : R(.02, .04)], [f * R(2.2, 2.9), .45, .025], [f * R(4.5, 5.8), .2, .012]], g); };
  const FX = {
    twinkle: t => up(t, [84, 88, 91, 96, 100], .07, .16),
    voice: t => { [36, 43, 48, 55, 60, 64].forEach((m, i) => voice(fx, midi(m), t + i * .05, 2.2, .05, { type: 'sawtooth', lp: 900, a: .5, det: 6, rel: .5, rev: true })); bell(fx, 523, t + .5, .1, 3); up(t + 1.1, [72, 79, 84], .16, .1); },
    press: t => { tone(fx, 1300, t, .05, .35, { type: 'square', to: 500 }); tone(fx, 170, t, .14, .45); tone(fx, 300, t + .05, .9, .14, { to: 1500, a: .1, rev: true }); up(t + .15, [76, 81, 88, 93], .07, .2); hiss(fx, t + .05, .8, .25, 1500, 6000, { q: 1.5, a: .15, rev: true }); },
    think: t => { [0, .5, 1, 1.5].forEach((d, i) => P.block(fx, t + d, .25, i % 2)); pluck(fx, midi(64), t + .25, .2); pluck(fx, midi(69), t + 1.25, .2); },
    name: t => { box(fx, midi(79), t, .16); box(fx, midi(84), t + .22, .16); [60, 67].forEach(m => voice(fx, midi(m), t, 1.4, .03, { type: 'triangle', a: .3, rel: .4, rev: true })); },
    vortex: t => { hiss(fx, t, 1.9, .5, 250, 3800, { q: 2.5, a: 1.2 }); tone(fx, 180, t, 1.7, .12, { to: 1300, a: .9, rev: true }); up(t + 1.45, [72, 79, 84, 88, 91, 96], .05, .2); tone(fx, 70, t + 1.45, 1.2, .5, { to: 35 }); },
    warp: t => { hiss(fx, t, 1.4, .6, 200, 5000, { q: 2, a: 1.1 }); tone(fx, 1500, t, 1.3, .1, { to: 90, a: .2, rev: true }); for (let i = 0; i < 16; i++) box(fx, midi(100 - i * 2), t + i * .075, .1); tone(fx, 80, t + 1.3, 1.4, .42, { to: 32 }); hiss(fx, t + 1.3, 1.3, .4, 5000, 300, { q: 1.2, rev: true }); up(t + 1.5, [60, 67, 72, 76, 79, 84, 88, 91], .07, .16); [57, 64, 69, 72].forEach(m => voice(fx, midi(m), t + 1.4, 1.2, .05, { type: 'triangle', a: .2, rel: .3, rev: true })); },
    steps: t => [0, .3, .6, .9].forEach((d, i) => crunch(t + d, i % 2 ? .8 : .95)),
    echo: t => [0, .45, .9, 1.35].forEach((d, i) => { tone(fx, i % 2 ? 700 : 850, t + d, .05, .3, { rev: true }); hiss(fx, t + d, .04, .3, 1800, 900, { q: 2, rev: true }); }),
    slide: t => { hiss(fx, t, 1.3, .55, 500, 3200, { q: 2, a: .6, peak: .8, f2: 1800 }); tone(fx, 380, t, 1.2, .12, { to: 1700, a: .3, rev: true }); },
    thump: t => { hiss(fx, t, .45, .5, 700, 160, { type: 'lowpass' }); tone(fx, 150, t, .28, .4, { to: 65 }); hiss(fx, t + .1, .6, .1, 4000, 2000); },
    sand: t => { hiss(fx, t, 2.4, .17, 5200, 6800, { q: .8, a: .4 }); for (let i = 0; i < 26; i++) tone(fx, R(3500, 6500), t + R(0, 2.1), .02, .03); },
    rumble: t => { for (let i = 0; i < 22; i++) { hiss(fx, t + i * .1, .14, .6, R(170, 330), 130, { type: 'lowpass' }); tone(fx, R(70, 110), t + i * .1, .1, .28, { type: 'sawtooth' }); } tone(fx, 55, t, 2.2, .4, { a: .2 }); },
    run: t => { let x = t; for (let i = 0; i < 14; i++) { hiss(fx, x, .06, .5, i % 2 ? 900 : 700, 260, { q: 1.4 }); tone(fx, 170, x, .06, .22, { to: 90 }); x += .15 - i * .004; } },
    dash: t => { for (let i = 0; i < 8; i++) { hiss(fx, t + i * .11, .05, .45, i % 2 ? 900 : 700, 260, { q: 1.4 }); tone(fx, 170, t + i * .11, .05, .2, { to: 90 }); } },
    climb: t => [0, .32, .64, .96].forEach((d, i) => { tone(fx, 140 + i * 25, t + d, .1, .4, { to: 80 }); hiss(fx, t + d, .07, .35, 900, 400, { q: 1.4 }); }),
    blink: t => [0, .5, 1].forEach((d, i) => tone(fx, 880 - i * 110, t + d, .2, .3 - i * .08, { type: 'square' })),
    open: t => { tone(fx, 1200, t, .05, .3, { type: 'square', to: 500 }); tone(fx, 160, t, .15, .4); for (let i = 0; i < 16; i++) hiss(fx, t + .35 + i * .1, .16, .45, 220 + i * 14, 140, { type: 'lowpass' }); up(t + 1.9, [67, 72, 76, 79], .09, .18); },
    badge: t => { up(t, [72, 76, 79, 84], .1, .2); up(t + .45, [88, 91, 96], .06, .13); [60, 64, 67].forEach(m => tone(fx, midi(m), t + .4, 1.5, .07, { type: 'triangle', a: .05, rev: true })); },
    nums: t => { [76, 79, 83, 86].forEach((m, i) => box(fx, midi(m), t + i * .4, .22)); box(fx, midi(88), t + 1.75, .12); box(fx, midi(90), t + 1.95, .12); },
    drips: t => [0, .7, 1.4].forEach((d, i) => tone(fx, 720 + i * 50, t + d, .15, .32, { to: 1700, rev: true })),
    idea: t => { box(fx, midi(79), t, .22); box(fx, midi(84), t + .14, .26); box(fx, midi(88), t + .28, .22); },
    unlock: t => { [0, .13].forEach((d, i) => { hiss(fx, t + d, .05, .7, 2600 - i * 900, 1200, { q: 2 }); tone(fx, 420 - i * 120, t + d, .07, .25, { type: 'square' }); }); up(t + .4, [72, 79, 84], .09, .18); },
    gust: t => { hiss(fx, t, 2.6, 1.1, 320, 1150, { q: 4, a: .9, peak: .5, f2: 280, rev: true }); hiss(fx, t, 2.4, .2, 900, 2400, { q: 2, a: 1, peak: .5, f2: 700 }); },
    slip: t => { tone(fx, 900, t, .75, .2, { to: 210, a: .03 }); hiss(fx, t, .7, .1, 4500, 1400); },
    tighten: t => { creak(t, .22, 300, 520, .8); creak(t + .35, .25, 380, 700, .85); },
    pluck: t => pluck(fx, 660, t, .45),
    wobble: t => [0, .3, .6, .9].forEach((d, i) => { tone(fx, i % 2 ? 330 : 280, t + d, .25, .2, { to: i % 2 ? 280 : 330 }); creak(t + d, .12, 500, 600, .08); }),
    pop: t => { tone(fx, 260, t, .22, .4, { to: 1250 }); hiss(fx, t + .2, .05, .4, 1800, 900); up(t + .28, [84, 88, 91], .06, .17); },
    toss: t => hiss(fx, t, .38, .6, 700, 3600, { q: 2, a: .08, peak: .5, f2: 500 }),
    lub: t => { let x = t; for (let i = 0; i < 5; i++) { P.heart(fx, x, .5 + i * .08); x += .62 - i * .08; } },
    breath: t => hiss(fx, t, 1.6, .45, 1300, 550, { q: .8, a: .35 }),
    shoot: t => { hiss(fx, t, .3, .5, 700, 3200, { q: 2, a: .05 }); tone(fx, 480, t + .1, 1.8, .14, { to: 1700, a: .25, rev: true }); },
    // ── 문제를 푸는 다섯 소리: 실제 물체가 울리는 방식(부딪힘 + 여러 울림)을 흉내 냄 ──
    // 종: 눈뭉치 "퍽" → 추가 때리는 쇳소리 → 부분음마다 살짝 어긋난 두 줄기가 웅웅거리며 길게 울림
    bigbell: t => { hiss(fx, t, .1, .5, 1200, 400, { q: .7, a: .003 }); tone(fx, 160, t, .1, .28, { to: 70 });
      const s = t + .06, f = 370, G = .62; click(s, .5, 4200, .02); tone(fx, 640, s, .05, .2, { to: 380 }); modal(s, [[f * 5.33, .07, .9], [f * 6.9, .05, .6], [f * 8.6, .04, .4], [f * 11.2, .025, .22]], G, true);
      [[.5, .12, 6], [1, .25, 5], [1.183, .22, 4.2], [1.506, .12, 3.2], [2, .32, 3.8], [2.51, .14, 2.6], [2.66, .12, 2.3], [3.01, .12, 2], [4.1, .1, 1.5]].forEach(([r, a, L], i) => { tone(fx, f * r, s, L, a * G * .6, { a: .003, rev: true }); tone(fx, f * r * (1.0018 + (i % 3) * .0009), s, L * .92, a * G * .42, { a: .003 }); }); },
    // 단추: 플라스틱 "딸깍" + 통 울림 → 작은 스피커에서 나는 "삐—!" → 단추가 올라오는 소리
    buzzer: t => { click(t, .5, 2600); modal(t, [[310, .3, .06], [520, .18, .04], [1250, .1, .03]]); tone(fx, 120, t, .09, .4, { to: 60 });
      const s = t + .07, dur = .5, g = c.createGain(), hp = c.createBiquadFilter(), pk = c.createBiquadFilter(), lp = c.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 300; pk.type = 'peaking'; pk.frequency.value = 2100; pk.Q.value = 1.1; pk.gain.value = 8; lp.type = 'lowpass'; lp.frequency.value = 5600;
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.115, s + .006); g.gain.setValueAtTime(.115, s + dur); g.gain.linearRampToValueAtTime(0, s + dur + .025);
      [[466, 'square', 1], [469.5, 'sawtooth', .7], [233.4, 'square', .4]].forEach(([f, ty, a]) => { const o = c.createOscillator(), q = c.createGain(); o.type = ty; o.frequency.value = f; q.gain.value = a; o.connect(q); q.connect(hp); o.start(s); o.stop(s + dur + .05); });
      const l = c.createOscillator(), ld = c.createGain(); l.type = 'square'; l.frequency.value = 61; ld.gain.value = .022; l.connect(ld); ld.connect(g.gain); l.start(s); l.stop(s + dur + .05);
      hp.connect(pk); pk.connect(lp); lp.connect(g); g.connect(fx); const rg = c.createGain(); rg.gain.value = .35; g.connect(rg); rg.connect(rev); click(s + dur + .04, .22, 2200); modal(s + dur + .04, [[420, .1, .04]]); },
    // 정답: 실로폰 "딩-동-댕!" (도-미-솔)
    correct: t => { [[84, 0, .9], [88, .24, .9], [91, .48, 2.3]].forEach(([m, d, L]) => bar(t + d, midi(m), .3, L)); bar(t + .48, midi(79), .1, 1.6); },
    // 성공: "띠리링~" 빠르게 올라가는 실로폰과 반짝이는 꼬리
    success: t => { [79, 84, 88, 91, 96].forEach((m, i) => bar(t + i * .075, midi(m), .32 - i * .02, i > 3 ? 1.9 : .7));
      [96, 100, 103, 108].forEach((m, i) => tone(fx, midi(m), t + .42 + i * .05, .9, .07, { rev: true })); hiss(fx, t + .35, 1.1, .1, 7000, 11000, { type: 'highpass', a: .2, rev: true }); },
    // 낚시 성공: 열쇠가 "쏙" → "첨벙!"(물 덩어리 + 물보라) → 보글보글 공기 방울 → "똑… 똑" 물방울
    splash: t => { tone(fx, 420, t, .09, .28, { to: 1300, a: .004 }); const s = t + .1;
      tone(fx, 260, s, .14, .4, { to: 90 }); hiss(fx, s, .3, .8, 900, 350, { type: 'lowpass', a: .006 }); hiss(fx, s, .5, .55, 6000, 1500, { type: 'lowpass', a: .008, q: .5 });
      hiss(fx, s + .02, 1.1, .3, 2600, 800, { q: .5, a: .03, rev: true }); hiss(fx, s + .03, .7, .2, 4200, 7000, { q: .6, a: .04, rev: true });
      for (let i = 0; i < 130; i++) { const u = Math.random() ** 2; bubble(s + .03 + u * .95, R(600, 2200) * (1 + u * 1.2), R(.025, .085) * (1 - u * .5)); }
      [.95, 1.5].forEach((d, i) => { const f = R(950, 1250); tone(fx, f, s + d, .06, .15 - i * .04, { to: f * 1.7, a: .003, rev: true }); click(s + d, .08, 5000, .006); }); },
    // 장난감 괴물: "삐걱" 기우뚱 → 블록이 "와르르르" 쏟아지고 몇 개는 통통 튐 → "쿵" → 삑 → "펑!"
    tumble: t => { creak(t, .28, 300, 210, .1); const s = t + .25; hiss(fx, s, 1.4, .26, 420, 140, { type: 'lowpass', a: .25 }); hiss(fx, s + .05, 1.6, .13, 2600, 1500, { q: .6, a: .5 });
      for (let i = 0; i < 120; i++) { const u = ((Math.random() + Math.random()) / 2) ** 1.3, k = Math.sin(Math.PI * Math.min(1, u * 1.15)); knock(s + .05 + u * 1.65, R(.06, .17) * (.45 + k * .55), Math.random() < .6); }
      for (let b = 0; b < 5; b++) { let d = R(.5, 1.25), gap = R(.13, .2), g = R(.13, .2); const w = b % 2 === 0; for (let n = 0; n < 5; n++) { knock(s + d, g, w); d += gap; gap *= .62; g *= .7; } }
      [.3, .62, .95].forEach((d, i) => tone(fx, 115 - i * 9, s + d, .16, .26, { to: 50 })); P.stomp(fx, s + 1.5, .55); knock(s + 1.5, .3, true); modal(s + 1.5, [[240, .3, .16], [410, .2, .1]]); hiss(fx, s + 1.5, .4, .35, 600, 150, { type: 'lowpass' });
      tone(fx, 900, s + 1.72, .09, .12, { to: 1500, type: 'triangle' }); tone(fx, 1500, s + 1.82, .13, .1, { to: 780, type: 'triangle' }); FX.poof(s + 2.15); },
    clatter: t => [0, .16, .75, .91].forEach(d => { hiss(fx, t + d, .1, .55, 800, 300, { q: 1.6 }); tone(fx, 150, t + d, .1, .32, { type: 'triangle' }); }),
    creak: t => { creak(t, 1.5, 170, 330, .3); tone(fx, 60, t + 1.5, .5, .4, { to: 40 }); },
    rattle: t => { for (let i = 0; i < 18; i++) tone(fx, R(420, 1000), t + i * .085 + R(0, .03), .06, .22, { type: 'triangle' }); },
    vroom: t => [0, .55].forEach(d => { const o = c.createOscillator(), l = c.createOscillator(), q = c.createGain(), b = c.createBiquadFilter(), e = env(t + d, .04, .5, .4); o.type = 'sawtooth'; o.frequency.setValueAtTime(90, t + d); o.frequency.linearRampToValueAtTime(190, t + d + .3); o.frequency.linearRampToValueAtTime(130, t + d + .5); l.frequency.value = 42; q.gain.value = 30; l.connect(q); q.connect(o.frequency); b.type = 'lowpass'; b.frequency.value = 700; o.connect(b); b.connect(e); e.connect(fx); [o, l].forEach(x => { x.start(t + d); x.stop(t + d + .6); }); }),
    growl: t => { const o = c.createOscillator(), l = c.createOscillator(), d = c.createGain(), b = c.createBiquadFilter(), e = env(t, .12, 1.6, .6); o.type = 'sawtooth'; o.frequency.setValueAtTime(105, t); o.frequency.linearRampToValueAtTime(165, t + .4); o.frequency.linearRampToValueAtTime(70, t + 1.6); l.frequency.value = 24; d.gain.value = 22; l.connect(d); d.connect(o.frequency); b.type = 'bandpass'; b.Q.value = 1.2; b.frequency.setValueAtTime(450, t); b.frequency.linearRampToValueAtTime(950, t + .45); b.frequency.linearRampToValueAtTime(350, t + 1.6); o.connect(b); b.connect(e); e.connect(fx); e.connect(rev); [o, l].forEach(x => { x.start(t); x.stop(t + 1.7); }); hiss(fx, t, 1.4, .25, 500, 300, { a: .15 }); P.stomp(fx, t, .5); },
    heave: t => [0, .5].forEach(d => { hiss(fx, t + d, .3, .4, 400, 1500, { q: 1.5, a: .15 }); P.stomp(fx, t + d + .28, .45); }),
    poof: t => { hiss(fx, t, .7, .7, 1800, 220, { type: 'lowpass' }); tone(fx, 200, t, .25, .4, { to: 70 }); up(t + .25, [79, 84, 88, 91], .06, .16); },
    golden: t => { for (let i = 0; i < 13; i++) tone(fx, 190 + i * 14 + R(-14, 14), t + i * .06, .08, .1, { type: 'sawtooth' }); up(t + .85, [60, 67, 72, 76, 79, 84], .07, .2); [60, 64, 67, 72].forEach(m => voice(fx, midi(m), t + .9, 1.6, .045, { type: 'sawtooth', lp: 2200, a: .15, det: 5, rel: .3, rev: true })); P.crash(fx, t + .9, .2); },
    reveal: t => { [[60, 0], [64, .16], [67, .32], [72, .48]].forEach(([m, d]) => I.brass(fx, midi(m), t + d, d > .4 ? 1.4 : .15, .09)); [48, 60, 64, 67].forEach(m => I.brass(fx, midi(m), t + .48, 1.4, .05)); P.timp(fx, t + .48, .4, 65.4); P.crash(fx, t + .48, .22); up(t + .7, [84, 88, 91, 96], .08, .13); },
    handbell: t => [0, .22].forEach((d, i) => bell(fx, 1250 - i * 60, t + d, .2, 2)),
    gift: t => { [[67, 0], [67, .13], [67, .26], [72, .4]].forEach(([m, d]) => [0, 4, 7].forEach(k => tone(fx, midi(m + k), t + d, d > .3 ? 1.1 : .14, .1, { type: 'triangle', rev: true }))); up(t + .5, [84, 88, 91, 96, 100], .06, .13); },
    fly: t => { for (let i = 0; i < 14; i++) P.sleigh(fx, t + i * .13, .3); hiss(fx, t + .3, 1.9, .25, 400, 2600, { q: 1.5, a: .8 }); up(t + 1.2, [84, 86, 88, 91, 96], .09, .1); },
    finale: t => { [[72, 0], [72, .18], [72, .36], [76, .54], [79, .9]].forEach(([m, d]) => [0, -5, -12].forEach(k => I.brass(fx, midi(m + k), t + d, d > .8 ? 1.6 : .15, .06))); [1, 1.25, 1.5].forEach(d => bell(fx, 1050, t + d, .13, 2)); up(t + 1, [84, 88, 91, 96, 100, 103], .07, .13); P.crash(fx, t + .9, .2); },
    page: t => { hiss(fx, t, .5, .5, 900, 3600, { q: .9, a: .16, peak: .55, f2: 1300 }); hiss(fx, t + .05, .4, .16, 5200, 7200, { q: 1.2, a: .1 }); for (let i = 0; i < 9; i++) hiss(fx, t + R(.05, .42), .02, R(.08, .22), R(2200, 5200), 2000, { q: 2 }); hiss(fx, t + .5, .13, .4, 520, 170, { type: 'lowpass' }); }
  };
  [72, 74, 76, 79, 84].forEach((m, i) => FX['n' + (i + 1)] = t => { box(fx, midi(m), t, .3); tone(fx, midi(m - 12), t, .5, .15, { type: 'triangle' }); });
  return {
    init, scene, vol,
    play(n) { if (c && FX[n]) FX[n](c.currentTime + .01); },
    set(k, v) { vol[k] = v; if (c) (k === 'amb' ? amb : k === 'voi' ? voi : fx).gain.setTargetAtTime(k === 'amb' ? v * dk : v, c.currentTime, .05); },
    ctx: () => c, voice: () => voi,
    duck(k) { dk = k; if (c) amb.gain.setTargetAtTime(vol.amb * dk, c.currentTime, .3); },   // 목소리가 나올 때 배경음을 낮춤
    pause() { if (c) c.suspend(); }, resume() { if (c && c.state !== 'running') c.resume(); },
    names: Object.keys(FX), check: () => Object.entries(TUNES).flatMap(([k, T]) => prep(T).map((s, i) => s.off ? `${k}#${i}: ${s.off}` : null)).filter(Boolean)
  };
})();
