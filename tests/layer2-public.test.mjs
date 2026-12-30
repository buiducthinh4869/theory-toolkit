// Module 2.8 (thuế) và 2.10 (chính sách động): số trong thẻ và hàm mô phỏng, tính lại bằng tối ưu, lưới hoặc mô phỏng độc lập.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as CT from '../js/viz/commodity-taxation.js';
import * as MT from '../js/viz/mirrlees-taxation.js';
import * as RE from '../js/viz/ricardian-equivalence.js';
import * as OT from '../js/viz/optimal-taxation-dynamic.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const argmax = (f, a, b) => { for (let i = 0; i < 200; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) < f(d)) a = c; else b = d; } return (a + b) / 2; };
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
const grid = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

test('Thuế hàng hóa: Ramsey so với tìm lưới, nghịch độ co giãn, sản xuất, bài tập', () => {
  // Cầu từ tối đa hóa trực tiếp; thuế tốt nhất dọc đường thu đúng R
  const util = (g, q, x, y) => 5 * x + 4 * y - (x * x + y * y + 2 * g * x * y) / 2 - q[0] * x - q[1] * y;
  const dem = (g, q) => { const X = y => argmax(x => util(g, q, x, y), -5, 20), y = argmax(v => util(g, q, X(v), v), -5, 20); return [X(y), y]; };
  near(dem(0.5, [1, 1])[0], 10 / 3, 1e-4); near(dem(0.5, [1, 1])[1], 4 / 3, 1e-4); near(dem(0.5, [1.4, 1.3])[0], 3, 1e-4);
  const cs = (g, t) => { const x = CT.quantity(g, t); return util(g, [1 + t[0], 1 + t[1]], ...x); };
  for (const [g, R] of [[0, 1.56], [0.5, 1.56], [-0.4, 2.5]]) {
    const t2of = a => root(b => CT.revenue(g, [a, b]) - R, -0.3, CT.D[1] / 2), top = CT.ramsey(g, R), a = argmax(v => cs(g, [v, t2of(v)]), top[0] * 0.7, top[0] * 1.3);
    near(a, top[0], 1e-4); near(CT.revenue(g, top), R, 1e-9); near(CT.revenue(g, CT.inverse(g, R)), R, 1e-9);
    near(cs(g, [0, 0]) - cs(g, top) - R, CT.loss(g, top), 1e-9);
    const t = CT.inverse(g, R), x = CT.quantity(g, t), k = CT.inv(g)[0][0]; near(t[0] * k / x[0], t[1] * k / x[1], 1e-9);
  }
  const i = CT.inverse(0.5, 1.56); near(i[0], 0.444, 1e-3); near(i[1], 0.208, 1e-3); near(CT.loss(0.5, i), 0.0986, 1e-4); near(CT.loss(0.5, [0.8, 0.6]), 0.347, 1e-3); near(CT.revenue(0.5, [0.8, 0.6]), 2.773, 1e-3);
  // Độ co giãn bù với nghỉ ngơi, bằng sai phân của cầu nghỉ ngơi theo q (w đủ lớn)
  const lei = q => { const x = CT.quantity(0.5, [q[0] - 1, q[1] - 1]); return 100 - q[0] * x[0] - q[1] * x[1]; }, h = 1e-5, q = [1.4, 1.3];
  const S0 = [0, 1].map(k => { const a = [...q], b = [...q]; a[k] += h; b[k] -= h; return (lei(a) - lei(b)) / 2 / h + CT.quantity(0.5, [0.4, 0.3])[k]; }); near(S0[0] / 3, 1 / 3, 1e-6); near(S0[1] / 1.2, 2 / 3, 1e-6);
  // Sản xuất: hãng tối thiểu hóa chi phí với giá năng lượng 1 + s, số thu ròng bằng 1
  for (const [nu, s] of [[0.5, -0.36], [0.5, 0], [0.7, 0.3], [1, -0.36]]) {
    const { x, W } = CT.make(nu, s), n = X => { const u = X ** (1 / nu) / 2; const m = argmax(v => -(u * u / v + (1 + s) * v), 1e-6, 20); return [u * u / m, m]; }, cost = X => { const [a, m] = n(X); return a + (1 + s) * m; }, [a, m] = n(x);
    const p = (cost(x + 1e-4) - cost(x - 1e-4)) / 2e-4; near((4 - x - p) * x + s * m, 1, 1e-4); near(4 * x - x * x / 2 - a - m - 1, W, 1e-6);
    { const profit = p * x - cost(x), labor = (p + (4 - x - p)) * x - profit; near(4 * x - x * x / 2 - labor, W, 1e-4); }   // lao động từ ngân sách người tiêu dùng
  }
  near(CT.make(0.5, 0).W, 1.5, 1e-9); near(CT.make(0.5, -0.36).W, 1.549, 5e-4); near(CT.best(0.5), -0.33, 1e-9); assert.equal(CT.best(1), 0);
  // Bài 1 và bài thiết yếu: tìm thuế trực tiếp
  const L1 = b => { const t1 = root(v => v * (4 - v) + 2 * b * (2 - b) - 4.5, 0, 2); return -(t1 * t1 + 2 * b * b) / 2; }; near(argmax(L1, 0.2, 0.9), 0.5, 1e-4); near(L1(0.5), -0.75, 1e-9);
  const t = root(v => 8 * v - 3 * v * v - 4.5, 0, 1.3); near(t, 0.806, 1e-3); near(1.5 * t * t, 0.975, 1e-3);
  // u = ln x1 − 1/x2 − l: x1 = 1/q1, x2 = q2^(−1/2)
  const rev = (a, b) => (a - 1) / a + (b - 1) / Math.sqrt(b), U = b => { const a = root(v => rev(v, b) - 0.63, 1, 50), l = 1 + Math.sqrt(b); return -Math.log(a) - Math.sqrt(b) - l; };
  const b = argmax(U, 1.2, 2.2); near(b, 1 / 0.64, 1e-4); near(1 - 1 / b, 0.36, 1e-4); near(1 - 1 / root(v => rev(v, b) - 0.63, 1, 50), 0.18, 1e-4);
  // Hai người: phúc lợi có trọng số b, nhân tử 1
  const J = (bP, bR, aP, aR) => argmax(v => bP * (aP - v) ** 2 / 2 + bR * (aR - v) ** 2 / 2 + v * (aP + aR - 2 * v), -0.5, 1); near(J(1, 0.6, 2, 2), 1 / 3, 1e-6); near(J(1, 0.6, 1, 3), 0.5, 1e-6); near(J(1.2, 0.8, 2, 2), 0, 1e-6); near(J(1.2, 0.8, 1, 3), 0.2, 1e-6);
  // Deaton
  const f = (p, y) => { let m = 0; for (const c of grid(2, y / p, 20000)) m = Math.max(m, Math.sqrt((c - 2) * (y - p * c))); return m; }, y1 = 2 + (4 + 6 - 3) / Math.sqrt(1.5); near(f(1.5, 10), f(1, y1), 1e-4); near(13 / 3 + 3.5 - y1, 0.118, 1e-3);
  // Phản ví dụ (e): hàng 2 với thuế 0,25
  const gain = q => { const c = argmax(v => 2 * Math.sqrt(v) - q * v, 0, 4); return [2 * Math.sqrt(c) - q * c, c]; }; near(gain(1.25)[0], 0.8, 1e-6); near(0.25 * gain(1.25)[1], 0.16, 1e-6);
});

