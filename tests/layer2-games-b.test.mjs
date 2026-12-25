// Module 2.3, thẻ 6 đến 8: hàm của mô phỏng, phản ví dụ và đáp số bài tập, tính lại bằng vét cạn, tối ưu số hoặc mô phỏng, độc lập với công thức trong thẻ.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as SP from '../js/viz/subgame-perfection.js';
import * as RB from '../js/viz/rubinstein-bargaining.js';
import * as FT from '../js/viz/folk-theorem.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const argmax = (f, a, b) => { for (let i = 0; i < 200; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) < f(d)) a = c; else b = d; } return (a + b) / 2; };
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
const grid = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---- Trò chơi con: cây có thông tin hoàn hảo, vét cạn mọi bộ chiến lược thuần ----
const nodes = t => (t.kids ? [t, ...t.kids.flatMap(nodes)] : []);
const run = (t, s) => { while (t.kids) t = t.kids[s.get(t)]; return t.u; };
const profiles = N => N.reduce((L, t) => L.flatMap(s => t.kids.map((_, a) => new Map([...s, [t, a]]))), [new Map()]);
// SPE theo định nghĩa: trong mọi trò chơi con, không ai có chiến lược khác (đổi ở nhiều nút tùy ý) tốt hơn
const isSPE = (N, s) => N.every(r => run(r, s).every((_, i) => { const own = nodes(r).filter(t => t.i === i), now = run(r, s)[i]; return profiles(own).every(d => run(r, new Map([...s, ...d]))[i] <= now + 1e-12); }));
const noOneShot = (N, s) => N.every(t => t.kids.every((_, a) => run(t, new Map([...s, [t, a]]))[t.i] <= run(t, s)[t.i] + 1e-12));
const tree = (d, pay) => (d === 0 || (d < 3 && rnd() < 0.25) ? { u: pay() } : { i: rnd() < 0.5 ? 0 : 1, kids: [0, 1].map(() => tree(d - 1, pay)) });

test('Quy nạp ngược và lệch một lần: vét cạn trên cây ngẫu nhiên, có và không có hòa', () => {
  let ties = 0;
  for (let k = 0; k < 60; k++) {
    const t = tree(3, () => [rnd(), rnd()]), N = nodes(t), S = profiles(N), spe = S.filter(s => isSPE(N, s)); assert.equal(spe.length, 1); assert.equal(S.filter(s => noOneShot(N, s)).length, 1); assert.ok(noOneShot(N, spe[0]));
    const c = tree(3, () => [Math.floor(3 * rnd()), Math.floor(3 * rnd())]), M = nodes(c), Q = profiles(M); for (const s of Q) assert.equal(isSPE(M, s), noOneShot(M, s)); const n = Q.filter(s => isSPE(M, s)).length; assert.ok(n >= 1); ties += n > 1;
    // Nới lỏng: ngang nhau với một người thì ngang nhau với mọi người, khi đó mọi SPE cho cùng lợi ích
    const V = [[0, 2], [1, 0], [2, 1]], w = tree(3, () => V[Math.floor(3 * rnd())]), W = nodes(w), U = profiles(W).filter(s => isSPE(W, s)).map(s => run(w, s).join()); assert.equal(new Set(U).size, 1);
  }
  assert.ok(ties > 5);
  const two = { i: 1, kids: [{ u: [2, 0] }, { u: [0, 0] }] }, g = { i: 0, kids: [{ u: [1, 1] }, two] }; assert.deepEqual(profiles(nodes(g)).filter(s => isSPE(nodes(g), s)).map(s => run(g, s)[0]).sort(), [1, 2]);
});

