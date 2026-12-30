// Module 2.12: số trong thẻ và hàm của mô phỏng, tính lại bằng lưới, mô phỏng hoặc định nghĩa gốc.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rng, normal } from '../js/core/simple.js';
import * as PT from '../js/viz/prospect-theory.js';

import * as PB from '../js/viz/present-bias.js';
import * as RI from '../js/viz/rational-inattention.js';
import * as SL from '../js/viz/social-learning.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
const argmax = (f, a, b, n = 20000) => { let m = a; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; if (f(x) > f(m)) m = x; } return m; };

test('Triển vọng: Rabin, trội bậc nhất, bốn kiểu thái độ', () => {
  // CARA từ chối −100/+110 thì từ chối mất 1000 dù phần được là vô hạn
  for (const c of [0.00091, 0.001, 0.002]) { const u = x => -Math.exp(-c * x); assert.ok(u(-100) + u(110) <= 2 * u(0)); assert.ok(u(-1000) / 2 < u(0)); }
  assert.ok(1.1 ** 5 >= 1.55 && 1.1 ** 4 < 1.55);
  let r = 1, up = 0; for (let i = 0; i < 91; i++) { up += r; r /= 1.1; } const lo = 2 * [0, 1, 2, 3, 4].reduce((t, i) => t + 1.1 ** i, 0); near((10010 + (lo - up) / (r / 100)) / 1000, 718, 1);
  const w = PT.wt; near(w(0.25, 0.61), 0.291, 5e-4); near(w(0.5, 0.61), 0.421, 5e-4); near(w(0.05, 0.61), 0.132, 5e-4); near(w(0.95, 0.61), 0.793, 5e-4); near(w(0.05, 0.69), 0.111, 5e-4); near(w(0.95, 0.69), 0.85, 5e-4); near(w(0.5, 0.69), 0.454, 5e-4); near(w(0.01, 0.61), 0.055, 5e-4); near(w(0.01, 0.2), 0.075, 5e-4); near(w(0.2, 0.2), 0.054, 5e-4);
  const X = [[100, 0.5]], Y = [[100, 0.25], [95, 0.25]]; near(PT.separate(X, 0.61), 24.2, 0.05); near(PT.separate(Y, 0.61), 32.7, 0.05); near(PT.ranked(X, 0.61), 24.2, 0.05); near(PT.ranked(Y, 0.61), 23.9, 0.05);
  // V bằng tích phân của trọng số của xác suất đuôi
  const Z = PT.split(6), M = 200000; let I = 0; for (let i = 0; i < M; i++) { const s = (i + 0.5) * 60 / M, x = s ** (1 / 0.88); I += w(Z.reduce((t, [a, p]) => t + (a > x ? p : 0), 0), 0.61) * 60 / M; } near(PT.ranked(Z, 0.61), I, 1e-2);
  for (const g of [0.4, 0.61, 0.9]) for (let n = 2; n <= 8; n++) { assert.ok(PT.ranked(PT.split(n), g) < PT.ranked(X, g)); assert.ok(PT.separate(PT.split(n), g) > PT.separate(X, g) || g > 0.8); }
  const inc = g => { let a = 0; for (let p = 1e-4; p < 1; p += 1e-4) { if (w(p, g) < a) return false; a = w(p, g); } return true; }; assert.ok(inc(0.285) && inc(0.6) && !inc(0.27));
  const ce = (p, g) => 100 * w(p, g) ** (1 / 0.88); near(ce(0.05, 0.61), 10, 0.05); near(0.421 * 200 ** 0.88, 44.6, 0.05); near(0.454 * 2.25 * 100 ** 0.88, 58.8, 0.05); near(ce(0.95, 0.61), 76.9, 0.05); near(ce(0.05, 0.69), 8.3, 0.05); near(ce(0.95, 0.69), 83.1, 0.05);
  near(root(g => w(0.5, 0.61) * g ** 0.88 - w(0.5, 0.69) * 2.25 * 100 ** 0.88, 1, 1000), 274, 0.5);
});