test('Mirrlees: nghiệm tối ưu so với nhiễu ngẫu nhiên, đuôi, dồn nhóm, kiểm định hiệu quả, bài tập', () => {
  // Phúc lợi của một dãy z bất kỳ, tính lại độc lập: IC cho U, rồi U0 từ ngân sách
  const W = (r, e, z) => { const n = z.length, d = r.x[1] - r.x[0], p = 1 + 1 / e, K = z.map((v, i) => (v / r.th[i]) ** p), U = [0]; for (let i = 1; i < n; i++) U.push(U[i - 1] + d * (K[i] + K[i - 1]) / 2); const w = z.map((_, i) => r.h[i] * d * (i % (n - 1) ? 1 : 0.5)), U0 = z.reduce((s, v, i) => s + w[i] * (v - K[i] / p - U[i]), 0); return U.reduce((s, u, i) => s + w[i] * Math.log(U0 + u), 0); };
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [k, e] of [[null, 0.25], [null, 0.8], ['monotone', 0.25]]) {
    const r = MT.solve(k, e, 1.5), w0 = W(r, e, r.z);
    for (let i = 1; i < r.z.length; i++) assert.ok(r.z[i] >= r.z[i - 1] - 1e-12);
    for (let j = 0; j < 40; j++) { const c = r.x[0] + rnd() * 3, s = 0.05 + rnd() * 0.5, m = (rnd() - 0.5) * 0.1; let z = r.z.map((v, i) => v * Math.exp(m * Math.exp(-(((r.x[i] - c) / s) ** 2)))); for (let i = 1; i < z.length; i++) z[i] = Math.max(z[i], z[i - 1]); assert.ok(W(r, e, z) <= w0 + 1e-6, `${k} ${e} ${W(r, e, z) - w0}`); }
    if (k) assert.ok(r.raw.some((v, i) => i && v < r.raw[i - 1]));
  }
  near(MT.upper(1), 0.158655, 1e-6); near(MT.upper(-2), 0.97725, 1e-5);
  const b = MT.solve(null, 0.25, 1.5); near(b.tau.at(-1), 0, 1e-9); near(b.tau[b.S.findIndex(v => v <= 0.01)], 0.37, 0.005);
  for (const [e, a] of [[0.25, 1.5], [0.8, 2]]) { const r = MT.solve('bounded', e, a); near(r.tau.at(-1), 1 / (1 + a * e), 0.006); const i = r.z.length - 1, j = i - 150; near(-Math.log(r.S[i] / r.S[j]) / Math.log(r.z[i] / r.z[j]), a, 0.03); }
  // Đuôi lognormal: (1 − F)/(θf) về 0
  const ln = x => MT.upper(x) * 0.5 / (Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)); assert.ok(ln(5) < ln(2) && ln(20) < 0.03);
  // Bài 1, phản ví dụ, trợ cấp cho người đi làm
  const top = (a, e, g) => (1 - g) / (1 - g + a * e); near(top(1.5, 0.25, 0), 0.727, 5e-4); near(top(1.5, 0.25, 0.2), 0.681, 5e-4); near(top(1.5, 0.25, 1 - 0.375 * 0.425 / 0.575), 0.425, 1e-9); near(1 - 0.375 * 0.425 / 0.575, 0.723, 1e-3); near(1 / (1 + 0.05 + 0.125), 0.851, 5e-4);
  // Thuế suất đỉnh thu nhiều nhất, bằng mô phỏng trực tiếp trên đuôi Pareto: thu nhập theo năng lực dưới thuế suất τ trên ngưỡng 1
  const rev = t => grid(0.0005, 0.9995, 4000).reduce((s, u) => { const w = (1 - t) ** 0.25 * u ** (-1 / 1.5); return s + (w > 1 ? t * (w - 1) : 0); }, 0); assert.ok(rev(0.727) > rev(0.6) && rev(0.727) > rev(0.85));
  // Trợ cấp: h(c1 − c0) = độ co giãn không đổi 0,5; tối đa g·h·Δc + tiền thuế quanh nghiệm
  const h = d => 0.2 * (d / 25) ** 0.5, d = 25, eps = 1e-4, dRev = ((15 - d - eps) * h(d + eps) - (15 - d + eps) * h(d - eps)) / 2 / eps; near(dRev + 1.2 * h(d), 0, 1e-6);
  // Thuế phẳng, năng lực Pareto: A đơn điệu đúng khi τ ≤ 1/(1 + ae). Kiểm tra bằng thay đổi số thu của một nhiễu
  const dR = (tau, t1, t2) => { const at = 1.875, e = 0.25, H = 0.02, del = t => (t < t1 ? 0 : t < t1 + H ? (t - t1) / H : t < t2 ? 1 : t < t2 + H ? 1 - (t - t2) / H : 0); let s = 0; const N = 60000, a = 1, b = 6; for (let i = 0; i < N; i++) { const t = a + (b - a) * (i + 0.5) / N, f = at * t ** (-at - 1), q = (del(t + 1e-6) - del(t - 1e-6)) / 2e-6; s += (e / (1 + e) * tau / (1 - tau) * t * q - del(t)) * f * (b - a) / N; } return s; };
  assert.ok(dR(0.8, 1.5, 3) > 0 && dR(0.65, 1.5, 3) < 0 && Math.abs(dR(1 / 1.375, 1.5, 3)) < 2e-3);
});

