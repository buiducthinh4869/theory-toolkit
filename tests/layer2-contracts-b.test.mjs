// Module 2.4, thẻ 4, 5, 7, 8: hàm của mô phỏng, phản ví dụ và số trong bài tập, tính lại bằng lưới, tích phân số hoặc mô phỏng độc lập với công thức đóng.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as RP from '../js/viz/revelation-principle.js';
import * as RE from '../js/viz/revenue-equivalence.js';
import * as VC from '../js/viz/vcg.js';
import * as MS from '../js/viz/myerson-satterthwaite.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const grid = (f, a, b, n = 20000) => { let k = a, m = -Infinity; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); if (y > m) { m = y; k = x; } } return [k, m]; };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

test('Revelation principle: biểu giá và cơ chế trực tiếp, hai cách phá', () => {
  for (const a of [0.5, 1, 1.5, 2]) for (const v of [0.3, 0.7, 0.9]) {
    near(grid(q => v * q - q ** (1 + a) / (1 + a), 0, 1)[0], RP.demand(v, a), 1e-4);          // người mua tự chọn từ biểu giá
    near(RP.best(null, v, { a }), v, 1e-4);                                                    // rồi khai thật là tối ưu
    near(RP.direct(v, v, a), grid(q => v * q - q ** (1 + a) / (1 + a), 0, 1)[1], 1e-7);
  }
  for (const [v, b] of [[0.7, 0.3], [0.9, 0.05], [0.3, 0.4]]) near(RP.best('commitment', v, { a: 1, b }), Math.max(v - b, 0), 1e-4);
  near(RP.direct(0.7, 0.7, 1, 0.3), 0.245); near(RP.direct(0.4, 0.7, 1, 0.3), 0.29);
  for (const a of [0.5, 2]) for (const v of [0.3, 0.6, 0.9]) for (const b of [0.05, 0.4]) { const z = RP.best('commitment', v, { a, b }); assert.ok(z < v - 1e-3 && RP.direct(z, v, a, b) > RP.direct(v, v, a, b)); near(RP.direct(z, v, a, b), grid(x => RP.direct(x, v, a, b), 0, 1)[1], 1e-6); }
  for (const l of [0.1, 0.7, 1]) near(RP.best('all', 0.7, { l }), (1 - l) * 0.7, 1e-4);
  for (const r of [0, 0.3, 0.7]) assert.ok(grid(z => RP.pair(z, 0.7, r), 0, 1)[1] <= RP.pair(r, 0.7, r) + 1e-12);
  near(grid(z => z * z * (0.6 - z / 2), 0, 1)[0], 0.8, 1e-4);                                  // bẫy 2: thêm người thứ ba
});

test('Green–Laffont: lồng nhau khi và chỉ khi khai thật là đủ (vét mọi cấu trúc với ba loại)', () => {
  const sub = t => [0, 1, 2, 3].map(m => [t, ...[0, 1, 2].filter(x => x !== t).filter((_, i) => (m >> i) & 1)]), G = []; for (let i = 0; i < 27; i++) G.push([i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9)]);
  const out = (R, u, truth) => { const S = new Set(); for (const g of G) { const B = R.map((r, t) => { const m = Math.max(...r.map(z => u[t][g[z]])); return r.filter(z => u[t][g[z]] === m); }); if (truth) { if (B.every((b, t) => b.includes(t))) S.add(g.join()); } else for (const x of B[0]) for (const y of B[1]) for (const z of B[2]) S.add([g[x], g[y], g[z]].join()); } return S; };
  for (const R0 of sub(0)) for (const R1 of sub(1)) for (const R2 of sub(2)) {
    const R = [R0, R1, R2], nested = R.every(r => r.every(x => R[x].every(y => r.includes(y)))); let same = true;
    for (let k = 0; k < 40; k++) { const u = [0, 1, 2].map(() => [0, 1, 2].map(() => Math.floor(4 * rnd()))); if (out(R, u, false).size !== out(R, u, true).size) same = false; }
    assert.equal(same, nested);
  }
});

