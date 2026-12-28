/* The primary choice engine. Every county is a mix of voter groups. Each group has a taste for each candidate, so when the field, a candidate or the turnout changes, every voter group chooses again. */
const b64 = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
export function engine(F, D) {
  const K = F.n.length, S = F.u.length, C = F.t.length, raw = b64(F.c), cmp = new Float32Array(C * S), off = new Float32Array(C * (K + 1));
  /* D = what a departing candidate's voters do (data/drop28.json): sit[s][j] is the share of candidate j's voters in group s who do not vote once j has left */
  const gi = Object.fromEntries(F.groups.map((x, i) => [x[0], i])), sit = F.seg.map(g => { let m = D.scale; for (const l in D.mult) m *= D.mult[l][g[gi[l]]]; return F.n.map(n => Math.min(D.cap, Math.max(0, m * (D.cand[n] ?? D.base)))); });
  const kept = (c, n) => { n = Math.min(n | 0, D.rho.length - 1); return n > 0 ? Math.min(.9, Math.max(0, (D.early[F.s[c]] ?? D.early_default) * D.rho[n] + D.loyal[n])) : 0; };
  for (let c = 0; c < C; c++) { let t = 0; for (let s = 0; s < S; s++) t += (raw[c * S + s] / 255) ** 2; for (let s = 0; s < S; s++) cmp[c * S + s] = (raw[c * S + s] / 255) ** 2 / t; for (let j = 0; j < K; j++) off[c * (K + 1) + j] = F.x[c].reduce((a, v, q) => a + v * F.w[q][j], F.r[F.g[c]][j]) + (F.h[j].includes(F.s[c]) ? F.hb : 0) + (F.e?.[j]?.[c] || 0) / 100 - F.o[j]; off[c * (K + 1) + K] = -F.o[K]; }
  /* o: out = candidates who left, left = {candidate: nights of voting since they left while on the ballot}, lift = {candidate: log points}, pos = {candidate: {trait: change}}, turn = {group key: multiplier}, only = county indexes, swing(c, j) = extra log points */
  function run({ out = [], left = {}, lift = {}, pos = {}, turn = {}, only, swing } = {}) {
    const N = F.nodes.length, gone = [...new Set(out)].filter(j => j < K), isg = new Uint8Array(K + 1), E = new Float64Array(N * S * (K + 1)), tm = new Float64Array(S).fill(1); gone.forEach(j => isg[j] = 1);
    for (const g in turn) { const [f, v] = g.split('|'), i = F.groups.findIndex(x => x[0] === f); for (let s = 0; s < S; s++) if (F.seg[s][i] === +v) tm[s] *= turn[g]; }
    for (let n = 0; n < N; n++) for (let s = 0; s < S; s++) for (let j = 0; j <= K; j++) { let u = F.u[s][j] + F.l[j] + F.nodes[n][1][j] + (lift[j] || 0); if (pos[j]) for (const t in pos[j]) u += (F.gt[s][t] + (F.nodes[n][2][t] || 0)) * pos[j][t]; E[(n * S + s) * (K + 1) + j] = Math.exp(u); }
    const L = only || F.t.map((_, i) => i), ng = gone.map(j => left[j] || 0), lastn = K - gone.length === 1 ? Math.min(...ng.filter(x => x > 0)) : 0;
    return L.map(c => { const v = new Float64Array(K + 1), A = new Float64Array(K + 1), kp = gone.map((j, q) => Math.max(kept(c, ng[q]), lastn && ng[q] === lastn ? D.last : 0)); /* the last rival to leave keeps most of their vote */ for (let j = 0; j <= K; j++) A[j] = Math.exp(off[c * (K + 1) + j] + (swing ? swing(c, j) : 0)); const T = F.t[c];
      for (let s = 0; s < S; s++) { const m = cmp[c * S + s] * tm[s]; if (m < 1e-7) continue; for (let n = 0; n < N; n++) { const b = (n * S + s) * (K + 1); let a = 0, zA = 0; for (let j = 0; j <= K; j++) { const x = A[j] * E[b + j]; a += x; if (j < K && !isg[j]) zA += x; }
        /* voters whose favorite left: some still vote for them, some stay home, the rest pick again among those still running */ let M = 0; for (let q = 0; q < gone.length; q++) { const j = gone[q]; M += A[j] * E[b + j] * (1 - kp[q]) * (1 - sit[s][j]); }
        const f = T * m * F.nodes[n][0] / a, fa = f * (1 + M / zA); for (let j = 0; j < K; j++) if (!isg[j]) v[j] += fa * A[j] * E[b + j]; for (let q = 0; q < gone.length; q++) { const j = gone[q]; if (kp[q]) v[j] += f * kp[q] * A[j] * E[b + j]; } v[K] += f * A[K] * E[b + K]; } } return v; });
  }
  return { run, K, S, C };
}
