// The country in real pieces. Every tile is a true state or county outline, and all of them are the same thickness.
import * as T from './three.module.min.js';
import { color } from './lib.js';
import { tint } from './approval.js';

const TH = 1.6, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t), out = t => 1 - Math.pow(1 - t, 3), back = t => { const c = 1.25; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const FLAT = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2), UP = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
const yaw = a => new T.Quaternion().setFromAxisAngle(UP, a).multiply(FLAT), spin = a => new T.Quaternion().setFromAxisAngle(Z, a);
const C = h => new T.Color(h), BRAND = [C('#e02d4b'), C('#9245c9'), C('#1771dd')], brand = u => u < .5 ? BRAND[0].clone().lerp(BRAND[1], clamp(u * 2)) : BRAND[1].clone().lerp(BRAND[2], clamp(u * 2 - 1));
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

export function solid(rings, div, ox, oy, depth, bevel) {
  const shapes = rings.map(r => { const s = new T.Shape(); for (let i = 0; i < r.length; i += 2) { const x = r[i] / div / 10 - ox, y = oy - r[i + 1] / div / 10; i ? s.lineTo(x, y) : s.moveTo(x, y); } return s; });
  // a wide bevel can fold a narrow corner over itself and leave a hole in the top, so step it down until the top is whole
  for (let b = bevel; ; b = b > .02 ? b * .6 : 0) {
    const g = new T.ExtrudeGeometry(shapes, { depth: Math.max(.01, depth - b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: b > .06 ? 3 : 1, curveSegments: 1 });
    if (!b || whole(g, shapes, b)) return g; g.dispose();
  }
}
function whole(g, shapes, b) {
  const p = g.attributes.position.array, n = g.groups[0].count * 3; let up = 0, bad = 0, A = 0, L = 0, top = -1e9; for (let i = 2; i < n; i += 3) top = Math.max(top, p[i]);
  for (let i = 0; i < n; i += 9) { if (p[i + 2] < top - 1e-4) continue; const a = ((p[i + 3] - p[i]) * (p[i + 7] - p[i + 1]) - (p[i + 6] - p[i]) * (p[i + 4] - p[i + 1])) / 2; a < 0 ? bad -= a : up += a; }
  for (const s of shapes) { const q = s.getPoints(); A += Math.abs(T.ShapeUtils.area(q)); for (let i = 0; i < q.length; i++) { const r = q[(i + 1) % q.length]; L += Math.hypot(q[i].x - r.x, q[i].y - r.y); } }
  return bad < A * .002 && up > A - L * b * 1.08 - A * .004;
}

export async function mountScene(canvas, geo, home, o) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.setClearColor(0, 0); gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.02;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 1, 500), 
    // Maine and Nebraska split their electoral votes, so here each is a set of its real congressional districts
    TS = { ...geo.s, ...geo.d }; for (const k of ['ME', 'NE']) delete TS[k]; const keys = Object.keys(TS), N = keys.length, apOf = k => home.aps[k.slice(0, 2)];
  /* a dark studio: one big soft box above, a gold strip on the right, a violet strip on the left, for the gloss to reflect */
  { const st = new T.Scene(), box = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: C(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); st.add(m); }; st.background = C('#120620');
    box('#fff4e6', 5, 26, 12, -6, 24, -14); box('#ffb45e', 9, 7, 26, 32, 9, -10); box('#8a4bff', 8, 7, 28, -32, 9, -12); box('#ffffff', 1.4, 40, 10, 0, 14, 34); const pm = new T.PMREMGenerator(gl); sc.environment = pm.fromScene(st, .035).texture; sc.environmentIntensity = .62; pm.dispose(); }
  sc.add(new T.HemisphereLight('#cdbcff', '#2a0c44', .85));
  const sun = new T.DirectionalLight('#ffe3bf', 2.7); sun.position.set(58, 44, -30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 220 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; sun.shadow.radius = 5; sc.add(sun, sun.target);
  const fill = new T.DirectionalLight('#ffffff', 1.15); fill.position.set(-26, 70, 60); sc.add(fill);
  const front = new T.DirectionalLight('#fff', 0); front.position.set(-20, 40, 100); sc.add(front);
  const rim = new T.DirectionalLight('#7d3cff', 3.2); rim.position.set(-70, 16, -46); sc.add(rim);
  // a stage light that follows the pointer, and drifts by itself when there is none
  const spot = new T.SpotLight('#fff3df', 0, 160, .3, .95, 0); spot.position.set(0, 74, 34); sc.add(spot, spot.target);

  /* the sky: a planet edge lit violet on one side and gold on the other, with a few stars */
  const sky = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { r: { value: 1.6 }, c: { value: new T.Vector2(.7, .1) }, a: { value: 1 }, t: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.999,1.);}',
    fragmentShader: `varying vec2 v;uniform float r,a,t;uniform vec2 c;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){vec2 p=vec2((v.x-c.x)*r,v.y-c.y);float R=.80,d=length(p)-R,s=smoothstep(-.62,.62,p.x/R);vec3 g=mix(vec3(.50,.20,1.),vec3(1.,.66,.28),smoothstep(.35,.9,s));g=mix(g,vec3(.93,.30,.55),.55*(1.-abs(s*2.-1.)));
    float up=smoothstep(-.15,.45,p.y),l=exp(-abs(d)*230.)*1.25+exp(-max(d,0.)*13.)*.30*step(0.,d)+exp(min(d,0.)*9.)*.24*step(d,0.);l*=up*(.55+.45*abs(s*2.-1.));
    vec2 q=v*vec2(r,1.)*46.,f=fract(q)-.5,i=floor(q);float n=h(i),st=step(.955,n)*smoothstep(.09,0.,length(f+vec2(h(i+7.)-.5,h(i+3.)-.5)*.6))*(.35+.35*sin(t*(.6+n)+n*90.))*step(0.,d);float al=clamp(l+st*.8,0.,1.)*a;gl_FragColor=vec4((g*l+vec3(.9,.86,1.)*st)/max(l+st,.001),al);}` });
  { const m = new T.Mesh(new T.PlaneGeometry(2, 2), sky); m.frustumCulled = false; m.renderOrder = -10; sc.add(m); }

  /* the ground: the rings of the mark, with a wave each time the pieces land */
  const ground = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { w: { value: 0 }, a: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float w,a;vec3 g(float t){vec3 r=vec3(.88,.18,.29),m=vec3(.57,.27,.79),b=vec3(.09,.44,.87);return t<.5?mix(r,m,t*2.):mix(m,b,t*2.-1.);}
    void main(){float d=length(v),p=9.,f=fract(d/p),e=fwidth(d/p),l=smoothstep(.5-e,.5+e,f)*(1.-smoothstep(1.-e,1.,f));float q=d-w*150.,wave=exp(-q*q/160.)*step(.001,w)*(1.-w);float far=smoothstep(130.,34.,d);gl_FragColor=vec4(g(clamp(v.x/150.+.5,0.,1.)),(l*(.10+.75*wave)+wave*.10)*far*a);}` });
  const gm = new T.Mesh(new T.PlaneGeometry(300, 300), ground); gm.rotation.x = -Math.PI / 2; gm.position.y = -.25; sc.add(gm);
  const sh = new T.Mesh(new T.PlaneGeometry(300, 300), new T.ShadowMaterial({ opacity: .5, color: '#05000a' })); sh.rotation.x = -Math.PI / 2; sh.position.y = -.2; sh.receiveShadow = true; sc.add(sh);

  /* pieces */
  const fine = innerWidth >= 820, tile = () => fine ? new T.MeshPhysicalMaterial({ roughness: .42, metalness: .04, clearcoat: .55, clearcoatRoughness: .22 }) : new T.MeshStandardMaterial({ roughness: .36, metalness: .06 });
  const P = keys.map((k, i) => {
    const s = TS[k], xs = s.r.flatMap(r => r.filter((_, j) => j % 2 === 0)), ys = s.r.flatMap(r => r.filter((_, j) => j % 2)), x0 = Math.min(...xs) / 100, x1 = Math.max(...xs) / 100, y0 = Math.min(...ys) / 100, y1 = Math.max(...ys) / 100, ox = (x0 + x1) / 2, oy = (y0 + y1) / 2, h = TH;
    const size = Math.max(x1 - x0, y1 - y0), b = Math.min(.2, size * .035), geom = solid(s.r, 10, ox, oy, h, b), top = tile(), side = tile();
    const m = new T.Mesh(geom, [top, side]); m.castShadow = m.receiveShadow = true; m.userData.i = i; sc.add(m);
    return { k, s, m, top, side, h, ox, oy, w: x1 - x0, d: y1 - y0, size, x: ox - 48.75, z: oy - 30.5, seed: (i * 37 % N) / N, dx: 0, vx: 0, tx: 0, lift: 0, col: C(color(s.m)), now: C('#fff') };
  });

  /* light that leaks through the seams and pools on the floor around the country */
  const glowMap = (() => { const w = 1200, h = 860, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), k = 9, path = new Path2D(); for (const p of P) for (const r of p.s.r) { for (let i = 0; i < r.length; i += 2) { const X = (r[i] / 100 - 48.75) * k + w / 2, Y = (r[i + 1] / 100 - 30.5) * k + h / 2; i ? path.lineTo(X, Y) : path.moveTo(X, Y); } path.closePath(); }
    x.shadowOffsetX = 4000; x.translate(-4000, 0); x.shadowColor = 'rgba(255,255,255,.8)'; x.fillStyle = '#fff'; for (const b of [110, 46, 12]) { x.shadowBlur = b; x.fill(path); } x.setTransform(1, 0, 0, 1, 0, 0); x.shadowColor = 'transparent'; x.fill(path);
    x.globalCompositeOperation = 'source-in'; const g = x.createLinearGradient(60, 0, w - 60, 0); g.addColorStop(0, '#6a2cff'); g.addColorStop(.45, '#c03cc9'); g.addColorStop(.75, '#ff7a56'); g.addColorStop(1, '#ffb757'); x.fillStyle = g; x.fillRect(0, 0, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(w / k, h / k), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = -.12; m.renderOrder = 1; sc.add(m); return m; })();
  /* an empty outline of the country under each half of the split map, so a missing state reads as the other side's */
  const PLATE = (() => { const k = 20, c = document.createElement('canvas'); c.width = 97.5 * k; c.height = 61 * k; const x = c.getContext('2d'), path = new Path2D(); for (const p of P) for (const r of p.s.r) { for (let i = 0; i < r.length; i += 2) i ? path.lineTo(r[i] / 100 * k, r[i + 1] / 100 * k) : path.moveTo(r[0] / 100 * k, r[1] / 100 * k); path.closePath(); }
    x.fillStyle = 'rgba(132,84,200,.2)'; x.fill(path); x.strokeStyle = 'rgba(205,176,255,.34)'; x.lineWidth = 2.5; x.stroke(path); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    return [0, 1].map(() => { const m = new T.Mesh(new T.PlaneGeometry(97.5, 61), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 1; sc.add(m); return m; }); })();
  const dust = (() => { const n = 130, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (Math.random() - .5) * 130; a[i * 3 + 1] = Math.random() * 42 + 1; a[i * 3 + 2] = (Math.random() - .5) * 90; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); const m = new T.Points(g, new T.PointsMaterial({ map: new T.CanvasTexture(c), size: .55, color: '#ffd9ae', transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending })); sc.add(m); return m; })();

  /* county pieces for the three 2027 states */
  const SP = {}; for (const k of ['KY', 'MS', 'LA']) {
    const p = P.find(x => x.k === k), g = new T.Group(); g.visible = false; sc.add(g);
    const cs = geo.c[k].map(c => { const xs = c.r[0].filter((_, j) => j % 2 === 0), ys = c.r[0].filter((_, j) => j % 2), cx = (Math.min(...xs) + Math.max(...xs)) / 400, cy = (Math.min(...ys) + Math.max(...ys)) / 400, ox = cx, oy = cy;
      const mat = tile(), m = new T.Mesh(solid(c.r, 20, ox, oy, 1, Math.min(.07, (Math.max(...xs) - Math.min(...xs)) / 200 * .06)), mat); m.castShadow = m.receiveShadow = true; m.userData.c = [c.n, c.m, k, c.v]; g.add(m); return { m, mat, x: ox - p.ox, y: p.oy - oy, r: Math.hypot(ox - p.ox, oy - p.oy) / p.size * 1.6, h: 1, col: C(color(c.m)) }; });
    SP[k] = { p, g, cs };
  }

  /* two candidates with no names: faceless figures in a suit and tie */
  const PROF = [[0, 5.6], [.5, 6.1], [1.4, 5.9], [5, 5], [9, 5], [11.6, 5.5], [13.2, 5.1], [14.6, 3.8], [15.3, 2.1], [16.4, 1.9]], rad = y => { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][0]) return mix(PROF[i - 1][1], PROF[i][1], smooth((y - PROF[i - 1][0]) / (PROF[i][0] - PROF[i - 1][0]))); return 1.9; };
  const figure = (body, head, tie) => {
    const g = new T.Group(), M = (c, r = .32) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: .08, side: T.DoubleSide }), add = (geo2, m) => { const q = new T.Mesh(geo2, m); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
    add(new T.LatheGeometry([new T.Vector2(0, 0), ...Array.from({ length: 48 }, (_, i) => new T.Vector2(rad(i / 47 * 16.4), i / 47 * 16.4))], 56), M(body)); add(new T.SphereGeometry(4.5, 48, 32), M(head)).position.y = 19.6; add(new T.CylinderGeometry(6.6, 6.9, .9, 56), M(tie)).position.y = -.45;
    const patch = (y0, y1, wf, eps, c) => { const pos = [], idx = [], n = 26, m = 8; for (let i = 0; i <= n; i++) { const y = mix(y0, y1, i / n), w = wf(i / n), R0 = rad(y) + eps; for (let j = 0; j <= m; j++) { const x = mix(-w, w, j / m); pos.push(x, y, Math.sqrt(Math.max(0, R0 * R0 - x * x))); if (i && j) { const a = (i - 1) * (m + 1) + j, b = i * (m + 1) + j; idx.push(a - 1, a, b - 1, b - 1, a, b); } } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals(); add(q, M(c, .6)).castShadow = false; };
    patch(14.7, 7, t => mix(2.5, .05, t), .07, '#ffffff'); patch(14.5, 6.2, t => t < .13 ? mix(.95, .6, t / .13) : t < .86 ? mix(.55, 1.15, (t - .13) / .73) : mix(1.15, .04, (t - .86) / .14), .16, tie); g.visible = false; sc.add(g); return g;
  };
  const FIG = [figure('#1771dd', '#8fbdf8', '#0a3a7c'), figure('#d92644', '#f895a7', '#7d0f27')], IT = 5, HIT = 2.35;

  /* Pointy hosts the show: a cutout that always faces the camera, with a soft shadow under his feet */
  const PT = { m: null, tex: {}, pose: '', next: '', flip: 0, x: 0, y: 0, z: 0, h: 14, sq: 0 }; {
    const names = ['show', 'cheer', 'think', 'look', 'run', 'sit'], load = new T.TextureLoader(), geo2 = new T.PlaneGeometry(1, 1); geo2.translate(0, .5, 0);
    for (const n of names) load.load(`img/pointy-${n}.webp`, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; PT.tex[n] = t; });
    PT.m = new T.Mesh(geo2, new T.MeshBasicMaterial({ transparent: true, alphaTest: .04, toneMapped: false })); PT.m.visible = false; PT.m.renderOrder = 4; sc.add(PT.m);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(4,0,10,.85)'); g.addColorStop(1, 'rgba(4,0,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    PT.s = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); PT.s.rotation.x = -Math.PI / 2; PT.s.visible = false; PT.s.renderOrder = 2; sc.add(PT.s); }

  /* approval ribbons */
  const line = home.ap.line, RX = i => (i / (line.length - 1) - .5) * 88, RY = v => (v - 32) * 1.05 + 4;
  const ribbon = (j, hex) => { const pos = [], col = [], idx = [], c = C(hex), D = 2.4; line.forEach((r, i) => { const x = RX(i), y = RY(r[j]); pos.push(x, y, -D, x, y, D, x, y, D, x, Math.max(0, y - 13), D); col.push(c.r, c.g, c.b, 1, c.r, c.g, c.b, 1, c.r, c.g, c.b, .5, c.r, c.g, c.b, 0); if (i) { const a = (i - 1) * 4, b = i * 4; idx.push(a, a + 1, b, b, a + 1, b + 1, a + 2, a + 3, b + 2, b + 2, a + 3, b + 3); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); g.setIndex(idx); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false })); m.visible = false; m.renderOrder = 3; sc.add(m); return m; };
  const RB = [ribbon(0, '#35cf96'), ribbon(1, '#ff9350')], glow = new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0 });
  const TUBE = ['#1f7bee', '#e02b48'].map(c => { const m = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, 1, 32), new T.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: .35, roughness: .25, clearcoat: 1 })); m.rotation.z = Math.PI / 2; m.castShadow = true; m.visible = false; sc.add(m); return m; });
  const rule = new T.Mesh(new T.BoxGeometry(1, .16, .16), glow); sc.add(rule);

  /* poses: where every piece stands in each scene */
  const D = P.filter(p => p.s.m <= 0).sort((a, b) => a.s.m - b.s.m), R = P.filter(p => p.s.m > 0).sort((a, b) => b.s.m - a.s.m);
  let portrait = false; const poses = [];
  const pose = (x, y, z, q, s, sz, c) => ({ p: new T.Vector3(x, y, z), q, s, sz, c });
  const DIM = C('#43245c');
  function layout() {
    poses.length = 0;
    poses[0] = P.map(p => pose(p.x, 0, p.z, FLAT, .985, 1, p.col));
    /* the same map twice, each side keeping only the states it leads; the bar in front counts electoral votes */
const S1 = poses.S1 = portrait ? .58 : .62; poses.zz = portrait ? [-30, 13, 40] : [-31, 13, 39.5]; poses[1] = P.map(p => pose(p.x * S1, 0, p.z * S1 + poses.zz[p.s.m <= 0 ? 0 : 1], FLAT, .985 * S1, .8, p.col)); PLATE.forEach((m, i) => { m.scale.setScalar(S1); m.position.set(0, -.1, poses.zz[i]); }); poses.len = portrait ? 54 : 60;
    /* one line, most Democratic on the left, packed so that nothing overlaps at rest */
    const SX = portrait ? .87 : 1.42, order = P.slice().sort((a, b) => b.s.ev - a.s.ev); let SS = 1.05, done;
    for (let tall = 99; tall > 21.5 && SS > .4; SS *= .95) { done = []; tall = 0; for (const p of order) { const r = (1.25 + Math.sqrt(p.s.ev) * .95) * SS, x = Math.max(-30, Math.min(30, p.s.m)) * SX; let y = 0; for (let t = 0; t < 300; t++) { y = (t % 2 ? 1 : -1) * Math.ceil(t / 2) * .3; if (done.every(q => Math.hypot(q.x - x, q.y - y) > (q.r + r) * .86)) break; } done.push({ p, x, y, r }); tall = Math.max(tall, Math.abs(y) + r); } }
    poses[2] = []; for (const { p, x, y, r } of done) poses[2][P.indexOf(p)] = pose(x, y + 27, 0, spin(0), r * 2 / Math.hypot(p.w, p.d) * 1.34, 1, p.col); poses.sx = SX;
    poses[3] = P.map(p => pose(p.x, 0, p.z, FLAT, .985, .7, apOf(p.k) ? C(tint(apOf(p.k))).lerp(DIM, .28) : DIM));
    const at = portrait ? { KY: [0, -15, 40], MS: [-17, 13, 26], LA: [17, 13, 25] } : { KY: [-1, -17, 46], MS: [20, 11, 30], LA: [-15, 13, 31] };
    poses[4] = P.map(p => { const a = at[p.k]; return a ? pose(a[0], .1, a[1], FLAT, a[2] / p.size, 1, p.col) : pose(p.x * 2.3, -7, p.z * 2.3 - 10, yaw(p.seed * 3), .01, .01, DIM); });
    poses.burst = P.map((p, i) => { const a = p.seed * 40; return pose((p.s.m <= 0 ? -1 : 1) * (2 + (a % 1) * 5), 3 + p.seed * 17, Math.sin(a) * 3, spin(a), 4 / p.size, .8, p.col); });
  }

  /* cameras */
  const CAMS = [[0, 62, 74, 2, 0, 3, 108, 50], [0, 100, 60, 0, 0, 3.4, 74, 91], [0, 26, 112, 0, 26, 0, 112, 64], [-26, 34, 92, 0, 15, 0, 100, 50], [0, 80, 46, 1, 0, 4, 74, 66]], PCAM = [[0, 72, 62, 0, 0, 1, 106, 50], [0, 100, 54, 0, 0, -1, 56, 82], [0, 26, 112, 0, 26, 0, 68, 64], [-14, 34, 98, 0, 15, 0, 102, 50], [0, 84, 34, 0, 0, 1, 56, 66]], ICAM = [0, 15, 112, 0, 7, 0, 58, 45];
  const cp = new T.Vector3(), cl = new T.Vector3(), V = new T.Vector3();
  let W = 1, H = 1, aw = 1, off = ''; const aim = (t, cy = .3) => { const key = t + '|' + cy; if (key === off) return; off = key; cam.setViewOffset(W, H, portrait ? 0 : -W * .205 * t, portrait ? H * (.5 - cy) * t : -H * .01, W, H); cam.updateProjectionMatrix(); };
  /* on a phone the words sit under the map: find the space above them in each scene and keep the map inside it */
  const RM = CAMS.map(() => ({ cy: .3, h: .52 })), rooms = () => RM.forEach((r, k) => { const b = o.room?.(k); if (!b) return; const h = Math.max(110, b[1] - b[0]), low = k === 0 || k === 4; r.h = Math.min(.6, h / H) * (k === 4 ? .86 : low ? .76 : .92); r.cy = (b[0] + h * (k === 4 ? .43 : low ? .4 : .5)) / H; });
  const camAt = (c, p, l, wide, room = .52) => { l.set(c[3], c[4], c[5]); p.set(c[0], c[1], c[2]).sub(l); const tan = Math.tan(cam.fov * Math.PI / 360), need = Math.max(c[6] / 2 / (tan * (wide ? W / H * .92 : aw)), c[7] / 2 / (tan * (wide ? .8 : portrait ? room : H < 460 ? .7 : .84))); p.setLength(need).add(l); };
  function size() {
    const r = canvas.parentElement.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; portrait = W < 820 && !(W > H * 1.5 && innerHeight <= 500); rooms(); const free = portrait ? .94 : .6; aw = W * free / H;
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, portrait ? 2 : 1.75)); gl.setSize(W, H, false); cam.aspect = W / H; sky.uniforms.r.value = W / H; off = ''; layout(); render(0);
  }

  /* labels */
  const L = o.marks, mk = (cls, f, at) => { const e = document.createElement('div'); e.className = 'mk ' + cls; L.append(e); return { e, f, at, t: null }; };
  const d = 'Democrat', rr = 'Republican'; let ex = home.top.evMap;
  const marks = [
    mk('rule', () => '270 to win', () => [1, poses.len * (270 / 538 - .5), -1, poses.zz[2] + (portrait ? 5 : 4.2)]), mk('big dem', () => `${d} ${home.top.evMap}`, () => [1, 0, 0, poses.zz[0] - 30.5 * poses.S1 - 1.5]), mk('big rep', () => `${rr} ${538 - home.top.evMap}`, () => [1, 0, 0, poses.zz[1] - 30.5 * poses.S1 - 1.5]),
    mk('big', () => portrait ? `One example<small>${d} ${ex}, ${rr} ${538 - ex}</small>` : `One example: ${d} ${ex}, ${rr} ${538 - ex}`, () => [2, 0, 53, 0]), mk('', () => W < 820 ? `${d}<small>by 30</small>` : `${d} by 30`, () => [2, -30 * poses.sx, .2, 0]), mk('', () => W < 820 ? `${rr}<small>by 30</small>` : `${rr} by 30`, () => [2, 30 * poses.sx, .2, 0]), mk('', () => 'Tied', () => [2, 0, .2, 0]),
    mk('app', () => `Approve ${home.ap.latest.a.toFixed(1)}`, () => [3, portrait ? 33 : 40, RY(home.ap.latest.a) - 5.5, 3]), mk('dis', () => `Disapprove ${home.ap.latest.b.toFixed(1)}`, () => [3, portrait ? 31 : 40, RY(home.ap.latest.b) + 7, 3]), mk('', () => 'January 2025', () => [3, -40, -3, 12]), mk('', () => 'December 2026', () => [3, 38, -3, 12]),
    ...home.g27.map(g => mk('big', () => `${g.name}<small>${W < 350 ? 'Rep.' : 'Republican'} ${Math.round(g.pR * 100)}%</small>`, () => { const p = poses[4][keys.indexOf(g.code)], q = SP[g.code].p; return [4, p.p.x, 0, p.p.z + q.d * p.s / 2 + (portrait ? 3 : 3.4)]; }))];

  const duel = [['dem', 'Generic<br>Democrat'], ['rep', 'Generic<br>Republican'], ['v', 'v.']].map(([c, h]) => { const e = document.createElement('div'); e.className = 'duel ' + c; e.innerHTML = h; L.append(e); return e; });

  /* time */
  let told = false, target = 0, p = 0, on = true, last = 0, intro = o.calm || o.skip ? 1 : 0, wave = 0, drawAt = 0, mx = 0, my = 0, sx = 0, sy = 0, hover = null, live = false;
  const q0 = new T.Quaternion(), vA = new T.Vector3(), cT = new T.Color(), dk = C('#1a0628');
  function example(rest) { const nat = rest ? 0 : gauss() * 6.9; ex = 0; for (const q of P) { q.tx = rest ? 0 : nat + gauss() * 6.2; q.c2 = C(color(q.s.m + q.tx)); if (q.s.m + q.tx <= 0) ex += q.s.ev; } }
  example(true);
  const blend = (A, B, t, q, hop) => { const u = clamp(t * 1.55 - q.seed * .55), e = back(u); vA.lerpVectors(A.p, B.p, e); vA.y += Math.sin(u * Math.PI) * hop * (.6 + q.seed * .8); q0.slerpQuaternions(A.q, B.q, smooth(u)); if (hop && u > 0 && u < 1) q0.multiply(spin(Math.sin(u * Math.PI) * (q.seed - .5) * 2.4)); return [mix(A.s, B.s, clamp(e, 0, 1.06)), Math.max(.004, mix(A.sz, B.sz, smooth(u))), cT.copy(A.c).lerp(B.c, smooth(clamp(u * 1.5 - .4))), u]; };
  /* they hop in, size each other up, charge, and break into the states they lead */
  function figures(tm) {
    const t = intro * IT, on = intro < 1 && t < HIT + .14;
    FIG.forEach((g, i) => {
      const sg = i ? 1 : -1; let x = 0, y = 0, z = 0, lean = 0, sq = 1, s = 1, vis = on;
      if (on) {
        const wide = portrait ? 9.5 : 15, e = clamp(t / .95), hop = Math.abs(Math.sin(e * Math.PI * 3)); x = mix(wide + 46, wide, out(e)); y = hop * 4.5 * (1 - e * .4); lean = Math.cos(e * Math.PI * 3) * .12 * (1 - e); sq = 1 + (hop - .5) * .12 * (1 - e);
        const w = smooth(clamp((t - 1.45) / .5)), c = clamp((t - 1.98) / (HIT - 1.98)); x += w * 4; lean += w * .24; sq -= w * .06; if (t > .95 && t < 1.98) sq += Math.sin(t * 11 + i) * .012;
        x = mix(x, 4.4, c * c * c); lean = mix(lean, -.5, c * c); y += Math.sin(c * Math.PI) * 3; if (t > HIT) { const k = clamp((t - HIT) / .14); s = 1 - k * .75; sq = 1 - k * .3; vis = k < 1; }
      } else if (intro >= 1) { const w = clamp(1 - Math.abs(p - 1) * 2.4); vis = w > 0; const e = back(clamp(w * 1.4)); s = .34; x = poses.len / 2 - 3; z = poses.zz[2]; y = 2.6 + (1 - e) * 30 + Math.abs(Math.sin(tm * 2.2 + i * .8)) * (i ? .25 : 1.1) * w; lean = Math.sin(tm * 1.3 + i) * .05; }
      g.visible = vis; if (!vis) return; g.position.set(sg * x, y, z); g.rotation.set(0, -sg * (on ? .42 : .12), -sg * lean); g.scale.set(s * (2 - sq), s * sq, s * (2 - sq));
    });
    const a = on ? clamp((t - .5) / .3) * clamp((HIT - t) / .08) : 0; duel.forEach((e, i) => { e.style.opacity = a; if (!a) return; i === 2 ? V.set(0, 2.5, 9) : V.set(FIG[i].position.x, -3.4, 5); V.project(cam); e.style.transform = `translate(${((V.x + 1) / 2 * W).toFixed(1)}px,${((1 - V.y) / 2 * H).toFixed(1)}px) translate(${i === 2 ? -50 : portrait ? [-66, -34][i] : -50}%,${i === 2 ? '-50%' : '0'})`; });
  }
  /* where Pointy stands in each scene: pose, x, y, z, height */
  const spots = () => { const b = poses.len * (270 / 538 - .5); return portrait
    ? [['show', -3, 0, 49, 19], ['sit', b, 2.1, poses.zz[2] + .4, 10], ['think', 9, 0, 26, 11], ['run', -2, 0, 40, 15], ['look', -1, 0, 45, 10]]
    : [['show', 4, 0, 50, 16.500], ['sit', b, 2.1, poses.zz[2] + .4, 12.500], ['think', 24, 0, 16, 14], ['run', 2, 0, 38, 14], ['look', 5, 0, 36, 12]]; };
  function pointy(dt, tm) {
    const S = spots(), t = intro * IT, k = Math.min(3, Math.floor(p)), f = p - k; let pose, x, y, z, h, hop = 0, lean = 0, vis = 1;
    if (intro < 1) {
      const a = S[0], back0 = portrait ? 13 : 16; if (t < HIT) { const e = out(clamp((t - .35) / .5)); pose = t > 1.35 ? 'cheer' : 'think'; x = 0; z = -12; y = 5 + (1 - e) * 40 + (t > 1.35 ? Math.abs(Math.sin((t - 1.35) * 7)) * 2.4 : 0); h = back0; vis = t > .35; }
      else { const e = clamp((t - HIT) / 1.9); pose = e < .8 ? 'cheer' : a[0]; x = mix(0, a[1], smooth(e)); z = mix(-12, a[3], smooth(e)); y = Math.sin(e * Math.PI) * 24; h = mix(back0, a[4], e); lean = Math.sin(e * Math.PI * 2) * .25; }
    } else { const A = S[k], B = S[k + 1], e = smooth(clamp((f - .12) / .76)); pose = f < .5 ? A[0] : B[0]; if (f > .14 && f < .86) pose = 'run'; x = mix(A[1], B[1], e); y = mix(A[2], B[2], e); z = mix(A[3], B[3], e); h = mix(A[4], B[4], e); hop = Math.sin(e * Math.PI) * 9 + (e > 0 && e < 1 ? Math.abs(Math.sin(e * Math.PI * 3)) * 2.5 : 0); lean = Math.sin(e * Math.PI) * -.12;
      const w3 = clamp(1 - Math.abs(p - 3) * 2.6); if (w3 > 0) { y += w3 * Math.abs(Math.sin(tm * 5.5)) * 1.1; lean += w3 * Math.sin(tm * 5.5) * .05; } y += hop; }
    const tex = PT.tex[pose] || PT.tex.show; PT.m.visible = PT.s.visible = !!(vis && tex); if (!PT.m.visible) return;
    if (PT.pose !== pose) { PT.pose = pose; PT.sq = 1; } if (PT.m.material.map !== tex) { const first = !PT.m.material.map; PT.m.material.map = tex; if (first) PT.m.material.needsUpdate = true; } PT.sq *= Math.pow(.0016, dt);
    const bob = o.calm ? 0 : Math.sin(tm * 2.1) * .012, q = 1 - PT.sq * .22 * Math.cos(PT.sq * 5) + bob, ar = tex.image.width / tex.image.height; PT.m.position.set(x, y, z); PT.m.quaternion.copy(cam.quaternion).multiply(q0.setFromAxisAngle(Z, lean));
    // seated, the bar he sits on is above his shoes
    if (pose === 'sit') { V.set(0, -.27 * h, 0).applyQuaternion(cam.quaternion); PT.m.position.add(V); } PT.m.scale.set(h * ar * (2 - q), h * q, 1); PT.s.position.set(x, -.1 + (pose === 'sit' ? -.02 : 0), z + .3); const sh2 = h * .62 / (1 + y * .06); PT.s.scale.set(sh2, sh2 * .5, 1); PT.s.material.opacity = clamp(1 - y * .035);
  }
  function render(dt, now = 0) {
    if (!poses.length) return;
    const k = Math.min(3, Math.floor(p)), f = p - k, tm = o.calm ? 0 : now / 1000; sx += (mx - sx) * Math.min(1, dt * 4); sy += (my - sy) * Math.min(1, dt * 4);
    const inS2 = Math.abs(p - 2) < .3, w1a = Math.abs(p - 1) < .3;
    if (inS2 && !o.calm) { if (now > drawAt) { example(drawAt === 0 || !live); live = true; drawAt = now + (live ? 2300 : 900); } } else if (live) { live = false; drawAt = 0; example(true); }
    P.forEach((q, i) => {
      let s, sz, c, u; if (intro < 1) { const t = clamp((intro * IT - HIT) / (IT - HIT)); [s, sz, c, u] = blend(poses.burst[i], poses[0][i], t, q, 22); if (intro * IT < HIT) s = 0; } else [s, sz, c, u] = blend(poses[k][i], poses[k + 1][i], f, q, k === 1 || k === 0 ? 7 : 2);
      q.vx += ((q.tx - q.dx) * 60 - q.vx * 11) * Math.min(.03, dt); q.dx += q.vx * Math.min(.03, dt); const w2 = clamp(1 - Math.abs(p - 2) * 2.4); vA.x += q.dx * poses.sx * w2; vA.z += w2 * (q.seed * 2 + Math.abs(q.vx) * .05); if (w2 > 0) { c.lerp(color3(q), w2); q0.multiply(spin(-q.vx * .006 * w2)); }
      q.lift += ((hover === i ? 1 : 0) - q.lift) * Math.min(1, dt * 12); if (intro >= 1) { if (p < .4 || w1a || Math.abs(p - 3) < .3) vA.y += q.lift * 2.4; else if (w2) { vA.z += q.lift * 6; s *= 1 + q.lift * .35; } }
      q.m.position.copy(vA); q.m.quaternion.copy(q0); q.m.scale.set(s, s, sz); q.now.copy(c); if (q.lift > .01) c.lerp(white, q.lift * .25); q.top.color.copy(c); q.side.color.copy(c).lerp(dk, .42); q.m.visible = s > .012; if (s <= .012) q.m.scale.setScalar(.001);
    });
    for (const k2 in SP) { const { p: q, g, cs } = SP[k2], a = clamp((p - 3.45) / .55), show = p > 3.3; g.visible = show; if (!show) continue; q.m.visible = false; g.position.copy(q.m.position); g.quaternion.copy(q.m.quaternion); g.scale.setScalar(q.m.scale.x); const base = q.h * q.m.scale.z / q.m.scale.x;
      for (const c of cs) { const t = clamp(a * 1.9 - c.r * .9), e = back(t), hv = hover === c.m ? 1 : 0; c.l = (c.l || 0) + (hv - (c.l || 0)) * Math.min(1, dt * 12); c.m.position.set(c.x * (1 + .07 * e), c.y * (1 + .07 * e), Math.sin(t * Math.PI) * 1.6 + c.l * .5); c.m.scale.set(1, 1, Math.max(.02, mix(base, c.h * TH * 1.15 / q.m.scale.x, e))); c.mat.color.copy(q.now).lerp(c.col, smooth(t)); if (c.l > .01) c.mat.color.lerp(white, c.l * .3); } }
    const ra = clamp(1 - Math.abs(p - 3) * 2.6), grow = p < 3 ? clamp((p - 2.55) / .45) : 1; RB.forEach((r, j) => { r.visible = ra > 0; r.material.opacity = ra; r.geometry.setDrawRange(0, Math.floor((line.length - 1) * smooth(clamp(grow * 1.15 - j * .15))) * 12); });
    const r1 = clamp(1 - Math.abs(p - 1) * 3), r2 = clamp(1 - Math.abs(p - 2) * 3); glow.opacity = r2 * .95; rule.visible = glow.opacity > 0; { rule.position.set(0, 27, -1.5); rule.rotation.z = Math.PI / 2; rule.scale.set(45 * smooth(r2), 1, 1); }
    PLATE.forEach(m => { m.material.opacity = smooth(clamp(r1 * 1.4)); m.visible = r1 > .01; });
    { const g = smooth(clamp(r1 * 1.5)), L0 = poses.len, dv = L0 * home.top.evMap / 538; TUBE.forEach((t, i) => { t.visible = g > .01; const w = (i ? L0 - dv : dv) - .5; t.scale.set(1, Math.max(.01, w * g), 1); t.position.set(i ? L0 / 2 - w * g / 2 : -L0 / 2 + w * g / 2, .9, poses.zz[2]); }); }
    const land = intro < 1 ? smooth(clamp((intro * IT - 3.4) / 1.2)) : 1, home0 = clamp(1 - p * 2.6) * land; glowMap.material.opacity = home0 * (.8 + (o.calm ? 0 : Math.sin(tm * 1.1) * .1)) + .16 * clamp(1 - Math.abs(p - 3) * 2); glowMap.visible = glowMap.material.opacity > .005;
    sky.uniforms.a.value = mix(.55, 1, home0) * (intro < 1 ? .5 + .5 * land : 1); sky.uniforms.t.value = tm; sky.uniforms.c.value.set(portrait ? .5 : .66, (portrait ? .1 : .115) - p * .035); dust.rotation.y = tm * .012; dust.position.y = Math.sin(tm * .2) * 1.5;
    { const auto = !mx && !my, X = auto ? Math.sin(tm * .33) * 30 : clamp((sx - (portrait ? 0 : .38)) * 78, -48, 48), Zz = auto ? Math.cos(tm * .27) * 12 : -sy * 34; spot.target.position.lerp(vD.set(X, 0, Zz), Math.min(1, dt * 3)); spot.intensity = 3.2 * home0 + 1.6 * clamp(1 - Math.abs(p - 1) * 2) + 1.8 * clamp(1 - Math.abs(p - 4) * 2); }
    front.intensity = 1.7 * clamp(1 - Math.abs(p - 2) * 1.6) + (intro < 1 ? .9 * (1 - intro) + 5 * Math.exp(-Math.abs(intro * IT - HIT) * 9) : 0);
    if (wave > 0) { wave += dt * .75; if (wave >= 1) wave = 0; } ground.uniforms.w.value = wave;
    /* camera */
    const set = portrait ? PCAM : CAMS, e = smooth(f); if (intro < 1) { const s0 = intro * IT - HIT, t = smooth(clamp((s0 - .1) / (IT - HIT - .5))); aim(t, RM[0].cy); camAt(ICAM, cp, cl, true); if (s0 > 0) cp.y += Math.sin(s0 * 60) * 2 * Math.exp(-s0 * 7); camAt(set[0], V, vA, false, RM[0].h); cp.lerp(V, t); cl.lerp(vA, t); } else { aim(1, mix(RM[k].cy, RM[k + 1].cy, e)); camAt(set[k], cp, cl, false, RM[k].h); const c2 = vB, l2 = vC; camAt(set[k + 1], c2, l2, false, RM[k + 1].h); cp.lerp(c2, e); cl.lerp(l2, e); }
    V.copy(cp).sub(cl); V.applyAxisAngle(UP, sx * .16 + (o.calm ? 0 : Math.sin(tm * .35) * .035)); V.y -= sy * 7; cam.position.copy(cl).add(V); cam.lookAt(cl);
    cam.updateMatrixWorld(); figures(tm); pointy(dt, tm); for (const m of marks) { const [st, x, y, z] = m.at(), a = intro < 1 ? 0 : clamp(1 - Math.abs(p - st) * 7); m.e.style.opacity = a; if (a) { V.set(x, y, z).project(cam); const t = m.f(); if (t !== m.t) m.e.innerHTML = m.t = t; const hw = m.e.offsetWidth / 2 + 8, X = clamp((V.x + 1) / 2 * W, hw, W - hw); m.e.style.transform = `translate(${X.toFixed(1)}px,${((1 - V.y) / 2 * H).toFixed(1)}px) translate(-50%,-50%)`; } }
    gl.render(sc, cam);
  }
  const q1 = new T.Quaternion(), white = C('#fff'), vB = new T.Vector3(), vC = new T.Vector3(), vD = new T.Vector3(), cC = new T.Color(); const color3 = q => (q.shown ||= q.col.clone(), q.shown.lerp(q.c2, .12), cC.copy(q.shown));
  size(); new ResizeObserver(size).observe(canvas.parentElement);
  let inView = true; new IntersectionObserver(e => { inView = e.at(-1).isIntersecting; }).observe(canvas);
  function frame(now) {
    if (!on) return; requestAnimationFrame(frame); if (document.hidden || !inView) { last = now; return; } const gone = (now - last) / 1000 || .016, dt = Math.min(.05, gone); last = now;
    if (intro < 1) { const b = intro * IT; intro += Math.min(.35, gone) / (target > .05 ? .9 : IT); const a = intro * IT; if (b < HIT && a >= HIT || b < 4.3 && a >= 4.3) wave = .01; if (a > HIT + .75 && !told) { told = true; o.ready(); } if (intro >= 1) intro = 1; } else { const b = p; p = o.calm ? target : p + (target - p) * (1 - Math.pow(.87, dt * 60)); if (Math.abs(target - p) < .0005) p = target; if (Math.floor(b + .04) !== Math.floor(p + .04) && !o.calm) wave = .01; }
    render(dt, now);
  }
  const ray = new T.Raycaster(), pt = new T.Vector2(), host = canvas.closest('section');
  const find = e => {
    const r = canvas.getBoundingClientRect(), X = (e.clientX - r.left) / r.width * 2 - 1, Y = 1 - (e.clientY - r.top) / r.height * 2; if (!o.calm) { mx = X; my = Y; }
    let t = null; hover = null; const n = Math.round(p); if (intro >= 1 && Math.abs(p - n) < .08 && !e.target.closest('a')) { pt.set(X, Y); ray.setFromCamera(pt, cam); const h = ray.intersectObjects(n === 4 ? Object.values(SP).flatMap(s => s.cs.map(c => c.m)) : P.filter(q => q.m.visible).map(q => q.m))[0]?.object; if (h) { if (n === 4) { hover = h; const c = h.userData.c; t = { n: c[0], m: c[1], st: c[2], v: c[3], k: h.uuid }; } else { hover = h.userData.i; const q = P[hover]; t = n === 3 ? apOf(q.k) && { n: geo.s[q.k.slice(0, 2)].n, ap: apOf(q.k), k: q.k } : { s: q.s, m: q.s.m, k: q.k }; } } }
    return t;
  };
  host.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const t = find(e); host.style.cursor = t ? 'pointer' : ''; o.tip(t, e.clientX, e.clientY); });
  // a mouse click opens the place; a finger sees the numbers first and opens it with a second tap
  let seen = null; host.addEventListener('click', e => { if (e.target.closest('a,button')) return; const t = find(e); if (e.pointerType === 'mouse' || t && seen === t.k) { seen = null; if (t) { o.tip(null); o.open(t); } return; } seen = t?.k || null; hover = null; o.tip(t && { ...t, touch: true }, e.clientX, e.clientY); });
  host.addEventListener('pointerleave', () => { mx = my = 0; hover = null; o.tip(null); });
  if (intro >= 1) o.ready();
  requestAnimationFrame(frame);
  return { fit: () => { if (portrait) size(); }, set: x => { target = clamp(x, 0, 4); }, replay: () => { intro = 0; told = false; wave = 0; }, jump: x => { target = p = clamp(x, 0, 4); intro = 1; }, run: x => { if (x && !on) { on = true; last = 0; requestAnimationFrame(frame); } else if (!x) on = false; } };
}
