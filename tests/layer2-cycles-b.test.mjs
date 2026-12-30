// Module 2.6, thẻ 4 đến 7: hàm của mô phỏng, phản ví dụ và đáp số bài tập, tính lại bằng cách độc lập.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as NK from '../js/viz/new-keynesian-phillips.js';
import * as PO from '../js/viz/nk-policy.js';
import * as MC from '../js/viz/mccall-search.js';
import * as DM from '../js/viz/dmp.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const argmax = (f, a, b) => { for (let i = 0; i < 200; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) < f(d)) a = c; else b = d; } return (a + b) / 2; };
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
const sum = (n, f) => { let s = 0; for (let i = 0; i < n; i++) s += f(i); return s; };

test('Đường Phillips: nghiệm phi tuyến là giá tốt nhất của hãng, phân tán giá theo thế hệ giá, xấp xỉ bậc nhất', () => {
  const { beta: be, eps } = NK, th = 0.75, T = 4, r = NK.solve(null, th, T), row = t => r.rows.find(q => q.t === t);
  // Mức giá và chi phí biên trên một đường dài; sau quý 20 chênh lệch sản lượng coi như 0
  const p = [0]; for (let t = 1; t < 400; t++) p[t] = p[t - 1] + NK.plan(T, t);
  // Phân tán giá tính trực tiếp từ các nhóm hãng theo tuổi của giá
  const old = 200, P = t => t < 0 ? NK.PI0 * t : p[t], star = t => P(t) + Math.log(NK.reset(th, Math.exp(NK.plan(T, t))));
  const disp = t => sum(old, k => (1 - th) * th ** k * Math.exp(-eps * (star(t - k) - P(t)))); near(sum(old, k => (1 - th) * th ** k * Math.exp((1 - eps) * (star(2 - k) - P(2)))), 1, 1e-6);
  const mc = t => (t > 20 ? 1 : Math.exp(2 * row(t).x) * disp(t)) * (eps - 1) / eps;
  for (const t of [0, 1, 3, 5]) { // tối đa hóa giá trị hiện tại của lợi nhuận bằng số
    const v = q => sum(300, k => (be * th) ** k * (Math.exp((1 - eps) * (q - p[t + k])) - mc(t + k) * Math.exp(-eps * (q - p[t + k])))); near(argmax(v, p[t] - 0.2, p[t] + 0.2), star(t), 1e-5);
  }
  near(100 * row(0).x, 1.67, 0.005); [1.5, 1.49, 1.47, 1.46].forEach((x, t) => near(100 * row(t).lin, x, 0.005)); near(sum(4, t => 100 * row(t).lin), 5.9, 0.02);
  const f = NK.solve('forward', th, T).rows; near(100 * f.find(q => q.t === 1).lin, -0.44, 0.005); near(100 * f.find(q => q.t === 4).lin, -0.49, 0.005);
  { const G0 = 0.01, m = 1.02, v = q => sum(400, k => (be * th) ** k * (Math.exp((1 - eps) * (q - (k + 1) * G0)) - m * 5 / 6 * Math.exp(-eps * (q - (k + 1) * G0)))), z = argmax(v, -0.2, 0.2), g = root(h => Math.log(NK.reset(th, Math.exp(h))) + h - z, -0.05, 0.05), lin = 0.25 / 0.2575 * G0 + 0.25 * Math.log(m); near(g, lin, 6e-4); } // hãng ngoại suy
  for (const a of [0.4, 0.6, 0.85]) for (const n of [1, 6, 12]) { assert.ok(NK.average(NK.solve(null, a, n), n) > 0); assert.ok(NK.average(NK.solve('forward', a, n), n) < 0); }
});

