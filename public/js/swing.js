// Pull the country: slide the national margin and every state moves with it.
import { duel, results, n0, $, $$, color, tip, lead, rating, wireMap, calm, reveal } from './lib.js';
import { shape, assemble } from './shapes.js';
/* a state in the generic matchup, the way results pages show it; a district has a margin but no count of its own */
export const stateTip = (s, m) => { const x = Math.max(-99, Math.min(99, m)), v = s.v, r = duel(x, ...(v || [100, 0]), 'Democrat', 'Republican'); return `<b>${s.n}<i>${s.et || `${s.ev} electoral vote${s.ev > 1 ? 's' : ''}`}</i></b>${results(v ? r : r.slice(0, 2).map(y => [y[0], null, y[2], y[3]]))}<p>${rating(x)}, ${v ? `by ${n0(Math.abs(x) / 100 * v[0])} votes. Forecast, ${n0(v[0])} votes expected` : `${lead(x)}. Share of the vote between the two parties`}</p>`; };
/* the same faceless figures as the opening scene */
export const peg = (side) => { const [a, b, c] = side === 'd' ? ['#1771dd', '#8fbdf8', '#0d4fa3'] : ['#d92644', '#f895a7', '#9d1230']; return `<svg class="peg ${side}" viewBox="0 0 80 132" aria-hidden="true"><path fill="${a}" d="M12 126c-3-26 0-44 3-60 2-12 10-19 25-19s23 7 25 19c3 16 6 34 3 60 0 4-56 4-56 0Z"/><path fill="${c}" d="M12 126c-1-7-1-12-1-17 18 6 40 6 58 0 0 5 0 10-1 17 0 4-56 4-56 0Z"/><path fill="#fff" d="M29 49c7-2 15-2 22 0L40 82Z"/><path fill="${c}" d="M36.500 50h7l-1.500 7 4 22-6 7-6-7 4-22Z"/><circle cx="40" cy="25" r="21" fill="${b}"/></svg>`; };
export function mountSwing(root, G, top, open) {
  const keys = Object.keys(G.s), nat = top.nat, ev = sh => keys.reduce((a, k) => a + (k !== 'NE-2' && G.s[k].m + sh <= 0 ? k === 'ME' || k === 'NE' ? 2 : G.s[k].ev : 0), 0) + Object.keys(G.d).reduce((a, k) => a + (k[2] === '-' && G.d[k].m + sh <= 0 ? 1 : 0), 0), dc = G.s.DC.c;
  root.innerHTML = `<div class="tug"><div class="d"><span>Democrat</span> <b></b></div><div class="r"><span>Republican</span> <b></b></div></div>
    <div class="evbar"><i></i><em><span>270 to win</span></em></div>
    <div class="pull"><div class="say"><p class="big n" id="swSay"></p><p id="swFlip" aria-live="polite"></p>
      <div class="rope">${peg('d')}<div class="cord"><input type="range" id="sw" min="-20" max="10" step="0.1" value="${nat.toFixed(1)}" aria-label="National popular vote margin"><div class="ends"><span>Democrats by 20</span><span>Republicans by 10</span></div></div>${peg('r')}</div>
      <div class="pre">${[['Our forecast', nat], ['Tied country', 0], ['Republicans by 5', 5], ['Democrats by 15', -15]].map(([t, v]) => `<button class="btn line" data-v="${v}">${t}</button>`).join('')}</div>
      <p class="cap">Every state moves by the same amount here. In the full forecast, states can move differently from each other. Lighter is closer, darker is a bigger margin. Pick a state to open its counties.</p></div>
      <svg class="map" viewBox="0 0 975 610" role="group" aria-label="State leaders at this national margin">${keys.filter(k => k !== 'DC').map(k => `<path data-k="${k}" d="${shape(k)}"/>`).join('')}<circle data-k="DC" cx="${dc[0]}" cy="${dc[1]}" r="4.500"/></svg></div>`;
  const inp = $('#sw', root), svg = $('.map', root), bar = $('.evbar i', root), T = { d: $('.tug .d', root), r: $('.tug .r', root) }, was = {}; let sh = 0, raf = 0;
  function paint(first) {
    const v = +inp.value; sh = Math.abs(v - nat) < .06 ? 0 : v - nat; const d = ev(sh), s = d / 538, flips = [];
    for (const [k, x, n] of [['d', s, d], ['r', 1 - s, 538 - d]]) { T[k].style.fontStretch = (50 + x * 100).toFixed(1) + '%'; T[k].style.fontWeight = Math.round(520 + x * 380); $('b', T[k]).textContent = n; }
    bar.style.transform = `scaleX(${s})`; inp.style.setProperty('--x', (v + 20) / 30);
    $$('[data-k]', svg).forEach(p => { const m = G.s[p.dataset.k].m, now = m + sh, side = now <= 0; p.setAttribute('fill', color(now)); if (side !== (m <= 0)) flips.push([Math.abs(m), G.s[p.dataset.k].n]); if (!first && was[p.dataset.k] !== undefined && was[p.dataset.k] !== side && !calm) { p.parentNode.insertBefore(p, svg.querySelector('.glo')); p.animate([{ transform: 'none' }, { transform: 'scale(1.22) rotate(-4deg)', offset: .35 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,1.4,.5,1)' }); } was[p.dataset.k] = side; });
    const say = Math.abs(v) < .05 ? 'A tied country' : `${v < 0 ? 'Democrats' : 'Republicans'} by ${Math.abs(v).toFixed(1)}`; $('#swSay', root).textContent = say + (sh ? '' : ', our forecast'); inp.setAttribute('aria-valuetext', `${say}. Democrat ${d} electoral votes, Republican ${538 - d}.`);
    flips.sort((a, b) => a[0] - b[0]); const nm = flips.map(f => f[1]); $('#swFlip', root).textContent = !nm.length ? 'This is where the model has the national vote. Drag the knot to pull it.' : `Changed from our forecast: ${nm.slice(0, 7).join(', ')}${nm.length > 7 ? ` and ${nm.length - 7} more` : ''}.`;
    root.style.setProperty('--lean', ((v + 5) / 15 * 9).toFixed(1) + 'deg'); $$('.pre button', root).forEach(b => b.setAttribute('aria-pressed', Math.abs(b.dataset.v - v) < .06));
  }
  inp.oninput = () => { cancelAnimationFrame(raf); paint(); };
  $('.pre', root).onclick = e => { const b = e.target.closest('button'); if (!b) return; cancelAnimationFrame(raf); const a = +inp.value, z = +b.dataset.v, t0 = performance.now(); if (calm) { inp.value = z; return paint(); } const f = now => { const t = Math.min(1, (now - t0) / 900), e2 = t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2; inp.value = a + (z - a) * e2; paint(); if (t < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  wireMap(svg, k => { const s = G.s[k]; return stateTip(s, s.m + sh); }, k => open(k.slice(0, 2)));
  paint(true); reveal(root, () => assemble(svg, '[data-k]'));
}
