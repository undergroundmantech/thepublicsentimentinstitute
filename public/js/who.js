// Who votes in 2028 in the country, a state or a county, next to the people who voted in 2024.
import { esc } from './lib.js';
const T = ['#5a2d86', '#8a55bd', '#b98fdd', '#ddc6f0'], P = ['#4f98ee', '#a08bb0', '#ee5f79'], G = [['Age', [0, 1, 2, 3], T], ['Race', [4, 5, 6, 7], T], ['Education', [8, 9], T], ['Politics', [10, 11, 12], P], ['How they voted in 2024', [13, 14, 15, 16], ['#2f7be6', '#dc3350', '#a08bb0', '#ddc6f0']]];
const n0 = v => Math.round(v).toLocaleString('en-US'), mil = v => v >= 1e6 ? `${(v / 1e6).toFixed(1)} million` : n0(v);
const step = d => Math.abs(d) < .05 ? 'same as 2024' : `${d > 0 ? 'up' : 'down'} ${Math.abs(d).toFixed(1)}`;
export function whoVotes(n, w) {
  const [a, b, [v, v24, t, t24, el]] = w, c = (v / Math.max(v24, 1) - 1) * 100;
  return `<div class="whoF"><div><b class="n">${mil(v)}</b><span>votes expected, ${Math.abs(c) < .05 ? 'the same as' : `${Math.abs(c).toFixed(1)}% ${c > 0 ? 'more' : 'fewer'} than`} in 2024</span></div><div><b class="n">${t.toFixed(1)}%</b><span>of the ${mil(el)} people who can vote. It was ${t24.toFixed(1)}% in 2024</span></div></div>
  ${G.map(([h, ks, S], g) => `<div class="stack"><h3>${h}</h3><div>${ks.map((k, i) => `<i style="width:${a[k]}%;background:${S[i]}"></i>`).join('')}</div><p>${ks.map((k, i) => `<span><u style="background:${S[i]}"></u>${esc(n[k])} <b class="n">${a[k].toFixed(1)}%</b>${g < 4 ? ` <small>${step(a[k] - b[k])}</small>` : ''}</span>`).join('')}</p></div>`).join('')}
  <p class="cap" style="margin-top:16px">Women are ${a[17].toFixed(1)}% of these voters. Changes are in points, next to the people who voted in 2024. Democrats and Republicans include people who lean that way. All of it is estimated from our polls, census counts and past turnout.</p>`;
}
/* the national section on the 2028 page */
export function whoPage(el, D, names) {
  const L = Object.keys(D.s).filter(k => names[k]).sort((a, b) => D.s[b][2][2] - D.s[a][2][2]); let at = 'US';
  el.innerHTML = `<div class="split even"><div><label class="whoS">Place<select id="whoP" autocomplete="off"><option value="US">Whole country</option>${[...L].sort((a, b) => names[a] < names[b] ? -1 : 1).map(k => `<option value="${k}">${esc(names[k])}</option>`).join('')}</select></label><div id="whoB"></div></div>
    <div><h3>Turnout by state</h3><p class="cap">Share of people who can vote. Pick a state to see its voters.</p><ul class="whoL">${L.map(k => { const t = D.s[k][2]; return `<li><button data-k="${k}" aria-pressed="false"><span>${esc(names[k])}</span><i><b style="width:${t[2]}%"></b></i><b class="n">${t[2].toFixed(1)}%</b></button></li>`; }).join('')}</ul></div></div>`;
  const S = el.querySelector('#whoP'), draw = () => { S.value = at; el.querySelector('#whoB').innerHTML = whoVotes(D.n, at === 'US' ? D.us : D.s[at]); el.querySelectorAll('.whoL button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === at)); };
  S.onchange = () => { at = S.value; draw(); }; el.querySelector('.whoL').onclick = e => { const b = e.target.closest('button'); if (!b) return; at = at === b.dataset.k ? 'US' : b.dataset.k; draw(); if (matchMedia('(max-width:900px)').matches) S.scrollIntoView({ block: 'center' }); }; draw();
}

/* likely voters in one matchup, next to a race between two generic candidates */
export function likely(L, d, r, generic) {
  const reg = `<p class="cap">We count ${mil(L.reg)} registered voters in 2028 out of ${mil(L.el)} people who can vote, from Census trends in each county by age, race and education. With two generic candidates ${mil(L.g[0])} of them vote, ${L.g[1].toFixed(1)}% of those registered.</p>`, p = L.p[d + '|' + r];
  if (generic || !p) return `<div class="lvB">${reg}<p class="cap">Pick two candidates above to see who votes when they are the nominees.</p></div>`;
  const [v, pr, x, df, sc = 0, lo = 0, hi = 0] = p, side = q => `${Math.abs(q).toFixed(1)} ${Math.abs(q) < .05 ? '' : q > 0 ? 'toward the Democrat' : 'toward the Republican'}`.trim(), c = (v / L.g[0] - 1) * 100, how = x >= 3 ? 'very different from' : x >= 1.5 ? 'somewhat different from' : 'slightly different from', top = df.map((q, i) => [q, i]).filter(([, i]) => i !== 9).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).slice(0, 6);
  return `<div class="lvB"><h3>Likely voters in ${esc(d)} v. ${esc(r)}</h3><div class="whoF"><div><b class="n">${mil(v)}</b><span>people vote, ${Math.abs(c) < .05 ? 'the same as' : `${Math.abs(c).toFixed(1)}% ${c > 0 ? 'more' : 'fewer'} than`} with two generic candidates</span></div><div><b class="n">${pr.toFixed(1)}%</b><span>of registered voters. This electorate is ${how} the generic one</span></div></div>
  <ul class="lvL">${top.map(([q, i]) => `<li><span>${esc(L.n[i])}</span><b class="n">${(L.g[2][i] + q).toFixed(1)}%</b><small>${Math.abs(q) < .05 ? 'no change' : `${q > 0 ? 'up' : 'down'} ${Math.abs(q).toFixed(1)}`}</small></li>`).join('')}</ul>
  <p>Who shows up moves the national lead ${Math.abs(sc) < .05 ? 'by less than a tenth of a point' : side(sc).replace(/^(\S+)/, '$1 points')}. County by county it matters more: one county in ten moves ${Math.abs(lo).toFixed(1)} points or more toward the ${lo < 0 ? 'Republican' : 'Democrat'}, and one in ten moves ${Math.abs(hi).toFixed(1)} or more toward the ${hi < 0 ? 'Republican' : 'Democrat'}. The county map above already counts it.</p>
  <p class="cap">The six groups that change most, in points next to a generic race. Some people stay home when they will not back their party's nominee, and some who rarely vote come in for one name. Every county has its own version in the model files.</p>${reg}</div>`;
}