test('Phản ví dụ: gia nhập không quan sát được, quên nước đi của mình, dừng hay đi tiếp', () => {
  const U = { small: [[-1, 0], [1, 2]], big: [[-2, 0], [2, 1]] }, out = [0, 4];
  const ne = []; for (const e of ['out', 'small', 'big']) for (const a of [0, 1]) { const u = x => (x === 'out' ? out : U[x][a]), v = b => (e === 'out' ? 4 : U[e][b][1]); if (['out', 'small', 'big'].every(x => u(x)[0] <= u(e)[0]) && v(1 - a) <= v(a)) ne.push([e, a]); }
  assert.deepEqual(ne, [['out', 0], ['big', 1]]); for (const e of ['small', 'big']) assert.ok(U[e][1][1] > U[e][0][1]);
  const seen = { i: 0, kids: [{ u: out }, { i: 1, kids: U.small.map(u => ({ u })) }, { i: 1, kids: U.big.map(u => ({ u })) }] }, N = nodes(seen), S = profiles(N).filter(s => isSPE(N, s)); assert.equal(S.length, 1); assert.deepEqual(run(seen, S[0]), [2, 1]);
  // Quên nước đi: lợi ích tính lại từ tám kết quả; ở mọi (p, q, r) có người được lợi đáng kể khi đổi
  const pay = (a, b, c) => (a !== b ? -1 : a === c ? 1 : -1), pr = (x, v) => (v ? x : 1 - x), E = (p, q, r) => { let s = 0; for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) s += pr(p, a) * pr(q, b) * pr(r, c) * pay(a, b, c); return s; };
  let least = 9; for (const p of grid(0, 1, 20)) for (const q of grid(0, 1, 20)) for (const r of grid(0, 1, 20)) { const u = E(p, q, r); near(u, (2 * r - 1) * (p + q - 1) - (p + q - 2 * p * q), 1e-12); const g1 = Math.max(E(0, 0, r), E(0, 1, r), E(1, 0, r), E(1, 1, r)) - u, g2 = u - Math.min(E(p, q, 0), E(p, q, 1)); least = Math.min(least, Math.max(g1, g2)); } assert.ok(least > 0.3, String(least));
  for (let n = 0; n < 30; n++) assert.equal(SP.plan(n, null), 0); assert.equal(SP.plan(Infinity, null), 1); assert.equal(SP.tail(50, null), 1);
  for (const n of [1, 4, 9]) { let s = 0; for (let t = 0; t < n; t++) s += 0.2 * 0.8 ** t; near(SP.plan(n, 0.8), s, 1e-12); near(1 - SP.plan(n, 0.8), SP.tail(n, 0.8), 1e-12); }
});

test('Gia nhập với công suất: mỗi kỳ tính lại bằng tối ưu số, SPE theo F, công suất không ai thấy', () => {
  const p1 = (k, a, b) => (16 - a - b) * a - 4 * Math.max(k, a), p2 = (a, b) => (12 - a - b) * b;
  for (const k of [0, 2, 4, 5, 6, 6.34, 20 / 3, 7, 9]) { const [a, b] = SP.post(k); near(argmax(x => p1(k, x, b), 0, 16), a, 1e-5); near(argmax(x => p2(a, x), 0, 12), b, 1e-5); near(SP.duopoly(k), p1(k, a, b), 1e-9); near(SP.alone(k), Math.max(...grid(0, 16, 16000).map(x => p1(k, x, 0))), 2e-3); }
  const K = grid(0, 12, 1200), solve = F => { let v = -1, at = 0; for (const k of K) { const b = SP.post(k)[1], w = b * b > F + 1e-9 ? SP.duopoly(k) : SP.alone(k); if (w > v + 1e-9) { v = w; at = k; } } return [at, v]; };
  for (const [F, k, v] of [[4, 6, 18], [8, 12 - 2 * Math.sqrt(8), 35.8823], [10, 6, 36], [17, 6, 36]]) { const [at, w] = solve(F); if (F < 9) near(at, k, 0.011); else assert.ok(at <= 6 && at >= SP.deter(F) - 1e-9); near(w, v, 0.02); near(SP.best(F), k, 1e-6); near(SP.value(SP.best(F), F), v, 1e-4); }
  assert.equal(SP.deter(7.1), null); assert.ok(SP.deter(7.12) < 20 / 3); near(SP.deter(10), 12 - 2 * Math.sqrt(10), 1e-6); near(SP.duopoly(6), 18, 1e-9); near(SP.post(6)[1] ** 2 - 4, 5, 1e-9);
  // Hãng mới không thấy k: trước q2 = 4, công suất và sản lượng tốt nhất đều là 4; lời dọa 12 không là phản ứng tốt nhất với mọi k tới 12, mọi q2
  for (const k of grid(0, 10, 100)) { const v = Math.max(...grid(0, 12, 120).map(q => p1(k, q, 4))); if (k <= 4) near(v, 16, 1e-9); else assert.ok(v < 16); } for (const q2 of [0, 1, 4]) for (const k of [0, 6, 12]) assert.ok(SP.br1(q2, k) <= 8);
});

