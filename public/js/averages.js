// The averages desk: a chart made to be put on screen, a playlist of every average, and the polls behind it.
import { $, $$, esc, data, date, MON, DAY, ms, lead, reveal, roll, calm, tip, csv } from './lib.js';
import { SEL, lineCols } from './pages.js';

const NM = { 'trump-approval': 'Trump job approval', 'generic-ballot': '2026 generic ballot', 'generic-ballot-2028': '2028 generic ballot', 'vance-favorability': 'JD Vance favorability', 'right-wrong-track': 'Direction of the country', '2028-gop-primary': '2028 Republican primary', '2028-dem-primary': '2028 Democratic primary' };
const MAIN = ['trump-approval', 'generic-ballot-2028', 'right-wrong-track', 'vance-favorability', '2028-dem-primary', '2028-gop-primary', 'generic-ballot'];
import { ink, mix } from './state.js';
import { SHORT } from './names.js';
const DEEP = { '#ee4f6a': '#d92644', '#4a92ef': '#1771dd', '#23a878': '#12835a', '#dd6b22': '#b9500f', '#f2a93b': '#b97400', '#2ec5b6': '#0f8579', '#a877ea': '#7d43c9', '#e86a9a': '#c73a72', '#7fc34b': '#4a8a1c', '#d9742e': '#b9500f', '#8f9bff': '#4c5bd4', '#c9b7da': '#6f5a83' };
const BG = { dark: ['Dark', '#110019'], light: ['White', '#f7f7f7'], green: ['Green screen', '#00b140'] };
const FMT = { wide: ['Wide 16:9', 1600, 900], tall: ['Tall 9:16', 900, 1600], lower: ['Lower third', 1600, 900] };
const iso = t => new Date(t).toISOString().slice(0, 10), longDate = s => { const [y, m, d] = s.split('-').map(Number); return `${MON[m - 1]} ${d}, ${y}`; };
const press = (b, x) => $$('button', b).forEach(y => y.setAttribute('aria-pressed', y === x));
const pair = id => /^2028-(vance|rubio)-/.test(id), ballot = id => id.startsWith('generic');

/* one shape for every average: names, colors, a line per name, polls */
function pack(A, Q, E, id) {
  const q = Q.find(x => x.id === id), a = A.find(x => x.id === id), o = q || a, n = o.line.length, t0 = ms(o.start);
  return { id, q, a, n, t0, polls: o.polls, count: o.n, line: o.line, names: q ? q.names : [a.a.label, a.b.label], cols: q ? q.names.map(ink) : lineCols(a), title: NM[id] || `${a.a.label} v. ${a.b.label}`, day: i => iso(t0 + Math.round(i) * DAY), end: iso(t0 + (n - 1) * DAY), events: id === 'trump-approval' ? E.map(e => ({ ...e, i: (ms(e.d) - t0) / DAY })) : [] };
}
/* the gap in words, which never says more than the average does */
export function gap(P, a, b, short) { const g = Math.abs(a - b).toFixed(1); if (g === '0.0') return 'Tied';
  if (pair(P.id)) return `${a > b ? P.names[0] : P.names[1]} +${g}`; if (ballot(P.id)) return `${a > b ? P.names[0] : P.names[1]} +${g}`; return `Net ${a < b ? '\u2212' : '+'}${g}`; }
const at = (P, i, k) => { const f = Math.floor(i), v = P.line[f]?.[k], w = P.line[Math.min(P.n - 1, f + 1)]?.[k]; return v == null ? null : w == null ? v : v + (w - v) * (i - f); };

