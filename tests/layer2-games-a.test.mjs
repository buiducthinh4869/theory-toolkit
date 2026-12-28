// Module 2.3, thẻ 1–5: số trong thẻ và hàm của mô phỏng, tính lại bằng lưới, tối ưu số hoặc mô phỏng độc lập.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as DR from '../js/viz/dominance-rationalizability.js';
import * as NE from '../js/viz/nash-existence.js';
import * as MZ from '../js/viz/minimax-zero-sum.js';
import * as SG from '../js/viz/supermodular-games.js';
import * as OL from '../js/viz/oligopoly.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const argmax = (f, a, b) => { for (let i = 0; i < 200; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) < f(d)) a = c; else b = d; } return (a + b) / 2; };
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const grid = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

test('Trội và rationalizability: trò chơi mô phỏng, tính lại bằng lưới trọng số và lưới niềm tin', () => {
  const S = 'UMDWLR', rows = 'UMDW';
  for (const m of [0, 0.7, 1, 1.3, 1.7, 2.4]) {
    const g = DR.game(m), mates = s => [...(rows.includes(s) ? rows : 'LR')], foes = s => [...(rows.includes(s) ? 'LR' : rows)];
    // Trội chặt trong một tập con: lưới trọng số trên đơn hình
    for (const R of [S, 'UDWLR', 'UMDLR', 'UMDWL', 'UDLR', 'MDWLR']) for (const s of R) {
      const T = foes(s).map((t, j) => [t, j]).filter(([t]) => R.includes(t)).map(([, j]) => j), V = mates(s).filter(r => r !== s && R.includes(r)); let top = -1e9;
      const n = 40; for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) { const w = [a / n, b / n, (n - a - b) / n]; if (V.length < 3 && w[2] > 0 || V.length < 2 && w[1] > 0) continue; top = Math.max(top, Math.min(...T.map(j => V.reduce((x, r, i) => x + w[i] * g[r][j], 0) - g[s][j]))); }
      assert.equal(DR.dominated(s, R, m), V.length > 0 && top > 1e-9, `${s} trong ${R}, m = ${m}`);
    }
    // Tập rationalizable: phản ứng tốt nhất trước niềm tin trên lưới
    let Z = S; for (;;) {
      const best = new Set();
      for (const q of grid(0, 1, 200)) { if (q > 0 && !Z.includes('L') || q < 1 && !Z.includes('R')) continue; const v = [...rows].map(s => g[s][0] * q + g[s][1] * (1 - q)), M = Math.max(...v); v.forEach((x, i) => x > M - 1e-9 && best.add(rows[i])); }
      const alive = [...rows].map((s, i) => [s, i]).filter(([s]) => Z.includes(s)); for (let k = 0; k < 300; k++) { const w = alive.map((_, i) => (k < alive.length ? +(i === k) : -Math.log(rnd()))), l = alive.reduce((x, [, i], h) => x + w[h] * (g.L[i] - g.R[i]), 0); if (l >= 0) best.add('L'); if (l <= 0) best.add('R'); }
      const N = [...Z].filter(s => best.has(s)).join(''); if (N === Z) break; Z = N;
    }
    assert.equal(DR.rationalizable(m), Z); assert.deepEqual(DR.ends(m, {}), [Z]); assert.ok(DR.nash(m).every(s => Z.includes(s)));
  }
  assert.deepEqual(DR.ends(1, { weak: true }).sort(), ['DR', 'UDLR', 'UL']); assert.deepEqual(DR.ends(1, { pure: true }), ['UMDLR']); assert.deepEqual(DR.ends(1, {}), ['UDLR']);
  assert.equal(DR.path(1, { weak: true }, DR.ORDERS[0]).R, 'DR'); assert.equal(DR.path(1, { weak: true }, DR.ORDERS[1]).R, 'UL'); assert.equal(DR.rationalizable(1.5), 'UMDLR');
  for (const q of grid(0, 1, 100)) assert.ok(Math.max(3 * q, 3 * (1 - q)) >= 1.5 - 1e-12);
});

