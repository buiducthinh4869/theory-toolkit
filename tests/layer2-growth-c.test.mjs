// Module 2.5, thẻ 8, 9, 11: hàm của mô phỏng, phản ví dụ và đáp số bài tập, tính lại bằng tối ưu số, tích phân hoặc mô phỏng.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as DT from '../js/viz/directed-technical-change.js';
import * as MW from '../js/viz/misallocation-wedges.js';
import * as PN from '../js/viz/production-networks.js';
import { rng, normal } from '../js/core/simple.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const argmax = (f, a, b) => { for (let i = 0; i < 90; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) < f(d)) a = c; else b = d; } return (a + b) / 2; };
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 100; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };

/* ---- directed-technical-change ---- */
// Kinh tế giải thẳng từ hàm sản xuất: máy được mua ở giá q tới khi tối đa Y − q·máy
const econ = ({ al, e, g, NL, NH, L, H, q = 1 }) => {
  const Y = (xl, xh, l = L, h = H, nl = NL, nh = NH) => { const a = nl * xl ** al * l ** (1 - al) / al, b = nh * xh ** al * h ** (1 - al) / al, k = (e - 1) / e; return ((1 - g) * a ** k + g * b ** k) ** (1 / k); };
  let u = 0, v = 0; for (let i = 0; i < 60; i++) { u = argmax(z => Y(Math.exp(z), Math.exp(v)) - q * (NL * Math.exp(z) + NH * Math.exp(v)), -14, 6); v = argmax(z => Y(Math.exp(u), Math.exp(z)) - q * (NL * Math.exp(u) + NH * Math.exp(z)), -14, 6); }
  const xl = Math.exp(u), xh = Math.exp(v), d = 1e-5;
  return { xl, xh, Y: Y(xl, xh), piL: (1 - al) * xl, piH: (1 - al) * xh, om: (Y(xl, xh, L, H * (1 + d)) - Y(xl, xh, L, H * (1 - d))) / H / ((Y(xl, xh, L * (1 + d), H) - Y(xl, xh, L * (1 - d), H)) / L),
    dNH: (Y(xl, xh, L, H, NL, NH * (1 + d)) - Y(xl, xh, L, H, NL, NH * (1 - d))) / (2 * d * NH) - al * xh };
};
const efOf = (al, e) => al + (1 - al) * e;

test('Công nghệ có định hướng: lợi nhuận và lương từ nền kinh tế giải số', () => {
  for (const p of [{ al: 1 / 3, e: 3, g: 0.4, NL: 1, NH: 1.7, L: 1, H: 0.6 }, { al: 0.5, e: 0.5, g: 0.6, NL: 2, NH: 1, L: 1, H: 1.5 }]) {
    const s = econ(p), f = efOf(p.al, p.e), G = p.g / (1 - p.g), n = p.NH / p.NL, h = p.H / p.L;
    near(s.piH / s.piL, G ** (p.e / f) * n ** (-1 / f) * h ** ((f - 1) / f), 2e-4); near(s.om, G ** (p.e / f) * n ** ((f - 1) / f) * h ** (-1 / f), 2e-4);
    near(s.Y - p.al * (p.NL * s.xl + p.NH * s.xh), (1 + p.al) / p.al * (s.piL * p.NL + s.piH * p.NH), 1e-4);
    const P = econ({ ...p, q: p.al }); near(P.dNH / s.piH, p.al ** (-1 / (1 - p.al)), 2e-3); near(P.xh / P.xl, s.xh / s.xl, 1e-3);   // nhà hoạch định
  }
  // Tăng trưởng cân bằng: n* tìm bằng cân bằng lợi suất, so với công thức; r*
  const q = { al: 1 / 3, e: 3, g: 0.4, L: 1, H: 0.6 }, eL = 0.2, eH = 0.3, f = efOf(q.al, q.e), prof = n => econ({ ...q, NL: 1, NH: n }), n = root(z => { const s = prof(z); return eH * s.piH - eL * s.piL; }, 0.05, 20);
  near(n, (eH / eL) ** f * (0.4 / 0.6) ** q.e * 0.6 ** (f - 1), 1e-3);
  near(eL * prof(n).piL, (1 - q.al) * (0.6 ** q.e * eL ** (f - 1) + 0.4 ** q.e * (eH * 0.6) ** (f - 1)) ** (1 / (f - 1)), 1e-4);
  for (const [n0, h, ef] of [[1.3, 2, 2.5], [0.8, 1.5, 0.6]]) { const s = econ({ al: DT.A, e: DT.goods(ef), g: 0.5, NL: 1, NH: n0, L: 1, H: h }); near(DT.premium(n0, h, ef), s.om, 1e-3); near((1 - DT.A) * DT.price(n0, h, ef)[1] * h, s.piH, 1e-4); near(DT.net(1, n0, h, ef), s.Y - DT.A * (s.xl + n0 * s.xh), 1e-3); }
  const c = econ({ al: 0.5, e: 3, g: 0.5, NL: 1, NH: 1, L: 1, H: 1 }), d = econ({ al: 0.5, e: 3, g: 0.5, NL: 1, NH: 1, L: 1, H: 1.2 }); near(0.32 * c.piH, 0.04, 1e-5); near(0.32 * d.piH, 0.046, 5e-4); near(0.32 * d.piL, 0.042, 5e-4); near(d.om, 0.913, 1e-3);
});