/* ---------- the stage ---------- */
let logo = {};
const art = c => logo[c] ||= (async () => { const t = await (await fetch('img/lockup-white.svg')).text(), i = new Image; i.src = 'data:image/svg+xml,' + encodeURIComponent((c === 'dark' ? t.replace(/#f7f7f7/gi, '#110019') : t).replace('<svg ', '<svg width="880" height="240" ')); await i.decode(); logo[c].i = i; })().catch(() => 0);
function stage(cv, host) {
  const g = cv.getContext('2d'); let P, o = {}, cur = 0, from = 0, playing = false, last = 0, raf = 0, W, H, S = 1, dom = null, ranks = null, speed = 1, changed = () => { }, xy = null, dirty = true;
  const F = (w, s) => `${w} ${s}px Anybody, sans-serif`, B = (w, s) => `${w} ${s}px "Instrument Sans", sans-serif`;
  const text = (s, x, y, f, c, al = 'left', mw) => { g.font = f; g.fillStyle = c; g.textAlign = al; const w = mw && g.measureText(s).width; if (w > mw) g.font = f.replace(/([\d.]+)px/, (_, p) => `${p * mw / w}px`); g.fillText(s, x, y); };
  const rr = (x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, Math.max(0, w), h, Math.min(r, Math.max(0, w) / 2, h / 2)); g.fillStyle = c; g.fill(); };
  const lockup = (x, y, h, light) => { const c = light ? 'dark' : 'white', i = logo[c]?.i; if (i) g.drawImage(i, x, y, h * 440 / 120, h); else art(c).then(() => { dirty = true; go(); }); };
  function size() { const [, w, h] = FMT[o.fmt]; W = w; H = h; const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); S = Math.max(.35, Math.min(1.6, r.width * k / W || 1)); cv.width = Math.round(W * S); cv.height = Math.round(H * S); dirty = true; go(); }
  const wrap = (s, f, mw) => { g.font = f; const L = ['']; for (const w of s.split(' ')) { const t = (L.at(-1) + ' ' + w).trim(); if (g.measureText(t).width > mw && L.at(-1)) L.push(w); else L[L.length - 1] = t; } return L; };
  function draw(dt) {
    const light = o.bg === 'light', key = o.bg === 'green', K = light ? { bg: '#f7f7f7', ink: '#110019', soft: '#57466a', line: '#ddd1e6', p: '#fff' } : { bg: '#110019', ink: '#f7f7f7', soft: '#bdb0c9', line: '#33203f', p: '#1d0b2a' };
    const col = P.cols.map(c => light ? DEEP[c] || (P.q ? mix(c, '#110019', .42) : c) : c); g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = 1; g.textBaseline = 'alphabetic'; g.lineJoin = g.lineCap = 'round';
    g.fillStyle = key ? '#00b140' : K.bg; g.fillRect(0, 0, W, H);
    if (o.fmt === 'lower') return lower(K, col, light);
    if (key) rr(22, 22, W - 44, H - 44, 34, K.bg);
    const tall = o.fmt === 'tall', px = tall ? 58 : 70, end = P.day(cur), I = tall ? { t: 140, ts: 76 } : { t: 118, ts: 64 };
    const tl = wrap(P.title, F(850, I.ts), tall ? W - px * 2 : P.q ? W - px * 2 : W - px * 2 - 60 - (g.font = F(850, 64), g.measureText(gap(P, at(P, cur, 0) ?? 0, at(P, cur, 1) ?? 0)).width)); tl.forEach((l, i) => text(l, px, I.t + i * I.ts * 1.02, F(850, I.ts), K.ink)); const ty = I.t + (tl.length - 1) * I.ts * 1.02;
    text(longDate(end), px, ty + (tall ? 58 : 48), B(600, tall ? 38 : 32), K.soft);
    if (P.q && o.race) race(K, col, tall, px, ty, dt); else lines(K, col, tall, px, ty, dt, light);
    const lh = tall ? 74 : 58; lockup(px - 6, H - (tall ? 128 : 94), lh, light); text('onpointpolitics.us', W - px, H - (tall ? 82 : 56), B(600, tall ? 30 : 26), K.soft, 'right');
  }
  function lines(K, col, tall, px, ty, dt, light) {
    const N = P.q ? 5 : 2, ks = [...Array(N).keys()], a = from, b = Math.max(cur, Math.min(P.n - 1, from + 24)), x0 = px + (tall ? 72 : 62), x1 = tall ? W - px - 14 : 1105, big = tall && !P.q, y0 = tall ? ty + (P.q ? 420 : 420) : 236, y1 = tall ? H - 250 : 738;
    // the scale follows what is on screen, with a little easing
    let lo = 1e9, hi = -1e9; const st = Math.max(1, Math.floor((b - a) / 500)); for (const k of ks) for (let i = Math.floor(a); i <= cur; i += st) { const v = at(P, i, k); if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
    for (const k of ks) { const v = at(P, cur, k); if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } } const pad = Math.max(1.5, (hi - lo) * .14); lo = Math.max(0, lo - pad); hi += pad;
    if (!dom || !playing) dom = [lo, hi]; else { const e = 1 - Math.pow(.02, dt); dom[0] += (lo - dom[0]) * e; dom[1] += (hi - dom[1]) * e; }
    const X = i => x0 + (i - a) / (b - a || 1) * (x1 - x0), Y = v => y1 - (v - dom[0]) / (dom[1] - dom[0] || 1) * (y1 - y0); xy = { X, a, b, x0, x1, y0, y1 };
    const gs = dom[1] - dom[0] > 34 ? 10 : dom[1] - dom[0] > 9 ? 5 : 2; for (let v = Math.ceil(dom[0] / gs) * gs; v < dom[1]; v += gs) { g.fillStyle = K.line; g.fillRect(x0, Y(v) - 1, x1 - x0, 2); text(v + '%', px, Y(v) + 8, B(500, tall ? 25 : 21), K.soft); }
    const mo = []; for (let i = Math.ceil(a); i <= b; i++) { const d = new Date(P.t0 + i * DAY); if (d.getUTCDate() === 1) mo.push([i, d]); } const ev = Math.max(1, Math.ceil(mo.length / (tall ? 5 : 8)));
    mo.forEach(([i, d], j) => { if ((mo.length - 1 - j) % ev === 0 && X(i) > x0 + 20 && X(i) < x1 - 20) text(MON[d.getUTCMonth()].slice(0, 3) + (d.getUTCMonth() === 0 || mo.length > 14 ? ` ${d.getUTCFullYear()}` : ''), X(i), y1 + 40, B(500, tall ? 25 : 21), K.soft, 'center'); });
    const step = Math.max(1, Math.floor((cur - a) / 420)), run = []; for (let i = Math.floor(a); i < cur; i += step) run.push(i); run.push(cur);
    // the space between the two lines takes the leader's color and gets stronger toward today
    if (!P.q) { let seg = [], who = null; const flush = () => { if (seg.length > 1) { const c = col[who], f = g.createLinearGradient(X(a), 0, X(cur), 0); f.addColorStop(0, c + '1c'); f.addColorStop(1, c + '78'); g.fillStyle = f; g.beginPath(); seg.forEach((i, j) => j ? g.lineTo(X(i), Y(at(P, i, 0))) : g.moveTo(X(i), Y(at(P, i, 0)))); [...seg].reverse().forEach(i => g.lineTo(X(i), Y(at(P, i, 1)))); g.fill(); } };
      for (const i of run) { const u = at(P, i, 0), v = at(P, i, 1); if (u == null || v == null) { flush(); seg = []; continue; } const w = u > v ? 0 : 1; if (w !== who) { if (seg.length) { seg.push(i); flush(); } seg = []; who = w; } seg.push(i); } flush(); }
    if (o.dots) for (const p of P.polls) { const i = (ms(p[0]) - P.t0) / DAY; if (i < a || i > cur) continue; for (const k of ks) { const v = p[4 + k]; if (v == null || v < dom[0] || v > dom[1]) continue; g.globalAlpha = Math.max(.34, 1 - (cur - i) / 9); g.fillStyle = col[k]; g.beginPath(); g.arc(X(i), Y(v), cur - i < 6 ? 8 : 4.5, 0, 7); g.fill(); } }
    g.globalAlpha = 1;
    if (o.news) for (const e of P.events) if (e.i >= a && e.i <= cur) { g.fillStyle = K.ink; g.globalAlpha = .5; g.fillRect(X(e.i) - 2, y1 - 12, 4, 14); g.globalAlpha = 1; }
    const ends = []; for (const k of [...ks].reverse()) { g.beginPath(); let pen = false; for (const i of run) { const v = at(P, i, k); if (v == null) { pen = false; continue; } pen ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v)); pen = true; } g.lineWidth = tall ? 17 : 15; g.strokeStyle = K.bg; g.stroke(); g.lineWidth = tall ? 10 : 8; g.strokeStyle = col[k]; g.stroke(); const v = at(P, cur, k); if (v != null) ends.push({ k, v, y: Y(v) }); }
    // line ends wear the rings of the mark
    for (const e of ends) for (const [r, c] of [[24, col[e.k]], [18, K.bg], [12, col[e.k]]]) { g.fillStyle = c; g.beginPath(); g.arc(X(cur), e.y, r, 0, 7); g.fill(); }
    ends.sort((p, q) => q.v - p.v); const lead = ends[0];
    if (big) { const cw = (W - px * 2 - 30) / 2; ends.sort((p, q) => p.k - q.k).forEach((e, i) => { const x = px + i * (cw + 30); text(P.names[e.k], x, ty + 156, B(650, 42), K.ink, 'left', cw); text(e.v.toFixed(1), x, ty + 308, F(850, 168), col[e.k], 'left', cw); }); text(gap(P, ends[0].v, ends[1].v), W - px, ty + 58, F(800, 46), K.ink, 'right'); }
    else { const h = P.q ? (tall ? 60 : 104) : 214, top = tall ? ty + 120 : 236, max = tall ? 0 : 800; let L = ends.map(e => ({ ...e, t: Math.max(top + h / 2, Math.min(max - h / 2, e.y)) }));
      if (tall) L.forEach((e, i) => { text(P.names[e.k], px + 34, top + 34 + i * h, B(650, 38), K.ink); rr(px, top + 10 + i * h, 20, 28, 8, col[e.k]); text(e.v.toFixed(1) + '%', W - px, top + 36 + i * h, F(800, 46), K.ink, 'right'); });
      else { for (let z = 0; z < 6; z++) for (let i = 1; i < L.length; i++) { const d = h - (L[i].t - L[i - 1].t); if (d > 0) { L[i - 1].t -= d / 2; L[i].t += d / 2; } } const u = Math.max(0, top + h / 2 - L[0].t), w = Math.max(0, L.at(-1)?.t + h / 2 - max); L.forEach(e => e.t += u - w);
        for (const e of L) { g.strokeStyle = col[e.k]; g.lineWidth = 4; g.beginPath(); g.moveTo(X(cur) + 30, e.y); g.bezierCurveTo(x1 + 52, e.y, x1 + 30, e.t, x1 + 66, e.t); g.stroke(); const x = x1 + 84; if (P.q) { text(P.names[e.k], x, e.t - 18, B(650, 28), K.ink); text(e.v.toFixed(1) + '%', x, e.t + 38, F(850, 60), col[e.k]); } else { text(P.names[e.k], x, e.t - 56, B(650, 34), K.ink, 'left', W - px - x); text(e.v.toFixed(1), x, e.t + 62, F(850, 150), col[e.k], 'left', 385); } } } }
    const E = o.news && P.events.filter(e => cur - e.i >= 0 && cur - e.i < (b - a) * .09 + 5).at(-1);
    if (!tall) { if (E && (playing || cur < P.n - 1)) { const wl = wrap(E.t, F(750, 30), 470); wl.forEach((l, i) => text(l, W - px, 92 + i * 36, F(750, 30), K.ink, 'right')); text(date(E.d), W - px, 92 + wl.length * 36, B(600, 24), K.soft, 'right'); } else if (!P.q && lead) text(gap(P, at(P, cur, 0), at(P, cur, 1)), W - px, 122, F(850, 64), K.ink, 'right'); }
    else if (E && (playing || cur < P.n - 1)) { text(E.t, px, y1 + 98, F(750, 34), K.ink, 'left', W - px * 2); text(date(E.d), px, y1 + 134, B(600, 27), K.soft); }
  }
  function race(K, col, tall, px, ty, dt) {
    const v = P.names.map((_, k) => at(P, cur, k) ?? 0), ord = v.map((x, k) => k).sort((a, b) => v[b] - v[a]), want = []; ord.forEach((k, i) => want[k] = i); if (!ranks) ranks = want.slice(); else { const e = calm ? 1 : 1 - Math.pow(.004, dt); ranks = ranks.map((r, k) => Math.abs(want[k] - r) < .004 ? want[k] : r + (want[k] - r) * e); }
    const y0 = tall ? ty + 120 : 212, y1 = tall ? H - 180 : 776, h = (y1 - y0) / 8, nx = tall ? 0 : (g.font = F(750, 36), Math.min(520, Math.max(...P.names.map(n => g.measureText(n).width)) + 24)), x0 = px + nx, mx = Math.max(...v, 12), full = W - px - x0 - (tall ? 170 : 160); xy = null;
    v.forEach((x, k) => { const y = y0 + ranks[k] * h, bw = Math.max(10, x / mx * full), bh = tall ? h * .46 : h * .7, by = tall ? y + h * .42 : y + h * .12; if (tall) text(P.names[k], px, y + h * .33, F(750, 38), K.ink); else text(P.names[k], x0 - 24, by + bh * .68, F(750, 36), K.ink, 'right', nx - 24);
      rr(x0, by, bw, bh, 16, col[k]); const r = bh / 2; if (bw > bh * 1.4) for (const [q, c] of [[.72, K.bg], [.46, col[k]]]) { g.fillStyle = c; g.beginPath(); g.arc(x0 + bw - r, by + r, r * q, 0, 7); g.fill(); } text(x.toFixed(1), x0 + bw + 18, by + bh * .76, F(850, tall ? 54 : 50), K.ink); });
    if (want.some((w, k) => w !== ranks[k])) dirty = true;
  }
  function lower(K, col, light) {
    const y = 654, h = 196, x = 60, w = W - 120; rr(x, y, w, h, 30, K.bg); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 30); g.clip();
    text(P.title, x + 40, y + 70, F(850, 46), K.ink, 'left', 470); text(`Average, ${longDate(P.day(cur))}`, x + 40, y + 112, B(600, 26), K.soft, 'left', 470); lockup(x + 36, y + 130, 48, light);
    const v = P.names.map((n, k) => ({ n, k, v: at(P, cur, k) ?? 0 })).sort((a, b) => b.v - a.v).slice(0, P.q ? 4 : 2), sx = x + 560, cw = (w - 600) / v.length;
    v.forEach((e, i) => { const X = sx + i * cw; if (P.q) { const l = SHORT[e.n] || e.n, f = e.n.slice(0, -l.length).trim(); text(f, X, y + 38, B(600, 23), K.soft, 'left', cw - 16); text(l, X, y + 68, B(700, 29), K.ink, 'left', cw - 16); } else text(e.n, X, y + 56, B(650, 32), K.ink, 'left', cw - 20); text(e.v.toFixed(1), X, y + 144, F(850, P.q ? 74 : 104), col[e.k], 'left', cw - 24); });
    if (!P.q) { const a = v[0].v, b = v[1].v, t = w - 640; rr(sx, y + 164, t * a / (a + b) - 4, 14, 7, col[v[0].k]); rr(sx + t * a / (a + b) + 4, y + 164, t * b / (a + b) - 4, 14, 7, col[v[1].k]); }
    else { const t = w - 640, s = v.reduce((a, e) => a + e.v, 0); let X = sx; v.forEach(e => { const q = t * e.v / s; rr(X, y + 164, q - 8, 14, 7, col[e.k]); X += q; }); } g.restore(); xy = null;
  }
  const loop = now => { raf = 0; if (!cv.isConnected) return; const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (playing) { const T = (P.q ? 14 : 11) / speed; cur = Math.min(P.n - 1, cur + dt * (P.n - 1 - from) / T); if (cur >= P.n - 1) { playing = false; speed = 1; } dirty = true; changed(cur, playing); } if (dirty) { dirty = false; draw(dt); } if (playing || dirty) go(); else last = 0; };
  const go = () => raf ||= requestAnimationFrame(loop); const ro = new ResizeObserver(size); ro.observe(cv);
  cv.onpointermove = e => { if (playing || !xy) return tip(); const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; if (x < xy.x0 || x > xy.x1 || y < xy.y0 || y > xy.y1 + 20) return tip(); const i = Math.min(cur, Math.round(xy.a + (x - xy.x0) / (xy.x1 - xy.x0) * (xy.b - xy.a))), ev = P.events.find(v => Math.abs(v.i - i) < (xy.b - xy.a) / 120); tip(`<b>${date(P.day(i))}</b>${P.names.slice(0, P.q ? 5 : 2).map((n, k) => [n, at(P, i, k), P.cols[k]]).filter(z => z[1] != null).sort((a, b) => b[1] - a[1]).map(z => `<span class="key" style="background:${z[2]}"></span> ${esc(z[0])} ${z[1].toFixed(1)}`).join('<br>')}${ev ? `<br><br>${esc(ev.t)}` : ''}`, e.clientX, e.clientY); };
  cv.onpointerleave = () => tip();
  return { set(p, opt) { const np = p !== P; P = p; o = opt; from = o.days && o.days < P.n ? P.n - o.days : 0; if (np) { cur = P.n - 1; playing = false; ranks = null; } cur = Math.max(from, cur); dom = null; size(); changed(cur, playing); }, play(s = 1) { if (cur >= P.n - 1.01) { cur = from; ranks = null; dom = null; } speed = s; playing = true; last = 0; changed(cur, true); go(); }, pause() { playing = false; changed(cur, false); }, toggle() { playing ? this.pause() : this.play(); }, seek(i) { playing = false; cur = Math.max(from, Math.min(P.n - 1, i)); dirty = true; changed(cur, false); go(); }, on(f) { changed = f; }, get cur() { return cur; }, get from() { return from; }, get playing() { return playing; }, redraw() { dirty = true; go(); } };
}