test('Đường Phillips: số trong thẻ và bài tập', () => {
  near(NK.slope(0.75).lam, 0.0858, 5e-5); near(NK.slope(0.75).kap, 0.172, 5e-4); near(NK.slope(0.1).lam, 8.11, 5e-3); near(NK.slope(0.1).kap, 16.2, 0.05);
  const D = pi => { let d = 1; for (let i = 0; i < 4000; i++) d = NK.spread(0.75, Math.exp(pi), d); return d; }; near(D(Math.log(1.1) / 4) - 1, 0.046, 5e-4); near(6 * 0.75 / 2 / 0.0625 * (Math.log(1.1) / 4) ** 2, 0.020, 5e-4); near(Math.log(4 / 3) / 6, 0.048, 5e-4); near((4 / 3) ** (1 / 6) - 1, 0.049, 5e-4); near(100 * 0.01 * 0.01 / NK.slope(0.75).kap, 0.06, 5e-3);
  const h = 1e-4, d2 = (Math.log(NK.spread(0.6, Math.exp(h), 1)) + Math.log(NK.spread(0.6, Math.exp(-h), 1))) / h ** 2; near(d2, 6 * 0.6 / 0.4, 1e-3); near(NK.spread(0.6, Math.exp(h), 1) - 1, 6 * 0.6 / 0.8 * h * h, 1e-10);
  // Lợi ích trong quý với σ = 2, φ = 1, A = 1 (Y tự nhiên = 1)
  const u = (x, d) => -Math.exp(-x) - (Math.exp(x) * d) ** 2 / 2; near(u(0.01, 1.0002) - u(0, 1), -(1.5 * 1e-4 + 2e-4), 5e-6);
  const l = 0.25 * 0.2575 / 0.75; near(l * sum(3000, k => (0.99 * 0.9) ** k), 0.79, 5e-3); near(l * sum(3000, k => (0.99 * 0.5) ** k), 0.17, 5e-3); near(l * 0.25 * 3, 0.064, 5e-4);
  near(Math.log(25 / 24), 0.0408, 5e-5); near(l * Math.log(25 / 24), 0.0035, 1e-5); near(16 * 2 * l / 6, 0.46, 5e-3);
  // AR(2) có nghiệm 0,5 và 0,5: tương quan từ biểu diễn trung bình trượt
  const c = [1]; for (let i = 1; i < 200; i++) c[i] = c[i - 1] + (i > 1 ? -0.25 * c[i - 2] : 0); near(sum(199, i => c[i] * c[i + 1]) / sum(200, i => c[i] ** 2), 0.8, 1e-9);
});

