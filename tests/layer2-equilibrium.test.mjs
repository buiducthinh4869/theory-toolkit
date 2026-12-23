// Module 2.2: số trong thẻ và hàm của mô phỏng, tính lại bằng tối ưu hoặc lưới độc lập với công thức đóng.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as WE from '../js/viz/walrasian-equilibrium.js';
import * as FW from '../js/viz/first-welfare-theorem.js';
import * as SW from '../js/viz/second-welfare-theorem.js';
import * as EX from '../js/viz/equilibrium-existence.js';
import * as SM from '../js/viz/excess-demand-smd.js';
import * as CO from '../js/viz/core-equivalence.js';
import * as AD from '../js/viz/arrow-debreu-securities.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const argmax = (f, a, b) => { for (let i = 0; i < 200; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) < f(d)) a = c; else b = d; } return (a + b) / 2; };
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
// Cầu hai hàng bằng tối ưu số: giá (p, 1), thu nhập w
const dem = (u, p, w) => { const x = argmax(t => u(t, w - p * t), 0, w / p); return [x, w - p * x]; };
const U1 = (x, y) => Math.sqrt(x) + Math.sqrt(Math.max(0, y)), U2 = (x, y) => y - (x - 1) ** 2;

test('Cân bằng Walras: cầu bằng tối ưu số, luật Walras, nền kinh tế không có cân bằng, bài tập', () => {
  for (const e of [0, 0.1, 1]) for (const p of [0.05, 0.3, 1, 1.9, 5]) {
    const a = WE.d1(p, e), b = WE.d2(p); near(a[0], dem(U1, p, p + e)[0], 1e-5); near(b[0], dem(U2, p, 2 * p + 1)[0], 1e-5);
    near(p * WE.z1(p, e) + a[1] + b[1] - 1 - e, 0, 1e-9);
  }
  for (let p = 1e-4; p < 1e4; p *= 1.05) assert.ok(WE.z1(p, 0) < 0);
  near(WE.equilibrium(0.1), 0.083, 5e-4); near(WE.equilibrium(1), Math.sqrt(6) - 2, 1e-9); assert.equal(WE.equilibrium(0), null);
  const z = p => dem((x, y) => x ** (1 / 3) * y ** (2 / 3), p, 9 * p + 3)[0] + dem((x, y) => x ** (2 / 3) * y ** (1 / 3), p, 3 * p + 9)[0] - 12;
  for (const p of [0.5, 1, 2]) near(z(p), 7 / p - 7, 1e-5);
  const g = (x, y) => (x > 0 && y > 0 ? -1 / x - 1 / y : -1e18);                 // bài 3: tăng trưởng làm nghèo đi
  for (const a of [0.5, 1, 2, 3]) { const p = root(q => dem(g, q, a * q)[0] + dem(g, q, 1)[0] - a, 1e-3, 50); near(p, 1 / a ** 2, 1e-5); near(g(...dem(g, p, a * p)), -(2 + a + 1 / a), 1e-6); }
  near(g(...dem(g, 0.25, 1)), -2.25, 1e-6); near(g(...dem(g, 1, 1)), -4, 1e-6);
});

test('Định lý thứ nhất: các nền kinh tế phản ví dụ, OLG, bài tập', () => {
  const B = x => 4 * x - x * x;
  near(argmax(x => B(x) - 2 * x, 0, 2), 1, 1e-6);                                 // cầu ở giá 2
  const g = FW.gains('ext', 0.5, 1.5); near(g[0], 0.25); near(g[1], 0.25); assert.ok(!FW.possible(null) && ['lns', 'ext', 'infinite'].every(FW.possible));
  near(argmax(x => B(x) + B(2 - x) - 2 * x, 0, 2), 0.5, 1e-6); near(B(0.5) + B(1.5) - 1 + 10, 14.5); near(2 * B(1) - 2 + 10, 14);
  const u = (a, b) => Math.log(1 + a) + Math.log(1 + b); near(argmax(a => u(a, (2 - a) / 3), 0, 2), 2, 1e-4); near(FW.gains('infinite', 1, 0)[0], 2 * Math.log(2) - Math.log(3)); near(u(2, 0), 1.0986, 1e-4); near(u(1, 1), 1.3863, 1e-4);
  near(argmax(x => x * (4 - x), 0, 4), 2, 1e-6); near(argmax(x => B(x) - 3 * x, 0, 2), 0.5, 1e-6); near(argmax(x => B(x) - x, 0, 2), 1.5, 1e-6);
});

