// The election night player: counts every county on a clock, on a canvas map, at any speed. Used by the general election and the primaries.
import { $, $$, esc, calm, tip } from './lib.js';
import { shape, box as extent } from './shapes.js';

/* when the last polls close in each state, in minutes after 7 p.m. Eastern */
const CL = { 0: 'GA IN KY SC VT VA', 30: 'NC OH WV', 60: 'AL CT DE DC FL IL ME MD MA MS MO NH NJ OK PA RI TN', 90: 'AR', 120: 'AZ CO IA KS LA MI MN NE NM NY ND SD TX WI WY', 180: 'MT NV UT', 240: 'CA ID OR WA', 300: 'HI', 360: 'AK' };
export const CLOSE = Object.fromEntries(Object.entries(CL).flatMap(([m, s]) => s.split(' ').map(k => [k, +m])));
const SLOW = { CA: 1.7, WA: 1.5, OR: 1.4, AZ: 1.35, NV: 1.3, AK: 1.3, PA: 1.15, MI: 1.1 };
export const rng = seed => { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
/* one draw of the model's error for every place: a national miss plus state misses that move together, with fat tails */
export const miss = (M, r) => { const E = M.err, n = E.df, k = Math.sqrt((n - 2) / n), chi = () => { let q = 0; for (let i = 0; i < n; i++) q += gauss(r) ** 2; return q / n; }, nat = gauss(r) / Math.sqrt(chi()) * k * E.nat, f = k / Math.sqrt(chi()), z = E.L.map(() => gauss(r)), o = {}; E.L.forEach((L, i) => { let s = 0; for (let j = 0; j <= i; j++) s += L[j] * z[j]; o[E.st[i]] = nat + f * s; }); for (const x of M.keys) if (x[2]) o[x] = o[x.slice(0, 2)] + E.dist * gauss(r); return o; };
export const gauss = r => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185 * r()); };
export const clock = m => { const t = Math.floor(19 * 60 + m) % 1440, h = Math.floor(t / 60); return `${(h + 11) % 12 + 1}:${String(t % 60).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`; };

/* units: [{st, path, v: votes by candidate with everyone else last, name}]. The count is a function of the clock, so the slider can go either way. */
export function count(units, K, seed = 11) {
  const r = rng(seed), S = {}; let end = 0;
  units.forEach(u => { u.T = 0; for (let k = 0; k < K; k++) u.T += u.v[k]; const big = Math.log10(Math.max(100, u.T)) - 2, c = CLOSE[u.st], slow = SLOW[u.st] || 1; u.a = c + 4 + r() * 26 + big * 3; u.b = u.a + (28 + big * 34 + r() * 55) * slow; u.n = 3 + Math.floor(big * 2 + r() * 3); u.w = (r() - .5) * .16;
    end = Math.max(end, u.b); (S[u.st] ||= { st: u.st, u: [], T: 0, v: new Float64Array(K), c: new Float64Array(K), f: 0, close: c }).u.push(u); S[u.st].T += u.T; for (let k = 0; k < K; k++) S[u.st].v[k] += u.v[k]; });
  // votes arrive in batches, larger ones later in big counties
  const frac = (u, t) => { if (t < u.a) return 0; if (t >= u.b) return 1; const x = (t - u.a) / (u.b - u.a) * u.n, i = Math.floor(x), g = x - i, y = (i + Math.min(1, g * 2.2)) / u.n; return Math.min(1, y * .55 + y * y * .45); };
  function at(t, full) { for (const k in S) { const s = S[k]; s.c.fill(0); let n = 0; if (t > s.close) for (const u of s.u) { const f = u.f = frac(u, t); if (!f) continue; const L = u.lead ?? 0; n += u.T * f; for (let k = 0; k < K; k++) s.c[k] += u.v[k] * f; if (u.l2 != null && f < 1) { const d = u.v[L] * f * u.w * (1 - f); s.c[L] -= d; s.c[u.l2] += d; } } else if (full) for (const u of s.u) u.f = 0; s.f = s.T ? n / s.T : 0; s.n = n; } return S; }
  units.forEach(u => { let a = 0, b = -1; for (let k = 1; k < K - 1; k++) if (u.v[k] > u.v[a]) { b = a; a = k; } else if (b < 0 || u.v[k] > u.v[b]) b = k; if (b < 0) b = null; u.lead = a; u.l2 = b; });
  // a state is called once the counted votes point the same way as the final result and enough of them are in
  for (const k in S) { const s = S[k]; let a = 0, b = -1; for (let j = 1; j < K - 1; j++) if (s.v[j] > s.v[a]) { b = a; a = j; } else if (b < 0 || s.v[j] > s.v[b]) b = j; s.win = a; s.gap = s.T ? 100 * (s.v[a] - (b < 0 ? 0 : s.v[b])) / s.T : 0; s.call = null; s.need = s.gap > 20 ? 0 : Math.min(.985, Math.max(.3, 1 - s.gap / 21)); s.jit = r() * 5; if (!s.need) s.call = s.close + 1 + s.jit; }
  for (let t = 0; t <= end + 5; t += 4) { at(t, 1); for (const k in S) { const s = S[k]; if (!s.need) continue; let a = 0; for (let j = 1; j < K - 1; j++) if (s.c[j] > s.c[a]) a = j; if (s.f >= s.need && a === s.win) s.call ??= t + s.jit * .7; else if (a !== s.win) s.call = null; } }
  for (const k in S) S[k].call ??= end;
  return { S, at, end: Math.ceil(Math.max(end, ...Object.values(S).map(s => s.call))) + 4, K };
}

