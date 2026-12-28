/* The workbench under the primary night: change a candidate or the electorate and every voter group chooses again. */
import { $, $$, esc, wireMap, field, n0 } from './lib.js';
import { sliders, word } from './cand.js';
import { shape } from './shapes.js';
import { lead6 } from './state.js';
const LEAN = { D: [-2, .2, 'Left', 'Center'], R: [.2, 2, 'Center', 'Right'] }, sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
export function lab(el, { k, F, E, ink, names, out, chg, base, play }) {
  const K = F.n.length, st = [...new Set(F.s)], all = [...F.n.keys()], order = all.slice().sort((a, b) => base.n[b] - base.n[a]), T0 = base.n.reduce((a, b) => a + b, 0), open = new Set(['Economy']), [lo, hi, la, lb] = LEAN[k];
  let who = order[2], tab = 'c', grp = 0, cur = base, timer;
  el.innerHTML = `<div class="wrap"><h2>Change the race</h2><p class="sub">Move a candidate or change who turns out. Every voter group in every county picks again, and the map follows.</p><div class="plk"><div class="dk"><div class="seg wide" id="lbt" role="group" aria-label="What to change"><button data-v="c" aria-pressed="true">Candidates</button><button data-v="t" aria-pressed="false">Who votes</button></div><div id="lbp"></div><button class="btn line" id="lbr">Undo all changes</button></div>
    <div class="nside"><div class="lbg"><div><svg class="map" viewBox="0 0 975 610" role="group" aria-label="State leaders with your changes">${st.map(s => `<path data-k="${s}" d="${shape(s)}"/>`).join('')}</svg></div><div id="lbb" aria-live="polite"></div></div><p class="cap" id="lbc"></p><button class="btn go" id="lbgo">Play it out, night by night</button></div></div></div>`;
  const sl = (id, t, val, a, b, step, v, l, r) => `<div class="sld"><label for="${id}">${esc(t)}<b>${val}</b></label><input id="${id}" data-t="1" type="range" min="${a}" max="${b}" step="${step}" value="${v}">${l ? `<span class="ends"><span>${esc(l)}</span><span>${esc(r)}</span></span>` : ''}</div>`;
  const pc = v => v ? `${sg(v)}%` : 'No change';
  function panel() {
    if (tab === 'c') { const c = F.card[F.n[who]], p = chg.pos[who] || {}, m = Math.round((Math.exp(chg.lift[who] || 0) - 1) * 100);
      $('#lbp', el).innerHTML = `<label class="lbs">Candidate<select id="lbw" autocomplete="off">${order.map(i => `<option value="${i}"${i === who ? ' selected' : ''}>${esc(F.n[i])}${out.has(i) ? ' (out)' : ''}</option>`).join('')}</select></label>${out.has(who) ? `<p class="cap">${esc(F.n[who])} is out of the race. Bring them back in the field list above to change them.</p>` : `${sl('l-m', 'Momentum', pc(m), -60, 150, 5, m)}${sl('l-i', 'Ideology', word(p.Ideology || 0), lo, hi, .1, (c[0] + (p.Ideology || 0)).toFixed(1), la, lb)}<h3>On ${F.iss.length} issues and styles</h3><p class="cap">${c[4].includes('d') ? 'Some of these ratings are drafts and still under review. ' : ''}Open a group to move ${esc(F.n[who])}.</p>${sliders(F.iss, F.iss.map(x => c[2][x[0]]), c[4], p, open, 'l-')}`}`;
    } else $('#lbp', el).innerHTML = `<label class="lbs">Voters by<select id="lbv" autocomplete="off">${F.groups.map((g, i) => `<option value="${i}"${i === grp ? ' selected' : ''}>${esc(g[0])}</option>`).join('')}</select></label><p class="cap">Turnout above or below what we expect. Changes in different lists add up.</p>${F.groups[grp][1].map((l, i) => { const v = Math.round(((chg.turn[F.groups[grp][0] + '|' + i] || 1) - 1) * 100); return sl('g-' + i, l, pc(v), -60, 100, 5, v); }).join('')}`;
  }
  const changed = () => Object.keys(chg.lift).length || Object.keys(chg.pos).length || Object.keys(chg.turn).length;
  function draw() {
    const S = {}; cur.v.forEach((v, i) => { const a = S[F.s[i]] ||= new Float64Array(K + 1); for (let j = 0; j <= K; j++) a[j] += v[j]; });
    const led = a => { let x = -1, y = -1, T = 0; for (let j = 0; j <= K; j++) { T += a[j]; if (j === K) break; if (x < 0 || a[j] > a[x]) { y = x; x = j; } else if (y < 0 || a[j] > a[y]) y = j; } return [x, T ? (a[x] - a[y]) / T * 100 : 0, T]; };
    $$('.map path[data-k]', el).forEach(p => { const [x, m] = led(S[p.dataset.k]); p.setAttribute('fill', lead6(ink[x], m)); }); el._S = S;
    const T = cur.n.reduce((a, b) => a + b, 0), won = {}; Object.values(S).forEach(a => { const x = led(a)[0]; won[x] = (won[x] || 0) + 1; });
    const L = all.filter(i => !out.has(i)).sort((a, b) => cur.n[b] - cur.n[a]).slice(0, 8); if (!out.has(who) && !L.includes(who)) L[7] = who; const mx = cur.n[L[0]] / T;
    $('#lbb', el).innerHTML = `<h3>National vote</h3><ol class="lbo">${L.map(i => { const s = cur.n[i] / T * 100, d = s - base.n[i] / T0 * 100; return `<li style="--c:${ink[i]};--w:${(s / mx).toFixed(1)}%"><span>${esc(F.n[i])}<small>${won[i] ? `${won[i]} of 51 contests` : ''}</small></span><b class="n">${s.toFixed(1)}%</b><em class="n ${d > .05 ? 'up' : d < -.05 ? 'dn' : ''}">${Math.abs(d) < .05 ? '0.0' : (d > 0 ? '+' : '−') + Math.abs(d).toFixed(1)}</em><i></i></li>`; }).join('')}</ol><p class="cap">Everyone else has ${(100 - L.reduce((a, i) => a + cur.n[i], 0) / T * 100).toFixed(1)}%.</p>`;
    $('#lbc', el).textContent = changed() || out.size ? `Change is measured in points from our forecast with the full field. About ${(T / 1e6).toFixed(1)} million ballots. On the map, darker is a bigger lead.` : 'This is our forecast. Move a slider to change it.'; $('#lbr', el).disabled = !changed();
  }
  /* the whole country again, after the slider rests for a moment */
  function redo(now) { clearTimeout(timer); timer = setTimeout(() => { if (!el.isConnected) return; if (!changed() && !out.size) cur = base; else { const v = E.run({ ...chg, out: [...out] }), n = new Float64Array(K + 1); v.forEach(r => { for (let j = 0; j <= K; j++) n[j] += r[j]; }); cur = { v, n }; } draw(); play.changed(); }, now ? 0 : 70); }
  const set = (o, key, v, zero) => { if (Math.abs(v - zero) < 1e-9) delete o[key]; else o[key] = v; };
  $('#lbp', el).addEventListener('input', e => { const t = e.target, v = +t.value, lab = $(`label[for="${t.id}"] b`, el);
    if (t.id === 'lbw') { who = v; panel(); draw(); $('#lbw', el).focus(); return; } if (t.id === 'lbv') { grp = v; panel(); $('#lbv', el).focus(); return; }
    if (t.id === 'l-m') { set(chg.lift, who, Math.log(1 + v / 100), 0); lab.textContent = pc(v); }
    else if (t.id[0] === 'g') { set(chg.turn, F.groups[grp][0] + '|' + t.id.slice(2), 1 + v / 100, 1); lab.textContent = pc(v); }
    else { const n = t.id === 'l-i' ? 'Ideology' : F.iss[+t.id.slice(2)][0], c = F.card[F.n[who]], d = +(v - (n === 'Ideology' ? c[0] : c[2]?.[n] || 0)).toFixed(2), p = chg.pos[who] ||= {}; set(p, n, d, 0); if (!Object.keys(p).length) delete chg.pos[who]; lab.textContent = word(d); }
    redo(); });
  $('#lbp', el).addEventListener('toggle', e => { const g = e.target.dataset?.g; if (g) e.target.open ? open.add(g) : open.delete(g); }, true);
  $('#lbt', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.v; $$('#lbt button', el).forEach(x => x.setAttribute('aria-pressed', x === b)); panel(); };
  $('#lbr', el).onclick = () => { for (const q of ['lift', 'pos', 'turn']) for (const x in chg[q]) delete chg[q][x]; panel(); redo(1); }; $('#lbgo', el).onclick = () => play.go();
  wireMap($('.map', el), s => { const a = el._S[s], T = a.reduce((x, y) => x + y, 0), g = [...a].map((v, i) => [i === K ? 'Everyone else' : F.n[i], v, v / T * 100, i === K ? '#8d7f9c' : ink[i]]).filter(x => x[1] >= 1), o = g.filter(x => x[0] === 'Everyone else'), r = g.filter(x => x[0] !== 'Everyone else').sort((x, y) => y[1] - x[1]); return `<b>${esc(names[s])}</b>${field(r.concat(o))}<p>${esc(r[0][0])} by ${n0(r[0][1] - (r[1]?.[1] || 0))} votes with your changes</p>`; });
  panel(); draw(); return { field: () => { panel(); redo(1); }, get: () => cur };
}
