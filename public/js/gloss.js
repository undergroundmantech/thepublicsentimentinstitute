// The glass finish on every flat map: a raised edge, a reflection, a sheen that sweeps once, a faint light that follows the pointer, and a lift for the place under it.
import { calm } from './lib.js';
let id = 0; const NS = 'http://www.w3.org/2000/svg', swept = new WeakMap();
const add = (svg, html, before) => { const t = document.createElementNS(NS, 'g'); t.innerHTML = html; const g = t.firstElementChild; before === null ? svg.append(g) : svg.insertBefore(g, before); return g; };
export function gloss(svg, root = svg) {
  svg.dataset.gl = 1; const v = svg.viewBox.baseVal, x = v.x, y = v.y, w = v.width, h = v.height, u = Math.max(w, h) / 975, all = [...root.querySelectorAll(':scope>path')].filter(p => !p.classList.contains('sel')), edge = all.filter(p => p.classList.contains('edge')); if (!all.length || !w) return;
  const P = edge.length ? edge : all, D = P.map(p => p.getAttribute('d')).join(''), n = 'gl' + ++id, many = all.length > 900, small = svg.getBoundingClientRect().width < 330, k = small ? 1.9 : 1;
  const lines = root !== svg ? .14 : !edge.length && all.length > 60 && svg.classList.contains('big') ? .16 : .2;
  add(root, `<g class="glu"><path class="ga" d="${D}"/>${[6.5, 5, 3.5, 2].map((o, i) => `<path d="${D}" transform="translate(0 ${(o * u * k).toFixed(2)})" style="fill:var(--e${i},${['#2a0f40', '#3d1a5c', '#54277c', '#7a45a8'][i]})"/>`).join('')}</g>`, root.firstChild);
  const top = [...root.children].find(e => e.matches('text,.bub,.sel')) || null;
  // every part of the shine is painted on the shapes themselves: no clipping and no blending, which some browsers draw as a flat box
  const big = svg.classList.contains('big');
  const g = add(root, `<g class="glo" aria-hidden="true"><defs>
<linearGradient id="${n}a" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y}" y2="${y + h}"><stop stop-color="#fff" stop-opacity=".07"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="${n}r" gradientUnits="userSpaceOnUse" x1="${x}" y1="${y}" x2="${x + w}" y2="${y + h}"><stop stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>
    <linearGradient id="${n}s" gradientUnits="userSpaceOnUse" x1="${x}" y1="${y}" x2="${x + w * .3}" y2="${y + w * .1}"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity=".03"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset=".58" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="${n}p" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${(Math.max(w, h) * .2).toFixed(1)}"><stop stop-color="#fff" stop-opacity=".08"/><stop offset=".45" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    ${big ? '' : `<path class="grf" d="${D}" fill="url(#${n}a)"/>`}<path class="gr1" d="${D}" transform="translate(0 ${(1.3 * u * k).toFixed(2)})" style="stroke:url(#${n}r);opacity:${lines}"/>
    ${many || small || big ? '' : `<path class="gsp" d="${D}" fill="url(#${n}p)"/>`}<path class="gsh" d="${D}" fill="url(#${n}s)" style="display:none"/>
    <g class="glf"><path class="gls"/><path class="glp"/></g></g>`, top);
  svg.style.setProperty('--gu', (u * k).toFixed(3) + 'px');
  const sh = g.querySelector('.gsh'), gs = g.querySelector(`#${n}s`), gp = g.querySelector(`#${n}p`), sp = g.querySelector('.gsp'), lf = g.querySelector('.glf'), [ls, lp] = lf.children; let cur = null, run = 0;
  const sweep = (d = 0) => { if (calm || run || big) return; run = 1; const t0 = performance.now() + d, T = many ? 1500 : 1900, f = t => { if (!svg.isConnected) return; const q = (t - t0) / T; if (q < 0) return requestAnimationFrame(f); if (q >= 1) { sh.style.display = 'none'; run = 0; return; } const e = q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2; gs.setAttribute('gradientTransform', `translate(${(w * (-.4 + 1.6 * e)).toFixed(1)} 0)`); sh.style.display = ''; requestAnimationFrame(f); }; requestAnimationFrame(f); };
  // the sheen waits for the pieces to land, and a map redrawn in the same place does not repeat it
  const host = svg.parentElement, now = performance.now(); if (now - (swept.get(host) || -1e5) > 2500) { const io = new IntersectionObserver(e => { if (e.some(z => z.isIntersecting)) { io.disconnect(); sweep(1250); } }, { threshold: .35 }); io.observe(svg); } else g.style.animation = 'none'; swept.set(host, now);
  const lift = p => { if (p === cur) return; cur = p; if (!p) { lf.classList.remove('on'); return; } const d = p.getAttribute('d'); lp.setAttribute('d', d); ls.setAttribute('d', d); lp.style.fill = getComputedStyle(p).fill; lf.classList.remove('on'); void lf.getBoundingClientRect(); lf.classList.add('on'); };
  const over = e => { if (svg.classList.contains('votes')) return lift(null); const p = e.target.closest('path[data-k]'); lift(p && svg.contains(p) ? p : null); if (sp && e.pointerType !== 'touch') { const m = svg.getScreenCTM(); if (m) { gp.setAttribute('gradientTransform', `translate(${((e.clientX - m.e) / m.a).toFixed(1)} ${((e.clientY - m.f) / m.d).toFixed(1)})`); sp.style.opacity = 1; } } };
  const out = () => { lift(null); if (sp) sp.style.opacity = 0; };
  svg.addEventListener('pointermove', over); svg.addEventListener('pointerdown', over); svg.addEventListener('pointerleave', out);
  svg.addEventListener('focusin', e => e.target.matches?.('path[data-k]:focus-visible') && lift(e.target)); svg.addEventListener('focusout', () => lift(null));
}
/* the pages build their maps when they need them, so every new one is finished here */
export function watchMaps() { let raf = 0; const scan = () => { raf = 0; document.querySelectorAll('svg.map:not([data-gl])').forEach(s => { if (s.getBoundingClientRect().width) gloss(s); }); document.querySelectorAll('svg.ringed:not([data-gl])>.gt').forEach(t => gloss(t.parentNode, t)); }; new MutationObserver(() => raf ||= requestAnimationFrame(scan)).observe(document.body, { childList: true, subtree: true }); scan(); }

