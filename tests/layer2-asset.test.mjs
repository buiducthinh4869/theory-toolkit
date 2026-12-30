// Module 2.9, thẻ 1 đến 4: số trong thẻ và hàm của mô phỏng, tính lại bằng vét lưới, mô phỏng hoặc nghiệm số độc lập với công thức đóng.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as FT from '../js/viz/no-arbitrage-ftap.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
const gauss = (f, m = 0, sd = 1) => { let t = 0; const n = 4000; for (let i = 0; i <= n; i++) { const z = -10 + 20 * i / n; t += f(m + sd * z) * Math.exp(-z * z / 2) * (i % n ? 1 : 0.5); } return t * 20 / n / Math.sqrt(2 * Math.PI); };

test('Không có arbitrage: giá trạng thái, hai đầu khoảng giá bằng vét danh mục, phản ví dụ', () => {
  for (const S of [1.8, 4, 6.2]) { const p = FT.two(S); near(p[0] + p[1], 0.8); near(2 * p[0] + 8 * p[1], S); assert.ok(Math.min(...p) > 0); }
  near(FT.two(6.4)[0], 0); near(FT.two(7)[0], -0.1); near(FT.two(7)[1], 0.9); near(3 * FT.two(4)[1], 1.2);
  for (const S of [2, 4, 6]) for (const a of [0.001, 0.4, 0.999]) { const p = FT.three(S, a); near(p[0] + p[1] + p[2], 0.8); near(dot(p, [2, 4, 8]), S); assert.ok(Math.min(...p) > 0); }
  // Phủ trên rẻ nhất: với mỗi số cổ phiếu b, số trái phiếu ít nhất là max(x − bS)
  for (const S of [2, 4, 5.5]) for (const K of [2.5, 5, 7]) {
    let hi = 1e9, lo = -1e9; for (let b = -3; b <= 3; b += 1e-4) { const g = [2, 4, 8].map(x => FT.call(x, K) - b * x); hi = Math.min(hi, 0.8 * Math.max(...g) + b * S); lo = Math.max(lo, 0.8 * Math.min(...g) + b * S); }
    const h = FT.hedges('complete', S, K); near(FT.cost(h.up, S), hi, 1e-3); near(FT.cost(h.lo, S), lo, 1e-3);
    const v = a => dot(FT.three(S, a), [2, 4, 8].map(x => FT.call(x, K))); near(Math.max(v(0), v(1)), hi, 1e-3); near(Math.min(v(0), v(1)), lo, 1e-3);
    const g = FT.hedges(null, S, K); near(FT.cost(g.up, S), FT.cost(g.lo, S), 1e-12);
  }
  const h = FT.hedges('complete', 4, 5); near(FT.cost(h.up, 4), 1.2); near(FT.cost(h.lo, 4), 0.6); near((1 / 3 - 0.2) * 2, 4 / 15);
  let ok = false; for (let i = 0; i < 1e5; i++) { const st = rnd(), b = 8 * (rnd() - 0.5), c = -0.8 * b - 7 * st; if (st > 1e-3 && c >= 0 && b + 8 * st >= 0 && b + 2 * st >= 0) ok = true; } assert.ok(!ok);
  near(0.7 * 4 / 7 + 0.3 * 4 / 3, 0.8); near(6.2 / 1.25, 4.96); near(0.9 / 1.2, 0.75);
});

test('Nhị thức: hội tụ về Black–Scholes, và công thức đổi đơn vị đo', () => {
  const tree = n => { const h = 1 / n, u = Math.exp(0.2 * Math.sqrt(h)), l = 1 / u, R = Math.exp(0.05 * h), q = (R - l) / (u - l); let V = Array.from({ length: n + 1 }, (_, j) => Math.max(100 * u ** j * l ** (n - j) - 100, 0)); for (let i = n; i > 0; i--) V = V.slice(1).map((v, j) => (q * v + (1 - q) * V[j]) / R); return V[0]; };
  const bs = gauss(x => Math.max(100 * Math.exp(x) - 100, 0), 0.03, 0.2) * Math.exp(-0.05); near(bs, 10.45, 5e-3);
  near(tree(1), 12.16, 5e-3); near(tree(10), 10.25, 5e-3); near(tree(100), 10.43, 5e-3); near(tree(800), bs, 5e-3);
  const n = 6, u = 1.3, l = 0.8, R = 1.04, K = 105, q = (R - l) / (u - l); let C = 0, a = 0, b = 0;
  for (let w = 0; w < 2 ** n; w++) { let j = 0; for (let i = 0; i < n; i++) j += (w >> i) & 1; const S = 100 * u ** j * l ** (n - j), k = q * u / R; C += q ** j * (1 - q) ** (n - j) * Math.max(S - K, 0) / R ** n; if (S > K) { a += k ** j * (1 - k) ** (n - j); b += q ** j * (1 - q) ** (n - j); } } near(C, 100 * a - K * b / R ** n, 1e-9);
});