test('Solomon, ratchet, Crémer–McLean', () => {
  // Solomon: quy nạp ngược với mọi mức nộp giữa 4 và 10
  for (const fee of [4.5, 6, 9.5]) for (const [a, b, who] of [[10, 4, 'A'], [4, 10, 'B']]) { const object = b - fee > 0, mine = object ? -1 : a; assert.equal(mine > 0 ? 'A' : 'B', who); }
  // Ratchet: tìm trên lưới cơ chế khai thật tốt nhất
  for (const [mu, b] of [[0.9, 1], [0.75, 0.5], [0.6, 0.25]]) {
    let top = -1; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) { const h = i / 40, l = j / 40, pl = l, ph = 2 * h - 2 * l + pl - b; if (l - pl >= h - ph - 1e-12 && 2 * h - ph >= -1e-12) top = Math.max(top, mu * ph + (1 - mu) * pl + b * (2 * mu + 1 - mu)); }
    near(top, 2 * mu + b, 1e-9);
    const r = (2 * mu - 1) / mu, post = mu * (1 - r) / (mu * (1 - r) + 1 - mu); near(post, 0.5); assert.equal(2 * mu * r + 2 * mu * b > 2 * mu + b + 1e-9, b * (2 * mu - 1) > 2 * (1 - mu) + 1e-9);
  }
  near(2 * (2 * 0.9 - 1) + 1.8, 3.4); near(2 * 0.9 * 2, 3.6);
  for (const p of [0.8, 0.51, 0.6]) {
    const s1 = -((1 - p) ** 2) / (2 * p - 1), s2 = p * (1 - p) / (2 * p - 1), J = [[p / 2, (1 - p) / 2], [(1 - p) / 2, p / 2]]; near(p * s1 + (1 - p) * s2, 0, 1e-12); near((1 - p) * s1 + p * s2, 1 - p, 1e-12);
    let rev = 0; for (const i of [0, 1]) for (const j of [0, 1]) rev += J[i][j] * (Math.min(i, j) + 1 + [s1, s2][i] + [s1, s2][j]); near(rev, 2 - p / 2, 1e-9);
    // khai thật vẫn trội: phí không phụ thuộc lời khai của mình
    for (const v of [1, 2]) for (const o of [1, 2]) { const pay = z => (z > o ? v - o : z === o ? (v - o) / 2 : 0); assert.ok(pay(v) >= pay(3 - v) - 1e-12); }
  }
  near(-((1 - 0.8) ** 2) / 0.6, -1 / 15); near(0.8 * 0.2 / 0.6, 4 / 15);
});