test('Công nghệ có định hướng: đường chuyển tiếp, tích phân xuôi và giá trị bằng sáng chế', () => {
  for (const [f, x] of [[2.5, 2], [1.4, 2], [0.6, 2]]) {
    const P = DT.transition(x, f, 1000), T = P.at(-1)[0], up = f > 1, e = DT.eta(x, f), ns = DT.nstar(x, f); near(P[0][1], 1, 1e-9); near(P.at(-1)[1], ns, 1e-9); near(P.at(-1)[3], DT.RSTAR, 1e-9);
    // tích phân xuôi từ C(0): tới n* đúng lúc T
    let a = 1, b = 1, C = P[0][2]; const K = 4000, dt = T / K; for (let i = 0; i < K; i++) { const g = (a, b, C) => { const n = b / a, pr = (1 - DT.A) * DT.price(n, x, f)[up ? 1 : 0] * (up ? x : 1), R = DT.net(a, b, x, f) - C; return [up ? 0 : e * R, up ? e * R : 0, C * (e * pr - DT.RHO) / DT.SG]; }; const k = g(a, b, C), m = g(a + dt / 2 * k[0], b + dt / 2 * k[1], C + dt / 2 * k[2]); a += dt * m[0]; b += dt * m[1]; C += dt * m[2]; }
    near(b / a, ns, 5e-3);
    // giá trị bằng sáng chế của loại không được nghiên cứu: dưới chi phí trước T, bằng chi phí từ T
    let v = 1; for (let i = P.length - 1; i > 0; i--) { const n = P[i][1], pr = e * (1 - DT.A) * DT.price(n, x, f)[up ? 0 : 1] * (up ? 1 : x), h = P[i][0] - P[i - 1][0]; v = v * (1 - P[i][3] * h) + pr * h; assert.ok(v < 1 + 1e-9 && v > 0); } assert.ok(v < 1);
  }
  near(DT.premium(DT.nstar(2, 2.5), 2, 2.5), Math.SQRT2, 1e-9); assert.ok(DT.premium(1, 2, 2.5) < 0.76);
});