test('Cam kết: Stackelberg, đặt giá trước, đoán đồng xu, trợ cấp xuất khẩu, chuỗi cửa hàng', () => {
  const P = q => Math.max(14 - q, 0), f2 = q1 => { let v = -1e9, a = 0; for (const x of grid(0, 14, 1400)) if ((P(q1 + x) - 2) * x > v + 1e-9) { v = (P(q1 + x) - 2) * x; a = x; } return a; };
  const lead = grid(0, 14, 140).map(q => [q, (P(q + f2(q)) - 2) * q]).reduce((x, y) => (y[1] > x[1] + 1e-9 ? y : x)); near(lead[0], 6, 1e-9); near(lead[1], 18, 1e-6); near(f2(6), 3, 1e-9); near(f2(4), 4, 1e-9);
  for (const q of grid(0.01, 14, 200)) assert.ok((P(q + 12) - 2) * q < 0); near(f2(0), 6, 1e-9);
  const D = (p, q) => 1 - p + q / 2, rp = q => argmax(p => p * D(p, q), 0, 2); let n = 0.5; for (let i = 0; i < 60; i++) n = rp(n); const l = argmax(p => p * D(p, rp(p)), 0, 2); near(n * D(n, n), 0.444, 5e-4); near(l * D(l, rp(l)), 0.446, 5e-4); near(rp(l) * D(rp(l), l), 0.46, 5e-4);
  // Trợ cấp, m = a − c = 1
  const cour = (s1, s2) => { let a = 0, b = 0; for (let i = 0; i < 80; i++) { a = Math.max(0, (1 + s1 - b) / 2); b = Math.max(0, (1 + s2 - a) / 2); } return [a, b]; }, W = (s1, s2) => { const [a, b] = cour(s1, s2); return (1 - a - b) * a; };
  const s = argmax(x => W(x, 0), 0, 0.9); near(s, 0.25, 1e-5); near(cour(s, 0)[0], 0.5, 1e-5); near(W(s, 0), 1 / 8, 1e-9); near(argmax(x => (1 - 0.25 - x) * x, 0, 1), 3 / 8, 1e-6); let e = 0; for (let i = 0; i < 40; i++) e = argmax(x => W(x, e), 0, 0.9); near(e, 0.2, 1e-4); near(cour(e, e)[0], 0.4, 1e-4); near(W(e, e), 0.08, 1e-5);
  // Chuỗi cửa hàng, hai thị trường: vét cạn 256 bộ chiến lược. Người 0 là hãng, 1 và 2 là đối thủ
  const market = (n, u) => { if (n > 2) return { u }; const add = (f, e) => market(n + 1, u.map((x, j) => x + (j === 0 ? f : j === n ? e : 0))); return { i: n, kids: [add(5, 1), { i: 0, kids: [add(2, 2), add(0, 0)] }] }; };
  const g = market(1, [0, 0, 0]), N = nodes(g), S = profiles(N), Z = S.filter(x => isSPE(N, x)); assert.equal(S.length, 256); assert.equal(Z.length, 1); assert.deepEqual(run(g, Z[0]), [4, 2, 2]);
  assert.ok(S.some(x => { const v = run(g, x); return v[0] === 10 && v.every((y, i) => profiles(N.filter(t => t.i === i)).every(d => run(g, new Map([...x, ...d]))[i] <= y)); }));
  for (const b of [0.35, 0.39, 0.41, 0.6]) { let F = 0, Y = 2; for (let t = 1; t < 400; t++) { F += b ** t * 5; Y += b ** t * 2; } assert.equal(F >= Y, b >= 0.4); }
});