test('Tương đương doanh thu: cân bằng (không ai có lệch lợi), doanh thu mô phỏng, phản ví dụ', () => {
  const cut = x => Math.min(1, Math.max(0, x));
  // Phản ứng tốt nhất trên lưới các loại z, với mọi môi trường
  for (const [n, r] of [[2, 0], [4, 0], [2, 0.5], [3, 0.3]]) for (const v of [0.3, 0.8]) near(grid(z => { const g = v - RE.bidCRRA(z, n, r); return g > 0 ? z ** (n - 1) * g ** (1 - r) : 0; }, 0, 1)[0], v, 1e-3);
  for (const k of [0.25, 0.5, 1]) for (const x of [0.2, 0.7, 1.1, 1 + 0.8 * k]) {
    const N = 4000, H = [0], e = (1 + k) / N, h = y => Math.max(0, Math.min(x, y, k) - Math.max(0, Math.max(x, y) - 1)); for (let i = 1; i <= N; i++) H.push(H[i - 1] + h((i - 0.5) * e) * e);
    let best = 0, z = 0; for (let i = 0; i <= N; i++) { const p = H[i] * (x - RE.bidAff(i * e, k)); if (p > best) { best = p; z = i * e; } } near(H[Math.round(x / e)] * (x - RE.bidAff(x, k)), best, 1e-4);
  }
  for (const w of [1.25, 2, 3]) for (const [i, v] of [[1, 0.4], [1, 0.9], [2, 0.5], [2, w * 0.9]]) {
    const other = i === 1 ? 2 : 1, hi = i === 1 ? w : 1, win = b => { let a = 0, c = hi; for (let j = 0; j < 40; j++) { const m = (a + c) / 2; if (RE.bidAsym(m, w, other) < b) a = m; else c = m; } return a / hi; };
    near(grid(b => (v - b) * win(b), 0, w / (1 + w), 2000)[0], RE.bidAsym(v, w, i), 2e-3);
  }
  // Doanh thu từ phân phối của giá so với mô phỏng
  const base = { n: 2, r: 0.5, c: 1, w: 2 }, N = 200000;
  for (const [k, a, b] of [[null, 1 / 3, 1 / 3], ['neutral', 4 / 9, 1 / 3], ['independent', 7 / 9, 5 / 6], ['symmetric', 0.459, 5 / 12]]) {
    const R = RE.revenue({ ...base, k }); near(R[0], a, 1e-3); near(R[1], b, 1e-3); let x = 0, y = 0;
    for (let i = 0; i < N; i++) { const t = k === 'independent' ? rnd() : 0, p = rnd() + t, q = rnd() * (k === 'symmetric' ? 2 : 1) + t; y += Math.min(p, q); x += k === 'symmetric' ? Math.max(RE.bidAsym(p, 2, 1), RE.bidAsym(q, 2, 2)) : k === 'independent' ? RE.bidAff(Math.max(p, q), 1) : RE.bidCRRA(Math.max(p, q), 2, k ? 0.5 : 0); }
    near(x / N, R[0], 4e-3); near(y / N, R[1], 4e-3);
  }
  for (const n of [2, 5]) { const R = RE.revenue({ ...base, n, k: null }); near(R[0], (n - 1) / (n + 1), 1e-3); near(R[1], R[0], 1e-3); }
  near(RE.second(1.5, 1), 10 / 9, 1e-3); near(RE.second(0.8, 1), RE.bidAff(0.8, 1), 1e-3); near(RE.bidAsym(0.9, 2, 1), 0.553, 1e-3); near(RE.bidAsym(1, 2, 2), 0.431, 1e-3); assert.ok(cut(2) === 1);
});

test('Tương đương doanh thu: giá thứ ba, giá trị chung, Bulow–Klemperer, loại rời rạc', () => {
  for (const n of [3, 4]) { const c = (n - 1) / (n - 2), pay = (v, z) => { let s = 0; const M = 2000; for (let i = 0; i < M; i++) { const y = z * (i + 0.5) / M; s += (n - 1) * (n - 2) * y ** (n - 3) * (z - y) * (v - c * y) * z / M; } return s; }; near(grid(z => pay(0.6, z), 0, 1, 200)[0], 0.6, 5e-3); near(0.6 ** n - pay(0.6, 0.6), (n - 1) / n * 0.6 ** n, 1e-5); }
  const M = 200000; let a = 0, b = 0, c = 0, m = 0; for (let i = 0; i < M; i++) { const s = rnd(), t = rnd(); a += 2 * Math.min(s, t); b += Math.max(s, t); if (Math.max(s, t) < 0.5) { m++; assert.ok(s + t - Math.min(s, t) - 0.5 <= 0); } } near(a / M, 2 / 3, 4e-3); near(b / M, 2 / 3, 4e-3);
  for (const s of [0.3, 0.8]) for (const second of [true, false]) { const pay = z => { let u = 0; const K = 400; for (let i = 0; i < K; i++) { const o = z * (i + 0.5) / K; u += (s + o - (second ? 2 * o : z)) * z / K; } return u; }; near(grid(pay, 0, 1, 1000)[0], s, 2e-3); }
  for (const n of [1, 2, 3]) { let opt = 0; const K = 20000; for (let i = 0; i < K; i++) { const v = 0.5 + 0.5 * (i + 0.5) / K; opt += (2 * v - 1) * n * v ** (n - 1) * 0.5 / K; } assert.ok(n / (n + 2) > opt); if (n < 3) near(opt, [0.25, 5 / 12][n - 1], 1e-6); }
  near(0.81 / 3 + 0.18 / 2 + 0.01 * (9 + 1 / 3), 0.4533, 1e-4); near(2 * 0.5 * (0.75 - 0.5), 0.25); near(2 * 0.5 * 0.5, 0.5);
});