test('Công nghệ có định hướng: phản ví dụ và bài tập', () => {
  const om = (n, h, f) => n ** ((f - 1) / f) * h ** (-1 / f); near(om(1, 2, 1.5), 0.63, 5e-3); near(om(2 ** 0.5, 2, 1.5), 2 ** -0.5, 1e-9); near(om(1, 2, 0.75), 0.4, 5e-3); near(om(2 ** -0.25, 2, 0.75), 0.42, 5e-3);
  near(om(1, 2, 3), 0.79, 5e-3); near(om(4, 2, 3), 2, 1e-9); near(om(1, 2, 5 / 3), 0.66, 5e-3); near(om(2 ** (2 / 3), 2, 5 / 3), 0.79, 5e-3);
  // Có nhà khoa học: giải n* bằng số từ điều kiện thuê
  const N = (h, f, c) => Math.exp(root(z => { const n = Math.exp(z); return n ** c * n ** (-1 / f) * h ** ((f - 1) / f) - 1; }, -40, 40)), ex = (f, c) => Math.log(om(N(1.1, f, c), 1.1, f)) / Math.log(1.1); near(ex(1.41, 0.65), 0.72, 5e-3); near(ex(1.41, 0.6), 0.065, 1e-3); near(ex(1.41, 0.7), 8.5, 0.05); near(1.1 ** 0.7186 - 1, 0.071, 5e-4); near(1 - 1.1 ** (-1 / 1.41), 0.065, 5e-4);
  // Sạch và bẩn: phân bổ tĩnh bằng tối ưu số, rồi mô phỏng nghiên cứu
  const al = 1 / 3; for (const [e, Ac, Ad] of [[3, 1.4, 1], [1.25, 0.6, 1]]) {
    const m = (1 - al) * (e - 1), k = (e - 1) / e, Y = (l, u, v) => (((l * Ac) ** (1 - al) * u ** al) ** k + (((1 - l) * Ad) ** (1 - al) * v ** al) ** k) ** (1 / k), W = (l, u, v) => Y(l, u, v) - al * (u + v); let l = 0.5, u = 0.3, v = 0.3;
    for (let i = 0; i < 3000; i++) { l = argmax(z => W(z, u, v), 1e-6, 1 - 1e-6); u = argmax(z => W(l, z, v), 1e-9, 200); v = argmax(z => W(l, u, z), 1e-9, 200); }
    // W dùng giá máy α cho Y không có nhân α, nên FOC là α p x^{α-1}(..)=α
    near(l / (1 - l), (Ac / Ad) ** m, 2e-3); near(((1 - l) * Ad) ** (1 - al) * v ** al, Ad * (1 + (Ac / Ad) ** m) ** ((al - m) / m), 2e-3);
  }
  const run = (e, sub, T) => { const m = (1 - al) * (e - 1); let a = 0.5, Ad = 1; const yd = []; for (let t = 0; t < T; t++) { const f = s => ((1 + 0.1 * s) / (1.1 - 0.1 * s)) ** (m - 1) * a ** m, S = t < sub ? 1 : Math.min(f(0), f(0.5), f(1)) > 1 ? 1 : Math.max(f(0), f(0.5), f(1)) < 1 ? 0 : root(z => f(z) - 1, 0, 1); a *= (1 + 0.1 * S) / (1.1 - 0.1 * S); Ad *= 1.1 - 0.1 * S; yd.push(Ad * (1 + a ** m) ** ((al - m) / m)); } return yd; };
  assert.ok(run(3, 8, 400).at(-1) < 1e-6 && run(3, 7, 200).at(-1) > 1e6); assert.ok(run(3, 0, 200).at(-1) > 1e6 && run(1.25, 0, 200).at(-1) > 1e6);
  const w = run(1.25, 13, 900); near(w.at(-1) / w.at(-2) - 1, 0.016, 2e-4); const w8 = run(1.25, 8, 900); near(w8.at(-1) / w8.at(-2) - 1, 0.016, 2e-4); assert.ok(run(1.25, 7, 900).at(-1) > 1e20);
});