test('Trội và rationalizability: ba người, bài tập, đấu giá giá thứ hai', () => {
  const pay = (p, q) => [2 * p * q, p * q + (1 - p) * (1 - q), 2 * (1 - p) * (1 - q), 0.6];
  for (const p of grid(0, 1, 100)) for (const q of grid(0, 1, 100)) { const v = pay(p, q); assert.ok(v[1] < Math.max(...v) - 0.05); }
  // Bài 1: từng bước loại, và (T, C) là cân bằng chặt
  const A = [[2, 3, 0], [1, 2, 1], [0, 0, 5]], B = [[0, 4, 1], [3, 0, 1], [3, 2, 1]];
  assert.ok(B.every(r => (r[0] + r[1]) / 2 > r[2]) && B.some(r => r[0] < r[2]) && B.some(r => r[1] < r[2])); assert.ok([0, 1, 2].every(j => 0.75 * A[0][j] + 0.25 * A[2][j] > A[1][j]));
  assert.ok([0, 1].every(j => A[0][j] > A[2][j] && A[0][j] > A[1][j]) && B[0][1] > B[0][0] && B[0][1] > B[0][2] && A[0][1] > Math.max(A[1][1], A[2][1]));
  // Bài 2: loại thật trên lưới 1/64, chỉ dùng chiến lược thuần
  let Q = grid(0, 1, 64); const u = (q, r) => q * (1 - q - r), ends = [];
  for (let k = 0; k < 4; k++) { const O = Q; Q = O.filter(q => !O.some(h => O.every(r => u(h, r) > u(q, r) + 1e-12))); ends.push([Q[0], Q.at(-1)]); }
  [[0, 1 / 2], [1 / 4, 1 / 2], [1 / 4, 3 / 8], [5 / 16, 3 / 8]].forEach((e, k) => e.forEach((x, i) => near(ends[k][i], x, 1 / 64 + 1e-12)));
  for (const q of grid(0, 0.5, 20)) near(argmax(x => x * (1 - x - 2 * (1 - 2 * q) / 2), 0, 1), q, 1e-6);
  // Bài 3: mọi người khác chọn 100 thì số trong (100p, 100) thắng một mình; 100p trội yếu mọi số lớn hơn
  const win = (x, n) => { const t = 2 / 3 * x.reduce((a, b) => a + b) / n, d = x.map(v => Math.abs(v - t)), m = Math.min(...d), c = d.filter(v => v < m + 1e-9).length; return d[0] < m + 1e-9 ? 1 / c : 0; };
  for (const n of [2, 3, 7]) { for (const s of [66.8, 80, 99.9]) assert.equal(win([s, ...Array(n - 1).fill(100)], n), 1); for (let k = 0; k < 500; k++) { const o = Array.from({ length: n - 1 }, () => 100 * rnd()), s = 200 / 3 + rnd() * 100 / 3; assert.ok(win([200 / 3, ...o], n) >= win([s, ...o], n)); } }
  [66.7, 44.4, 29.6, 19.8].forEach((x, k) => near(100 * (2 / 3) ** (k + 1), x, 0.05));
  // Đấu giá giá thứ hai, giá trị 1 và 2, trả giá nguyên 0..3: (3, 0) là cân bằng
  const sp = (v, b, c) => (b > c ? v - c : b === c ? (v - c) / 2 : 0); for (const b of [0, 1, 2, 3]) { assert.ok(sp(1, 3, 0) >= sp(1, b, 0)); assert.ok(sp(2, 0, 3) >= sp(2, b, 3)); }
  for (const c of [0, 1, 2, 3]) for (const b of [0, 1, 2, 3]) { assert.ok(sp(1, 1, c) >= sp(1, b, c)); assert.ok(sp(2, 2, c) >= sp(2, b, c)); }
});

