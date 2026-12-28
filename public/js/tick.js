// Tickets: running mates and third party candidates on top of any matchup, county by county. Mirrors code/tickets.py in the model package.
import { data } from './lib.js';
const b = s => { const a = atob(s), o = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a.charCodeAt(i); return o; }, sg = u => 1 / (1 + Math.exp(-u));
let T = null;
export async function tickets() {
  if (T) return T; const [J, SZ] = await Promise.all([data('tick28'), data('tpst28')]), stat = b(SZ.s), sat = new Map(SZ.n.map((x, i) => [x, i])), Q = 896, n = J.f.length, at = new Map(J.n.map((x, i) => [x, i])), ref = b(J.ref), al = new Int8Array(b(J.al).buffer), M = {};
  for (const k of ['D', 'R', 'Dm', 'Rm']) { const m = J[k], u = new Int16Array(b(m.u).buffer), v = new Int16Array(b(m.v).buffer), U = new Float32Array(n * m.k), V = new Float32Array(m.k * Q); for (let i = 0; i < n; i++) for (let j = 0; j < m.k; j++) U[i * m.k + j] = u[i * m.k + j] * m.su[j]; for (let j = 0; j < m.k; j++) for (let q = 0; q < Q; q++) V[j * Q + q] = v[j * Q + q] * m.sv[j]; M[k] = { k: m.k, U, V }; }
  const R = j => { const o = new Float32Array(Q); for (let q = 0; q < Q; q++) o[q] = ref[j * Q + q] / 255; return o; }, A = j => { const o = new Float32Array(Q); for (let q = 0; q < Q; q++) o[q] = al[j * Q + q] * J.als; return o; };
  const gen = { D: at.get('D|Generic Democrat'), R: at.get('R|Generic Republican') }, j0 = at.get(J.ref0), r0 = R(j0), g0 = R(gen[J.ref0[0]]), op0 = r0.map((x, q) => (1 - x) / (1 - g0[q])), a0 = A(j0);
  return T = { J, Q, n, at, M, R, A, gen, op0, a0, SZ, stat, sat };
}
/* names that can run as a third party candidate, as 'D|Name' or 'R|Name' */
export const thirdNames = T => T.J.n.filter(x => !/\|Generic /.test(x));
/* people who ran outside the two parties before. Their level and state pattern come from the votes they received that year */
export const PAST = [["G|Jill Stein", "Green", 2024], ["I|Cornel West", "Independent", 2024], ["L|Chase Oliver", "Libertarian", 2024], ["L|Gary Johnson", "Libertarian", 2016], ["L|Jo Jorgensen", "Libertarian", 2020], ["I|Evan McMullin", "Independent", 2016], ["G|Howie Hawkins", "Green", 2020]];
/* shares of each county's votes: taken from the Democrat, from the Republican, from other candidates, and new votes. who is 'D|Name' or 'R|Name' */
export function third(T, who, d, r) {
  const { J, Q, n, at, M } = T, j = at.get(who); if (j == null) return null; const [o0, o1, c0, c1] = J.fit.map(sg), ps = J.past?.[who], Rx = T.R(j), gs = ps ? Rx : T.R(T.gen[who[0]]), Ax = T.A(j), op = new Float32Array(Q), pr = new Float32Array(Q), W = {}; let ta = 0, tb = 0;
  for (let q = 0; q < Q; q++) { op[q] = ps ? 1 : Math.max(J.open[0], Math.min(J.open[1], (1 - Rx[q]) / (1 - gs[q]) / T.op0[q])); pr[q] = Math.exp(J.profile * (Ax[q] - T.a0[q])); }
  for (const [x, nm] of [['D', d], ['R', r]]) { const Rn = T.R(at.get(x + '|' + nm) ?? T.gen[x]), own = who[0] === x, t0 = own ? o0 : c0, t1 = own ? o1 : c1, wb = new Float32Array(Q), wf = new Float32Array(Q), w = J.w[x];
    for (let q = 0; q < Q; q++) { const base = ((1 - Rn[q]) * t0 + Rn[q] * t1) * op[q]; ta += w[q] * base; tb += w[q] * base * pr[q]; wb[q] = (1 - Rn[q]) * t0 * op[q] * pr[q]; wf[q] = Rn[q] * t1 * op[q] * pr[q]; } W[x] = [wb, wf]; }
  const pj1 = m => { const { k: K, U, V } = M[m], c = new Float32Array(K), o = new Float32Array(n); for (let a = 0; a < K; a++) { let s = 0; for (let q = 0; q < Q; q++) s += V[a * Q + q]; c[a] = s; } for (let i = 0; i < n; i++) { let s = 0; for (let a = 0; a < K; a++) s += U[i * K + a] * c[a]; o[i] = s; } return o; };
  const k = ta / tb, pj = (m, w) => { const { k: K, U, V } = M[m], c = new Float32Array(K), o = new Float32Array(n); for (let a = 0; a < K; a++) { let s = 0; for (let q = 0; q < Q; q++) s += V[a * Q + q] * w[q]; c[a] = s * k; } for (let i = 0; i < n; i++) { let s = 0; for (let a = 0; a < K; a++) s += U[i * K + a] * c[a]; o[i] = s; } return o; };
  const both = x => W[x][0].map((v, q) => v + W[x][1][q]), bD = pj('D', W.D[0]), fD = pj('D', W.D[1]), bR = pj('R', W.R[0]), fR = pj('R', W.R[1]), nD = pj('Dm', both('D')), nR = pj('Rm', both('R')), K = J.keep, L = J.lost, gone = L * (1 - J.home), hs = J.homes[who] || [];
  const o = { D: new Float32Array(n), R: new Float32Array(n), O: new Float32Array(n), N: new Float32Array(n) };
  for (let i = 0; i < n; i++) { const h = ps ? ps.scale[J.st[i]] ?? 1 : hs.includes(J.st[i]) ? J.homeX : 1, a = K * fD[i], c = K * fR[i]; o.D[i] = h * Math.max(0, K * bD[i] + (1 - L) * a + gone * J.cross.R * c); o.R[i] = h * Math.max(0, K * bR[i] + (1 - L) * c + gone * J.cross.D * a); o.O[i] = h * Math.max(0, gone * ((1 - J.cross.D) * a + (1 - J.cross.R) * c)); o.N[i] = h * Math.max(0, L * J.home * (a + c) + K * J.only * (nD[i] + nR[i])); }
  /* stature: a candidate who won a large share of their own party's primary vote in a county takes a matching share of that party's vote there */
  const sj = T.sat.get(who); if (sj != null && !ps) { const Z = T.SZ, x = who[0], y = x === 'D' ? 'R' : 'D', P = pj1(x); for (let i = 0; i < n; i++) { const e = Z.follow * Math.max(T.stat[sj * n + i] / 255 - Z.s0, 0) * P[i], rest = o[y][i] + o.O[i] + o.N[i], sh = (1 - Z.own) * e / Math.max(rest, 1e-12); o[x][i] = Math.min(o[x][i] + Z.own * e, Math.max(o[x][i], Z.cap * P[i])); o[y][i] *= 1 + sh; o.O[i] *= 1 + sh; o.N[i] *= 1 + sh; } }
  return o;
}