/* ---- misallocation-wedges ---- */
const TFP = (A, k, l, al, e) => A.reduce((s, a, i) => s + (a * k[i] ** al * l[i] ** (1 - al)) ** ((e - 1) / e), 0) ** (e / (e - 1)) / (k.reduce((s, x) => s + x, 0) ** al * l.reduce((s, x) => s + x, 0) ** (1 - al));
const top = (A, e) => A.reduce((s, a) => s + a ** (e - 1), 0) ** (1 / (e - 1));
test('Phân bổ sai: cân bằng của từng hãng bằng tối ưu số, mức trần, đo ngược wedge', () => {
  const al = 0.4, e = 3, w = 1.2, R = 0.7, A = [1, 1.6, 0.7], ty = [0.1, 0.4, -0.2], tk = [0.5, 0, -0.3], B = 5, k = [], l = [];   // B = P·Q^{1/ε}
  A.forEach((a, i) => { let u = 0, v = 0; const f = (u, v) => (1 - ty[i]) * B * (a * Math.exp(al * u + (1 - al) * v)) ** ((e - 1) / e) - w * Math.exp(v) - (1 + tk[i]) * R * Math.exp(u); for (let j = 0; j < 150; j++) { u = argmax(z => f(z, v), -8, 8); v = argmax(z => f(u, z), -8, 8); } k.push(Math.exp(u)); l.push(Math.exp(v)); });
  const q = A.map((a, i) => a * k[i] ** al * l[i] ** (1 - al)), pq = q.map(x => B * x ** ((e - 1) / e)), Q = q.reduce((s, x) => s + x ** ((e - 1) / e), 0) ** (e / (e - 1)), P = pq.reduce((s, x) => s + x, 0) / Q, m = q.map((x, i) => x / A[i]), tr = pq.map((x, i) => x / m[i]);
  A.forEach((a, i) => {
    near(tr[i], e / (e - 1) * (R / al) ** al * (w / (1 - al)) ** (1 - al) * (1 + tk[i]) ** al / (1 - ty[i]), 1e-3);
    near(1 / (1 - ty[i]), (e - 1) / e * (1 - al) * pq[i] / (w * l[i]), 1e-3); near(1 + tk[i], al / (1 - al) * w * l[i] / (R * k[i]), 1e-3); near(a, P ** (-e / (e - 1)) * Q ** (-1 / (e - 1)) * pq[i] ** (e / (e - 1)) / m[i], 1e-3);
  });
  const S = v => v.reduce((s, x) => s + x, 0), bar = P * Q / (S(k) ** al * S(l) ** (1 - al)); near(TFP(A, k, l, al, e), A.reduce((s, a, i) => s + (a * bar / tr[i]) ** (e - 1), 0) ** (1 / (e - 1)), 1e-3); assert.ok(TFP(A, k, l, al, e) < top(A, e));
  const r = rng(3); let best = 0; for (let j = 0; j < 40000; j++) best = Math.max(best, TFP(A, A.map(() => r()), A.map(() => r()), al, e)); assert.ok(best <= top(A, e) && best > 0.99 * top(A, e)); near(TFP(A, A.map(a => a ** (e - 1)), A.map(a => a ** (e - 1)), al, e), top(A, e), 1e-9);
});
test('Phân bổ sai: công thức chuẩn theo logarit có wedge vốn, mô phỏng, sai số doanh thu', () => {
  const r = rng(5), n = 400000, al = 1 / 3, e = 3, A = [], k = [], l = [], T = [], K = [];
  for (let i = 0; i < n; i++) { const z = [normal(r), normal(r), normal(r)], a = 0.3 * z[0], t = 0.2 * z[0] + 0.2 * z[1], c = 0.4 * z[2] - 0.3 * z[1], tf = t + al * c, pq = Math.exp((e - 1) * (a - tf)); A.push(Math.exp(a)); T.push(tf); K.push(c); l.push(pq * Math.exp(-t)); k.push(pq * Math.exp(-t - c)); }
  near(Math.log(top(A, e) / TFP(A, k, l, al, e)), 1.5 * ((0.2) ** 2 + (0.2 - 0.1) ** 2 + (0.4 / 3) ** 2) + 1 / 9 * 0.25, 2e-3);
  for (const e of [2, 3, 5]) for (const c of [-0.8, 0, 0.8]) near(MW.ratios('wedge', 0.6, c, e)[0], Math.exp(-e * 0.18), 1e-4); const m = MW.ratios('measure', 0.6, 0, 3); near(m[0], 1, 1e-9); near(m[1], Math.exp(-0.54), 1e-6); near(MW.ratios(null, 0, 0, 3)[1], 1, 1e-9);
});
test('Phân bổ sai: sai số doanh thu khi ln A không chuẩn', () => {
  const r = rng(17), n = 400000, e = 3, A = [], z = []; for (let i = 0; i < n; i++) { const a = 0.5 + 1.5 * r(), u = 0.3 * normal(r); z.push(a ** (e - 1)); A.push(a * Math.exp(e / (e - 1) * u)); }
  near(Math.log(top(A, e) / TFP(A, z, z, 0.4, e)), e / 2 * 0.09, 4e-3);
});
test('Phân bổ sai: phản ví dụ và bài tập', () => {
  const lab = (A, t, e) => A.map((a, i) => a ** (e - 1) * t[i] ** -e), T = (A, t, e) => TFP(A, A.map(() => 1), lab(A, t, e), 0, e);
  near(T([1, 1], [1, 2], 2), 1.8, 1e-9); near(T([1, 2], [1, 2], 3), 1.886, 1e-3); near(Math.log(top([1, 2], 3) / T([1, 2], [1, 2], 3)), 0.17, 5e-3); near(Math.log(top([1, 2], 3) / T([1, 2], [2, 1], 3)), 0.05, 5e-3); near(top([1, 2], 3) / T([1, 2], [1, 2], 3) - 1, 0.186, 5e-4);
  near(top([1, 4], 2) / TFP([1, 4], [1, 1], [1, 1], 0, 2) - 1, 1 / 9, 1e-9);
  near(Math.log(top([1, 1], 3) / T([1, 1], [1, 1.2], 3)), 0.0121, 1e-4); near(Math.log(top([1, 1], 3) / T([1, 1], [1, 2], 3)), 0.13, 5e-4);
  // Bài 2: hai giá trị của m, u rời rạc hóa; nhà hoạch định chọn vốn theo m, lao động theo (m, u)
  const r = rng(9), n = 200000, s = 0.3, th = 1.2, A = [], k = [], l = [], x = []; for (let i = 0; i < n; i++) { const m = 0.3 * normal(r), u = s * normal(r), a = m + u, lk = 2 * m, pq = th * (a + lk / 3); A.push(Math.exp(a)); k.push(Math.exp(lk)); l.push(Math.exp(pq)); x.push(pq - lk); }
  const mu = x.reduce((p, q) => p + q, 0) / n; near(x.reduce((p, q) => p + (q - mu) ** 2, 0) / n, 1.44 * s * s, 2e-3); near(Math.log(top(A, 3) / TFP(A, k, l, 1 / 3, 3)), 0.4 * s * s, 1e-3);
  const U = [0, 1, 2, 3], a4 = [1, 1.8, 2, 3.1], val = k1 => { const kk = [k1, k1, 1 - k1, 1 - k1], pq = a4.map((a, i) => (a * kk[i] ** (1 / 3)) ** th), S = pq.reduce((p, q) => p + q, 0); return TFP(a4, kk, U.map(i => pq[i] / S), 1 / 3, 3); }, kb = argmax(val, 1e-3, 1 - 1e-3), M = [0, 2].map(i => (a4[i] ** th + a4[i + 1] ** th) ** (1 / (1 - th / 3))); near(kb, M[0] / (M[0] + M[1]), 1e-4);
});

