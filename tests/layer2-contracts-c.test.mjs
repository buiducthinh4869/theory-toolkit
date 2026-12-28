// Module 2.4 (động cơ sự nghiệp, hợp đồng không đầy đủ, thuyết phục Bayes, ghép cặp ổn định): số trong thẻ và hàm của mô phỏng, tính lại bằng cách khác.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as CC from '../js/viz/career-concerns.js';
import * as IC from '../js/viz/incomplete-contracts.js';
import * as BP from '../js/viz/bayesian-persuasion.js';
import * as MS from '../js/viz/matching-stable.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const argmax = (f, a, b) => { for (let i = 0; i < 200; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) < f(d)) a = c; else b = d; } return (a + b) / 2; };
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const solve = (A, b) => { const M = A.map((r, i) => [...r, b[i]]), n = M.length; for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k]; } } return M.map((r, i) => r[n] / r[i]); };

// Trọng số của y_t trong E[η_s | y_1..y_{s-1}] tính từ ma trận hiệp phương sai, không dùng bộ lọc
const weights = (p, q, r, s) => { const C = (i, j) => p + q * Math.min(i, j), n = s - 1; return solve(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => C(i, j) + (i === j ? r : 0))), Array.from({ length: n }, (_, i) => C(i, n))); };
const ret = (p, q, b, T, t, r = 1) => { let v = 0; for (let s = t + 1; s <= T; s++) v += b ** (s - t) * weights(p, q, r, s)[t - 1]; return v; };