import * as LT from '../js/viz/lucas-tree-ccapm.js';
test('Quyền chọn kiểu Mỹ trong mô hình nhị thức: mua không bao giờ thực hiện sớm, bán thì có', () => {
  const am = (S, K, u, l, R, n, sgn, early) => { const q = (R - l) / (u - l), pay = x => Math.max(sgn * (x - K), 0), go = (x, j) => { const c = j ? (q * go(x * u, j - 1) + (1 - q) * go(x * l, j - 1)) / R : pay(x); return early ? Math.max(c, pay(x)) : c; }; return go(S, n); };
  for (const S of [2, 5, 8, 20]) for (const R of [1, 1.05, 1.25]) { near(am(S, 5, 2, 0.5, R, 6, 1, true), am(S, 5, 2, 0.5, R, 6, 1, false), 1e-12); assert.ok(am(S, 5, 2, 0.5, R, 6, 1, false) >= S - 5 * R ** -6 - 1e-12); }
  assert.ok(am(0.1, 5, 2, 0.5, 1.05, 3, -1, true) > am(0.1, 5, 2, 0.5, 1.05, 3, -1, false) + 0.1);
});

test('Cây Lucas: mômen bằng tích phân khác, hàm giá Markov, thảm họa, hai câu đố, lợi ích đệ quy', () => {
  for (const [sig, nu] of [[2, 0.035], [10, 0.06]]) { const r = LT.solve(null, sig, nu, 0.1); near(r.rf, -Math.log(0.97 * gauss(x => Math.exp(-sig * x), 0.0175, nu)), 1e-8); near(r.premium, sig * nu * nu, 1e-8); near(r.formula, r.premium, 1e-8); near(LT.solve('covariance', sig, nu, 0).premium, 0, 1e-12); }
  // Thảm họa: phần bù từ E[R] − Rf = −Rf Cov(m, R), tính bằng tích phân trực tiếp
  const E = f => 0.983 * gauss(x => f(Math.exp(x)), 0.0175, 0.035) + 0.017 * gauss(x => f(0.65 * Math.exp(x)), 0.0175, 0.035), m = g => 0.97 * g ** -4, pr = E(g => m(g) * g), Em = E(m), ER = E(g => g) / pr, cov = E(g => (m(g) - Em) * (g / pr - ER)), r = LT.solve('lognormal', 4, 0.035, 0.017);
  near(ER - 1 / Em, -cov / Em, 1e-9); near(r.premium, Math.log(ER * Em), 1e-8); near(r.premium, 0.030, 5e-4); near(r.rf, 0.015, 5e-4); near(LT.solve(null, 4, 0.035, 0).rf, 0.091, 5e-4); assert.ok(r.premium > r.formula + 0.01);
  for (const p of [1e-3, 1e-4]) assert.ok(Math.abs(LT.solve('lognormal', 4, 0.035, p).premium - 4 * 0.035 ** 2 - p * 0.35 * (0.65 ** -4 - 1)) < 20 * p * p);
  near(Math.log(0.992 * (0.98 + 0.02 * 0.6 ** -4) / (0.98 + 0.02 * 0.6 ** -3)), 0.048, 1e-3); near(4 * 0.0196 * Math.log(0.6) ** 2, 0.0205, 1e-4);
  // Bài 1: lặp phương trình giá
  let p = [0, 0]; for (let i = 0; i < 2000; i++) { const e = 0.48 * ((p[0] + 1) + (p[1] + 2) / 4); p = [e, 4 * e]; } near(p[0], 18, 1e-6); near(p[1], 72, 1e-6); near(1 / (0.96 * 0.625), 1.67, 5e-3); near(1 / (0.96 * 0.625 * 4), 0.42, 5e-3);
  const nu2 = 0.001225, s = Math.log(1.0698 / 1.008) / nu2; near(s, 48.6, 0.1); near(Math.log(0.97) - (s - 1) * 0.0175 + (s - 1) ** 2 * nu2 / 2, 0.52, 0.01); near(root(q => Math.sqrt(Math.exp(q * q * nu2) - 1) - 6.18 / 16.67, 0, 50), 10.3, 0.06);
  // Bài 3: giải đệ quy bằng tích phân, m = β G^(−1/ψ) (V'/ℰ)^(1/ψ − γ)
  for (const [g, psi, want] of [[10, 1.5, 0.032], [10, 0.1, 0.144]]) { const H = gauss(x => Math.exp((1 - g) * x), 0.0175, 0.035) ** (1 / (1 - g)), M = x => 0.97 * Math.exp(-x / psi) * (Math.exp(x) / H) ** (1 / psi - g), rf = -Math.log(gauss(M, 0.0175, 0.035)); near(rf, want, 5e-4); near(rf, -Math.log(0.97) + 0.0175 / psi - nu2 / 2 * (g * (1 + 1 / psi) - 1 / psi), 1e-8); near(Math.log(gauss(Math.exp, 0.0175, 0.035) / gauss(x => M(x) * Math.exp(x), 0.0175, 0.035)) - rf, g * nu2, 1e-8); }
  // Lệch khỏi giá cân bằng thì hộ có lời: bán mãi mãi một phần cây khi giá cao hơn giá trị cơ bản
  const gain = P => { const d = 0.001, u = c => -1 / c; let t = u(1 + d * P) - u(1); const g = 1.02; for (let j = 1; j < 3000; j++) t += 0.95 ** j * (u((1 - d) * g ** j) - u(g ** j)); return t; }, k = 0.95 / 1.02, fair = k / (1 - k); assert.ok(gain(1.1 * fair) > 0 && gain(fair) < 0);
});