test('Chính sách: nguyên lý Taylor bằng trị riêng, phản ứng, kế hoạch tối ưu, bẫy, lời hứa', () => {
  const { beta: b, kappa: k, omega: w } = PO, A = [[1, 1], [k, b + k]], mv = (M, z) => [M[0][0] * z[0] + M[0][1] * z[1], M[1][0] * z[0] + M[1][1] * z[1]];
  for (const fp of [0, 0.5, 0.9, 1.02, 1.5, 3]) for (const fx of [0, 0.5, 2, 5]) assert.equal(PO.taylor(fp, fx) > 0, Math.min(...PO.eig(fp, fx).mod.map(Math.abs)) > 1);
  { const e = PO.eig(0.8); near(e.m, 0.884, 5e-4); near(e.ratio, 0.726, 5e-4); const z = PO.step([e.ratio, 1], 0.8); near(z[0], e.ratio * e.m, 1e-12); near(z[1], e.m, 1e-12); }
  // Phản ứng: đi ngược từ xa, cú sốc tất định suy giảm
  const back = (e, u, fp, fx = 0) => { let z = [0, 0]; for (let t = 400; t >= 0; t--) { const c = z[0] + z[1] + e(t), d = b * z[1] + u(t), x = (c - fp * d) / (1 + fx + fp * k); z = [x, k * x + d]; } return z; };
  const L = (r, fp) => 1 / ((1 - b * r) * (1 - r) + k * (fp - r));
  { const z = back(t => 0.8 ** t, () => 0, 1.5); near(z[0], 1.29, 5e-3); near(z[1], 1.06, 5e-3); near(z[0], (1 - b * 0.8) * L(0.8, 1.5), 1e-9); const y = back(t => 0.8 ** t, () => 0, 3); near(y[0], 0.5, 5e-3); near(y[1], 0.41, 5e-3); }
  { const z = back(() => 0, t => 0.5 ** t, 1.5); near(z[0], -L(0.5, 1.5), 1e-9); near(z[1], 0.5 * L(0.5, 1.5), 1e-9); const a = back(t => -0.1 * 0.9 ** t, () => 0, 1.5); near(a[0], -0.096, 5e-4); near(a[1], -0.151, 5e-4); near(L(0.9, 1.5), 8.78, 5e-3); }
  // Cam kết: tối thiểu hóa trực tiếp bằng Gauss–Seidel trên mức giá (120 quý)
  for (const r of [0, 0.5, 0.8]) {
    const n = 120, J = q => { let s = 0; for (let t = 0; t <= n; t++) { const pi = q[t] - (q[t - 1] ?? 0), pn = q[t + 1] - q[t], x = (pi - b * pn - r ** t) / k; s += b ** t * (pi * pi + w * x * x) / 2; } return s; };
    const z = PO.commitment(r, n), q = PO.level(z); q.push(q.at(-1) * PO.deltaC()); const J0 = J(q); near(J0, PO.loss(z), 1e-3); let sd = 3; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647 - 0.5;
    for (let i = 0; i < 200; i++) { const d = q.map((_, t) => (t <= 100 ? R() * 0.9 ** t : 0)); assert.ok(J(q.map((v, t) => v + 1e-2 * d[t])) > J0); near((J(q.map((v, t) => v + 1e-3 * d[t])) - J(q.map((v, t) => v - 1e-3 * d[t]))) / 2e-3, 0, 1e-6); }
    const D = PO.discretion(r, 400); near(k * D[0][1] + w * D[0][0], 0, 1e-12); near(D[0][1], b * (D[1]?.[1] ?? 0) + k * D[0][0] + 1, 1e-9); assert.ok(PO.loss(D) > PO.loss(z) + 0.01);
  }
  { const c = PO.commitment(0, 300), d = PO.discretion(0, 300); near(PO.loss(c), 0.189, 5e-4); near(PO.loss(d), 0.246, 5e-4); [[c[0], 0.38, -2.27], [c[1], -0.24, -0.86], [d[0], 0.49, -2.96]].forEach(([z, p, x]) => { near(z[1], p, 5e-3); near(z[0], x, 5e-3); }); }
  // Bẫy: lặp kỳ vọng; số nhân bằng sai phân; tham số Eggertsson–Woodford
  const trap = (sg, kp, p, r, g = 0, G = 0.5) => { let z = [0, 0]; for (let i = 0; i < 20000; i++) { const x = p * z[0] + (p * z[1] + r + sg * (1 - p) * (1 - G) * g) / sg; z = [x, b * p * z[1] + kp * x]; } return z; };
  for (const p of [0, 0.3, 0.6]) { const z = trap(1, k, p, PO.RL), y = PO.trap(p); near(z[0], y[0], 1e-6); near(z[1], y[1], 1e-6); near(trap(1, k, p, PO.RL, 1)[0] - z[0] + 0.5, 1 + 0.5 * k * p / PO.trapD(p), 1e-6); }
  { const z = trap(2, 0.02, 0.9, -0.5); near(z[0], -14.3, 0.05); near(4 * z[1], -10.5, 0.05); }
  let z = [1, k]; for (let h = 1; h <= 8; h++) { z = mv(A, z); if (h === 4) near(z[0], 3.17, 5e-3); if (h === 8) near(z[0], 15.8, 0.05); } near(PO.eig(0).mod[1], 1 / PO.eig(0).mod[0] / b, 1e-9); near(0.1 * 1.5 ** 12, 13, 0.03);
  for (const eta of [0.5, 0.9, 1]) for (const kk of [0.001, 0.02, 0.2]) { let v = [1, kk]; for (let i = 0; i < 20000 && v[0] < 1e9; i++) v = [eta * v[0] + v[1], kk * eta * v[0] + (b + kk) * v[1]]; if (Math.abs((1 - eta) * 0.01 - kk) > 1e-9) assert.equal(v[0] < 1, (1 - eta) * (1 - b) > kk); }
});

