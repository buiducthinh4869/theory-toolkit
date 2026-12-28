// Module 2.6, thẻ 1 đến 3: hàm của mô phỏng, phản ví dụ và đáp số bài tập, tính lại bằng cách độc lập với công thức đóng.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as RE from '../js/viz/linear-rational-expectations.js';
import * as RB from '../js/viz/rbc.js';
import * as PI from '../js/viz/permanent-income.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);

test('Kỳ vọng hợp lý: bước nhảy tìm bằng cách bắn, đếm trị riêng, bài tập', () => {
  // Chia đôi c0: đường đi nổ lên hay xuống. Không dùng trị riêng.
  const shoot = (A, B, rho, k0, z0) => { let a = -50, b = 50; const up = c0 => { const q = RE.path(A, B, rho, k0, c0, z0, 250).find(([k, c]) => Math.abs(c) + Math.abs(k) > 1e6); return q ? Math.sign(Math.abs(q[0]) > Math.abs(q[1]) ? q[0] : q[1]) : 0; }, s = up(b); for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (up(m) === s) b = m; else a = m; } return (a + b) / 2; };
  for (const [f, g, r] of [[1.5, 0.8, 0.5], [2.2, 0.1, 0], [1.3, 0.6, 0.6], [0.5, 1.3, 0.4]]) {
    const A = RE.leeper(f, g), { nu, rule } = RE.solve(A, [1, 1], r); assert.equal(nu, 1); near(rule[0] * 0.3 + rule[1], shoot(A, [1, 1], r, 0.3, 1), 1e-4);
  }
  assert.equal(RE.solve(RE.leeper(0.8, 0.8), [1, 1], 0.5).nu, 0); assert.equal(RE.solve(RE.leeper(1.5, 1.1), [1, 1], 0.5).nu, 2);
  const A = [[1, -0.5], [-1, 1.5]], { rule } = RE.solve(A, [1, 0], 0.5); near(rule[0], 1); near(rule[1], 2 / 3); near(shoot(A, [1, 0], 0.5, 1, 0), 1, 1e-4);
  const p = RE.path(A, [1, 0], 0.5, 1, 1.1, 0, 3); near(p[2][0], 0.125); near(p[3][0], -0.1375);
  assert.equal(RE.solve([[1.5, 0], [0, 0.5]], [0, 0], 0).rule, null);                    // đếm đúng nhưng hỏng điều kiện hạng
  // Thiếu trị riêng: mọi đường bị chặn. Thừa: π0 nào cũng nổ.
  for (const q of RE.lines({ k: 'few', f0: 0.8, g: 0.8, r: 0.5, e: 0.4 })) assert.ok(q[1].every(v => Math.max(...v.map(Math.abs)) < 10));
  for (let c = -5; c <= 5; c += 0.05) { const q = RE.path(RE.leeper(1.5, 1.1), [1, 1], 0.5, 0, c, 1, 200).at(-1); assert.ok(Math.abs(q[0] - q[1]) > 1e3 || Math.abs(q[1]) > 1e3); }
  // Sunspot Markov, tiền báo trước T = 10 kỳ, a = 0,9, phê phán Lucas
  for (const a of [2, -2, 1.25]) { const q = (1 + 1 / a) / 2; near(a * (q - (1 - q)), 1); }
  let v = 1; for (let t = 9; t >= 0; t--) v = 0.9 * v; near(v, 0.349, 5e-4);
  const sum = rho => { let s = 0; for (let j = 0; j < 6000; j++) s += 0.05 * 0.99 ** j * rho ** j; return s; }; near(sum(0.5), 0.099, 1e-4); near(sum(1), 5, 1e-6);
  // Tài khóa chủ động: tăng thuế một kỳ làm π0 giảm 1/g, nợ thực về 0 từ kỳ sau
  const g = 1.1, f = 0.5, pi0 = 0.3 - 1 / g, l1 = g * (0.3 - pi0) - 1 + f * pi0; near(l1 - f * pi0, 0);
});

