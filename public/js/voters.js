// How each kind of voter splits in a matchup, and how far they move when two named candidates replace two generic ones.
import { $, esc, data, tip, lead, results, duel } from './lib.js';
const hold = m => Math.max(-97, Math.min(97, m));
/* every group moves with the country until the seven political groups add up to the matchup's national lead */
function settle(G, shift, target) {
  const P = G.map((g, i) => [g, i]).filter(x => x[0][1] === 'Politics'), W = P.reduce((a, [g]) => a + g[2], 0), S = P.reduce((a, [g]) => a + g[2] * g[4], 0) / W; let c = 0;
  for (let k = 0; k < 40; k++) c += (target - P.reduce((a, [g, i]) => a + g[2] * hold(g[3] + shift[i] + c * g[4]), 0) / W) / S;
  return G.map((g, i) => hold(g[3] + shift[i] + c * g[4]));
}
/* margins are Republican minus Democrat. o is the share of votes going to other candidates */
export function groupMargins(V, d, r, nat, gen, o) {
  const k = 1 - o, zero = V.g.map(() => 0), at = n => V.c[n] || zero, a = at('D|' + d), b = at('R|' + r), all = V.g.findIndex(g => g[1] === 'All');
  const now = settle(V.g, zero.map((_, i) => a[i] + b[i]), nat / k), was = settle(V.g, zero, gen / k); now[all] = nat / k; was[all] = gen / k;
  return V.g.map((g, i) => ({ name: g[0], kind: g[1], share: g[2], m: now[i] * k, was: was[i] * k }));
}
const move = x => Math.abs(x) < .05 ? 'No change' : `${Math.abs(x).toFixed(1)} toward ${x < 0 ? 'Democrats' : 'Republicans'}`;
let kind = 'Politics';
export async function voters(el, { d, r, nat, gen, T, O, generic }, live) {
  const V = await data('votes28'); if (!live()) return; const R = groupMargins(V, d, r, nat, gen, O / T), kinds = [...new Set(R.map(x => x.kind))].filter(k => k !== 'All'), all = R.find(x => x.kind === 'All');
  const big = R.filter(x => x.kind !== 'All' && x.share >= 5).map(x => [x, (x.m - x.was) - (all.m - all.was)]).sort((a, b) => a[1] - b[1]);
  const row = x => { const p = v => ((v + 100) / 2).toFixed(2), a = Math.min(x.m, x.was), w = Math.abs(x.m - x.was) / 2, dm = x.m - x.was;
    return `<li tabindex="0" data-g="${esc(x.name)}" style="--c:${x.m < 0 ? '#3f8df0' : '#ea4a64'}"><span class="vn"><b>${esc(x.name)}</b><small>${x.share.toFixed(1)}% of voters</small></span><span class="vt" aria-hidden="true">${generic ? '' : `<i class="vl" style="left:${p(a)}%;width:${w.toFixed(2)}%"></i><i class="vg" style="left:${p(x.was)}%"></i>`}<i class="vd" style="left:${p(x.m)}%"></i></span><b class="n vm">${lead(x.m)}</b><span class="vv">${generic ? '' : move(dm)}</span></li>`; };
  const draw = () => { $('#vlist', el).innerHTML = row(all) + R.filter(x => x.kind === kind).map(row).join(''); };
  el.innerHTML = `${generic ? '<p class="vsay">Pick a named candidate above to see which voters move.</p>' : `<div class="vtop">${[[d, big.slice(0, 4), '#3f8df0'], [r, big.slice(-4).reverse(), '#ea4a64']].map(([n, L, c]) => `<div style="--c:${c}"><h3>Moves most toward ${esc(n)}</h3><ul>${L.map(([x, v]) => `<li><span>${esc(x.name)}</span><b class="n">${Math.abs(v).toFixed(1)}</b></li>`).join('')}</ul></div>`).join('')}</div><p class="cap">Points beyond the national shift, among groups with at least 5 percent of voters.</p>`}
    <div id="vstr"></div>
    <div class="seg vk" role="group" aria-label="Kind of voter">${kinds.map(k => `<button data-v="${esc(k)}" aria-pressed="${k === kind}">${esc(k)}</button>`).join('')}</div>
    <div class="vbox"><p class="vax" aria-hidden="true"><span>All Democratic</span><span>Even</span><span>All Republican</span></p><ul class="vlist" id="vlist"></ul></div>
    <p class="cap">${generic ? '' : '<i class="vkey"></i>This matchup <i class="vkey o"></i>Two generic candidates. '}Groups overlap, so one voter can be in several. Faith, home life and housing are estimated for most voters. Point at a group for votes.</p>`;
  if (!generic) data('str28').then(Z => { if (!live() || !$('#vstr', el)) return; const one = (k, n, c) => { const v = Z.c[k + '|' + n]; if (!v) return ''; const L = Z.g.map((g, i) => [g[0], v[i]]).sort((p, q) => q[1] - p[1]), li = x => `<li><span>${esc(x[0])}</span><b class="n">${x[1] > 0 ? '+' : ''}${x[1].toFixed(1)}</b></li>`; return `<div style="--c:${c}"><h3>${esc(n)}: strongest and weakest</h3><ul>${L.slice(0, 5).map(li).join('')}</ul><ul class="wk">${L.slice(-5).reverse().map(li).join('')}</ul></div>`; }, h = one('D', d, '#3f8df0') + one('R', r, '#ea4a64');
    if (h) $('#vstr', el).innerHTML = `<div class="vtop vsw">${h}</div><p class="cap">Points of margin next to a typical nominee of the same party, measured against the candidate's own average. From ${Z.g.length} groups of voters and places. Nothing is capped below 20 points.</p>`; }).catch(() => {});
  draw(); $('.vk', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; kind = b.dataset.v; e.currentTarget.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === b)); tip(); draw(); };
  const L = $('#vlist', el), show = (li, x, y) => { const g = R.find(q => q.name === li.dataset.g); tip(`<b>${esc(g.name)}</b>${results(duel(g.m, T * g.share / 100, O * g.share / 100, d, r))}${generic ? '' : `<span>Generic candidates: ${lead(g.was)}</span>`}`, x, y); };
  L.onpointermove = e => { const li = e.target.closest('li'); li ? show(li, e.clientX, e.clientY) : tip(); }; L.onpointerleave = () => tip();
  L.onfocusin = e => { const li = e.target.closest('li'); if (li?.matches(':focus-visible')) { const b = li.getBoundingClientRect(); show(li, b.left + b.width / 2, b.top); } }; L.onfocusout = () => tip();
}