test('Chính sách: đáp số với κ = 0,172 như ghi trong thẻ', () => {
  const b = 0.99, k = 0.172, w = 0.0286, back = (r, fp) => { let z = [0, 0]; for (let t = 400; t >= 0; t--) { const x = (z[0] + z[1] + r ** t - fp * b * z[1]) / (1 + fp * k); z = [x, k * x + b * z[1]]; } return z; };
  for (const [r, fp, x, p] of [[0.8, 1.5, 1.28, 1.06], [0.8, 3, 0.5, 0.41], [0.9, 1.5, 0.955, 1.507]]) { const z = back(r, fp); near(z[0], x, 5e-3); near(z[1], p, 5e-3); }
  near(back(0.8, 1.5)[1] / k, 6.17, 5e-3); near(back(0.8, 3)[1] / k, 2.38, 5e-3); near(back(0.9, 1.5)[1] / k, 8.76, 5e-3);
  let z = [1, k]; for (let h = 1; h <= 8; h++) { z = [z[0] + z[1], k * z[0] + (b + k) * z[1]]; if (h === 4) near(z[0], 3.18, 5e-3); if (h === 8) near(z[0], 15.9, 0.05); }
  { const x = 0.725, g = 0.884; near(b * g + k * x, 1, 5e-4); near(x, g * x - (0.8 - g), 5e-4); }
  // Cam kết, cú sốc một quý: hệ tuyến tính ba đường chéo của mức giá
  const n = 200, c = 1 + b + k * k / w, u = [1 / c], d = [1 / c]; for (let i = 1; i < n; i++) { const m = c - b * d[i - 1]; d[i] = 1 / m; u[i] = 0; } let p = 0; // p_t = d_t p_{t−1} + ..., d hội tụ tới δ_c
  p = d[n - 1]; near(p, 0.38, 5e-3); near(p * p - p, -0.235, 5e-4); near(-k / w * p, -2.27, 5e-3); near(-k / w * p * p, -0.86, 5e-3);
});

test('McCall: lương bảo lưu bằng lặp Bellman, so sánh tĩnh, học về F, mean–min, lấy mẫu cố định, Burdett–Mortensen', () => {
  const iter = (W, b, be) => { let c = 0; for (let i = 0; i < 20000; i++) c = b + be * W.reduce((s, w) => s + Math.max(w / (1 - be), c), 0) / W.length; return (1 - be) * c; };
  const U = (a, d, n = 4000) => Array.from({ length: n }, (_, i) => a + (d - a) * (i + 0.5) / n), W01 = U(0, 1, 2000);
  for (const [b, be, s] of [[0.4, 0.95, 0.6], [0.2, 0.8, 0.2], [0.8, 0.98, 1]]) near(MC.reserve(b, be, s), iter(U(1 - s, 1 + s, 500), b, be), 2e-3);
  const R9 = iter(W01, 0, 0.9), R2 = iter(W01, 0.2, 0.9); near(R9, 0.627, 6e-4); near(R2, 0.675, 6e-4); near(1 / (1 - R9), 2.68, 0.01); near((iter(W01, 0.01, 0.9) - iter(W01, 0, 0.9)) / 0.01, 0.1 / (1 - 0.9 * R9), 2e-3); near(0.1 / (1 - 0.9 * R9), 0.23, 5e-3);
  const q = be => root(R => (1 - be) * R - be * (1 - R) ** 2 / 2, 0, 1); near(q(0.99), 0.868, 5e-4); near(q(0.999), 0.956, 5e-4);
  // Người học: lặp Bellman ở từng thị trường
  for (const be of [0.5, 0.9, 0.98]) { const [a, c] = MC.learnR(be); near(a, iter([1], 0, be), 1e-9); near(c, iter([2, 10], 0, be), 1e-6); assert.deepEqual(MC.accepted('learn', be), [1, 10]); } near(MC.learnR(0.9)[1], 8.18, 2e-3); near(MC.learnR(0.9)[0], 0.9);
  // Mean–min: thời gian liên tục, F đều
  const mm = (h, r) => (h + 1) / (h + r); near(mm(0.43 / 0.0341, 0.4), 1.046, 5e-4); { const g = 8, rr = 0.0341, lu = 1, b0 = 0.4, R = root(x => x - b0 - lu / rr * (g - x) ** 2 / (2 * g), 0, g), m = (R + g) / 2, l = lu * (1 - R / g); near(m / R, mm(l / rr, b0 / m), 1e-9); } near(mm(0.43 / 0.0341, -4), 1.58, 0.01);
  near(argmax(R => (1 + R) / 2 - 0.02 / (1 - R), 0, 0.999), 0.8, 1e-5); near(0.9 - 0.02 * 5, 0.8); const fix = n => n / (n + 1) - 0.02 * n; assert.equal([1, 2, 3, 4, 5, 6, 7, 8, 9].reduce((a, n) => (fix(n) > fix(a) ? n : a), 1), 6); near(fix(6), 0.737, 5e-4);
  const hz = n => (0.5 * 0.5 ** n + 0.1 * 0.9 ** n) / (0.5 ** n + 0.9 ** n); near(hz(0), 0.3); near(hz(1), 0.243, 5e-4); near(hz(5), 0.12, 5e-4);
  // Burdett–Mortensen: lợi nhuận bằng nhau, lương trung bình bằng tích phân, dòng chảy bằng mô phỏng một người
  const p = 1, b = 0.4, k = 4, top = p - (p - b) / (1 + k) ** 2, F = w => (1 + k) / k * (1 - Math.sqrt((p - w) / (p - b))), G = w => F(w) / (1 + k * (1 - F(w))); near(top, 0.976); near(F(top), 1, 1e-9);
  const n = 20000; near(top - sum(n, i => G(b + (top - b) * (i + 0.5) / n)) * (top - b) / n, 0.88, 1e-4); near((p - b) * k / (1 + k) ** 2, 0.096);
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; let w = null, T = 0, un = 0, low = 0, em = 0; for (let i = 0; i < 300000; i++) { const dt = -Math.log(rnd()) / (1 + k); T += dt; if (w === null) un += dt; else { em += dt; if (w < 0.8) low += dt; } if (rnd() < k / (1 + k)) { const o = p - (p - b) * (1 - k / (1 + k) * rnd()) ** 2; if (w === null || o > w) w = o; } else w = null; } near(un / T, 0.2, 5e-3); near(low / em, G(0.8), 8e-3);
});

