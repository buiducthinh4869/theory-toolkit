// Module 2.7: số trong thẻ và hàm của mô phỏng, tính lại bằng tối ưu hoặc lưới độc lập với công thức đóng.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as EU from '../js/viz/expected-utility.js';
import * as RA from '../js/viz/risk-aversion.js';
import * as PI from '../js/viz/portfolio-insurance.js';
import * as PS from '../js/viz/prudence-saving.js';
import * as SA from '../js/viz/subjective-ambiguity.js';
import * as BW from '../js/viz/blackwell-information.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const argmax = (f, a, b) => { for (let i = 0; i < 200; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) < f(d)) a = c; else b = d; } return (a + b) / 2; };
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
const E = (f, X) => X.reduce((s, [p, x]) => s + p * f(x), 0);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const simplex = n => { const v = Array.from({ length: n }, () => -Math.log(rnd())), t = v.reduce((a, b) => a + b); return v.map(x => x / t); };

test('Lợi ích kỳ vọng: Allais, song song, bài tập, Harsanyi', () => {
  const V = p => (p[1] + p[2]) ** 2 + p[2] ** 2;                       // p = (P(0), P(1), P(5))
  near(V([0.01, 0.89, 0.1]), 0.9901); near(V([0.89, 0.11, 0]), 0.0121); near(V([0.9, 0, 0.1]), 0.02);
  assert.ok(EU.diff('indep', 0) > 0 && EU.diff('indep', 1) < 0); for (const c of [0, 0.3, 1]) near(EU.diff(null, c), EU.diff(null, 0), 1e-12);
  const mv = X => { const m = E(x => x, X); return m - 0.5 * (E(x => x * x, X) - m * m); };
  near(mv([[0.5, 0], [0.5, 2]]), 0.5); near(mv([[0.5, 0.5], [0.5, 0]]), 0.21875); near(mv([[0.25, 2], [0.75, 0]]), 0.125); near(mv([[0.5, 1], [0.5, 11]]), -6.5);
  near(0.5 * 4.1 + 0.5 * 2, 3.05); near(0.4 * 5 + 0.6 * 2, 3.2);
});

test('Pratt: phần bù, thứ tự khi hệ số xếp được, cắt nhau, hai công thức đóng, Rabin', () => {
  const ce = (u, inv, X) => inv(E(u, X)), coin = (w, h) => [[0.5, w - h], [0.5, w + h]];
  for (const [w, h] of [[1, 0.8], [4, 0.8], [2, 0.5]]) { near(w - ce(x => -1 / x, y => -1 / y, coin(w, h)), RA.premU(w, h), 1e-9); near(w - ce(Math.log, Math.exp, coin(w, h)), RA.premV(null, w, h), 1e-9); near(w - ce(x => -Math.exp(-x), y => -Math.log(-y), coin(w, h)), RA.premV('order', w, h), 1e-9); }
  near(RA.premU(1, 0.8), 0.64); near(RA.premU(4, 0.8), 0.16); near(RA.premV('order', 1, 0.8), 0.29, 0.001);
  for (let i = 0; i < 500; i++) { const X = simplex(4).map(p => [p, 0.2 + 5 * rnd()]); assert.ok(ce(x => -1 / x, y => -1 / y, X) <= ce(Math.log, Math.exp, X) + 1e-12); }
  const X = [[0.1, 12], [0.9, 3]], Y = [[0.1, 1], [0.9, 4]], va = Z => E(x => x * x, Z) - E(x => x, Z) ** 2;
  near(E(x => x, X), 3.9); near(va(X), 7.29); near(E(x => x, Y), 3.7); near(va(Y), 0.81); near(E(Math.log, X), 1.237, 5e-4); near(E(Math.log, Y), 1.248, 5e-4); near(E(x => -1 / x, X), -0.308, 5e-4); near(E(x => -1 / x, Y), -0.325, 5e-4);
  near(100 - Math.sqrt(7500), 13.4, 0.005); near(1000 - Math.sqrt(1050 * 950), 1.25, 0.005);
  const K = 1.1 ** 8; assert.ok(2100 * (K - 1) > 2310 && 2100 * (1.1 ** 7 - 1) < 2310); near(2100 * (K - 1), 2401, 1);
  const kink = x => Math.min(x, (1 + x) / 2); near((kink(1.2) + kink(0.8)) / 2, 1 - 0.2 / 4, 1e-12);   // u⁻¹ là đồng nhất dưới 1
});