test('Tham chiếu: ngưỡng giá, cân bằng cá nhân, canh bạc, taxi, phần bù cổ phiếu', () => {
  for (const l of [1.25, 2.25, 3]) { const k = (1 + l) / 2; near(PT.cut(l, false), 10 / k, 1e-6); near(PT.cut(l, true), 10 * k, 1e-6); }
  assert.ok(PT.gain(8, 3, true) > 0 && PT.gain(8, 3, false) < 0); near(PT.util([10, -8], [10, -8], 3), 2); near(PT.util([0, 0], [10, -8], 3), -22); near(PT.util([10, -8], [0, 0], 3), -12);
  const mu = (z, l) => z >= 0 ? z : l * z, U = (F, G, l) => F.reduce((t, [x, p]) => t + G.reduce((q, [r, h]) => q + p * h * (x + mu(x - r, l)), 0), 0);
  near(U([[100, 0.2], [0, 0.8]], [[100, 0.2], [0, 0.8]], 3), -12); const Z = [[0, 1]], E = g => [[g, 0.5], [-100, 0.5]];
  near(root(g => U(E(g), Z, 2), 50, 900), 150, 1e-6); near(root(g => U(E(g), E(g), 2), 50, 900), 300, 1e-6); near(root(g => U(E(g), E(g), 2) - U(Z, E(g), 2), 50, 900), 100, 1e-6); near(U(E(200), E(200), 2), -25);
  const V = (W, T) => h => W * h - h * h / 2 + mu(W * h - T, 2); [[2, 6], [3, 8], [4, 8], [3.4, 7.06]].forEach(([W, h]) => near(argmax(V(W, 24), 0, 20), h, 2e-3 + (W === 3.4 ? 5e-3 : 0)));
  const r = rng(3), N = 200000, xi = Array.from({ length: N }, () => normal(r)), m = 0.065, s = 0.2, val = n => xi.reduce((t, x) => { const y = m * n + s * Math.sqrt(n) * x; return t + (y >= 0 ? y : 2.25 * y); }, 0) / N; near(root(val, 0.2, 5), 0.99, 0.04);
  [6.5, 4.6, 2.9, 2, 1.4].forEach((x, i) => near(100 * 0.32272 * 0.2 / Math.sqrt([1, 2, 5, 10, 20][i]), x, 0.051)); near(7.12 / 3.12, 2.28, 0.005); near(3.12 / 2.87, 1.09, 0.005);
});

