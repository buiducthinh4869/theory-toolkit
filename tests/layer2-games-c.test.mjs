// Module 2.3, thẻ 9 đến 11: hàm của mô phỏng, phản ví dụ và số trong bài tập, tính lại bằng lưới, tích phân số hoặc loại bỏ lặp.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as BN from '../js/viz/bayesian-nash.js';
import * as SE from '../js/viz/sequential-equilibrium.js';
import * as GG from '../js/viz/global-games.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
const argmax = (f, a, b) => { for (let i = 0; i < 200; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) < f(d)) a = c; else b = d; } return (a + b) / 2; };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clip = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

test('Bayes–Nash: vụ cược tính lại bằng tích phân trên lưới tín hiệu', () => {
  // Lưới theo phân vị của nhiễu, để đuôi Cauchy không bị cắt: x = ω + Q(u)
  const N = 40000, U = Array.from({ length: N }, (_, i) => (i + 0.5) / N);
  const Qn = u => root(z => BN.Phi(z) - u, -9, 9), Zn = U.filter((_, i) => i % 20 === 10).map(Qn), Zc = U.map(u => Math.tan(Math.PI * (u - 0.5)));
  near(BN.Phi(1.96), 0.9750021, 1e-6); near(BN.Phi(-6) / 9.8659e-10, 1, 1e-4);
  for (const [k, s, d] of [[null, 1, 0], [null, 2, 0], ['prior', 1, 0.2], ['prior', 1, 0.1], ['crossing', 1, 0]]) {
    const Z = k === 'crossing' ? Zc : Zn.map(z => z * s), p = k === 'crossing' ? 0.6 : 0.5, dens = k === 'crossing' ? z => 1 / (1 + z * z) : z => Math.exp(-z * z / 2 / s / s), m1 = k === 'prior' ? 0.5 + d : 0.5, m2 = 1 - m1, A = BN.rounds(k, s, d, 6);
    let buy = () => true, sell = () => true; const P = (set, w) => Z.reduce((t, z) => t + (set(w + z) ? 1 : 0), 0) / Z.length;
    for (let n = 1; n <= 3; n++) {
      const [s0, s1, b0, b1] = [P(sell, 0), P(sell, 1), P(buy, 0), P(buy, 1)], post = (m, x, a0, a1) => m * dens(x - 1) * a1 / (m * dens(x - 1) * a1 + (1 - m) * dens(x) * a0);
      const nb = s1 + s0 === 0 ? () => false : x => post(m1, x, s0, s1) >= p, ns = b1 + b0 === 0 ? () => true : x => post(m2, x, b0, b1) <= p;
      buy = nb; sell = ns;
      const [c0, c1, e0, e1] = [P(buy, 0), P(buy, 1), P(sell, 0), P(sell, 1)], trade = (c0 * e0 + c1 * e1) / 2; near(A[n].trade, trade, 2e-3);
      if (trade > 1e-3) { const g = m => m * c1 * e1 / (m * c1 * e1 + (1 - m) * c0 * e0); near(A[n].gain[0], g(m1) - p, 0.01); near(A[n].gain[1], p - g(m2), 0.01); }
    }
  }
  // Tập nhận lời đúng là tập mà hậu nghiệm vượt giá
  for (const [k, d] of [[null, 0], ['prior', 0.2], ['crossing', 0]]) { const A = BN.rounds(k, 1, d, 5); for (let n = 1; n <= 5; n++) for (let x = -8; x <= 12; x += 0.013) if (A[n].trade || n === 1) assert.equal(A[n].buy.some(([a, b]) => x >= a && x <= b), BN.belief(k, 1, d, x, A[n].seen) >= BN.price(k)); }
  // Số trong thẻ: xác suất chung thì vụ cược biến mất, bất đồng 0,7 và 0,3 thì còn 0,25
  assert.ok(BN.rounds(null, 1, 0, 300).at(-1).trade < 1e-100); const E = BN.rounds('prior', 1, 0.2, 300).at(-1); near(E.buy[0][0], 0.394, 1e-3); near(E.sell[0][1], 0.606, 1e-3); near(E.trade, 0.252, 1e-3); near(E.gain[0], 0.2, 1e-9);
  const C = BN.rounds('crossing', 1, 0, 3); near(C[1].buy[0][0], 3 - Math.sqrt(5), 1e-9); near(C[1].buy[0][1], 3 + Math.sqrt(5), 1e-9); assert.equal(C[3].trade, 0);
  const q = x => (1 + x * x) / (1 + x * x + 1 + (x - 1) ** 2); near(q(0), 1 / 3); near(q(1), 2 / 3); near(q(10), 0.552, 1e-3); near(BN.belief('crossing', 1, 0, 10, 1), q(10), 1e-12);
  near(0.5 * BN.Phi(-0.5) / (0.5 * BN.Phi(-0.5) + 0.5 * BN.Phi(0.5)), 0.31, 2e-3);
});

