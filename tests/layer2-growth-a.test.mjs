// Module 2.5, thẻ 1 đến 4: số trong thẻ và hàm của mô phỏng, tính lại bằng tích phân số, tối ưu hoặc lưới.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as SO from '../js/viz/solow.js';
import * as BG from '../js/viz/balanced-growth-uzawa.js';
import * as RE from '../js/viz/ramsey-equilibrium.js';
import * as OL from '../js/viz/olg-diamond.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const argmax = (f, a, b) => { for (let i = 0; i < 200; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) < f(d)) a = c; else b = d; } return (a + b) / 2; };
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
const ode = (F, x, T, n) => { const h = T / n; let t = 0; const add = (u, v, c) => u.map((y, i) => y + c * v[i]); for (let i = 0; i < n; i++) { const a = F(t, x), b = F(t + h / 2, add(x, a, h / 2)), c = F(t + h / 2, add(x, b, h / 2)), d = F(t + h, add(x, c, h)); x = x.map((y, j) => y + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); t += h; } return x; };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());

test('Solow: trạng thái dừng, ngưỡng CES, bẫy nghèo, công thức đúng', () => {
  const S = (k, o) => ({ s: 0.2, a: 1 / 3, e: 2, k, ...o });
  const q = SO.steady(S(null)); assert.equal(q.length, 1); near(q[0].k, 2.5 ** 1.5, 1e-9); near(SO.path(S(null), 1, 150).at(-1)[1], ode((t, [k]) => [0.2 * k ** (1 / 3) - 0.08 * k], [1], 150, 4000)[0], 1e-6);
  assert.deepEqual(SO.steady(S('diminish')).map(v => [Math.round(v.k * 1e6) / 1e6, v.stable]), [[4, true], [9, false], [25, true]]);
  for (const [k0, z] of [[2, 4], [8.9, 4], [9.1, 25], [60, 25]]) { near(SO.path(S('diminish'), k0, 900, 9000).at(-1)[1], z, 1e-2); near(SO.steady(S('diminish'))[SO.goesTo(S('diminish'), k0)].k, z, 1e-6); }
  // bẫy nghèo: so nghiệm đúng với đổi dấu của k̇/k trên lưới; tại s = 0,25 hai đường chạm nhau ở k = 6,25
  for (let i = 2; i <= 60; i++) { const x = S('diminish', { s: i / 100 }), q = SO.steady(x); q.forEach(v => near(SO.rate(x, v.k), 0, 1e-9)); let c = 0; for (let z = -8; z < 12; z += 0.0037) if (SO.rate(x, Math.exp(z)) > 0 !== SO.rate(x, Math.exp(z + 0.0037)) > 0) c++; assert.equal(q.length, i === 25 ? 2 : c, `${i}`); }
  near(SO.path(S('diminish', { s: 0.25 }), 2, 900, 9000).at(-1)[1], 6.25, 1e-3); near(SO.path(S('diminish', { s: 0.25 }), 6.3, 900, 9000).at(-1)[1], 56.25, 1e-3);
  // tốc độ dài hạn có phụ thuộc s không: thử s từ 0,001 tới 0,999
  for (const e of [0.4, 0.8, 1, 1.1, 1.3, 1.4, 2, 3]) { let ok = true; for (let i = 1; i < 1000; i++) { const x = S("inada", { e, s: i / 1000 }), far = SO.rate(x, e > 1 ? 1e40 : 1e-40); if (e > 1 ? far > 1e-3 : e < 1 && far < -1e-3) ok = false; } assert.equal(SO.allS(S('inada', { e })), ok, `${e}`); } near(SO.sBar(S('inada')), 0.32); near(SO.sBar(S('inada', { e: 0.5 })), 0.04);
  for (const [s, e, n] of [[0.4, 2, 0], [0.33, 2, 0], [0.31, 2, 1], [0.03, 0.5, 0], [0.05, 0.5, 1]]) assert.equal(SO.steady(S('inada', { s, e })).length, n);
  near(SO.f(S('inada'), 7), (1 + Math.sqrt(7)) ** 2 / 4, 1e-12); near(SO.f(S('inada', { e: 0.5 }), 7), 14 / 8, 1e-12);
  for (const [s, e] of [[0.4, 2], [0.03, 0.5]]) { const p = SO.path(S('inada', { s, e }), 1, 3000, 6000); near(Math.log(p.at(-1)[1] / p.at(-2)[1]) / 0.5, SO.limitRate(S('inada', { s, e })), 1e-6); }
  for (let e = 0.4; e < 3.01; e += 0.1) for (let s = 0.02; s < 0.601; s += 0.01) { const x = S('inada', { s, e }); if (Math.abs(e - 1) < 0.01) continue; const none = e > 1 ? SO.limitRate(x) >= -1e-9 : SO.limitRate(x) <= 1e-9; assert.equal(SO.steady(x).length, none ? 0 : 1, `${s} ${e}`); }
});