/* ---- production-networks ---- */
const ces = (w, x, e) => (Math.abs(e - 1) < 1e-9 ? w.reduce((s, a, i) => s * (a > 0 ? (x[i] / a) ** a : 1), 1) : w.reduce((s, a, i) => s + (a > 0 ? a ** (1 / e) * x[i] ** ((e - 1) / e) : 0), 0) ** (e / (e - 1)));
const nrm = v => Math.sqrt(v.reduce((s, x) => s + x * x, 0)), sum = v => v.reduce((s, x) => s + x, 0);
test('Mạng lưới: giá và doanh thu cho một phân bổ khả thi, đúng hàm sản xuất; Hulten', () => {
  for (const o of [{ z: -1 }, { e: 0.4, z: -1.3 }, { e: 0.2, z: 0.5, h: 0.6 }, { h: 0.8, z: -0.5 }, { mu: 1.4, z: -1 }]) {
    const { h = 0, e = 1, mu = 1, z = 0 } = o, n = PN.N, r = PN.solve(o), W = PN.weights(n, h), A = r.p.map((_, i) => (i ? 1 : Math.exp(z))), full = W.map(w => [0.5, ...w.map(x => x / 2)]);
    // chi tiêu danh nghĩa M sao cho tổng lao động bằng 1; mọi đầu vào suy từ điều kiện bậc nhất
    const price = [1, ...r.p], c = r.p.map((p, i) => p * A[i] / mu), dem = M => full.map((f, i) => f.map((a, j) => a * (price[j] / c[i]) ** -e * (r.v[i] * M / r.p[i]) / A[i])), M = 1 / sum(dem(1).map(x => x[0])), X = dem(M), y = r.v.map((v, i) => v * M / r.p[i]);
    y.forEach((v, i) => near(A[i] * ces(full[i], X[i], e), v, 1e-7)); const cons = y.map((v, j) => v - sum(X.map(x => x[j + 1]))); assert.ok(cons.every(x => x > 0)); near(sum(X.map(x => x[0])), 1, 1e-9); near(ces(Array(n).fill(1 / n), cons, e), r.Y, 1e-7);
    if (mu === 1) for (const z2 of [-1.5, -0.2, 0.7]) { const q = PN.solve({ ...o, z: z2 }), d = Math.exp(z2) - Math.exp(z), F = (t, zz) => t.v[0] / t.p[0] / Math.exp(zz), P = t => t.p[0] * t.Y; const lo = P(q) * d * F(r, z), hi = P(r) * d * F(q, z2); assert.ok(q.Y - r.Y >= lo - 1e-9 && q.Y - r.Y <= hi + 1e-9); }
  }
  const sl = o => (Math.log(PN.solve({ ...o, z: 1e-4 }).Y) - Math.log(PN.solve({ ...o, z: -1e-4 }).Y)) / 2e-4; for (const o of [{}, { e: 0.4 }, { h: 0.8 }]) near(sl(o), PN.solve(o).v[0], 1e-6); near(sl({ mu: 1.4 }), 1 / 3, 1e-6); assert.ok(PN.solve({ mu: 1.4 }).v[0] < 0.26); for (const mu of [1.25, 1.4]) near(PN.solve({ mu }).Y, (2 * mu - 1) / mu ** 2, 1e-9); near(1.5 / 1.25 ** 2, 0.96, 1e-12);
});
test('Mạng lưới: chuẩn của tỷ trọng, luật lũy thừa, phản ví dụ và bài tập', () => {
  for (const n of [6, 100]) { near(PN.norm(n, 0), 2 / Math.sqrt(n), 1e-9); near(PN.norm(n, 1), Math.sqrt((1 + 1 / n) ** 2 + (n - 1) / n ** 2), 1e-9); } near(PN.norm(6, 0.8), nrm(PN.solve({ h: 0.8 }).v), 1e-9); near(PN.norm(100, 1), 1.01, 6e-3);
  const pw = (n, q) => { let a = 0, b = 0; for (let k = 1; k <= n; k++) { a += k ** (-2 / q); b += k ** (-1 / q); } return Math.sqrt(a) / b; }, n = 1e6; let S = 0; for (let k = 1; k <= 3e6; k++) S += k ** (-2 / 1.4); S += (3e6) ** (1 - 2 / 1.4) / (2 / 1.4 - 1);
  near(pw(n, 1.4) / ((1 - 1 / 1.4) * Math.sqrt(S) * n ** -(1 - 1 / 1.4)), 1, 0.04); near(pw(n, 4) / (0.75 / Math.sqrt(0.5) / Math.sqrt(n)), 1, 0.01); near(pw(n, 1) * Math.log(n) / (Math.PI / Math.sqrt(6)), 1, 0.05);
  const Y = (a, mob) => { const w = l => ces([0.5, 0.5], [a * l, 1 - l], 0.5); return mob ? w(argmax(w, 1e-6, 1 - 1e-6)) : w(0.5); }; near(Y(0.1, true), 0.23, 2e-3); near(Y(0.1, false), 0.18, 2e-3); near(Y(10, true), 2.31, 2e-3); near(0.1 ** 0.5, 0.32, 5e-3);
  const d2 = mob => { const h = 1e-2, f = z => Math.log(Y(Math.exp(z), mob)); return (f(h) - 2 * f(0) + f(-h)) / h ** 2; }; near(d2(true), -0.5 / 4, 1e-3); near(d2(false), -1 / 4, 1e-3);
  // Bài 1: lặp chuỗi mua bán
  const O = [[0, 0, 0], [0.5, 0, 0], [0.2, 0.4, 0]]; let v = [0, 0.2, 0.8]; for (let k = 0; k < 9; k++) v = [0, 0.2, 0.8].map((t, j) => t + sum(O.map((r, i) => r[j] * v[i]))); near(v[0], 0.42); near(v[1], 0.52); near(sum(v), 1.74); near(1 - 0.9 ** 0.42, 0.043, 5e-4); near(1 - 0.9 ** 0.5, 0.051, 5e-4); near(1 - 0.9 ** 0.4, 0.041, 5e-4);
  const g = (a, b) => -Math.log((Math.exp(-a) + Math.exp(-b)) / 2); near((g(0.5, 0.5) + g(-0.5, -0.5) + 2 * g(0.5, -0.5)) / 4, -0.0601, 1e-4);
  const r = rng(2); let m = 0; const T = 40000; for (let t = 0; t < T; t++) { let q = 0; for (let i = 0; i < 25; i++) { const z = 0.1 * normal(r); q += Math.exp(-z) + Math.exp(z); } m -= Math.log(q / 50) / T; } near(m, -0.0049, 2.5e-4);
});
