// Shared helpers: formatting, data loading, bars, maps and charts.
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
import { named } from './names.js';
const cache = {};
export const data = n => cache[n] ??= fetch(`data/${n}.json`).then(r => { if (!r.ok) throw Error(n); return r.json(); }).then(d => named(n, d)).catch(e => { delete cache[n]; throw e; });
export const pct = p => p > .99 ? 'Over 99%' : p < .01 ? 'Under 1%' : Math.round(p * 100) + '%';
export const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const date = (s, y = true) => { const [Y, M, D] = s.split('-').map(Number); return `${MON[M - 1].slice(0, 3)} ${D}${y ? ', ' + Y : ''}`; };
export const DAY = 864e5, ms = s => Date.parse(s + 'T00:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10);
export const lead = (m, d = 'D', r = 'R') => Math.abs(m) < .05 ? 'Even' : `${m < 0 ? d : r}${d.length > 1 ? ' +' : '+'}${Math.abs(m).toFixed(1)}`;
export const last = n => n.startsWith('Generic') ? n : n.replace(/ Jr\.$/, '').split(' ').pop();
/* One rule for every map: light is close, dark is a big margin. States go tilt under 2 points, lean under 6, likely under 12, then safe.
   Counties run much further apart, so theirs are three times as wide: 6, 18 and 36. Pass c for a county. */
const D = ['#cfe2ff', '#8fbdf8', '#4f98ee', '#1b67d2', '#0e429c'], R = ['#ffd0d8', '#f895a7', '#ee5f79', '#d02441', '#8e1029'];
export const step = m => { const a = Math.abs(m); return a < 2 ? 0 : a < 6 ? 1 : a < 12 ? 2 : 3; };
export const color = (m, c) => (m <= 0 ? D : R)[[0, 1, 3, 4][step(c ? m / 3 : m)]];
export const shift = m => m == null ? '#5b5168' : (m <= 0 ? D : R)[[4, 8, 12, 18].filter(c => Math.abs(m) >= c).length];
export const rating = (m, c) => ['Tilt', 'Lean', 'Likely', 'Safe'][step(c ? m / 3 : m)] + (m <= 0 ? ' Democratic' : ' Republican');
export const chip = (m, c) => `<span class="rt"><i style="background:${color(m, c)}"></i>${rating(m, c)}</span>`;
// rows of swatches from light to dark, with the points each one starts at
export const scale = (rows, cuts, cap) => `<div class="lgd" style="--n:${cuts.length + 1}">${rows.map(([n, c]) => `<b>${esc(n)}</b>${c.map(x => `<i style="background:${x}"></i>`).join('')}`).join('')}<small></small>${['0', ...cuts].map((x, i) => `<small>${i === cuts.length ? x + ' or more' : x}</small>`).join('')}</div><p class="cap lgc">${cap || 'Points ahead. Lighter is closer, darker is a bigger margin.'}</p>`;
const wide = c => c ? ` ${{ parish: 'Parishes', borough: 'Boroughs' }[c] || 'Counties'} use wider steps than states, because their margins run bigger.` : '';
/* the key for every margin map: rows of [name, four shades]; c is county, parish or borough, or nothing for states */
export const rkey = (rows, c, cap) => { const k = c ? [6, 18, 36] : [2, 6, 12]; return `<div class="lgd rk" style="--n:4">${rows.map(([n, x]) => `<b>${esc(n)}</b>${x.map(y => `<i style="background:${y}"></i>`).join('')}`).join('')}<small></small>${['Tilt', 'Lean', 'Likely', 'Safe'].map((n, i) => `<small><strong>${n}</strong>${i === 3 ? `${k[2]} and up` : `${i ? k[i - 1] : 0} to ${k[i]}`}</small>`).join('')}</div><p class="cap lgc">${cap || `Points ahead in each ${c || 'state'}. Lighter is closer, darker is a bigger margin.`}${wide(c)}</p>`; };
export const legend = (c, d = 'Democrat ahead', r = 'Republican ahead') => rkey([[d, D], [r, R]].map(([n, x]) => [n, [0, 1, 3, 4].map(i => x[i])]), c);
/* how far a named matchup moves a place from two generic candidates */
export const DIFF = [2, 4, 8, 12];
export const differ = m => m == null ? '#5b5168' : (m <= 0 ? D : R)[DIFF.filter(c => Math.abs(m) >= c).length];
export const differKey = cap => scale([['Better for Democrats', D], ['Better for Republicans', R]], DIFF, cap);
export const shiftKey = () => scale([['Toward Democrats', D], ['Toward Republicans', R]], [4, 8, 12, 18], 'Points moved since 2024. Lighter is a small change, darker is a big one.');

// a labelled bar, share p filled
export const prow = (name, p, ink = 'var(--violet)') => `<div class="pr"><b>${esc(name)}</b><span class="tr"><i style="width:${(p * 100).toFixed(1)}%;background:${ink}"></i></span><span class="n">${p > .99 ? '99%+' : p < .01 ? '&lt;1%' : Math.round(p * 100) + '%'}</span></div>`;

const tipEl = $('.tip');
export function tip(html, x, y) {
  if (!html) { tipEl.hidden = true; return; }
  const top = document.fullscreenElement || document.body; if (tipEl.parentNode !== top) top.append(tipEl);
  const was = !tipEl.hidden; if (tipEl._h !== html) { tipEl.innerHTML = html; tipEl._h = html; tipEl.classList.toggle('res', html.includes('class="rs')); } tipEl.hidden = false; const w = tipEl.offsetWidth, h = tipEl.offsetHeight, up = y - h - 14;
  /* stay on the side it opened on while it is showing, so a tooltip whose numbers change does not jump from side to side */
  let L = x + 18 + w > innerWidth - 8, U = up >= 8; if (was && tipEl._s) { if (tipEl._s[0] && x - w - 18 >= 8) L = true; else if (!tipEl._s[0] && x + 18 + w <= innerWidth - 8) L = false; if (tipEl._s[1] && up >= 8) U = true; else if (!tipEl._s[1] && y + 20 + h <= innerHeight - 8) U = false; } tipEl._s = [L, U];
  tipEl.style.transform = `translate(${Math.round(L ? Math.max(8, x - w - 18) : x + 18)}px,${Math.round(U ? up : Math.max(8, Math.min(innerHeight - h - 8, y + 20)))}px)`;
}
/* results the way an election night page shows them */
export const n0 = n => Math.round(n).toLocaleString('en-US');
export const share = p => p > 0 && p < .05 ? 'Under 0.1%' : p.toFixed(1) + '%';
// two candidates' votes from a margin, the ballots expected and the votes the model gives to others
export const split = (m, T, O) => { const a = Math.abs(m), o = Math.min(T ? O / T * 100 : 0, (100 - a) / 2), lo = (100 - o - a) / 2, hi = lo + a, d = m <= 0 ? hi : lo, r = m <= 0 ? lo : hi; return { d, r, o, D: d * T / 100, R: r * T / 100, O: o * T / 100 }; };
export const duel = (m, T, O, d, r) => { const s = split(m, T, O), x = [[d, s.D, s.d, '#2f7be6'], [r, s.R, s.r, '#dc3350']]; if (m > 0) x.reverse(); return [...x, ['Everyone else', s.O, s.o, '#8d7f9c']]; };
// rows are [name, votes, percent, color]
export const results = (rows, cls = '') => { const v = rows[0][1] != null; return `<table class="rs ${cls}"><thead><tr><th>Candidate</th>${v ? '<th>Votes</th>' : ''}<th>Percent</th></tr></thead><tbody>${rows.map((x, i) => `<tr${i ? '' : ' class="w"'} style="--c:${x[3]};--w:${x[2].toFixed(1)}%"><td>${esc(x[0])}</td>${v ? `<td>${n0(x[1])}</td>` : ''}<td>${share(x[2])}</td></tr>`).join('')}</tbody></table>`; };
// a counted result, [Democrat, Republican, all votes]
export const count = (v, d, r) => { const x = [[d, v[0], v[0] / v[2] * 100, '#2f7be6'], [r, v[1], v[1] / v[2] * 100, '#dc3350']].sort((a, b) => b[1] - a[1]), o = v[2] - v[0] - v[1]; return o > 0 ? [...x, ['Everyone else', o, o / v[2] * 100, '#8d7f9c']] : x; };
export const small = () => innerWidth < 700;
// a primary box: the top eight, with everyone else added up on one line
export const field = rows => { const o = rows.filter(x => x[0] === 'Everyone else'), a = rows.filter(x => x[0] !== 'Everyone else'), z = a.slice(8).concat(o), sum = i => z.reduce((q, x) => q + (x[i] || 0), 0); return results(a.slice(0, 8)) + (sum(1) >= 1 ? `<p class="fo">All others ${sum(2).toFixed(1)}%, ${n0(sum(1))} votes</p>` : ''); };
// after a tap the box stays until the next tap elsewhere or a scroll
addEventListener('pointerdown', e => { if (!e.target.closest?.('svg.map')) tip(); }, true); addEventListener('scroll', () => { if (!tipEl.hidden) tip(); }, { passive: true });
export function wireMap(svg, info, pick) {
  const at = e => { const p = e.target.closest('[data-k]'); tip(p && info(p.dataset.k), e.clientX, e.clientY); };
  svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at); svg.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') tip(); });
  if (pick) { svg.addEventListener('click', e => { const p = e.target.closest('[data-k]'); if (p) pick(p.dataset.k); });
    svg.addEventListener('keydown', e => { const p = e.target.closest('[data-k]'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(p.dataset.k); } }); }
}