test('Solow: quy tắc vàng, hiệu quả động, tốc độ, bài tập', () => {
  const m = 0.08, al = 1 / 3, f = k => k ** al, c = s => (1 - s) * f((s / m) ** 1.5);
  near(argmax(c, 0.01, 0.99), al, 1e-6);
  // tiết kiệm quá mức: đổi sang s_G thì tiêu dùng cao hơn mọi lúc; từ s < s_G thì không
  const sw = (s0, s1, t) => (1 - s1) * f(ode((_, [k]) => [s1 * f(k) - m * k], [(s0 / m) ** 1.5], t, 400)[0]) / c(s0);
  for (const t of [0.01, 5, 30, 150]) assert.ok(sw(0.5, al, t) > 1);
  near(sw(0.2, 0.3, 1e-6), 0.875, 1e-5); near(sw(0.2, 0.3, 500), 1.0717, 1e-4); near(root(t => sw(0.2, 0.3, t) - 1, 5, 60), 17.8, 0.05);
  const lam = 2 / 3 * m, x = t => ode((_, [k]) => [0.3 * f(k) - m * k], [2.5 ** 1.5], t, 400)[0] ** (2 / 3); near(x(Math.log(2) / lam), 3.125, 1e-7); near(Math.log(2) / lam, 13, 0.01); near(Math.log(10) / lam, 43.2, 0.05); near(x(43.17), 3.625, 1e-3);
  // tốc độ tổng quát: CES, so với đuôi của nghiệm số
  const S = { k: 'inada', s: 0.3, e: 0.5 }, ks = SO.steady(S)[0].k, h = 1e-4, a = (Math.log(SO.f(S, ks * (1 + h))) - Math.log(SO.f(S, ks * (1 - h)))) / (2 * h), z = SO.path(S, 1, 200, 2000), l = Math.log(Math.abs(z[1000][1] - ks) / Math.abs(z[1200][1] - ks)) / 20; near(l, (1 - a) * m, 1e-4);
  // ẏ/y theo k: giảm dưới k*, tăng lại khi 1 + k > 4s/m
  const gy = k => { const F = k => 2 * k / (1 + k), d = (F(k * 1.0001) - F(k * 0.9999)) / (0.0002 * k); return d * (0.3 * F(k) - m * k) / F(k); }, kc = 4 * 0.3 / m - 1; near(argmax(k => -gy(k), 1, 100), kc, 0.02); assert.ok(kc > 2 * 0.3 / m - 1);
  { const F = k => 2 * k / (1 + k) + 0.01 * Math.sqrt(k), y = k => (F(k * 1.0001) - F(k * 0.9999)) / (0.0002 * k) * (0.3 * F(k) - m * k) / F(k); for (let k = 20; k < 60; k++) assert.ok(y(k + 1) > y(k)); }
  // vốn con người: hội tụ và giá trị riêng
  const H = (_, [k, q]) => { const y = k ** al * q ** al; return [0.2 * y - 0.06 * k, 0.1 * y - 0.06 * q]; }, y = v => v[0] ** al * v[1] ** al, ys = (0.2 ** al * 0.1 ** al * 0.06 ** (-2 / 3)) ** 3;
  for (const v of [[0.1, 20], [30, 0.1]]) near(y(ode(H, v, 900, 9000)) / ys, 1, 1e-5); const A = ode(H, [1, 1], 300, 3000), B = ode(H, A, 50, 500); near(Math.log((ys - y(A)) / (ys - y(B))) / 50, 0.02, 1e-3);
  // nhận dạng: mô phỏng hồi quy chéo và hồi quy hiệu
  const th = Math.exp(-1.6), b = (1 - th) / 30; near(b, 0.0266, 1e-4); near(-Math.log(1 - 15 * b) / 30, 0.017, 1e-4);
  const ols = P => { const n = P.length, mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n; return P.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / P.reduce((s, p) => s + (p[0] - mx) ** 2, 0); };
  near(ols(Array.from({ length: 100000 }, () => { const a = gauss(), v = gauss(); return [a + v, 0.02 - b * v]; })), -b / 2, 3e-4);
  const t2 = 0.6, D = Array.from({ length: 150000 }, () => { const mu = gauss(), q0 = mu / (1 - t2) + gauss() / Math.sqrt(1 - t2 * t2), q1 = t2 * q0 + mu + gauss(), q2 = t2 * q1 + mu + gauss(); return [q1 - q0, q2 - q1]; }); near(ols(D), -(1 - t2) / 2, 0.01);
});

