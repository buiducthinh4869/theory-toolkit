// Kiểm tra số trong các thẻ của module 1.0, 1.9, 1.10 và các thẻ thêm vào 1.2, 1.4, 1.6, 1.7.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Q from '../js/viz/quantifiers-proof.js';
import * as TM from '../js/viz/taylor-mvt.js';
import * as HF from '../js/viz/homogeneous-functions.js';
import * as RN from '../js/viz/rank-nullity.js';
import * as EG from '../js/viz/eigen-diagonalization.js';
import * as SP from '../js/viz/spectral-theorem.js';
import * as PR from '../js/viz/projection-ols.js';
import * as PF from '../js/viz/perron-frobenius.js';
import * as PM from '../js/viz/probability-measure.js';
import * as IC from '../js/viz/integral-convergence.js';
import * as CE from '../js/viz/conditional-expectation.js';
import * as LC from '../js/viz/lln-clt.js';
import * as MC from '../js/viz/markov-chains.js';
import * as MG from '../js/viz/martingales.js';
import * as SD from '../js/viz/stochastic-dominance.js';
import * as SB from '../js/viz/stochastic-bellman.js';
import * as VD from '../js/viz/value-differentiability.js';
import * as HJ from '../js/viz/hjb.js';
import * as IT from '../js/viz/ito-brownian.js';
import * as LP from '../js/viz/lp-duality.js';
import * as CN from '../js/viz/connectedness.js';
import * as AS from '../js/viz/arzela-schauder.js';