test('Bayes–Nash: góp quỹ, Cournot, thuần hóa, nhiễu hai điểm, bồi thẩm đoàn', () => {
  // Góp quỹ: lặp phản ứng tốt nhất từ mọi chiến lược ngẫu nhiên của đối thủ (chỉ xác suất góp có tác dụng)
  for (let t = 0; t < 20; t++) { let y = rnd(), x = rnd(); for (let i = 0; i < 100; i++) { const g = (o) => { let n = 0; for (let j = 0; j < 2000; j++) { const c = 2 * (j + 0.5) / 2000; if (1 - c > o) n++; } return n / 2000; }; [x, y] = [g(y), g(x)]; } near(x, 1 / 3, 1e-3); near(y, 1 / 3, 1e-3); } near(1 - (2 / 3) ** 2, 5 / 9);
  const q2 = (c, q1) => argmax(q => (14 - q1 - q - c) * q, 0, 14), q1 = (a, b) => argmax(q => ((14 - q - a - 2) * q + (14 - q - b - 2) * q) / 2, 0, 14); near(q2(1, 4), 4.5, 1e-5); near(q2(3, 4), 3.5, 1e-5); near(q1(4.5, 3.5), 4, 1e-5);
  for (const [c, a, b] of [[1, 11 / 3, 14 / 3], [3, 13 / 3, 10 / 3]]) { near(q2(c, a), b, 1e-5); near(q1(b, b), a, 1e-5); } near((14 / 3) ** 2, 21.78, 5e-3); near((10 / 3) ** 2, 11.11, 5e-3); near((14 - 4 - 4.5 - 1) * 4.5, 20.25); near((14 - 4 - 3.5 - 3) * 3.5, 12.25);
  // Thuần hóa: đếm mọi điểm bất động của phản ứng tốt nhất, η đều trên [−1, 1]
  const pT = (y, e) => clip((1 + (2 * y - 1) / e) / 2), pL = (x, e) => clip((1 + (1 - 3 * x) / e) / 2);
  for (const e of [0.05, 0.5, 1, 2, 5]) { let sol = []; const f = x => pT(pL(x, e), e) - x; for (let i = 0; i < 20000; i++) { const a = i / 20000, b = (i + 1) / 20000; if (f(a) * f(b) < 0 || f(b) === 0) sol.push((a + b) / 2); } sol = sol.filter((x, i) => !i || x - sol[i - 1] > 1e-3); assert.equal(sol.length, 1); near(sol[0], (1 + e * e) / (3 + 2 * e * e), 1e-4); near(pL(sol[0], e), 0.5 - e / 2 / (3 + 2 * e * e), 2e-3); }
  near(1.25 / 3.5, 0.357, 5e-4); near(0.5 - 0.5 / 7, 0.429, 5e-4);
  // Nhiễu ±1: không có cân bằng thuần khi ε < 1/2. Chiến lược thuần: hành động của hai loại
  for (const e of [0.05, 0.3, 0.49]) { let n = 0; for (const a of [[0, 0], [0, 1], [1, 0], [1, 1]]) for (const b of [[0, 0], [0, 1], [1, 0], [1, 1]]) { const x = (a[0] + a[1]) / 2, y = (b[0] + b[1]) / 2, ok = (D, s) => [-1, 1].every((h, i) => (s[i] ? D + e * h >= 0 : D + e * h <= 0)); if (ok(2 * y - 1, a) && ok(1 - 3 * x, b)) n++; } assert.equal(n, 0); }
  // Bồi thẩm đoàn: lợi ích của từng lá phiếu bằng liệt kê tín hiệu, n = 3
  const jury = (q, n) => { const l = (q / (1 - q)) ** (1 / (n - 1)); return (q - l * (1 - q)) / (l * q - (1 - q)); }, z = jury(0.7, 3), gain = (own, z) => { let t = 0; for (const G of [1, 0]) { const right = G ? 0.7 : 0.3, me = own === 'g' ? right : 1 - right, c = right + (1 - right) * z; t += 0.5 * me * c * c * (G ? 1 : -1); } return t; };
  near(gain('i', z), 0, 1e-12); assert.ok(gain('g', z) > 0 && gain('i', 0) > 0); near(z, 0.314, 1e-3); near((0.3 + 0.7 * z) ** 3, 0.141, 1e-3); near(0.3 ** 3, 0.027); near((0.3 + 0.7 * jury(0.7, 1e6)) ** 1e6, 0.227, 1e-3); near((3 / 7) ** (0.7 / 0.4), 0.227, 1e-3);
});