test('Tồn tại cân bằng: phản ứng tốt nhất và cân bằng của mô phỏng, tính lại bằng lưới', () => {
  const G = grid(0, 1, 400), states = [{ k: null, a: 1, c: 0.6 }, { k: null, a: 0.4, c: 0.35 }, { k: null, a: 2, c: 0.5 }, { k: 'quasi', b: -1, c: 0.5 }, { k: 'quasi', b: -0.4, c: 0.7 }, { k: 'cont', c: 0.5 }, { k: 'cont', c: 0.35 }];
  for (const s of states) {
    for (const x of [0, 0.123, 0.4, 0.61, 0.9, 1]) { const top = Math.max(...G.map(y => NE.u2(s, x, y))), { set } = NE.br2(s, x); for (const y of set) assert.ok(NE.u2(s, x, y) >= top - 1e-5); near(NE.gain(s, x), Math.min(...set.map(y => Math.max(...G.map(z => NE.u1(z, y))) - NE.u1(x, y))), 1e-5); }
    // Tổng lợi thêm nhỏ nhất của hai người trên mọi cặp (x, y) của lưới: gần 0 khi và chỉ khi có cân bằng thuần
    let m = 9; for (const x of grid(0, 1, 200)) { const best2 = Math.max(...G.map(y => NE.u2(s, x, y))); for (const y of grid(0, 1, 200)) m = Math.min(m, -NE.u1(x, y) + best2 - NE.u2(s, x, y)); }
    const e = NE.equilibrium(s); assert.equal(m < 1e-3, e.pure !== null); if (s.k) assert.ok(m > 0.01);
    if (e.pure !== null) { near(e.pure, (curv => (curv / 2 + s.c) / (curv + 1))(s.a), 1e-9); near(NE.least(s), 0, 1e-5); }
  }
  for (const c of [0.3, 0.5, 0.7]) { const s = { k: 'quasi', b: -1, c }, x = NE.equilibrium(s).mixed, e1 = z => c * NE.u1(z, 1) + (1 - c) * NE.u1(z, 0); near(argmax(e1, 0, 1), x, 1e-6); near(NE.u2(s, x, 0), NE.u2(s, x, 1), 1e-12); assert.ok(G.every(y => NE.u2(s, x, y) <= NE.u2(s, x, 0) + 1e-12)); }
  assert.deepEqual(NE.equilibrium({ k: 'cont', c: 0.5 }), { pure: null, mixed: null }); assert.equal(NE.equilibrium({ k: null, a: 0, c: 0.4 }).pure, 0.4); near(NE.least(states[3]), 0.25, 1e-9); near(NE.least(states[5]), 0.09, 1e-6);
});