test('Tương đương Ricardo: đường đi, thế hệ, giới hạn vay, thuế méo mó, bài tập', () => {
  const base = RE.path({ k: null, D: 0.1, N: 15 }); base.C.slice(0, 60).forEach((c, t) => { near(c, 0.8, 1e-10); near(base.A[t], base.B[t], 1e-9); });
  // Tuổi trẻ vĩnh viễn: cộng trực tiếp theo từng thế hệ
  const p = 0.05, D = 0.1, N = 15, Rr = RE.R, T = RE.taxes(D, N), q = (1 - p) / Rr, hum = t => { let s = 0; for (let j = 0; j < 300; j++) s += q ** j * (1 - (T[t + j] ?? 0.2)); return s; };
  const cohorts = [[1, 0]], sim = RE.path({ k: 'horizon', D, N, p });
  for (let t = 0; t < 40; t++) { let C = 0; for (const c of cohorts) { const x = (1 - q) * (c[1] + hum(t)); C += c[0] * x; c[1] = (c[1] + 1 - T[t] - x) * Rr / (1 - p); c[0] *= 1 - p; } cohorts.push([p, 0]); near(C, sim.C[t], 1e-6); }
  near(0.09 * (1 - Math.exp(-0.75)), 0.0475, 1e-4); near((sim.C[0] - 0.8) / D, 0.05, 0.003);
  // Giới hạn vay: hộ tiêu hết; giá trị hiện tại của mọi khoản chi bằng thu nhập
  const b = RE.path({ k: 'borrow', D, N, m: 0.3 }); near(b.C[0] - 0.8, 0.03, 1e-9); near(b.A.at(-1), 0, 1e-3);
  // Thuế trên tiền công: lao động tối ưu và số thu
  const l = RE.path({ k: 'lump', D, N, e: 0.5 }), w = 0.8 ** (-0.5 / 1.5); [0, 5, 15].forEach(t => { const n = argmax(x => w * (1 - l.tau[t]) * x - x ** 3 / 3, 0, 3); near(w * n, l.y[t], 1e-5); near(l.tau[t] * l.y[t], l.T[t], 1e-9); });
  { const X = [0, 5, 15].map(t => l.C[t] - (l.y[t] / w) ** 3 / 3); near(X[0], X[1], 1e-9); near(X[0], X[2], 1e-9); }
  near(0.15 * 0.85 + 0.45 * 0.55, 0.375); near(2 * 0.75 ** 2 / 2, 0.5625); near((0.85 ** 2 + 0.55 ** 2) / 2, 0.5125);
  // Thuế suất thu đúng số cần ở mọi vị trí của slider
  for (const e of [0.1, 0.5, 0.9]) { const r = RE.path({ k: 'lump', D: 0.2, N: 25, e }); for (let t = 0; t < 40; t++) near(r.tau[t] * r.y[t], r.T[t], 1e-9); }
  // Để lại tài sản
  for (const [D0, h] of [[0, 0], [0.5, 0], [1, 0], [1.4, 0.4]]) near(argmax(x => Math.log(2 + D0 - x) + Math.log(4 - D0 + x), 0, 1.9 + D0), h, 1e-4);
  // Tỷ lệ nợ
  let d = 0.2; for (let i = 0; i < 5000; i++) d = (1.01 * d + 0.01) / 1.03; near(d, 0.5, 1e-6); const x = d => (0.03 - 0.01 - 0.02 * d) * d; near(argmax(x, 0, 1), 0.5, 1e-4); near(x(0.5), 0.02 ** 2 / 0.08, 1e-12);
  // Trạng thái dừng có nợ
  const r = 0.031; near(0.05 * (0.8 + (0.8 - r * 0.8) / (r + 0.02)), 0.8, 1e-9); near(0.02 / 0.051, 0.39, 5e-3);
  // Bài 3: tích phân số cho Euler với CARA
  const E = (c1, tau) => { let s = 0, m = 0; for (let i = -4000; i <= 4000; i++) { const z = i / 500, f = Math.exp(-z * z / 2); m += f; s += f * Math.exp(-2 * (2 + 4 * tau - c1 + (1 - tau) * (4 + z))); } return s / m; }, c1 = tau => root(c => Math.exp(-2 * c) - E(c, tau), 0, 5); near(c1(0.25) - c1(0), 0.21875, 1e-4);
});