test('Bayes–Nash: thư điện tử, kiến thức chung là ô của M, cược và xác suất ban đầu chung', () => {
  // Thư điện tử: loại bỏ lặp trên không gian loại cắt ở 30 thư. Loại được giữ nếu đầu tư có thể không lỗ khi mọi loại còn lại của người kia đầu tư
  const [p, e, l, m] = [0.45, 0.02, 3, 2.9], T = 30, S = [[0, 0, 1 - p, 0]]; for (let s = 1; s <= 2 * T; s++) S.push([Math.ceil(s / 2), Math.floor(s / 2), p * (1 - e) ** (s - 1) * e, 1]);
  let may = [new Set(), new Set()]; for (const [a, b] of S) { may[0].add(a); may[1].add(b); }
  for (let r = 0; r < 200; r++) may = [0, 1].map(i => new Set([...may[i]].filter(t => { const R = S.filter(s => s[i] === t); return R.reduce((u, s) => u + s[2] * (s[3] && may[1 - i].has(s[1 - i]) ? m : -l), 0) >= 0; })));
  assert.equal(may[0].size + may[1].size, 0); for (const t of [1, 4]) { const R = S.filter(s => s[0] === t); near(R[0][2] / (R[0][2] + R[1][2]), 1 / (2 - e), 1e-12); assert.equal(R[0][1], t - 1); }
  // Phân hoạch ngẫu nhiên: lặp toán tử K tới khi dừng, so với M(ω); trung bình có điều kiện trên M(ω) như nhau; tổng lãi có trọng số của mọi vụ cược bằng 0
  for (let r = 0; r < 300; r++) {
    const n = 7, lab = [0, 1].map(() => Array.from({ length: n }, () => Math.floor(3 * rnd()))), W = Array.from({ length: n }, () => 0.1 + rnd()), M = Array.from({ length: n }, (_, i) => i);
    for (let c = 1; c;) { c = 0; for (const L of lab) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (L[i] === L[j] && M[i] > M[j]) { M[i] = M[j]; c = 1; } }
    let E = Array.from({ length: n }, () => rnd() < 0.8); const E0 = E; for (let t = 0; t < 20; t++) E = E.map((_, i) => lab.every(L => E.every((v, j) => L[j] !== L[i] || v)));
    E.forEach((v, i) => assert.equal(v, M.every((c, j) => c !== M[i] || E0[j])));
    const X = Array.from({ length: n }, () => rnd() - 0.5), avg = (L, i) => { let a = 0, b = 0; X.forEach((x, j) => { if (L[j] === L[i]) { a += W[j] * x; b += W[j]; } }); return a / b; };
    for (const c of new Set(M)) { const tot = lab.map(L => X.reduce((s, _, i) => s + (M[i] === c ? W[i] * avg(L, i) : 0), 0)); near(tot[0], tot[1], 1e-12); }
  }
});