test('Định lý thứ hai: hiệu quả của phản ví dụ, giá đỡ, tựa cân bằng, chuyển nhượng, Negishi', () => {
  let m = 0; for (let a = 0.5; a <= 2; a += 1e-3) m = Math.max(m, (2 - a) ** 2 + (2 - 1 / a) ** 2); near(m, 2.25, 2e-3);
  assert.deepEqual(SW.best(null), { quasi: true, eq: true }); assert.deepEqual(SW.best('convex'), { quasi: false, eq: false }); assert.deepEqual(SW.best('cheaper'), { quasi: true, eq: false });
  assert.ok(SW.test('cheaper', 1, 1).quasi && !SW.test('cheaper', 1, 0.95).quasi); assert.ok(SW.test(null, 1, 0.5).eq && !SW.test(null, 1, 0.6).eq);
  // Chi phí nhỏ nhất tính lại trên lưới, dày hơn ở gần 0
  const G = Array.from({ length: 401 }, (_, i) => 8 * (i / 400) ** 2);
  for (const [k, t] of [[null, 0.5], ['convex', 1], ['cheaper', 1]]) for (const q of [0.15, 0.2, 0.5, 0.9]) { const { u, a } = SW.econ(k, t), X = [a, [2 - a[0], 2 - a[1]]]; X.forEach(([x0, y0], i) => { let c = 1e9; for (const x of G) for (const y of [...G.filter((_, j) => j % 4 === 0), 1.5, 2]) if (u[i](x, y) >= u[i](x0, y0) - 1e-9) c = Math.min(c, q * x + (1 - q) * y); if (k === 'cheaper' && i === 0) for (const x of G) if (x <= 4) c = Math.min(c, q * x + (1 - q) * (2 - Math.sqrt(x))); near(Math.min(c, q * x0 + (1 - q) * y0) - q * x0 - (1 - q) * y0, SW.gaps(k, t, q)[i], 0.03); }); }
  const y1 = root(y => y / 12 - 2 * (12 - y) / 6, 0, 12); near(y1, 9.6, 1e-9); near(0.8 * 6 + 9.6 - 0.8 * 9 - 3, 4.2, 1e-9); near(0.8 * 6 + 2.4 - 0.8 * 3 - 9, -4.2, 1e-9);
  const B = x => 4 * x - x * x; near(B(0.75) + B(1.25), 5.875);
  for (const l of [0.3, 0.5, 0.8]) {
    const x = argmax(t => l / 3 * Math.log(t) + (1 - l) * 2 / 3 * Math.log(12 - t), 1e-9, 12 - 1e-9), y = argmax(t => l * 2 / 3 * Math.log(t) + (1 - l) / 3 * Math.log(12 - t), 1e-9, 12 - 1e-9);
    near(x, 12 * l / (2 - l), 1e-4); near(y, 24 * l / (1 + l), 1e-4); near(l / 3 / x * (x - 9) + 2 * l / 3 / y * (y - 3), (42 * l - 21) / 36, 1e-4);
  }
});

test('Tồn tại: cầu dư, điểm bất động, nhân bản, Uzawa', () => {
  for (const a of [0.2, 0.7]) for (const p of [0.1, 0.6]) near(EX.z1(null, p, a), dem((x, y) => x ** a * y ** (1 - a), p / (1 - p), 1 / (1 - p))[0] + dem((x, y) => Math.sqrt(x * y), p / (1 - p), 1 / (1 - p))[0] - 2, 1e-5);
  near(EX.fixed(null, 0.1, 0.7), 0.6); near(EX.fixed(null, 0.45, 0.7), 0.55); near(EX.z1(null, 0.55, 0.7), 0.18, 0.002);
  for (const p of [0.01, 0.2, 0.5, 0.9]) { near(EX.z1('bound', p), WE.z1(p / (1 - p), 0), 1e-9); assert.ok(EX.z1('bound', p) < 0); } for (const e of [0.2, 0.02]) near(EX.fixed('bound', e), e); near(EX.z1('bound', 1e-7), -1, 1e-5);
  for (let p = 0.01; p < 1; p += 0.01) if (Math.abs(p - 0.5) > 1e-9) assert.ok(Math.abs(EX.z1('convex', p)) > 0.4);
  for (let n = 1; n < 10; n++) near(Math.min(...Array.from({ length: n + 1 }, (_, k) => Math.abs(2 * k - n))) / (2 * n), EX.gap(n));
  // Bài 3(b): z thỏa luật Walras, và z(p*) ≤ 0 tại điểm bất động
  const f = p => { const v = [p[1] ** 2 + 0.1, p[2] + 0.2, p[0] * p[1] + 0.3], t = v[0] + v[1] + v[2]; return v.map(x => x / t); }; let p = [0.3, 0.3, 0.4]; for (let i = 0; i < 500; i++) p = f(p);
  const z = q => { const g = f(q), m = dot(q, g) / dot(q, q); return g.map((x, i) => x - m * q[i]); }; assert.ok(z(p).every(x => Math.abs(x) < 1e-12)); near(dot([0.2, 0.5, 0.3], z([0.2, 0.5, 0.3])), 0, 1e-12);
});