test('VCG: pivot tính từ định nghĩa, chiến lược trội, hai cách phá', () => {
  const w = (k, t) => t * k - k * k / 4;
  for (const [a, b] of [[0.8, 0.3], [0.2, 0.9], [1, 0], [0.5, 0.5]]) {
    const k = grid(x => w(x, a) + w(x, b), 0, 3)[0], alone = grid(x => w(x, b), 0, 3)[1]; near(k, VC.decide(a, b), 2e-4); near(alone - w(k, b), VC.pivot(a, b), 1e-4); near(VC.pivot(a, b), (a - b) ** 2 / 4, 1e-12);
    near(VC.best({ k: null, x: a }, b), a, 1e-4); near(grid(z => VC.payoff({ k: 'budget', x: a }, z, b), 0, 1)[0], Math.min(1, Math.max(0, 2 * a - b)), 1e-4); near(VC.best({ k: 'budget', x: a }, b), Math.min(1, Math.max(0, 2 * a - b)), 1e-4);
    near(VC.best({ k: 'quasi', x: a, a: 3 }, b), grid(z => VC.payoff({ k: 'quasi', x: a, a: 3 }, z, b), 0, 1)[0], 1e-3); near(VC.paid('budget', a, b) + VC.paid('budget', b, a), 0, 1e-12);
  }
  near(VC.payoff({ k: 'quasi', x: 1, a: 2 }, 1, 0), 0.375); near(VC.payoff({ k: 'quasi', x: 1, a: 2 }, 0.8, 0), 0.4288); near(VC.payoff({ k: 'budget', x: 0.6 }, 0.6, 0.4), 0.35); near(VC.payoff({ k: 'budget', x: 0.6 }, 0.8, 0.4), 0.36);
});

test('VCG: AGV, phản ví dụ tương quan, bài tập', () => {
  const N = 2000, avg = f => { let t = 0; for (let i = 0; i < N; i++) t += f((i + 0.5) / N); return t / N; };
  const xi = z => avg(y => (y + z >= 1 ? y - 0.5 : 0)), E = avg(z => z * (1 - z) / 2); near(E, 1 / 12, 1e-6);
  for (const th of [0, 0.3, 0.8]) { const U = z => avg(y => (y + z >= 1 ? th - 0.5 : 0)) + xi(z) - E; near(U(th), th * th / 2 - 1 / 12, 1e-3); for (let z = 0; z <= 1; z += 0.05) assert.ok(U(z) <= U(th) + 1e-3); }
  const q = z => avg(y => y * (y + z) - (y + z) ** 2 / 4); near(q(0.6), (1 + 0.6 - 0.36) / 4, 1e-5); for (const t of [0.2, 1]) near(grid(z => t * (z + t) - (z + t) ** 2 / 4 + (1 + z - z * z) / 4, 0, 1)[0], t / 2 + 0.25, 1e-4);
  // VCG tổng quát trên tập phân bổ hữu hạn
  const vcg = (K, n) => { const tot = (k, no) => k.reduce((s, x, i) => s + (i === no ? 0 : x), 0), arg = no => K.reduce((a, b) => (tot(b, no) > tot(a, no) ? b : a)), k = arg(-1); return { k, t: Array.from({ length: n }, (_, i) => tot(arg(i), i) - tot(k, i)) }; };
  const V = [[0, 10, 19], [0, 8, 11], [0, 7, 7]], K = []; for (let a = 0; a < 3; a++) for (let b = 0; a + b < 3; b++) K.push([V[0][a], V[1][b], V[2][2 - a - b]]); assert.deepEqual(vcg(K, 3), { k: [19, 0, 0], t: [15, 0, 0] });
  const pack = (a, b, c) => vcg([[a, 0, 0], [0, b, 0], [0, 0, c], [0, b, c]], 3); assert.deepEqual(pack(10, 9, 9).t, [0, 1, 1]); assert.deepEqual(pack(10, 9, 0).t, [9, 0, 0]); assert.deepEqual(pack(10, 4, 4).t, [8, 0, 0]); assert.deepEqual(pack(10, 10, 10).t, [0, 0, 0]);
  // Ba người, lợi ích bậc hai: cân bằng ngân sách và khai thật trội
  const h = o => (o[0] ** 2 + o[1] ** 2) / 2 + 2 * o[0] * o[1], pay = (th, i) => { const S = th[0] + th[1] + th[2], o = th.filter((_, j) => j !== i); return h(o) - ((o[0] + o[1]) * S - S * S / 3); };
  for (let r = 0; r < 200; r++) { const th = [rnd(), rnd(), rnd()], U = z => { const m = [z, th[1], th[2]], S = m[0] + m[1] + m[2]; return th[0] * S - S * S / 6 - pay(m, 0); }; near(pay(th, 0) + pay(th, 1) + pay(th, 2), 0, 1e-12); assert.ok(U(rnd()) <= U(th[0]) + 1e-12); }
  near(pay([1, 0, 0], 0), 1 / 3); near(pay([1, 0, 0], 1), -1 / 6); near(-4 / 6 - pay([0, 1, 1], 0), -1);
});