test('Tồn tại cân bằng: bài tập và phản ví dụ', () => {
  // Đá phạt đền: cả hai bàng quan, và không có lệch nào có lợi
  for (const [A, p, q, v] of [[[[0.6, 0.95], [0.9, 0.7]], 4 / 11, 5 / 11, 0.791], [[[0.6, 1], [0.9, 0.7]], 1 / 3, 1 / 2, 0.8]]) { const f = (a, b) => a * b * A[0][0] + a * (1 - b) * A[0][1] + (1 - a) * b * A[1][0] + (1 - a) * (1 - b) * A[1][1]; near(f(p, q), v, 5e-4); for (const z of grid(0, 1, 20)) { near(f(z, q), f(p, q), 1e-12); near(f(p, z), f(p, q), 1e-12); } }
  // Thanh tra: xác suất trốn 0,2 làm cơ quan thuế bàng quan; xác suất kiểm tra 1/(1 + f) làm hãng bàng quan
  near(-0.2, -1 * 0.2); for (const f of [3, 9]) { const y = 1 / (1 + f); near((1 - y) - f * y, 0, 1e-12); } near(1 / 4, 0.25); near(1 / 10, 0.1);
  // Ánh xạ Nash trên trò chơi 3x3 ngẫu nhiên: dịch chuyển bằng 0 khi và chỉ khi không ai lệch có lợi
  const T = (A, B, x, y) => { const Ay = A.map(r => dot(r, y)), xB = [0, 1, 2].map(j => dot(x, B.map(r => r[j]))), u = dot(x, Ay), v = dot(y, xB), g = Ay.map(z => Math.max(0, z - u)), h = xB.map(z => Math.max(0, z - v)), G = 1 + g[0] + g[1] + g[2], H = 1 + h[0] + h[1] + h[2]; return { move: Math.max(...x.map((z, i) => Math.abs((z + g[i]) / G - z)), ...y.map((z, i) => Math.abs((z + h[i]) / H - z))), regret: Math.max(...g, ...h) }; };
  for (let k = 0; k < 200; k++) { const M = () => [0, 1, 2].map(() => [0, 1, 2].map(() => 4 * rnd() - 2)), w = () => { const a = [0, 1, 2].map(() => -Math.log(rnd())), s = a[0] + a[1] + a[2]; return a.map(z => z / s); }, r = T(M(), M(), w(), w()); assert.ok((r.regret > 1e-9) === (r.move > 1e-12)); }
  const RPS = [[0, -1, 1], [1, 0, -1], [-1, 1, 0]], t = [1 / 3, 1 / 3, 1 / 3]; near(T(RPS, RPS.map(r => r.map(z => -z)), t, t).move, 0, 1e-12); assert.ok(T(RPS, RPS.map(r => r.map(z => -z)), [1, 0, 0], [1, 0, 0]).move > 0.1);
  // Gia nhập: mọi cân bằng trên lưới xác suất
  const eq = (A, B, n = 60) => { const out = []; for (const p of grid(0, 1, n)) for (const q of grid(0, 1, n)) { const a = q * (A[0][0] - A[1][0]) + (1 - q) * (A[0][1] - A[1][1]), b = p * (B[0][0] - B[0][1]) + (1 - p) * (B[1][0] - B[1][1]); if ((a > 1e-9 ? p === 1 : a < -1e-9 ? p === 0 : true) && (b > 1e-9 ? q === 1 : b < -1e-9 ? q === 0 : true)) out.push([p, q]); } return out; };
  const V = [[-1, 2], [0, 0]], Vt = [[-1, 0], [2, 0]]; assert.deepEqual(eq(V, Vt).map(e => e.map(z => +z.toFixed(4))), [[0, 1], [0.6667, 0.6667], [1, 0]]);
  // Không lhc: (D, R) là cân bằng khi ε = 0, biến mất khi ε < 0
  const C = e => [[1, 0], [0, e]]; assert.deepEqual(eq(C(0), C(0)), [[0, 0], [1, 1]]); assert.deepEqual(eq(C(-0.01), C(-0.01)), [[1, 1]]); assert.equal(eq(C(0.5), C(0.5)).length, 3);
});

test('Trò chơi Sion–Wolfe: hai giá trị 1/3 và 3/7', () => {
  const K = (x, y) => (x < y && y < x + 0.5 ? -1 : x === y || y === x + 0.5 ? 0 : 1), D = grid(0, 1, 256), F = [[0, 1 / 3], [0.5, 1 / 3], [1, 1 / 3]], G = [[0.25, 1 / 7], [0.5, 2 / 7], [1, 4 / 7]];
  near(Math.min(...D.map(y => F.reduce((s, [x, p]) => s + p * K(x, y), 0))), 1 / 3, 1e-12); near(Math.max(...D.map(x => G.reduce((s, [y, q]) => s + q * K(x, y), 0))), 3 / 7, 1e-12);
  // Phân phối ngẫu nhiên trên lưới 1/64; đối thủ được chọn trên lưới 1/256 nên có các điểm lệch rất nhỏ
  for (let k = 0; k < 400; k++) { const n = 1 + Math.floor(6 * rnd()), pts = Array.from({ length: n }, () => (rnd() < 0.5 ? [0, 0.25, 0.5, 0.75, 1][Math.floor(5 * rnd())] : Math.floor(65 * rnd()) / 64)), w = pts.map(() => -Math.log(rnd())), W = w.reduce((a, b) => a + b); assert.ok(Math.min(...D.map(y => pts.reduce((s, x, i) => s + w[i] / W * K(x, y), 0))) <= 1 / 3 + 1e-12); assert.ok(Math.max(...D.map(x => pts.reduce((s, y, i) => s + w[i] / W * K(x, y), 0))) >= 3 / 7 - 1e-12); }
});