test('Động cơ sự nghiệp: trọng số, nỗ lực, trạng thái dừng, hợp đồng, phản ví dụ', () => {
  for (const [p, q, b] of [[1, 0, 0.95], [3, 0.25, 0.8], [0.7, 0.1, 0.99]]) { const { R } = CC.returns(p, q, b); for (let t = 1; t <= CC.T; t++) near(R[t - 1], ret(p, q, b, CC.T, t), 1e-9); for (let t = 1; t < CC.T; t++) assert.ok(R[t] < R[t - 1]); }
  for (const k of [2, 3, 7]) near(weights(1.7, 0, 0.6, k)[0], 1.7 / (0.6 + (k - 1) * 1.7), 1e-9);
  const small = (p, b, n) => CC.returns(p, 0, b, n).R; near(small(1, 0.9, 3)[0], 0.72); near(small(1, 0.9, 3)[1], 0.3); near(small(0.1, 0.9, 3)[0], 0.149, 5e-4); near(small(0.1, 0.9, 3)[1], 0.075); near(small(1, 0.9, 2)[0], 0.45); assert.ok(small(0, 0.9, 3).every(x => x === 0));
  const R = CC.returns(1, 0, 0.95).R; near(R[0], 1.61, 5e-3); near(R[1], 1.2, 5e-3); near(R[2], 0.93, 5e-3); near(R[8], 0.095, 1e-9);
  // Bớt nỗ lực d ở kỳ t0 làm ước lượng lệch −κ_s d; phần lương mất bằng R·d
  { const d = 0.72, a = CC.career(1, 0), c = CC.career(1, 0, -d, 1); near(a.m[1] - c.m[1], 0.36, 1e-9); near(a.m[2] - c.m[2], 0.24, 1e-9); near(0.9 * 0.36 + 0.81 * 0.24, 0.5184, 1e-9); for (let i = 3; i < 10; i++) near(a.m[i] - c.m[i], d / (i + 1), 1e-9); }
  // Trạng thái dừng: k²/(1 − k) = q/r, giới hạn của R khi T lớn, hội tụ đơn điệu từ hai phía
  for (const [q, r, b] of [[0.05, 1, 0.95], [1, 1, 0.9], [0.5, 2, 0.99]]) {
    const k = root(x => x * x / (1 - x) - q / r, 1e-9, 1 - 1e-9), lim = b * k / (1 - b * (1 - k)), pb = r * k / (1 - k);
    for (const p of [4 * pb, 0.1 * pb]) { const S = CC.returns(p, q, b, 4000, r).R.slice(0, 1200); near(S.at(-1), lim, 1e-6); for (let i = 1; i < 100; i++) assert.ok(p > pb ? S[i] <= S[i - 1] + 1e-12 : S[i] >= S[i - 1] - 1e-12); }
    assert.ok(lim < b);
  }
  near(0.95 * 0.2 / (1 - 0.95 * 0.8), 0.7917, 1e-4);
  // Hợp đồng tuyến tính: tối ưu số của mức tương đương chắc chắn, phương sai tính từ ma trận hiệp phương sai
  const gm = (A, p, r) => { const ka = p / (p + r), V1 = p + r, V2 = p + r - p * p / (p + r), b2 = argmax(b => b - b * b / 2 - A / 2 * b * b * V2, 0, 1), ce = b1 => { const B = b1 + (1 - b2) * ka; return B - B * B / 2 - A / 2 * (B * B * V1 + 2 * B * b2 * p + b2 * b2 * V1); }; return [argmax(ce, -5, 5), b2, (1 - b2) * ka]; };
  { const [b1, b2, c] = gm(0.5, 1, 1); near(b1, 1 / 7, 1e-6); near(b2, 4 / 7, 1e-6); near(c, 3 / 14, 1e-6); near(b1 + c, 5 / 14, 1e-6); near(c / (b1 + c), 0.6, 1e-6); }
  { const [b1, b2, c] = gm(1, 1, 1); near(b1, -0.1, 1e-6); near(b2, 0.4, 1e-6); near(c, 0.3, 1e-6); }
  for (let i = 0; i < 30; i++) { const A = 0.1 + 3 * rnd(), p = 0.1 + 3 * rnd(), r = 0.1 + 3 * rnd(), ka = p / (p + r), [b1, b2, c] = gm(A, p, r), f2 = 1 / (1 + A * r * (1 + ka)); near(b2, f2, 1e-6); near(b1, 1 / (1 + A * (p + r)) - (1 - f2) * ka - A * f2 * p / (1 + A * (p + r)), 1e-5); assert.ok(b1 < b2 && b1 + c < b2); }
  // Sản lượng nhân tính: phản ứng tốt nhất với niềm tin ã là 2ã/(1 + ã²)
  for (const at of [0, 0.4, 1, 2]) { const K = at / (1 + at * at); near(argmax(a => 2 + K * (2 * a - 2 * at) - a * a / 2, 0, 5), 2 * K, 1e-6); } near(2 / (1 + 1), 1);
  // Bài tập 2(d) và so sánh tĩnh theo độ chính xác của một kỳ
  const W = (h0, h, b, k) => { let v = 0; for (let s = k + 1; s <= h.length + 1; s++) v += b ** (s - k) * h[k - 1] / (h0 + h.slice(0, s - 1).reduce((x, y) => x + y, 0)); return v; };
  near(W(1, [10, 10], 0.5, 1), 0.574, 5e-4); near(W(1, [10, 10], 0.5, 2), 0.238, 5e-4); near(W(1, [100, 10], 0.5, 1), 0.72, 5e-4); near(W(1, [100, 10], 0.5, 2), 0.045, 5e-4);
  for (let i = 0; i < 50; i++) { const h = Array.from({ length: 5 }, () => 0.1 + 5 * rnd()), t = Math.floor(5 * rnd()), g = h.map((x, j) => (j === t ? x * 1.3 : x)); for (let k = 1; k <= 5; k++) assert.ok(k === t + 1 ? W(1, g, 0.9, k) > W(1, h, 0.9, k) : W(1, g, 0.9, k) < W(1, h, 0.9, k)); }
});

