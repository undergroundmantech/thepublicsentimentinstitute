// High color portraits and figures. Where the first sprites were a grid of a few hundred flat squares, these are
// painted with curves, gradients and soft shadows at up to 160 pixels a side: lit skin, strands in the hair, real
// eyes with a catchlight, age lines, cloth that folds. Every face still comes from the person's look in looks.ts,
// so a candidate reads as the same person on every screen.
import { SKIN, HC, type Look } from "./looks";
import { lookFor, partyCol, type Who } from "./sprites";

type G = CanvasRenderingContext2D;
const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
const rgb = (h: string) => { const n = parseInt(h.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const hex = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => clamp(v).toString(16).padStart(2, "0")).join("")}`;
const tone = (h: string, k: number, warm = 0) => { const [r, g, b] = rgb(h); return hex(r * k + warm, g * k, b * k - warm * 0.6); };
const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return hex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); };
const alpha = (h: string, a: number) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };
function rng(seed: number) { let t = seed >>> 0; return () => { t += 0x6d2b79f5; let x = Math.imul(t ^ (t >>> 15), t | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
const SUITS = ["#1c2438", "#182540", "#2a2b33", "#352c25", "#1c2d36", "#281f38", "#101522"];
const BLAZERS = ["#1c2438", "#7a1f3a", "#1f4a6e", "#e9e4dc", "#4a2a5a", "#0f5a4a", "#b3242e", "#2a2b33", "#d8c7a0"];
const GRAYS: string[] = [HC.gry, HC.slv, HC.wht, HC.salt];

export type FaceOpts = { party: string; frame?: number; role?: Who; seed: number };

/** Paint a portrait into a square of `px` pixels. frame: 0 rest, 1 mouth open, 2 blink. */
export function drawFace(g: G, px: number, L: Look, o: FaceOpts) {
  const R = rng(o.seed ^ 0x2028); const role = o.role ?? "cand"; const frame = o.frame ?? 0;
  const fem = L.f; const isGray = GRAYS.includes(L.hc);
  const age = L.age ?? (L.hc === HC.wht ? 3 : isGray ? 2 : 1);
  const wt = L.wt ?? 0;
  const shape = L.face ?? (["oval", "square", "oval", "long", "round"] as const)[Math.floor(R() * 5)];
  const skin = SKIN[L.sk] ?? SKIN[2];
  const skHi = tone(skin, 1.1, 5), skSh = tone(skin, 0.82, 7), skDk = tone(skin, 0.64, 9), skLine = tone(skin, 0.42, 6);
  const hair = L.hc, hrHi = mix(hair, "#ffffff", isGray ? 0.35 : 0.22), hrSh = tone(hair, 0.68), hrDk = tone(hair, 0.45);
  g.save(); g.scale(px / 100, px / 100); g.lineJoin = "round"; g.lineCap = "round";

  // ---------------------------------------------------------------- the measure of this face
  const hw = 20.5 + wt * 1.5 + (shape === "round" ? 1.4 : shape === "long" ? -1.6 : 0) - (fem ? 1.2 : 0);
  const jw = (shape === "square" ? 17 : shape === "round" ? 16.2 : shape === "long" ? 13.2 : 14.2) + wt * 1.5 - (fem ? 1.6 : 0);
  const top = 13, jawY = 64, chinY = 76 + (shape === "long" ? 1.5 : shape === "round" ? -1 : 0);
  const chinW = (shape === "square" ? 9 : 6.5) + wt;
  const head = () => {
    g.beginPath(); g.moveTo(50, top);
    g.bezierCurveTo(50 + hw * 0.8, top, 50 + hw, top + 13, 50 + hw, 40);
    g.bezierCurveTo(50 + hw, 52, 50 + hw - 0.5, 57, 50 + jw, jawY);
    g.bezierCurveTo(50 + jw - 2.5, jawY + 7, 50 + chinW, chinY, 50, chinY);
    g.bezierCurveTo(50 - chinW, chinY, 50 - jw + 2.5, jawY + 7, 50 - jw, jawY);
    g.bezierCurveTo(50 - hw + 0.5, 57, 50 - hw, 52, 50 - hw, 40);
    g.bezierCurveTo(50 - hw, top + 13, 50 - hw * 0.8, top, 50, top); g.closePath();
  };
  const hairGrad = (x0: number, y0: number, x1: number, y1: number) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, hrHi); q.addColorStop(0.35, hair); q.addColorStop(1, hrSh); return q; };
  const longish = L.st === "long" || L.st === "locs" || L.st === "shoulder" || L.st === "bob" || L.st === "afro";

  // ---------------------------------------------------------------- hair that falls behind the shoulders
  if (longish) {
    const to = L.st === "long" || L.st === "locs" ? 96 : L.st === "shoulder" ? 86 : L.st === "afro" ? 62 : 70;
    const out = L.st === "afro" ? 11 : L.st === "bob" ? 6 : 5;
    g.fillStyle = hairGrad(20, 10, 80, to);
    g.beginPath(); g.moveTo(50, top - 5);
    g.bezierCurveTo(50 + hw + out, top - 6, 50 + hw + out + 3, 40, 50 + hw + out + (L.st === "bob" ? 2 : 4), to - 8);
    g.quadraticCurveTo(50 + hw + out, to, 50 + hw - 4, to); g.lineTo(50 - hw + 4, to);
    g.quadraticCurveTo(50 - hw - out, to, 50 - hw - out - (L.st === "bob" ? 2 : 4), to - 8);
    g.bezierCurveTo(50 - hw - out - 3, 40, 50 - hw - out, top - 6, 50, top - 5); g.fill();
    g.strokeStyle = alpha(hrDk, 0.55); g.lineWidth = 0.7;
    for (let k = 0; k < 9; k++) { const x = 50 - hw - out + 2 + k * ((hw + out) * 2 - 4) / 8; if (Math.abs(x - 50) < hw - 3) continue; g.beginPath(); g.moveTo(x, 34); g.quadraticCurveTo(x + (x < 50 ? -2 : 2), (34 + to) / 2, x + (x < 50 ? -1 : 1), to - 3); g.stroke(); }
    if (L.st === "locs") { g.strokeStyle = alpha(hrDk, 0.9); g.lineWidth = 1.1; for (let x = 50 - hw - out + 1; x <= 50 + hw + out - 1; x += 3.2) { if (Math.abs(x - 50) < hw - 2) continue; g.beginPath(); g.moveTo(x, 30); g.lineTo(x + (x < 50 ? -1 : 1), to - 2); g.stroke(); } }
  }

  // ---------------------------------------------------------------- shoulders and clothes
  const sw = (fem ? 35 : 41) + wt * 2.5, nw = (fem ? 7.6 : 9.6) + wt * 1.3;
  // people who are not candidates dress for their work: a farmer in a work shirt, a sheriff in tan, a pastor in black
  const JOB: Record<string, [string, "suit" | "open"]> = { farm: ["#a8352f", "open"], union: ["#3d5a80", "open"], faith: ["#15151a", "open"], podcast: ["#2f2f3a", "open"], student: [["#7a3cff", "#00a37a", "#e0702a"][Math.floor(R() * 3)], "open"],
    sheriff: ["#7a6a4a", "open"], vet: ["#4a5a3a", "open"], teacher: ["#8a5a7a", "open"], biz: ["#2a2b33", "suit"], mole: ["#8a7a5a", "open"], tribal: ["#2f4a5a", "open"], staff: ["", "open"] };
  const job = JOB[role as string];
  const wear = L.wear ?? job?.[1] ?? "suit";
  const suitC = job?.[0] ? job[0] : L.suit ?? (role === "moderator" ? "#22283a" : role === "staff" ? ["#3b4a6b", "#4a3b5c", "#2f5a4a", "#2a2b33"][Math.floor(R() * 4)]
    : fem ? BLAZERS[Math.floor(R() * BLAZERS.length)] : SUITS[Math.floor(R() * SUITS.length)]);
  const cloth = wear === "hoodie" ? "#3a3d46" : wear === "vest" ? (L.suit ?? "#1f2c4a") : suitC;
  const clHi = tone(cloth, 1.45), clSh = tone(cloth, 0.62);
  const tieC = L.tie ?? (role === "moderator" ? "#8a8fa0" : role === "donor" ? "#ffcc4d" : partyCol(o.party));
  const body = () => { g.beginPath(); g.moveTo(50 - nw - 4, 81); g.bezierCurveTo(50 - sw * 0.6, 83, 50 - sw, 86, 50 - sw - 2, 101); g.lineTo(50 + sw + 2, 101); g.bezierCurveTo(50 + sw, 86, 50 + sw * 0.6, 83, 50 + nw + 4, 81); g.closePath(); };
  if (wear === "hoodie") { g.fillStyle = tone(cloth, 0.8); g.beginPath(); g.ellipse(50, 78, nw + 11, 9, 0, 0, Math.PI * 2); g.fill(); }
  { const q = g.createLinearGradient(15, 80, 85, 100); q.addColorStop(0, clHi); q.addColorStop(0.3, cloth); q.addColorStop(1, clSh); g.fillStyle = q; body(); g.fill(); }
  g.save(); body(); g.clip();
  // the fall of the sleeves
  g.strokeStyle = alpha(clSh, 0.8); g.lineWidth = 1; g.beginPath(); g.moveTo(50 - sw + 7, 90); g.quadraticCurveTo(50 - sw + 9, 95, 50 - sw + 8, 101); g.moveTo(50 + sw - 7, 90); g.quadraticCurveTo(50 + sw - 9, 95, 50 + sw - 8, 101); g.stroke();
  if (wear === "hoodie") {
    g.strokeStyle = tone(cloth, 0.55); g.lineWidth = 1.2; g.beginPath(); g.moveTo(50 - nw - 5, 80); g.quadraticCurveTo(50, 96, 50 + nw + 5, 80); g.stroke();
    g.strokeStyle = "#d8d8d8"; g.lineWidth = 0.9; g.beginPath(); g.moveTo(46, 88); g.lineTo(45, 99); g.moveTo(54, 88); g.lineTo(55, 99); g.stroke();
  } else if (fem && wear !== "vest") {
    const bl = L.tie ?? ["#f1ece4", "#c7d6ee", "#f2d0dc", "#f0e2c0", "#ffffff"][Math.floor(R() * 5)];
    g.fillStyle = bl; g.beginPath(); g.moveTo(50 - nw - 3, 81); g.quadraticCurveTo(50, 104, 50 + nw + 3, 81); g.lineTo(50 + 16, 101); g.lineTo(50 - 16, 101); g.closePath(); g.fill();
    g.fillStyle = skin; g.beginPath(); g.moveTo(50 - nw - 1, 80); g.quadraticCurveTo(50, 93, 50 + nw + 1, 80); g.closePath(); g.fill();
    // the blazer's lapels
    g.fillStyle = tone(cloth, 1.15); g.beginPath(); g.moveTo(50 - nw - 4, 81); g.lineTo(50 - 6, 101); g.lineTo(50 - 15, 101); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(50 + nw + 4, 81); g.lineTo(50 + 6, 101); g.lineTo(50 + 15, 101); g.closePath(); g.fill();
    g.strokeStyle = alpha(clSh, 0.9); g.lineWidth = 0.8; g.beginPath(); g.moveTo(50 - nw - 4, 81); g.lineTo(50 - 6, 101); g.moveTo(50 + nw + 4, 81); g.lineTo(50 + 6, 101); g.stroke();
    // a necklace
    g.strokeStyle = L.sk >= 4 ? "#f2d27a" : "#f4efe4"; g.lineWidth = 0.9; g.setLineDash([0.2, 1.7]); g.beginPath(); g.moveTo(50 - nw + 1, 82); g.quadraticCurveTo(50, 92, 50 + nw - 1, 82); g.stroke(); g.setLineDash([]);
  } else {
    // shirt, collar, tie and lapels
    g.fillStyle = wear === "vest" ? "#dfe6f2" : "#f6f4f0"; g.beginPath(); g.moveTo(50 - nw - 3, 80); g.lineTo(50 + nw + 3, 80); g.lineTo(50 + 9, 101); g.lineTo(50 - 9, 101); g.closePath(); g.fill();
    g.fillStyle = "rgba(60,70,110,.18)"; g.beginPath(); g.moveTo(50 - nw - 3, 80); g.lineTo(50, 90); g.lineTo(50 + nw + 3, 80); g.lineTo(50, 84); g.closePath(); g.fill();
    if (wear === "suit") {
      const q = g.createLinearGradient(47, 86, 54, 101); q.addColorStop(0, tone(tieC, 1.25)); q.addColorStop(1, tone(tieC, 0.7)); g.fillStyle = q;
      g.beginPath(); g.moveTo(47.2, 85.5); g.lineTo(52.8, 85.5); g.lineTo(51.8, 89.5); g.lineTo(54.5, 101); g.lineTo(45.5, 101); g.lineTo(48.2, 89.5); g.closePath(); g.fill();
      g.strokeStyle = alpha(tone(tieC, 0.5), 0.9); g.lineWidth = 0.6; g.beginPath(); g.moveTo(48.2, 89.5); g.lineTo(51.8, 89.5); g.stroke();
    }
    // the collar points
    g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(50 - nw - 3, 79.5); g.lineTo(50 - 1.5, 86); g.lineTo(50 - nw + 1, 90); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(50 + nw + 3, 79.5); g.lineTo(50 + 1.5, 86); g.lineTo(50 + nw - 1, 90); g.closePath(); g.fill();
    g.strokeStyle = "rgba(40,50,90,.35)"; g.lineWidth = 0.5; g.beginPath(); g.moveTo(50 - 1.5, 86); g.lineTo(50 - nw + 1, 90); g.moveTo(50 + 1.5, 86); g.lineTo(50 + nw - 1, 90); g.stroke();
    if (wear === "vest") {
      g.fillStyle = tone(cloth, 1.2); g.fillRect(50 - 12.5, 86, 2, 16); g.fillRect(50 + 10.5, 86, 2, 16);
      g.strokeStyle = "#c9ced8"; g.lineWidth = 0.9; g.beginPath(); g.moveTo(50 - 10, 90); g.lineTo(50 - 10, 101); g.stroke();
    } else {
      g.fillStyle = tone(cloth, 1.18); g.beginPath(); g.moveTo(50 - nw - 5, 81); g.lineTo(50 - 4.5, 101); g.lineTo(50 - 17, 101); g.lineTo(50 - 20, 91); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(50 + nw + 5, 81); g.lineTo(50 + 4.5, 101); g.lineTo(50 + 17, 101); g.lineTo(50 + 20, 91); g.closePath(); g.fill();
      g.strokeStyle = alpha(clSh, 0.95); g.lineWidth = 0.8; g.beginPath(); g.moveTo(50 - nw - 5, 81); g.lineTo(50 - 4.5, 101); g.moveTo(50 - 20, 91); g.lineTo(50 - 15, 93.5); g.moveTo(50 + nw + 5, 81); g.lineTo(50 + 4.5, 101); g.moveTo(50 + 20, 91); g.lineTo(50 + 15, 93.5); g.stroke();
    }
  }
  if (role === "cand" && wear !== "hoodie") { // the flag pin
    const x = 50 - (fem ? 13 : 16.5), y = 92.5; g.fillStyle = "#b22234"; g.fillRect(x, y, 4, 2.6); g.fillStyle = "#fff"; g.fillRect(x, y + 0.9, 4, 0.8); g.fillStyle = "#2a3f8f"; g.fillRect(x, y, 1.7, 1.4);
  }
  g.restore();

  // ---------------------------------------------------------------- neck
  { const q = g.createLinearGradient(50 - nw, 70, 50 + nw, 70); q.addColorStop(0, skin); q.addColorStop(0.55, skSh); q.addColorStop(1, skDk); g.fillStyle = q;
    g.beginPath(); g.moveTo(50 - nw, 62); g.lineTo(50 - nw - 0.8, 82); g.quadraticCurveTo(50, 88, 50 + nw + 0.8, 82); g.lineTo(50 + nw, 62); g.closePath(); g.fill();
    const s = g.createLinearGradient(0, 70, 0, 82); s.addColorStop(0, alpha(skLine, 0.55)); s.addColorStop(1, alpha(skLine, 0)); g.fillStyle = s; g.fillRect(50 - nw - 1, 70, nw * 2 + 2, 12); }

  // ---------------------------------------------------------------- ears
  for (const sd of [-1, 1]) {
    g.fillStyle = sd < 0 ? skin : skSh; g.strokeStyle = alpha(skLine, 0.7); g.lineWidth = 0.7;
    g.beginPath(); g.ellipse(50 + sd * (hw + 0.6), 47.5, 3.4, 6.4, sd * 0.12, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = alpha(skDk, 0.8); g.beginPath(); g.ellipse(50 + sd * (hw + 0.9), 47.5, 1.4, 3.6, sd * 0.12, 0, Math.PI * 2); g.stroke();
    if (fem && !longish) { g.fillStyle = "#f2d27a"; g.beginPath(); g.arc(50 + sd * (hw + 1.2), 55.5, 1.5, 0, Math.PI * 2); g.fill(); }
  }

  // ---------------------------------------------------------------- the head, lit from the upper left
  head(); g.fillStyle = skin; g.fill();
  g.save(); head(); g.clip();
  { const q = g.createRadialGradient(40, 32, 2, 46, 44, 46); q.addColorStop(0, alpha(skHi, 0.95)); q.addColorStop(0.45, alpha(skin, 0)); q.addColorStop(1, alpha(skSh, 0)); g.fillStyle = q; g.fillRect(0, 0, 100, 100);
    const s = g.createLinearGradient(50 - hw, 0, 50 + hw, 0); s.addColorStop(0, alpha(skSh, 0.25)); s.addColorStop(0.2, alpha(skSh, 0)); s.addColorStop(0.62, alpha(skSh, 0)); s.addColorStop(1, alpha(skDk, 0.75)); g.fillStyle = s; g.fillRect(0, 0, 100, 100);
    const u = g.createLinearGradient(0, 62, 0, chinY + 1); u.addColorStop(0, alpha(skDk, 0)); u.addColorStop(1, alpha(skDk, 0.55)); g.fillStyle = u; g.fillRect(0, 60, 100, 20);
    // cheekbones and a little color
    const blush = fem ? 0.3 : L.sk <= 2 ? 0.17 : 0.08;
    for (const sd of [-1, 1]) { const c = g.createRadialGradient(50 + sd * 12.5, 56, 0.5, 50 + sd * 12.5, 56, 7); c.addColorStop(0, `rgba(214,92,92,${blush})`); c.addColorStop(1, "rgba(214,92,92,0)"); g.fillStyle = c; g.fillRect(0, 44, 100, 26); }
    if (wt >= 2) { g.strokeStyle = alpha(skDk, 0.55); g.lineWidth = 1; g.beginPath(); g.moveTo(50 - 10, chinY - 3.5); g.quadraticCurveTo(50, chinY + 0.5, 50 + 10, chinY - 3.5); g.stroke(); }
  }
  g.restore();
  head(); g.strokeStyle = alpha(skLine, 0.85); g.lineWidth = 0.9; g.stroke();

  // ---------------------------------------------------------------- beard, under the features
  const bc = L.bc ?? (L.hc === HC.tr ? HC.bld : L.hc);
  if (L.bd) {
    g.save(); head(); g.clip();
    const mouthHole = () => { g.moveTo(50 + 6.5, 65.5); g.ellipse(50, 65.5, 6.5, 2.4, 0, 0, Math.PI * 2, true); };
    const beardGrad = () => { const q = g.createLinearGradient(30, 54, 70, 78); q.addColorStop(0, mix(bc, "#ffffff", 0.12)); q.addColorStop(1, tone(bc, 0.62)); return q; };
    if (L.bd === "full" || L.bd === "short") {
      g.globalAlpha = L.bd === "full" ? 0.97 : 0.8; g.fillStyle = beardGrad();
      const up = L.bd === "full" ? 52 : 56;
      g.beginPath(); g.moveTo(50 - hw - 1, up - 6); g.quadraticCurveTo(50 - hw + 3, up + 4, 50 - 9, 60.5); g.quadraticCurveTo(50, 58, 50 + 9, 60.5); g.quadraticCurveTo(50 + hw - 3, up + 4, 50 + hw + 1, up - 6); g.lineTo(50 + hw + 2, 82); g.lineTo(50 - hw - 2, 82); g.closePath(); mouthHole(); g.fill("evenodd");
      g.globalAlpha = 0.5; g.strokeStyle = tone(bc, 0.5); g.lineWidth = 0.45;
      for (let k = 0; k < 70; k++) { const x = 50 - hw + R() * hw * 2, y = up + 6 + R() * (chinY - up - 6); if (Math.abs(x - 50) < 7 && Math.abs(y - 65.5) < 3) continue; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5), y + 1.6); g.stroke(); }
    } else if (L.bd === "goatee") {
      g.globalAlpha = 0.92; g.fillStyle = beardGrad(); g.beginPath(); g.moveTo(50 - 8, 61.5); g.quadraticCurveTo(50, 58.5, 50 + 8, 61.5); g.quadraticCurveTo(50 + 9.5, 71, 50 + 6, chinY); g.lineTo(50 - 6, chinY); g.quadraticCurveTo(50 - 9.5, 71, 50 - 8, 61.5); mouthHole(); g.fill("evenodd");
    } else if (L.bd === "stache") {
      g.globalAlpha = 0.95; g.fillStyle = beardGrad(); g.beginPath(); g.moveTo(50 - 8.5, 64); g.quadraticCurveTo(50 - 5, 59.2, 50, 60.4); g.quadraticCurveTo(50 + 5, 59.2, 50 + 8.5, 64); g.quadraticCurveTo(50 + 4, 62.6, 50, 63.2); g.quadraticCurveTo(50 - 4, 62.6, 50 - 8.5, 64); g.fill();
    } else if (L.bd === "stubble") {
      g.fillStyle = alpha(tone(bc, 0.6), 0.34);
      for (let k = 0; k < 260; k++) { const x = 50 - hw + R() * hw * 2, y = 55 + R() * (chinY - 55); if (Math.abs(x - 50) < 12 && y < 61) continue; if (Math.abs(x - 50) < 6 && Math.abs(y - 65.5) < 2.4) continue; g.fillRect(x, y, 0.55, 0.55); }
    }
    g.restore();
  }

  // ---------------------------------------------------------------- hair on top
  const hy = fem ? 25 : 24.5; const rec = L.hl ?? (L.st === "balding" ? 1 : age >= 3 && !fem ? 0.45 : age >= 2 && !fem ? 0.25 : 0);
  /** The cap of hair: an outer edge `vol` above the skull, down the sides to `sideY`, and a hairline across the forehead. */
  const cap = (vol: number, sideY: number, sweep = 0, bang = 0, bumps = 0) => {
    const ox = hw + 1 + vol * 0.28; g.beginPath(); g.moveTo(50 - ox, sideY);
    if (bumps) {
      const pts: [number, number][] = []; const N = bumps;
      for (let k = 0; k <= N; k++) { const a = Math.PI * (1 - k / N); pts.push([50 + Math.cos(a) * (ox + vol * 0.2), 36 - Math.sin(a) * (36 - top + vol)]); }
      g.lineTo(pts[0][0], pts[0][1]);
      for (let k = 1; k <= N; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k]; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; const nx = mx - 50, ny = my - 36, n = Math.hypot(nx, ny) || 1; g.quadraticCurveTo(mx + nx / n * 3.4, my + ny / n * 3.4, x1, y1); }
    } else {
      g.bezierCurveTo(50 - ox - 0.6, 26, 50 - hw * 0.82, top - vol, 50, top - vol - (sweep ? 0.6 : 0));
      g.bezierCurveTo(50 + hw * 0.82, top - vol, 50 + ox + 0.6, 26, 50 + ox, 38);
    }
    g.lineTo(50 + ox, sideY); g.lineTo(50 + hw - 1.6, sideY); g.lineTo(50 + hw - 2.4, 32);
    // the hairline, right temple to left: it recedes at the temples with age and dips where the hair sweeps
    g.quadraticCurveTo(50 + hw * 0.78, hy - 5.5 * rec - 0.5, 50 + hw * 0.4, hy - 1.2 - 2.2 * rec + sweep * 1.2);
    g.quadraticCurveTo(50 + sweep * 2, hy + 1.6 + bang - rec * 0.6, 50 - hw * 0.4, hy - 1.2 - 2.2 * rec + bang * 0.7 - sweep * 1.6);
    g.quadraticCurveTo(50 - hw * 0.78, hy - 5.5 * rec - 0.5 + bang * 0.4, 50 - hw + 2.4, 32);
    g.lineTo(50 - hw + 1.6, sideY); g.closePath();
  };
  const strands = (n: number, y0: number, y1: number, dir = 0) => {
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; const x = 50 - hw + 2 + t * (hw * 2 - 4); g.strokeStyle = alpha(k % 2 ? hrHi : hrDk, k % 2 ? 0.5 : 0.42); g.lineWidth = 0.55; g.beginPath(); g.moveTo(x, y0 + Math.abs(t - 0.5) * 9); g.quadraticCurveTo(x + dir * 4, (y0 + y1) / 2, x + dir * 7, y1 - Math.abs(t - 0.5) * 2); g.stroke(); }
  };
  const fillCap = () => { g.fillStyle = hairGrad(28, 8, 72, 38); g.fill(); g.strokeStyle = alpha(hrDk, 0.85); g.lineWidth = 0.7; g.stroke(); };
  const temples = () => { if (!L.gt) return; for (const sd of [-1, 1]) { const x = 50 + sd * (hw - 0.2), q = g.createRadialGradient(x, 38, 0.3, x, 38, 5.5); q.addColorStop(0, "rgba(222,222,222,.7)"); q.addColorStop(1, "rgba(222,222,222,0)"); g.fillStyle = q; g.beginPath(); g.ellipse(x, 38, 2.1, 5.5, 0, 0, Math.PI * 2); g.fill(); } };
  switch (L.st) {
    case "short": cap(2.4, 43); fillCap(); g.save(); cap(2.4, 43); g.clip(); strands(13, top - 2, hy, 0.25); g.restore(); break;
    case "side": cap(3.4, 43, -1, 0.6); fillCap(); g.save(); cap(3.4, 43, -1, 0.6); g.clip(); strands(14, top - 3, hy + 1, 1); g.strokeStyle = alpha(hrDk, 0.9); g.lineWidth = 0.8; g.beginPath(); g.moveTo(50 - hw * 0.5, top + 0.5); g.quadraticCurveTo(50 - hw * 0.46, 19, 50 - hw * 0.4, hy - 1); g.stroke(); g.restore(); break;
    case "swoop": cap(6.5, 44, -1.6, 2.4); fillCap(); g.save(); cap(6.5, 44, -1.6, 2.4); g.clip(); strands(15, top - 6, hy + 3, 1.6); g.restore(); break;
    case "slick": cap(3, 42, 0, -1.4); fillCap(); g.save(); cap(3, 42, 0, -1.4); g.clip(); for (let k = 0; k < 12; k++) { const x = 50 - hw + 3 + k * (hw * 2 - 6) / 11; g.strokeStyle = alpha(k % 2 ? hrHi : hrDk, 0.5); g.lineWidth = 0.6; g.beginPath(); g.moveTo(x, hy - 1); g.quadraticCurveTo(x + (x - 50) * 0.1, 17, 50 + (x - 50) * 0.75, top - 2); g.stroke(); } g.restore(); break;
    case "wavy": cap(5, 44, -0.6, 1, 7); fillCap(); g.save(); cap(5, 44, -0.6, 1, 7); g.clip(); strands(12, top - 5, hy + 2, 0.9); g.restore(); break;
    case "buzz": { cap(0.9, 41); const c = mix(hair, skin, isGray ? 0.45 : 0.3); g.fillStyle = alpha(c, 0.9); g.fill(); g.save(); cap(0.9, 41); g.clip(); g.fillStyle = alpha(hrDk, 0.35); for (let k = 0; k < 220; k++) g.fillRect(50 - hw - 2 + R() * (hw * 2 + 4), top - 2 + R() * 30, 0.5, 0.5); g.restore(); break; }
    case "bald": {
      const q = g.createRadialGradient(42, 20, 0.5, 42, 20, 11); q.addColorStop(0, "rgba(255,255,255,.5)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.save(); head(); g.clip(); g.fillStyle = q; g.fillRect(25, 10, 40, 24);
      if (L.fringe) { g.fillStyle = alpha(hair, 0.85); for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(50 + sd * hw, 40, 3.2, 8, 0, 0, Math.PI * 2); g.fill(); } }
      else { g.fillStyle = alpha(hrDk, 0.1); for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(50 + sd * hw, 36, 4, 12, 0, 0, Math.PI * 2); g.fill(); } }
      g.restore(); break;
    }
    case "balding": {
      g.save(); head(); g.clip();
      const q = g.createRadialGradient(43, 19, 0.5, 43, 19, 10); q.addColorStop(0, "rgba(255,255,255,.42)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(25, 10, 40, 22);
      g.fillStyle = alpha(hair, 0.38); g.beginPath(); g.ellipse(50, top + 2.5, hw * 0.62, 4.2, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = alpha(hrHi, 0.6); g.lineWidth = 0.5; for (let k = 0; k < 9; k++) { const x = 50 - 10 + k * 2.5; g.beginPath(); g.moveTo(x, top + 5); g.quadraticCurveTo(x + 2, top + 1, x + 5, top + 0.5); g.stroke(); }
      g.restore();
      g.fillStyle = hairGrad(28, 20, 72, 46);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(50 + sd * (hw + 1.6), 45); g.quadraticCurveTo(50 + sd * (hw + 3.4), 31, 50 + sd * (hw * 0.72), 19.5); g.quadraticCurveTo(50 + sd * (hw - 4.5), 28, 50 + sd * (hw - 2.2), 45); g.closePath(); g.fill(); g.strokeStyle = alpha(hrDk, 0.6); g.lineWidth = 0.5; g.stroke(); }
      break;
    }
    case "curly": cap(5.5, 45, 0, 1, 9); fillCap(); g.save(); cap(5.5, 45, 0, 1, 9); g.clip(); for (let k = 0; k < 46; k++) { const x = 50 - hw - 4 + R() * (hw * 2 + 8), y = top - 6 + R() * 26; g.strokeStyle = alpha(R() < 0.5 ? hrHi : hrDk, 0.55); g.lineWidth = 0.6; g.beginPath(); g.arc(x, y, 1.5 + R() * 1.2, R() * 6.3, R() * 6.3 + 3.6); g.stroke(); } g.restore(); break;
    case "afro": cap(11, 50, 0, 1, 11); fillCap(); g.save(); cap(11, 50, 0, 1, 11); g.clip(); for (let k = 0; k < 90; k++) { const x = 50 - hw - 8 + R() * (hw * 2 + 16), y = top - 12 + R() * 40; g.strokeStyle = alpha(R() < 0.4 ? hrHi : hrDk, 0.5); g.lineWidth = 0.6; g.beginPath(); g.arc(x, y, 1.3 + R(), R() * 6.3, R() * 6.3 + 3.4); g.stroke(); } g.restore(); break;
    case "long": case "shoulder": case "bob": case "locs": {
      const sideY = L.st === "bob" ? 60 : 64; cap(4.6, sideY, -1.3, 2.2); fillCap();
      g.save(); cap(4.6, sideY, -1.3, 2.2); g.clip(); strands(14, top - 4, hy + 3, 1.2);
      g.strokeStyle = alpha(hrDk, 0.9); g.lineWidth = 0.8; g.beginPath(); g.moveTo(50 - hw * 0.42, top - 2); g.quadraticCurveTo(50 - hw * 0.4, 19, 50 - hw * 0.36, hy); g.stroke(); g.restore();
      // the curtains that frame the face
      g.fillStyle = hairGrad(25, 30, 75, 70);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(50 + sd * (hw - 2.6), 31); g.quadraticCurveTo(50 + sd * (hw - 4.6), 46, 50 + sd * (hw - 1.2), sideY + 6); g.lineTo(50 + sd * (hw + 4), sideY + 4); g.lineTo(50 + sd * (hw + 2), 30); g.closePath(); g.fill(); }
      if (L.st === "locs") { g.strokeStyle = alpha(hrDk, 0.85); g.lineWidth = 0.9; for (let x = 50 - hw; x <= 50 + hw; x += 3.2) { g.beginPath(); g.moveTo(x, hy - 2); g.lineTo(x + (x - 50) * 0.06, top - 3); g.stroke(); } }
      break;
    }
    case "pulled": g.fillStyle = hairGrad(55, 0, 80, 20); g.beginPath(); g.ellipse(50 + 9, top - 4.5, 8.5, 6.5, -0.3, 0, Math.PI * 2); g.fill(); g.strokeStyle = alpha(hrDk, 0.8); g.lineWidth = 0.7; g.stroke(); cap(2.6, 41, 0, -0.6); fillCap(); g.save(); cap(2.6, 41, 0, -0.6); g.clip(); strands(12, hy, top - 3, 0.5); g.restore(); break;
    case "pixie": cap(3.8, 45, -1.8, 3); fillCap(); g.save(); cap(3.8, 45, -1.8, 3); g.clip(); strands(14, top - 3, hy + 4, 1.5); g.restore(); break;
  }
  temples();
  if (L.streak) { g.strokeStyle = "rgba(244,240,232,.92)"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(50 - hw * 0.3, top - 2); g.quadraticCurveTo(50 - hw * 0.9, 24, 50 - hw - 1.5, 58); g.stroke(); }
  if (L.hat === "cap") { const c = L.hatC ?? "#2a3a5a"; g.fillStyle = c; g.beginPath(); g.moveTo(50 - hw - 2, 27); g.bezierCurveTo(50 - hw - 2, 2, 50 + hw + 2, 2, 50 + hw + 2, 27); g.closePath(); g.fill(); g.fillStyle = tone(c, 0.7); g.beginPath(); g.ellipse(50 - 6, 27.5, hw + 8, 3.2, -0.05, 0, Math.PI * 2); g.fill(); }
  if (L.hat === "cowboy") { const c = L.hatC ?? "#6a5032"; g.fillStyle = c; g.beginPath(); g.moveTo(50 - 17, 24); g.bezierCurveTo(50 - 18, 0, 50 + 18, 0, 50 + 17, 24); g.closePath(); g.fill(); g.fillStyle = tone(c, 0.78); g.beginPath(); g.ellipse(50, 24.5, 40, 4.6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = tone(c, 0.5); g.fillRect(50 - 17, 20, 34, 2.2); }
  if (L.hat === "kippah") { g.fillStyle = L.hatC ?? "#1d2a4a"; g.beginPath(); g.ellipse(52, top + 1.2, 9, 3.4, 0.08, Math.PI, 0); g.fill(); }

  // ---------------------------------------------------------------- the features
  const ey = 46.5, ex = 9.6 + wt * 0.3;
  const brow = isGray ? (L.hc === HC.wht ? "#b9b5ae" : "#77736d") : L.hc === HC.lbld || L.hc === HC.bld || L.hc === HC.tr ? tone(hair, 0.55) : tone(hair, 0.6);
  const bw = (L.br ?? (fem ? 0 : 1)) * 0.5 + (fem ? 1.1 : 1.7);
  g.strokeStyle = L.sk >= 6 ? "#120c0a" : brow; g.lineWidth = bw;
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(50 + sd * (ex - 5.2), ey - 5.6 + (fem ? 0.4 : 0)); g.quadraticCurveTo(50 + sd * (ex + 0.5), ey - 8.2 - (fem ? 0.8 : 0), 50 + sd * (ex + 5.6), ey - 5.4); g.stroke(); }
  const iris = L.eye ?? (L.sk >= 4 ? "#3a1f0e" : L.hc === HC.bld || L.hc === HC.lbld || L.hc === HC.red ? "#4f7fa6" : R() < 0.35 ? "#5b7f9a" : "#4a2e18");
  for (const sd of [-1, 1]) {
    const cx = 50 + sd * ex;
    if (frame === 2) { g.strokeStyle = skLine; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 4.4, ey); g.quadraticCurveTo(cx, ey + 1.6, cx + 4.4, ey); g.stroke(); continue; }
    const almond = () => { g.beginPath(); g.moveTo(cx - 4.6, ey + 0.3); g.quadraticCurveTo(cx - 0.4, ey - 3.6, cx + 4.6, ey + 0.1); g.quadraticCurveTo(cx, ey + 2.9, cx - 4.6, ey + 0.3); g.closePath(); };
    almond(); g.fillStyle = "#f6f3ec"; g.fill();
    g.save(); almond(); g.clip();
    const q = g.createRadialGradient(cx - 0.5, ey - 0.6, 0.2, cx, ey - 0.2, 2.5); q.addColorStop(0, tone(iris, 1.5)); q.addColorStop(0.7, iris); q.addColorStop(1, tone(iris, 0.45)); g.fillStyle = q; g.beginPath(); g.arc(cx, ey - 0.2, 2.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#0c0806"; g.beginPath(); g.arc(cx, ey - 0.2, 1.05, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(cx - 5, ey - 4, 10, 2.2); // the lid's shadow on the eye
    g.fillStyle = "#fff"; g.beginPath(); g.arc(cx - 0.9, ey - 1, 0.62, 0, Math.PI * 2); g.fill();
    g.restore();
    g.strokeStyle = fem ? "#140c14" : skLine; g.lineWidth = fem ? 1.15 : 0.85; g.beginPath(); g.moveTo(cx - 4.7, ey + 0.4); g.quadraticCurveTo(cx - 0.4, ey - 3.7, cx + 4.7, ey + 0.1); g.stroke(); if (fem) { g.lineWidth = 0.8; g.beginPath(); g.moveTo(cx + sd * 4.6, ey + 0.1); g.lineTo(cx + sd * 6.1, ey - 1.3); g.stroke(); }
    g.strokeStyle = alpha(skDk, 0.65); g.lineWidth = 0.5; g.beginPath(); g.moveTo(cx - 3.6, ey + 1.6); g.quadraticCurveTo(cx, ey + 3, cx + 3.8, ey + 1.3); g.stroke();
    g.strokeStyle = alpha(skDk, 0.5); g.lineWidth = 0.55; g.beginPath(); g.moveTo(cx - 4.4, ey - 2.6); g.quadraticCurveTo(cx, ey - 5.4, cx + 4.4, ey - 2.8); g.stroke(); // the crease of the lid
    if (age >= 2) { g.strokeStyle = alpha(skDk, age >= 3 ? 0.6 : 0.4); g.lineWidth = 0.55; g.beginPath(); g.moveTo(cx - 3.6, ey + 4.2); g.quadraticCurveTo(cx, ey + 5.6, cx + 3.8, ey + 3.8); g.stroke(); }
    if (age >= 3) { g.strokeStyle = alpha(skDk, 0.45); g.lineWidth = 0.45; for (const dy of [-1.2, 0.6, 2.2]) { g.beginPath(); g.moveTo(cx + sd * 5.6, ey + dy * 0.5); g.lineTo(cx + sd * 8, ey + dy); g.stroke(); } }
  }
  // the brow, the forehead and the folds that come with age
  if (age >= 2) { g.strokeStyle = alpha(skDk, age >= 3 ? 0.42 : 0.26); g.lineWidth = 0.5; for (const y of age >= 3 ? [29.5, 32.5, 35.5] : [31, 34.5]) { g.beginPath(); g.moveTo(50 - 9, y + 0.6); g.quadraticCurveTo(50, y - 0.8, 50 + 9, y + 0.6); g.stroke(); } }
  if (age >= 1) { g.strokeStyle = alpha(skDk, 0.22 + age * 0.13); g.lineWidth = 0.6; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(50 + sd * 5.4, 58); g.quadraticCurveTo(50 + sd * 8.6, 62, 50 + sd * 8.2, 67); g.stroke(); } }
  // the nose: a shadow down one side, a lit bridge, the tip and the nostrils
  const nwid = 4.2 + wt * 0.4 + (L.sk >= 5 ? 0.9 : 0) - (fem ? 0.5 : 0);
  g.strokeStyle = alpha(skDk, 0.7); g.lineWidth = 0.8; g.beginPath(); g.moveTo(50 + 2, ey - 2); g.quadraticCurveTo(50 + 2.6, 53, 50 + nwid, 57.2); g.quadraticCurveTo(50 + nwid + 0.6, 59.6, 50 + nwid - 1.6, 59.6); g.stroke();
  g.strokeStyle = alpha(skDk, 0.45); g.beginPath(); g.moveTo(50 - nwid, 57.4); g.quadraticCurveTo(50 - nwid - 0.6, 59.6, 50 - nwid + 1.6, 59.6); g.stroke();
  g.strokeStyle = alpha(skHi, 0.38); g.lineWidth = 1.5; g.beginPath(); g.moveTo(50 - 0.7, ey); g.lineTo(50 - 0.5, 55); g.stroke();
  g.fillStyle = alpha(skHi, 0.7); g.beginPath(); g.ellipse(50 - 0.6, 57.4, 1.7, 1.3, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = alpha(skLine, 0.85); g.beginPath(); g.ellipse(50 - nwid + 1.9, 59.5, 1.15, 0.65, 0.2, 0, Math.PI * 2); g.ellipse(50 + nwid - 1.9, 59.5, 1.15, 0.65, -0.2, 0, Math.PI * 2); g.fill();
  // the mouth
  const my = 65.6, mw = 6.4 + wt * 0.3;
  const lip = L.lip ?? (fem ? (L.sk >= 5 ? "#8a3040" : "#bf4257") : mix(tone(skin, 0.7, 12), "#a85a5a", 0.35));
  if (frame === 1) {
    g.fillStyle = "#2c090e"; g.beginPath(); g.moveTo(50 - mw, my - 0.6); g.quadraticCurveTo(50, my - 2.2, 50 + mw, my - 0.6); g.quadraticCurveTo(50, my + 6.2, 50 - mw, my - 0.6); g.fill();
    g.fillStyle = "#f4f0e8"; g.beginPath(); g.moveTo(50 - mw + 1.3, my - 0.6); g.quadraticCurveTo(50, my - 1.7, 50 + mw - 1.3, my - 0.6); g.quadraticCurveTo(50, my + 1.1, 50 - mw + 1.3, my - 0.6); g.fill();
    g.fillStyle = "#b8485a"; g.beginPath(); g.ellipse(50, my + 3.3, 3, 1.3, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = lip; g.lineWidth = 1.1; g.beginPath(); g.moveTo(50 - mw, my - 0.6); g.quadraticCurveTo(50, my - 2.4, 50 + mw, my - 0.6); g.quadraticCurveTo(50, my + 6.6, 50 - mw, my - 0.6); g.stroke();
  } else {
    g.fillStyle = lip; g.beginPath(); g.moveTo(50 - mw, my); g.quadraticCurveTo(50 - 2.4, my - (fem ? 2.5 : 1.5), 50, my - (fem ? 1.5 : 0.9)); g.quadraticCurveTo(50 + 2.4, my - (fem ? 2.5 : 1.5), 50 + mw, my); g.quadraticCurveTo(50, my + (fem ? 4 : 2.9), 50 - mw, my); g.fill();
    g.strokeStyle = tone(lip, 0.5); g.lineWidth = 0.75; g.beginPath(); g.moveTo(50 - mw - 0.5, my - 0.2); g.quadraticCurveTo(50, my + (L.smile === false ? -0.3 : 1.4), 50 + mw + 0.5, my - 0.2); g.stroke();
    g.fillStyle = "rgba(255,255,255,.22)"; g.beginPath(); g.ellipse(50 - 1, my + 1.5, 2.2, 0.7, 0, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = alpha(skDk, 0.5); g.lineWidth = 0.7; g.beginPath(); g.moveTo(50 - 3.4, my + 5.2); g.quadraticCurveTo(50, my + 6.4, 50 + 3.4, my + 5.2); g.stroke();
  // glasses
  if (L.gl || role === "moderator") {
    const fr = L.glC ?? "#17151c"; g.lineWidth = L.glC ? 0.8 : 1.3; g.strokeStyle = fr;
    for (const sd of [-1, 1]) {
      const cx = 50 + sd * ex; g.beginPath(); g.roundRect(cx - 6.6, ey - 5.4, 13.2, 10.4, 3.4);
      const q = g.createLinearGradient(cx - 6, ey - 5, cx + 6, ey + 5); q.addColorStop(0, "rgba(210,230,255,.26)"); q.addColorStop(0.5, "rgba(210,230,255,.04)"); q.addColorStop(1, "rgba(210,230,255,.14)"); g.fillStyle = q; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx + sd * 6.6, ey - 2.4); g.lineTo(50 + sd * (hw + 1), ey - 3.4); g.stroke();
    }
    g.beginPath(); g.moveTo(50 - ex + 6.6, ey - 2); g.quadraticCurveTo(50, ey - 3.6, 50 + ex - 6.6, ey - 2); g.stroke();
  }
  g.restore();
}

/** Paint a standing figure, 1 wide by 2 tall, for the debate stage. frame 1 gestures and talks. */
export function drawFigure(g: G, w: number, L: Look, o: { party: string; frame?: number; seed: number; flip?: boolean; role?: Who }) {
  const R = rng(o.seed ^ 0x1928); const fem = L.f, wt = L.wt ?? 0; const frame = o.frame ?? 0;
  const skin = SKIN[L.sk] ?? SKIN[2], skSh = tone(skin, 0.8, 6), skLine = tone(skin, 0.45, 6);
  const hair = L.hc, hrSh = tone(hair, 0.65), hrHi = mix(hair, "#ffffff", 0.25);
  const wear = L.wear ?? "suit";
  const cloth = wear === "hoodie" ? "#3a3d46" : L.suit ?? (o.role === "staff" ? ["#3b4a6b", "#4a3b5c", "#2f5a4a"][Math.floor(R() * 3)] : fem ? BLAZERS[Math.floor(R() * BLAZERS.length)] : SUITS[Math.floor(R() * SUITS.length)]);
  const clHi = tone(cloth, 1.4), clSh = tone(cloth, 0.6); const tie = L.tie ?? partyCol(o.party);
  g.save(); g.scale(w / 50, w / 50); if (o.flip) { g.translate(50, 0); g.scale(-1, 1); } g.lineJoin = "round"; g.lineCap = "round";
  const bw = (fem ? 10 : 12.5) + wt * 1.6;
  // a soft shadow on the floor
  g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(25, 97, 13 + wt, 2.4, 0, 0, Math.PI * 2); g.fill();
  // legs and shoes
  const leg = fem && wear !== "hoodie" ? tone(cloth, 0.85) : wear === "hoodie" ? "#22242c" : tone(cloth, 0.9);
  if (fem && wear === "suit") {
    g.fillStyle = skin; g.fillRect(20.2, 74, 3.6, 21); g.fillStyle = skSh; g.fillRect(26.2, 74, 3.6, 21);
    const q = g.createLinearGradient(14, 56, 36, 78); q.addColorStop(0, cloth); q.addColorStop(1, clSh); g.fillStyle = q; g.beginPath(); g.moveTo(25 - bw + 1, 56); g.lineTo(25 + bw - 1, 56); g.lineTo(25 + bw - 2.5, 77); g.lineTo(25 - bw + 2.5, 77); g.closePath(); g.fill();
    g.fillStyle = "#16121a"; g.beginPath(); g.moveTo(19, 95); g.lineTo(24.4, 95); g.lineTo(24.4, 97.5); g.lineTo(17.5, 97.5); g.closePath(); g.fill(); g.beginPath(); g.moveTo(25.6, 95); g.lineTo(31, 95); g.lineTo(32.5, 97.5); g.lineTo(25.6, 97.5); g.closePath(); g.fill();
  } else {
    const q = g.createLinearGradient(16, 58, 34, 96); q.addColorStop(0, leg); q.addColorStop(1, tone(leg, 0.7)); g.fillStyle = q;
    g.beginPath(); g.moveTo(25 - bw + 2, 56); g.lineTo(24.6, 56); g.lineTo(24.2, 95); g.lineTo(25 - bw + 3.4, 95); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(25.4, 56); g.lineTo(25 + bw - 2, 56); g.lineTo(25 + bw - 3.4, 95); g.lineTo(25.8, 95); g.closePath(); g.fill();
    g.fillStyle = "#120e16"; g.beginPath(); g.roundRect(25 - bw + 1.4, 94, bw - 1.2, 3.6, 1.4); g.fill(); g.beginPath(); g.roundRect(25.4, 94, bw - 1.2, 3.6, 1.4); g.fill();
  }
  // the arm at rest, behind the body
  const arm = (x0: number, up: boolean) => {
    g.strokeStyle = cloth; g.lineWidth = 5.2; g.beginPath(); g.moveTo(x0, 31);
    if (up) { g.quadraticCurveTo(x0 + 5.5, 37, x0 + 4.5, 26); g.stroke(); g.fillStyle = skin; g.beginPath(); g.arc(x0 + 4.4, 22.6, 2.5, 0, Math.PI * 2); g.fill(); }
    else { g.quadraticCurveTo(x0 + (x0 < 25 ? -2.2 : 2.2), 44, x0 + (x0 < 25 ? -1 : 1), 55); g.stroke(); g.fillStyle = skin; g.beginPath(); g.arc(x0 + (x0 < 25 ? -1 : 1), 58, 2.4, 0, Math.PI * 2); g.fill(); }
  };
  arm(25 - bw + 0.6, false); arm(25 + bw - 0.6, frame === 1);
  // the torso
  { const q = g.createLinearGradient(12, 28, 38, 60); q.addColorStop(0, clHi); q.addColorStop(0.35, cloth); q.addColorStop(1, clSh); g.fillStyle = q;
    g.beginPath(); g.moveTo(25 - bw, 31); g.quadraticCurveTo(25 - bw + 0.5, 27, 25 - 4, 26.5); g.lineTo(25 + 4, 26.5); g.quadraticCurveTo(25 + bw - 0.5, 27, 25 + bw, 31); g.lineTo(25 + bw - 1.2 + wt * 0.6, 58.5); g.lineTo(25 - bw + 1.2 - wt * 0.6, 58.5); g.closePath(); g.fill(); }
  if (wear === "hoodie") { g.strokeStyle = "#d8d8d8"; g.lineWidth = 0.6; g.beginPath(); g.moveTo(23.4, 30); g.lineTo(23, 38); g.moveTo(26.6, 30); g.lineTo(27, 38); g.stroke(); g.fillStyle = tone(cloth, 0.75); g.fillRect(19, 46, 12, 6); }
  else if (fem) { g.fillStyle = L.tie ?? "#f1ece4"; g.beginPath(); g.moveTo(21.4, 26.5); g.lineTo(28.6, 26.5); g.lineTo(25, 40); g.closePath(); g.fill(); g.fillStyle = skin; g.beginPath(); g.moveTo(22.4, 26.5); g.lineTo(27.6, 26.5); g.lineTo(25, 31.5); g.closePath(); g.fill(); }
  else { g.fillStyle = "#f6f4f0"; g.beginPath(); g.moveTo(21.6, 26.5); g.lineTo(28.4, 26.5); g.lineTo(25, 42); g.closePath(); g.fill(); if (wear === "suit") { g.fillStyle = tie; g.beginPath(); g.moveTo(24.1, 28.2); g.lineTo(25.9, 28.2); g.lineTo(26.6, 39.5); g.lineTo(25, 41.6); g.lineTo(23.4, 39.5); g.closePath(); g.fill(); } }
  if (wear !== "hoodie") { g.strokeStyle = alpha(clSh, 0.9); g.lineWidth = 0.6; g.beginPath(); g.moveTo(21.4, 26.6); g.lineTo(25, 42.5); g.lineTo(28.6, 26.6); g.moveTo(25, 42.5); g.lineTo(25, 58); g.stroke(); g.fillStyle = "#b22234"; g.fillRect(19, 33, 1.6, 1.1); }
  // neck and head
  g.fillStyle = skSh; g.fillRect(22.6, 22, 4.8, 5.4);
  const hw = 6.6 + wt * 0.5;
  if (L.st === "long" || L.st === "shoulder" || L.st === "bob" || L.st === "locs" || L.st === "afro") { const to = L.st === "long" || L.st === "locs" ? 36 : L.st === "shoulder" ? 31 : 25; const out = L.st === "afro" ? 4 : 2; g.fillStyle = hrSh; g.beginPath(); g.roundRect(25 - hw - out, 5 - (L.st === "afro" ? 2 : 0), (hw + out) * 2, to - 5, 5); g.fill(); }
  { const q = g.createLinearGradient(18, 6, 32, 24); q.addColorStop(0, tone(skin, 1.08, 4)); q.addColorStop(0.5, skin); q.addColorStop(1, skSh); g.fillStyle = q; g.beginPath(); g.ellipse(25, 14.6, hw, 8.6, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = alpha(skLine, 0.7); g.lineWidth = 0.5; g.stroke(); }
  g.fillStyle = skSh; g.beginPath(); g.ellipse(25 - hw, 15.2, 1.2, 2.2, 0, 0, Math.PI * 2); g.ellipse(25 + hw, 15.2, 1.2, 2.2, 0, 0, Math.PI * 2); g.fill();
  // hair
  const bald = L.st === "bald" || L.st === "balding";
  if (!bald) {
    const vol = L.st === "afro" ? 4 : L.st === "curly" || L.st === "wavy" || L.st === "swoop" ? 2 : L.st === "buzz" ? 0.3 : 1;
    const q = g.createLinearGradient(18, 3, 32, 14); q.addColorStop(0, hrHi); q.addColorStop(0.4, hair); q.addColorStop(1, hrSh); g.fillStyle = L.st === "buzz" ? alpha(mix(hair, skin, 0.3), 0.9) : q;
    g.beginPath(); g.moveTo(25 - hw - 0.4, 15); g.bezierCurveTo(25 - hw - 0.8 - vol * 0.3, 2 - vol, 25 + hw + 0.8 + vol * 0.3, 2 - vol, 25 + hw + 0.4, 15); g.quadraticCurveTo(25 + hw - 1, 9.6, 25 + 1, 9.4); g.quadraticCurveTo(25 - hw + 1.6, 8.6, 25 - hw - 0.4, 15); g.fill();
    if (L.st === "pulled") { g.beginPath(); g.arc(28.6, 3.4, 2.8, 0, Math.PI * 2); g.fill(); }
  } else if (L.st === "balding" || L.fringe) { g.fillStyle = hair; g.beginPath(); g.ellipse(25 - hw + 0.3, 12.4, 1.3, 3.2, 0, 0, Math.PI * 2); g.ellipse(25 + hw - 0.3, 12.4, 1.3, 3.2, 0, 0, Math.PI * 2); g.fill(); }
  if (L.streak) { g.strokeStyle = "#f2eee6"; g.lineWidth = 1.1; g.beginPath(); g.moveTo(23, 4); g.quadraticCurveTo(18.4, 9, 18, 20); g.stroke(); }
  // the face
  const bc = L.bc ?? hair;
  if (L.bd === "full" || L.bd === "short") { g.fillStyle = alpha(bc, L.bd === "full" ? 0.95 : 0.75); g.beginPath(); g.moveTo(25 - hw + 0.4, 15.5); g.quadraticCurveTo(25, 13.6 + 5, 25 + hw - 0.4, 15.5); g.quadraticCurveTo(25 + hw - 1, 23, 25, 23.4); g.quadraticCurveTo(25 - hw + 1, 23, 25 - hw + 0.4, 15.5); g.fill(); }
  if (L.bd === "goatee") { g.fillStyle = alpha(bc, 0.9); g.beginPath(); g.ellipse(25, 20.4, 2.8, 2.8, 0, 0, Math.PI * 2); g.fill(); }
  if (L.bd === "stache") { g.fillStyle = bc; g.fillRect(22.6, 18, 4.8, 1.1); }
  g.fillStyle = "#f6f3ec"; g.beginPath(); g.ellipse(22.2, 14, 1.5, 1, 0, 0, Math.PI * 2); g.ellipse(27.8, 14, 1.5, 1, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#1a100a"; g.beginPath(); g.arc(22.3, 14, 0.75, 0, Math.PI * 2); g.arc(27.9, 14, 0.75, 0, Math.PI * 2); g.fill();
  g.strokeStyle = L.sk >= 6 ? "#120c0a" : tone(hair === HC.wht || hair === HC.slv || hair === HC.gry ? "#777" : hair, 0.6); g.lineWidth = 0.7; g.beginPath(); g.moveTo(20.6, 12.2); g.lineTo(23.6, 11.9); g.moveTo(26.4, 11.9); g.lineTo(29.4, 12.2); g.stroke();
  g.strokeStyle = alpha(skLine, 0.6); g.lineWidth = 0.5; g.beginPath(); g.moveTo(25.2, 14.4); g.lineTo(25.7, 17); g.stroke();
  if (frame === 1) { g.fillStyle = "#2c090e"; g.beginPath(); g.ellipse(25, 19.6, 1.7, 1.2, 0, 0, Math.PI * 2); g.fill(); }
  else { g.strokeStyle = fem ? "#bf4257" : tone(skin, 0.55, 10); g.lineWidth = 0.8; g.beginPath(); g.moveTo(23.2, 19.4); g.quadraticCurveTo(25, 20.2, 26.8, 19.4); g.stroke(); }
  if (L.gl) { g.strokeStyle = "#17151c"; g.lineWidth = 0.6; g.beginPath(); g.roundRect(20.2, 12.6, 4, 3, 1); g.roundRect(25.8, 12.6, 4, 3, 1); g.moveTo(24.2, 13.8); g.lineTo(25.8, 13.8); g.stroke(); }
  g.restore();
}

// ------------------------------------------------------------------- painted once, then reused on every screen
const FACES = new Map<string, HTMLCanvasElement[]>();
/** The three frames of a portrait at `px` pixels a side: rest, mouth open, blink. */
export function faceFrames(seed: number, party: string, px: number, role: Who = "cand", female?: boolean): HTMLCanvasElement[] {
  const key = `${seed}|${party}|${px}|${role}|${female ?? ""}`; const hit = FACES.get(key); if (hit) return hit;
  const L = lookFor(seed, role === "moderator" ? "moderator" : role === "cand" ? "cand" : "staff", female);
  const out = [0, 1, 2].map((frame) => { const c = document.createElement("canvas"); c.width = c.height = px; drawFace(c.getContext("2d")!, px, L, { party, frame, role, seed }); return c; });
  if (FACES.size > 400) FACES.clear();
  FACES.set(key, out); return out;
}
const FIGS = new Map<string, HTMLCanvasElement[]>();
/** The two frames of a figure, `w` pixels wide and twice as tall. */
export function figureFrames(seed: number, party: string, w: number, flip = false, role: Who = "cand", female?: boolean): HTMLCanvasElement[] {
  const key = `${seed}|${party}|${w}|${flip}|${role}|${female ?? ""}`; const hit = FIGS.get(key); if (hit) return hit;
  const L = lookFor(seed, role === "cand" ? "cand" : "staff", female);
  const out = [0, 1].map((frame) => { const c = document.createElement("canvas"); c.width = w; c.height = w * 2; drawFigure(c.getContext("2d")!, w, L, { party, frame, seed, flip, role }); return c; });
  if (FIGS.size > 200) FIGS.clear();
  FIGS.set(key, out); return out;
}