/* ---------- small pictures ---------- */
const mini = P => { const w = 200, h = 70, L = P.line, s = Math.max(0, P.n - 365), idx = [], m = Math.max(1, Math.floor((P.n - s) / 60)); for (let i = s; i < P.n; i += m) idx.push(i); if (idx.at(-1) !== P.n - 1) idx.push(P.n - 1); const N = P.q ? 4 : 2, v = idx.flatMap(i => L[i].slice(0, N)).filter(x => x != null), lo = Math.min(...v), hi = Math.max(...v), X = i => (i - s) / (P.n - 1 - s || 1) * (w - 12) + 3, Y = z => h - 7 - (z - lo) / (hi - lo || 1) * (h - 14), p = k => idx.filter(i => L[i][k] != null).map(i => `${X(i).toFixed(1)},${Y(L[i][k]).toFixed(1)}`);
  const c = P.cols, top = P.q ? 0 : L.at(-1)[0] > L.at(-1)[1] ? 0 : 1; return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${P.q ? '' : `<path d="M${p(0).join('L')}L${p(1).reverse().join('L')}Z" fill="${c[top]}" opacity=".28"/>`}${[...Array(N).keys()].reverse().map(k => `<path d="M${p(k).join('L')}" fill="none" stroke="${c[k]}" stroke-width="3.500" stroke-linejoin="round"/><circle cx="${X(P.n - 1)}" cy="${Y(L.at(-1)[k])}" r="5" fill="${c[k]}"/>`).join('')}</svg>`; };
const vals = P => P.line.at(-1).map((v, k) => [P.names[k], v, P.cols[k]]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]);

/* ---------- words ---------- */
const pc = v => v.toFixed(1) + ' percent', on = P => `as of ${longDate(P.end)}`;
function script(P) {
  const [a, b] = P.line.at(-1), z = P.n - 1, m = P.line[z - 30], src = `the On Point Politics polling average`;
  const was = m && !P.q ? ` A month earlier it was ${m[0].toFixed(1)} to ${m[1].toFixed(1)}.` : '';
  if (P.q) { const v = vals(P), k = P.id.includes('gop') ? 'Republican' : 'Democratic'; return `${v[0][0]} leads the 2028 ${k} primary with ${pc(v[0][1])}. ${v[1][0]} is at ${v[1][1].toFixed(1)} and ${v[2][0]} is at ${v[2][1].toFixed(1)}. That is ${src} of ${P.count} polls, ${on(P)}.`; }
  if (P.id === 'trump-approval') return `${pc(a)} approve of the job Donald Trump is doing and ${pc(b)} disapprove. That is a net of ${a < b ? 'minus' : 'plus'} ${Math.abs(a - b).toFixed(1)} in ${src} of ${P.count} polls, ${on(P)}.${was}`;
  if (P.id === 'vance-favorability') return `${pc(a)} view JD Vance favorably and ${pc(b)} view him unfavorably in ${src} of ${P.count} polls, ${on(P)}.${was}`;
  if (P.id === 'right-wrong-track') return `${pc(b)} say the country is on the wrong track and ${pc(a)} say it is on the right track in ${src} of ${P.count} polls, ${on(P)}.${was}`;
  const w = a > b ? 0 : 1, N = P.names, hi = Math.max(a, b).toFixed(1), lo = Math.min(a, b).toFixed(1), g = (hi - lo).toFixed(1);
  if (ballot(P.id)) return `${P.names[w]} lead ${P.names[1 - w]} ${hi} to ${lo} on the ${P.id.endsWith('2028') ? '2028' : '2026'} generic ballot, a gap of ${g} points, in ${src} of ${P.count} polls, ${on(P)}.${was}`;
  return `${N[w]} leads ${N[1 - w]} ${hi} to ${lo} for president in 2028, a gap of ${g} points, in ${src} of ${P.count} polls, ${on(P)}.`;
}
const copy = async (b, t, d) => { try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch { b.textContent = 'Select the text to copy it'; } setTimeout(() => b.textContent = d, 2200); };

/* ---------- the page ---------- */
export async function pAverages(el, sub) {
  const [A, Q, E] = await Promise.all([data('averages'), data('primaries-avg'), data('events'), document.fonts?.load('850 40px Anybody'), document.fonts?.load('600 30px "Instrument Sans"')]);
  const has = id => A.some(a => a.id === id) || Q.some(a => a.id === id); if (sub && has(sub)) SEL.avg = sub; if (!has(SEL.avg)) SEL.avg = 'trump-approval';
  const C = {}, get = id => C[id] ||= pack(A, Q, E, id); const small = innerWidth < 760;
  SEL.fmt ||= small ? 'tall' : 'wide'; SEL.bg ||= 'dark'; const O = SEL.o ||= { dots: true, news: true, race: true };
  const DS = ['newsom', 'harris', 'buttigieg', 'ossoff', 'ocasio-cortez'], RS = ['vance', 'rubio'];
  el.innerHTML = `<section class="desk"><div class="wrap"><div class="dhead"><h1>Polling averages</h1><p>Press play and it is ready for your video.</p><a class="btn line" href="#approval">Trump approval by state and county</a></div>
   <div class="deck"><div class="player"><div class="scr" id="scr" data-f="${SEL.fmt}"><canvas id="cv" role="img" tabindex="0"></canvas><button class="btn exit" id="exit">Close full screen</button></div>
     <div class="bar"><button class="playb" id="play" aria-label="Play"><svg viewBox="0 0 40 40" aria-hidden="true"><path class="pl" d="M13 8.500 32 20 13 31.500Z"/><path class="pa" d="M11 9h6.500v22H11zM22.500 9H29v22h-6.500z"/></svg></button><label class="scrub"><span class="vh">Day</span><input type="range" id="sc" min="0" step="1"></label><output id="day"></output><button class="btn line" id="fs">Full screen</button></div>
     <div class="opts"><div class="seg" id="rg" role="group" aria-label="Time range"></div><div class="seg" id="ft" role="group" aria-label="Shape">${Object.entries(FMT).map(([k, f]) => `<button data-v="${k}" aria-pressed="${k === SEL.fmt}">${f[0]}</button>`).join('')}</div><div class="seg" id="bg" role="group" aria-label="Background">${Object.entries(BG).map(([k, f]) => `<button data-v="${k}" aria-pressed="${k === SEL.bg}"><i style="background:${f[1]}"></i>${f[0]}</button>`).join('')}</div><div class="seg" id="tg" role="group" aria-label="Show"></div></div></div>
    <aside class="queue" aria-label="Every average"><div class="ql" id="ql">${MAIN.map(id => { const P = get(id), v = vals(P); return `<a class="qt" href="#averages-${id}" data-id="${id}">${mini(P)}<span><strong>${esc(P.title)}</strong>${v.slice(0, 2).map(x => `<span class="qv"><i class="key" style="background:${x[2]}"></i>${esc(x[0])} <b class="n">${x[1].toFixed(1)}</b></span>`).join('')}</span></a>`; }).join('')}</div></aside></div></div></section>
  <section class="sec air"><div class="wrap split even"><div><h2>Say it on air</h2><blockquote id="say"></blockquote><p class="acts"><button class="btn go" id="cp">Copy the script</button><button class="btn line" id="cr">Copy the credit line</button></p><p class="cap">Free to show in videos, streams and posts. Please credit On Point Politics.</p></div><div><h2>Then and now</h2><div id="then"></div></div></div></section>
  <section class="sec bar" id="t-board"><div class="wrap"><h2>2028, head to head</h2><p class="sub">The average of every poll that named both people. Pick a square to put it on the big screen.</p><div class="mx"><div class="mxr"><span></span>${DS.map(d => `<b>${esc(get('2028-vance-' + d).names[1])}</b>`).join('')}</div>${RS.map(r => `<div class="mxr"><b>${get('2028-' + r + '-harris').names[0]}</b>${DS.map(d => { const P = get(`2028-${r}-${d}`), [a, b] = P.line.at(-1), w = b > a ? 1 : 0; return `<a class="mc ${w ? 'd' : 'r'}" href="#averages-${P.id}" data-id="${P.id}" style="--g:${Math.min(1, Math.abs(a - b) / 12).toFixed(2)};--s:${(b / (a + b) * 100).toFixed(1)}%"><span class="vs">${P.names[1]} v. ${P.names[0]}</span><b class="n">${esc(P.names[w])} +${Math.abs(a - b).toFixed(1)}</b><i></i><small>${b.toFixed(1)} to ${a.toFixed(1)}, ${P.count} polls</small></a>`; }).join('')}</div>`).join('')}</div></div></section>
  <section class="sec"><div class="wrap"><h2 id="ph">The polls behind it</h2><p class="sub" id="ps"></p><div id="pl"></div><p style="margin-top:20px"><button class="btn line" id="more"></button> <button class="btn line" id="dlp">Download these polls as CSV</button> <a class="btn line" href="#pollsters">See every pollster graded</a></p></div></section>
  <section class="sec bar"><div class="wrap"><h2>How the average works</h2><ul class="how"><li><h3>Newer counts more</h3><p>A poll loses half its weight every 16 days.</p></li><li><h3>Better counts more</h3><p>Sample size, the voter screen and the grade the pollster holds in our ratings all set the weight.</p></li><li><h3>No poll takes over</h3><p>A single poll is held to about 15 percent, unless there are very few polls.</p></li><li><h3>Outliers are damped</h3><p>Three passes of a robust local regression shrink the pull of a stray result.</p></li></ul><p>ActiVote is not included. Our own polls are included, listed as On Point Polling, and weighed on the same scale as every other pollster.</p><p><a class="btn line" href="#methods-average">Read the full method</a></p></div></section>
  <div class="wrap next"><a class="btn line" href="#2028">Open the 2028 model</a><a class="btn go" href="#record">See the accuracy record</a></div>`;
  const scr = $('#scr', el), cv = $('#cv', el), S = stage(cv, scr), sc = $('#sc', el), pb = $('#play', el); let P, all = true;
  const conf = () => ({ fmt: SEL.fmt, bg: SEL.bg, days: SEL.range, ...O });
  S.on((i, p) => { sc.value = Math.round(i); sc.style.setProperty('--p', ((i - S.from) / (P.n - 1 - S.from || 1) * 100).toFixed(2) + '%'); $('#day', el).textContent = date(P.day(i)); if (pb.classList.toggle('on', p) !== (pb.getAttribute('aria-label') === 'Pause')) pb.setAttribute('aria-label', p ? 'Pause' : 'Play'); });
  const apply = () => { scr.dataset.f = SEL.fmt; scr.style.setProperty('--k', BG[SEL.bg][1]); S.set(P, conf()); sc.min = S.from; sc.max = P.n - 1; };
  function show(auto) {
    P = get(SEL.avg); all = true; const R = [[90, '3 months'], [365, '1 year'], [0, 'All']].filter(r => !r[0] || r[0] < P.n); if (!R.some(r => r[0] === SEL.range)) SEL.range = 0;
    $('#rg', el).innerHTML = R.length > 1 ? R.map(r => `<button data-v="${r[0]}" aria-pressed="${r[0] === SEL.range}">${r[1]}</button>`).join('') : ''; $('#rg', el).hidden = R.length < 2;
    $('#tg', el).innerHTML = (P.q ? [['race', 'Bar race'], ['dots', 'Polls']] : [['dots', 'Polls'], ...(P.events.length ? [['news', 'News']] : [])]).map(t => `<button data-v="${t[0]}" aria-pressed="${!!O[t[0]]}">${t[1]}</button>`).join('');
    $$('[data-id]', el).forEach(a => a.dataset.id === P.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    cv.setAttribute('aria-label', `${P.title}. ${vals(P).slice(0, 5).map(v => `${v[0]} ${v[1].toFixed(1)}%`).join(', ')}, as of ${longDate(P.end)}. Space plays it, the arrow keys move through time.`);
    apply(); say(); polls(); if (auto && !calm) S.play(4);
  }
  function say() {
    $('#say', el).textContent = script(P); const z = P.n - 1, now = P.line[z], T = [[7, 'A week earlier'], [30, 'A month earlier'], [91, 'Three months earlier'], [365, 'A year earlier']].filter(t => z - t[0] >= 0);
    $('#then', el).innerHTML = T.length ? T.map(([d, n]) => { const o = P.line[z - d]; if (P.q) { const mv = P.names.map((x, k) => [x, now[k] - (o[k] ?? 0), P.cols[k], k]).slice(0, 5).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2); return `<div class="tn"><span>${n}</span><b class="n">${esc(P.names[0])} ${o[0].toFixed(1)}</b><small>${mv.map(m => `${esc(m[0])} ${m[1] < 0 ? 'down' : 'up'} ${Math.abs(m[1]).toFixed(1)}`).join(', ')} since</small></div>`; } const c = k => now[k] - o[k], w = k => `${P.names[k]} ${Math.abs(c(k)) < .05 ? 'flat' : (c(k) < 0 ? 'down ' : 'up ') + Math.abs(c(k)).toFixed(1)}`; return `<div class="tn"><span>${n}</span><b class="n">${esc(gap(P, o[0], o[1]))}</b><small>${esc(w(0))}, ${esc(w(1))} since</small></div>`; }).join('') + `<div class="tn now"><span>${date(P.end)}</span><b class="n">${esc(P.q ? `${P.names[0]} ${now[0].toFixed(1)}` : gap(P, now[0], now[1]))}</b><small>${P.count} polls so far</small></div>` : `<p>This average only started on ${longDate(P.day(0))}.</p>`;
  }
  function polls() {
    const L = P.polls, u = all ? L : L.slice(0, 12), f = v => v == null ? '' : (+v).toFixed(v % 1 ? 1 : 0), mb = $('#more', el); $('#ps', el).textContent = `${P.count} polls make up ${P.title}. The newest are first${P.q ? '' : ', and the last bar is how much each one counts now'}.`; mb.hidden = L.length <= 12; mb.textContent = all ? 'Show recent polls only' : `Show all ${L.length} polls`;
    if (P.q) { $('#pl', el).innerHTML = `<div class="printout"><div class="scrollx"><table><thead><tr><th>Ended</th><th>Pollster</th><th class="r">Sample</th>${P.names.map(x => `<th class="r">${esc(x)}</th>`).join('')}</tr></thead><tbody>${u.map(p => `<tr><td style="white-space:nowrap">${date(p[0])}</td><td>${esc(p[1])}</td><td class="r">${p[2] ? p[2].toLocaleString() : ''} ${esc(p[3] || '')}</td>${P.names.map((_, k) => { const v = p[4 + k], b = Math.max(...P.names.map((_, j) => p[4 + j] ?? 0)); return `<td class="r"${v != null && v === b ? ` style="font-weight:700;box-shadow:inset 0 -3px ${P.cols[k]}"` : ''}>${f(v)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></div>`; return; }
    const v = u.flatMap(p => [p[4], p[5]]).filter(x => x != null), lo = Math.floor(Math.min(...v) / 5) * 5, hi = Math.ceil(Math.max(...v) / 5) * 5, X = x => ((x - lo) / (hi - lo) * 100).toFixed(1), mw = Math.max(...L.map(p => p[7] || 0), 1);
    $('#pl', el).innerHTML = `<div class="dum" role="table" aria-label="Polls">${`<div class="dr hd" role="row"><span role="columnheader">Poll</span><span role="columnheader">${esc(P.names[0])} and ${esc(P.names[1])}</span><span role="columnheader">Grade</span><span role="columnheader">Weight now</span></div>`}${u.map(p => { const [a, b] = [p[4], p[5]], w = a > b ? 0 : 1; return `<div class="dr" role="row"><span role="cell"><strong>${esc(p[1])}</strong><small>${date(p[0])}${p[2] ? `, ${p[2].toLocaleString()} ${{ RV: 'registered', LV: 'likely', A: 'adults' }[p[3]] || ''}` : ''}</small></span><span role="cell" class="dt2"><em style="left:${X(Math.min(a, b))}%;width:${(X(Math.max(a, b)) - X(Math.min(a, b))).toFixed(1)}%;background:${P.cols[w]}"></em>${[a, b].map((x, k) => `<i class="${(k === w) === (a !== b) ? 'hi' : 'lo'}" style="left:${X(x)}%;background:${P.cols[k]}"><b>${f(x)}</b></i>`).join('')}</span><span role="cell" class="gr">${esc(p[6] || '')}</span><span role="cell" class="wt"><i style="width:${((p[7] || 0) / mw * 100).toFixed(1)}%"></i><b>${p[7] ? p[7].toFixed(1) + '%' : '0%'}</b></span></div>`; }).join('')}</div>`;
  }
  /* controls */
  pb.onclick = () => S.toggle(); sc.oninput = () => S.seek(+sc.value);
  const seg = (s, f) => $(s, el).onclick = e => { const b = e.target.closest('button'); if (b) f(b.dataset.v, b); };
  seg('#rg', (v, b) => { SEL.range = +v; press($('#rg', el), b); apply(); }); seg('#ft', (v, b) => { if (v === 'lower' && SEL.fmt !== 'lower') { SEL.bg = 'green'; press($('#bg', el), $('#bg [data-v=green]', el)); } else if (SEL.fmt === 'lower' && v !== 'lower' && SEL.bg === 'green') { SEL.bg = 'dark'; press($('#bg', el), $('#bg [data-v=dark]', el)); } SEL.fmt = v; press($('#ft', el), b); apply(); });
  seg('#bg', (v, b) => { SEL.bg = v; press($('#bg', el), b); apply(); }); seg('#tg', (v, b) => { O[v] = !O[v]; b.setAttribute('aria-pressed', O[v]); apply(); });
  $('#cp', el).onclick = e => copy(e.target, script(P), 'Copy the script'); $('#cr', el).onclick = e => copy(e.target, `${P.title}: On Point Politics polling average, ${longDate(P.end)}. onpointpolitics.us`, 'Copy the credit line');
  $('#more', el).onclick = () => { all = !all; polls(); }; $('#dlp', el).onclick = () => csv(P.id + '-polls', [['ended', 'pollster', 'sample', 'population', ...P.names, ...(P.q ? [] : ['pollster_grade', 'weight_now_pct'])], ...P.polls.map(p => P.q ? p.slice(0, 4 + P.names.length) : p)]);
  /* full screen fills the window when the browser will not give the whole screen */
  let quiet; const wake = () => { scr.classList.add('awake'); clearTimeout(quiet); quiet = setTimeout(() => scr.classList.remove('awake'), 1800); };
  const cinema = on => { scr.classList.toggle('cine', on); document.documentElement.classList.toggle('lock', on); if (on) { cv.focus({ preventScroll: true }); wake(); } else $('#fs', el)?.focus({ preventScroll: true }); };
  const close = () => { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => 0); cinema(false); };
  $('#fs', el).onclick = () => { cinema(true); scr.requestFullscreen?.().catch(() => 0); }; $('#exit', el).onclick = close; scr.onpointermove = wake;
  const fsc = () => { if (!scr.isConnected) { document.removeEventListener('fullscreenchange', fsc); document.documentElement.classList.remove('lock'); return; } if (!document.fullscreenElement && scr.classList.contains('cine')) cinema(false); }; document.addEventListener('fullscreenchange', fsc);
  scr.onkeydown = e => { if (e.target.id === 'exit' && e.key !== 'Escape') return; if (e.key === ' ') { e.preventDefault(); S.toggle(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); S.seek(Math.round(S.cur) + (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 30 : 7)); } else if (e.key === 'Escape') close(); else if (e.key.toLowerCase() === 'f') $('#fs', el).click(); };
  cv.onclick = () => S.toggle();
  $$('a[data-id]', el).forEach(l => l.onclick = e => { e.preventDefault(); e.stopPropagation(); SEL.avg = l.dataset.id; history.replaceState(null, '', '#averages-' + SEL.avg); show(true); const r = $('.desk', el).getBoundingClientRect(); if (r.top < -200 || r.bottom < 300) $('.desk', el).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });
  show(); setTimeout(() => { if (!calm && cv.isConnected && !S.playing) S.play(4); }, 900); $$('.mc', el).forEach(x => reveal(x));
}