export function spark(line, a, b) {
  const L = line.slice(-365), W = 400, H = 58, v = L.flat(), lo = Math.min(...v), hi = Math.max(...v), X = i => 4 + i / (L.length - 1) * (W - 12), Y = z => H - 5 - (z - lo) / (hi - lo || 1) * (H - 10);
  const P = k => L.map((r, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(r[k]).toFixed(1)).join('');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${P(1)}" fill="none" stroke="${b}" stroke-width="2.6" pathLength="1" class="dl"/><path d="${P(0)}" fill="none" stroke="${a}" stroke-width="2.6" pathLength="1" class="dl"/></svg>`;
}

/* Line chart. series: [{name,color,at:i=>value}], start iso, n days, dots: [[iso, seriesIndex, value, label]] */
export function lineChart(host, o) {
  let days = o.days ?? 0, cur = null;
  const t0 = ms(o.start);
  function draw() {
    const W = host.clientWidth; if (!W) return; const small = W < 600, H = small ? 340 : 460, wide = Math.max(...o.series.map(s => s.name.length)) * 10.5 + 66, under = small && wide > 150, mr = under ? 66 : small ? (o.mr || 96) : Math.max(170, wide), ml = 36, mt = 16, mb = 34;
    const from = days ? Math.max(0, o.n - days) : 0, idx = Array.from({ length: o.n - from }, (_, i) => from + i);
    const dots = o.dots.filter(d => { const i = (ms(d[0]) - t0) / DAY; return i >= from && i < o.n; });
    let lo = Infinity, hi = -Infinity; for (const s of o.series) for (const i of idx) { const v = s.at(i); if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
    const vs = dots.map(d => d[2]).filter(v => v != null).sort((a, b) => a - b); if (vs.length > 8) { lo = Math.min(lo, vs[Math.floor(vs.length * .02)]); hi = Math.max(hi, vs[Math.floor(vs.length * .98)]); }
    lo = Math.max(0, Math.floor((lo - 1) / 5) * 5); hi = Math.ceil((hi + 1) / 5) * 5;
    const X = i => ml + (i - from) / Math.max(1, o.n - 1 - from) * (W - ml - mr), Y = v => mt + (hi - v) / (hi - lo) * (H - mt - mb);
    let g = ''; const gs = hi - lo > 30 ? 10 : 5; for (let v = Math.ceil(lo / gs) * gs; v <= hi; v += gs) g += `<line x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="0" y="${Y(v) + 4}">${v}%</text>`;
    const span = o.n - from, months = []; for (let i = from; i < o.n; i++) { const d = new Date(t0 + i * DAY); if (d.getUTCDate() === 1) months.push([i, d]); }
    const every = Math.max(1, Math.ceil(months.length / ((W - ml - mr) / 72)));
    if (months.length > 1) months.forEach(([i, d], j) => { if (j % every === 0) g += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle">${MON[d.getUTCMonth()].slice(0, 3)}${d.getUTCMonth() === 0 || j === 0 ? ' ' + d.getUTCFullYear() : ''}</text>`; });
    else g += `<text x="${ml}" y="${H - 8}">${date(iso(t0 + from * DAY))}</text><text x="${W - mr}" y="${H - 8}" text-anchor="end">${date(iso(t0 + (o.n - 1) * DAY))}</text>`;
    let ev = ''; for (const e of o.events || []) { const i = (ms(e.d) - t0) / DAY; if (i >= from && i < o.n) ev += `<rect data-e="${i}" x="${X(i) - 3}" y="${H - mb - 9}" width="6" height="10" fill="var(--ink)"/>`; }
    let pts = ''; for (const d of dots) if (d[2] != null && d[2] >= lo && d[2] <= hi) pts += `<circle cx="${X((ms(d[0]) - t0) / DAY).toFixed(1)}" cy="${Y(d[2]).toFixed(1)}" r="${span > 400 ? 2.2 : 3}" fill="${o.series[d[1]].color}" opacity=".3"/>`;
    let ls = ''; const ends = [];
    o.series.forEach(s => { let d = '', pen = false; for (const i of idx) { const v = s.at(i); if (v == null) { pen = false; continue; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(v).toFixed(1); pen = true; } ls += `<path d="${d}" fill="none" stroke="var(--bg)" stroke-width="6"/><path d="${d}" fill="none" stroke="${s.color}" stroke-width="3" stroke-linejoin="round" pathLength="1" class="dl"/>`; const v = s.at(o.n - 1); if (v != null) ends.push({ s, v, y: Y(v) }); });
    ends.sort((a, b) => a.y - b.y); ends.forEach((e, i) => { if (i && e.y - ends[i - 1].y < 20) e.y = ends[i - 1].y + 20; });
    const over = ends.length ? ends.at(-1).y - (H - mb) : 0; if (over > 0) ends.forEach(e => e.y -= over);
    const en = ends.map(e => `<rect x="${W - mr + 8}" y="${e.y - 7}" width="8" height="13" rx="4" fill="${e.s.color}"/><text class="e" x="${W - mr + 21}" y="${e.y + 5}">${under ? '' : esc(small ? (e.s.short || e.s.name) : e.s.name) + ' '}${e.v.toFixed(1)}</text>`).join('');
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" tabindex="0" role="img" aria-label="${esc(o.label)}. Use the left and right arrow keys to read each day.">${g}${pts}${ls}${ev}<g class="cx" visibility="hidden"><line y1="${mt}" y2="${H - mb}" stroke="var(--ink)"/>${o.series.map(s => `<circle r="5" fill="${s.color}" stroke="var(--bg)" stroke-width="2"/>`).join('')}</g>${en}</svg>${under ? `<p class="lkey">${ends.map(e => `<span><i style="background:${e.s.color}"></i>${esc(e.s.name)}</span>`).join('')}</p>` : ''}`;
    const svg = host.firstChild, cx = $('.cx', svg);
    const show = i => { cur = i = Math.max(from, Math.min(o.n - 1, i)); const r = svg.getBoundingClientRect(), x = X(i); cx.setAttribute('visibility', 'visible'); const l = $('line', cx); l.setAttribute('x1', x); l.setAttribute('x2', x);
      $$('circle', cx).forEach((c, k) => { const v = o.series[k].at(i); c.setAttribute('visibility', v == null ? 'hidden' : 'inherit'); if (v != null) { c.setAttribute('cx', x); c.setAttribute('cy', Y(v)); } });
      const day = iso(t0 + i * DAY), near = (o.events || []).find(e => Math.abs((ms(e.d) - t0) / DAY - i) <= span / (W - ml - mr) * 5);
      tip(`<b>${date(day)}</b>${o.series.map(s => [s, s.at(i)]).filter(z => z[1] != null).sort((a, b) => b[1] - a[1]).map(([s, v]) => `<span class="key" style="background:${s.color}"></span> ${esc(s.name)} ${v.toFixed(1)}`).join('<br>')}${near ? `<br><br>${esc(near.t)}, ${date(near.d, false)}` : ''}`, r.left + x, r.top + 60); };
    const off = () => { cx.setAttribute('visibility', 'hidden'); tip(); };
    const mv = e => { const r = svg.getBoundingClientRect(); show(Math.round(from + (e.clientX - r.left - ml) / (W - ml - mr) * (o.n - 1 - from))); };
    svg.onpointermove = mv; svg.onpointerdown = mv; svg.onpointerleave = off; svg.onblur = off;
    svg.onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1, PageUp: -30, PageDown: 30 }[e.key]; if (k) { e.preventDefault(); show((cur ?? o.n - 1) + k); } };
  }
  let w = 0; const ro = new ResizeObserver(() => { if (host.clientWidth !== w) { w = host.clientWidth; draw(); } }); ro.observe(host); w = host.clientWidth; draw();
  return { range: d => { days = d; cur = null; draw(); }, stop: () => ro.disconnect() };
}

/* Columns. bars: [{v,color,tip,label}] mark: index the line sits before */
export function columns(host, bars, o) {
  let w = 0; const draw = () => {
    const W = host.clientWidth; if (!W) return; const H = o.h || 260, mb = 28, mt = 28, bw = W / bars.length, mx = Math.max(...bars.map(b => b.v));
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${esc(o.label)}">${bars.map((b, i) => { const h = b.v / mx * (H - mb - mt); return `<rect data-k="${i}" x="${i * bw}" y="${mt - 6}" width="${bw}" height="${H - mb - mt + 6}" fill="transparent"/>${b.v ? `<rect pointer-events="none" x="${i * bw + 1}" y="${H - mb - Math.max(1.5, h)}" width="${Math.max(1, bw - 2)}" height="${Math.max(1.5, h)}" rx="3" class="col" style="--i:${i}" fill="${b.color}"/>` : ''}${b.label ? `<text x="${i * bw + (o.edge ? 0 : bw / 2)}" y="${H - 8}" text-anchor="middle">${b.label}</text>` : ''}`; }).join('')}<line x1="0" x2="${W}" y1="${H - mb}" y2="${H - mb}" stroke="var(--line2)"/><line x1="${o.mark * bw}" x2="${o.mark * bw}" y1="6" y2="${H - mb}" stroke="var(--ink)" stroke-width="2"/><text class="e" x="${o.mark * bw + (o.flip ? -8 : 8)}" y="18" text-anchor="${o.flip ? 'end' : 'start'}">${o.markText}</text></svg>`;
    wireMap(host.firstChild, k => bars[k].tip);
  }; new ResizeObserver(() => { if (host.clientWidth !== w) { w = host.clientWidth; draw(); } }).observe(host);
}

/* things wake up when they reach the screen, and stay visible after that */
const io = calm || !('IntersectionObserver' in window) ? null : new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('in'); e.target._in?.(); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
export const reveal = (el, fn) => { if (!el) return; if (!io) { el.classList.add('in'); fn?.(); return; } el.classList.add('rv'); el._in = fn; io.observe(el); };
export const roll = root => { if (!calm) $$('[data-roll]', root).forEach(e => { const v = +e.dataset.roll, k = (e.dataset.roll.split('.')[1] || '').length, t0 = performance.now(), end = e.textContent, f = t => { const u = Math.min(1, (t - t0) / 900); e.textContent = u < 1 ? (v * (1 - Math.pow(1 - u, 4))).toFixed(k) + (e.dataset.suf || '') : end; if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }); };

/* a gauge drawn with the bands of the On Point mark: each band is filled to its share of 100 */
export const dial = (rows, mid, sub) => { const c = 100, arc = r => { const a = (180 + 275) * Math.PI / 180; return `M${c - r} 196V${c}A${r} ${r} 0 1 1 ${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`; }; return `<svg class="dial" viewBox="0 0 200 200" aria-hidden="true">${rows.map(([v, k], i) => { const d = arc(86 - i * 25); return `<path d="${d}" class="dt"/><path d="${d}" pathLength="100" class="dv" style="stroke:${k};--v:${v}"/>`; }).join('')}<text x="104" y="${sub ? 104 : 111}" class="n">${mid}</text>${sub ? `<text x="104" y="124" class="s">${sub}</text>` : ''}</svg>`; };

export const csv = (name, rows) => { const q = v => v == null ? '' : /[",\n]/.test(v = String(v)) ? `"${v.replace(/"/g, '""')}"` : v, a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(q).join(',')).join('\n') + '\n'], { type: 'text/csv' })); a.download = name + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
