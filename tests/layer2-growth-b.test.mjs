// Module 2.5, thẻ 5–7 và 10: số trong thẻ và hàm của mô phỏng, tính lại bằng tích phân, tối ưu hoặc mô phỏng độc lập.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as AK from '../js/viz/ak-human-capital.js';
import * as RV from '../js/viz/romer-varieties.js';
import * as SC from '../js/viz/schumpeterian.js';
import * as CG from '../js/viz/climate-growth.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const argmax = (f, a, b) => { for (let i = 0; i < 200; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) < f(d)) a = c; else b = d; } return (a + b) / 2; };
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
const rk = (F, y, h, n) => { for (let i = 0; i < n; i++) { const st = (k, c) => y.map((v, j) => v + c * k[j]), a = F(y), b = F(st(a, h / 2)), c = F(st(b, h / 2)), d = F(st(c, h)); y = y.map((v, j) => v + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); } return y; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

test('AK: tối ưu so với các quy tắc khác, thuế, Ramsey có thuế', () => {
  const [A, d, r, s, n] = [0.12, 0.05, 0.02, 2, 0.01];
  // Lợi ích của quy tắc c = ηk tính bằng tổng Riemann; tốt nhất tại φ
  const U = eta => { let v = 0; const h = 0.1, G = A - d - n - eta; for (let t = h / 2; t < 1500; t += h) v += h * Math.exp(-(r - n) * t) * (eta * Math.exp(G * t)) ** (1 - s) / (1 - s); return v; };
  near(argmax(U, 0.02, 0.05), 0.035, 1e-4); near(AK.growth(0.07), 0.025); near(AK.growth(0.07, 0.25), 0.01625); near(0.085 / 0.12, 0.708, 1e-3); near(Math.exp(-0.4375), 0.646, 1e-3); near(Math.log(1.25) / 0.00875, 25.5, 0.01);
  near(AK.kstar(0.8, 0), 4.85, 0.005); near(AK.kstar(0.8, 0.25), 3.08, 0.005); near(AK.growth(AK.priv('external', 1, 0.8)), 0.013); near(AK.growth(AK.social('external', 1, 0.8)), 0.025);
  // Đường yên ngựa: bắn từ k = 1 với c(0) của mô phỏng, tới gần k* mà không lệch
  for (const [a, tau] of [[0.8, 0], [0.8, 0.25], [0.6, 0.5], [0.7, 0.25]]) {
    const F = ([k, c]) => [A * k ** a - d * k - c, c * ((1 - tau) * (a * A * k ** (a - 1) - d) - r) / s], S = AK.saddle(a, tau);
    const [k] = rk(F, [1, S.zAt(0)], 0.05, 800), p = AK.path('linear', a, tau)[40]; near(a * Math.log(k), p[1], 2e-3);
  }
});

test('Lucas: vô số cách lệch trên BGP không cải thiện; công thức; Barro; Uzawa–Lucas; AK ngẫu nhiên', () => {
  const [al, psi, B, sg] = [0.25, 0.417, 0.05, 2], m = (1 - al + psi) / (1 - al), dd = B - 0.009 * (1 + (sg - 1) * m);
  near(m, 1.556, 1e-3); near(m * 0.009, 0.014, 1e-5); near((m * B - dd) / sg, 0.025, 5e-4); near((m * B - dd) / sg / m, 0.016, 5e-4);
  // Hộ coi h_a(t) = e^{g_h t} là cho trước. Đổi thời gian học một đợt, giữ k: lợi ích biến đổi bậc hai. Hằng số: n = 0, δ = 0,05
  for (const plan of [false, true]) {
    const del = 0.05, gh = plan ? (m * B - dd) / sg / m : (B - dd) / (1 + (sg - 1) * m), g = m * gh, yk = (del + dd + sg * g) / al, u0 = 1 - gh / B, k0 = (u0 ** (1 - al) / yk) ** (1 / (1 - al));
    const V = eps => { let h = 1, v = 0; const dt = 0.02; for (let i = 0; i < 40000; i++) { const t = (i + 0.5) * dt, bump = Math.exp(-(((t - 20) / 6) ** 2)) - Math.exp(-(((t - 45) / 6) ** 2)) * 0.6, u = Math.min(1, u0 + eps * bump), h1 = h * Math.exp(B * (1 - u) * dt), hm = Math.sqrt(h * h1), k = k0 * Math.exp(g * t), ha = plan ? hm : Math.exp(gh * t), y = k ** al * (u * hm) ** (1 - al) * ha ** psi, c = y - (del + g) * k; v += dt * Math.exp(-dd * t) * c ** (1 - sg) / (1 - sg); h = h1; } return v; };
    const e = 0.02, D = (V(e) - V(-e)) / (2 * e), D2 = (V(e) - 2 * V(0) + V(-e)) / e ** 2; assert.ok(D2 < 0); near(D / D2, 0, 2e-3);
  }
  const [A, a, d, r, s] = [0.5, 0.25, 0.05, 0.02, 2], yk = t => A ** (1 / (1 - a)) * t ** (a / (1 - a)), g = t => ((1 - t) * (1 - a) * yk(t) - d - r) / s, W = t => ((1 - t) * yk(t) - d - g(t)) ** (1 - s) / (1 - s) / (r - (1 - s) * g(t));
  near(argmax(g, 0.02, 0.9), 0.25, 1e-5); near(argmax(W, 0.1, 0.6), 0.25, 1e-5); near(g(0.25), 0.0353, 1e-4); near((0.75 * yk(0.25) - 0.07) / 2, 0.05875, 1e-9);
  // Uzawa–Lucas: tích phân ba phương trình gốc bằng các giá bóng rồi so với nghiệm logistic
  const [al2, B2, n2, d2] = [1 / 3, 0.07, 0.01, 0.05], zs = (B2 + n2 + d2) / al2; near(zs, 0.39); near(Math.log(2) / ((1 - al2) * zs), 2.7, 0.05);
  const w = rk(([p1, p2]) => { const ke = (p2 * B2 / (p1 * (1 - al2))) ** (1 / al2), z = ke ** (al2 - 1); return [-p1 * (al2 * z - d2 - n2), -p2 * B2]; }, [1, 30], 0.001, 5000);
  const Z = ([p1, p2]) => ((p2 * B2 / (p1 * (1 - al2))) ** (1 / al2)) ** (al2 - 1), z0 = Z([1, 30]); near(Z(w), zs / (1 + (zs / z0 - 1) * Math.exp(-(1 - al2) * zs * 5)), 1e-8);
  // Nhánh ổn định Uzawa–Lucas: véctơ riêng thỏa hệ tuyến tính (sai phân), và ln(k/h) giảm theo z
  for (const [sg, rr] of [[0.2, 0.07], [1, 0.03], [3, 0.02]]) { const g = (B2 - rr + n2) / sg, us = 1 - g / B2, cs = zs - d2 - n2 - g, mu = (1 - al2) * zs, F = ([z, c, u]) => [(1 - al2) * z * (zs - z), c * ((al2 * z - d2 - rr) / sg - (z - c - d2 - n2)), u * (B2 * u - c + zs - d2 - n2 - B2)], hc = cs * (1 - al2 / sg) / (cs + mu), e = [1, hc, us * hc / (B2 * us + mu)], q = 1e-6, p = [zs, cs, us]; assert.ok(us > 0 && us < 1 && cs > 0); F(p).forEach(v => near(v, 0, 1e-12)); const up = F(p.map((v, i) => v + q * e[i])), dn = F(p.map((v, i) => v - q * e[i])); e.forEach((v, i) => near((up[i] - dn[i]) / (2 * q), -mu * v, 1e-7)); assert.ok(e[2] / us - 1 / mu < 0); }
  // AK ngẫu nhiên: giá trị của quy tắc c = ηk có dạng đóng của kỳ vọng loga chuẩn; tốt nhất tại φ
  for (const q of [0.5, 3]) { const [R, nu] = [0.05, 0.2], ph = (0.04 - (1 - q) * (R - q * nu * nu / 2)) / q, V = eta => { const e = (1 - q) * (R - eta - nu * nu / 2) + (1 - q) ** 2 * nu * nu / 2; return eta ** (1 - q) / (1 - q) / (0.04 - e); }; near(argmax(V, ph * 0.7, ph * 1.3), ph, 1e-6); }
});

test('Romer: giá, lợi nhuận, cân bằng tĩnh; tốc độ cân bằng và tối ưu; trợ cấp', () => {
  for (const e of [1.5, 3, 8]) {
    const a = 1 - 1 / e, LE = 0.8, x = p => argmax(v => LE ** (1 - a) * v ** a - p * v, 0, 3 * LE), p = argmax(q => (q - 1) * x(q), 1, 1 / a * 3); near(p, 1 / a, 1e-3 * p);
    const pi = (1 / a - 1) * x(1 / a), po = LE ** (1 - a) * x(1) ** a - x(1); near(pi, a ** (2 * e) / (e - 1) * LE, 1e-6); near(po, a ** e / (e - 1) * LE, 1e-6); assert.ok(po / pi > Math.E);
    near(LE ** (1 - a) * x(1 / a) ** a, a ** (2 * e - 2) * LE, 1e-6); near(a ** (2 * e - 2) - a ** (2 * e), (2 * e - 1) / (e - 1) * a ** (2 * e) / (e - 1), 1e-12);
  }
  near(RV.profit, 0.0439, 1e-4); near(RV.profitOpt, 0.1481, 1e-4); near(RV.g1(1), 0.02, 1e-12); near(RV.g1opt(1), 0.045, 1e-12);
  // φ = 1: điểm dừng của phương trình lao động; phúc lợi của tỷ lệ nghiên cứu cố định lớn nhất tại g°
  const [al, sg, r, h] = [RV.AL, 2, 0.02, 0.11], LE = root(l => (al * h * l - r) / sg - h * (1 - l), 0, 1); near(h * (1 - LE), RV.g1(1), 1e-9);
  near(h * argmax(q => (1 - q) ** (1 - sg) / (1 - sg) / (r - (1 - sg) * h * q), 0, 0.99), 0.045, 1e-6);
  const z = 0.045 / 0.11; near(root(l => (h * l / (1 - z) - r) / sg - h * (1 - l), 0, 1), 1 - z, 1e-9);     // hai trợ cấp: hệ số α biến mất
  near(Math.log((1 / (1 - 0.02 / 0.11)) * RV.profitOpt / RV.netMono), 0.5, 1e-3);
});

test('Jones: tốc độ dài hạn, tỷ lệ tối ưu bằng tối ưu trực tiếp, đường chuyển tiếp thỏa Euler, bài tập', () => {
  near(RV.share(0.5), 0.2105, 1e-4); near(RV.shareOpt(0.5), 1 / 3, 1e-12); near(RV.share(0.5, 0.3), 0.276, 1e-3);
  // Nhà kế hoạch: từ đường cân bằng tối ưu, đổi s một đợt không cải thiện
  const [ph, sg, r, n] = [0.5, 2, 0.02, 0.01], g = 0.02, W = (s0, eps) => { let N = 1, v = 0; const dt = 0.05, k = g / s0; for (let i = 0; i < 40000; i++) { const t = (i + 0.5) * dt, s = s0 + eps * (Math.exp(-(((t - 30) / 8) ** 2)) - 0.5 * Math.exp(-(((t - 70) / 8) ** 2))), f = m => k * m ** ph * s * Math.exp(n * t), N1 = N + dt * f(N + dt / 2 * f(N)); v -= dt * Math.exp(-(r - n) * t) / ((N + N1) / 2 * (1 - s)); N = N1; } return v; };
  const slope = s => { const e = 0.01; return [(W(s, e) - W(s, -e)) / (2 * e), (W(s, e) - 2 * W(s, 0) + W(s, -e)) / e ** 2]; };
  const [a1, a2] = slope(1 / 3), [b1, b2] = slope(0.21); assert.ok(a2 < 0 && Math.abs(a1 / a2) < 3e-3 && Math.abs(b1 / b2) > 0.05);
  // Đường của mô phỏng: r suy từ định giá bằng sáng chế khớp với Euler theo sai phân
  for (const phi of [-1, 0.5]) for (const z of [0.3, 0.5]) { const p = RV.path({ k: 'phi', phi, z, l: 1 }); for (const t of [25, 60, 120]) { const c = (p[t + 1][2] - p[t - 1][2]) / 2, gn = p[t][1]; let lnN = p[t][2]; const s = root(q => { const x = gn / q; return RV.AL / (1 - z) * x * (1 - q) + (1 - phi) * gn - RV.RHO - RV.SIG * c; }, 0.01, 0.9), s1 = Math.exp(p[t][2]), S0 = 1 - RV.share(phi); near(gn / (RV.gN(phi) / RV.share(phi)), s * Math.exp(0) * Math.exp((phi - 1) * (Math.log(s1 * S0 / (1 - s))) + RV.NP * t), 3e-3); } near(p[160][1], RV.gN(phi), 0.003); }
  near(0.02 * (1 / 3) / 0.2105, 0.0317, 1e-4); near(((1 / 3) / RV.share(0.5)) ** 2, 2.51, 0.005);
  for (const phi of [-2.9, -3.1]) assert.equal(RV.share(phi) > RV.shareOpt(phi), phi < -3);
  // b = a/((1−a)(ε−1)): sản lượng khi x tối ưu
  const [a, e] = [0.4, 3], Yo = N => { const X = argmax(q => (N ** (1 / (e - 1)) * q) ** a - q, 0, 5); return (N ** (1 / (e - 1)) * X) ** a; }; near(Math.log(Yo(2) / Yo(1)) / Math.log(2), a / ((1 - a) * (e - 1)), 1e-5);
});

test('Schumpeter: cân bằng từ định giá và lao động, tối ưu trên lưới, ngưỡng, trợ cấp', () => {
  const r = SC.RHO;
  for (let i = 0; i < 200; i++) {
    const lam = 1.05 + 4 * rnd(), q = 0.2 + 7 * rnd(), l = r * q, V = x => (1 - 1 / lam) / (r + x), labor = x => x + 1 / (lam * V(x)) - l, a = labor(0) >= 0 ? 0 : root(labor, 0, l); near(a, SC.eq(lam, q), 1e-9);
    near(argmax(x => Math.log(l - x) / r + x * Math.log(lam) / r ** 2, 0, l * (1 - 1e-9)), SC.opt(lam, q), 1e-4 * Math.max(1, l)); if (a > 0) assert.equal(a > SC.opt(lam, q), q < SC.edge(lam));
    assert.ok(SC.edge(lam) > 1 / (lam - 1) && SC.edge(lam) >= Math.E - 1 - 1e-9);
  }
  for (const lam of [1.3, 2, 4]) for (const q of [4, 6]) assert.ok(SC.eq(lam, q) > 0 && SC.eq(lam, q) < SC.opt(lam, q)); for (const lam of [2, 2.7, 4]) for (const q of [1.1, 1.7]) assert.ok(SC.eq(lam, q) > SC.opt(lam, q));
  near(SC.eq(3, 1.3), 0.0267, 1e-4); near(SC.opt(3, 1.3), 0.0195, 1e-4); near(SC.eq(3, 1.3) * Math.log(3), 0.029, 5e-4); near(SC.opt(3, 1.3) * Math.log(3), 0.021, 5e-4); near(r * SC.edge(3), 0.0865, 1e-4);
  near(SC.eq(1.5, 5), 0.05); near(0.05 * Math.log(1.5), 0.0203, 1e-4); near(SC.opt(1.5, 5), 0.1267, 1e-4); near(SC.opt(1.5, 5) * Math.log(1.5), 0.0514, 1e-4);
  const io = SC.opt(1.5, 5), z = 1 - 0.5 * r / ((r + io) * Math.log(1.5)); near(z, 0.651, 1e-3); near(root(x => 0.5 / ((1 - z) * (r + x)) - 1 / (0.25 - x), 0, 0.24), io, 1e-9);
});

test('Klette–Kortum: phân phối dừng của phương trình tiến, mô phỏng tuổi hãng; cạnh tranh: Bellman với r nhỏ', () => {
  const [z, e] = [0.04, 0.03], io = 0.07, N = 60; let M = Array(N + 2).fill(0); M[1] = 1;
  for (let t = 0; t < 60000; t++) M = M.map((v, m) => (m < 1 || m > N ? 0 : v + 0.1 * ((m === 1 ? e : (m - 1) * z * M[m - 1]) + (m + 1) * io * M[m + 1] - m * (z + io) * v)));
  for (const m of [1, 2, 5, 10]) near(M[m], e / z * (z / io) ** m / m, 1e-6); const F = M.reduce((a, b) => a + b); near(F, 0.635, 1e-3); near(1 / F, 1.57, 5e-3); near(M[1] / F, 0.67, 5e-3);
  // Bài 2: giải thẳng hệ (v, w, ι) khi hãng đang có cũng nghiên cứu
  const [lam, r, l] = [1.5, 0.05, 0.25], eta = 1, zeta = 1 / (eta * z), lab = x => { const v = (1 - 1 / lam) / (r + x - z / 2), w = eta * v; near(w * zeta * z, v, 1e-12); return (x - z) / eta + zeta * z * z / 2 + 1 / (lam * w) - l / eta; }; near(root(lab, z, 0.3), 0.07, 1e-9);
  // Bài 3: mô phỏng từng hãng tới tuổi 15
  const a = 15, p = io * (1 - Math.exp(-e * a)) / (io - z * Math.exp(-e * a)), q = z / io * p, cnt = [0, 0, 0, 0], T = 60000;
  for (let i = 0; i < T; i++) { let m = 1, t = 0; for (;;) { if (!m) break; t -= Math.log(1 - rnd()) / (m * (z + io)); if (t > a) break; m += rnd() < z / (z + io) ? 1 : -1; } if (m < 4) cnt[m]++; }
  near(cnt[0] / T, p, 0.01); for (const m of [1, 2, 3]) near(cnt[m] / T, (1 - p) * (1 - q) * q ** (m - 1), 0.008);
  // (d): lặp giá trị với r = 1e-4 rồi so với công thức; đỉnh tại 1/3
  const I = D => 4 * Math.SQRT2 * Math.sqrt(D) * (Math.sqrt(1 + D) - Math.sqrt(D)) ** 2;
  for (const D of [0.1, 1 / 3, 0.8]) { const R = 1e-4; let [x, y] = [1, 1]; for (let i = 0; i < 20000; i++) { x += 0.02 * (1 - y * x - (1 - D + x * x / 2 - x * y) - R * x); y += 0.02 * (1 - D + x * x / 2 - x * y - y * y / 2 - R * y); } near(4 * x * y / (2 * x + y), I(D), 1e-3); }
  near(argmax(I, 0.01, 0.99), 1 / 3, 1e-6);
  // Có sao chép h: công thức đúng với mọi r > 0 (thời gian giả từ Bellman gốc với max), giới hạn, đỉnh Δ*, khoảng của h
  const flow = (D, h, r) => { let [a, b] = [0, 0]; for (let i = 0; i < 40000; i++) { const x = Math.max(a, 0), y = Math.max(b, 0), v1 = 1 - (y + h) * a, v0 = 1 - D + x * x / 2 - x * b, vm = y * y / 2 + h * b; a += 0.01 * (v1 - v0 - r * a); b += 0.01 * (v0 - vm - r * b); } return [a, b]; };
  for (const [D, h, r] of [[0.3, 0.4, 0.05], [1, 0, 0.5], [0.7, 1, 0.01]]) { const k = r + h, x = Math.sqrt(k * k + 2 * D) - k, [a, b] = flow(D, h, r); near(a, x, 1e-6); near(b, Math.sqrt(x * x + k * k + 2) - x - k, 1e-6); }
  const Ih = (D, h) => { const [x, y] = flow(D, h, 1e-7); return 4 * x * (y + h) / (2 * x + y + h); }, form = (D, h) => { const x = Math.sqrt(h * h + 2 * D) - h, R = Math.sqrt(x * x + h * h + 2); return 4 * x * (R - x) ** 2 / (h * h + 2); }, peak = h => (h * h + 2) / 6 + h * Math.sqrt((h * h + 2) / 3);
  for (const [D, h] of [[0.5, 0.4], [0.9, 0.2], [0.2, 0]]) near(Ih(D, h), form(D, h), 1e-5); near(argmax(D => form(D, 0.4), 0.01, 1), peak(0.4), 1e-6); near(root(h => peak(h) - 0.5, 0, 1), 0.195, 5e-4); near(root(h => peak(h) - 1, 0, 1), 0.660, 5e-4);
});

test('Khí hậu: công thức so với tổng trực tiếp, số của bài, độ nhạy', () => {
  const rem = j => 0.2 + 0.8 * 0.393 * 0.9772 ** j, th = (b, f = () => 1) => { let v = 0; for (let j = 0; j < 6000; j++) v += CG.GAM * b ** j * rem(j) * f(j); return v; }, b = 0.985 ** 10, G = 1.015 ** 10;
  const T = th(b); near(T, 8.07e-5, 1e-7); near(CG.ratio(1 / 0.985 - 1), T, 1e-12); near(CG.dollars(T), 56.5, 0.05); near(CG.dollars(T) / 3.667, 15.4, 0.05); near(CG.dollars(th(0.999 ** 10)), 496, 0.6); near(0.2 / (1 - b) * CG.GAM / T, 0.42, 5e-3);
  near(CG.ratio(1 / 0.985 - 1, 2, 0.015) / T, 0.56, 5e-3); near(th(b, j => G ** (j * 0.5)) / T, 1.77, 0.01); near(th(b, j => G ** -j), CG.ratio(1 / 0.985 - 1, 2, 0.015), 1e-12);
  near(CG.dollars(T) * 1.06 / 2.379, 25, 0.5); near(CG.dollars(T) * 20.46 / 2.379, 486, 0.5); near(0.068 * 20.46 + 0.932 * 1.06, 2.379, 1e-3);
});

test('Khí hậu: tối ưu động bằng leo dốc trực tiếp trên bài toán gốc, than, dầu và nghịch lý xanh, khấu hao một phần', () => {
  const [al, nu, b, T] = [CG.AL, CG.NU, 0.985 ** 10, 60], rem = j => 0.2 + 0.8 * 0.393 * 0.9772 ** j, A = 1750, gam = 50 * CG.GAM;
  // Bài toán gốc T thời kỳ (thiệt hại phóng to để nhìn rõ): đạo hàm số của lợi ích theo E_0, E_3, s_0, s_3 tại nghiệm của công thức
  const tail = t => { let v = 0; for (let j = 0; j < T - t; j++) v += gam * b ** j * rem(j); return v; }, s0 = t => { const a = al * b, n = T - 1 - t; return a * (1 - a ** n) / (1 - a ** (n + 1)); };
  const E0 = [], s = []; for (let t = 0; t < T; t++) { const w = (1 - (al * b) ** (T - t)) / (1 - al * b); let H = 0; for (let j = 0; j < T - t; j++) H += b ** j * gam * rem(j) * (1 - (al * b) ** (T - t - j)) / (1 - al * b); E0.push(CG.coal(A, H / w)); s.push(s0(t)); }
  const U = (E, z) => { let K = 0.2, v = 0; for (let t = 0; t < T; t++) { let S = 0; for (let j = 0; j <= t; j++) S += rem(j) * E[t - j]; const Y = Math.exp(-gam * S) * K ** al * (1 - E[t] / A) ** (1 - al - nu) * E[t] ** nu; v += b ** t * Math.log(Y * (1 - z[t])); K = z[t] * Y; } return v; };
  for (const i of [0, 3, 20]) for (const [arr, h] of [[0, 0.01], [1, 1e-4]]) { const f = d => { const E = [...E0], z = [...s]; (arr ? z : E)[i] += d; return U(E, z); }; const g = (f(h) - f(-h)) / (2 * h), c = (f(h) - 2 * f(0) + f(-h)) / h ** 2; assert.ok(c < 0); near(g / c / (arr ? 1 : A), 0, 1e-5); }
  near(E0[0], CG.coal(A, tail(0)), 0.05); near(s[0], al * b, 1e-12);
  const th = CG.ratio(1 / 0.985 - 1); near(CG.coal(A, 0), 100, 1e-9); near(CG.coal(A, th), 83.9, 0.05); near(CG.coal(10 * A, 0), 1000, 1e-9); near(CG.coal(10 * A, th), 335.7, 0.1); near(nu / CG.coal(A, th) - (1 - al - nu) / (A - CG.coal(A, th)), th, 1e-12);
  const oil = f => { const E = mu => Array.from({ length: 400 }, (_, t) => nu * b ** t / (mu + b ** t * f(t))), mu = root(m => E(m).reduce((x, y) => x + y) - 300, 1e-9, 1); return E(mu); };
  { const E = t => nu / (1e-3 * 1.5 ** t); let v = 0; for (let t = 0; t < 200; t++) v += E(t); assert.ok(v < 300 && E(0) < 42.1); }   // thuế tăng nhanh nhưng rất cao: dầu còn lại, E_0 thấp hơn
  near(oil(() => 0)[0], 42.1, 0.05); near(oil(() => th)[0], 40.5, 0.05); near(oil(t => 1e-4 * b ** -t)[0], 42.1, 0.05); near(oil(t => 5e-5 * Math.min(1.5 ** t, 1e60))[0], 55.4, 0.05);
  // Khấu hao 65%: bắn đường yên ngựa
  const de = 0.65, ks = (al / (1 / b - 1 + de)) ** (1 / (1 - al)), sh = c => { let k = ks / 4; const o = []; for (let t = 0; t < 40; t++) { o.push(c / k ** al); k = k ** al + (1 - de) * k - c; if (k <= 0) return [o, 1]; c *= b * (al * k ** (al - 1) + 1 - de); if (k > 3 * ks) return [o, -1]; } return [o, k < ks ? 1 : -1]; }, c0 = root(c => sh(c)[1], 1e-4, 1), cy = sh(c0)[0].slice(0, 12), css = 1 - de * ks ** (1 - al);
  near(cy[0], 0.723, 1e-3); near(css, 0.76, 1e-3); let r = 0; for (let j = 0; j < 3000; j++) r += CG.GAM * b ** j * rem(j) * cy[0] / (cy[j] ?? css); near(1 - r / th, 0.036, 1e-3);
});
