// Hai người CES đối xứng: người 1 có (1, 0) và trọng số (7, 2), người 2 có (0, 1) và trọng số (2, 7). s.v = ln(p1/p2).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['gs'];
const A = 7, B = 2;
export const z1 = (v, sig) => { const t = Math.exp((1 - sig) * v), p = Math.exp(v); return A * t / (A * t + B) + (B * t / p) / (B * t + A) - 1; };
export const z2 = (v, sig) => -Math.exp(v) * z1(v, sig);
export function zeros(sig, M = 12) {
  const X = range(-M, M, 4800).map(x => x + 1e-7), out = [];
  for (let i = 0; i + 1 < X.length; i++) { let a = X[i], b = X[i + 1]; const s = Math.sign(z1(a, sig)); if (s === Math.sign(z1(b, sig))) continue; for (let j = 0; j < 60; j++) { const c = (a + b) / 2; if (Math.sign(z1(c, sig)) === s) a = c; else b = c; } out.push((a + b) / 2); }
  return out;
}
// Dò giá ṗ = z(p) từ (p1, p2) có độ dài 1; trả về [t, ln(p1/p2)]
export function path(v0, sig, T = 12, n = 1200) {
  let p = [Math.exp(v0), 1]; const r = Math.hypot(...p); p = p.map(x => x / r); const h = T / n, f = q => { const v = Math.log(q[0] / q[1]); return [z1(v, sig), z2(v, sig)]; }, out = [[0, v0]];
  for (let i = 1; i <= n; i++) { const k1 = f(p), k2 = f(p.map((x, j) => x + h * k1[j] / 2)), k3 = f(p.map((x, j) => x + h * k2[j] / 2)), k4 = f(p.map((x, j) => x + h * k3[j])); p = p.map((x, j) => x + h * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]) / 6); out.push([i * h, Math.log(p[0] / p[1])]); }
  return out;
}
export const mount = simple({
  labels: { gs: { vi: 'Thay thế gộp', en: 'Gross substitutes' } }, init: { sg: 2, v: 1 }, broken: { gs: { sg: 0.33 } },
  sliders: [['sg', { vi: 'Độ co giãn thay thế', en: 'Elasticity of substitution' }, s => L(`Độ co giãn thay thế ${num(s.sg, 2)}`, `Elasticity ${num(s.sg, 2)}`), 1.05, 3, 0.05, s => s.k], ['v', { vi: 'Giá tương đối ban đầu (loga)', en: 'Initial relative price (log)' }, s => L(`Giá ban đầu p₁/p₂ = ${num(Math.exp(s.v), 2)}`, `Initial p₁/p₂ = ${num(Math.exp(s.v), 2)}`), -3, 3, 0.1]],
  say(s) {
    const sg = s.k ? 1 / 3 : s.sg, Z = zeros(sg), end = path(s.v, sg, 400, 4000).at(-1)[1], list = Z.map(v => num(Math.exp(v), v < -0.01 ? 3 : 0)).join(L('; ', ', '));
    return [L(`Số giá cân bằng: ${Z.length} (p₁/p₂ = ${list}). Dò giá từ ${num(Math.exp(s.v), 2)} đi tới ${num(Math.exp(end), 2)}.`, `Equilibrium prices: ${Z.length} (p₁/p₂ = ${list}). Tâtonnement from ${num(Math.exp(s.v), 2)} goes to ${num(Math.exp(end), 2)}.`),
      s.k ? L('Độ co giãn thay thế là 1/3. Quanh p₁/p₂ = 1, tăng giá hàng 1 làm người 1 giàu lên và cầu hàng 1 tăng. Đường cầu dư đi lên ở giữa, nên có ba cân bằng, và cân bằng giữa đẩy giá ra xa.', 'The elasticity of substitution is 1/3. Near p₁/p₂ = 1 a higher price of good 1 makes person 1 richer and raises demand for good 1. Excess demand slopes up in the middle, so there are three equilibria and the middle one pushes prices away.') : L('Cầu dư hàng 1 luôn giảm theo giá tương đối của nó. Chỉ có một điểm cắt, và giá đi về đó từ mọi nơi.', 'Excess demand for good 1 always falls in its relative price. There is a single crossing, and prices go there from everywhere.'),
      [[Z.length === 1, L('Giá cân bằng tương đối là duy nhất', 'The relative equilibrium price is unique'), L('Có nhiều giá cân bằng', 'There are several equilibrium prices')], [!s.k, L('Dò giá tới cùng một nơi từ mọi điểm đầu', 'Tâtonnement reaches the same place from any start'), L('Nơi đến phụ thuộc điểm đầu', 'The destination depends on the start')]]];
  },
  plots: [[{ vi: 'Cầu dư hàng 1 theo loga giá tương đối', en: 'Excess demand for good 1 against the log relative price' }, (s, F) => {
    const sg = s.k ? 1 / 3 : s.sg, m = s.k ? 0.06 : 1, P = F({ x: [-3.2, 3.2], y: [-m, m], sx: 1, sy: m / 2, xl: 'ln(p₁/p₂)', left: 46 }); P.line('faint', -3.2, 0, 3.2, 0);
    P.curve(s.k ? 'main red' : 'main', range(-3.2, 3.2, 300).map(v => [v, z1(v, sg)]).filter(([, z]) => Math.abs(z) <= m)); for (const v of zeros(sg)) P.dot('hole', v, 0, 5); P.dot('dot', s.v, Math.max(-m, Math.min(m, z1(s.v, sg))), 5);
  }], [{ vi: 'Dò giá theo thời gian (nét mảnh: từ các điểm đầu khác)', en: 'Tâtonnement over time (thin: from other starts)' }, (s, F) => {
    const sg = s.k ? 1 / 3 : s.sg, T = s.k ? 120 : 12, P = F({ x: [0, T], y: [-3.2, 3.2], sx: T / 4, sy: 1, xl: L('thời gian', 'time'), yl: 'ln(p₁/p₂)' });
    for (const v of [-3, -1.5, -0.2, 0.2, 1.5, 3]) P.curve('faint', path(v, sg, T).filter((_, i) => i % 10 === 0)); for (const v of zeros(sg)) P.line('dash', 0, v, T, v); P.curve(s.k ? 'main red' : 'main', path(s.v, sg, T).filter((_, i) => i % 5 === 0));
  }]],
});
