/* New Year on the home page: sparks draw 2027, then fireworks. Shows for the first week of January and then removes itself. */
const GOLD = '#f5c451', INK = ['#f5c451', '#ffe9a8', '#b98fdd', '#ffffff', '#e6d3ff'];
export function newYear(scene, calm) {
  const now = new Date(), on = (now.getFullYear() === 2027 && now.getMonth() === 0 && now.getDate() <= 7 || now.getFullYear() === 2026 && now.getMonth() === 11 && now.getDate() === 31) || /[?&]ny=1/.test(location.search);
  const k = scene?.querySelector('.nyk'), cv = scene?.querySelector('.nyfx'); if (!on || !k || !cv) { cv?.remove(); return; }
  k.hidden = false; if (calm) { cv.remove(); return; }
  const stage = cv.parentElement, x = cv.getContext('2d'); let W = 0, H = 0, D = 1, P = [], raf = 0, t0 = 0, last = 0, next = 0, shots = 0, live = false, formed = 0;
  const size = () => { D = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; H = stage.clientHeight; cv.width = W * D; cv.height = H * D; x.setTransform(D, 0, 0, D, 0, 0); };
  /* where the numerals sit: right of the headline on a wide screen, above it on a phone */
  const box = () => W > 900 ? { cx: W * .7, cy: H * .34, w: W * .44 } : { cx: W * .5, cy: H * .16, w: W * .8 };
  const points = () => { const b = box(), c = document.createElement('canvas'), fs = Math.min(b.w / 2.5, H * .3); c.width = Math.ceil(b.w); c.height = Math.ceil(fs * 1.2); const g = c.getContext('2d'); g.font = `900 ${fs}px Anybody,"Arial Black",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('2027', c.width / 2, c.height / 2);
    const d = g.getImageData(0, 0, c.width, c.height).data, st = Math.max(4, Math.round(fs / 26)), out = []; for (let j = 0; j < c.height; j += st) for (let i = 0; i < c.width; i += st) if (d[(j * c.width + i) * 4 + 3] > 120) out.push([b.cx - c.width / 2 + i, b.cy - c.height / 2 + j]); return out; };
  const burst = (bx, by, n = 90, pw = 1) => { const c = INK[Math.random() * INK.length | 0]; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (1.2 + Math.random() * 4.2) * pw; P.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, d: .008 + Math.random() * .012, c: Math.random() < .25 ? '#fff' : c, r: 1 + Math.random() * 1.6 }); } };
  const start = () => { cancelAnimationFrame(raf); size(); P = points().map(([tx, ty]) => ({ x: Math.random() * W, y: H + Math.random() * 200, tx, ty, l: 1, c: Math.random() < .2 ? '#ffe9a8' : GOLD, r: 1.5 + Math.random(), s: .035 + Math.random() * .04, w: 1 })); t0 = last = performance.now(); next = 0; shots = 0; formed = 0; live = true; raf = requestAnimationFrame(tick); };
  const tick = t => { if (!live) return; const e = (t - t0) / 1000, dt = Math.min(8, (t - last) / 16.7); last = t;
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    if (!formed && (e > 7 || P.every(p => !p.w || Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) < 3))) formed = e;
    if (formed && e > formed + 1.8 && P.some(p => p.w)) P.forEach(p => { if (p.w) { const a = Math.random() * 6.283, v = 1 + Math.random() * 5; p.w = 0; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v - 1.5; p.d = .006 + Math.random() * .012; p.c = INK[Math.random() * INK.length | 0]; } });
    if (formed && e > formed + 2.4 && e > next && shots < 14) { const b = box(); burst(b.cx + (Math.random() - .5) * b.w, b.cy + (Math.random() - .45) * H * .34, 70 + Math.random() * 60 | 0, .8 + Math.random() * .5); shots++; next = e + (shots < 6 ? .55 : 1.6) + Math.random() * .8; }
    P = P.filter(p => p.l > 0); for (const p of P) { if (p.w) { const q = Math.min(1, p.s * dt * 1.6); p.x += (p.tx - p.x) * q; p.y += (p.ty - p.y) * q; } else { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .035 * dt; p.vx *= .985; p.vy *= .985; p.l -= p.d * dt; }
      x.globalAlpha = Math.max(0, p.l) * (p.w ? .9 : 1); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); } x.globalAlpha = 1;
    if (!P.length && shots >= 14) { live = false; x.clearRect(0, 0, W, H); return; } raf = requestAnimationFrame(tick); };
  k.querySelector('.nyb').onclick = start;
  addEventListener('resize', () => { if (live) start(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { live = false; cancelAnimationFrame(raf); x.clearRect(0, 0, W, H); } });
  const go = () => { if (!scene.closest('[hidden]') && scrollY < innerHeight * .6) start(); };
  (document.fonts?.ready || Promise.resolve()).then(() => setTimeout(go, 900));
}