test('SMD: ba cân bằng, bất đẳng thức cơ bản với nhiều hàng, dò giá, Scarf', () => {
  const Z = SM.zeros(1 / 3).map(Math.exp); assert.equal(Z.length, 3); [1 / 8, 1, 8].forEach((x, i) => near(Z[i], x, 1e-6)); for (const s of [1.05, 2, 3]) assert.equal(SM.zeros(s).length, 1);
  const c1 = (x, y) => (x > 0 && y > 0 ? -343 / x ** 2 - 8 / y ** 2 : -1e18), c2 = (x, y) => c1(y, x); for (const p of [0.125, 0.5, 3, 8]) near(dem(c1, p, p)[0] + dem(c2, p, 1)[0] - 1, SM.z1(Math.log(p), 1 / 3), 1e-5);
  for (const r of [2, 3, 3.5, 5]) { const h = s => s ** 3 - r * s ** 2 + r * s - 1; let n = 0; for (let s = 0.05; s < 20; s += 0.0137) if (h(s) * h(s + 0.0137) < 0) n++; assert.equal(n, r > 3 ? 3 : 1); }
  // Nền kinh tế CES ngẫu nhiên có σ > 1, bốn hàng, ba người: p*·z(p) > 0; từng nhóm hàng rẻ tương đối có cầu dư dương
  for (let k = 0; k < 20; k++) {
    const P = Array.from({ length: 3 }, () => ({ a: [0, 0, 0, 0].map(() => 0.1 + rnd()), s: 1.1 + 2 * rnd(), w: [0, 0, 0, 0].map(() => rnd()) }));
    const z = p => P.reduce((t, { a, s, w }) => { const m = dot(p, w) / a.reduce((v, x, l) => v + x * p[l] ** (1 - s), 0); return t.map((v, l) => v + a[l] * p[l] ** -s * m - w[l]); }, [0, 0, 0, 0]);
    let p = [1, 1, 1, 1]; for (let i = 0; i < 20000; i++) { const v = z(p); p = p.map((x, l) => x * Math.exp(0.05 * v[l])); } assert.ok(Math.max(...z(p).map(Math.abs)) < 1e-6);
    for (let j = 0; j < 100; j++) { const q = p.map(x => x * Math.exp(3 * (rnd() - 0.5))), v = z(q); assert.ok(dot(p, v) > 0); near(dot(q, v), 0, 1e-9); const o = [0, 1, 2, 3].sort((a, b) => q[a] / p[a] - q[b] / p[b]); let t = 0; for (const l of o.slice(0, 3)) { t += q[l] * v[l]; assert.ok(t > 0); } }
  }
  near(SM.path(1, 2).at(-1)[1], 0, 1e-3); near(SM.path(0.3, 1 / 3, 400, 20000).at(-1)[1], Math.log(8), 0.01); near(SM.path(-0.3, 1 / 3, 400, 20000).at(-1)[1], -Math.log(8), 0.01);
  const S = p => [0, 1, 2].map(i => { const a = p[i], b = p[(i + 1) % 3], c = p[(i + 2) % 3]; return a / (a + b) + c / (c + a) - 1; }); let p = [1, 2, 3]; const n0 = dot(p, p), h = 0.01;
  for (let i = 0; i < 20000; i++) { const a = S(p), b = S(p.map((x, j) => x + h * a[j] / 2)), c = S(p.map((x, j) => x + h * b[j] / 2)), d = S(p.map((x, j) => x + h * c[j])); p = p.map((x, j) => x + h * (a[j] + 2 * b[j] + 2 * c[j] + d[j]) / 6); } near(dot(p, p), n0, 1e-6); near(p[0] * p[1] * p[2], 6, 1e-6);
});