/* the player: draws the map and the controls, and tells the page about each moment */
export function player(host, o) {
  host.innerHTML = `<div class="nt" data-on="0"><div class="nthead"></div><div class="ntmap"><canvas role="img" aria-label="${esc(o.label)}"></canvas><div class="ntcall" aria-live="polite"></div></div>
    <div class="ntctl"><button class="playb" aria-label="Play"><svg viewBox="0 0 40 40" aria-hidden="true"><path class="pl" d="M14 10v20l17-10z"/><path class="pa" d="M12 10h6v20h-6zM22 10h6v20h-6z"/></svg></button><div class="scrub"><input type="range" min="0" max="1000" value="0" aria-label="Time of night"></div><output class="ntclock">7:00 p.m.</output></div>
    <div class="ntopt"><div class="seg spd" role="group" aria-label="Speed">${[1, 2, 3, 5, 10].map(x => `<button data-x="${x}" aria-pressed="${x === (o.speed || 1)}">${x}x</button>`).join('')}</div><div class="seg lv" role="group" aria-label="Map detail"><button data-l="s" aria-pressed="true">States</button><button data-l="c" aria-pressed="false">Counties</button></div><button class="btn line sk">Skip to the end</button><button class="btn line rst">${o.resetName || 'Reset'}</button><button class="btn line fs">Full screen</button></div></div>${o.key ? '<div class="ntkey"></div>' : ''}`;
  const box = $('.nt', host), cv = $('canvas', host), g = cv.getContext('2d'), rg = $('.scrub input', host), clk = $('.ntclock', host), pb = $('.playb', host), callBox = $('.ntcall', host);
  const P2 = {}, stp = k => P2[k] ||= new Path2D(o.paths?.[k] || shape(k)), up = u => u.p2 ||= new Path2D(u.path);
  let C = null, t = 0, on = false, speed = o.speed || 1, lv = 's', last = 0, raf = 0, called = new Set(), W = 0, H = 0, z = 1, seenAt = 0, dirty = true;
  const size = () => { const w = $('.ntmap', host).clientWidth; if (!w) return; const full = document.fullscreenElement === box, h = full ? $('.ntmap', host).clientHeight : w * 610 / 975, d = Math.min(2, devicePixelRatio || 1); if (w !== W || h !== H || d !== g.d) over = null; W = w; H = h; cv.style.height = full ? '100%' : h + 'px'; cv.width = w * d; cv.height = h * d; z = Math.min(w / 975, h / 610); g.setTransform(d * z, 0, 0, d * z, d * (w - 975 * z) / 2, d * (h - 610 * z) / 2); g.d = d; dirty = true; draw(); };
  const off = '#3b2a4a';
  // a count can place its states itself, so one or two states fill the map at a shared scale
  const at = (k, fn) => { const q = C.place?.[k]; if (!q) return fn(1); g.save(); g.translate(q[1], q[2]); g.scale(q[0], q[0]); const v = fn(q[0]); g.restore(); return v; };
  /* the glass finish: a raised edge under the map, then light over it. Both are drawn once per size */
  const layer = fn => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const q = c.getContext('2d'); q.setTransform(g.getTransform()); q.lineJoin = 'round'; fn(q); return c; };
  let under = null, over = null, shine = null, all = null, hov = null, lastE = null, swept = 0;
  function finish() {
    all = new Path2D(); for (const k of C.place ? Object.keys(C.S) : Object.keys(o.all)) { const m = C.place?.[k]; all.addPath(stp(k), m ? new DOMMatrix([m[0], 0, 0, m[0], m[1], m[2]]) : undefined); }
    under = layer(q => { q.strokeStyle = 'rgba(146,69,201,.2)'; q.lineWidth = 16; q.stroke(all); [[7, '#2a0f40'], [5.3, '#3d1a5c'], [3.6, '#54277c'], [2, '#7a45a8']].forEach(([y, c]) => { q.save(); q.translate(0, y); q.fillStyle = c; q.fill(all); q.restore(); }); });
    over = layer(q => { const r = q.createLinearGradient(0, 0, 975, 610); r.addColorStop(0, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,.1)'); q.save(); q.translate(0, 1.4); q.strokeStyle = r; q.lineWidth = 1.2; q.stroke(all); q.restore(); }); const b = C.place ? Object.keys(C.S).map(k => { const m = C.place[k], x = extent(k); return [x[1] * m[0] + m[2], (x[1] + x[3]) * m[0] + m[2]]; }) : [[0, 610]], y0 = Math.min(...b.map(v => v[0])), y1 = Math.max(...b.map(v => v[1])); shine = layer(q => { q.clip(all); const a = q.createLinearGradient(0, y0, 0, y1); [[0, .5], [.35, .26], [.7, .07], [1, 0]].forEach(([p, v]) => a.addColorStop(p, `rgba(255,255,255,${v})`)); q.fillStyle = a; q.fillRect(0, 0, 975, 610); });
  }
  const stamp = (c, m) => { g.save(); if (m) g.globalCompositeOperation = m; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore(); };
  const sheen = u => { const x = -420 + u * 1800; g.save(); g.clip(all); g.transform(1, 0, -.32, 1, 0, 0); const s = g.createLinearGradient(x, 0, x + 330, 0); [[0, 0], [.35, .08], [.5, .3], [.65, .08], [1, 0]].forEach(([p, a]) => s.addColorStop(p, `rgba(255,255,255,${a})`)); g.fillStyle = s; g.fillRect(x, 0, 330, 610); g.restore(); };
  const sweep = () => { if (calm || on || t < C.end || performance.now() - swept < 2600) return; const t0 = swept = performance.now(), f = n => { const u = (n - t0) / 1700; if (on || !host.isConnected) return; draw(u < 1 ? u * u * (3 - 2 * u) : null); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  function raise() {
    const [k, u] = hov, s = C.S[k]; if (!s) return; at(k, z => { const p = u?.path ? up(u) : stp(k), lit = u ? u.f && t > s.close : t >= s.call || s.n > 0; g.save(); g.shadowColor = 'rgba(6,0,12,.85)'; g.shadowBlur = 14 * g.d; g.shadowOffsetY = 9 * g.d; g.translate(0, -5 / z); g.fillStyle = lit ? u ? o.unit(u) : o.state(s, 1) : '#59406e'; g.fill(p); g.shadowColor = 'transparent'; g.fillStyle = 'rgba(255,255,255,.1)'; g.fill(p); g.strokeStyle = '#fff'; g.lineWidth = 2.2 / z; g.stroke(p); g.restore(); });
  }
  function draw(sh) {
    if (!C || !W) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.restore(); g.lineJoin = 'round'; if (!over) finish(); stamp(under);
    if (C.place) for (const k in C.S) at(k, z => { for (const u of C.S[k].u) { g.fillStyle = u.f && t > C.S[k].close ? o.unit(u) : off; g.fill(up(u)); g.lineWidth = .8 / z; g.strokeStyle = 'rgba(17,0,25,.55)'; g.stroke(up(u)); } g.lineWidth = 3 / z; g.strokeStyle = '#110019'; g.stroke(stp(k)); });
    else if (lv === 'c') { for (const k in o.all) if (!C.S[k]) { const past = o.past?.(k); if (past) for (const u of past) { g.fillStyle = o.unit(u); g.fill(u.path ? up(u) : stp(k)); } else { g.fillStyle = o.idle?.(k) || '#2a1a38'; g.fill(stp(k)); } g.strokeStyle = '#110019'; g.lineWidth = 1; g.stroke(stp(k)); } for (const k in C.S) for (const u of C.S[k].u) { g.fillStyle = u.f && t > C.S[k].close ? o.unit(u) : off; if (u.path) g.fill(up(u)); else g.fill(stp(k)); } g.lineWidth = 1; g.strokeStyle = '#110019'; for (const k in C.S) g.stroke(stp(k)); }
    else for (const k in o.all) { const s = C.S[k], p = stp(k); if (!s) { g.fillStyle = o.idle?.(k) || '#2a1a38'; g.fill(p); g.strokeStyle = '#110019'; g.lineWidth = 1; g.stroke(p); continue; }
      const done = t >= s.call; g.fillStyle = off; g.fill(p); if (done) { g.fillStyle = o.state(s, 1); g.fill(p); } else if (s.n > 0) { g.globalAlpha = .5; g.fillStyle = o.state(s, 0); g.fill(p); g.globalAlpha = 1; } g.strokeStyle = '#110019'; g.lineWidth = 1; g.stroke(p); }
    // uncounted ground stays flat: the light comes up as the votes do
    let got = 0, tot = 0; for (const k in C.S) { got += C.S[k].n; tot += C.S[k].T; } g.globalAlpha = Math.min(1, got / (tot || 1)); stamp(shine, 'soft-light'); g.globalAlpha = 1; stamp(over); if (typeof sh === 'number') sheen(sh);
    if (hov && !on) raise();
    // a fresh call flashes white around the state
    for (const k in C.S) { const s = C.S[k], a = 1 - (t - s.call) / 16; if (t >= s.call && a > 0) at(k, z => { g.globalAlpha = a; g.strokeStyle = '#fff'; g.lineWidth = 3.2 / z; g.stroke(stp(k)); g.globalAlpha = 1; }); }
  }
  function show(quiet) {
    C.at(t, 1); const fresh = []; for (const k in C.S) { const s = C.S[k], d = t >= s.call; if (d && !called.has(k)) { called.add(k); fresh.push(s); } else if (!d) called.delete(k); }
    clk.textContent = t >= C.end ? o.end?.() || 'All votes in' : clock(t) + ' ET'; rg.value = Math.round(t / C.end * 1000); rg.style.setProperty('--p', t / C.end * 100 + '%'); rg.setAttribute('aria-valuetext', clk.textContent);
    o.tick(C, t, called); draw(); if (hov && lastE) { const u = hov[1] && C.S[hov[0]]?.u.find(q => q.name === hov[1].name), sx = C.S[hov[0]]; if (sx) tip(o.tip(sx, u || hov[1], t), lastE.clientX, lastE.clientY); } if (fresh.length && !quiet) { const s = fresh.sort((a, b) => o.weight(b) - o.weight(a))[0]; callBox.innerHTML = o.call(s, fresh.length - 1); callBox.classList.remove('go'); void callBox.offsetWidth; callBox.classList.add('go'); }
  }
  const step = now => { raf = 0; if (!on || !host.isConnected) { on = false; return; } const dt = Math.min(120, now - last); if (dt >= 40) { last = now; t = Math.min(C.end, t + dt / 1000 * 5 * speed); show(); if (t >= C.end) { set(false); o.done?.(C); swept = 0; sweep(); return; } } raf = requestAnimationFrame(step); };
  const set = v => { on = v; box.dataset.on = v ? 1 : 0; pb.classList.toggle('on', v); pb.setAttribute('aria-label', v ? 'Pause' : 'Play'); if (v) { if (t >= C.end) { t = 0; called.clear(); } last = performance.now(); raf ||= requestAnimationFrame(step); } };
  pb.onclick = () => { if (!on && (t === 0 || t >= C.end) && o.before?.() === false) return; set(!on); };
  rg.oninput = () => { set(false); t = rg.value / 1000 * C.end; show(true); if (t >= C.end) o.done?.(C); };
  $('.spd', host).onclick = e => { const b = e.target.closest('button'); if (!b) return; speed = +b.dataset.x; $$('.spd button', host).forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('.lv', host).onclick = e => { const b = e.target.closest('button'); if (!b) return; lv = b.dataset.l; $$('.lv button', host).forEach(x => x.setAttribute('aria-pressed', x === b)); key(); draw(); };
  const key = () => { const h = $('.ntkey', host); if (h) h.innerHTML = o.key(lv); };
  $('.rst', host).onclick = () => { set(false); t = 0; called.clear(); callBox.classList.remove('go'); show(true); o.reset?.(C); };
  $('.sk', host).onclick = () => { set(false); t = C.end; show(true); o.done?.(C); };
  const fs = $('.fs', host); if (!box.requestFullscreen) fs.hidden = true; fs.onclick = () => document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen().catch(() => { fs.textContent = 'Full screen is blocked here'; });
  box.addEventListener('fullscreenchange', () => { fs.textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; setTimeout(size, 60); });
  const hit = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * g.d, y = (e.clientY - r.top) * g.d; for (const k in C.S) { const h = at(k, () => { if (C.place || lv === 'c') for (const u of C.S[k].u) if (u.path && g.isPointInPath(up(u), x, y)) return [C.S[k], u]; if (g.isPointInPath(stp(k), x, y)) return [C.S[k]]; }); if (h) return h; } };
  const pt = e => { if (!C) return; lastE = { clientX: e.clientX, clientY: e.clientY }; const h = hit(e), key = h && h[0].st + (h[1]?.name || ''); if (key !== hov?.[2]) { hov = h ? [h[0].st, h[1], key] : null; if (!on) draw(); } tip(h ? o.tip(h[0], h[1], t) : '', e.clientX, e.clientY); }; cv.addEventListener('pointermove', pt); cv.addEventListener('pointerdown', e => setTimeout(() => pt(e))); cv.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') tip(); hov = null; lastE = null; if (!on) draw(); }); cv.addEventListener('pointerenter', sweep);
  new ResizeObserver(() => size()).observe($('.ntmap', host));
  return { load(c, at = 0) { const same = C && !!C.place === !!c.place && Object.keys(C.S).join() === Object.keys(c.S).join(); C = c; hov = null; lastE = null; tip(); if (!same) over = null; $('.lv', host).hidden = !!c.place; set(false); t = at === 1 ? c.end : 0; called.clear(); callBox.classList.remove('go'); key(); show(true); size(); }, play: () => { if (!on) set(true); }, stop: () => set(false), get t() { return t; }, get on() { return on; }, head: $('.nthead', host), box, speed: x => { speed = x; $$('.spd button', host).forEach(b => b.setAttribute('aria-pressed', +b.dataset.x === x)); }, redraw: draw };
}
/* fit a few states side by side at one scale */
export function placed(keys) { const b = keys.map(extent), gap = 16, w = b.reduce((a, x) => a + x[2], 0) + gap * (b.length - 1), h = Math.max(...b.map(x => x[3])), z = Math.min(935 / w, 570 / h), P = {}; let x = (975 - w * z) / 2; keys.forEach((k, i) => { P[k] = [z, x - b[i][0] * z, (610 - b[i][3] * z) / 2 - b[i][1] * z]; x += (b[i][2] + gap) * z; }); return P; }