test('Thiên lệch hiện tại: ba kỳ bằng lưới, vô hạn kỳ, thời điểm làm, thuế, phòng tập', () => {
  for (const [b, d, s] of [[0.5, 1, 0.5], [0.5, 1, 2], [0.7, 0.9, 1], [0.6, 0.95, 3]]) {
    const u = c => PB.u(c, s), m = argmax(x => u(x) + b * d * u(1 - x), 1e-4, 1 - 1e-4), p = argmax(x => u(x) + d * u(1 - x), 1e-4, 1 - 1e-4), c0 = q => argmax(c => u(c) + b * (d * u(q * (1 - c)) + d * d * u((1 - q) * (1 - c))), 1e-4, 1 - 1e-4);
    const S = PB.solve(b, d, s, false), N = PB.solve(b, d, s, true); near(PB.share(b, d, s), m, 1e-4); near(S.real[0], c0(m), 2e-4); near(N.real[0], c0(p), 2e-4); near(S.plan[1] / (1 - S.plan[0]), p, 1e-4);
    assert.equal(Math.sign(Math.round(1e6 * (S.real[0] - N.real[0]))), s < 1 ? 1 : s > 1 ? -1 : 0); const U = x => PB.U0(x, b, d, s); assert.ok(U(S.plan) > U(S.real) && U(S.real) >= U(N.real) - 1e-12);
  }
  const S = PB.solve(0.5, 1, 0.5, false).real, N = PB.solve(0.5, 1, 0.5, true).real; near(N[0], 0.667, 5e-4); near(N[1], 0.267, 5e-4); near(S[0], 0.69, 5e-4); near(PB.solve(0.5, 1, 2, true).real[0], 0.414, 5e-4); near(PB.solve(0.5, 1, 2, false).real[0], 0.411, 5e-4);
  near(PB.U0(S, 0.5, 1, 0.5), 2.4083, 5e-5); near(PB.U0(N, 0.5, 1, 0.5), 2.4076, 5e-5); near(PB.U0(S, 1, 1, 0.5), 3.156, 5e-4); near(PB.U0(N, 1, 1, 0.5), 3.182, 5e-4); near(PB.pay(0.5, 1, 1, false), 0.029, 5e-4);
  // Vô hạn kỳ: nghiệm của phương trình là phản ứng tốt nhất với chính nó, tính bằng tổng 4000 kỳ
  for (const [b, d, R, s] of [[0.7, 0.96, 1.04, 2], [0.7, 0.96, 1.04, 0.5], [0.5, 0.9, 1.05, 3], [0.7, 0.96, 1 / 0.96, 1]]) {
    const A = d * R ** (1 - s), f = x => (1 - x) ** s - A * (1 - (1 - b) * x), q = root(f, 1e-9, 1 - 1e-9), u = c => PB.u(c, s); let n = 0; for (let x = 1e-4; x < 1 - 1e-4; x += 1e-4) if (f(x) * f(x + 1e-4) < 0) n++; assert.equal(n, 1);
    const V = a => { let t = 0, w = 1; for (let i = 0; i < 4000; i++) { t += w * u(q * a); a *= R * (1 - q); w *= d; } return t; }; near(argmax(c => u(c) + b * d * V(R * (1 - c)), Math.max(1e-3, q - 0.05), q + 0.05, 400), q, 3e-4);
    near(1, d * R * (b * q + 1 - q) * (R * (1 - q)) ** -s, 1e-9);
  }
  { const d = 0.96, b = 0.7, q = 0.04 / (0.04 + b * d), W = p => Math.log(p) / (1 - d) + d * Math.log((1 - p) / d) / (1 - d) ** 2, val = (c, p) => Math.log(c) + b * d * (W(p) + Math.log((1 - c) / d) / (1 - d)); near(q, 0.0562, 5e-5); near(val(0.04, 0.04), -57.3, 0.05); near(val(argmax(c => val(c, q), 1e-3, 0.5), q), -58.4, 0.05); near(b * d / (1 - d + b * d), 0.944, 5e-4); }
  // Thời điểm làm: quy nạp lùi trên dãy ngẫu nhiên
  const when = (v, k, b, now, naive) => { const T = v.length, w = t => now === 'cost' ? b * v[t] - k[t] : v[t] - b * k[t]; let next = T - 1; const act = Array(T).fill(false); act[T - 1] = true; for (let t = T - 2; t >= 0; t--) { const fut = naive ? Math.max(...v.slice(t + 1).map((x, i) => x - k[t + 1 + i])) : v[next] - k[next]; if (w(t) >= b * fut) { act[t] = true; next = t; } } return act.indexOf(true) + 1; };
  const e = [3, 5, 8, 13], z = [0, 0, 0, 0]; assert.deepEqual([[1, true], [0.5, true], [0.5, false]].map(([b, n]) => when(z, e, b, 'cost', n)), [1, 4, 2]); assert.deepEqual([[1, true], [0.5, true], [0.5, false]].map(([b, n]) => when(e, z, b, 'gain', n)), [4, 3, 1]);
  const r = rng(5); for (let i = 0; i < 4000; i++) { const v = Array.from({ length: 6 }, () => 10 * r()), k = Array.from({ length: 6 }, () => 10 * r()), b = r(); for (const w of ['cost', 'gain']) assert.ok(when(v, k, b, w, false) <= when(v, k, b, w, true)); }
  // Phòng tập: lợi nhuận tối đa bằng lưới
  for (const h of [0.7, 0.9]) { const fee = p => { let t = 0; const c = h * 0.7 - p; for (let i = 0; i < 2000; i++) t += (0.7 - p - (i + 0.5) * c / 2000) * c / 2000; return t; }, g = p => fee(p) + (p - 0.3) * (0.49 - p), p = argmax(g, 0, 0.4, 400); near(p, 0.09, 1e-3); near(fee(0.09), h === 0.7 ? 0.164 : 0.1836, 1e-6); near(g(0.09), h === 0.7 ? 0.08 : 0.0996, 1e-6); }
});