test('Cân bằng tuần tự: trò chơi gia nhập tính lại từ bảng lợi ích, cây vẽ lại, quên nước đi', () => {
  // Bảng lợi ích chép từ thẻ. Cân bằng Nash tính trên lưới của cả trò chơi: x = P(vào), q = P(T | vào), f = P(đánh)
  const U = (x, q, f, w = 0) => [(1 - x) * w + x * ((1 - q) * (2 * (1 - f) - f) + q * ((1 - f) - 2 * f)), (1 - x) * 2 + x * (1 - f) * ((1 - q) - q)];
  const nash = (x, q, f, w = 0) => { const u = U(x, q, f, w); for (const a of [0, 1]) for (const b of [0, 1]) if (U(a, b, f, w)[0] > u[0] + 1e-9) return false; return [0, 1].every(g => U(x, q, g, w)[1] <= u[1] + 1e-9); };
  for (const w of [-1, 0, 1, 1.9, 2.5]) for (const e of [0.01, 0.2, 0.4]) { const a = SE.assess({ k: null, w, e, m: 0, f: 0 }); assert.equal(a.enter, 2 >= w); assert.ok(a.rational && a.consistent && a.nash && a.spe && nash(+a.enter, 0, 0, w)); near(SE.bayes(e, e), e, 1e-12); near(SE.bayes(1 - e, e), e, 1e-12); }
  for (let i = 0; i <= 20; i++) { const f = i / 20, a = SE.assess({ k: 'rational', w: 0, e: 0.1, m: 0, f }); assert.equal(a.nash, nash(+a.enter, 0, f)); assert.equal(a.spe, f === 0); assert.equal(a.rational, f === 0); const c = SE.assess({ k: 'consistent', w: 0, e: 0.1, m: f, f: 0 }); assert.equal(c.fight, f >= 0.5 ? 1 : 0); assert.ok(c.rational); assert.equal(c.spe, f < 0.5); assert.equal(c.nash, nash(+c.enter, 0, c.fight)); }
  // Một người quên nước đi: không lần lệch đơn lẻ nào có lợi, nhưng lệch cả hai có lợi
  const pay = (a, b) => (a !== b ? 0 : a ? 2 : 1); assert.ok(pay(1, 0) < 1 && pay(0, 1) < 1 && pay(1, 1) > 1);
});

test('Cân bằng tuần tự: con ngựa của Selten, ván bài bịp, danh tiếng', () => {
  const V = (p, r, l) => { const u = p * 3 * l + (1 - p) * (1 - r + 4 * r * l); return [u, u, p * 2 * l + (1 - p) * (1 - r + r * (1 - l))]; }; let n = [0, 0, 0];
  for (let i = 0; i <= 60; i++) for (let j = 0; j <= 60; j++) for (let k = 0; k <= 60; k++) { const s = [i / 60, j / 60, k / 60], u = V(...s); if ([0, 1, 2].every(c => [0, 1].every(d => V(...s.map((x, m) => (m === c ? d : x)))[c] <= u[c] + 1e-9))) n[i === 60 && k === 60 && j <= 40 ? 0 : i === 0 && j === 0 && k <= 15 ? 1 : 2]++; } assert.deepEqual(n, [41, 16, 0]);
  for (const a of [0, 0.2, 1 / 3]) { const m = 1e6, D = a / m + 1 / m ** 2, d = (1 - a) / m; near(D / (D + (1 - D) * d), a, 1e-5); assert.ok(2 * a <= 1 - a + 1e-12); }
  const W = (bH, bL, c) => (bH * (1 + c) + 1 - bH + bL * (1 - 3 * c) - (1 - bL)) / 2, sol = []; for (let i = 0; i <= 30; i++) for (let j = 0; j <= 30; j++) for (let k = 0; k <= 30; k++) { const [x, y, c] = [i / 30, j / 30, k / 30], v = W(x, y, c); if ([0, 1].every(z => W(z, y, c) <= v + 1e-9 && W(x, z, c) <= v + 1e-9 && W(x, y, z) >= v - 1e-9)) sol.push([x, y, c]); } assert.equal(sol.length, 1); near(sol[0][1], 1 / 3); near(sol[0][2], 2 / 3); near(W(...sol[0]), 1 / 3);
  // Danh tiếng: giá trị bằng đệ quy theo chiến lược, rồi kiểm tra mọi lần lệch đơn lẻ ở mọi niềm tin gặp được
  for (const [a, b, N, p0] of [[2, 0.5, 8, 0.01], [1.5, 0.7, 10, 0.02], [3, 0.2, 4, 0.05], [2, 0.5, 4, 0.0625]]) {
    const eq = (x, y) => Math.abs(x - y) < 1e-10 * y, out = (n, p) => (eq(p, b ** n) ? 1 / a : p > b ** n ? 1 : 0), y = (n, p) => (n === 1 || !p ? 0 : p >= b ** (n - 1) * (1 - 1e-10) ? 1 : p * (1 - b ** (n - 1)) / (1 - p) / b ** (n - 1)), up = (n, p) => (p ? Math.max(p, b ** (n - 1)) : 0);
    const v = (n, p) => (n ? out(n, p) * (a + v(n - 1, p)) + (1 - out(n, p)) * (y(n, p) * (v(n - 1, up(n, p)) - 1) + (1 - y(n, p)) * v(n - 1, 0)) : 0);
    let S = new Set([p0, 0]); for (let n = N; n; n--) { const T = new Set(); for (const p of S) { const f = p + (1 - p) * y(n, p), g = b - f, F = v(n - 1, up(n, p)) - 1, A = v(n - 1, 0), o = out(n, p), z = y(n, p); if (p && n > 1) near(p / f, up(n, p), 1e-9); assert.ok(o === 1 ? g <= 1e-9 : o === 0 ? g >= -1e-9 : Math.abs(g) < 1e-9); assert.ok(z === 1 ? F >= A - 1e-9 : z > 0 ? Math.abs(F - A) < 1e-9 : A >= F - 1e-9); T.add(p); T.add(up(n, p)); T.add(0); } S = T; }
  }
  let peace = 0; for (let k = 100; 0.01 > 0.5 ** k; k--) peace++; assert.equal(peace, 94); near(0.01 * (1 - 0.5 ** 5) / 0.99 / 0.5 ** 5, 0.31, 5e-3);
});