test('Uzawa: mô phỏng so với tích phân khác, trôi của phần thu nhập, KPR và Boppart–Krusell', () => {
  for (const e of [0.4, 1, 1.7]) for (const p of BG.run({ k: null, e, b: 0.02 })) { near(p[1], 3, 1e-9); near(p[2], 1 / 3, 1e-9); near(p[3], 0.02 * p[0], 1e-9); }
  for (const p of BG.run({ k: 'cobb', e: 1, b: 0.03 })) near(p[1], 3, 1e-9);
  // tích phân K trực tiếp với CES viết theo K, L; phần của vốn bằng sai phân
  for (const [e, b] of [[0.6, 0.02], [1.5, 0.02]]) {
    const r = 1 - 1 / e, Y = (t, K) => ((1 / 3) * (Math.exp(b * t) * K / 3) ** r + (2 / 3) * Math.exp((0.02 - b / 2 + 0.01) * r * t)) ** (1 / r), z = BG.run({ k: 'x', e, b }).at(-1);
    const K = ode((t, [k]) => [0.24 * Y(t, k) - 0.05 * k], [3], 100, 5000)[0], y = Y(100, K); near(K / y, z[1], 1e-6); near((Y(100, K * 1.0001) - Y(100, K * 0.9999)) / (2e-4 * y), z[2], 1e-6); assert.ok((e - 1) * (z[2] - 1 / 3) > 0);
  }
  // phản ví dụ bằng tay
  const f = x => 2 * x / (1 + x), x = t => 3 * Math.exp(0.02 * t) - 1, T = Math.log(2) / 0.02; near(f(x(T)) / x(T) * Math.exp(0.02 * T), f(2) / 2, 1e-12); near(argmax(v => -Math.abs((f(x(T) * 1.0001) - f(x(T) * 0.9999)) / (2e-4 * f(x(T))) - v), 0, 1), 1 / 6, 1e-6); near(T, 34.66, 0.01); near(Math.log(9) / 0.02, 109.9, 0.05); near(2 / f(2), 1.5);
  const h = q => (1 + Math.sqrt(q)) ** 2 / 4; near(h(0.25) / 0.25, 9 / 4); near(h(1e12) / 1e12, 0.25, 1e-5);
  // KPR và lớp mở rộng: đạo hàm số
  const du = (u, c, q) => [(u(c * 1.00001, q) - u(c / 1.00001, q)) / (c * 2e-5), (u(c, q * 1.00001) - u(c, q / 1.00001)) / (q * 2e-5)], mrs = (u, c, q) => { const [a, b] = du(u, c, q); return -b / a; };
  const k = (c, q) => (c * Math.exp(-q * q)) ** -1 / -1; for (const l of [0.5, 3]) near(mrs(k, l * 2, 0.4) / mrs(k, 2, 0.4), l, 1e-5);
  const sep = (c, q) => -1 / c - q ** 3 / 3, nu = 0.25, m = (c, q, s) => mrs(sep, c * s ** (1 - nu), q * s ** -nu); near(m(2, 0.4, 1.3) / m(2, 0.4, 1), 1.3, 1e-5);
  const v = z => 1 / (1 + z ** 3 / 3), bk = (c, q) => -1 / (c * v(q * c ** (1 / 3))); near(bk(2, 0.4), sep(2, 0.4), 1e-12);
  // đầu tư ngày càng rẻ: g_Y = n + a + αγ/(1 − α), giá trị K/(qY) không đổi
  const G = (t, [K]) => [0.2 * Math.exp(0.03 * t) * K ** (1 / 3) * Math.exp(0.02 * t * 2 / 3) - 0.05 * K], K1 = ode(G, [5], 300, 6000)[0], K2 = ode((t, y) => G(t + 300, y), [K1], 50, 1000)[0], Yq = (t, K) => K ** (1 / 3) * Math.exp(0.02 * t * 2 / 3); near(Math.log(Yq(350, K2) / Yq(300, K1)) / 50, 0.035, 1e-5); near(Math.log(K2 / K1) / 50, 0.065, 1e-5);
});