test('Minimax: mức an toàn trên lưới, học trọng số nhân, trò chơi gặp nhau', () => {
  const G = grid(0, 1, 2000);
  for (const a of [0.3, 0.45, 0.6, 0.85]) {
    const s = { k: null, a }, { A, B } = MZ.game(s), r = MZ.solve(s), pay = (x, y) => x * (y * A[0][0] + (1 - y) * A[0][1]) + (1 - x) * (y * A[1][0] + (1 - y) * A[1][1]);
    near(Math.max(...G.map(x => Math.min(pay(x, 0), pay(x, 1)))), r.g1, 1e-3); near(Math.min(...G.map(y => Math.max(pay(0, y), pay(1, y)))), r.cap, 1e-3); near(r.g1, r.cap, 1e-12); near(r.g2, -r.g1, 1e-12);
    assert.ok(Math.max(...MZ.regret({ A, B }, r.x, r.y)) < 1e-12);
    for (const T of [100, 400, 1000]) { const e = MZ.learn(s, T).at(-1); assert.ok(e[2] - e[1] <= MZ.bound(T) && e[1] <= r.g1 + 1e-12 && e[2] >= r.g1 - 1e-12); }
  }
  const p = MZ.solve({ k: 'mixed', a: 0.6 }); near(p.pure.low, 0.7); near(p.pure.high, 0.9); near(p.g1, 87 / 110, 1e-12);
  const z = MZ.solve({ k: 'zerosum' }); near(z.x, 1 / 3, 1e-12); near(z.y, 2 / 3, 1e-12); near(z.g1, 2 / 3, 1e-12); near(z.g2, 2 / 3, 1e-12); near(MZ.regret(MZ.game({ k: 'zerosum' }), 1 / 3, 2 / 3)[0], 2 / 3, 1e-12); near(Math.max(...MZ.regret(MZ.game({ k: 'zerosum' }), 2 / 3, 1 / 3)), 0, 1e-12);
  const e = MZ.learn({ k: 'zerosum' }, 1000).at(-1); assert.ok(e[2] - e[1] > 0.3);
});

test('Minimax: biên hối tiếc với đối thủ bất lợi, bài tập', () => {
  const run = (m, blocks, adv) => { const S = Array(m).fill(0); let got = 0; for (const [len, h, n] of blocks) { const W = Array(m).fill(0); for (let t = 0; t < n; t++) { const w = W.map(v => Math.exp(h * (v - Math.max(...W)))), c = w.reduce((a, b) => a + b), x = w.map(v => v / c), g = adv ? x.map(v => +(v <= 1 / m + 1e-12)) : x.map(() => +(rnd() < 0.5)); got += dot(x, g); g.forEach((v, i) => { W[i] += v; S[i] += v; }); } } return Math.max(...S) - got; };
  for (const m of [2, 5]) for (const adv of [true, false]) for (const T of [1, 7, 100, 300]) {
    assert.ok(run(m, [[T, Math.sqrt(8 * Math.log(m) / T), T]], adv) <= Math.sqrt(T * Math.log(m) / 2) + 1e-9);
    const b = []; let left = T; for (let k = 0; left > 0; k++) { const n = Math.min(left, 2 ** k); b.push([2 ** k, Math.sqrt(8 * Math.log(m) / 2 ** k), n]); left -= n; }
    assert.ok(run(m, b, adv) <= Math.SQRT2 / (Math.SQRT2 - 1) * Math.sqrt(T * Math.log(m) / 2));
  }
  const value = A => { let v = -9, x = 0; for (const p of grid(0, 1, 11000)) { const w = Math.min(...A[0].map((z, j) => p * z + (1 - p) * A[1][j])); if (w > v) { v = w; x = p; } } return [v, x]; };
  const a = value([[1, 4, 6], [5, 2, 1]]), b = value([[1, 4, 6], [5, 2, -1]]); near(a[0], 3, 1e-9); near(a[1], 0.5, 1e-9); near(b[0], 31 / 11, 1e-9); near(b[1], 6 / 11, 1e-9);
  for (const [r, s, w] of [[1, 1, 1], [2, 1, 3]]) { const A = [[0, -s, r], [s, 0, -w], [-r, w, 0]], x = [w, r, s].map(z => z / (r + s + w)); for (const j of [0, 1, 2]) near(dot(x, A.map(q => q[j])), 0, 1e-12); }
  // Bài 4: cực tiểu theo q trên lưới
  const f = q => q + (q ? q * Math.log(2 * q) : 0) + (q < 1 ? (1 - q) * Math.log(2 * (1 - q)) : 0), q = argmax(v => -f(v), 0, 1); near(q, 0.269, 5e-4); near(f(q), 0.38, 5e-4); near(f(q), -Math.log((1 + Math.exp(-1)) / 2), 1e-9);
});