test('Đi theo đám đông (Scharfstein–Stein): liệt kê mọi khả năng', () => {
  const run = corr => { const J = []; for (const x of [1, 0]) for (const ta of [1, 0]) for (const tb of [1, 0]) for (const sa of [1, 0]) for (const sb of [1, 0]) { const g = x ? 0.75 : 0.25, f = (t, s) => { const u = t ? g : 0.5; return s ? u : 1 - u; }; J.push({ x, ta, tb, sa, sb, w: 0.125 * (corr && ta && tb ? (sa === sb ? f(1, sa) : 0) : f(ta, sa) * f(tb, sb)) }); } return c => J.filter(o => Object.entries(c).every(([k, v]) => o[k] === v)).reduce((s, o) => s + o.w, 0); };
  const P = run(true), Q = run(false), rep = (p, sb, x) => p({ tb: 1, sa: 1, sb, x }) / p({ sa: 1, sb, x }), val = (p, own, as) => { const h = p({ x: 1, sa: 1, sb: own }) / p({ sa: 1, sb: own }); return h * rep(p, as, 1) + (1 - h) * rep(p, as, 0); };
  near(P({}), 1); near(rep(P, 1, 1), 9 / 14); near(rep(P, 0, 1), 1 / 6); near(rep(P, 1, 0), 0.5); near(rep(P, 0, 0), 0.5); near(val(P, 0, 1), 4 / 7); near(val(P, 0, 0), 1 / 3); assert.ok(val(P, 1, 1) > val(P, 1, 0));
  near(P({ ta: 1, sa: 1, x: 1 }) / P({ sa: 1, x: 1 }), 0.6); near(P({ ta: 1, sa: 1, x: 0 }) / P({ sa: 1, x: 0 }), 1 / 3); near(P({ sa: 1, x: 1 }) / P({ sa: 1 }), 5 / 8); near(5 / 8 * 0.6 + 3 / 8 / 3, 0.5); near(5 / 24 + 9 / 40, 13 / 30);
  near(P({ sa: 1, sb: 0 }), 3 / 16); near(P({ sa: 1, sb: 0, x: 1 }) / P({ sa: 1, sb: 0 }), 0.5); near(P({ sa: 1, sb: 1, x: 1 }) / P({ sa: 1, sb: 1 }), 0.7); near(0.7 - 0.36, 0.34); near(3 / 16 * 0.1, 3 / 160);
  near(val(Q, 0, 1), 7 / 15); near(val(Q, 0, 0), 7 / 15); near(rep(Q, 1, 1), 0.6); near(rep(Q, 1, 0), 1 / 3); assert.ok(val(Q, 1, 1) > val(Q, 1, 0));
});