import * as MV from '../js/viz/mean-variance-capm.js';
test('CAPM: danh mục tiếp xúc bằng vét, beta, CARA bằng số, đuôi dày, alpha, zero-beta', () => {
  const R = 1.02; let best = [0, 0]; for (let x = 0; x <= 1; x += 1e-4) { const q = MV.stats([x, 1 - x], R).sharpe; if (q > best[0]) best = [q, x]; } near(best[1], 0.6, 1e-3); near(best[0], 0.5, 1e-6);
  let v = [9, 0]; for (let x = 0; x <= 1; x += 1e-4) { const q = MV.stats([x, 1 - x], R).sd; if (q < v[0]) v = [q, x]; } near(v[1], 0.8, 1e-3);
  for (const a of [4, 10]) for (const rf of [1, 1.02, 1.035]) { const r = MV.model({ k: null, a, rf, q: 0.04, g: 0.5 }); near(r.hold[0], (1.05 - rf) / a / 0.01, 1e-6); near(r.hold[1], (1.1 - rf) / a / 0.04, 1e-6); near(r.inv.sharpe, r.best, 1e-9); near(r.alpha[0], 0, 1e-8); near(r.alpha[1], 0, 1e-8); }
  const m = MV.model({ k: 'market', a: 5, rf: R, q: 0.04, g: 0.5 }); near(m.alpha[0], 0.008); near(m.alpha[1], -0.008); near(m.b.beta[0], 0.4); near(m.b.beta[1], 1.6); near(m.b.m - R, 0.055);
  for (const q of [0.02, 0.04, 0.1, 0.2]) { const d = MV.shock('normal', q); near(d.reduce((t, [z, p]) => t + p, 0), 1); near(d.reduce((t, [z, p]) => t + p * z, 0), 0); near(d.reduce((t, [z, p]) => t + p * z * z, 0), 1); for (const a of [4, 12]) for (const rf of [1, 1.035]) { const r = MV.model({ k: 'normal', a, rf, q, g: 0.5 }), U = w => -d.reduce((t, [z, p]) => t + p * Math.exp(-a * w * (1.1 - rf + 0.2 * z)), 0); assert.ok(U(r.hold[1]) >= Math.max(U(r.hold[1] + 0.01), U(r.hold[1] - 0.01))); assert.ok(r.hold[1] < (1.1 - rf) / a / 0.04 && r.alpha[1] > 1e-6 && r.inv.sharpe < r.best - 1e-6); } }
  const h = MV.stats([0.8, 0.2], R); near(h.beta[0], 1); near(h.beta[1], 1); near(2 - 0.5 * 9, -2.5); near(0.9 + 1.1, 2); near(0.9 + 12.1 - 4, 9); near((10 - 0.1) / 1.02, 9.71, 5e-3); near(Math.sqrt(0.26), 0.51, 1e-3);
  // Biên ba tài sản: so công thức với danh mục nhiễu, và zero-beta
  const S = [[0.02, 0.006, 0.004], [0.006, 0.05, 0.01], [0.004, 0.01, 0.09]], mu = [1.04, 1.08, 1.13], mv = (M, x) => M.map(q => dot(q, x)), sol = b => { let x = [0, 0, 0]; for (let i = 0; i < 400; i++) for (let j = 0; j < 3; j++) x[j] = (b[j] - dot(S[j], x) + S[j][j] * x[j]) / S[j][j]; return x; };
  const i1 = sol([1, 1, 1]), im = sol(mu), A = dot([1, 1, 1], i1), B = dot([1, 1, 1], im), C = dot(mu, im), D = A * C - B * B, w = t => i1.map((x, j) => ((C - B * t) * x + (A * t - B) * im[j]) / D), eta = [mu[1] - mu[2], mu[2] - mu[0], mu[0] - mu[1]];
  for (const t of [1.03, 1.1]) { const x = w(t), V = y => dot(y, mv(S, y)); near(x[0] + x[1] + x[2], 1, 1e-9); near(dot(mu, x), t, 1e-9); near(V(x), (A * t * t - 2 * B * t + C) / D, 1e-9); for (const e of [-0.5, 0.5]) assert.ok(V(x.map((q, j) => q + e * eta[j])) > V(x)); const mz = (B * t - C) / (A * t - B); mv(S, x).forEach((c, j) => near(mu[j], mz + c / V(x) * (t - mz), 1e-8)); }
});