test('Chú ý hợp lý: tối ưu trực tiếp theo P, trọng số, bản sao, biến chuẩn', () => {
  const l3 = 1 / Math.log(3), H = q => -q * Math.log(q) - (1 - q) * Math.log(1 - q);
  // Hai phương án: tối đa hóa trực tiếp lợi ích trừ chi phí trên lưới (P(A|θ1), P(A|θ2))
  for (const [m, l] of [[0.6, l3], [0.8, l3], [0.35, 0.5]]) {
    const xl = (x, p) => (x > 0 ? x * Math.log(x / p) : 0), val = (a, b) => { const p = m * a + (1 - m) * b; return m * a + (1 - m) * (1 - b) - l * (m * (xl(a, p) + xl(1 - a, 1 - p)) + (1 - m) * (xl(b, p) + xl(1 - b, 1 - p))); };
    let top = [-1]; for (let i = 0; i <= 400; i++) for (let j = 0; j <= 400; j++) { const v = val(i / 400, j / 400); if (v > top[0]) top = [v, i / 400, j / 400]; } const p = RI.best(m, l), R = RI.rule([p, 1 - p], RI.GUESS, l)[0];
    near(top[0], RI.J([p, 1 - p], RI.GUESS, [m, 1 - m], l), 1e-4); if (p < 1) { near(top[1], R[0], 0.01); near(top[2], R[1], 0.01); } else near(m * top[1] + (1 - m) * top[2], 1, 0.01);
  }
  near(RI.best(0.6, l3), 0.7, 1e-6); near(RI.best(0.8, l3), 1); const R = RI.rule([0.7, 0.3], RI.GUESS, l3)[0]; near(R[0], 0.875); near(R[1], 0.4375); near(H(0.6) - H(0.75), 0.111, 5e-4); near(RI.J([0.7, 0.3], RI.GUESS, [0.6, 0.4], l3), 0.649, 5e-4);
  const q = RI.solve(RI.COPY, [0.6, 0.4], l3); near(q[0], 0.7, 1e-3); { const f = (U, m, l) => RI.rule(U.map(() => 1 / U.length), U, l)[0].reduce((t, x, k) => t + x * [m, 1 - m][k], 0); for (const l of [0.2, 0.9, 2]) for (const m of [0.05, 0.5, 0.95]) { assert.ok(f(RI.GUESS, m, l) - f(RI.COPY, m, l) > 1e-3); near(RI.best(m, l), RI.solve(RI.COPY, [m, 1 - m], l)[0], 1e-3); } } const e = n => 0.6 * 3 / (3 + n) + 0.4 / (1 + 3 * n); near(e(1), 0.55); near(e(2), 0.417, 5e-4);
  // Phương án thêm vào làm phương án cũ được chọn nhiều hơn
  const B = [0, 1], C = [0.5, 0.5], mu = [0.75, 0.25], a = RI.solve([B, C], mu, 0.5), b = RI.solve([[1, 0], B, C], mu, 0.5); near(a[0], 0, 1e-6); near(RI.G([0, 1], [B, C], mu, 0.5)[0], 0.9555, 5e-5); near(b[0], 0.828, 1e-3); near(b[1], 0.172, 1e-3); near(b[2], 0, 1e-6); near(RI.G([0.8282, 0.1718, 0], [[1, 0], B, C], mu, 0.5)[2], 0.65, 0.005);
  // Bài toán ngẫu nhiên: G ≤ 1, và không quy tắc ngẫu nhiên nào tốt hơn
  const r = rng(8), dir = n => { const x = Array.from({ length: n }, () => -Math.log(1 - r())), t = x.reduce((s, v) => s + v); return x.map(v => v / t); };
  for (let k = 0; k < 10; k++) { const U = Array.from({ length: 4 }, () => [r(), r(), r()]), m = dir(3), l = 0.1 + 0.3 * r(), p = RI.solve(U, m, l, 20000), v = RI.J(p, U, m, l); assert.ok(Math.max(...RI.G(p, U, m, l)) < 1.001);
    for (let i = 0; i < 300; i++) { const P = [0, 1, 2].map(() => dir(4)), w = [0, 1, 2, 3].map(x => m.reduce((t, y, j) => t + y * P[j][x], 0)); assert.ok(m.reduce((t, y, j) => t + y * P[j].reduce((z, x, c) => z + x * (U[c][j] - l * Math.log(x / w[c])), 0), 0) <= v + 1e-3); } }
  // Hai biến chuẩn với hạn mức: lưới theo cách chia
  const split = (K, s2) => { const c = argmax(x => -(Math.exp(-2 * x) + s2 * Math.exp(-2 * (K - x))), 0, K); return [Math.exp(-2 * c), s2 * Math.exp(-2 * (K - c))]; };
  near(split(2, 100)[0], 1, 1e-3); near(split(3, 100)[0], 0.498, 1e-3); near(split(3, 100)[1], 0.498, 1e-3); near(1 - split(3, 400)[0], 0.004, 5e-4); assert.ok(split(2.35, 100)[0] < 1 && split(2.29, 100)[0] === 1);
  near(argmax(v => -(v + 0.5 * Math.log(1 / v)), 1e-3, 1), 0.5, 1e-3); near(argmax(v => -(2 * v + 0.5 * Math.log(1 / v)), 1e-3, 1), 0.25, 1e-3);
});