test('Hợp đồng không đầy đủ: đầu tư, cấu trúc tối ưu, hợp đồng giao hàng, lựa chọn bên ngoài, quyền kiểm soát', () => {
  const best = (V, l) => argmax(x => (V * x + l * V * x) / 2 - x * x / 2, 0, 20), W = (V, x) => V[0] * x[0] + V[1] * x[1] - (x[0] ** 2 + x[1] ** 2) / 2;
  for (let i = 0; i < 40; i++) { const v = 0.4 + 1.2 * rnd(), l = 0.5 * rnd(), e = 0.45 * rnd(), t = IC.table(null, v, l, e), lam = [[l + e, 0], [l, l], [0, l + e], [0, 0]]; t.forEach((r, j) => { const x = [best(1, lam[j][0]), best(v, lam[j][1])]; near(r.x[0], x[0], 1e-6); near(r.x[1], x[1], 1e-6); near(r.lost, 1 - W([1, v], x) / W([1, v], [1, v]), 1e-6); assert.ok(r.x[0] < 1 && r.x[1] < v); }); assert.ok(t[3].lost >= IC.top(t).lost); assert.ok(IC.table(null, v, l, 0)[1].lost <= IC.top(IC.table(null, v, l, 0)).lost + 1e-12); }
  for (const k of ['noncontract', 'specific']) for (const r of IC.table(k, 0.7, 0.3, 0.3)) near(r.lost, 0, 1e-12);
  const S = [[[0.6, 0], 9.18, [3.2, 1]], [[0.3, 0.3], 8.775, [2.6, 1.3]], [[0, 0.6], 7.92, [2, 1.6]], [[0, 0], 7.5, [2, 1]]]; for (const [l, w, x] of S) { const y = [best(4, l[0]), best(2, l[1])]; near(y[0], x[0], 1e-6); near(y[1], x[1], 1e-6); near(W([4, 2], y), w, 1e-6); }
  const w = (V2, l) => W([4, V2], [best(4, l[0]), best(V2, l[1])]), arg = V2 => ['one', 'sep', 'two'][[[0.6, 0], [0.3, 0.3], [0, 0.6]].map(l => w(V2, l)).reduce((m, x, i, a) => (x > a[m] ? i : m), 0)]; assert.deepEqual([3.2, 3.24, 4.95, 4.99].map(arg), ['one', 'sep', 'sep', 'two']);
  { // Đầu tư thừa khi v0 = 12: nếu chia tay hiệu quả hơn thì mỗi bên nhận d của mình
    const u = x => { const S = 12 + 4 * x + 2.6, d1 = 6 * x, d2 = 0.78; return (S >= d1 + d2 ? d1 + (S - d1 - d2) / 2 : d1) - x * x / 2; }; near(argmax(u, 0, 6), 5, 1e-4); for (let x = 6; x < 15; x += 0.05) assert.ok(u(x) < u(5)); }
  near(best(4, 1.5), 5, 1e-6); near(best(4, 0.1), 2.2, 1e-6); near(best(4, 0.5), 3, 1e-6);
  assert.equal(IC.top(IC.table(null, 0.7, 0.3, 0.3)).n, 'one'); assert.equal(IC.top(IC.table(null, 0.7, 0.3, 0.15)).n, 'sep');
  // (c): lợi ích của người bán sau khi thương lượng lại, đạo hàm bằng sai phân; hợp đồng tốt nhất trên lưới
  for (const g of [0, 0.3, 0.5, 0.8]) { const u = (q, x) => { const off = -(5 - (1 - g) * x) * q, buy = (6 + g * x) * q; return off + (6 - 5 + x - off - buy) / 2; }; let m = -1, Q = 0; for (let j = 0; j <= 20; j++) { const q = j / 20, d = u(q, 1.5) - u(q, 0.5); near(d, 0.5 + q * (0.5 - g), 1e-9); if (d > m + 1e-9) { m = d; Q = q; } } near(Q, g < 0.5 ? 1 : 0, 1e-9); near(m, Math.max(1 - g, 0.5), 1e-9); }
  // Lựa chọn bên ngoài
  const pay = (x, own, out) => { const s = 40 + 4 * x[0] + 4 * x[1], d = [0, 0]; if (own >= 0) d[own] = 30 + x[own]; return [0, 1].map(i => (out ? (d[i] > s / 2 ? d[i] : d[1 - i] > s / 2 ? s - d[1 - i] : s / 2) : d[i] + (s - d[0] - d[1]) / 2) - x[i] ** 2 / 2); };
  const br = (i, o, own, out) => { let b = 0, m = -1e9; for (let z = 0; z <= 12; z += 0.01) { const x = i ? [o, z] : [z, o], u = pay(x, own, out)[i]; if (u > m + 1e-12) { m = u; b = z; } } return b; };
  near(br(0, 4, 0, true), 1, 1e-6); near(br(1, 1, 0, true), 4, 1e-6); near(br(0, 2, -1, true), 2, 1e-6); near(br(0, 2, 0, false), 2.5, 1e-6); near(br(1, 2.5, 0, false), 2, 1e-6); const sum = (x, o, t) => pay(x, o, t)[0] + pay(x, o, t)[1]; near(sum([1, 4], 0, true), 51.5); near(sum([2, 2], -1, true), 52); near(sum([2.5, 2], 0, false), 52.875); near(sum([4, 4], -1, true), 56);
  // Aghion–Bolton: liệt kê hợp đồng, E có toàn bộ sức mạnh khi thương lượng lại
  const St = [{ C: [40, 40], L: [60, 0] }, { C: [30, 20], L: [60, 0] }], play = (who, st, R) => { const I = a => R[st[a][0]], E = a => st[a][0] + st[a][1] - I(a), f = who === 'E' ? E : I, tot = a => st[a][0] + st[a][1]; let a = f('C') > f('L') || (f('C') === f('L') && tot('C') > tot('L')) ? 'C' : 'L'; const b = a === 'C' ? 'L' : 'C', keep = I(a); if (st[b][0] >= keep && tot(b) - keep > E(a) + 1e-9) return [b, keep, tot(b) - keep]; return [a, keep, E(a)]; };
  const most = ctrl => { let e = -1, any = -1; for (let a = 0; a <= 30; a += 2) for (let b = 0; b <= 40; b += 2) for (let c = 0; c <= 60; c += 2) { const o = St.map((s, i) => play(ctrl[i], s, { 30: a, 40: b, 60: c })), v = (o[0][1] + o[1][1]) / 2; any = Math.max(any, v); if (o[0][0] === 'C' && o[1][0] === 'L') e = Math.max(e, v); } return [e, any]; };
  assert.deepEqual(most('EE'), [40, 40]); assert.deepEqual(most('II'), [40, 60]); assert.deepEqual(most('EI'), [50, 50]); { const R = { 30: 30, 40: 40, 60: 50 }; assert.deepEqual(play('E', St[0], R), ['C', 40, 40]); assert.deepEqual(play('I', St[1], R), ['L', 50, 10]); }
});