test('RBC: nghiệm tuyến tính so với quy hoạch động phi tuyến, mômen HP so với lọc trực tiếp, bài tập', () => {
  // Lặp chính sách bằng bắn trên hệ phi tuyến không bất định: sau cú sốc nhỏ, tìm C0 để hội tụ
  const al = 1 / 3, be = 0.99, nl = (nu, rho, de, z0) => {
    const r = 1 / be - 1 + de, KY = al / r, N = 0.3, K = N * KY ** (1 / (1 - al)), Y = K / KY, C = Y - de * K, chi = (1 - al) * Y / N / C / N ** (1 / nu);
    const labor = (z, k, c) => ((1 - al) * z * k ** al / (chi * c)) ** (1 / (1 / nu + al)), sim = c0 => {
      let k = K, c = c0, lz = z0; for (let t = 0; t < 400; t++) { const n = labor(Math.exp(lz), k, c), y = Math.exp(lz) * k ** al * n ** (1 - al), k1 = y + (1 - de) * k - c; if (k1 < 0.5 * K) return 1; if (k1 > 1.5 * K) return -1; lz *= rho; let a = c / 5, b = c * 5; for (let i = 0; i < 60; i++) { const m = (a + b) / 2, n1 = labor(Math.exp(lz), k1, m), R = al * Math.exp(lz) * (n1 / k1) ** (1 - al) + 1 - de; if (m < be * R * c) a = m; else b = m; } k = k1; c = a; }
      return 0; };
    let a = C * 0.9, b = C * 1.1; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (sim(m) > 0) b = m; else a = m; }
    return [Math.log(a / C) / z0, Math.log(labor(Math.exp(z0), K, a) / N) / z0]; };
  for (const [nu, rho, de] of [[4, 0.979, 0.025], [1, 0.5, 0.1], [4, 0.9, 1]]) { const m = RB.model({ nu, rho, de }), [c, n] = nl(nu, rho, de, 1e-3); near(m.c[1], c, 2e-3); near(m.n[1], n, 4e-3); }
  const b = RB.model({}); near(b.y[1], 1.5, 5e-3); near(b.n[1], 0.75, 5e-3); near(b.c[1], 0.562, 5e-4); near(b.c[0], 0.526, 5e-4); near(b.i[1], 4.51, 5e-3); near(b.i[1] - b.y[1], 3.01, 5e-3);
  // Lọc HP bằng cách giải hệ năm đường chéo trên một chuỗi dài
  const hp = x => { const n = x.length, A = x.map(() => [0, 0, 0, 0, 0]); for (let i = 0; i < n; i++) A[i][2] = 1; for (let i = 0; i < n - 2; i++) { const d = [1, -2, 1]; for (let p = 0; p < 3; p++) for (let q = 0; q < 3; q++) A[i + p][q - p + 2] += 1600 * d[p] * d[q]; } const y = [...x]; for (let i = 0; i < n; i++) for (let h = 1; h <= 2 && i + h < n; h++) { const f = A[i + h][2 - h] / A[i][2]; for (let j = 0; j <= 2; j++) A[i + h][2 - h + j] -= f * A[i][2 + j]; y[i + h] -= f * y[i]; } for (let i = n - 1; i >= 0; i--) { for (let h = 1; h <= 2 && i + h < n; h++) y[i] -= A[i][2 + h] * y[i + h]; y[i] /= A[i][2]; } return x.map((v, i) => v - y[i]); };
  let sd0 = 3; const u = () => (sd0 = (sd0 * 16807) % 2147483647) / 2147483647, g = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()), std = x => Math.sqrt(x.reduce((t, v) => t + v * v, 0) / x.length);
  const p = RB.run(b, 60000, () => 0.72 * g()), Y = std(hp(p.map(q => q.y))); near(Y, RB.sd(b, 'y'), 0.03); for (const v of ['c', 'i', 'n']) near(std(hp(p.map(q => q[v]))) / Y, RB.sd(b, v) / RB.sd(b, 'y'), 0.03);
  const rel = (m, v) => RB.sd(m, v) / RB.sd(m, 'y'); near(RB.sd(b, 'y'), 1.41, 6e-3); near(rel(b, 'c'), 0.41, 6e-3); near(rel(b, 'i'), 3, 6e-3); near(rel(b, 'n'), 0.5, 6e-3); near(rel(b, 'w'), 0.52, 6e-3); near(RB.sd(RB.model({ nu: 0 }), 'y'), 0.94, 6e-3);
  const h = RB.model({ nu: Infinity }); near(h.y[1], 1.77, 5e-3); near(h.n[1], 1.15, 5e-3); near(RB.sd(h, 'y'), 1.66, 6e-3); near(rel(h, 'n'), 0.65, 6e-3); near(rel(h, 'w'), 0.38, 6e-3);
  const t = RB.run(RB.model({ rho: 0 }), 2, i => (i ? 0 : 1)); near(t[0].y, 2.01, 6e-3); near(t[1].y, 0.02, 5e-3); near(RB.model({ rho: 0 }).n[1], 1.52, 5e-3); near(RB.model({ rho: 0.9 }).n[1], 1.14, 5e-3);
  const f = RB.run(RB.model({ de: 1, rho: 0.9 }), 2, i => (i ? 0 : 1)); near(f[1].y, 1.2333, 1e-4); near(f[2].y, 1.2211, 1e-4); near(f[1].n, 0, 1e-9);
  // Tin tức: z tăng từ quý 4. Tìm c0 bằng chia đôi trên hệ tuyến tính, không dùng trị riêng. Tự tương quan sau lọc HP.
  { const r = 1 / 0.99 - 0.975, et = 4 / (1 + 4 / 3), th = 1 + 2 / 3 * et, sc = 1 - 0.025 / 3 / r, br = 0.99 * r, Z = t => (t < 4 ? 0 : 0.979 ** (t - 4)), Yy = (t, k, c) => th * (Z(t) + k / 3) - 2 / 3 * et * c;
    const end = c0 => { let k = 0, c = c0; for (let t = 0; t < 600; t++) { k = 0.975 * k + 3 * r * (Yy(t, k, c) - sc * c); c = (c + br * (th * (Z(t + 1) + k / 3) - k)) / (1 + br * 2 / 3 * et); if (Math.abs(k) > 1e4) break; } return k; };
    let lo = -5, hi = 5; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (end(m) > 0) lo = m; else hi = m; } near(lo, 0.375, 1e-3); near(-et * lo, -0.64, 5e-3); }
  const ac = x => { let a = 0, d = 0; for (let t = 1; t < x.length; t++) { a += x[t] * x[t - 1]; d += x[t] ** 2; } return a / d; }; near(ac(hp(p.map(q => q.y))), 0.72, 0.02); near(ac(hp(RB.run(RB.model({ rho: 0 }), 60000, () => g()).map(q => q.y))), -0.07, 0.02);
  near(Math.sqrt(2 / 3 / 4 / 0.67), 0.499, 5e-4); near(0.9 ** 0.8, 0.919, 5e-4); near(0.9 ** (1.6 / 3), 0.945, 5e-4);
});

