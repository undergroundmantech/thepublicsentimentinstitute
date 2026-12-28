// What a candidate stands for and who they run well with: shared by the primary pages, the 2028 page and the play pages.
import { esc } from './lib.js';
export const FROM = { p: 'Estimated from party and ideology', f: 'Rated by On Point', r: 'Set from the public record', d: 'Draft rating, still under review' };
const ENDS = { col: ['Rarely raises it', 'Runs on it'], cor: ['Rarely raises it', 'Runs on it'], climate: ['Low priority', 'Top priority'], police: ['Softer line', 'Tougher line'], immig: ['Against', 'For'], eps: ['Against release', 'For release'], trump: ['Breaks with him', 'Loyal to him'], kids: ['Against limits', 'For limits'], strain: ['Low priority', 'Top priority'], rural: ['Low priority', 'Top priority'], urban: ['Low priority', 'Top priority'], pal: ['Less', 'More'], elite: ['Part of it', 'Runs against it'], estd: ['Far from it', 'Close to it'], oldr: ['Far from it', 'Close to it'], newr: ['Far from it', 'Close to it'], bro: ['Far from it', 'Part of it'], pop: ['Far from it', 'Part of it'], patriot: ['Rarely raises it', 'Runs on it'], gen: ['Older', 'Younger'] };
const LOW = l => l.replace(/^(?!Kennedy|Democratic|ICE)[A-Z]/, m => m.toLowerCase());
const PH = { col: ['not leading with the cost of living', 'focusing on the cost of living'], cor: ['not leading with corruption', 'focusing on corruption'], climate: ['treating climate as a low priority', 'treating climate as a priority'], ukr: ['opposing more support for Ukraine', 'backing Ukraine'], trump: ['breaking with Donald Trump', 'staying loyal to Donald Trump'], trans: ['opposing limits on transgender policy', 'supporting limits on transgender policy'], police: ['wanting a softer line on policing', 'supporting tougher policing'], eps: ['opposing release of the Epstein files', 'supporting release of the Epstein files'], ai: ['opposing rules on artificial intelligence', 'supporting rules on artificial intelligence'], labor: ['siding with business over unions', 'siding with workers and unions over big business'], ice: ['opposing a freer hand for ICE', 'supporting a freer hand for ICE'], dc: ['opposing new AI data centers', 'supporting new AI data centers'], iran: ['opposing war with Iran', 'supporting war with Iran'] };
const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
export const word = d => Math.abs(d) < .01 ? 'As rated' : d > 0 ? 'Moved up' : 'Moved down';
/* sliders for every issue, folded into groups. pos = rated positions, d = changes so far, open = names of open groups */
export function sliders(iss, pos, src, d, open, id) {
  return [...new Set(iss.map(x => x[2]))].map(g => { const L = iss.map((x, i) => [x, i]).filter(x => x[0][2] === g), n = L.filter(([x]) => d[x[0]]).length;
    return `<details class="isg" data-g="${esc(g)}"${open.has(g) ? ' open' : ''}><summary>${esc(g)}<small>${n ? `${n} moved` : `${L.length} measures`}</small></summary>${L.map(([x, i]) => { const [a, b] = ENDS[x[0]] || ['Against', 'For']; return `<div class="sld"><label for="${id}${i}">${esc(x[1])}<b>${word(d[x[0]] || 0)}</b></label><input id="${id}${i}" data-t="1" type="range" min="-1" max="1" step=".1" value="${(pos[i] + (d[x[0]] || 0)).toFixed(1)}"${src?.[i] === 'd' ? ' data-draft' : ''}><span class="ends"><span>${a}</span><span>${b}</span></span></div>`; }).join('')}</details>`; }).join('');
}
/* a candidate's strong and weak spots. fmt turns a group's number into words */
export function spots(name, c, { up, dn, on, off, iss, pos, src, v, vn, fmt, note, sub }) {
  const nm = k => { const i = iss.findIndex(x => x[0] === k), l = LOW(iss[i][1]), p = pos[i]; return PH[k] ? PH[k][p < 0 ? 0 : 1] : (p < 0 ? 'opposing ' : 'supporting ') + l; }, li = L => L.map(x => `<li><span>${esc(x[0])}</span><b class="n">${fmt(x[1])}</b></li>`).join(''), at = x => ((x + 1) * 50).toFixed(0);
  return `<article class="cst" style="--c:${c}"><h3>${esc(name)}</h3>${sub ? `<p class="cap">${sub}</p>` : ''}<div class="cs2"><div><h4>Strongest with</h4>${up.length ? `<ul>${li(up)}</ul>` : '<p class="cap">No group stands out.</p>'}</div><div><h4>Weakest with</h4>${dn.length ? `<ul>${li(dn)}</ul>` : '<p class="cap">No group stands out.</p>'}</div></div>
    <p>${on.length ? `In step with ${vn} in ${esc(and(on.map(nm)))}.` : ''} ${off.length ? `Out of step in ${esc(and(off.map(nm)))}.` : ''}${note ? ` ${note}` : ''}</p>
    <details class="isl"><summary>All ${iss.length} measures</summary><p class="cap"><i class="ikey"></i>Candidate <i class="ikey vo"></i>Average of ${vn}. Left is against, right is for.</p><ul>${iss.map((x, i) => `<li><span>${esc(x[1])}<small>${FROM[src[i]]}</small></span><i class="bar" role="img" aria-label="Candidate ${pos[i]}, voters ${v[i]}"><u class="vo" style="left:${at(v[i])}%"></u><u style="left:${at(pos[i])}%"></u></i></li>`).join('')}</ul></details></article>`;
}
let raw = null;
export const bytes = s => { const b = atob(s), a = new Int8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
/* general election: points toward the Republican in every county when candidates move on issues. d = { D: {issue: change}, R: {...} } */
export function issueShift(G, d) { raw ||= bytes(G.m); const Q = G.iss.length, n = raw.length / Q, w = G.iss.map(x => ((d.R[x[0]] || 0) - (d.D[x[0]] || 0)) / G.k), on = w.map((x, i) => x ? i : -1).filter(i => i >= 0); if (!on.length) return null; const o = new Float32Array(n); for (let i = 0; i < n; i++) for (const q of on) o[i] += raw[i * Q + q] * w[q]; return o; }

/* each candidate's own number in every county. A matchup starts from the generic map, adds both candidates county by county, then settles on the state total, which is the sum of its counties */
let bnd = null;
export function bends(B, d, r) {
  if (!bnd || bnd.B !== B) { const a = bytes(B.m), n = B.f.length; bnd = { B, n, a, at: new Map(B.n.map((x, i) => [x, i])), row: new Map(B.f.map((f, i) => [f, i])) }; }
  const i = bnd.at.get('D|' + d), j = bnd.at.get('R|' + r), K = x => Array.isArray(B.k) ? B.k[x] : B.k, o = new Float32Array(bnd.n); for (let c = 0; c < bnd.n; c++) o[c] = (i == null ? 0 : bnd.a[i * bnd.n + c] / K(i)) + (j == null ? 0 : bnd.a[j * bnd.n + c] / K(j)); o.of = f => o[bnd.row.get(f)] || 0; return o;
}
/* votes change with the matchup: some people show up for one name, stay home for another or pick someone else */
const i16 = b => { const a = atob(b), n = a.length / 2, o = new Int16Array(n); for (let i = 0; i < n; i++) o[i] = a.charCodeAt(2 * i) | a.charCodeAt(2 * i + 1) << 8; return o; }, mem = new WeakMap(), once = (o, f) => mem.get(o) || (mem.set(o, f()), mem.get(o));
const pairAt = (T, d, r) => T.i.indexOf(T.d.indexOf(d) * T.r.length + T.r.indexOf(r));
/* {state: [all votes, votes for others]} and the country as US */
export function stateVotes(T, d, r) {
  const { t, o } = once(T.t, () => ({ t: i16(T.t[1]), o: i16(T.o[1]) })), p = Math.max(0, pairAt(T, d, r)), n = T.st.length, V = {}; let a = 0, b = 0;
  T.st.forEach((s, j) => { const v = Math.round(T.g[j] * (1 + t[p * n + j] / T.t[0])), w = Math.round(v * o[p * n + j] / T.o[0]); V[s] = [v, w]; a += v; b += w; }); V.US = [a, b]; return V;
}
/* votes, votes for others and extra margin in every county of this matchup. A state's counties add up to the state. base(f) is the county's votes with two generic candidates */
export function countyVotes(T, D, d, r, base) {
  const n = D.f.length, p = Math.max(0, pairAt(D, d, r)), S = stateVotes(T, d, r), mix = q => { const { c, b } = once(q, () => ({ c: i16(q.c[1]), b: q.p.map(x => [x[0], i16(x[1])]) })), o = new Float64Array(n), k = q.k; for (let j = 0; j < k; j++) { const v = b[j][1][p] / b[j][0] / q.c[0]; for (let i = 0; i < n; i++) o[i] += c[i * k + j] * v; } return o; };
  const t = mix(D.t), o = mix(D.o), x = mix(D.x), at = once(D.f, () => new Map(D.f.map((f, i) => [f, i]))), a = {}, w = {}, big = {}; D.f.forEach((f, i) => { const s = D.s[i], b = base(f); if (b == null) return; t[i] = b * (1 + t[i]); a[s] = (a[s] || 0) + t[i]; });
  D.f.forEach((f, i) => { const s = D.s[i]; if (!a[s]) return; t[i] = Math.round(t[i] * S[T.st[s]][0] / a[s]); o[i] = Math.max(0, o[i]) * t[i]; w[s] = (w[s] || 0) + o[i]; });
  D.f.forEach((f, i) => { const s = D.s[i]; if (a[s]) o[i] = Math.round(o[i] * S[T.st[s]][1] / (w[s] || 1)); }); return { S, get: f => { const i = at.get(f); return i == null ? null : [t[i], o[i], x[i]]; } };
}
/* list of [state, generic margin, votes, change], settled so each state meets its target */
export function settle(L, target) {
  const m = L.map(x => x[1] + x[3]), hold = v => Math.max(-98.5, Math.min(98.5, v));
  for (let k = 0; k < 5; k++) { const a = {}, w = {}; L.forEach((x, i) => { a[x[0]] = (a[x[0]] || 0) + hold(m[i]) * x[2]; w[x[0]] = (w[x[0]] || 0) + x[2]; }); L.forEach((x, i) => { if (w[x[0]]) m[i] = hold(m[i]) + target(x[0]) - a[x[0]] / w[x[0]]; }); }
  return m.map(hold);
}