test('Thuyết phục Bayes: bao lõm so với vét cạn, ví dụ, bài tập, Crawford–Sobel', () => {
  for (const m of [1, 2, 3]) for (const mu of [0.07, 0.3, 0.47, 0.6, 0.75, 0.9]) { let b = BP.vhat(m, mu); for (let i = 0; i < 400; i++) for (let j = i; j <= 400; j++) { const x = i / 400, y = j / 400; if (x <= mu && y > mu) { const q = (mu - x) / (y - x); b = Math.max(b, (1 - q) * BP.vhat(m, x) + q * BP.vhat(m, y)); } } const r = BP.optimal(m, mu); near(r.value, b, 1e-4); near(r.split.reduce((s, [q, x]) => s + q * x, 0), mu, 1e-9); near(r.split.reduce((s, [q, x]) => s + q * BP.vhat(m, x), 0), r.value, 1e-9); }
  near(BP.optimal(1, 0.3).value, 0.6); near(BP.optimal(3, 0.3).split[1][1], 0.75, 2e-3); near(BP.state({ k: 'commitment', mu: 0.3, m: 1 }).value, 0); near(BP.state({ k: 'tie', mu: 0.3, m: 1, e: 0.05 }).value, 0.3 / 0.55);
  near(0.2 / (0.2 + 0.8 * 0.125), 2 / 3); near(0.2 - 2 * 0.8 * 0.125, 0);
  const cav = (w, mu) => { const v = x => (x >= 0.8 - 1e-12 ? 1 : x >= 0.4 - 1e-12 ? w : 0), u = x => Math.max(0, x - 0.4, 2 * x - 1.2); let b = [v(mu), u(mu)]; for (let i = 0; i <= 100; i++) for (let j = 0; j <= 100; j++) { const x = i / 100, y = j / 100; if (x < mu && y > mu) { const q = (mu - x) / (y - x), z = (1 - q) * v(x) + q * v(y); if (z > b[0] + 1e-9) b = [z, (1 - q) * u(x) + q * u(y)]; } } return b; };
  { const a = cav(0.7, 0.6), b = cav(0.4, 0.6); near(a[0], 0.85); near(a[1], 0.2); near(b[0], 0.75); near(b[1], 0.3); near(cav(0.4, 0.4)[0], 0.5); near(cav(0.7, 0.4)[0], 0.7); }
  // Crawford–Sobel: dựng ranh giới bằng bắn, kiểm tra phản ứng tốt nhất trên lưới, tổn thất bằng tích phân số
  const part = (b, n) => { const f = t => { let p = 0, q = t; for (let i = 1; i < n; i++) [p, q] = [q, 2 * q - p + 4 * b]; return q - 1; }; if (f(0) >= -1e-12) return null; const t = root(f, 0, 1), o = [0, t]; for (let i = 1; i < n; i++) o.push(2 * o[i] - o[i - 1] + 4 * b); return o; };
  for (const b of [0.01, 0.03, 0.05, 0.1, 0.24, 0.25, 0.4]) {
    let n = 1; while (part(b, n + 1)) n++; assert.equal(n, Math.ceil(-0.5 + 0.5 * Math.sqrt(1 + 2 / b) - 1e-9)); const t = part(b, n), a = t.slice(1).map((x, i) => (x + t[i]) / 2); let loss = 0; const M = 20000;
    for (let i = 0; i < M; i++) { const w = (i + 0.5) / M, j = a.reduce((m, x, k) => (Math.abs(x - w - b) < Math.abs(a[m] - w - b) ? k : m), 0); if (t.every(x => Math.abs(x - w) > 1e-4)) assert.ok(t[j] <= w && w <= t[j + 1]); loss += (a[j] - w) ** 2 / M; } near(loss, 1 / (12 * n * n) + b * b * (n * n - 1) / 3, 1e-5);
  }
  const t = part(0.05, 3); near(t[1], 0.1333, 1e-4); near(t[2] - t[1], 0.3333, 1e-4); near(t[3] - t[2], 0.5333, 1e-4); near(1 / 108 + 0.0025 * 8 / 3, 0.0159, 1e-4);
});