test('Supermodular: phản ứng, cân bằng, loại lặp trên lưới, so sánh tĩnh', () => {
  const tau = 0.2, pay = (s, x, y) => { const [t, b] = s.k ? [s.w, -1] : [s.t, s.b], H = z => (z > 0 ? z * Math.log(z) : 0); return (t + b * y - 0.5) * x - tau * (H(x) + H(1 - x)); };  // ∫₀ˣ ln(z/(1−z)) dz = x ln x + (1−x) ln(1−x)
  for (const s of [{ k: null, t: 0, b: 1 }, { k: null, t: 0.02, b: 1 }, { k: null, t: -0.2, b: 1.5 }, { k: null, t: 0.1, b: 0.4 }, { k: 'complements', w: 1 }, { k: 'complements', w: 1.2 }]) {
    for (const y of [0, 0.3, 0.8, 1]) near(argmax(x => pay(s, x, y), 0, 1), SG.reply(s, y), 1e-5);
    const E = SG.equilibria(s); for (const [x, y] of E) { near(argmax(z => pay(s, z, y), 0, 1), x, 1e-5); near(argmax(z => pay(s, z, x), 0, 1), y, 1e-5); }
    if (!s.k) { // loại lặp thật trên lưới: chỉ dùng chiến lược trội thuần
      let S = grid(0, 1, 100); for (let k = 0; k < 60; k++) { const O = S; S = O.filter(x => !O.some(z => O.every(y => pay(s, z, y) > pay(s, x, y) + 1e-12))); if (S.length === O.length) break; }
      near(S[0], E[0][0], 0.02); near(S.at(-1), E.at(-1)[0], 0.02);
    }
  }
  const at = t => SG.equilibria({ k: null, t, b: 1 }).map(e => e[0]); [[0, [0.145, 0.5, 0.855]], [0.02, [0.19, 0.393, 0.882]], [0.04, [0.9]]].forEach(([t, v]) => { const E = at(t); assert.equal(E.length, v.length); v.forEach((x, i) => near(E[i], x, 6e-4)); });
  SG.equilibria({ k: 'complements', w: 1 }).forEach((e, i) => near(e[0], [0.145, 0.5, 0.855][i], 6e-4)); assert.equal(SG.extremes(SG.equilibria({ k: 'complements', w: 1 })).top, undefined);
});