test('Ramsey: đường yên ngựa, tin tức về thuế, Ponzi, tỷ lệ tiết kiệm không đổi, chi tiêu công', () => {
  const al = 1 / 3, m = 0.08, p = { r: 0.02, s: 3 }, S = RE.steady(p); near(S.k ** (2 / 3), 2.564, 1e-3); near(m * S.k ** (2 / 3), 0.205, 1e-3); near(RE.stable(p), -0.0729, 1e-4);
  const F = (q, tau, G = 0) => (_, [k, c]) => [k ** al - m * k - c - G, c * ((1 - tau) * (al * k ** (al - 1) - 0.05) - q.r - q.s * 0.02) / q.s];
  // bắn độc lập: chia đôi theo c0 với hệ (có thuế từ T). Quá cao: k cạn; quá thấp: c giảm dưới mức
  const shoot = (q, tau, T, k0) => { let a = 0.2, b = 3; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; let x = [k0, c], hi = null; if (T) x = ode(F(q, 0), x, T, T * 10); for (let j = 0; j < 400 && hi === null; j++) { x = ode(F(q, tau), x, 0.5, 2); const kN = RE.steady(q, tau).k; if (!(x[0] > 0.3 * kN)) hi = true; else if (x[0] > 1.05 * k0 || (k0 > kN && x[0] ** al - m * x[0] - x[1] > 0)) hi = false; } if (hi === false) a = c; else b = c; } return (a + b) / 2; };
  for (const [q, tau, T] of [[{ r: 0.02, s: 2 }, 0.3, 0], [{ r: 0.02, s: 2 }, 0.3, 10], [{ r: 0.03, s: 1 }, 0.4, 5]]) { const R = RE.reform(q, tau, T); near(R.c0 / shoot(q, tau, T, R.old.k), 1, 1e-3); assert.ok(R.c0 > R.old.c && (T ? R.c0 < R.sudden : R.c0 === R.sudden)); R.path.forEach((v, i) => i && assert.ok(v[1] <= R.path[i - 1][1] + 1e-9 && Math.abs(v[2] / R.path[i - 1][2] - 1) < 0.01)); near(R.path.at(-1)[1] / R.now.k, 1, 0.02); }
  near(RE.steady({ r: 0.02, s: 2 }, 0.3).k / RE.steady({ r: 0.02, s: 2 }).k, 0.73, 2e-3); near(0.06 / 0.7, 0.0857, 1e-4);
  // ρ giảm: đường yên ngựa mới tại k* cũ nằm dưới c*
  assert.ok(RE.on(RE.saddle({ r: 0.015, s: 2 }, 0), RE.steady({ r: 0.02, s: 2 }).k) < RE.steady({ r: 0.02, s: 2 }).c && RE.steady({ r: 0.015, s: 2 }).c > RE.steady({ r: 0.02, s: 2 }).c);
  // Ponzi: tích phân ngân sách
  const q = { r: 0.02, s: 2 }, Z = RE.steady(q), r = al * Z.k ** (al - 1) - 0.05, w = (1 - al) * Z.k ** al; near(RE.assets(q, 0.1, 40), ode((_, [a]) => [(r - 0.03) * a + w - 1.1 * Z.c], [Z.k], 40, 2000)[0], 1e-8);
  near(RE.rhat({ r: 0.01, s: 0.75 }), -0.005); near(RE.wealth(-0.005, 100), (Math.exp(0.5) - 1) / 0.005, 1e-9); assert.ok(RE.steady({ r: 0.01, s: 0.75 }).k > (al / m) ** 1.5);
  // tỷ lệ tiết kiệm không đổi: σα m = δ + ρ + σg
   const s2 = 8, r2 = s2 * al * m - 0.05 - s2 * 0.02, qq = { r: r2, s: s2 }; assert.ok(RE.rhat(qq) > 0); const sp = RE.saddle(qq, 0); for (const u of [0.3, 0.6, 1.3]) { const k = u * RE.steady(qq).k; near(RE.on(sp, k) / k ** al, 1 - 1 / s2, 1e-4); }
  const sr = (q, u) => { const k = u * RE.steady(q).k; return 1 - RE.on(RE.saddle(q, 0), k) / k ** al; }; assert.ok(sr(p, 0.3) > sr(p, 0.6) && sr(p, 0.6) > sr(p, 1)); const hi = { r: 0.001, s: 12 }; assert.ok(RE.steady(hi).k ** (2 / 3) * m > 1 / 12 && sr(hi, 0.3) < sr(hi, 0.6) && sr(hi, 0.6) < sr(hi, 1));
  // chi tiêu công tạm thời: c(0) giữa c* − G và c*
  const old = RE.saddle(q, 0), G = 0.2, end = c => ode(F(q, 0, G), [Z.k, c], 10, 400), c0 = root(c => { const x = end(c); return x[1] - RE.on(old, x[0]); }, Z.c - G, Z.c); assert.ok(c0 > Z.c - G + 0.01 && c0 < Z.c - 0.01 && end(c0)[0] < Z.k && end(c0)[1] > c0);
});