test('Ghép cặp: DA, dàn, người bị bỏ lại, khai gian, phản ví dụ, TTC, bài toán có tiền', () => {
  const perm = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Danh sách có thể ngắn (người vắng mặt là không chấp nhận được). m[i] = hãng hoặc −1
  const all = (n, k) => { const o = [], go = (i, m) => { if (i === n) return o.push(m); go(i + 1, [...m, -1]); for (let j = 0; j < k; j++) if (!m.includes(j)) go(i + 1, [...m, j]); }; go(0, []); return o; };
  const rk = (l, x) => { if (x < 0) return l.length; const i = l.indexOf(x); return i < 0 ? 99 : i; }, ok = (m, P, Q) => m.every((j, i) => j < 0 || (P[i].includes(j) && Q[j].includes(i))) && P.every((l, i) => Q.every((q, j) => !(rk(l, j) < rk(l, m[i]) && rk(q, i) < rk(q, m.indexOf(j)))));
  const da = (P, Q) => { const nx = P.map(() => 0), h = Q.map(() => -1); for (;;) { const i = P.findIndex((l, a) => !h.includes(a) && nx[a] < l.length); if (i < 0) break; const j = P[i][nx[i]++]; if (rk(Q[j], i) < rk(Q[j], h[j])) h[j] = i; } return P.map((_, i) => h.indexOf(i)); };
  const M33 = all(3, 3); let multi = 0;
  for (let t = 0; t < 400; t++) {
    const P = [0, 1, 2].map(() => perm(3).slice(0, 2 + Math.floor(2 * rnd()))), Q = [0, 1, 2].map(() => perm(3).slice(0, 2 + Math.floor(2 * rnd()))), S = M33.filter(m => ok(m, P, Q)), d = da(P, Q); if (S.length > 1) multi++;
    assert.ok(ok(d, P, Q)); for (const m of S) { m.forEach((j, i) => assert.ok(rk(P[i], d[i]) <= rk(P[i], j))); Q.forEach((q, j) => assert.ok(rk(q, m.indexOf(j)) <= rk(q, d.indexOf(j)))); assert.deepEqual(m.map(x => x < 0), d.map(x => x < 0)); for (const n of S) { const jn = m.map((x, i) => (rk(P[i], x) <= rk(P[i], n[i]) ? x : n[i])), mt = m.map((x, i) => (rk(P[i], x) <= rk(P[i], n[i]) ? n[i] : x)); assert.ok(ok(jn, P, Q) && ok(mt, P, Q)); } }
    // Không báo cáo nào của ứng viên 0 tốt hơn khai thật
    for (const l of [[], [0], [1], [2], [0, 1], [1, 0], [0, 2], [2, 0], [1, 2], [2, 1], [0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) assert.ok(rk(P[0], da([l, P[1], P[2]], Q)[0]) >= rk(P[0], d[0]));
    // Điểm bất động của F (bước 8), lặp từ điểm lớn nhất
    let v = [P.map(l => l[0]), Q.map(() => -1)]; for (let i = 0; i < 40; i++) v = [P.map((l, a) => l.find(j => rk(Q[j], a) <= rk(Q[j], v[1][j])) ?? -1), Q.map((q, b) => q.find(a => rk(P[a], b) <= rk(P[a], v[0][a])) ?? -1)]; assert.deepEqual(v[0], d);
  } assert.ok(multi > 10);
  // Bài tập 1
  assert.deepEqual(MS.STABLE.map(m => m.map(x => x + 1).join('')).sort(), ['2143', '2314', '3412', '3421', '4312', '4321']); assert.deepEqual(da(MS.A, MS.J), [1, 0, 3, 2]); assert.deepEqual(da(MS.J, MS.A), [3, 2, 0, 1]); assert.equal(MS.total(0), 5); assert.equal(MS.total(1), 5); assert.deepEqual(MS.run(MS.J, MS.A).held, [2, 3, 1, 0]);
  assert.equal(MS.ALL.filter(m => ok(m, MS.A, MS.J)).length, 6);
  // Bước 7, bạn cùng phòng, vợ chồng
  { const P = [[0, 1], [1, 0]], Q = [[1, 0], [0, 1]], st = (p, q) => all(2, 2).filter(m => ok(m, p, q)).map(String); assert.deepEqual(st(P, Q).sort(), ['0,1', '1,0']); assert.deepEqual(st(P, [[1], [0, 1]]), ['1,0']); assert.deepEqual(st([[0], [1, 0]], Q), ['0,1']); }
  assert.equal(MS.ROOMS.length, 10); assert.ok(MS.ROOMS.every(m => MS.roomBlocks(m).length > 0)); assert.ok(MS.COUPLES.every(m => MS.coupleBlocks(m).length > 0));
  // Chọn trường: DA, TTC và khai gian trong TTC
  const ttc = (P, R) => { let S = P.map((_, i) => i), C = R.map((_, i) => i); const out = P.map(() => -1); while (S.length) { const top = i => P[i].find(c => C.includes(c)), own = c => R[c].find(i => S.includes(i)); let i = S[0]; for (let k = 0; k < 20; k++) i = own(top(i)); const cyc = [i]; for (let x = own(top(i)); x !== i; x = own(top(x))) cyc.push(x); const got = cyc.map(top); cyc.forEach((x, k) => { out[x] = got[k]; }); S = S.filter(x => !cyc.includes(x)); C = C.filter(x => !got.includes(x)); } return out; };
  { const P = [[1, 0, 2], [0, 1, 2], [0, 1, 2]], R = [[0, 2, 1], [1, 0, 2], [1, 0, 2]]; assert.deepEqual(da(P, R), [0, 1, 2]); assert.deepEqual(ttc(P, R), [1, 0, 2]); assert.ok(!ok([1, 0, 2], P, R)); }
  const full = all(3, 3).filter(m => !m.includes(-1)); for (let t = 0; t < 300; t++) { const P = [0, 1, 2].map(() => perm(3)), R = [0, 1, 2].map(() => perm(3)), o = ttc(P, R); assert.ok(!full.some(m => m.every((c, i) => rk(P[i], c) <= rk(P[i], o[i])) && String(m) !== String(o))); for (const l of full) assert.ok(rk(P[0], ttc([l, P[1], P[2]], R)[0]) >= rk(P[0], o[0])); }
  // Bài tập 3: lưới phần chia
  const core = []; for (let a = 0; a <= 9; a += 0.5) for (let b = 0; b <= 9; b += 0.5) for (let c = 0; c <= 9; c += 0.5) { const d = 9 - a - b - c; if (d >= 0 && a + c >= 6 && a + d >= 5 && b + c >= 4 && b + d >= 2) core.push([a, b, c, d]); }
  assert.ok(core.every(([a, b, c, d]) => a + d === 5 && b + c === 4 && a - b >= 2 && a - b <= 3)); assert.ok(core.some(x => String(x) === '5,3,1,0') && core.some(x => String(x) === '2,0,4,3')); assert.equal(Math.max(...core.map(x => x[1])), 3); assert.equal(Math.min(...core.map(x => x[0])), 2);
});