test('Global games: số nghiệm, loại bỏ lặp trên lưới, ngưỡng √(2π), phản ví dụ, bài tập', () => {
  const st = (o = {}) => ({ k: null, c: 0.5, tx: 1, ty: 0, y: 0.5, ...o });
  for (const c of [0.2, 0.4, 0.75]) for (const tx of [1, 9]) { const S = GG.solutions(st({ c, tx })); assert.equal(S.length, 1); near(S[0], 1 - c, 1e-6); const b = GG.bounds(st({ c, tx }), 200); near(b.lo.at(-1), 1 - c, 1e-5); near(b.hi.at(-1), 1 - c, 1e-5); }
  // (1) trong thẻ, đếm nghiệm bằng quét riêng theo z = Φ⁻¹(θ̂)
  const count = (tx, ty, y, c) => { const q = root(z => BN.Phi(z) - c, -9, 9), G = z => ty * BN.Phi(z) - Math.sqrt(tx) * z - ty * y - Math.sqrt(tx + ty) * q; let n = 0; for (let z = -9.0003; z < 9; z += 0.001) if (G(z) * G(z + 0.001) < 0) n++; return n; };
  for (const [tx, ty, y, c] of [[1, 4, 0.5, 0.5], [4, 4, 0.5, 0.5], [1, 4, 0.7, 0.5], [1, 8, 0.6, 0.3], [2, 7, 0.45, 0.6], [1, 2.5, 0.52, 0.45]]) assert.equal(GG.solutions(st({ tx, ty, y, c })).length, count(tx, ty, y, c));
  const T = GG.solutions(st({ k: 'private', ty: 4 })); assert.equal(T.length, 3); near(T[0], 0.03, 2e-3); near(T[1], 0.5, 1e-6); near(T[2], 0.97, 2e-3);
  for (const c of [0.3, 0.6]) { const some = ty => { for (let y = -3; y < 4; y += 0.004) if (count2(1, ty, y, c) === 3) return true; return false; }; const count2 = (tx, ty, y, c) => { const q = GG.inv(c); let n = 0, p = null; for (let z = -4; z < 4; z += 0.05) { const g = ty * BN.Phi(z) - z - ty * y - Math.sqrt(1 + ty) * q; if (p !== null && g * p < 0) n++; p = g; } return n; }; assert.ok(!some(2.45) && some(3)); }
  // Loại bỏ lặp trực tiếp: lưới θ và x, người khác tấn công ít nhất (nhiều nhất) theo các chiến lược còn lại, tín hiệu chuẩn, xác suất hậu nghiệm bằng tổng
  for (const o of [{ c: 0.4 }, { ty: 4, k: 'private' }, { ty: 2, y: 0.8 }]) {
    const s = st(o), th = Array.from({ length: 1601 }, (_, i) => -8 + i / 100), fd = z => Math.exp(-z * z / 2), gain = (x, falls) => { let a = 0, b = 0; for (const t of th) { const w = fd(Math.sqrt(s.tx) * (x - t)) * fd(Math.sqrt(s.ty) * (s.y - t)); b += w; if (t <= falls) a += w; } return a / b - s.c; };
    const B = GG.bounds(s, 4); let lo = 0, hi = 1; for (let n = 1; n <= 4; n++) { const next = f => { const k = root(x => gain(x, f), -6, 6); let m = -8; for (const t of th) if (BN.Phi(Math.sqrt(s.tx) * (k - t)) >= t) m = t; return m; }; lo = next(lo); hi = next(hi); near(lo, B.lo[n], 0.03); near(hi, B.hi[n], 0.03); }
  }
  // Không có vùng trội dưới: k* = 1/2 là cân bằng, và khi k rất thấp chuỗi phản ứng đi lên chứ −∞ đứng yên
  const D = st({ k: 'dominance' }); near(GG.solutions(D)[0], 0.5, 1e-6); assert.equal(GG.solutions(D).length, 1); assert.equal(GG.bounds(D).lo.at(-1), -Infinity); near(GG.edge(D, -0.3), 1 - GG.FLOOR - 0.5, 1e-6);
  // Niềm tin Laplace: mô phỏng tỷ lệ tấn công theo người ở ngưỡng
  let u = 0, n = 4000; for (let i = 0; i < n; i++) { const e = GG.inv((i + 0.5) / n), k = 0.3, th = k - 0.7 * e; u = Math.max(u, Math.abs(BN.Phi((k - th) / 0.7) - (i + 0.5) / n)); } assert.ok(u < 1e-6);
  // Bài tập: ngưỡng, chi phí khác nhau, giá làm tín hiệu
  const k = 0.6 + 0.1 * GG.inv(0.6); near(k, 0.625, 1e-3); near(BN.Phi((k - 0.55) / 0.1), 0.77, 5e-3); near(BN.Phi((k - 0.65) / 0.1), 0.4, 5e-3);
  const m = [0.3, 0.7], c = [0.2, 0.6], s = 0.4; let t = 0.1; for (let i = 0; i < 500; i++) { const K = c.map(v => t + s * GG.inv(1 - v)); t = root(v => m[0] * BN.Phi((K[0] - v) / s) + m[1] * BN.Phi((K[1] - v) / s) - v, 0, 1); } near(t, 1 - 0.48, 1e-6);
  const [tx, tu, g] = [2, 1.5, 0.8], tp = tu * tx ** 2 / g ** 2, tht = 0.4, uu = 0.9, p = tht - g * uu / tx, dem = x => ((tx * x + tp * p) / (tx + tp) - p) * (tx + tp) / g; near((dem(tht - 1) + dem(tht + 1)) / 2, uu, 1e-9); near((2 * Math.PI) ** (1 / 3), 1.85, 5e-3);
  // Hai người đầu tư: lặp b(k), nhiễu chuẩn
  for (const a of [-50, 50]) { let q = a; for (let i = 0; i < 300; i++) { const o = q; q = root(x => x - BN.Phi((o - x) / (0.3 * Math.SQRT2)), -1, 2); } near(q, 0.5, 1e-6); }
});

