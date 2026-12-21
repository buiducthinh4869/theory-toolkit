// Test số cho các mô phỏng envelope, kkt-cq, topkis, brouwer-kakutani, contraction-vfi, ramsey-phase, myerson-ironing.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as env from '../js/viz/envelope.js';
import * as kkt from '../js/viz/kkt-cq.js';
import * as top from '../js/viz/topkis.js';
import * as fix from '../js/viz/brouwer-kakutani.js';
import * as vfi from '../js/viz/contraction-vfi.js';
import * as ram from '../js/viz/ramsey-phase.js';
import * as mye from '../js/viz/myerson-ironing.js';

const near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} khác ${b}`);
const grid = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const argmax = (xs, f) => { const v = xs.map(f), m = Math.max(...v); return { m, xs: xs.filter((_, i) => v[i] > m - 1e-12) }; };

/* ---- envelope ---- */
const choices = X => (X.set ?? grid(X[0], X[1], 6000));
test('envelope: V và x* khớp vét lưới', () => {
  for (const [name, c] of Object.entries(env.CASES)) for (const t of [0.2, 0.7, 1, 1.4, 2.2]) {
    const s = c.solve(t), b = argmax(choices(c.X(t)), x => c.f(x, t));
    near(s.V, b.m, 1e-6, name); for (const x of s.x) near(c.f(x, t), s.V, 1e-12, name);
  }
});
test('envelope: đạo hàm hai phía của V khớp sai phân', () => {
  const e = 1e-5;
  for (const [name, c] of Object.entries(env.CASES)) for (const t of [0.5, 1, 1.7]) {
    const s = c.solve(t), V = u => c.solve(u).V;
    near(s.dR, (V(t + e) - V(t)) / e, 1e-4, name); near(s.dL, (V(t) - V(t - e)) / e, 1e-4, name);
  }
});
test('envelope: x ≤ 1 không làm V gãy; mỗi điều kiện bị phá làm hỏng đúng kết luận đã ghi', () => {
  const at = n => env.CASES[n].solve(1);
  near(at('cap').dL, 1, 0); near(at('cap').dR, 1, 0);
  assert.deepEqual([at('unique').dL, at('unique').dR], [0, 2]);
  assert.deepEqual([at('smooth').dL, at('smooth').dR], [2, 0]);
  for (const t of [0.4, 1, 2]) {
    for (const n of ['base', 'cap']) near(env.CASES[n].solve(t).dL, env.CASES[n].solve(t).ft[0], 1e-12);
    const s = env.CASES.fixedset.solve(t); near(s.dL - s.ft[0], t / 4, 1e-12); near(s.dL, s.ft[0] + (t - s.x[0]) / 2, 1e-12);   // f_θ + λ/2
  }
});
test('envelope, bài tập 3: lợi nhuận bình quân khả vi với đạo hàm 3/2 tại θ = 1', () => {
  const V = t => grid(-1, 1, 200000).reduce((s, e) => s + Math.max(1, 3 * t - 2 - e), 0) / 200001;
  near((V(1.001) - V(0.999)) / 0.002, 1.5, 1e-3);
});

/* ---- KKT ---- */
test('kkt: (1,0) là nghiệm với mọi s; nhân tử 1/s thỏa phương trình khi s > 0', () => {
  for (const s of grid(0, 1, 10)) {
    const best = Math.max(...grid(-1, 3, 4000).filter(x => kkt.h(x, s) >= -1e-12));
    near(best, 1, 1e-9, `s=${s}`);
    const g = kkt.gradients(s), m = kkt.multipliers(s), e = 1e-6;
    near(-(kkt.h(1 + e, s) - kkt.h(1 - e, s)) / (2 * e), g.g1[0], 1e-6);   // g1 = y − h, nên ∂g1/∂x = −h_x
    near(g.g1[0] * g.g2[1] - g.g1[1] * g.g2[0], kkt.det(s), 1e-12);
    if (s > 0) { for (const i of [0, 1]) near(g.f[i] - m[0] * g.g1[i] - m[1] * g.g2[i], 0, 1e-12); for (const v of m) assert.ok(v > 0); }   // ∇f = λ1∇g1 + λ2∇g2, ràng buộc g ≤ 0
    else { assert.equal(m, null); assert.ok(g.g1[0] === 0 && g.g2[0] === 0 && g.f[0] !== 0); }
  }
});
test('kkt: mục tiêu gãy đạt max tại (1/2, 0), độ dốc hai phía khác nhau', () => {
  let best = [-Infinity]; for (const x of grid(-1, 1, 200)) for (const y of grid(0, 1 - x, 50)) { const v = kkt.kinked(x, y); if (v > best[0]) best = [v, x, y]; }
  near(best[1], 0.5, 1e-9); near(best[2], 0, 1e-9);
  const e = 1e-6; near((kkt.kinked(0.5 + e, 0) - kkt.kinked(0.5, 0)) / e, -1, 1e-6); near((kkt.kinked(0.5, 0) - kkt.kinked(0.5 - e, 0)) / e, 1, 1e-6);
});
test('kkt, bài tập 2 và 3', () => {
  for (const b of [0.001, 0.125, 1]) near(grid(0, 3, 300000).filter(x => (1 - x) ** 3 >= -b).at(-1), 1 + Math.cbrt(b), 2e-5);
  for (const t of [0, 0.2, 0.5]) { const l = [1 - 2 * t, 1 - t, t], g = [[-1, -1], [0, 1], [-2, -1]]; for (const i of [0, 1]) near([1, 0][i] + l.reduce((s, v, j) => s + v * g[j][i], 0), 0, 1e-12); }
});

/* ---- Topkis ---- */
test('topkis: argmax giải tích khớp vét lưới', () => {
  for (const [name, c] of Object.entries(top.CASES)) for (const t of grid(...c.T, 13)) {
    const b = argmax(grid(...c.X(t), 4000), x => c.f(x, t)), a = c.argmax(t);
    near(b.xs[0], a[0], 1.1e-3, `${name} ${t}`); near(b.xs.at(-1), a[1], 1.1e-3, `${name} ${t}`);
  }
});
test('topkis: đạo hàm chéo khớp sai phân và đúng dấu đã hiện', () => {
  const e = 1e-4;
  for (const [name, c] of Object.entries(top.CASES)) for (const x of [0.3, 0.8]) for (const t of [0.4, 1.3, 1.9])
    near((c.f(x + e, t + e) - c.f(x + e, t - e) - c.f(x - e, t + e) + c.f(x - e, t - e)) / (4 * e * e), c.cross(x, t), 1e-5, name);
  for (const t of grid(0, 2, 20)) assert.ok(top.CASES.base.cross(0, t) >= 0);
  assert.ok(top.CASES.id.cross(0, 2) < 0);
});
test('topkis: argmax không giảm khi đủ điều kiện (kể cả c không lồi), có giảm khi phá', () => {
  const mono = n => { const c = top.CASES[n], v = grid(...c.T, 200).map(t => c.argmax(t)[0]); return v.every((x, i) => !i || x >= v[i - 1] - 1e-12); };
  assert.deepEqual(['base', 'concave', 'id', 'choice'].map(mono), [true, true, false, false]);
});
test('topkis, bài tập 2 và 3', () => {
  const f = (x, y, t) => t * x + 0.5 * y - 2 * x * y;
  const best = t => [[0, 0], [0, 1], [1, 0], [1, 1]].sort((a, b) => f(...b, t) - f(...a, t))[0].join();
  assert.equal(best(0.4), '0,1'); assert.equal(best(0.6), '1,0');
  const g = (x, t) => x ** t * (1 - x) ** (1 - t), e = 1e-4, x = 0.99, t = 0.1;
  assert.ok(g(x + e, t + e) - g(x + e, t - e) - g(x - e, t + e) + g(x - e, t - e) < 0);
  near(argmax(grid(0.001, 0.999, 998), v => g(v, 0.3)).xs[0], 0.3, 1.1e-3);
});

/* ---- Brouwer, Kakutani ---- */
const rnd = (seed => () => (seed = seed * 16807 % 2147483647) / 2147483647)(7);
const value = (segs, x) => { for (const [[a, ya], [b, yb]] of segs) if (x >= a && x <= b) return ya + (yb - ya) * (x - a) / (b - a); };
test('brouwer: 500 hàm gấp khúc ngẫu nhiên luôn có điểm bất động, tính đúng', () => {
  for (let i = 0; i < 500; i++) {
    const segs = fix.pieces(fix.XS.map(rnd)), r = fix.fixedPoints(segs);
    assert.ok(r.length >= 1); for (const x of r) near(value(segs, x), x, 1e-7);
  }
});
test('brouwer: phá liên tục thì không bao giờ còn điểm bất động, f vẫn vào [0,1]', () => {
  for (let i = 0; i < 500; i++) {
    const segs = fix.pieces(fix.XS.map(rnd), true);
    assert.equal(fix.fixedPoints(segs).length, 0);
    for (const x of grid(0, 1, 101)) { const y = value(segs, x); assert.ok(y >= 0 && y <= 1 && Math.abs(y - x) > 1e-3); }
  }
});
test('brouwer: phá compact, f(x) = (1+x)/2 không có điểm bất động trong [0,1)', () => {
  for (const x of grid(0, 0.999999, 1000)) { const y = fix.escape(x); assert.ok(y > x && y < 1); }
});
test('kakutani: cân bằng duy nhất (1/2,1/2); phá miền lồi hoặc giá trị lồi thì hết cân bằng', () => {
  const all = mode => grid(0, 1, 40).flatMap(p => grid(0, 1, 40).filter(q => fix.isNash(p, q, mode)).map(q => [p, q]));
  assert.deepEqual(all('mixed'), [[0.5, 0.5]]); assert.deepEqual(all('domain'), []); assert.deepEqual(all('values'), []);
  // best response khớp với lợi ích kỳ vọng
  const u1 = (p, q) => (2 * p - 1) * (2 * q - 1);
  for (const q of [0.2, 0.5, 0.9]) { const b = argmax(grid(0, 1, 20), p => u1(p, q)); assert.deepEqual([[b.xs[0], b.xs.at(-1)]], fix.br1(q, 'mixed')); }
  for (const p of [0.2, 0.5, 0.9]) { const b = argmax(grid(0, 1, 20), q => -u1(p, q)); assert.deepEqual([[b.xs[0], b.xs.at(-1)]], fix.br2(p, 'mixed')); }
});

/* ---- VFI ---- */
const solveVfi = (a, b, n) => { const m = vfi.model(a, b), d = []; let V = m.k.map(() => 0), pol; for (let i = 0; i < n; i++) { const r = vfi.bellman(m, V); d.push(vfi.supDist(r.V, V)); V = r.V; pol = r.pol; } return { m, d, V, pol }; };
test('vfi: policy khớp αβk^α, sai số < 1e-3 trên lưới; V khớp nghiệm đóng', () => {
  for (const [a, b] of [[0.35, 0.8], [0.2, 0.5], [0.6, 0.9], [0.35, 0.94]]) {
    const r = solveVfi(a, b, Math.ceil(Math.log(1e-7) / Math.log(b))), ex = vfi.exact(a, b);
    r.m.k.forEach((k, i) => { near(r.pol[i], ex.policy(k), 1e-3); near(r.V[i], ex.V(k), 1e-3); });
  }
});
test('vfi: khoảng cách co với hệ số ≤ β khi β < 1; không về 0 khi β ≥ 1', () => {
  for (const b of [0.5, 0.8, 0.95]) { const { d } = solveVfi(0.35, b, 40); for (let i = 1; i < d.length; i++) assert.ok(d[i] <= b * d[i - 1] + 1e-9, `β=${b} n=${i}`); }
  for (const b of [1, 1.02]) { const { d } = solveVfi(0.35, b, 80); assert.ok(d[79] > 0.3); assert.ok(d[79] / d[78] > 0.999); }
});
test('vfi: Blackwell trên lưới, đơn điệu và discounting', () => {
  const m = vfi.model(0.35, 0.8), f = m.k.map(() => rnd()), g = f.map(v => v + rnd()), T = v => vfi.bellman(m, v).V, Tf = T(f);
  T(g).forEach((v, i) => assert.ok(v >= Tf[i] - 1e-6)); T(f.map(v => v + 2)).forEach((v, i) => near(v, Tf[i] + 1.6, 1e-6));
});
test('vfi, bài tập 3: reservation wage giải đúng phương trình Bellman', () => {
  const b = 0.9, z = 0.3, w = grid(0, 1, 2000); let C = 0;
  for (let i = 0; i < 500; i++) C = z + b * w.reduce((s, x, j) => s + Math.max(x / (1 - b), C) * (j % 2000 ? 1 : 0.5), 0) / 2000;
  const r = C * (1 - b); near(r, z * (1 - b) + b * (r * r + (1 - r * r) / 2), 1e-5);
});

/* ---- Ramsey ---- */
const P0 = { a: 0.35, r: 0.05, d: 0.08, s: 1.5 };
test('ramsey: trạng thái dừng và trị riêng', () => {
  for (const p of [P0, { a: 0.5, r: 0.02, d: 0.04, s: 4 }, { a: 0.25, r: 0.1, d: 0.12, s: 0.5 }]) {
    const { k, c } = ram.steady(p); for (const v of ram.flow(p, k, c)) near(v, 0, 1e-12);
    const e = 1e-5, J = [[0, 1].map(i => (ram.flow(p, k + e, c)[i] - ram.flow(p, k - e, c)[i]) / (2 * e)), [0, 1].map(i => (ram.flow(p, k, c + e)[i] - ram.flow(p, k, c - e)[i]) / (2 * e))];
    const [l1, l2] = ram.eigen(p); assert.ok(l1 < 0 && l2 > 0);
    near(l1 + l2, J[0][0] + J[1][1], 1e-6); near(l1 * l2, J[0][0] * J[1][1] - J[1][0] * J[0][1], 1e-6);
  }
});
test('ramsey: saddle path bằng shooting khớp nghiệm đóng c = bk khi σ = α', () => {
  const p = { a: 0.35, r: 0.05, d: 0.08, s: 0.35 }, b = (p.d + p.r) / p.a - p.d, path = ram.saddle(p), { k } = ram.steady(p);
  for (const x of [0.12, 0.3, 0.8, 1.5, 3]) near(ram.onSaddle(path, x * k) / (b * x * k), 1, 1e-4);
});
test('ramsey: đúng nhãn cho c(0) trên, dưới và đúng saddle path', () => {
  for (const p of [P0, { a: 0.5, r: 0.02, d: 0.04, s: 4 }, { a: 0.25, r: 0.1, d: 0.12, s: 0.5 }]) for (const x of [0.15, 0.35, 1, 2]) {
    const path = ram.saddle(p), { k, c } = ram.steady(p), k0 = x * k, cs = ram.onSaddle(path, k0), T = 6 / -ram.eigen(p)[0];
    const hi = ram.shoot(p, path, k0, 1.05 * cs, T), lo = ram.shoot(p, path, k0, 0.95 * cs, T), ok = ram.shoot(p, path, k0, cs, T);
    assert.equal(hi.kind, 'feasible'); assert.ok(hi.pts.at(-1)[0] < 0.01 * k, 'k chạm 0');
    assert.equal(lo.kind, 'tvc'); const L = lo.pts.at(-1), kbar = p.d ** (-1 / (1 - p.a));
    assert.ok(L[0] > k && L[0] < kbar * 1.0001, 'k vượt k* và tiến về k̄'); assert.ok(L[1] < 0.35 * c, 'c giảm');
    const tv = q => -p.r * q[2] - p.s * Math.log(q[1]) + Math.log(q[0]), mid = lo.pts.findLast(q => q[2] < 0.8 * L[2]);
    assert.ok(tv(L) > tv(mid), 'e^{-ρt}u′(c)k đang tăng');
    assert.equal(ok.kind, 'optimal'); near(ok.pts.at(-1)[0] / k, 1, 0.01); near(ok.pts.at(-1)[1] / c, 1, 0.01);
  }
});

/* ---- Myerson ---- */
test('myerson: phân phối đều cho φ = 2v − 1, r = 1/2, không gộp', () => {
  const r = mye.iron(mye.density(0)); r.v.forEach((v, i) => { near(r.phi[i], 2 * v - 1, 1e-9); near(r.bar[i], r.phi[i], 1e-9); });
  near(r.reserve, 0.5, 1e-9); assert.equal(r.pools.length, 0);
});
for (const m of [0, 0.2, 0.5, 0.85, 0.9]) test(`myerson: tính chất của ironing, hai đỉnh ${m * 100}%`, () => {
  const f = mye.density(m), r = mye.iron(f), N = r.v.length - 1; let H = 0;
  near(grid(0, 1, 2000).reduce((s, v, i) => s + f(v) * (i % 2000 ? 1 : 0.5), 0) / 2000, 1, 1e-6);            // mật độ có tổng 1
  for (let i = 1; i <= N; i++) { H += (r.phi[i] + r.phi[i - 1]) / 2 * (r.F[i] - r.F[i - 1]); near(H, r.H[i], 2e-4); }  // H là tích phân của φ
  let drop = 0;
  for (let i = 1; i <= N; i++) { drop = Math.max(drop, r.phi[i - 1] - r.phi[i]); assert.ok(r.G[i] <= r.H[i] + 1e-12); assert.ok(r.bar[i] >= r.bar[i - 1] - 2e-3, `φ̄ giảm tại ${r.v[i]}`); }
  assert.equal(r.pools.length > 0, drop > 1e-4, 'gộp khi và chỉ khi φ có đoạn giảm');
  near(r.reserve, argmax(r.v, v => -r.H[Math.round(v * N)]).xs[0], 2 / N);                                    // r tối đa hóa v(1−F(v))
  const w = mye.winProb(r), mono = a => a.every((x, i) => !i || x >= a[i - 1] - 1e-9);
  assert.ok(mono(w.good)); assert.equal(mono(w.naive), r.pools.length === 0);
});
test('myerson: doanh thu theo φ̄ không thấp hơn giá niêm yết và bài tập 2 (5/12)', () => {
  const rev = r => { let s = 0; const w = mye.winProb(r).good; for (let i = 1; i < r.v.length; i++) s += (r.phi[i] * w[i] + r.phi[i - 1] * w[i - 1]) / 2 * (r.F[i] - r.F[i - 1]); return 2 * s; };
  near(rev(mye.iron(mye.density(0))), 5 / 12, 1e-3);
});
test('myerson, bài tập 3: s = (3 − √3)/6, đoạn gộp và reserve', () => {
  const r = mye.iron(v => (v <= 0.5 ? 1.5 : 0.5), 4000), s = (3 - Math.sqrt(3)) / 6, p = r.pools.reduce((a, b) => (b.b - b.a > a.b - a.a ? b : a));
  near(p.level, s, 2e-3); near(p.a, (s + 2 / 3) / 2, 2e-3); near(p.b, (1 + s) / 2, 2e-3); near(r.reserve, 1 / 3, 1e-3);
});