test('Thu nhập thường xuyên: tối ưu số, giới hạn vay, CARA, hiệp phương sai, bài tập', () => {
  // Ngân sách trọn đời và Euler: tiêu dùng của mô phỏng hằng ngoài kỳ có tin, tài sản không nổ
  for (const r of [0.03, 0.04, 0.1]) for (const rho of [0, 0.9, 1]) {
    const p = PI.path(null, r, rho, 0.5, 200); for (let t = 1; t <= 200; t++) if (t !== PI.S) near(p[t][0], p[t - 1][0], 1e-7); near(p[5][0] - p[4][0], PI.mpc(r, rho), 1e-6); assert.ok(Math.abs(p[200][1]) < 200);
    let sum = 0; for (let j = 0; j < 3000; j++) sum += r / (1 + r) * (rho / (1 + r)) ** j; near(sum, PI.mpc(r, rho), 1e-6);
    // Cấm nợ: a ≥ 0, tiêu dùng không giảm, chỉ tăng ở kỳ tài sản bằng 0 (điều kiện Euler đủ cho bài toán lõm)
    const b = PI.path('borrow', r, rho, 0.5, 60, false), h = PI.path('borrow', r, rho, 0.5, 60); for (const [q, s0] of [[b, 1], [h, PI.S + 1]]) for (let t = s0; t <= 60; t++) { assert.ok(q[t][1] >= 0 && q[t][0] >= q[t - 1][0] - 1e-6); if (q[t][0] > q[t - 1][0] + 1e-4) assert.ok(q[t][1] < 1e-4); }
  }
  near(PI.path(null, 0.04, 0, 0, 3)[0][0], 11.11, 5e-3); const b = PI.path('borrow', 0.04, 0, 0); near(b[0][0], 10); near(b[15][0], 12, 1e-6); near(PI.jump('borrow', 0.04, 0), 0.12, 2e-3); near(PI.mpc(0.04, 0), 0.04, 2e-3);
  // CARA: phương trình Euler kiểm bằng tích phân số trên cú sốc chuẩn
  const E = f => { let s = 0; const h = 0.01; for (let x = -8; x <= 8; x += h) s += f(x) * Math.exp(-x * x / 2) * h / Math.sqrt(2 * Math.PI); return s; };
  for (const [r, rho, sg] of [[0.04, 1, 0.5], [0.05, 0.8, 0.4]]) { const m = PI.mpc(r, rho), P = PI.buffer('quadratic', r, rho, sg); near(E(x => Math.exp(-PI.GAMMA * (r * P + m * sg * x))), 1, 1e-6); const q = PI.path('quadratic', r, rho, sg, 20); near(q[12][0] - q[11][0], r * P, 1e-6); near(q[5][0] - q[4][0], r * P + m, 1e-6); }
  near(PI.buffer('quadratic', 0.04, 1, 0.5), 1.5625, 1e-9); near(20 - 10 / 0.936, 9.32, 5e-3);
  // Bài tập: tăng trưởng AR(1), trúng thưởng, OLS và biến công cụ, mômen có biết trước, Π
  const g = f => { let s = 0, ps = 0; for (let j = 0; j < 3000; j++) { ps = 1 + f * ps; s += ps * 1.04 ** -j; } return s * 0.04 / 1.04; }; near(g(0.3), 1.405, 5e-4); near(g(0.4), 1.625, 1e-6); near(1.04 * (50 + 26 + 10 - (0.04 / 1.04 * 76 + 10)), 76, 1e-9);
  let sd0 = 5; const u = () => (sd0 = (sd0 * 16807) % 2147483647) / 2147483647, n = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()), N = 400000, cov = (a, b, k) => { let s = 0; for (let t = 5; t < N - 5; t++) s += a[t] * b[t + k]; return s / (N - 10); };
  const dy = [0], dc = [0]; for (let t = 1; t < N; t++) { const e = n(); dy.push(0.4 * dy[t - 1] + e); dc.push(0.5 * dy[t] + 0.5 * 1.625 * e); } near(cov(dc, dy, -1) / cov(dy, dy, 0), 0.2, 0.01); near(cov(dc, dy, 0) / cov(dy, dy, 0), 1.18, 0.01); near(cov(dc, dy, -1) / cov(dy, dy, -1), 0.5, 0.02);
  const zA = [], zB = [], ep = []; for (let t = 0; t <= N; t++) { zA.push(0.1 * n()); zB.push(0.1 * n()); ep.push(Math.sqrt(0.03) * n()); } const Y = [0], C = [0], C0 = [0]; for (let t = 1; t < N; t++) { Y.push(zA[t] + zB[t] + ep[t] - ep[t - 1]); C.push(zA[t + 1] + zB[t] + 0.05 * ep[t]); C0.push(0.64 * (zA[t] + zB[t]) + 0.05 * ep[t]); }
  const S3 = (a, b) => cov(a, b, -1) + cov(a, b, 0) + cov(a, b, 1); near(S3(C, Y) / S3(Y, Y), 1, 0.05); near(cov(C, Y, 1) / cov(Y, Y, 1), -0.283, 0.02); near(S3(C0, Y) / S3(Y, Y), 0.64, 0.05); near(cov(C0, Y, 0), 0.0143, 3e-4); near(cov(Y, Y, 0), 0.08, 1e-3);
  near(2 * PI.mpc(0.04, 0.9) ** 2 * 0.01 / 0.08, 0.0204, 5e-5);
});