test('Danh mục và bảo hiểm: công thức đóng so với tối ưu số, khấu trừ, hàng Giffen', () => {
  for (const k of [null, 'dara']) for (const w of [2, 4, 6]) for (const p of [0.55, 0.7]) near(argmax(a => PI.gain(k, w, p, a) ?? -99, -1.9 * 1, k ? 8 : 1.999 * w), PI.best(k, w, p), 1e-5);
  near(PI.best(null, 5, 0.6), 2); near(PI.best('dara', 2, 0.6), 3.2); near(PI.best('dara', 6, 0.6), 1.6); near(PI.best('ez', 3, 0.5), 0);
  const cover = (w, D, pi, q) => argmax(a => (1 - pi) * Math.log(Math.max(1e-300, w - q * a)) + pi * Math.log(Math.max(1e-300, w - D + a * (1 - q))), Math.max(-w, (D - w) / (1 - q)) + 1e-9, w / q - 1e-9);
  near(cover(100, 50, 0.2, 0.2), 50, 1e-4); near(cover(100, 50, 0.2, 0.25), 26.667, 1e-3); near(cover(200, 50, 0.2, 0.25), 0, 1e-3); near(cover(300, 50, 0.2, 0.25), -26.667, 1e-3); near(cover(70, 100, 0.5, 0.6), 95.833, 1e-3); near(cover(70, 100, 0.5, 0.65), 96.703, 1e-3);
  // Khấu trừ thắng mọi hợp đồng cùng mức trả kỳ vọng (ngẫu nhiên)
  for (let n = 0; n < 300; n++) { const pr = simplex(5), Ls = [0, 1, 2, 3, 4], Y = Ls.map(l => l * rnd()), m = Y.reduce((s, y, i) => s + pr[i] * y, 0), d = root(z => Ls.reduce((s, l, i) => s + pr[i] * Math.min(l, z), 0) - m, 0, 4), U = Z => Z.reduce((s, y, i) => s + pr[i] * Math.log(6 - y), 0); assert.ok(U(Ls.map(l => Math.min(l, d))) >= U(Y) - 1e-9); }
  const XY = [[0.01, 12, 1], [0.09, 12, 4], [0.09, 3, 1], [0.81, 3, 4]], hold = u => argmax(a => XY.reduce((t, [p, x, y]) => t + p * u(y + a * (x - y)), 0), 0, 1); near(hold(Math.log), 0.386, 1e-3); near(hold(x => -1 / x), 0.457, 1e-3);   // hai tài sản cùng rủi ro
  near(10 - 2 * 3 / (1 + 2), 8); const lim = 0.5 * 2 * 0.5 - 0.5 * 0.5 * 1.5; near(lim, 0.125);
});

test('Tiết kiệm phòng ngừa: bài tập, dấu, lợi suất rủi ro, xu hướng tiêu dùng biên', () => {
  near(PS.saving(null, 1, 0.5), (Math.sqrt(6) - 2) / 4, 1e-9); for (const e of [0.1, 0.5, 0.8]) near(PS.saving('prud', 1, e), 0, 1e-12);
  for (const g of [0.5, 2, 5]) { let p = 0; for (const e of [0.1, 0.4, 0.8]) { const s = PS.saving(null, g, e); assert.ok(s > p); p = s; near(argmax(x => { const u = c => (c <= 0 ? -1e9 : g === 1 ? Math.log(c) : c ** (1 - g) / (1 - g)); return u(1 - x) + (u(1 + x + e) + u(1 + x - e)) / 2; }, 0, 0.95), s, 1e-5); } }
  const ret = g => argmax(s => { const u = c => (g === 1 ? Math.log(c) : c ** (1 - g) / (1 - g)); return u(1 - s) + (u(0.25 * s) + u(1.75 * s)) / 2; }, 0.01, 0.99); near(ret(0.5), 0.454, 5e-4); near(ret(1), 0.5, 1e-4); near(ret(2), 0.602, 5e-4);
  // (e): tại cùng c, MPC có rủi ro không nhỏ hơn (CRRA 2, y = 1 ± 0,5)
  const mpc = (e, c) => { const w = root(x => c ** -2 - ((x - c + 1 + e) ** -2 + (x - c + 1 - e) ** -2) / 2, c - 1 + e + 1e-6, c + 50), C = z => root(k => k ** -2 - ((z - k + 1 + e) ** -2 + (z - k + 1 - e) ** -2) / 2, 1e-6, z + 1 - e - 1e-6); return (C(w + 1e-4) - C(w - 1e-4)) / 2e-4; };
  for (const c of [0.4, 0.8, 1.5]) { assert.ok(mpc(0.5, c) > mpc(1e-6, c) + 1e-4); near(mpc(1e-6, c), 0.5, 1e-3); }
  near(argmax(x => Math.log(3 - x) + (Math.log(0.25 * x + 1) + Math.log(1.75 * x + 1)) / 2, 0, 2.9), 0.829, 1e-3);   // y > 0: loga vẫn giảm tiết kiệm khi lợi suất rủi ro
  near(-1 + 0.2 * (1 / 1.5 + 1 / 0.5) / 2, -0.7333, 1e-3);
});