test('Core: giá trị nhóm, khoảng core, bài tập, core rỗng cân bằng', () => {
  const u = (x, y) => (Math.sqrt(x) + Math.sqrt(y)) ** 2;
  for (const [a, b] of [[2, 1], [3, 2], [5, 1]]) { let best = 0; for (let i = 0; i < 3000; i++) { const xs = Array.from({ length: a + b }, () => rnd()), ys = xs.map(x => x * (0.9 + 0.2 * rnd())), X = xs.reduce((s, v) => s + v), Y = ys.reduce((s, v) => s + v); best = Math.max(best, xs.reduce((s, x, i) => s + u(4 * a * x / X, 4 * b * ys[i] / Y), 0) / 4); } assert.ok(best <= CO.value(a, b) + 1e-9 && best > CO.value(a, b) - 0.05); }
  near(CO.low(1), 1); near(CO.low(2), 2 * Math.SQRT2 - 1); near(CO.low(3), 1 + 2 * Math.sqrt(6) - 4, 1e-9); near(CO.low(3), 1.9, 0.002); assert.ok(CO.low(60) > 1.99);
  assert.equal(CO.blocker(1.85, 2), null); assert.deepEqual(CO.blocker(1.85, 3), [3, 2]); for (const N of [1, 5, 20]) { assert.equal(CO.blocker(2, N), null); assert.equal(CO.blocker(CO.low(N) + 1e-6, N), null); assert.ok(CO.blocker(CO.low(N) - 1e-6, N)); }
  near(dem(u, 1, 4)[0], 2, 1e-5);
  // Một người bán, N người mua: tổng lợi ích lớn nhất của nhóm có k người mua, so với phần được chia
  for (const [N, k, t] of [[5, 2, 6], [5, 0, 8], [3, 3, 7]]) { const x = argmax(v => k * 4 * Math.sqrt(v) + 5 * N - k * v + 8 * k, 0, 5), top = k * 4 * Math.sqrt(x) + 5 * N - k * x + 8 * k; near(top, 5 * N + 12 * k, 1e-6); near(N + N * t + k * (16 - t) - top, (N - k) * (t - 4), 1e-6); }
  // x1 = (2, 0), x2 = (1, 1): nhóm có n2 người kiểu 2 có trung bình 1 đơn vị hàng 2, nên có người kiểu 2 không vượt u2 = 1
  assert.ok(U2(1, 1) === 1 && U1(1, 0) < U1(2, 0));
});

test('Chứng khoán: cân bằng, danh mục, Borch, chia tuyến tính, quyền chọn', () => {
  for (const [d, g, b] of [[1, 0.5, 0], [1.3, 1.2, 0.7], [0.4, 0, 0.3]]) {
    const r = AD.solve(d, g, b), w = AD.endow(d, g), pi = r.W.map(v => 1 / v);
    r.x.forEach((x, i) => { const m = dot(pi, w[i]), c = argmax(t => Math.log(t) + Math.log((m - pi[0] * t) / pi[1]), 1e-9, m / pi[0] - 1e-9); near(x[0], c, 1e-4); near(dot(pi, x), m, 1e-9); });
    near(w[0][0] + r.th[0] + r.th[1], r.x[0][0], 1e-9); near(w[0][1] + r.th[0] + b * r.th[1], r.x[0][1], 1e-9); near(dot(r.q, r.th), 0, 1e-9);
  }
  near(Math.log(3) / 2, 0.549, 1e-3); near(AD.util([2, 2]), 0.693, 1e-3); near(AD.util(AD.solve(1, 0, 1).x[0]), Math.log(3) / 2, 1e-9);
  near(5 / 8 * 4, 2.5); near(5 / 8 * 2, 1.25); near(1 - 0.375 * 4, -0.5); near(1 - 0.375 * 2, 0.25);
  const split = l => argmax(x => l * Math.log(x) + (1 - l) * Math.log(4 - x), 1e-9, 4 - 1e-9); near(split(0.6), 2.4, 1e-5);
  const share = W => argmax(x => Math.log(x) - 1 / (W - x), 1e-9, W - 1e-9); for (const W of [1, 3]) { const x = share(W), h = 1e-3; near((share(W + h) - share(W - h)) / (2 * h), x / (x + (W - x) / 2), 1e-2); assert.ok(share(W + 1) / (W + 1) > x / W); }
  const T = [1, 2], cara = W => argmax(x => -Math.exp(-x / T[0]) - 1.5 * Math.exp(-(W - x) / T[1]), 0, W); near(cara(6) - cara(4), 2 / 3, 1e-4);
  const D = [2, 3, 4, 5], C = k => dot([0.3, 0.2, 0.4, 0.1], D.map(x => Math.max(0, x - k))); near(C(2) - 2 * C(3) + C(4), 0.2); near(C(3) - 2 * C(4) + C(5), 0.4);
});