import * as RB from '../js/viz/rational-bubbles.js';
test('Bong bóng: lặp thẳng hệ (k, b), phúc lợi, xác suất vỡ bằng tối ưu danh mục, đất, số trong bài tập', () => {
  const n = 1 / 3, b = 0.8, run = (a, x0, T) => { const g = b * (1 - a) / (1 + b); let k = 0.1, B = x0 * k ** a; const o = []; for (let t = 0; t < T; t++) { o.push([k, B]); const k1 = (g * k ** a - B) / (1 + n); if (k1 <= 0) break; B = B * a * k1 ** (a - 1) / (1 + n); k = k1; } return o; };
  for (const [a, x0] of [[0.25, 0.04], [0.25, 0.08], [0.2, 0.1]]) { const o = run(a, x0, 12), z = run(a, 0, 12), p = RB.path(a, x0, 11); p.forEach(([x, k], t) => { near(o[t][1] / o[t][0] ** a, x, 1e-9); near(o[t][0] / z[t][0], k, 1e-9); }); }
  near(RB.gam(0.25), 1 / 3); near(RB.gam(0.4), 0.2667, 1e-4); const q = RB.path(0.25, 0.1, 50).map(v => v[0]); [0.1, 0.107, 0.118, 0.138, 0.176, 0.28, 1.31].forEach((v, i) => near(q[i], v, 2e-3)); assert.equal(q.length, 7);
  const r = RB.path(0.4, 0.02, 50).map(v => v[0]); [0.02, 0.032, 0.055, 0.105, 0.26].forEach((v, i) => near(r[i], v, 1e-3)); assert.equal(r.length, 6);
  // Mọi thế hệ khá hơn ở x*: tính tiêu dùng trực tiếp
  for (const a of [0.18, 0.25, 0.3]) { const g = RB.gam(a), o = run(a, g - a, 14), z = run(a, 0, 14), U = (v, t) => { const w = (1 - a) * v[t][0] ** a, s = b / (1 + b) * w; return Math.log(w - s) + b * Math.log(s * a * v[t + 1][0] ** (a - 1)); }; for (let t = 0; t < 12; t++) assert.ok(U(o, t) > U(z, t)); near(U(o, 12) - U(z, 12), Math.log(g / a) * (1 + b) * (g - a) / (1 - a), 1e-2); }
  // Với mọi x₀ trong (0, x*] mọi thế hệ đều khá hơn; cận dưới D_t ≥ α^t D_0
  for (const a of [0.1, 0.18, 0.25, 0.29]) for (const f of [0.1, 0.5, 0.9, 1]) { const g = RB.gam(a), o = run(a, f * (g - a), 10), z = run(a, 0, 10), del = o.map((v, t) => Math.log(v[0] / z[t][0])), D0 = -g * del[1]; for (let t = 0; t < 8; t++) { const d = a * del[t] - g * del[t + 1]; assert.ok(d > 0 && d >= a ** t * D0 - 1e-12); } }
  // Mô phỏng: khi x₀ > x* hoặc γ < α đường đi luôn hỏng trong 400 kỳ
  for (let a = 0.18; a < 0.295; a += 0.01) for (const f of [1.05, 1.2]) assert.ok(RB.path(a, f * (RB.gam(a) - a), 400).at(-1)[0] >= RB.gam(a));
  for (let a = 0.32; a < 0.455; a += 0.01) assert.ok(RB.path(a, 0.005 * RB.gam(a), 400).at(-1)[0] >= RB.gam(a));
  // Bong bóng dễ vỡ: tỷ trọng tối ưu bằng vét, cân bằng dừng x = qγ − α
  for (const Q of [0.8, 0.9]) { const g = 1 / 3, x = Q * g - 0.25, ratio = (g - x) / 0.25; let m = [-1e9, 0]; for (let w = 1e-4; w < 1; w += 1e-4) { const u = Q * Math.log(1 - w + ratio * w) + (1 - Q) * Math.log(1 - w); if (u > m[0]) m = [u, w]; } near(m[1], x / g, 2e-4); } near(0.9 / 3 - 0.25, 0.05);
  // Đất: nghiệm dừng, R > 1 + n, giá trị cơ bản, giới hạn
  for (const c of [0.1, 0.01, 1e-5]) { const g = b * (0.75 - c) / 1.8, z = root(v => (v + c) * (g - v) - 0.25 * v, 0, g), R = 0.25 / (g - z); assert.ok(R > 1); let f = 0; if (c > 1e-3) { for (let j = 1; j < 1e4; j++) f += c * R ** -j; near(f, z, 1e-9); } else near(z, 1 / 12, 1e-3); }
  near(10 * (1.05 / 0.9) ** 10, 46.7, 0.05); near(0.9 ** 10, 0.349, 1e-3); near(10 * 1.05 ** 10, 16.3, 0.02); near(0.75 ** (4 / 3), 0.68, 2e-3); near(100 - 1.05 ** 95, -3, 0.1);
});