test('Diamond: cân bằng bằng tối ưu số, lương hưu từng thế hệ, thừa vốn, nhiều trạng thái dừng, bong bóng', () => {
  const eco = [{ a: 0.35, b: 0.6, n: 0.35 }, { a: 0.2, b: 0.9, n: 0.35 }];
  // vốn ngày sau tìm bằng điểm bất động của tiết kiệm tối ưu, không dùng công thức đóng
  for (const s of eco) for (const t of [0, 0.05, 0.3]) for (const k of [0.05, 0.3]) {
    const w = x => (1 - s.a) * x ** s.a, R = x => s.a * x ** (s.a - 1), sv = q => argmax(z => Math.log(w(k) * (1 - t) - z) + s.b * Math.log(R(q) * z + (1 + s.n) * t * w(q)), 1e-9, w(k) * (1 - t) - 1e-9);
    near(root(q => (1 + s.n) * q - sv(q), 1e-4, 2), OL.next(s, k, t), 1e-6);
  }
  for (const s of eco) for (const t of [0, 0.1]) { let k = 1; for (let i = 0; i < 200; i++) k = OL.next(s, k, t); near(k, OL.steady(s, t), 1e-9); near(s.a * k ** (s.a - 1) / (1 + s.n), OL.om(s, t), 1e-9); }
  near(OL.om(eco[1]), 0.528, 1e-3); const G = OL.gains(eco[1], 0.05, 60); near(G[1][1], 9.2, 0.05); near(G[60][1], 6.7, 0.01); assert.ok(G.every(v => v[1] > 0));
  const H = OL.gains(eco[0], 0.01, 60); assert.ok(H[0][1] > 0 && H.slice(5).every(v => v[1] < 0));
  // đạo hàm lợi ích theo τ tại 0, so với công thức ở bước 5
  for (const s of eco) { const h = 1e-6, w = OL.om(s), A = OL.gains(s, h, 40), B = OL.gains(s, 0, 40); let x = 0; for (let t = 1; t <= 40; t++) { const d = (1 + s.b) * (1 / w - 1) + (1 + s.a * s.b) * (1 / w + s.a * x); near((A[t][1] - B[t][1]) / 100 * (1 + s.b) / h, d, 1e-3); x = s.a * x - (1 + s.a * s.b) / (s.a * (1 + s.b)); } near((1 / w - 1) * (1 + s.b + (1 + s.a * s.b) / (1 - s.a)), (1 + s.b) * (1 / w - 1) + (1 + s.a * s.b) * (1 / w + s.a * x), 1e-6); }
  // lợi ích dừng lớn nhất tại τ_G
  const s = { a: 0.25, b: 0.75, n: 0.35 }, V = t => { const k = OL.steady(s, t); return OL.utility(s, k, k, t); }; near(argmax(V, 0, 0.5), 2 / 21, 1e-5); near(OL.tauG(s), 2 / 21, 1e-12); near(OL.om(s) * 1.35, 1.05, 1e-9); near(1.05 ** (1 / 30) - 1, 0.0016, 1e-4); near(OL.om({ a: 1 / 3, b: 0.5, n: 0.35 }) * 1.35, 2.025, 1e-9); near(2.025 ** (1 / 30) - 1, 0.0238, 1e-4); near(1.35 ** (1 / 30) - 1, 0.01, 1e-4); assert.ok(V(0.01) > V(0));
  // bỏ bớt vốn khi r* < n: thêm hàng ở mọi ngày
  { const e = eco[1], k = OL.steady(e), C = q => q ** e.a - (1 + e.n) * q; assert.ok(C(0.95 * k) > C(k)); } { const e = eco[0], k = OL.steady(e), C = q => q ** e.a - (1 + e.n) * q; assert.ok(C(0.95 * k) < C(k)); }
  // nhiều trạng thái dừng
  const u = { k: 'unique' }, sl = k => (OL.next(u, k + 1e-6) - OL.next(u, k - 1e-6)) / 2e-6; near(OL.next(u, 0.5), 0.5, 1e-12); near(OL.next(u, 2), 2, 1e-12); near(sl(0.5), 4 / 3, 1e-6); near(sl(2), 2 / 3, 1e-6); for (const [z, q] of [[0.49, 0], [0.51, 2], [4, 2]]) { let k = z; for (let i = 0; i < 300; i++) k = OL.next(u, k); near(k, q, 1e-6); }
  // thêm 0,01√k để Inada đúng: vẫn ba trạng thái dừng dương
  { const h = k => 4.5 * k * k / (1 + k) ** 2 + 0.0025 * Math.sqrt(k), d = k => h(k) - k; near(root(d, 1e-7, 1e-4), 6.25e-6, 1e-7); near(root(d, 0.1, 1), 0.495, 1e-3); near(root(d, 1, 5), 2.01, 1e-3); }
  near(OL.wage(u, 1.3), (k => 9 * k / (1 + k) - k * 9 / (1 + k) ** 2)(1.3), 1e-12);
  // bong bóng: chạy hệ (k, b) trực tiếp
  const e = eco[1], w = OL.om(e), bub = (x1, T) => { let k = 0.1, b = x1 * e.b / (1 + e.b) * (1 - e.a) * k ** e.a; for (let i = 0; i < T; i++) { const S = e.b / (1 + e.b) * (1 - e.a) * k ** e.a, q = (S - b) / (1 + e.n); if (q <= 0) return null; b = e.a * q ** (e.a - 1) * b / (1 + e.n); k = q; } return [k, b]; };
  near(bub(1 - w, 20)[0], (e.a / (1 + e.n)) ** (1 / (1 - e.a)), 1e-5); assert.equal(bub(1 - w + 0.01, 60), null); near(bub(0.9 * (1 - w), 100)[1], 0, 1e-9);
});
