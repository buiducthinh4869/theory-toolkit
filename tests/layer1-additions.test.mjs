// Kiểm tra số trong 10 thẻ thêm vào Tầng 1 (giải tích nhiều biến, xác suất, đối ngẫu lồi, giải tích hàm, Kolmogorov tiến).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as MD from '../js/viz/multivariable-derivative.js';
import * as FR from '../js/viz/fubini-radon-nikodym.js';
import * as GB from '../js/viz/gaussian-bayes.js';
import * as CL from '../js/viz/multivariate-clt.js';
import * as SE from '../js/viz/stationary-ergodic.js';
import * as MG from '../js/viz/markov-general.js';
import * as CC from '../js/viz/convex-conjugate.js';
import * as HP from '../js/viz/hilbert-projection.js';
import * as HB from '../js/viz/hahn-banach-dual.js';
import * as KF from '../js/viz/kolmogorov-forward.js';
import { normal, rng } from '../js/core/simple.js';

const near = (a, b, e = 1e-6, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} ≠ ${b}`);
const int = (f, a, b, n = 20000) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h); return s * h; };
const d1 = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h), d2 = (f, x, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);

test('Đạo hàm nhiều biến: hướng, Leibniz hỏng, lương bảo lưu', () => {
  for (const a of [0.3, 0.8, 2, 4]) for (const [bad, f] of [[false, MD.smooth], [true, MD.rough]]) near(d1(t => f(t * Math.cos(a), t * Math.sin(a)), 0), MD.actual(bad, a), 1e-6);
  near(MD.rough(0.2, 0.2), 0.1);
  const I = t => int(x => t ** 3 / x ** 2 * Math.exp(-t * t / x), 0, 1, 400000); near(I(0.5), 0.5 * Math.exp(-0.25), 1e-5); near(I(0.05) / 0.05, 1, 0.01);
  const solve = (b, l, r = 0.05) => { let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const R = (lo + hi) / 2; if (R - b - l / r * (1 - R) ** 2 / 2 < 0) lo = R; else hi = R; } return lo; };   // lương đều trên [0, 1]
  const R = solve(0.2, 0.1); near(d1(b => solve(b, 0.1), 0.2, 1e-4), 0.05 / (0.05 + 0.1 * (1 - R)), 1e-5); near(d1(l => solve(0.2, l), 0.1, 1e-4), (1 - R) ** 2 / 2 / (0.05 + 0.1 * (1 - R)), 1e-5);
});
test('Fubini và Radon–Nikodym: hai thứ tự, đổi trọng số, phần bù rủi ro', () => {
  let r = 0, c = 0; for (let m = 1; m < 40; m++) for (let n = 1; n < 40; n++) { r += 2 ** -m * 3 ** -n; } near(r, 0.5, 1e-9); near(FR.rows(false, 30), 0.5, 1e-8); near(FR.cols(false, 30), 0.5, 1e-8);
  near(FR.mean(() => 1, 1.3), 1, 1e-6); near(FR.mean(x => x, 1.3), 1.3, 1e-6); near(FR.mean(x => x * x, 1.3), 1 + 1.69, 1e-6);
  near(int(t => 1 - t ** 5, 0, 1), 5 / 6, 1e-6);
  const g = 0.02, s = 0.3, gam = 2, b = 0.96, E = f => int(x => f(x) * Math.exp(-((x - g) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI)), g - 4, g + 4);
  const m = x => b * Math.exp(-gam * x), Rf = 1 / E(m), p = E(x => m(x) * Math.exp(x)); near(Math.log(E(Math.exp) / p) - Math.log(Rf), gam * s * s, 1e-6); near(E(x => m(x) * x) / E(m), g - gam * s * s, 1e-6);
});
test('Cập nhật Bayes: phương sai, tương quan, Kalman', () => {
  // độ chính xác của n tín hiệu tương quan c: 1ᵀΣ⁻¹1, kiểm bằng n = 2
  const t = 1.7, c = 0.5, v = 1 / t; near(1 / GB.trueVar(2, t, c) - 1, 2 * (v - c * v) / (v * v * (1 - c * c)), 1e-9); near(GB.trueVar(5, t, 0), GB.claimed(5, t)); assert.ok(GB.trueVar(20, t, c) > GB.claimed(20, t));
  const q = (th, s) => Math.exp(-t * (s - th) ** 2 / 2); near(GB.twoPoint(0.7, t), (q(1, 0.7) - q(-1, 0.7)) / (q(1, 0.7) + q(-1, 0.7)));
  let p = 9; for (let i = 0; i < 60; i++) p = p * 2 / (p + 2) + 1; near(p, 2, 1e-9);
  near(1 / (1 / 4 + 1), 0.8);
});
test('Giới hạn trung tâm nhiều chiều: hiệp phương sai của đám mây, hai cách phá', () => {
  const p = CL.cloud(null, 100), e = f => p.reduce((s, x) => s + f(x), 0) / p.length; near(e(x => x[0] * x[1]), 0.6, 0.2); assert.ok(CL.gap(p) < 0.1);
  assert.ok(CL.gap(CL.cloud('moment', 100)) > 0.25); assert.ok(CL.cloud('joint', 7).every(x => Math.abs(x[0] + x[1]) < 1e-12)); near(CL.Phi(1.96, 1), 0.975, 1e-4);
  near(1 / 16 + 4 / 64, 1 / 8);
});
test('Chuỗi dừng: AR(1), phương sai dài hạn, AR(2)', () => {
  const m = k => SE.paths(k, 0.6).map(q => q.m[SE.T - 1][1]); assert.ok(m(null).every(v => Math.abs(v) < 0.5)); m('ergodic').forEach((v, i) => near(v, SE.LEVEL[i], 0.5));
  near(Math.log(0.5) / Math.log(0.8), 3.106, 1e-3); let s = 1; for (let j = 1; j < 2000; j++) s += 2 * 0.9 ** j; near(s, 19, 1e-6);
  const r = rng(3), y = [0, 0]; for (let t = 2; t < 300000; t++) y.push(1.2 * y[t - 1] - 0.5 * y[t - 2] + normal(r)); const g = j => { let a = 0; for (let t = j; t < y.length; t++) a += y[t] * y[t - j]; return a / (y.length - j); };
  near(g(1) / g(0), 0.8, 0.01); near(g(2) / g(0), 0.46, 0.015); near(2 * Math.PI / Math.acos(0.6 / Math.SQRT1_2), 11.27, 0.02);
});
test('Markov liên tục: hội tụ, bẫy nghèo, trôi ra vô hạn, bài tập 2', () => {
  const ok = MG.run(null), mix = MG.run('mix'), out = MG.run('compact'), sum = v => v.reduce((a, b) => a + b, 0);
  for (const R of [ok, mix]) for (const pair of R) for (const v of pair) near(sum(v), 1, 1e-9);
  assert.ok(MG.tv(...ok[20]) < 1e-3); for (let t = 1; t <= 20; t++) assert.ok(MG.tv(...ok[t]) <= MG.tv(...ok[t - 1]) + 1e-12);
  near(MG.tv(...mix[20]), 1, 1e-12); assert.ok(sum(out[20][0].slice(0, MG.N)) < 1e-3); near(sum(out[20][0]), 1, 1e-6);
  const r = rng(1), n = 20000; let below = 0; for (let i = 0; i < n; i++) { let x = 0; for (let t = 0; t < 30; t++) x = x / 2 + (r() < 0.5 ? 0.5 : 0); below += x < 0.3; } near(below / n, 0.3, 0.015);
});
test('Hàm liên hợp: f*, f**, Hotelling, logit', () => {
  const xs = Array.from({ length: 30001 }, (_, i) => i / 10000);
  for (const bad of [false, true]) for (const p of [0.4, 0.9, 1.3, 2.2]) near(CC.profit(bad, p), Math.max(...xs.map(x => p * x - CC.cost(bad, x))), 1e-6);
  const ps = Array.from({ length: 6001 }, (_, i) => i / 1000 - 1); for (const bad of [false, true]) for (const x of [0.4, 1, 1.7]) near(CC.hull(bad, x), Math.max(...ps.map(p => p * x - Math.max(0, CC.profit(bad, p)))), 1e-4);
  for (const p of [0.5, 1.4]) near(d1(q => CC.profit(false, q), p), CC.supply(false, p), 1e-6); near(CC.cost(true, 1.5) / 1.5, CC.P0, 1e-12);
  const c = (w, v, q) => 2 * q * Math.sqrt(w * v); near(d1(w => c(w, 3, 2), 1.5), 2 * Math.sqrt(3 / 1.5), 1e-6);
  const u = [0.3, 1.1, -0.4], S = u.reduce((a, b) => a + Math.exp(b), 0), pi = u.map(v => Math.exp(v) / S); near(pi.reduce((a, q, i) => a + q * u[i] - q * Math.log(q), 0), Math.log(S), 1e-12);
});
test('Phép chiếu trong L²: vuông góc, bài tập 1 và 2', () => {
  for (const n of [1, 4, 9]) for (let k = 0; k <= n; k++) near(HP.inner(n, k), 0, 1e-3); for (let n = 1; n <= HP.NMAX; n++) assert.ok(HP.dist(n) <= HP.dist(n - 1) + 1e-12); assert.ok(HP.dist(HP.NMAX) > 0);
  near(int(x => (x * x - x + 1 / 6) ** 2, 0, 1), 1 / 180, 1e-8); near(0.5 * (0.8 + 1), 0.9); near(0.5 * 2 * 0.8, 0.8);
});
test('Đối ngẫu: giá trong ℓ¹ cộng lại thành giá trị', () => { let s = 0; for (let t = 0; t <= 12; t++) s += HB.price(null, t, 0.85); near(s, HB.cut(null, 12, 0.85), 1e-12); near(HB.cut(null, 400, 0.85), 1, 1e-12); assert.equal(HB.cut('dual', 40, 0.85), 0); });
test('Kolmogorov tiến: mật độ thỏa phương trình, thất nghiệp, Pareto', () => {
  for (const k of [0, 0.7]) for (const [x, t] of [[0.5, 0.8], [1.6, 2]]) near(d1(q => KF.dens(x, q, k), t), d1(y => k * y * KF.dens(y, t, k), x) + 0.5 * d2(y => KF.dens(y, t, k), x), 1e-5);
  near(int(x => KF.stat(x, 0.7), -12, 12), 1, 1e-6); near(int(x => x * x * KF.stat(x, 0.7), -12, 12), 1 / 1.4, 1e-6); near(KF.dens(0.4, 40, 0.7), KF.stat(0.4, 0.7), 1e-6);
  near(d1(t => KF.u(t, 1, false), 0.6), KF.DEL * (1 - KF.u(0.6, 1, false)) - KF.FIND * KF.u(0.6, 1, false), 1e-6);
  near(0.02 / 0.4, 0.05); near(Math.log(2) / 0.4, 1.733, 1e-3); const z = Math.sqrt(10) - 2; near(0.005 * z * z + 0.02 * z - 0.03, 0, 1e-12); near(0.01 ** (1 - 1 / z), 0.526, 1e-3); near(0.01 ** (1 / 3), 0.2154, 1e-3);
});
test('Chữ nghiêng: có công thức bên trong, và không thẻ nào còn lộ dấu sao', async () => {
  const { tokenize } = await import('../js/core/render.js'), { readdirSync, readFileSync } = await import('node:fs'), dir = new URL('../data/cards/', import.meta.url);
  assert.deepEqual(tokenize('*$x^*$ đóng.* Rồi $f^*$').map(t => t.type), ['em', 'text', 'inline']);
  const strings = v => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
  const plain = s => tokenize(s).flatMap(t => (t.type === 'text' ? [t.value] : t.type === 'bold' || t.type === 'em' ? plain(t.value) : []));
  for (const f of readdirSync(dir)) for (const s of strings(JSON.parse(readFileSync(new URL(f, dir))))) for (const p of s.split(/\n\s*\n/)) for (const t of plain(p)) assert.ok(!t.includes('*'), `${f}: ${t}`);
});