const near = (a, b, e = 1e-6, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} ≠ ${b}`);
const d1 = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const int = (f, a, b, n = 20000) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h); return s * h; };
const mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
const T = A => A[0].map((_, j) => A.map(r => r[j]));
const mv = (A, x) => A.map(r => r.reduce((s, v, i) => s + v * x[i], 0));
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const inv2 = ([[a, b], [c, d]]) => { const D = a * d - b * c; return [[d / D, -b / D], [-c / D, a / D]]; };

test('Lượng từ: n² − n + 41, tổng cấp số nhân, hội tụ không đều', () => {
  const prime = n => { for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return n > 1; };
  for (let n = 1; n <= 40; n++) assert.ok(prime(n * n - n + 41)); assert.ok(!prime(41 * 41 - 41 + 41));
  let s = 0; for (let t = 0; t < 7; t++) s += 0.9 ** t; near(s, (1 - 0.9 ** 7) / 0.1); near((2 ** (-1 / 9)) ** 9, 0.5);
  assert.deepEqual([Q.fallen(20, true, 0), Q.fallen(20, true, 9), Q.fallen(20, false, 0)], [20, 9, 0]);
});
test('Taylor: ξ của mô phỏng, ln, cận sai số', () => {
  for (const b of [0, 1, 2.4]) { const m = (TM.f(b) - TM.f(-1.8)) / (b + 1.8), x = TM.xis(-1.8, b); assert.ok(x.length); for (const v of x) near(d1(TM.f, v), m, 1e-6); }
  near(1 / (Math.E - 1), (Math.log(Math.E) - 0) / (Math.E - 1)); near(0.08 - Math.log(1.08), 0.0030, 5e-5); assert.ok(0.08 - Math.log(1.08) <= 0.0032);
  for (let n = 0; n <= 6; n++) { const e = Math.exp(1.5) - TM.taylor(n, 1.5); assert.ok(e > 0 && e <= TM.bound(n, 1.5)); }
});
test('Hàm thuần nhất: Euler, MRTS dọc tia, F_KL', () => {
  const F = (K, l, m) => HF.F0(K, l, 0.4, 0.8, m), g = (K, l, m) => K * d1(k => F(k, l, m), K) + l * d1(x => F(K, x, m), l);
  near(g(2, 3, 0), 1.2 * F(2, 3, 0), 1e-6); near(g(2, 3, 0.5), HF.euler(2, 3, 0.4, 0.8, 0.5), 1e-6); near(HF.mrts(2, 1, 0.4, 0.8), HF.mrts(6, 3, 0.4, 0.8)); assert.ok(Math.abs(HF.mrts(2, 1, 0.4, 0.8, 0.5) - HF.mrts(6, 3, 0.4, 0.8, 0.5)) > 0.1);
  const f = k => k ** 0.3, G = (K, l) => l * f(K / l), h = 1e-3, K = 2, l = 1.5, k = K / l; near((G(K + h, l + h) - G(K + h, l - h) - G(K - h, l + h) + G(K - h, l - h)) / (4 * h * h), -k * (0.3 * -0.7 * k ** -1.7) / l, 1e-4);
  const phi = s => (s > 0 ? 2 * s : s), H = (x, y) => phi(x - y); assert.ok(H(1.5, 1.5) < 0.5 * H(2, 1) + 0.5 * H(1, 2)); near(H(4, 2), 2 * H(2, 1));
});
test('Hạng: hạt nhân, thị trường đầy đủ, mô phỏng', () => {
  const A = [[1, 2, 3], [2, 4, 6], [1, 1, 1]]; assert.deepEqual(mv(A, [1, -2, 1]), [0, 0, 0]); assert.deepEqual(mv(T(A), [2, -1, 0]), [0, 0, 0]);
  const R = [[1, 3, 1], [1, 2, 0], [1, 1, 0]]; assert.deepEqual(mv(R, [-1, 1, -2]), [0, 1, 0]);
  for (const s of [-1, 0, 2]) assert.deepEqual(mv([[2, 4], [1, 2]], [3 - 2 * s, s]), [6, 3]);
  const c = RN.second({ th: 2 }), x = RN.solve([2, 1], c, [1, 2]); near(2 * x[0] + c[0] * x[1], 1); near(x[0] + c[1] * x[1], 2); assert.equal(RN.solve([2, 1], [-1, -0.5], [3, 1.5]), null);
});
test('Trị riêng: phân rã, Leontief, Jordan', () => {
  let x = [1, 0]; const A = [[0.8, 0.3], [0.2, 0.7]]; for (let t = 1; t <= 6; t++) { x = mv(A, x); near(x[0], 0.6 + 0.4 * 0.5 ** t); }
  const L = [[0.2, 0.4], [0.3, 0.1]], y = mv(inv2([[0.8, -0.4], [-0.3, 0.9]]), [10, 20]); near(y[0], 17 / 0.6); near(y[1], 19 / 0.6); let s = [0, 0], d = [10, 20]; for (let i = 0; i < 80; i++) { s = s.map((v, j) => v + d[j]); d = mv(L, d); } near(s[0], y[0]);
  const M = EG.matrix({ l1: 0.9, l2: 0.5 }); near(mv(M, [2, 1])[0], 1.8); near(mv(M, [-1, 1])[1], 0.5); near(mv(M, [-1, 1])[0], -0.5);
  const t = -1 / Math.log(0.9); near(t, 9.5, 0.02); near(t * 0.9 ** (t - 1), 3.9, 0.05); near(inv2([[1 - 1.05, 0], [0, 0.5]])[0][0], -20, 1e-9);
  near(SP.eig(0.5, 2, 0.5, 0.5)[0], 1.5);
});
test('Phổ: cực đại dạng toàn phương, căn, tương quan đều', () => {
  for (const b of [-1.2, 0.3, 1]) { const [l1, l2] = SP.eig(2, b, b, 1), v = Array.from({ length: 4001 }, (_, i) => SP.quad({ b, c: b }, Math.PI * i / 4000)); near(Math.max(...v), l1, 1e-5); near(Math.min(...v), l2, 1e-5); for (const l of [l1, l2]) { const a = SP.angle({ b }, l), w = mv([[2, b], [b, 1]], [Math.cos(a), Math.sin(a)]); near(w[0], l * Math.cos(a)); near(w[1], l * Math.sin(a)); } }
  near(Math.max(...Array.from({ length: 4001 }, (_, i) => SP.quad({ b: 1, c: 0 }, Math.PI * i / 4000))), (3 + Math.SQRT2) / 2, 1e-5);
  const r = Math.sqrt(3), B = [[(r + 1) / 2, (r - 1) / 2], [(r - 1) / 2, (r + 1) / 2]], S = mul(B, B); near(S[0][0], 2); near(S[0][1], 1);
});
test('Phép chiếu: OLS, FWL, phép chiếu xiên', () => {
  const x = [1, 2, 3], y = [1, 2, 2], e = y.map((v, i) => v - 2 / 3 - x[i] / 2); near(dot(e, [1, 1, 1]), 0); near(dot(e, x), 0);
  const P = PR.proj(0.5), u = [Math.cos(0.5), Math.sin(0.5)]; near(dot([1.2 - P.hat[0], 2.6 - P.hat[1]], u), 0); for (const b of [0, 1, 2, 3]) assert.ok(PR.dist([b * u[0], b * u[1]]) >= PR.dist(P.hat)); assert.ok(PR.dist(PR.proj(0.5, -0.6).hat) > PR.dist(P.hat) + 0.1);
  // FWL và biến bị bỏ sót với dữ liệu cố định
  const x1 = [1, 1, 1, 1, 1], z = [1, 3, 2, 5, 4], w = [2, 1, 4, 3, 7], Y = [3, 1, 4, 1, 5], dm = v => { const m = v.reduce((a, b) => a + b) / 5; return v.map(a => a - m); }, a = dm(z), b = dm(w), c = dm(Y);
  const G = inv2([[dot(a, a), dot(a, b)], [dot(a, b), dot(b, b)]]), be = mv(G, [dot(a, c), dot(b, c)]), res = b.map((v, i) => v - dot(a, b) / dot(a, a) * a[i]); near(dot(res, Y) / dot(res, res), be[1]); near(dot(a, c) / dot(a, a), be[0] + dot(a, b) / dot(a, a) * be[1]); assert.equal(x1.length, 5);
});
test('Perron–Frobenius', () => {
  for (const a of [0.2, 2, 4]) { const { r, x } = PF.perron(a), y = mv([[1, a], [3, 2]], x); near(y[0], r * x[0]); near(y[1], r * x[1]); assert.ok(r >= Math.min(1 + a, 5) - 1e-9 && r <= Math.max(1 + a, 5) + 1e-9); }
  near(PF.perron(2).r, 4); near(PF.perron(2).x[0], 0.4); const o = PF.orbit([[1, 2], [3, 2]], [1, 0], 40).at(-1); near(o[0] / o[1], 2 / 3); assert.ok(PF.orbit([[0, 1], [1, 0]], [1, 0], 5).at(-1)[0] === 0);
});
test('Xác suất: hàm ngược, π-hệ, Pareto', () => {
  for (let i = 1; i < 100; i++) for (const x of [0, 0.4, 1, 1.7, 2.9]) assert.equal(PM.inv(i / 100) <= x + 1e-12, i / 100 <= PM.F(x) + 1e-12); near(PM.F(1, false), 0.3); near(PM.F(1), 0.6);
  const p = [0.25, 0.25, 0.25, 0.25], q = [0, 0.5, 0, 0.5]; near(p[0] + p[1], q[0] + q[1]); near(p[1] + p[2], q[1] + q[2]); assert.notEqual(p[1], q[1]);
});
test('Hội tụ: trung bình của Xₙ, điểm số', () => {
  assert.equal(IC.mean(9, 1), 1); near(IC.mean(25, 0.5), 0.2); assert.equal(IC.mean(7, 1, -1), -1); near(int(u => u ** -0.5, 0, 1, 2e6), 2, 2e-3);
  near(int(x => (1 / 2 - x) * 2 * Math.exp(-2 * x), 0, 30, 1e5), 0, 1e-6);
  for (const th of [0.55, 1, 1.9]) for (const x of [0, 0.5, 2, 9]) assert.ok(Math.abs(1 - th * x) * Math.exp(-th * x) <= (1 + 2 * x) * Math.exp(-x / 2) + 1e-12);
});
test('Kỳ vọng có điều kiện: đẳng thức phương sai, xúc xắc', () => {
  for (const m of [1, 4, 9]) { const s = CE.stats(m); near(s.varX, s.varY + s.mse, 1e-3); near(Array.from({ length: m }, (_, j) => CE.cell(m, j) / m).reduce((a, b) => a + b), int(CE.X, 0, 1), 1e-6); }
  near(1 / 4 + 8 / 3, 35 / 12); assert.ok(CE.stats(8).mse < CE.stats(4).mse);
});
test('LLN và CLT', () => {
  const s = LC.scaled(null, 60), m = s.reduce((a, b) => a + b) / s.length; near(m, 0, 0.06); near(s.reduce((a, b) => a + b * b, 0) / s.length, 1, 0.08); near(s.filter(v => Math.abs(v) <= 1.96).length / s.length, 0.95, 0.015);
  near(LC.running(null, 400, 3).at(-1)[1], 0, 0.2); const c = LC.running('indep', 50, 3); near(c[0][1], c[49][1]);
  assert.equal(Math.ceil(0.25 / (0.0009 * 0.05)), 5556); assert.equal(Math.ceil((1.96 * 0.5 / 0.03) ** 2), 1068); near(1 + 20 * 0.1, 3);
});
test('Markov: dừng, cận Doeblin, giá trị hiện tại', () => {
  near(MC.path(0.02, 0.3, 0.9, 200).at(-1), 0.0625); near(Math.log(2) / -Math.log(0.68), 1.8, 0.01);
  const P = [[0.9, 0.1], [0.1, 0.9]], v = mv(inv2([[1 - 0.95 * 0.9, -0.095], [-0.095, 1 - 0.95 * 0.9]]), [1, 0]); near(v[0], 12.083, 1e-3); near(v[1], 7.917, 1e-3); assert.equal(P.length, 2);
  const Q3 = [[0.5, 0.3, 0.2], [0.1, 0.6, 0.3], [0.4, 0.4, 0.2]], eps = [0, 1, 2].reduce((s, j) => s + Math.min(...Q3.map(r => r[j])), 0); let a = [1, 0, 0], b = [0, 0, 1]; const step = x => mv(T(Q3), x);
  for (let t = 1; t <= 6; t++) { a = step(a); b = step(b); assert.ok(a.reduce((s, q, i) => s + Math.abs(q - b[i]), 0) <= 2 * (1 - eps) ** t + 1e-12); }
});
test('Martingale: phá sản, E τ, đồng xu lệch, dừng khi lãi 1', () => {
  const o = MG.stopped(0.5, 3, 5, 4000).at(-1); near(o[1], 3 / 8, 1e-6); near(o[0], 0, 1e-9);
  const u = MG.stopped(0.45, 5, 5, 4000).at(-1), r = (0.55 / 0.45) ** 5; near(u[1], 1 / (1 + r), 1e-6); near(u[1], 0.268, 1e-3);
  const b = MG.stopped(0.5, 1e6, 1, 400).at(-1); near(b[0], 0, 1e-9); assert.ok(b[1] > 0.95); near((2 + 1) / 4, 0.75);
  let e = 0, d = new Map([[0, 1]]); for (let t = 0; t < 3000; t++) { const n = new Map(); for (const [x, q] of d) { e += q; for (const y of [x + 1, x - 1]) if (y < 5 && y > -3) n.set(y, (n.get(y) ?? 0) + q / 2); } d = n; } near(e, 15, 1e-6);
});
test('Trội ngẫu nhiên', () => {
  for (const m of [1.3, 1.5, 2]) { for (let x = 0; x <= 3; x += 0.05) assert.ok(SD.cdf(x, m, 0.9) <= SD.cdf(x, ...SD.G) + 1e-12); assert.ok(SD.expect(SD.U.conc, m, 0.9) >= SD.expect(SD.U.conc, ...SD.G)); }
  assert.ok(SD.expect(SD.U.low, 1.3, 1.3) < SD.expect(SD.U.low, ...SD.G)); assert.ok(SD.expect(SD.U.peak, 2, 0.8) < SD.expect(SD.U.peak, ...SD.G));
  // (b) hai lần tích phân từng phần, F đều [1, 2], G đều [0, 3]
  const S = (m, w) => x => int(t => SD.cdf(t, m, w), 0, x, 2000); for (const x of [0.5, 1, 1.5, 2, 2.5, 3]) assert.ok(S(1.5, 0.5)(x) <= S(1.5, 1.5)(x) + 1e-3);
});
test('Quy hoạch động ngẫu nhiên', () => {
  const d = SB.vfi(0.9); for (let i = 1; i < d.length; i++) assert.ok(d[i] <= 0.9 * d[i - 1] + 1e-9); const g = SB.vfi(1.05); assert.ok(g[29] >= g[28] - 1e-9);
  const al = 0.35, b = 0.9, k = 0.2, z = 1.2, k1 = SB.policy(k, z, b), c = (1 - al * b) * z * k ** al; let e = 0; for (const [q, w] of [[0.8, 0.3], [1.2, 0.7]]) e += b * w * al * q * k1 ** (al - 1) / ((1 - al * b) * q * k1 ** al); near(e, 1 / c, 1e-9);
  near(SB.lagged(0.9).full, 0.2); assert.equal(SB.lagged(0.9).short, 0);
  const be = 0.95, q = 0.3, H = 5, W = be * q * H / (1 - be * (1 - q)); near(W, be * (q * H + (1 - q) * W)); assert.ok(W < H);
});
test('Đạo hàm của hàm giá trị', () => {
  for (const x of [0.25, 0.6, 1.2]) { near(d1(VD.V, x), VD.dV(x), 1e-5); near(d1(k => VD.W(k, x), x), VD.dV(x), 1e-5); near(VD.W(x, x), VD.V(x), 1e-9); for (const k of [0.9, 1.1]) assert.ok(VD.W(k * x, x) <= VD.V(k * x) + 1e-12 && VD.V(k * x) <= VD.V(x) + VD.dV(x) * (k - 1) * x); }
});
test('HJB: nghiệm log và CRRA, răng cưa, lương bảo lưu', () => {
  const r = 0.04, rho = 0.05; for (const a of [0.5, 2]) { const Vp = d1(x => HJ.V(x, r, rho), a), c = 1 / Vp; near(c, rho * a, 1e-6); near(rho * HJ.V(a, r, rho), Math.log(c) + Vp * (r * a - c), 1e-6); } for (const k of [0.02, 0.1]) assert.ok(HJ.J(k, 1, r, rho) < HJ.V(1, r, rho));
  near(HJ.J(0.08, 1.5, r, rho), int(t => Math.exp(-rho * t) * Math.log(0.08 * 1.5 * Math.exp((r - 0.08) * t)), 0, 600, 60000), 1e-3);
  const s = 2.5, k = (rho - (1 - s) * r) / s, a = 1.3, Vf = x => k ** -s * x ** (1 - s) / (1 - s), c = k * a; near(rho * Vf(a), c ** (1 - s) / (1 - s) + d1(Vf, a) * (r * a - c), 1e-3 * Math.abs(rho * Vf(a)));
  for (const n of [1, 3, 8]) { near(HJ.saw(1, n), 0, 1e-9); near(HJ.saw(-1, n), 0, 1e-9); near(Math.abs(d1(x => HJ.saw(x, n), 0.0713)), 1, 1e-4); } near(HJ.saw(0, 1), -1);
});
test('Itô: biến phân bậc hai, E|W|, GBM, Merton', () => {
  near(IT.qv(IT.brown, 2048), 1, 0.1); assert.ok(IT.qv(IT.smooth, 2048) < 0.01); const w = IT.brown, x = w.at(-1); for (const n of [16, 2048]) near(x * x, 2 * IT.integral(w, n, v => v) + IT.qv(w, n), 1e-9);
  const pdf = v => Math.exp(-v * v / 2) / Math.sqrt(2 * Math.PI); near(int(v => Math.abs(v) * pdf(v), -10, 10), Math.sqrt(2 / Math.PI), 1e-5); near(int(v => Math.exp(0.4 * v) * pdf(v), -12, 12), Math.exp(0.08), 1e-6); near(Math.exp(-0.3), 0.74, 1e-2);
  const al = 0.07, r = 0.02, s = 0.2, rho = 0.04, A = 1 / rho, h = (c, p) => Math.log(c) + A * (r + p * (al - r) - c) - A / 2 * p * p * s * s, best = h(rho, (al - r) / s ** 2); for (const dc of [-0.005, 0.005]) for (const dp of [-0.1, 0.1]) assert.ok(h(rho + dc, (al - r) / s ** 2 + dp) < best);
});
test('Đối ngẫu tuyến tính', () => {
  for (let c = 0.5; c <= 12; c += 0.5) { const [v] = LP.primal(c), [w, y] = LP.dual(c); near(v, w, 1e-9, `c=${c}`); assert.ok(y.every(q => q >= 0) && y[0] + 3 * y[2] >= c - 1e-9 && 2 * y[1] + 2 * y[2] >= 5 - 1e-9); } assert.deepEqual(LP.primal(3)[1], [2, 6]); assert.deepEqual(LP.dual(3)[1], [0, 1.5, 1]);
  const Ph = [[4, 2], [2, 1]], w = [2, 0.5]; for (const i of [0, 1]) for (const j of [0, 1]) assert.ok(w[i] + w[j] >= Ph[i][j]);
});
test('Liên thông và Arzelà–Ascoli', () => {
  for (const c of [-0.3, 0, 1.2]) near(CN.z(CN.root(CN.z, 0.4, 3, c)), c, 1e-9); assert.ok(CN.z(0.4) > 1.2 && CN.z(3) < -0.3);
  for (const n of [3, 10]) { near(AS.gap('equi', n), 0.25, 1e-3); assert.ok(AS.gap('base', n) <= 1.5 / n); } assert.ok(AS.gap('bdd', 8) === 2);
});
test('Hàm ẩn: hạng n là cần', () => { const F = (x, a) => [x[0] - a, x[1] ** 3]; for (const a of [-1, 0, 0.5]) assert.deepEqual(F([a, 0], a), [0, 0]); });