test('Myerson–Satterthwaite: trợ cấp, tốt thứ hai, sở hữu chung', () => {
  const cut = x => Math.min(1, Math.max(0, x)), int = (f, a, b, n = 20000) => { let t = 0; for (let i = 0; i < n; i++) t += f(a + (b - a) * (i + 0.5) / n); return t * (b - a) / n; };
  for (const d of [0, 0.3, 0.9, 1.25]) near(MS.subsidy(d), int(t => cut(t) * (1 - cut(t - d)), d, 1), 1e-4);            // công thức (a), có dấu
  for (const r of [0, 0.3, 0.5, 0.9, 1]) near(MS.subsidy(0, r), (r - 0.5) ** 2 - 1 / 12, 1e-4);
  near(MS.subsidy(0), 1 / 6, 1e-4); near(MS.subsidy(1.25), -0.25, 1e-4); near(MS.second(0), 0.25, 1e-4); near(MS.mass(x => x, 0.25, 0), 9 / 64, 1e-4); near(MS.gains(0), 1 / 6, 1e-4);
  // Tốt thứ hai: không ngưỡng nào khả thi cho lợi ích cao hơn; chặn đối ngẫu với nhân tử bất kỳ
  for (const d of [0, 0.4, 0.8]) { const a = MS.second(d), g = MS.mass(x => x, a, d); assert.ok(a > 0 && a < 0.4); let bound = 9; for (let l = 0; l <= 3; l += 0.002) bound = Math.min(bound, MS.mass(x => Math.max(0, x + l * (2 * x - 1 - d)), d - 1, d)); near(bound, g, 5e-4); }
  // Lợi ích từ mô phỏng với r, d
  let m = 0; const N = 200000; for (let i = 0; i < N; i++) { const c = rnd(), v = 0.4 + rnd(); m += Math.max(c, v) - 0.7 * c - 0.3 * v; } near(m / N, MS.gains(0.4, 0.7), 4e-3);
});