test('Mô phỏng ở mọi vị trí thanh trượt: đủ nghiệm, cược còn sống khi và chỉ khi bất đồng', () => {
  for (const c of [0.2, 0.5, 0.8]) for (const ty of [3, 5.5, 8]) for (const tx of [1, 2.5, 12]) for (const y of [0, 0.35, 0.5, 1]) {
    const S = GG.solutions({ k: 'private', c, tx, ty, y }); assert.ok(S.length === 1 || S.length === 3, `${[c, ty, tx, y]}: ${S.length}`); if (ty / Math.sqrt(tx) <= GG.CRIT) assert.equal(S.length, 1);
    for (const t of S) if (t > 1e-6 && t < 1 - 1e-6) near(GG.edge({ k: 'private', c, tx, ty, y }, t), 0, 1e-6);
  }
  for (const s of [0.5, 1, 2]) { assert.ok(!BN.bets(BN.rounds(null, s, 0, 300).at(-1).trade)); for (const d of [0.1, 0.3]) assert.ok(BN.bets(BN.rounds('prior', s, d, 300).at(-1).trade)); }
  // Ngưỡng cân bằng khi s = 0,5, bất đồng 0,1: giải trực tiếp phương trình bàng quan của người mua
  const t = root(x => Math.log(1.5) + (x - 0.5) / 0.25 + Math.log(BN.Phi(-x / 0.5) / BN.Phi((1 - x) / 0.5)), -1, 5); near(BN.rounds('prior', 0.5, 0.1, 3000).at(-1).buy[0][0], t, 1e-3);
});
