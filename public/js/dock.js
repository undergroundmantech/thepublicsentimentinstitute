// The swingometer: pick a group of voters, swing the needle, and the map beside it answers. Shared by the 2028 and 2027 election nights.
import { $, $$, esc, data, lead, color } from './lib.js';

const cl = (x, a) => Math.max(-a, Math.min(a, x)), MAXS = 40, MAXT = 50;
export const sg = v => v < 0 ? `D+${-v}` : v > 0 ? `R+${v}` : 'No change', tg = v => v ? `${v > 0 ? 'Up' : 'Down'} ${Math.abs(v)}%` : 'No change';
/* share of each county's voters in each group, and how that group voted in 2024 */
let X = null;
export const groups = async () => X ||= await data('play-g').then(d => { const by = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), s = by(d.s), m = new Int8Array(by(d.m).buffer), G = d.g.length, sq = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2); return { g: d.g, n: d.n, w: (i, j) => sq[s[i * G + j]], m: (i, j) => m[i * G + j], cats: [...new Set(d.g.map(x => x[1]))] }; });
export const moved = st => Object.keys({ ...st.s, ...st.t }).map(Number).filter(j => st.s[j] || st.t[j]);
/* one county's two party votes after the groups move: i is its row, m its margin now, m0 its 2024 margin, T its votes */
export function sway(i, m, m0, T, D, R, st, live) {
  let dD = 0, dR = 0; for (const j of live) { const a = T * X.w(i, j); if (!a) continue; const gm = cl(X.m(i, j) + (m - m0), 97), x = cl(gm + (st.s[j] || 0), 98) - gm, q = (st.t[j] || 0) / 100, n = gm + x; dR += a * x / 200 + a * q * (100 + n) / 200; dD += a * q * (100 - n) / 200 - a * x / 200; }
  return [Math.max(0, D + dD), Math.max(0, R + dR)];
}
const PRE = [['Young voters stay home', { t: { '18 to 29': -35 } }], ['Hispanic voters move right', { s: { Hispanic: 15 } }], ['Suburbs move left', { s: { 'Big city suburbs': -10 } }], ['Rural landslide', { s: { 'Small towns and rural': 8 }, t: { 'Small towns and rural': 10 } }], ['Record Black turnout', { t: { Black: 25 } }], ['Gender gap doubles', { s: { Men: 11, Women: -11 } }], ['Trump voters who soured on him stay home', { t: { 'Trump voters who do not approve of him': -35 } }], ['Trump voters who soured on him switch', { s: { 'Trump voters who do not approve of him': -25 } }], ['America First voters surge', { t: { 'America First Trump voters': 12 } }], ['All Trump voters turn out less', { t: { 'Trump 2024 voters': -10 } }], ['Progressives stay home', { t: { 'Progressive Harris voters': -25 } }], ['Harris moderates cross over', { s: { 'Independent Harris voters': 20, 'Republican leaning Harris voters': 20 } }], ['All Harris voters turn out less', { t: { 'Harris 2024 voters': -10 } }], ['People who sat out 2024 show up', { t: { 'Did not vote in 2024': 50 } }], ['Single women surge', { t: { 'Never married women': 15 } }], ['Voters punish the party in power', { s: { 'Punish whoever is in power': -30, 'Vote to shake things up': -15 } }], ['Renters revolt', { s: { Renters: 12 } }], ['Retirees break left', { s: { '65 and older': -8 } }], ['Working class surge', { t: { 'White, no college degree': 15 } }], ['Faith gap widens', { s: { Christian: 6, 'Agnostic or atheist': -12 } }]];

