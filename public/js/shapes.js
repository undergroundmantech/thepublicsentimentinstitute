// Flat drawings of the same boundaries: outlines with the rings of the On Point mark, and the page transition.
import { calm, data } from './lib.js';
let G = null; export const geo = () => data('geo').then(g => G = g);
const pathOf = (r, k = 10) => { let d = ''; for (let i = 0; i < r.length; i += 2) d += (i ? 'L' : 'M') + r[i] / k + ' ' + r[i + 1] / k; return d + 'Z'; };
export const shape = k => G.s[k].d ||= G.s[k].r.map(r => pathOf(r)).join('');
export const countyPath = c => c.d ||= c.r.map(r => pathOf(r, 20)).join('');
export const box = k => G.s[k].b ||= (() => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const r of G.s[k].r) for (let i = 0; i < r.length; i += 2) { a = Math.min(a, r[i] / 10); c = Math.max(c, r[i] / 10); b = Math.min(b, r[i + 1] / 10); d = Math.max(d, r[i + 1] / 10); } return [a, b, c - a, d - b]; })();
let uid = 0;
/* A state wrapped in the rings of the mark. A thick outline under a thinner one leaves an even band. */
export function ringed(k, inner = '', o = {}) {
  const [x, y, w, h] = box(k), n = o.n ?? 3, S = Math.max(w, h), g = o.g ?? S * (o.gap ?? .062), pad = g * (n * 2) + S * .02, id = 'g' + ++uid, d = shape(k); let r = '';
  for (let i = n; i >= 1; i--) r += `<path class="rg" style="--d:${i * 90}ms;--w:${(i * 2 * g * 2).toFixed(1)}px" d="${d}" stroke="url(#${id})"/><path class="rg" style="--d:${i * 90 - 40}ms;--w:${((i * 2 - 1) * g * 2).toFixed(1)}px" d="${d}" stroke="${o.bg || 'var(--bg)'}"/>`;
  return `<svg class="ringed ${o.cls || ''}" viewBox="${o.fit ? `${x + w / 2 - o.fit[0] / 2} ${y + h / 2 - o.fit[1] / 2} ${o.fit.join(' ')}` : `${x - pad} ${y - pad} ${w + pad * 2} ${h + pad * 2}`}"${o.scale ? ` style="--vw:${(w + pad * 2).toFixed(1)}"` : ''} aria-hidden="true"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x - pad}" x2="${x + w + pad}" y1="0" y2="0"><stop stop-color="#e02d4b"/><stop offset=".5" stop-color="#9245c9"/><stop offset="1" stop-color="#1771dd"/></linearGradient><clipPath id="${id}c"><path d="${d}"/></clipPath></defs>${r}${inner.replaceAll('CLIP', `url(#${id}c)`) || `<path d="${d}" fill="url(#${id})"/>`}</svg>`;
}

/* The page change: the state grows out of the click with its rings, floods the screen, then opens on the new page. */
const cv = document.querySelector('.wipe'), T = 1150; let busy = false; export const click = { x: innerWidth / 2, y: innerHeight / 2 };
addEventListener('pointerdown', e => { click.x = e.clientX; click.y = e.clientY; }, true);
let CO = ['#e02d4b', '#9245c9', '#1771dd', '#110019']; const PCO = { D: ['#1f5cff', '#2f9bff', '#3fe0ff', '#061233'], R: ['#e0263f', '#ff5d5d', '#ffc15a', '#27060f'] };
export function wipe(k, swap, party) {
  if (calm || busy || document.hidden || !G?.s[k]) return swap(); busy = true; const [c1, c2, c3, c0] = PCO[party] || CO;
  const dpr = Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight, c = cv.getContext('2d'), P = new Path2D(shape(k)), [px, py, pr] = G.s[k].c, full = Math.hypot(W, H) / 2 / pr * 1.12, small = 26 / pr, x0 = click.x, y0 = click.y, t0 = performance.now(); let swapped = false;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.visibility = 'visible'; const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, c1); g.addColorStop(.5, c2); g.addColorStop(1, c3);
  const place = (s, t) => { const x = x0 + (W / 2 - x0) * t, y = y0 + (H / 2 - y0) * t; c.setTransform(dpr * s, 0, 0, dpr * s, dpr * (x - px * s), dpr * (y - py * s)); }, screen = () => c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.lineJoin = 'round';
  const draw = now => {
    const t = (now - t0) / T; screen(); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
    if (t < .5) { const u = t * 2, e = u * u * u, s = small * Math.pow(full / small, e * .55 + u * .45), b = (16 + 90 * u) / s;
      for (let i = 3; i >= 1; i--) { place(s, u * u); c.save(); c.lineWidth = b * i * 2; c.strokeStyle = c0; c.stroke(P); c.lineWidth = b * (i - .45) * 2; c.beginPath(); c.strokeStyle = pat(c, g, s); c.stroke(P); c.restore(); }
      place(s, u * u); c.fillStyle = pat(c, g, s); c.fill(P); }
    else { if (!swapped) { swapped = true; screen(); c.fillStyle = g; c.fillRect(0, 0, W, H); swap(); }
      const u = Math.min(1, (t - .5) * 2), s = small * .4 * Math.pow(full / small / .4, 1 - Math.pow(1 - u, 1.5)), b = (10 + 110 * u) / s; screen(); c.fillStyle = g; c.fillRect(0, 0, W, H); place(s, 1);
      for (let i = 3; i >= 1; i--) { c.strokeStyle = c0; c.lineWidth = b * i * 2; c.stroke(P); c.strokeStyle = pat(c, g, s); c.lineWidth = b * (i - .45) * 2; c.stroke(P); } c.globalCompositeOperation = 'destination-out'; c.fill(P); }
    if (t < 1) requestAnimationFrame(draw); else { cv.style.visibility = 'hidden'; busy = false; }
  };
  // the gradient stays fixed to the screen while the shape scales
  function pat(c, g, s) { const m = c.getTransform(); const q = c.createLinearGradient(-m.e / m.a, 0, (W * dpr - m.e) / m.a, 0); q.addColorStop(0, c1); q.addColorStop(.5, c2); q.addColorStop(1, c3); return q; }
  requestAnimationFrame(draw);
}
/* pieces fly in from the outside of a map and lock together */
export function assemble(svg, sel = 'path[data-k]') {
  if (calm || !svg?.animate) return; const all = [...svg.querySelectorAll(sel)], vb = svg.viewBox.baseVal, cx = vb.x + vb.width / 2, cy = vb.y + vb.height / 2, S = Math.max(vb.width, vb.height);
  const bs = all.map(p => p.getBBox()); all.forEach((p, i) => { const b = bs[i], x = b.x + b.width / 2 - cx, y = b.y + b.height / 2 - cy, r = Math.hypot(x, y) / S; p.style.transformBox = 'fill-box'; p.style.transformOrigin = 'center'; p.animate([{ transform: `translate(${x * .9}px,${y * .9}px) rotate(${(i * 47 % 90) - 45}deg) scale(.2)`, opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { duration: 760, delay: r * 620, easing: 'cubic-bezier(.2,.9,.25,1.08)', fill: 'backwards' }); });
}

const MARK = 'M197.82,150c0,26.36-21.44,47.8-47.82,47.8-3.92,0-7.78-.47-11.5-1.4v-24.43c3.53,1.86,7.43,2.84,11.5,2.84,13.69,0,24.83-11.14,24.83-24.81s-11.14-24.83-24.83-24.83-24.81,11.14-24.81,24.83v80.38c-8.18-2.52-15.89-6.27-23.01-11.19v-69.19c0-26.38,21.46-47.84,47.82-47.84S197.82,123.62,197.82,150ZM150,65.85c-46.38,0-84.13,37.75-84.13,84.15v92.42c7.01,6.39,14.74,11.97,23.01,16.61v-109.03c0-33.73,27.41-61.16,61.12-61.16s61.14,27.43,61.14,61.16-27.43,61.12-61.14,61.12c-3.9,0-7.75-.36-11.5-1.08v23.29c3.77.53,7.62.8,11.5.8,46.4,0,84.15-37.75,84.15-84.13S196.4,65.85,150,65.85ZM150,25c-68.92,0-125,56.06-125,125,0,28.56,9.75,56.12,27.54,78.24v-78.24c0-53.75,43.73-97.46,97.46-97.46s97.46,43.71,97.46,97.46-43.71,97.46-97.46,97.46c-4.62,0-9.3-.34-13.92-1.02-3.07-.44-6.19-1.04-9.26-1.78-8.62-2.12-16.88-5.4-24.64-9.77v30.6c8.24,3.43,16.82,5.95,25.51,7.5,2.78.51,5.7.93,8.92,1.29,4.49.47,9,.72,13.39.72,68.92,0,125-56.08,125-125S218.92,25,150,25Z';
let mid = 0;
export function markMap() {
  const id = ++mid;
  const s = .37, ks = Object.keys(G.s).filter(k => !['DC', 'NE-2', 'AK', 'HI'].includes(k));
  return `<svg viewBox="22 22 256 256" role="img" aria-label="The On Point mark cut from a map of the states"><defs><linearGradient id="fg${id}" gradientUnits="userSpaceOnUse" x1="25" x2="275" y1="0" y2="0"><stop stop-color="#e02d4b"/><stop offset=".5" stop-color="#9245c9"/><stop offset="1" stop-color="#1771dd"/></linearGradient><clipPath id="fc${id}"><path d="${MARK}"/></clipPath></defs><path d="${MARK}" fill="url(#fg${id})"/><g clip-path="url(#fc${id})"><g transform="translate(${150 - 487 * s} ${150 - 300 * s}) scale(${s})">${ks.map((k, i) => `<g class="fs" style="--i:${i * 29 % 48};--o:${[.03, .15, .27][i * 7 % 3]}"><path data-k="${k}" d="${shape(k)}"/></g>`).join('')}</g></g></svg>`;
}