test('Mơ hồ: Ellsberg, bài tập 1, tách tập niềm tin, khoảng giá, ví dụ phi tuyến', () => {
  const all = [0, 2 / 3], v = n => SA.value(SA.BETS[n], all); near(v('I'), 1 / 3); near(v('II'), 0); near(v('III'), 1 / 3); near(v('IV'), 2 / 3);
  const C = [2 / 9, 4 / 9], x = n => SA.value(SA.BETS[n], C); near(x('II'), 2 / 9); near(x('III'), 5 / 9); near(x('IV'), 2 / 3); near(SA.value([0, 0.5, 0.5], C), 1 / 3);
  for (let b = 0; b <= 0.66; b += 0.03) assert.equal(Math.sign(+(1 / 3 - b).toFixed(9)), Math.sign(+(SA.value(SA.BETS.III, [b, b]) - SA.value(SA.BETS.IV, [b, b])).toFixed(9)));
  const I = (a, b) => -Math.log((Math.exp(-a) + Math.exp(-b)) / 2); near(I(1, -1), -0.434, 5e-4); near(I(0.5, -0.5), -0.12, 5e-4);
  const V = (P, a) => Math.min(...[0.4, 0.6].map(p => p * Math.log(10 + a * (10 - P)) + (1 - p) * Math.log(10 - a * P))); for (const P of [4.1, 5, 5.9]) assert.ok(V(P, 0) >= Math.max(V(P, 0.01), V(P, -0.01))); assert.ok(V(3.8, 0.01) > V(3.8, 0) && V(6.2, -0.01) > V(6.2, 0));
});

test('Blackwell: làm nhiễu, vùng, phản ví dụ, không so được, phân phối hậu nghiệm', () => {
  const W = (P, U) => P[0].map((_, s) => Math.max(...U.map(u => u.reduce((a, x, t) => a + P[t][s] * x / P.length, 0)))).reduce((a, b) => a + b, 0);
  for (let n = 0; n < 400; n++) { const P = [simplex(4), simplex(4), simplex(4)], Q = BW.mul(P, [0, 1, 2, 3].map(() => simplex(3))), U = Array.from({ length: 5 }, () => [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]); assert.ok(W(P, U) >= W(Q, U) - 1e-12); }
  const [P, Q] = BW.exps('order'); near(W(P, [[0, 0], [-3, 1]]), 0.25); near(W(Q, [[0, 0], [-3, 1]]), 0); near(W(P, [[0, 0], [1, -3]]), 0); near(W(Q, [[0, 0], [1, -3]]), 0.25);
  for (const g of [0, 0.2, 0.5]) { const [a, b] = BW.exps(null, g); for (let t = 0; t <= 1; t += 0.01) assert.ok(BW.W(a, t) >= BW.W(b, t) - 1e-12); }
  assert.ok(BW.W(P, 0.4) > BW.W(Q, 0.4) && BW.W(P, 0.7) < BW.W(Q, 0.7));
  const A = [[0.8, 0.2], [0.3, 0.7]], R = [[0.7, 0.3], [0.1, 0.9]], G = [[1, 0], [0, 1]]; near(W(A, G), 0.75); near(W(BW.mul(A, [[0.9, 0.1], [0.2, 0.8]]), G), 0.675); near(W(R, G), 0.8);
  let ab = false, ba = false; for (let t = 0; t <= 1; t += 0.005) { const d = BW.W(A, t) - BW.W(R, t); ab ||= d > 1e-6; ba ||= d < -1e-6; } assert.ok(ab && ba);
  assert.deepEqual(BW.post([[0, 1], [0.8, 0.2]]).map(x => x.map(y => +y.toFixed(6))), [[0.4, 0], [0.6, 0.833333]]);
  for (const M of [P, Q, A]) { const r = BW.region(M); assert.deepEqual([r[0], r[2]], [[0, 0], [1, 1]]); assert.ok(r[1][1] >= r[1][0] && r[3][1] <= r[3][0]); }
});