test('Supermodular: phản ví dụ liên tục, bài tập', () => {
  { const s = { k: null, t: 0.1, b: 0.8 }; near(SG.iterate(s, 1, 20000).at(-1), SG.extremes(SG.equilibria(s)).top[0], 0.01); }  // trường hợp tiếp xúc, lặp rất chậm
  const f = x => (x <= 0.5 ? 0.25 : (x + 0.5) / 2); let z = 1; for (let i = 0; i < 40; i++) z = f(z); near(z, 0.5, 1e-9); assert.ok(z > 0.5); for (const x of grid(0, 1, 1000)) assert.equal(Math.abs(f(f(x)) - x) < 1e-9, Math.abs(x - 0.25) < 1e-9);
  const br = c => [0, 1, 2].map(y => [0, 1, 2].map(x => x * y - [0, 0.5, c][x])).map(v => v.indexOf(Math.max(...v))); assert.deepEqual(br(2.2), [0, 1, 2]); assert.deepEqual(br(2.8), [0, 1, 1]);
  const d = 0.4, c = 0.2, prof = (p, q, k = c) => (p - k) * (1 - p + d * q); let p = 1, q = 1; for (let i = 0; i < 60; i++) [p, q] = [argmax(x => prof(x, q), c, 1), argmax(x => prof(x, p), c, 1)]; near(p, 0.75, 1e-5); near(argmax(x => 2 * prof(x, x), c, 1), 14 / 15, 1e-6);
  const h = 1e-3; let a = p, b = q; for (let i = 0; i < 60; i++) [a, b] = [argmax(x => prof(x, b, c + h), c, 1), argmax(x => prof(x, a), c, 1)]; near((a - p) / h, 2 / (4 - d * d), 1e-3); near((b - q) / h, d / (4 - d * d), 1e-3);
});

test('Độc quyền nhóm: mô phỏng giá, Hotelling bằng lưới khách hàng, công suất', () => {
  assert.ok(OL.path({ k: null }, 100).at(-1) <= 0.21 + 1e-9);
  for (const t of [0.1, 0.3, 0.5]) near(OL.path({ k: 'homogeneous', t }, 100).at(-1), 0.2 + t, 0.003);
  for (const k of [0.4, 0.5, 0.65, 0.8]) { const z = OL.path({ k: 'capacity', q: k }, 300).slice(-120), lo = Math.min(...z), hi = Math.max(...z); assert.ok(hi - lo > 0.05); near(hi, 0.2 + (1 - k) / 2, 0.011); near(lo, 0.2 + (1 - k) ** 2 / (4 * k), 0.011); }
  const X = grid(0.00005, 0.99995, 9999), share = (a, b, p, q, t, e) => X.filter(x => p + t * Math.abs(x - a) ** e < q + t * Math.abs(1 - b - x) ** e).length / X.length;
  near(share(0, 0, 0.45, 0.5, 0.3, 2), OL.sales({ k: 'homogeneous', t: 0.3 }, 0.45, 0.5), 2e-4);
  for (const [a, b] of [[0, 0], [0.1, 0.3], [0.4, 0.05]]) { // giá cân bằng: không lệch nào trên lưới có lợi
    const t = 1, d = 1 - a - b, p = t * d * (1 + (a - b) / 3), q = t * d * (1 + (b - a) / 3), u = p * share(a, b, p, q, t, 2), v = q * (1 - share(a, b, p, q, t, 2));
    near(u, t / 18 * d * (3 + a - b) ** 2, 2e-3); for (const z of grid(0.02, 2, 60)) { assert.ok(z * share(a, b, z, q, t, 2) <= u + 1e-3); assert.ok(z * (1 - share(a, b, p, z, t, 2)) <= v + 1e-3); }
  }
  const under = a => { const best = Math.max(...grid(0.01, 1.5, 149).map(z => z * share(a, a, z, 1, 1, 1))); return best; }; assert.ok(under(0.2) < 0.51 && under(0.35) > 0.65);
});