test('Myerson–Satterthwaite: đấu giá hai phía, giá niêm yết, giải thể, trung vị', () => {
  const K = 1000, buyer = (v, b) => { let t = 0; for (let i = 0; i < K; i++) { const a = 2 / 3 * (i + 0.5) / K + 0.25; if (a <= b) t += v - (a + b) / 2; } return t / K; }, seller = (c, a) => { let t = 0; for (let i = 0; i < K; i++) { const b = 2 / 3 * (i + 0.5) / K + 1 / 12; if (a <= b) t += (a + b) / 2 - c; } return t / K; };
  for (const v of [0.1, 0.5, 0.95]) assert.ok(grid(b => buyer(v, b), 0, 1, 1000)[1] <= buyer(v, 2 * v / 3 + 1 / 12) + 1e-3); for (const c of [0.05, 0.5, 0.9]) assert.ok(grid(a => seller(c, a), 0, 1, 1000)[1] <= seller(c, 2 * c / 3 + 0.25) + 1e-3);
  let A = 0, B = 0; const N = 300000; for (let i = 0; i < N; i++) { const v = rnd(), c = rnd(); if (2 * v / 3 + 1 / 12 >= 2 * c / 3 + 0.25) A += v - c; if (c <= 0.5 && v >= 0.5) B += v - c; } near(A / N, 9 / 64, 2e-3); near(B / N, 1 / 8, 2e-3);
  const U = (v, z) => { let t = 0; for (let i = 0; i < K; i++) { const y = (i + 0.5) / K; t += y < z ? v - z / 3 : y / 3; } return t / K; }; for (const v of [0.2, 0.5, 0.9]) { near(U(v, v), v * v / 2 + 1 / 6, 1e-3); assert.ok(grid(z => U(v, z), 0, 1, 500)[1] <= U(v, v) + 1e-3); }
  const F = t => t * t, int = (f, a, b) => { let s = 0; for (let i = 0; i < 20000; i++) s += f(a + (b - a) * (i + 0.5) / 20000); return s * (b - a) / 20000; }, md = Math.SQRT1_2;   // F = t²: phần dư tính từ định nghĩa
  const G = t => int(F, md, t) - (t - md) / 2, EU = (() => { let s = 0; for (let i = 0; i < 400; i++) { const t = (i + 0.5) / 400; s += (t ** 3 / 3 - md ** 3 / 3 - (t - md) / 2) * 2 * t / 400; } return s; })(); near(G(0.9), 0.9 ** 3 / 3 - md ** 3 / 3 - (0.9 - md) / 2, 1e-6);
  near(0.8 - 2 / 3 - 2 * EU, int(t => (1 - F(t)) ** 2, md, 1) + int(t => F(t) ** 2, 0, md), 1e-4);
});

test('Đọc lại: giá thứ nhất với v1 rời rạc, so sánh (GD) khi ngại rủi ro, kết luận của mô phỏng VCG', () => {
  // v1 = 0 hoặc 1, v2 = 1: F1(b) = b/(1 − b) (v1 = 1), F2(b) = 1/(2(1 − b)), b trong [0, 1/2]; hòa thì hàng về người có giá trị cao hơn
  const F1 = b => b / (1 - b), F2 = b => 1 / (2 * (1 - b)); let rev = 0; const N = 20000;
  for (let i = 0; i < N; i++) { const b = (i + 0.5) / N / 2; near((1 - b) * (0.5 + F1(b) / 2), 0.5, 1e-12); near((1 - b) * F2(b), 0.5, 1e-12); rev += (0.5 * (1 - F2(b)) + 0.5 * (1 - F1(b) * F2(b))) / (2 * N); } near(rev, 0.25, 1e-6);
  // u(x) = 1 − e^(−2x), hai người, đều [0,1]: giải ODE, gamma > v/2 và G·D tăng, kể cả tại v = 1
  const u = x => 1 - Math.exp(-2 * x), du = x => 2 * Math.exp(-2 * x), f = (v, g) => u(v - g) / du(v - g) / v; let v = 1e-3, g = v / 2, last = 0; const h = 1e-4;
  while (v < 1 - 1e-9) { const k = f(v, g), m = f(v + h / 2, g + h * k / 2); g += h * m; v += h; const D = v * (g - v / 2); assert.ok(D > last); last = D; } near(v, 1, 1e-6); assert.ok(g > 0.5);
  // người 1 có loại cao nhất: các loại khác vẫn muốn khai sai khi tiền được chia lại
  near(VC.best({ k: 'budget', x: 1 }, 0.4), 1, 1e-4); assert.ok(VC.best({ k: 'budget', x: 1 }, 0.4, 0.5) > 0.55); assert.ok(Math.abs(VC.best({ k: 'quasi', x: 1, a: 0.5 }, 0, 0.5) - 0.5) > 1e-3);
});