// ---- Mặc cả ----
// Quy nạp lùi từ một giá trị cuối tùy ý; mỗi kỳ người đề nghị chọn trên lưới, người trả lời so với giá trị từ chối
const talk = (b1, b2, w, T, end) => { let v = end; for (let t = T - 1; t >= 0; t--) { const i = t % 2, r = i === 0 ? Math.max(w, b2 * v[1]) : b1 * v[0]; v = i === 0 ? [1 - r, r] : [r, 1 - r]; } return v; };
test('Rubinstein: giới hạn trò chơi hữu hạn, lệch một lần trên lưới, lựa chọn bên ngoài, nguồn thu khi tranh chấp, đổ vỡ', () => {
  for (const [b1, b2, w] of [[0.9, 0.8, 0], [0.6, 0.95, 0], [0.9, 0.9, 0.3], [0.9, 0.9, 0.6], [0.7, 0.5, 0.5]]) {
    const v = RB.solve(b1, b2, w); for (const e of [[1, 0], [0, 1], [0.2, 0.3]]) near(talk(b1, b2, w, 2000, e)[0], v, 1e-9); near(v, Math.min(1 - w, (1 - b2) / (1 - b1 * b2)), 1e-9); const g = RB.rounds(b1, b2, w, 3000).at(-1); near(g[0], v, 1e-9); near(g[1], v, 1e-9);
    // Lệch một lần: người 1 đề nghị mọi x trên lưới trước ngưỡng của người 2
    const need = Math.max(w, b2 * (1 - b1 * v)), stay = w > b2 * (1 - b1 * v) ? 0 : b1 * b1 * v; for (const x of grid(0, 1, 1000)) assert.ok((1 - x >= need ? x : stay) <= v + 1e-9);
  }
  near(RB.solve(0.9, 0.8), 5 / 7, 1e-9); near(1 - 0.9 * RB.solve(0.9, 0.8), 5 / 14, 1e-9); near(1 - RB.solve(0.9, 0.9), 0.474, 5e-4); near(1 - RB.solve(0.9, 0.9, 0.6), 0.6, 1e-9);
  for (const b of [0.5, 0.9]) for (let T = 1; T < 9; T++) near(talk(b, b, 0, T, [0, 0])[0], (1 - (-b) ** T) / (1 + b), 1e-12);
  for (const [r1, r2] of [[0.2, 0.4], [1, 0.1]]) near(RB.solve(Math.exp(-r1 * 1e-5), Math.exp(-r2 * 1e-5)), r2 / (r1 + r2), 1e-4);
  const gen = (k, d) => { let v = d; for (let t = 4001; t >= 0; t--) { const i = 1 - t % 2, r = (1 - k) * d[i] + k * v[i]; v = i === 1 ? [1 - r, r] : [r, 1 - r]; } return v[0]; };
  near(gen(0.9, [0.1, 0.3]), 0.1 + 0.6 / 1.9, 1e-9); near(gen(0.95, [0.2, 0.1]), 0.2 + 0.7 / 1.95, 1e-9); near(1 - gen(0.99, [0, 0.3]), 0.65, 3e-3); near(1 - RB.solve(0.9999, 0.9999, 0.3), 0.5, 1e-3);
});
test('Ba người: hai cận gặp nhau khi và chỉ khi β < 1/2; bộ chiến lược thưởng cho người từ chối', () => {
  for (const b of [0.1, 0.3, 0.45]) { const [m, M] = RB.last3(b); near(m, 1 / (1 + b + b * b), 1e-6); near(M, m, 1e-6); } for (const b of [0.5, 0.8]) assert.deepEqual(RB.last3(b), [0, 1]);
  // Trạng thái y là cách chia đang trông đợi; người i đề nghị x bất kỳ trên lưới
  const val = (y, i, x, b) => { const o = [0, 1, 2].filter(j => j !== i), same = x.every((v, j) => Math.abs(v - y[j]) < 1e-12); if (same) return y[i]; const j = o.find(l => x[l] < 0.5 - 1e-12), z = j === undefined ? y : [0, 1, 2].map(l => +(l === j)); const yes = o.every(l => x[l] >= b * z[l] - 1e-12); if (j !== undefined) assert.ok(b * z[j] > x[j] || b < 0.5); return yes ? x[i] : b * z[i]; };
  let gain = -1; for (const y of [[0.2, 0.5, 0.3], [0, 0, 1], [0.9, 0.1, 0], [0, 1, 0]]) for (const i of [0, 1, 2]) for (let a = 0; a <= 20; a++) for (let c = 0; a + c <= 20; c++) { const x = [a / 20, c / 20, (20 - a - c) / 20]; for (const b of [0.5, 0.8]) assert.ok(val(y, i, x, b) <= y[i] + 1e-12); gain = Math.max(gain, val(y, i, x, 0.4) - y[i]); } assert.ok(gain > 0);
});
test('Nash: tiên đề và các nghiệm thay thế; chi phí cố định; ngại rủi ro', () => {
  // S đa giác lồi ngẫu nhiên cho bằng các đỉnh; nghiệm trên lưới các cạnh
  const pts = V => V.flatMap((p, i) => grid(0, 1, 400).map(t => [p[0] + t * (V[(i + 1) % V.length][0] - p[0]), p[1] + t * (V[(i + 1) % V.length][1] - p[1])])), top = (P, f) => P.reduce((x, y) => (f(y) > f(x) + 1e-12 ? y : x)), prod = s => (Math.min(...s) < 0 ? -1 : s[0] * s[1]);
  for (let k = 0; k < 30; k++) { const V = [[0, 0], [0.5 + rnd(), 0], [1.2 * (0.5 + rnd()), 0.5 + rnd()], [0, 0.5 + rnd()]]; if (V[2][0] / V[1][0] + V[2][1] / V[3][1] < 1) continue; const P = pts(V), n = top(P, prod); assert.ok(P.every(s => s[0] / n[0] + s[1] / n[1] <= 2 + 0.02)); }
  const T = pts([[0, 0], [1, 0], [0, 1]]), S = pts([[0, 0], [1, 0], [0.5, 0.5], [0, 0.5]]), ks = P => { const a = Math.max(...P.map(p => p[0])), b = Math.max(...P.map(p => p[1])); return top(P.filter(p => Math.abs(p[0] * b - p[1] * a) < 2e-3), p => p[0] + 1e-9); };
  for (const P of [T, S]) { near(top(P, prod)[0], 0.5, 1e-9); } near(ks(T)[0], 0.5, 5e-3); near(ks(S)[0], 2 / 3, 5e-3); near(ks(S)[1], 1 / 3, 5e-3);
  // Chi phí cố định: hữu hạn kỳ từ hai giá trị cuối khác nhau
  const cost = (c1, c2, T, e) => { let v = e; for (let t = T - 1; t >= 0; t--) { const i = t % 2; if (i === 0) { const r = Math.max(0, v[1] - c2); v = [1 - r, r]; } else { const r = Math.max(0, v[0] - c1); v = [r, 1 - r]; } } return v[0]; };
  for (const e of [[1, 0], [0, 1], [0.5, 0.5]]) { near(cost(0.1, 0.2, 400, e), 1, 1e-9); near(cost(0.2, 0.1, 400, e), 0.1, 1e-9); } assert.ok(cost(0.1, 0.1, 400, [0.5, 0.5]) !== cost(0.1, 0.1, 400, [0.9, 0.1]));
  // Ngại rủi ro: giải hai phương trình, so với cực đại của tích
  const u1 = q => Math.sqrt(q), u2 = q => 1 - Math.exp(-2 * q), g = z => z ** 0.5, inv = (u, y) => root(q => u(q) - y, 0, 1), eq = (a, b, r1, r2, d) => { const x = root(q => q - 1 + inv(b, Math.exp(-r2 * d) * b(1 - inv(a, Math.exp(-r1 * d) * a(q)))), 1e-9, 1); return [x, inv(a, Math.exp(-r1 * d) * a(x))]; };
  const N = (b, r1, r2) => argmax(q => Math.log(u1(q)) / r1 + Math.log(b(1 - q)) / r2, 1e-6, 1 - 1e-6), h = q => g(u2(q));
  for (const [r1, r2] of [[0.3, 0.3], [0.2, 0.7]]) { const [x, y] = eq(u1, u2, r1, r2, 0.5), q = N(u2, r1, r2); assert.ok(y < q && q < x); for (const z of eq(u1, u2, r1, r2, 1e-3)) near(z, q, 2e-3); assert.ok(N(h, r1, r2) > q); }
});