test('Độc quyền nhóm: Cournot, gia nhập, Bertrand, bài tập', () => {
  // Cầu gãy: hai cân bằng đối xứng
  const P = Q => (Q <= 2 ? 7 - 3 * Q : Math.max(0, 1.4 - 0.2 * Q)), pr = (q, r) => q * (P(q + r) - 0.1), G = grid(0, 8, 16000); for (const q of [6.9 / 9, 1.3 / 0.6]) assert.ok(Math.max(...G.map(x => pr(x, q))) <= pr(q, q) + 1e-6);
  near(pr(6.9 / 9, 6.9 / 9), 1.763, 1e-3); near(Math.max(...G.filter(x => x > 2 - 6.9 / 9).map(x => pr(x, 6.9 / 9))), 1.644, 2e-3);
  // Duy nhất với cầu lõm 1 − Q² và chi phí khác nhau: từ mọi điểm đầu, phản ứng chậm dần tới cùng một điểm thỏa công thức HHI
  const c = [0.1, 0.2, 0.3], ends = []; for (const s of [0, 0.3, 0.9]) { let q = [s, 0, s / 2]; for (let i = 0; i < 400; i++) { const R = q.reduce((a, b) => a + b); q = q.map((x, j) => 0.6 * x + 0.4 * argmax(z => z * (Math.max(0, 1 - (z + R - x) ** 2) - c[j]), 0, 1)); } ends.push(q); }
  ends.forEach(e => e.forEach((x, j) => near(x, ends[0][j], 1e-5))); { const q = ends[0], Q = q[0] + q[1] + q[2], p = 1 - Q * Q, h = q.reduce((a, x) => a + (x / Q) ** 2, 0), m = q.reduce((a, x, j) => a + x / Q * (p - c[j]) / p, 0); near(m, h * 2 * Q * Q / p, 1e-4); }
  // Gia nhập: vét số nguyên
  for (let i = 0; i < 300; i++) { const F = 0.4 * rnd() ** 3 + 1e-4, W = n => (1 - 1 / (n + 1) ** 2) / 2 - n * F; let no = 0; for (let n = 1; n < 200; n++) if (W(n) > W(no)) no = n; let ne = 0; while (1 / (ne + 2) ** 2 >= F) ne++; if (no >= 2) assert.ok(ne >= no); assert.ok(ne >= no - 1); }
  // Bài 1
  const p = 1.6 / 3; near(p, 0.533, 5e-4); near((5 / 7) ** 2 + (2 / 7) ** 2, 0.592, 5e-4); near(5 / 7 * 0.625 + 2 / 7 * 0.25, 29 / 49 * 7 / 8, 1e-9); near(argmax(q => q * (0.8 - q - 2 / 15), 0, 1), 1 / 3, 1e-6); near(argmax(q => q * (0.6 - q - 1 / 3), 0, 1), 2 / 15, 1e-6);
  // Bài 2: sáp nhập
  for (let n = 2; n <= 40; n++) for (let m = 2; m <= n; m++) { const l = (n + 1) ** 2, r = m * (n - m + 2) ** 2; if (l === r) continue; assert.equal(l > r, m + Math.sqrt(m) > n + 1 + 1e-9); if (l > r) assert.ok(m / n > 0.8); }
  // Bài 3
  near(argmax(q => q * (1 - q - argmax(z => z * (1 - q - z), 0, 1)), 0, 1), 0.5, 1e-4); near(argmax(q => q * (1 - q - 0.25), 0, 1), 3 / 8, 1e-6);
  // Bài 4
  for (const k of [0.4, 0.5, 0.8]) { const pi = (1 - k) ** 2 / 4, lo = pi / k, hi = (1 - k) / 2, F = z => (z <= lo ? 0 : z >= hi ? 1 : (z * k - pi) / (z * (2 * k - 1 + z))); let last = -1; for (const z of grid(lo, hi, 200)) { assert.ok(F(z) > last - 1e-12); last = F(z); } near(F(hi - 1e-9), 1, 1e-6); for (const z of grid(0.001, 0.999, 300)) { const u = z * ((1 - F(z)) * Math.min(k, 1 - z) + F(z) * Math.min(k, Math.max(0, 1 - z - k))); assert.ok(u <= pi + 1e-9); if (z > lo && z < hi) near(u, pi, 1e-9); } }
});