/* o.rows(): [[county row, votes, margin, 2024 margin]], o.change(), o.flip(try): words on what it takes, o.where: 'the country' */
export function dock(host, st, o) {
  const N = X.g.length, idx = n => X.g.findIndex(x => x[0] === n); let sel = st.sel ?? 3, cat = X.g[sel][1], base = [], shr = [];
  const R = 128, CX = 150, CY = 150, pt = (m, r) => { const a = Math.PI * (1 - (m + 100) / 200); return [CX + r * Math.cos(a), CY - r * Math.sin(a)]; }, arc = (a, b, r) => { const [x, y] = pt(a, r), [u, v] = pt(b, r); return `M${x.toFixed(1)} ${y.toFixed(1)}A${r} ${r} 0 0 1 ${u.toFixed(1)} ${v.toFixed(1)}`; };
  host.innerHTML = `<div class="dk"><div class="dkh"><h2>Swingometer<small></small></h2><button class="btn line" data-a="shake">Shake it up</button></div>
    <p class="dks" aria-hidden="true"></p>
    <svg class="dkd" viewBox="0 0 300 176" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<path d="${arc(-100 + i * 5 + .5, -95 + i * 5 - .5, R)}" stroke="${color(-97.5 + i * 5, 1)}"/>`).join('')}<path class="rch"/>${[-50, 0, 50].map(m => { const [x, y] = pt(m, 104); return `<text x="${x}" y="${y + 5}">${m ? `${m < 0 ? 'D' : 'R'}+50` : 'Even'}</text>`; }).join('')}<path class="gh" d="M150 40V62"/><g class="nd"><path d="M146 150L149 34h2L154 150Z"/><circle cx="150" cy="36" r="11"/></g><circle class="hb" cx="150" cy="150" r="11"/></svg>
    <div class="dkn"><strong></strong><b class="n"></b><p></p></div>
    <div class="sld"><label for="dks">How they vote<b id="dksv"></b></label><input id="dks" type="range" min="${-MAXS}" max="${MAXS}" step="1"></div>
    <div class="sld"><label for="dkt">How many show up<b id="dktv"></b></label><input id="dkt" data-t="1" type="range" min="${-MAXT}" max="${MAXT}" step="1"></div>
    ${o.flip ? '<div class="dkf"><button class="btn line" data-a="flip">What would it take?</button><p aria-live="polite"></p></div>' : ''}
    <label class="lbs">Kinds of voters<select class="dkg">${X.cats.map(c => `<option>${esc(c)}</option>`).join('')}</select></label><ul class="dkl"></ul>
    <div class="dkb"><label>Try a scenario<select><option value="">Pick one</option>${PRE.map((p, i) => `<option value="${i}">${p[0]}</option>`).join('')}</select></label><button class="btn line" data-a="zero">Start over</button></div></div>`;
  const dk = $('.dk', host), svg = $('.dkd', host), S = $('#dks', host), T = $('#dkt', host), nd = $('.nd', host), say = $('.dkf p', host);
  const fill = (i, v) => { i.setAttribute('aria-valuetext', v); };
  function list() { const gs = $('.dkg', host); [...gs.options].forEach((o, i) => { const c = X.cats[i], n = X.g.filter((g, j) => g[1] === c && (st.s[j] || st.t[j])).length; o.value = c; o.textContent = n ? `${c}, ${n} moved` : c; }); gs.value = cat;
    $('.dkl', host).innerHTML = X.g.map((g, j) => [g, j]).filter(x => x[0][1] === cat).map(([g, j]) => { const m = cl(base[j] + (st.s[j] || 0), 98), w = Math.abs(m) / 2, ch = [st.s[j] ? sg(st.s[j]) : '', st.t[j] ? tg(st.t[j]).toLowerCase() + ' turnout' : ''].filter(Boolean).join(', '); return `<li><button data-j="${j}" aria-pressed="${j === sel}"><span><b>${esc(g[0])}</b><small>${ch || `${shr[j] < .01 ? 'Under 1' : Math.round(shr[j] * 100)}% of voters`}</small></span><i class="mbr"><u style="${m < 0 ? `right:50%` : 'left:50%'};width:${w}%;background:${color(m, 1)}"></u></i><em>${lead(Math.round(m)).replace('.0', '')}</em></button></li>`; }).join(''); }
  function paint() {
    const s = st.s[sel] || 0, t = st.t[sel] || 0, b = base[sel], m = cl(b + s, 98), a = x => (x / 100 * 90).toFixed(1); st.sel = sel;
    nd.style.transform = `rotate(${a(m)}deg)`; $('.gh', host).setAttribute('transform', `rotate(${a(b)} 150 150)`); $('.rch', host).setAttribute('d', arc(cl(b - MAXS, 98), cl(b + MAXS, 98), 146));
    $('.dkn strong', host).textContent = X.g[sel][0]; const v = $('.dkn b', host); v.textContent = lead(Math.round(m)).replace('.0', ''); v.style.color = m < 0 ? '#7db4fb' : m > 0 ? '#ff8a9f' : ''; $('.dkn p', host).textContent = `${shr[sel] < .01 ? 'Under 1' : Math.round(shr[sel] * 100)}% of voters ${o.where?.() || 'nationwide'}. Our forecast has them at ${lead(Math.round(b)).replace('.0', '')}.`;
    S.value = s; T.value = t; $('#dksv', host).textContent = sg(s); $('#dktv', host).textContent = tg(t); fill(S, sg(s)); fill(T, tg(t)); list();
  }
  const set = (k, v) => { if (v) st[k][sel] = v; else delete st[k][sel]; if (say) say.textContent = ''; paint(); o.change(); };
  S.oninput = () => set('s', +S.value); T.oninput = () => set('t', +T.value);
  // the needle can be dragged; the slider under it does the same job for a keyboard
  let drag = false; const grab = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 300 - CX, y = CY - (e.clientY - r.top) / r.height * 176; const m = (1 - Math.atan2(Math.max(0, y), x) / Math.PI) * 200 - 100; set('s', Math.round(cl(m - base[sel], MAXS))); };
  svg.onpointerdown = e => { drag = true; svg.setPointerCapture(e.pointerId); dk.classList.add('dr'); grab(e); }; svg.onpointermove = e => drag && grab(e); svg.onpointerup = svg.onpointercancel = () => { drag = false; dk.classList.remove('dr'); };
  $('.dkg', host).onchange = e => { cat = e.target.value; sel = X.g.findIndex(x => x[1] === cat); if (say) say.textContent = ''; paint(); };
  $('.dkl', host).onclick = e => { const b = e.target.closest('button'); if (!b) return; sel = +b.dataset.j; if (say) say.textContent = ''; paint(); $(`.dkl [data-j="${sel}"]`, host).focus({ preventScroll: true }); };
  const swap = (s, t) => { st.s = s; st.t = t; if (say) say.textContent = ''; const f = moved(st)[0]; if (f != null) { sel = f; cat = X.g[f][1]; } paint(); o.change(); };
  $('.dkb select', host).onchange = e => { const p = PRE[e.target.value]?.[1]; if (!p) return; const by = x => Object.fromEntries(Object.entries(x || {}).map(([k, v]) => [idx(k), v])); swap(by(p.s), by(p.t)); };
  dk.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'zero') { o.zero?.(); $('.dkb select', host).value = ''; swap({}, {}); } if (a === 'shake') { $('.dkb select', host).value = ''; const s = {}, t = {}, pool = [...Array(N).keys()].filter(j => ['Race', 'Age', 'Gender', 'Education', 'Faith', 'Money', 'Home life'].includes(X.g[j][1]) && !/,| under | and older$|Christians$| men$| women$/i.test(X.g[j][0])).sort(() => Math.random() - .5).slice(0, 4); pool.forEach((j, i) => { if (i < 3) s[j] = Math.round((Math.random() - .5) * 24) || 5; else t[j] = Math.round((Math.random() - .5) * 40) || 10; }); swap(s, t); }
    if (a === 'flip') { const k = sel, was = st.s[k] || 0, test = v => { st.s = { ...st.s, [k]: v }; }; say.textContent = o.flip(test, was, X.g[k][0], cl(base[k], 98)); test(was); if (!was) { delete st.s[k]; } } };
  function fresh() { const rows = o.rows(), W = new Float64Array(N), Mx = new Float64Array(N); let all = 0; for (const [i, v, m, m0] of rows) { all += v; for (let j = 0; j < N; j++) { const a = v * X.w(i, j); W[j] += a; Mx[j] += a * cl(X.m(i, j) + (m - m0), 97); } } base = [...W].map((w, j) => w ? Mx[j] / w : 0); shr = [...W].map(w => w / all); $('.dkh small', host).textContent = o.name?.() || ''; paint(); }
  return { fresh, clear: () => { if (say) say.textContent = ''; $('.dkb select', host).value = ''; }, score: h => { $('.dks', host).innerHTML = h; } };
}
/* find the smallest swing that changes the winner; win(v) says who wins with the group moved v points */
export function smallest(win, from) { const w0 = win(from); for (let d = 1; d <= MAXS * 2; d++) for (const v of [from - d, from + d]) if (Math.abs(v) <= MAXS && win(v) !== w0) return [v, win(v)]; return null; }