test('Thuế động: đường tối ưu của Judd, trường hợp log, bài tập', () => {
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const s of [0.5, 0.7, 0.9, 1.1, 1.3, 1.5]) {
    const p = OT.path(s), x = p.C.map(Math.log), w0 = OT.welfare(s, p.c);
    // Euler của nhà tư bản với lợi suất tính từ ngân sách của họ, và nguồn lực
    for (const t of [1, 40, 150, 240]) { const R = (p.C[t] + p.k[t + 1]) / p.k[t]; near((p.C[t] / p.C[t - 1]) ** s / OT.B / R, 1, 1e-8); near(1 - R / OT.Rs(p.k[t]), p.tax[t], 1e-8); near(p.c[t] + p.C[t] + p.k[t + 1] + OT.G, p.k[t] ** 0.3 + 0.9 * p.k[t], 1e-9); }
    // Không nhiễu trơn nào của đường tiêu dùng làm phúc lợi tăng
    for (let j = 0; j < 60; j++) { const c = rnd() * 220, d = 3 + rnd() * 40, m = (rnd() - 0.5) * 0.04, q = OT.fromC(s, x.map((v, t) => v + m * Math.exp(-(((t - c) / d) ** 2)))); if (q.c.every(v => v > 0)) assert.ok(OT.welfare(s, q.c) <= w0 + 2e-7 * Math.abs(w0), `${s}: ${OT.welfare(s, q.c) - w0}`); }
  }
  near(OT.path(1.3).tax[100], 0.17, 5e-3); near(OT.path(1.3).tax[200], 0.72, 5e-3); near(OT.path(1.3).k[100] / OT.KZ, 0.33, 5e-3); near(OT.path(1.3).k[200] / OT.KZ, 0.016, 5e-4); near(OT.path(0.7).tax[100], 0.011, 5e-4); near(OT.path(0.7).tax[200], 0.002, 5e-4);
  // σ > 1: thuế chỉ giảm nhẹ trong những năm đầu, sau đó tăng mãi
  for (const s of [1.1, 1.2, 1.3, 1.4, 1.5]) { const p = OT.path(s); for (let t = 14; t <= 250; t++) assert.ok(p.tax[t] > p.tax[t - 1]); }
  // σ = 1: nhiễu đường vốn, giới hạn 1 − β
  const l = OT.path(1), J = k => { let s = 0; for (let t = 0; t < OT.T; t++) { const c = k[t] ** 0.3 + 0.9 * k[t] - OT.G - k[t + 1] / 0.95; s += 0.95 ** t * Math.log(c); } return s; };
  for (let j = 0; j < 60; j++) { const c = 5 + rnd() * 150, d = 2 + rnd() * 20, m = (rnd() - 0.5) * 0.05; assert.ok(J(l.k.map((v, t) => (t ? v * (1 + m * Math.exp(-(((t - c) / d) ** 2))) : v))) <= J(l.k) + 1e-9); }
  near(l.tax[200], 0.05, 1e-9); near(1 / 0.9025, 1.108, 1e-3); near((1 / 0.9025 - 1 / 0.95) / (1 / 0.9025 - 1), 0.51, 5e-3);
  // Bài tập
  for (const [t, v] of [[1, 0.012], [10, 0.123], [50, 0.787]]) near((1.04 / 1.028) ** t - 1, v, 1e-3); near((1 / 0.96 - 1) / 0.7, 0.0595, 1e-4);
  const n = (1 + Math.sqrt(0.2)) / 2; near(argmax(v => v - 0.5 * v * v - (v * (1 - v) < 0.2 ? 100 * (0.2 - v * (1 - v)) : 0), 0.5, 1), n, 1e-5); near(1 - n, 0.276, 5e-4); near(0.3 - (n - 0.2 - n * n / 2), 0.038, 5e-4);
  // Euler nghịch đảo: chi phí nhỏ nhất theo Δ
  const cost = D => Math.exp(Math.log(2) - D) + (Math.exp(D) + 3 * Math.exp(D)) / 2; near(argmax(D => -cost(D), -1, 1), 0, 1e-6);
});