test('Mehra–Prescott: tăng trưởng Markov, p = w·d là giá trị cơ bản và phần bù nhỏ', () => {
  const be = 0.95, sg = 4, G = [1.0540, 0.9820], Q = [[0.43, 0.57], [0.57, 0.43]], I = [0, 1];
  let w = [0, 0]; for (let i = 0; i < 4000; i++) w = I.map(i => be * I.reduce((t, j) => t + Q[i][j] * G[j] ** (1 - sg) * (1 + w[j]), 0));
  // Cộng thẳng E Σ β^j u'(d_j) d_j / (u'(d) d) theo phân phối của trạng thái
  for (const i of I) { let v = i ? [0, 1] : [1, 0], f = 0; for (let n = 0; n < 2000; n++) { v = I.map(j => be * G[j] ** (1 - sg) * (v[0] * Q[0][j] + v[1] * Q[1][j])); f += v[0] + v[1]; } near(f, w[i], 1e-8); }
  // Nghiệm thỏa phương trình giá E[m R] = 1; phần bù bình quân dương và dưới 1 điểm
  let prem = 0; for (const i of I) { const m = j => be * G[j] ** -sg, R = j => G[j] * (1 + w[j]) / w[i], E = f => I.reduce((t, j) => t + Q[i][j] * f(j), 0); near(E(j => m(j) * R(j)), 1, 1e-9); prem += (E(R) - 1 / E(m)) / 2; } assert.ok(prem > 0 && prem < 0.01);
});