test('Học từ người khác: thác, tín hiệu không bị chặn, mạng, giá', () => {
  // Mô phỏng từ định nghĩa: mỗi người tính hậu nghiệm rồi chọn, bàng quan thì theo tín hiệu
  const r = rng(11), run = (q, T) => { let d = 0; const a = []; for (let t = 0; t < T; t++) { const s = r() < q ? 1 : -1, o = d + s, act = o > 0 ? 1 : o < 0 ? -1 : s; a.push(act); if (Math.abs(d) < 2) d += act; } return [a, d]; };
  for (const [q, w, m] of [[0.6, 0.308, 3.8], [0.7, 0.155, 3.4]]) {
    near(SL.limit(q), w, 5e-4); near(2 / (q * q + (1 - q) ** 2), m, 0.06); const R = 60000; let bad = 0, len = 0; const e = Array(8).fill(0);
    for (let k = 0; k < R; k++) { const [a, d] = run(q, 60); if (d < 0) bad++; let x = 0, i = 0; while (Math.abs(x) < 2 && i < 60) x += a[i++]; len += i; for (let t = 0; t < 8; t++) if (a[t] < 0) e[t]++; }
    near(bad / R, w, 0.007); near(len / R, m, 0.06); const W = SL.wrong(q, false); for (let t = 0; t < 8; t++) near(e[t] / R, W[t][1], 0.008); near(W[99][1], w, 1e-3); near(SL.wrong(q, false)[2][1], (1 - q) ** 2 + 2 * q * (1 - q) * (1 - q), 1e-12);
  }
  const C = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c; }, tail = (n, k) => { let t = 0; for (let i = 0; i <= k; i++) t += C(n, i) * 0.6 ** i * 0.4 ** (n - i); return t; }; near(tail(11, 5), 0.247, 5e-4); near(SL.wrong(0.6, true)[100 - 1][1], 0.021, 1.5e-3); near(tail(101, 50), 0.021, 5e-4);
  // Cập nhật Bayes khi mật độ là 2p và 2(1 − p): tích phân số
  for (const pi of [0.2, 0.5, 0.9]) { let A = 0, B = 0; const M = 20000; for (let i = 0; i < M; i++) { const p = (i + 0.5) / M; if (p >= 1 - pi) { A += 2 * p / M; B += 2 * (1 - p) / M; } } near(SL.nextBelief(pi, true), pi * A / (pi * A + (1 - pi) * B), 1e-3); near(SL.nextBelief(pi, false), pi * (1 - A) / (pi * (1 - A) + (1 - pi) * (1 - B)), 1e-3); near((pi * A + (1 - pi) * B) * SL.nextBelief(pi, true) + (1 - pi * A - (1 - pi) * B) * SL.nextBelief(pi, false), pi, 1e-3); }
  const o = SL.wrongOpen(); near(o[0][1], 0.25, 1e-9); near(o[1][1], 0.75 * 0.0625 + 0.25 * 0.5625, 0.01); assert.ok(o[99][1] < 0.06 && o[99][1] < o[20][1]);
  // DeGroot: lũy thừa của T trên mạng sao
  for (const n of [5, 12]) { const T = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === 0 ? 1 / n : j === 0 || j === i ? 0.5 : 0))); let x = T[0].map((_, j) => (j === 0 ? 1 : 0)); for (let t = 0; t < 500; t++) x = T.map(w => w.reduce((s, v, j) => s + v * x[j], 0)); near(x[0], n / (3 * n - 2), 1e-9); near(x[n - 1], n / (3 * n - 2), 1e-9); near((n / (3 * n - 2)) ** 2 + (n - 1) * (2 / (3 * n - 2)) ** 2, (n * n + 4 * (n - 1)) / (3 * n - 2) ** 2); }
  for (const pi of [0.01, 0.5, 0.99]) for (const q of [0.55, 0.9]) assert.ok(q * pi / (q * pi + (1 - q) * (1 - pi)) > pi && (1 - q) * pi / ((1 - q) * pi + q * (1 - pi)) < pi);
});