test('DMP: cân bằng bằng lặp giá trị, đường đi, kế hoạch xã hội, độ co giãn, bài tập', () => {
  const { P: a } = DM, r = a.rho + a.s, f = DM.f, q = DM.q;
  // Lặp trên giá trị: từ θ tính U, W, J theo lương Nash, kiểm tra gia nhập tự do
  const nash = (th, y, b, g) => { let U = 0; for (let i = 0; i < 40000; i++) { const S = (y - a.rho * U) / r; U = U + (b + f(th) * g * S - a.rho * U) / (1 + a.rho + f(th) * g * a.rho / r); } const J = (1 - g) * (y - a.rho * U) / r, w = y - r * J; return { U, J, w }; };
  for (const [y, b, g] of [[1, 0.4, 0.72], [1, 0.9, 0.3], [1.01, 0.1, 0.9]]) { const th = DM.tight(y, b, g), z = nash(th, y, b, g); near(q(th) * z.J, a.c, 1e-6); near(z.w, DM.wage(th, y, b, g), 1e-6); }
  // Kế hoạch xã hội: phúc lợi của θ không đổi từ u0, tích phân đóng của u(t), tối đa hóa bằng số
  const W = (th, u0, y, b) => { const k = a.s + f(th), us = a.s / k; return y / a.rho - (y - b + a.c * th) * (us / a.rho + (u0 - us) / (a.rho + k)); };
  for (const b of [0.4, 0.8]) for (const u0 of [0.02, 0.3]) near(argmax(t => W(Math.exp(t), u0, 1, b), -4, 3), Math.log(DM.tight(1, b, a.eta)), 1e-5);
  { // chính sách đổi theo thời gian không tốt hơn
    const th = DM.tight(1, 0.4, a.eta), run = g => { let u = 0.2, v = 0; const h = 0.05; for (let t = 0; t < 3000; t += h) { const x = th * g(t, u), un = u + h * (a.s * (1 - u) - f(x) * u), m = (u + un) / 2; v += h * Math.exp(-a.rho * (t + h / 2)) * (1 - m + 0.4 * m - a.c * x * m); u = un; } return v; }, best = run(() => 1);
    for (const g of [t => 1 + 0.3 * Math.exp(-t / 5), t => 1 - 0.3 * Math.exp(-t / 5), (t, u) => 1 + 2 * (u - 0.07), (t, u) => 1 - 2 * (u - 0.07)]) assert.ok(run(g) < best); }
  near(DM.unemp(DM.tight(1, 0.4, 0.72)), 0.07, 5e-3);
  // Đường đi: S bắt đầu lệch thì rời xa
  { const g = 0.72, S = th => a.c / ((1 - g) * q(th)), th = DM.tight(1, 0.4, g); for (const e of [0.999, 1.001]) { let x = S(th) * e; for (let i = 0; i < 4000; i++) { const t = root(z => S(z) - x, 1e-9, 1e4); x += 0.01 * ((r + g * f(t)) * x - 0.6); } assert.ok(Math.abs(x - S(th)) > 5 * Math.abs(S(th) * (e - 1))); } }
  const el = (F, y = 1) => (Math.log(F(y * 1.0001)) - Math.log(F(y * 0.9999))) / 2e-4, th0 = DM.tight(1, 0.4, 0.72), w0 = DM.wage(th0, 1, 0.4, 0.72);
  near(el(y => DM.tight(y, 0.4, 0.72)), 1.72, 5e-3); near(w0, 0.982, 1e-3); near(el(y => DM.rigid(y, w0)), 1 / 0.72 / (1 - w0), 0.05); assert.ok(el(y => DM.rigid(y, w0)) > 70); near(el(y => DM.tight(y, 0.955, 0.052)), 1 / 0.045 * (0.038 + 0.052 * f(DM.tight(1, 0.955, 0.052))) / (0.038 * 0.72 + 0.052 * f(DM.tight(1, 0.955, 0.052))), 0.02);
  near((0.06 / 0.05) ** 2, 1.44, 1e-12); near(DM.rigid(1.005, w0), 1.38, 5e-3); near(th0, 0.98, 5e-3); near(el(y => DM.tight(y, 0.955, 0.052)), 26.6, 0.05);
  for (const b of [0, 0.5, 0.95]) for (const g of [0.05, 0.5, 0.95]) { const e = el(y => DM.tight(y, b, g)); assert.ok(e >= 1 / (1 - b) - 1e-6 && e <= 1 / (1 - b) / 0.72 + 1e-6); }
  // Bài 1, 2: m = 0,5√(uv), ρ + s = 0,05, c = 0,5
  const E = (g, y, c = 0.5) => root(t => (1 - g) * (y - 0.4) / c - 0.1 * Math.sqrt(t) - g * t, 0, 100); near(E(0.5, 1), 1, 1e-9); near(0.045 / 0.545, 0.0826, 5e-5); near(el(y => E(0.5, y)), 1.82, 5e-3); near(E(0.3, 1), 2.30, 6e-3); near(E(0.7, 1), 0.422, 5e-4); near(E(0.3, 1, 0.5 * 2.1), 1, 1e-9); near(E(0.7, 1, 0.5 * 0.45), 1, 1e-9); near(0.045 / (0.045 + 0.5 * Math.sqrt(E(0.3, 1))), 0.056, 5e-4); near(0.045 / (0.045 + 0.5 * Math.sqrt(E(0.7, 1))), 0.122, 5e-4);
  // Bài 3: tìm việc có định hướng, tối ưu của hãng trên lưới (w, θ) dọc đường bàng quan
  { const thP = DM.tight(1, 0.4, a.eta), z = nash(thP, 1, 0.4, a.eta), X = f(thP) * (z.w - a.rho * z.U) / r; const pf = t => q(t) * ((1 - a.rho * z.U) / r - X / f(t)); const t = Math.exp(argmax(x => pf(Math.exp(x)), -4, 4)); near(t, thP, 1e-4); near(pf(t), a.c, 1e-6); }
});
