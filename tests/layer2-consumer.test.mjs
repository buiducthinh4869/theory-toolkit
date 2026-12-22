// Kiểm tra số cho module 2.1: hàm của mô phỏng, phản ví dụ và đáp số bài tập, so với vét lưới, sai phân hoặc nghiệm đóng.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as PU from '../js/viz/preference-utility.js';
import * as CW from '../js/viz/choice-warp.js';
import * as MD from '../js/viz/marshallian-demand.js';
import * as RY from '../js/viz/indirect-utility-roy.js';
import * as EH from '../js/viz/expenditure-hicksian.js';
import * as SL from '../js/viz/slutsky.js';
import * as IN from '../js/viz/integrability.js';
import * as AF from '../js/viz/revealed-preference-afriat.js';
import * as WF from '../js/viz/welfare-cv-ev.js';
import * as GO from '../js/viz/gorman-aggregation.js';
import * as PP from '../js/viz/production-profit.js';
import * as CR from '../js/viz/cost-returns.js';

const near = (a, b, e = 1e-6, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} ≠ ${b}`);
const int = (f, a, b, n = 20000) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h); return s * h; };
const d1 = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const grid = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
// Rổ tốt nhất trên lưới của đường ngân sách p1 x1 + p2 x2 = w
const best = (u, p1, p2, w, n = 40000) => { let v = -Infinity, at = null; for (const x of grid(0, w / p1, n)) { const y = Math.max(0, (w - p1 * x) / p2), c = u(x, y); if (c > v) { v = c; at = [x, y]; } } return { v, at }; };
// Ma trận Slutsky của hàm cầu D(p, w) bằng sai phân
const slutsky = (D, p, w, h = 1e-5) => p.map((_, l) => p.map((_, k) => { const q = s => p.map((v, i) => (i === k ? v + s * h : v)); return (D(q(1), w)[l] - D(q(-1), w)[l]) / (2 * h) + D(p, w)[k] * (D(p, w + h)[l] - D(p, w - h)[l]) / (2 * h); }));
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

test('Sở thích và lợi ích: dãy từ điển, khoảng co về 0, bài tập 1', () => {
  for (const n of [1, 10, 1000]) assert.ok(PU.better('cont', [1 + 1 / n, 0], [1, 1]));
  assert.ok(!PU.better('cont', [1, 0], [1, 1]));
  for (const N of [3, 10, 40]) { near(PU.gap('cont', N), 1 / (2 * N - 1), 1e-12); near(PU.gap(null, N), 0.5, 1e-12); const L = PU.ladder('cont', N); for (let i = 1; i < N; i++) assert.ok(L[i][0] > L[i - 1][1]); }
  for (const [x, y] of [[1, 2], [3, 0.5]]) { const a = (x + 2 * y) / 3; near(a + 2 * a, x + 2 * y, 1e-12); }
});

test('WARP: vòng, mồi nhử, ba tập ngân sách, lựa chọn hai bước', () => {
  const C = (k, u) => CW.MENUS.map(m => CW.choose(k, u, m));
  const cyc = C('triples', [1, 0.8, 0.3]), bait = C('warp', [1, 0.8, 0.3]), ok = C(null, [1, 0.8, 0.3]);
  assert.ok(CW.warp(cyc) && !CW.rational(cyc)); assert.ok(!CW.warp(bait) && !CW.rational(bait)); assert.ok(CW.warp(ok) && CW.rational(ok));
  for (const a of [0.1, 0.3, 0.8]) for (const b of [0.1, 0.3, 0.8]) assert.ok(CW.warp(C(null, [a, b, 0.3])) && CW.rational(C(null, [a, b, 0.3])));
  // Với đủ bộ ba, WARP và hợp lý hóa được trùng nhau trên mọi cấu trúc lựa chọn của ba phần tử
  const subs = m => { const out = []; for (let b = 1; b < 1 << m.length; b++) out.push(m.filter((_, i) => b >> i & 1)); return out; };
  for (const a of subs([0, 1])) for (const b of subs([1, 2])) for (const c of subs([0, 2])) for (const d of subs([0, 1, 2])) assert.equal(CW.warp([a, b, c, d]), CW.rational([a, b, c, d]));
  assert.ok(!CW.warp([[0, 1], [1], [0], [0]]) && CW.warp([[0, 1], [1], [0], [0, 1]]));          // bài tập 1
  const two = m => { const s = m.filter(y => !(y === 2 && m.includes(1))); return s.filter(x => s.every(y => x === y || (x === 0 && y === 1) || (x === 2 && y === 0))); };
  assert.deepEqual(CW.MENUS.map(two), [[0], [1], [2], [0]]);                                       // bài tập 3
  const P = [[2, 1, 2], [2, 2, 1], [1, 2, 2]], X = [[1, 2, 2], [2, 1, 2], [2, 2, 1]];
  assert.deepEqual(P.map(p => X.map(x => dot(p, x))), [[8, 9, 8], [8, 8, 9], [9, 8, 8]]);
});

test('Cầu Marshall: mô phỏng so với vét lưới, bài tập 1 và 2', () => {
  for (const k of [null, 'quasi']) for (const p of [0.6, 0.9, 1.3, 2]) for (const w of [2, 4]) { const { v, at } = best((x, y) => MD.u(k, x, y), p, 1, w), [d] = MD.demand(k, p, w); near(at[0], d[0], 1e-3); near(v, MD.u(k, ...d), 1e-3); }
  for (const p of [0.5, 1, 2]) for (const w of [2, 3, 4, 6]) { const [d] = MD.demand('lns', p, w), c = MD.u('lns', ...d); assert.ok(p * d[0] + d[1] <= w + 1e-9); for (const x of grid(0, w / p, 120)) for (const y of grid(0, w, 120)) if (p * x + y <= w) assert.ok(MD.u('lns', x, y) <= c + 1e-9); }
  assert.deepEqual(MD.demand('lns', 1, 6), [[2, 2]]); assert.equal(MD.demand('quasi', 1, 3).length, 2);
  near(best((x, y) => Math.min(x, 2 * y), 1.5, 1, 6).at[0], 12 / 4, 1e-3);
  for (const [p1, p2, w] of [[1, 2, 5], [1, 2, 1.5]]) near(best((x, y) => Math.log(x) + y, p1, p2, w).at[0], w > p2 ? p2 / p1 : w / p1, 1e-3);
});

test('Roy: độ dốc cho đúng cầu, điểm gãy, bài tập 2 và 3', () => {
  for (const p of [0.6, 1, 1.7]) for (const w of [1.5, 3]) { const r = RY.roy(null, p, w); near(r[0], w / (2 * p), 1e-4); near(r[1], w / (2 * p), 1e-4); }
  const r = RY.roy('diff', 1, 3); near(r[0], 0, 1e-4); near(r[1], 3, 1e-3); assert.equal(RY.roy('lns', 1, 3), null); assert.equal(RY.roy('lns', 1, 2), null);
  const [a, b] = RY.demand('lns', 1, 4); near(a * (4 - a), 1, 1e-9); near(b * (4 - b), 1, 1e-9);
  for (const [p1, p2] of [[1, 1], [2, 1], [1, 3]]) { const { v, at } = best((x, y) => (Math.sqrt(x) + Math.sqrt(y)) ** 2, p1, p2, 5); near(v, 5 * (1 / p1 + 1 / p2), 1e-4); near(at[0], 5 * p2 / (p1 * (p1 + p2)), 2e-2); }
  const u = (x, y) => Math.sqrt(x * y), x = [2, 3]; near(Math.min(...grid(0.05, 5, 20000).map(p => (p * x[0] + x[1]) / (2 * Math.sqrt(p)))), u(...x), 1e-6);
  near(d1(w => (w - 1) ** 3, 1), 0, 1e-9);
});

test('Hàm chi tiêu: vét lưới, lõm, đi rồi về, chỉ số giá', () => {
  const E = (p, U) => Math.min(...grid(0.01, 12, 40000).map(x => p * x + U * U / x));
  for (const p of [0.5, 1, 3]) for (const U of [0.8, 1.5]) { near(EH.e(null, p, U), E(p, U), 1e-3); near(EH.v(null, p, EH.e(null, p, U)), U, 1e-9); near(d1(q => EH.e(null, q, U), p), U / Math.sqrt(p), 1e-6); }
  for (const k of [null, 'cont', 'lns']) for (const [p, q] of [[0.5, 2], [1, 4]]) assert.ok(EH.e(k, (p + q) / 2, 0.9) >= (EH.e(k, p, 0.9) + EH.e(k, q, 0.9)) / 2);
  near(EH.v('cont', 1, EH.e('cont', 1, 1.5)), 2, 1e-12); near(EH.e('lns', 1, EH.v('lns', 1, 4)), 2, 1e-12);
  near(Math.sqrt(1.21), 1.1, 1e-12); near((1.21 + 1) / 2 - 1.1, 0.0055, 6e-4);
  const s = 2.5, P = (a, b) => (a ** (1 - s) + b ** (1 - s)) ** (1 / (1 - s)), h = (a, b) => (P(a, b) / a) ** s; near(d1(a => P(a, 1.3), 0.8), h(0.8, 1.3), 1e-6); near(0.8 / h(0.8, 1.3) * d1(a => h(a, 1.3), 0.8), -s * (1 - 0.8 * h(0.8, 1.3) / P(0.8, 1.3)), 1e-6);
});

test('Slutsky: dấu, Giffen, ba hàng không đối xứng, cung lao động', () => {
  const cd = (p, w) => p.map(q => w / (2 * q)); const S = slutsky(cd, [1, 1], 4); [[-1, 1], [1, -1]].forEach((r, i) => r.forEach((v, j) => near(S[i][j], v, 1e-5)));
  near(slutsky((p, w) => p.map(q => w * q / dot(p, p)), [1, 1], 4)[0][0], 1, 1e-5); assert.ok(SL.S11('rational', 1, SL.W) > 0 && SL.S11('normal', 1, SL.W) < 0 && SL.S11(null, 1, SL.W) < 0);
  const u = (x, y) => (x > 1 && y < 5 ? Math.log(x - 1) - 2 * Math.log(5 - y) : -Infinity);
  for (const p of [1, 1.5, 2]) near(best(u, p, 1, 5.5).at[0], SL.x1('normal', p, 5.5), 1e-3); near(SL.x1('normal', 1, 5.5), 1.5); near(SL.x1('normal', 2, 5.5), 1.75);
  for (const k of [null, 'normal']) for (const p of [0.6, 0.9, 1.3, 1.9]) { const { a, b } = SL.steps(k, p); assert.ok((p - 1) * (b - a) <= 1e-9); }
  const T = slutsky((p, w) => [p[1] / p[2], -p[0] / p[2], w / p[2]], [1, 2, 3], 5); near(T[0][1], 1 / 3, 1e-6); near(T[1][0], -1 / 3, 1e-6);
});

test('Khả tích: hai lối đi, nghiệm lồi, CV đúng của Hausman', () => {
  const p = IN.paths('sym', 1); near(p.first1, 4.5, 1e-12); near(p.first2, 5.5, 1e-12);
  for (const k of [null, 'nsd']) for (const T of [0.5, 1.6]) { const q = IN.paths(k, T); near(q.first1, q.first2, 1e-9); near(q.first1, q.line, 1e-9); }
  assert.ok(IN.bend(null) < 0 && IN.bend('nsd') > 0);
  for (const k of [null, 'sym', 'nsd']) for (const a of [1, 2.6]) for (const b of [1, 2.6]) assert.ok(IN.xi(k, a, b).every(v => v > -1e-9), k);
  near(d1(q => IN.leg(null, [1, 1], [q, 1]), 1.7), IN.xi(null, 1.7, 1)[0], 1e-6);
  // e giải e' = p⁻² √e từ e(1) = 100 (Runge–Kutta)
  let y = 100; const n = 2000, h = 1 / n, f = (p, y) => Math.sqrt(y) / (p * p); for (let i = 0; i < n; i++) { const t = 1 + i * h, a = f(t, y), b = f(t + h / 2, y + h * a / 2), c = f(t + h / 2, y + h * b / 2), d = f(t + h, y + h * c); y += h * (a + 2 * b + 2 * c + d) / 6; }
  near(y, 105.0625, 1e-8); near(int(p => 10 / (p * p), 1, 2), 5, 1e-6);
  // Bất đẳng thức chính (c1): e(p) ≤ p·x với Cobb–Douglas
  const x = [2, 3], e0 = (a, b) => 2 * Math.sqrt(6 * a * b); for (const a of [0.3, 1, 4]) for (const b of [0.3, 1, 4]) assert.ok(e0(a, b) <= a * x[0] + b * x[1] + 1e-12); near(e0(3, 2), 12, 1e-12);
});

test('Afriat: cách dựng trong chứng minh thỏa mọi bất đẳng thức, trên dữ liệu ngẫu nhiên', () => {
  let seed = 7, pass = 0, fail = 0; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 3000; n++) {
    const T = 2 + n % 5, P = Array.from({ length: T }, () => [0.2 + r(), 0.2 + r(), 0.2 + r()]), X = P.map(() => [Math.floor(4 * r()), Math.floor(4 * r()), 1 + Math.floor(4 * r())]), A = AF.gaps(P, X);
    if (!AF.garp(A)) { fail++; continue; } pass++;
    const F = AF.afriat(A), U = AF.utility(P, X, F);
    A.forEach((row, t) => { assert.ok(F.lam[t] >= 1); row.forEach((a, s) => assert.ok(F.U[s] <= F.U[t] + F.lam[t] * a + 1e-9)); near(U(X[t]), F.U[t], 1e-9); });
  }
  assert.ok(pass > 300 && fail > 300, `${pass} ${fail}`);
  const H = AF.gaps([[2, 1, 2], [2, 2, 1], [1, 2, 2]], [[1, 2, 2], [2, 1, 2], [2, 2, 1]]); assert.deepEqual(H, [[0, 1, 0], [0, 0, 1], [1, 0, 0]]); assert.ok(AF.garp(H));
  const A = AF.gaps(AF.PR, AF.bundles(1, 2)); assert.ok(!AF.garp(A)); near(AF.efficiency(AF.bundles(1, 2)), 0.8);
  const B = AF.gaps([[1, 1], [1, 2]], [[2, 2], [3, 0]]), F = AF.afriat(B); assert.deepEqual(B, [[0, -1], [3, 0]]); assert.deepEqual([F.U, F.lam], [[0, -1], [1, 1]]);
});

test('CV, EV, ΔCS: diện tích, thứ tự, thuế, xếp hạng sai', () => {
  for (const k of [null, 'quasi']) for (const p of [0.7, 1.5, 3]) {
    near(WF.EV(k, p), -int(q => WF.h1(k, q, WF.v(k, p)), 1, p), 1e-5); near(WF.CV(k, p), -int(q => WF.h1(k, q, WF.v(k, 1)), 1, p), 1e-5); near(WF.cs(k, p), -int(q => WF.x1(k, q), 1, p), 1e-5);
    assert.ok(WF.CV(k, p) <= WF.cs(k, p) + 1e-9 && WF.cs(k, p) <= WF.EV(k, p) + 1e-9); if (!k) near(WF.CV(k, p), WF.EV(k, p), 1e-9);
  }
  near(best((x, y) => 4 * Math.sqrt(x) + y, 1.5, 1, 8).at[0], WF.x1(null, 1.5), 2e-2);
  near(50 * Math.log(4), 69.3, 0.02); const T = 0.44 * 100 / 2.88, u1 = 100 / 2.4; near(T, 15.28, 0.005); near(100 - 2 * u1 - T, 1.39, 0.005); near(2 * ((100 - T) / 2 - u1), 1.39, 0.005);
  const A = int(p => (4 - p) / p, 1, 2) + int(p => 2 / p, 1, 2), B = int(p => 1 / p, 1, 2) + int(p => (4 - p) / p, 1, 2); near(A, 3.16, 0.005); near(B, 2.47, 0.005);
  const v = (a, b) => best((x, y) => x + Math.log(y), a, b, 4).v, ex = (a, b, U) => a * (U + 1 - Math.log(a / b)), b = Math.exp(-0.7); near(v(0.8, 1), 3.777, 1e-3); near(v(1, b), 3.7, 1e-3); near(4 - ex(0.8, 1, 3), 0.621, 1e-3); near(4 - ex(1, b, 3), 0.7, 1e-9);
});

test('Gorman: tổng cầu phẳng khi cùng độ dốc, phản ví dụ, bài tập 3', () => {
  for (const s of [0.15, 0.4, 0.85]) near(GO.aggregate(null, s), 4, 1e-12);
  near(GO.aggregate('slope', 0.5), 4); near(GO.engel('slope', 0, 6) + GO.engel('slope', 1, 2), 3); near(GO.aggregate('interior', 0.5), 2); near(GO.aggregate('interior', 0.875), 1.5);
  const sh = [0.2, 0.5, 0.9], Di = i => (p, w) => [sh[i] * w / p[0], (1 - sh[i]) * w / p[1]], X = (p, w) => [0, 1].map(l => sh.reduce((s, _, i) => s + Di(i)(p, w / 3)[l], 0)), p = [1, 2], w = 6, S = slutsky(X, p, w), Si = sh.map((_, i) => slutsky(Di(i), p, w / 3)), xb = X(p, w).map(v => v / 3);
  for (const l of [0, 1]) for (const k of [0, 1]) near(S[l][k], Si.reduce((s, M) => s + M[l][k], 0) - 3 / w * sh.reduce((s, _, i) => s + (Di(i)(p, w / 3)[l] - xb[l]) * (Di(i)(p, w / 3)[k] - xb[k]), 0), 1e-5);
});

test('Lợi nhuận: Hotelling, luật cung, lợi suất tăng, kiểm định', () => {
  for (const p of [0.7, 1.5, 3]) { near(PP.profit(null, p), Math.max(...grid(0, 6, 60000).map(z => p * Math.sqrt(z) - z)), 1e-6); near(d1(q => PP.profit(null, q), p), PP.f(null, PP.input(null, p)), 1e-6); }
  for (const K of [1, 3]) for (const p of [0.5, 2, 3.5]) near(PP.profit('finite', p, K), Math.max(...grid(0, K, 3000).map(z => p * z * z / 4 - z)), 1e-9);
  assert.ok(PP.profit('finite', 2, 100) > 1000);
  const pi = (w, p) => p * p / (4 * w), H = [[d1(w => d1(v => pi(v, 1.3), w, 1e-4), 0.8, 1e-4), d1(p => d1(v => pi(v, p), 0.8, 1e-4), 1.3, 1e-4)]]; near(H[0][0], 1.69 / (2 * 0.512), 1e-4); near(H[0][1], -1.3 / (2 * 0.64), 1e-4);
});

test('Chi phí: dạng lũy thừa, AC/MC, hai nhà máy, gộp và phân bổ sai', () => {
  const c = (w1, w2, q, a, b) => { const k = a + b; return k * q ** (1 / k) * (w1 / a) ** (a / k) * (w2 / b) ** (b / k); };
  for (const [a, b] of [[0.3, 0.4], [0.5, 0.5], [0.8, 0.6]]) { const q = 1.7, g = Math.min(...grid(0.01, 12, 60000).map(z => 1.2 * z + 0.7 * (q / z ** a) ** (1 / b))); near(c(1.2, 0.7, q, a, b), g, 1e-4); near(c(1.2, 0.7, q, a, b) / q / d1(x => c(1.2, 0.7, x, a, b), q), a + b, 1e-6); }
  near(Math.min(...grid(0, 3, 3000).map(x => x * x + 2 * (3 - x) ** 2)), 6, 1e-6);
  for (const k of [null, 'convex']) for (const p of [0.4, 0.95, 1.2, 1.9]) near(p * CR.supply(k, p) - CR.cost(k, CR.supply(k, p)), Math.max(...grid(0, 3, 6000).map(q => p * q - CR.cost(k, q))), 1e-6);
  const gapN = N => Math.max(...grid(0.001, 1, 500).map(x => CR.perPlant('convex', N, x) - CR.hull('convex', x))); assert.ok(gapN(1) > 0.4 && gapN(20) < 0.03 && grid(0.01, 2, 50).every(x => CR.perPlant('convex', 7, x) >= CR.hull('convex', x) - 1e-9));
  for (const x of [0.2, 0.7, 1.4]) near(CR.perPlant(null, 5, x), x * x / 2, 1e-12);
  near(3 / Math.sqrt(2) / Math.sqrt(5), 1 - 0.051, 1e-3); near(9 / 4, 2.25); near(25 / 9, 2.78, 0.003);
});

test('Phản ví dụ sửa sau phản biện: Giffen trên cả ℝ²₊, hai nghiệm khi cầu không khả vi liên tục, ví dụ toàn cục không đối xứng', () => {
  const T = grid(0.5, 3, 2500), u = (x, y) => T.reduce((m, t) => Math.min(m, t * t * (x - 1) - t * (5 - y)), Infinity);
  for (const [p, w] of [[1, 5.5], [2, 5.5], [1.9, 6.85]]) near(best(u, p, 1, w, 3000).at[0], 2 + (5 - w) / p, 4e-3);
  const xi = (a, b, w) => { const r = Math.sqrt(Math.max(0, w * w - 4 * a * b)); return [(2 * w + r) / (4 * a), (2 * w - r) / (4 * b)]; }, e = (a, b) => a ** 0.75 * b ** 0.25 + a ** 0.25 * b ** 0.75, c = (a, b) => 2 * Math.sqrt(a * b);
  for (const [a, b] of [[2, 1], [5, 3], [16, 1]]) for (const f of [e, c]) { const [x, y] = xi(a, b, f(a, b)); near(d1(q => f(q, b), a), x, 1e-6); near(d1(q => f(a, q), b), y, 1e-6); near(a * x + b * y, f(a, b), 1e-12); }
  near(e(16, 1), 10, 1e-12); near(c(16, 1), 8, 1e-12); near(e(1, 1), 2, 1e-12);
  const D = (p, w) => { const s = 1 / 3 + (p[1] - p[2]) / (p[1] + p[2]) / 6; return [w * s / p[0], w / 3 / p[1], w * (2 / 3 - s) / p[2]]; };
  for (const p of [[1, 1, 1], [2, 0.5, 3]]) { const S = slutsky(D, p, 5); near(p[0] * p[1] * (S[0][1] - S[1][0]) / 5, p[1] * p[2] / (3 * (p[1] + p[2]) ** 2), 1e-5); for (const z of [[1, 0, 0], [1, -1, 0], [1, 1, -2], [0.3, -2, 1]]) { const y = z.map((v, i) => v * p[i]); assert.ok(dot(y, S.map(r => dot(r, y))) <= 1e-6); } }
  near(100 * Math.exp(int(t => D([t, 1, 1], 1)[0], 1, 2) + int(t => D([2, t, 1], 1)[1], 1, 2)), 158.74, 0.01); near(100 * Math.exp(int(t => D([1, t, 1], 1)[1], 1, 2) + int(t => D([t, 2, 1], 1)[0], 1, 2)), 164.97, 0.01);
  near(best((x, y) => Math.log(1 + x) + y, 1, 2, 1).at[0], 1, 1e-3); near(best((x, y) => Math.log(1 + x) + y, 1, 2, 1.5).at[0], 1, 1e-3);
});