// ---- Trò chơi lặp ----
const PD = [[[0, 0], [2, -1]], [[-1, 2], [1, 1]]];                // PD[a][b], 1 = hợp tác
test('Quay về Nash: ngưỡng từ cộng dồn đường đi, vùng giữ được, phạt hữu hạn, Cournot', () => {
  for (const a of [0, 1]) for (const b of [0, 1]) assert.deepEqual(FT.g(a, b).map(x => x + 0), PD[a][b]);
  const sum = (b, f) => { let s = 0; for (let t = 0; t < 3000; t++) s += (1 - b) * b ** t * f(t); return s; };
  for (let k = 0; k < 400; k++) {
    let l = [rnd(), rnd(), rnd(), rnd()]; const S = l.reduce((x, y) => x + y); l = l.map(x => x / S); const c = [[0, 0], [0, 1], [1, 0], [1, 1]], v = [0, 1].map(i => l.reduce((s, p, j) => s + p * PD[c[j][0]][c[j][1]][i], 0)), b = 0.05 + 0.9 * rnd();
    assert.ok(FT.feasible(v)); near(FT.coop(v)[0], l[2] + l[3], 1e-9); if (Math.min(...v) < 0) continue;
    const ok = c.every(([x, y]) => (1 - b) * PD[x][y][0] + b * v[0] >= (1 - b) * PD[0][y][0] - 1e-12 && (1 - b) * PD[x][y][1] + b * v[1] >= (1 - b) * PD[x][0][1] - 1e-12); assert.equal(FT.holds(v, b), ok); assert.equal(b >= FT.threshold(v), ok);
    for (const p of FT.region((1 - b) / b)) assert.ok(FT.holds(p, b));
  }
  for (const [n, b0] of [[2, 0.618], [400, 0.5]]) for (const d of [-0.005, 0.005]) { const b = b0 + d, dev = sum(b, t => (t === 0 ? 2 : t <= n ? 0 : 1)); assert.equal(dev <= 1, d > 0); } assert.ok(sum(0.99, t => (t === 0 ? 2 : t === 1 ? 0 : 1)) > 1);
  assert.ok(!FT.holds([0.5, 0.5], 0.6) && FT.holds([1, 1], 0.6)); near(FT.threshold([0.5, 0.5]), 2 / 3); assert.ok(!FT.holds([1, 1], 0.4));
  for (const b of [0.5, 0.7, 0.95]) { const w = [(2 * b - 0.5) / b, (1 - b) / b]; near((1 - b) * 2 + b * w[0], 1.5); near((1 - b) * -1 + b * w[1], 0); near(w[0] + w[1] / 2, 1.5); assert.ok(w[1] <= 1 + 1e-12); }
  const q = argmax(x => x * (12 - x - 3), 0, 12); near(q * (9 - q), 20.25, 1e-9); near((20.25 - 18) / (20.25 - 16), 0.53, 1e-3);
});
test('Định lý dân gian: hai giai đoạn và ba giai đoạn kiểm tra từng lần lệch; ví dụ 1/4', () => {
  // Hai người, trò chơi ngẫu nhiên 3x3, theo đúng cách dựng ở bước 3; mục tiêu v = g(a)
  let done = 0; for (let k = 0; k < 300; k++) {
    const G = grid(0, 2, 2).map(() => grid(0, 2, 2).map(() => [rnd(), rnd()])), I = [0, 1, 2], c1 = I.map(b => Math.max(...I.map(a => G[a][b][0]))), c2 = I.map(a => Math.max(...I.map(b => G[a][b][1]))), p = [Math.min(...c1), Math.min(...c2)], m2 = c1.indexOf(p[0]), m1 = c2.indexOf(p[1]), w = G[m1][m2]; assert.ok(w[0] <= p[0] && w[1] <= p[1]);
    for (const a of I) for (const b of I) { const v = G[a][b]; if (v[0] < p[0] + 0.05 || v[1] < p[1] + 0.05) continue; done++; const N = 1 + Math.ceil(Math.max(1 / (v[0] - w[0]), 1 / (v[1] - w[1]))), B = 0.9999; for (const i of [0, 1]) { const val = j => (1 - B ** j) * w[i] + B ** j * v[i], P = val(N), dev = i ? c2[a] : c1[b], dm = i ? c2[m1] : c1[m2]; assert.ok(v[i] >= (1 - B) * dev + B * P); for (let j = 1; j <= N; j++) assert.ok(val(j) >= (1 - B) * dm + B * P - 1e-12); } }
  } assert.ok(done > 20);
  // Ba người đóng góp: hợp tác mất 1, cho mỗi người kia 1. Minmax thuần 0; v = (1,1,1); điểm thưởng dựng như bước 4
  const n = 3, u = (a, i) => a.reduce((s, x, j) => s + (j === i ? -x : x), 0), all = grid(0, 7, 7).map(x => [0, 1, 2].map(j => (x >> j) & 1)), U = all.map(a => [0, 1, 2].map(i => u(a, i))), z = [0, 1, 2].map(i => U.reduce((s, x) => s + x[i], 0) / 8), v = [1, 1, 1], kap = 0.2, eta = 0.3, r = 0.1;
  const T = [0, 1, 2].map(i => { const q = U.reduce((x, y) => (y[i] < x[i] ? y : x)), c = q.map((x, j) => (1 - kap) * x + kap * (z[j] - (j === i ? r : 0))); return c.map((x, j) => (1 - eta) * v[j] + eta * x); }); for (const i of [0, 1, 2]) { assert.ok(T[i][i] > 0 && T[i][i] < v[i]); for (const j of [0, 1, 2]) if (j !== i) assert.ok(T[i][i] < T[j][i]); }
  const N = 1 + Math.ceil(Math.max(...[0, 1, 2].map(i => 3 / T[i][i]))), B = 0.9999, m = [0, 0, 0]; for (const i of [0, 1, 2]) { const p = B ** N * T[i][i]; for (const x of [v, ...T]) assert.ok((1 - B) * -1 + B * x[i] >= (1 - B) * 2 + B * p); for (let k = 1; k <= N; k++) { assert.ok(B ** k * T[i][i] >= B * p); for (let j = 0; j < n; j++) if (j !== i) assert.ok((1 - B ** k) * u(m, j) + B ** k * T[i][j] >= (1 - B) * 2 + B ** (N + 1) * T[j][j]); } }
  let low = 1; for (let k = 0; k < 20000; k++) { const [a, b, c] = [rnd(), rnd(), rnd()]; low = Math.min(low, Math.max(a * b, (1 - a) * (1 - b), a * c, (1 - a) * (1 - c), b * c, (1 - b) * (1 - c))); } assert.ok(low >= 0.25 && low < 0.27); near(FT.floor3(), 0.25, 1e-12); assert.ok(FT.escape(0.1, 0.7) > 0.1); near(FT.escape(0.25, 0.7), 0.25, 1e-12);
});
test('Hình phạt tối ưu, cartel, lương hiệu quả, chiến tranh giá', () => {
  // Abreu trên thế lưỡng nan: mọi đường đi tuần hoàn độ dài tới 4, hình phạt tệ nhất là 0; dưới 1/2 chỉ còn luôn phản bội
  const paths = b => { let ok = 0; for (let L = 1; L <= 4; L++) for (let x = 0; x < 4 ** L; x++) { const Q = Array.from({ length: L }, (_, i) => (x >> (2 * i)) & 3).map(y => [y & 1, y >> 1]); const W = i => Q.map((_, t) => { let s = 0; for (let k = 0; k < 200; k++) { const [a, c] = Q[(t + k) % L]; s += (1 - b) * b ** k * PD[a][c][i]; } return s; }); if ([0, 1].every(i => { const w = W(i); return Q.every(([a, c], t) => w[t] >= (1 - b) * (i ? PD[a][0][1] : PD[0][c][0]) - 1e-9); })) ok++; } return ok; }; assert.equal(paths(0.45), 4); assert.ok(paths(0.55) > 4);
  const T = b => { let hi = 0; for (const p of grid(0, 2, 20000)) if (p / 2 <= b / (1 - b) * 0.5 * (p / 2 + 0.5) + 1e-12) hi = p; return hi; }; near(T(0.55), 11 / 7, 2e-4); assert.ok(T(0.5715) === 2 && T(0.571) < 2);
  // Lương hiệu quả: giải hệ giá trị bằng lặp, tìm lương làm người lao động bàng quan
  const wage = f => root(w => { let J = 0, U = 0; for (let k = 0; k < 2000; k++) [J, U] = [w - 1 + 0.95 * (0.95 * J + 0.05 * U), 0.95 * (f * J + (1 - f) * U)]; return w - 1 + 0.95 * (0.95 * J + 0.05 * U) - (w + 0.95 * (0.5 * (0.95 * J + 0.05 * U) + 0.5 * U)); }, 1, 5); near(wage(0.2), 1.637, 1e-3); near(wage(0.5), 2.269, 1e-3);
  // Green–Porter: giá trị bằng lặp, điều kiện bằng so sánh trực tiếp
  const gp = (a, b, n) => { let v = 0; for (let k = 0; k < 6000; k++) v = (1 - a) * (0.5 + b * v) + a * b * b ** n * v; return [v, v >= (1 - a) + b * b ** n * v - 1e-12]; };
  assert.deepEqual([1, 2, 3].map(n => gp(0.1, 0.9, n)[1]), [false, true, true]); near(gp(0.1, 0.9, 2)[0], 3.843, 1e-3); near(0.9 * 0.5 / 0.1, 4.5); for (let k = 0; k < 300; k++) { const a = rnd(), b = 0.3 + 0.65 * rnd(), n = 1 + Math.floor(8 * rnd()), d = 2 * (1 - a) * b - 1 - (1 - 2 * a) * b ** (n + 1); if (Math.abs(d) > 1e-6) assert.equal(gp(a, b, n)[1], d > 0); if (a >= 0.5) assert.ok(d < 0); }
});
