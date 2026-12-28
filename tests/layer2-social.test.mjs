// Module 2.8, thẻ 1–4: số trong thẻ và hàm của mô phỏng, tính lại bằng vét cạn, tối ưu số hoặc mô phỏng.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rng, normal } from '../js/core/simple.js';
import * as AR from '../js/viz/arrow-impossibility.js';
import * as EP from '../js/viz/externalities-public-goods.js';
import * as MV from '../js/viz/median-voter.js';
import * as GS from '../js/viz/gibbard-satterthwaite.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const up = (o, x, y) => o.indexOf(x) < o.indexOf(y);
const power = (D, n) => (n ? power(D, n - 1).flatMap(p => D.map(o => [...p, o])) : [[]]);

test('Arrow: vét cạn n = 2, m = 3; chỉ còn hai nhà độc tài khi có Pareto, thêm ba quy tắc khi thay Pareto theo Wilson', () => {
  const pat = (p, x, y) => p.reduce((s, o, i) => s + (up(o, x, y) ? 0 : 1 << i), 0), P = power(AR.ORD, 2).map(p => [pat(p, 0, 1), pat(p, 1, 2), pat(p, 2, 0)]);
  const ok = (a, b, c) => ![a, b, c].every(v => v >= 0) && ![a, b, c].every(v => v <= 0) || (!a && !b && !c);   // không có vòng a ≿ b ≿ c ≿ a trừ khi bàng quan cả
  const F = power([1, 0, -1], 4), all = []; for (const f of F) for (const g of F) { if (!P.every(([i, j]) => [1, 0, -1].some(c => ok(f[i], g[j], c)))) continue; for (const h of F) if (P.every(([i, j, k]) => ok(f[i], g[j], h[k]))) all.push([f, g, h]); }
  assert.equal(all.length, 485); assert.equal(all.filter(s => s.every(f => f[0] === 1 && f[3] === -1)).length, 2); assert.equal(all.filter(s => s.every(f => Math.max(...f) >= 0 && Math.min(...f) <= 0)).length, 5);
});

test('Arrow: bốn quy tắc của phần (b), phản ví dụ, xác suất có vòng, bài tập', () => {
  const A = k => AR.audit(k), flags = k => [A(k).transitive, A(k).pareto, A(k).iia, A(k).n, A(k).dict.length]; assert.deepEqual(flags(null), [true, true, true, 216, 1]); assert.deepEqual(flags('domain'), [true, true, true, 64, 0]); assert.deepEqual(flags('iia'), [true, true, false, 216, 0]); assert.deepEqual(flags('pareto'), [true, false, true, 216, 0]);
  near(A('iia').share[3][0], 23 / 27, 1e-12); near(A('iia').share[1][1], 4 / 27, 1e-12); assert.equal(A('pareto').share[0][0], 1);
  const [abc, , bac, bca, cab, cba] = AR.ORD; assert.deepEqual(AR.borda([abc, abc, bca]), [4, 4, 1]); assert.deepEqual(AR.borda([abc, abc, bac]), [5, 4, 0]); assert.deepEqual(AR.twin('iia', [abc, abc, bca])[2], bac);
  assert.deepEqual(AR.borda([abc, abc, abc, bca, bca]), [6, 7, 2]); assert.deepEqual(AR.borda([abc, abc, abc, bac, bac]), [8, 7, 0]);
  const cyc = p => { const w = [[0, 1], [1, 2], [2, 0]].map(([x, y]) => 2 * AR.votes(p, x, y) > p.length); return w[0] === w[1] && w[1] === w[2]; }; assert.ok(cyc([abc, bca, cab]) && !cyc([abc, bca, cba]));
  for (const [n, c] of [[3, 1 / 18], [5, 5 / 72]]) near(power(AR.ORD, n).filter(cyc).length / 6 ** n, c, 1e-12);
  const r = rng(5), M = 200000; let k = 0; for (let i = 0; i < M; i++) { const z = Array.from({ length: 4 }, () => normal(r)), m = (z[0] + z[1] + z[2] + z[3]) / 4; const g = [0, 1, 2].map(j => (z[j] - m) * Math.sqrt(4 / 3)); if (g.every(v => v > 0) || g.every(v => v < 0)) k++; }   // z − m có tương quan −1/3
  near(k / M, 0.25 - 1.5 / Math.PI * Math.asin(1 / 3), 0.003);
  for (const n of [3, 5]) for (const p of power(AR.SP, n)) assert.ok(!cyc(p));
  // Sen: người 1 và 2 quyết định cặp riêng, P trên các cặp còn lại
  const hi = (o, x, y) => o.indexOf(x) < o.indexOf(y); for (const [p, q, link] of [['wxyz', 'yzwx', ['1xy', 'Pyz', '2zw', 'Pwx']], ['zxy', 'yzx', ['1xy', '2yz', 'Pzx']]]) for (const [w, x, y] of link) assert.ok((w === '2' || hi(p, x, y)) && (w === '1' || hi(q, x, y)));
});

test('Harsanyi: có trọng số không âm thì Pareto đúng; trọng số âm thì có hai xổ số vi phạm', () => {
  const r = rng(8), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  for (let t = 0; t < 40; t++) {
    const u = [0, 1].map(() => Array.from({ length: 4 }, () => normal(r))), a = [r(), t % 2 ? -0.3 - r() : r()], w = u[0].map((x, i) => a[0] * x + a[1] * u[1][i] + 2); let bad = false;
    for (let j = 0; j < 4000; j++) { const m = Array.from({ length: 4 }, () => normal(r)), c = dot(m, [1, 1, 1, 1]) / 4, d = m.map(x => x - c); if (dot(u[0], d) >= 0 && dot(u[1], d) >= 0 && dot(w, d) < -1e-9) bad = true; }
    assert.equal(bad, t % 2 === 1);
  }
});

test('Gibbard–Satterthwaite: đếm hồ sơ thao túng được, đơn điệu, trung vị có cử tri ảo, bài tập', () => {
  const R = GS.RULES, O = GS.ORD; near(GS.share(null, 'borda') * 216, 51, 1e-9); for (const [k, r] of [[null, 'dict'], ['three', 'maj'], ['domain', 'med']]) assert.equal(GS.share(k, r), 0);
  // đếm lại Borda bằng điểm 2, 1, 0, và kiểm tra (i): không thao túng được khi và chỉ khi đơn điệu, trên các quy tắc của mô phỏng
  const P = power(O, 3), pts = p => { const v = [0, 1, 2].map(x => p.reduce((s, o) => s + 2 - o.indexOf(x), 0)); return v.indexOf(Math.max(...v)); };
  let n = 0; for (const p of P) if ([0, 1, 2].some(i => O.some(r => p[i].indexOf(pts(p.map((o, j) => (j === i ? r : o)))) < p[i].indexOf(pts(p))))) n++; assert.equal(n, 51);
  const mono = f => P.every(p => { const x = f(p); return [0, 1, 2].every(i => O.every(r => !p[i].slice(p[i].indexOf(x) + 1).every(y => up(r, x, y)) || f(p.map((o, j) => (j === i ? r : o))) === x)); });
  assert.ok(mono(R.base.dict) && !mono(R.base.borda) && !mono(R.base.plural) && !mono(R.base.cope));
  const rnd = rng(3), D = (x, p) => Math.abs(x - p);
  for (let t = 0; t < 3000; t++) { const m = 2 + Math.floor(rnd() * 4), ph = Array.from({ length: m - 1 }, () => (rnd() < 0.2 ? Infinity : rnd())), p = Array.from({ length: m }, () => rnd()), f = q => GS.med([...q, ...ph]), x = f(p), S = p.map(() => rnd() < 0.5), y = f(p.map((v, i) => (S[i] ? rnd() : v))); if (S.some(Boolean)) assert.ok(p.some((v, i) => S[i] && D(y, v) >= D(x, v) - 1e-12)); }
  assert.equal(GS.med([0.3, 0.2, 0.7]), 0.3); near(GS.mean([0.3, 0.2, 0.7]), 0.4); near(GS.mean([0, 0.2, 0.7]), 0.3); assert.equal(GS.med([2, 3, 10, 4, 6]), 4); near((2 + 3 + 10) / 3, 5); near((2 + 0 + 10) / 3, 4);
  // phương án thắng Condorcet: chỉ có lợi khi đi ra ngoài miền
  const cw = p => [0, 1, 2].find(x => [0, 1, 2].every(y => y === x || AR.votes(p, x, y) > 1)); for (const p of P) if (cw(p) !== undefined) for (const i of [0, 1, 2]) for (const r of O) { const y = cw(p.map((o, j) => (j === i ? r : o))); if (y !== undefined) assert.ok(p[i].indexOf(y) >= p[i].indexOf(cw(p))); }
  const [abc, , , bca, cab, cba] = O; assert.equal(cw([abc, bca, cab]), undefined); assert.equal(cw([abc, cba, cab]), 2);
  // trung bình với báo cáo chiến lược: phản ứng tốt nhất lần lượt hội tụ về trung vị có cử tri ảo k/n
  for (let t = 0; t < 60; t++) { const m = 2 + Math.floor(rnd() * 5), p = t ? Array.from({ length: m }, () => rnd()) : [0.2, 0.3, 0.7], k = p.length, r = p.map(() => 0.5); for (let s = 0; s < 4000; s++) { const i = s % k, rest = r.reduce((a, v) => a + v, 0) - r[i]; r[i] = Math.min(1, Math.max(0, k * p[i] - rest)); } near(GS.mean(r), GS.med([...p, ...Array.from({ length: k - 1 }, (_, j) => (j + 1) / k)]), 1e-6); if (!t) near(GS.mean(r), 1 / 3); }
});

test('Cử tri trung vị: mô phỏng, vòng khi có hai đỉnh, chuỗi trên mặt phẳng, Meltzer–Richard, bỏ phiếu xác suất, ứng viên có quan điểm', () => {
  const r = rng(11), V = (P, x, y) => P.filter(p => Math.abs(p - x) < Math.abs(p - y)).length;
  for (let t = 0; t < 20; t++) { const p = [0, 1, 2].map(() => Math.round(r() * 20) / 20), W = MV.winners(MV.util(null, p)); assert.equal(W.length, 1); near(W[0], [...p].sort((a, b) => a - b)[1]); }
  assert.equal(MV.winners(MV.util('peaked', [0, 0.6, 0.4])).length, 0); const U = MV.util('peaked', [0, 0.6, 0.4]); assert.ok(MV.votes(U, 0, 0.6) === 2 && MV.votes(U, 0.6, 1) === 2 && MV.votes(U, 1, 0) === 2);
  for (const h of [0.3, 0.6, 1]) { const I = MV.ideals(h), C = MV.chain(h, 8); for (let i = 1; i < 9; i++) assert.ok(MV.votes2(I, C[i], C[i - 1]) >= 2); for (const x of C) { let m = 0; for (let a = 0; a < 720; a++) for (const d of [0.003, 0.05, 0.3]) m = Math.max(m, MV.votes2(I, [x[0] + d * Math.cos(a * Math.PI / 360), x[1] + d * Math.sin(a * Math.PI / 360)], x)); assert.equal(m, MV.threat2(I, x)); } }
  const I = MV.ideals(0.8); assert.equal(MV.votes2(I, [0.5, 0], [0.5, 0.3]), 2); assert.equal(MV.votes2(I, [0.4, 0.1], [0.5, 0]), 2);
  const P = [1, 2, 4, 7, 11]; for (let y = -5; y < 25; y += 0.13) if (Math.abs(y - 4) > 1e-9) assert.ok(V(P, 4, y) >= 3); assert.equal(V(P, 4, 5), 3); for (let y = -5; y < 25; y += 0.13) assert.equal(V(P, y, 3) >= 3, y > 3 && y < 5);
  const arg = (f, a, b, n = 4000) => { let m = a; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; if (f(x) > f(m)) m = x; } return m; };
  // Meltzer–Richard: lao động chọn trên lưới, ngân sách cân bằng, rồi tìm thuế trung vị
  const e = 0.5, w = [0.6, 1, 1.6], lab = (t, wi) => arg(l => (1 - t) * wi * l - l ** (1 + 1 / e) / (1 + 1 / e), 0, 2, 2000), best = w.map(wi => arg(t => { const T = w.reduce((s, v) => s + t * v * lab(t, v), 0) / 3, l = lab(t, wi); return (1 - t) * wi * l + T - l ** 3 / 3; }, 0, 1, 100)), y = w.map(v => v ** 1.5), q = y[1] / ((y[0] + y[1] + y[2]) / 3); near(best[1], (1 - q) / (1 - q + e), 0.02); assert.ok(best[0] > best[1] && best[2] === 0);
  near(0.2 / 0.7, 0.286, 1e-3); near(0.4 / 0.9, 0.444, 1e-3); near(arg(t => t * Math.sqrt(1 - t), 0, 1), 2 / 3, 1e-3); near(arg(c => 2 * Math.log(c) + Math.log(2 - c), 0.01, 1.99), 4 / 3, 1e-3);
  // Ứng viên có quan điểm: phản ứng tốt nhất trên lưới
  for (const [a, f] of [[0.6, 0.4], [0.3, 0], [0.4, 1.2], [1, 1.5]]) { const xr = Math.max(a - f / 2, 0), u = x => { if (Math.abs(x - xr) < 1e-9) return -1 - xr + f / 2; const c = Math.min(1, Math.max(0, ((x + xr) / 2 + a) / (2 * a))), win = x < xr ? c : 1 - c; return win * (-(x + 1) + f) - (1 - win) * (xr + 1); }; for (let x = -1; x <= 1; x += 0.001) assert.ok(u(x) <= u(-xr) + 1e-9); }
  // Bỏ phiếu xác suất: mô phỏng xác suất thắng theo S
  const n = [0.5, 0.5], ph = [0.4, 0.2], S = c => n[0] * ph[0] * Math.log(c[0]) + n[1] * ph[1] * Math.log(c[1]); let win = 0; const A = [4 / 3, 2 / 3], B = [1, 1], N = 100000; for (let i = 0; i < N; i++) { const d = r() - 0.5, sh = [0, 1].reduce((s, j) => s + n[j] * (0.5 + ph[j] * (Math.log(A[j] / B[j]) - d)), 0); if (sh > 0.5) win++; } near(win / N, 0.5 + (S(A) - S(B)) / 0.3, 0.006); assert.ok(S(A) > S(B));
});

test('Ngoại ứng và hàng hóa công: Pigou, Coase, đóng góp tự nguyện, Weitzman, bài tập', () => {
  const arg = (f, a, b, n = 20000) => { let m = a; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; if (f(x) > f(m)) m = x; } return m; };
  for (const s of [0.5, 2, 4]) { const h = arg(x => EP.b(x) - EP.D(s, x), 0, 3), t = s * h; near(EP.star(s), h, 2e-4); near(arg(x => EP.b(x) - t * x, 0, 3), h, 3e-4); near(EP.loss(s, EP.star(s) * s), 0, 1e-12); assert.ok(EP.loss(s, 0) > 0); const [c, p] = [EP.deals(null, 0, s), EP.deals(null, 1, s)]; near(c[0][0] + EP.b(h), 0, 1e-3); near(p[0][0] + EP.b(h), 4, 1e-3); near(-c[1][0] - EP.D(s, h), 0, 1e-3); near(p[1][0] + EP.D(s, h), EP.D(s, 2), 1e-3); }
  // Coase không tựa tuyến tính: vét lưới các thỏa thuận hiệu quả mà cả hai chấp nhận
  for (const [r, lo, hi] of [[0, [1, 2], [0.2247, 0.2679]], [1, [2, 1], [0.7321, 0.7753]]]) { const hs = []; for (let k = 0; k <= 200; k++) { const u2 = lo[1] + k / 200 * 1.2, h = arg(x => (2 - u2 / (2 - x)) * (1 + x), 0, 1, 4000); if ((2 - u2 / (2 - h)) * (1 + h) >= lo[0] - 1e-9) hs.push(h); } near(Math.min(...hs), hi[0], 4e-3); near(Math.max(...hs), hi[1], 4e-3); EP.deals('quasi', r).forEach((d, i) => near(d[1], hi[i], 1e-4)); }
  const dd = h => Math.min(5 * h, 3); near(arg(h => EP.b(h) - dd(h), 0, 3), 2, 1e-3); near(arg(h => EP.b(h) - 5 * h, 0, 3), 0);
  // Đóng góp: phản ứng tốt nhất lần lượt
  const nash = (w, G0 = 0) => { const g = w.map(() => 0); for (let k = 0; k < 400; k++) { const i = k % w.length, o = G0 + g.reduce((a, b) => a + b, 0) - g[i]; g[i] = Math.max(0, (w[i] - o) / 2); } return g; }, sum = v => v.reduce((a, b) => a + b, 0);
  near(sum(nash([6, 4])), 10 / 3); near(nash([6, 4])[1], 2 / 3); near(sum(nash([6.5, 3.5])), 10 / 3); near(sum(nash([8, 2])), 4); near(sum(nash([5.5, 3.5], 1)) + 1, 10 / 3); near(arg(g => Math.log(6 - g) + Math.log(g + 2 / 3), 0, 5.9), 8 / 3, 1e-3);
  for (const [n, a, c] of [[2, 10, 1], [5, 8, 2]]) { const eq = t => { const x = Array(n).fill(0); for (let k = 0; k < 4000; k++) { const i = k % n, o = sum(x) - x[i]; x[i] = x[i] / 2 + Math.max(0, (a - c - t - o) / 2) / 2; } return sum(x); }; near(eq(0), n * (a - c) / (n + 1), 1e-6); near(eq((n - 1) * (a - c) / (2 * n)), (a - c) / 2, 1e-6); }
  // Weitzman: kỳ vọng trực tiếp với hai trạng thái
  const W = (q, th) => 100 * q - q * q / 2 - (20 + th) * q - 1.5 * q * q, Eq = q => (W(q, 9) + W(q, -9)) / 2, Ep = p => (W((p - 29) / 3, 9) + W((p - 11) / 3, -9)) / 2, q = arg(Eq, 0, 40), p = arg(Ep, 40, 120); near(q, 20, 1e-2); near(p, 80, 1e-2); near(Ep(p) - Eq(q), 9, 1e-3); near(W(17.75, 9) - W(17, 9), 1.125); near(W(17.75, 9) - W(20, 9), 10.125);
  // Niềm vui từ việc cho: cân bằng đối xứng bằng phản ứng tốt nhất
  const warm = tau => { let g = 20; for (let k = 0; k < 60; k++) g = g / 2 + arg(z => 0.6 * Math.log(100 - tau - z) + 0.2 * Math.log(10 * tau + 9 * g + z) + 0.2 * Math.log(z), 0.01, 89, 8000) / 2; return 10 * (g + tau); }; near(warm(0), 268.3, 0.3); near(warm(10), 336.7, 0.3);
});

test('Bài tập hỗn loạn: từ điểm đủ xa cả ba thích y hơn; sở thích trung gian trên mặt phẳng theo người trung vị; thuế gần đúng khi mô phỏng báo hiệu quả', () => {
  const r = rng(21), z = () => normal(r), h = Math.hypot;
  for (let t = 0; t < 2000; t++) { const P = [0, 1, 2].map(() => [z(), z()]), y = [3 * z(), 3 * z()], M = h(...y) + 2 * Math.max(...P.map(p => h(...p))), a = 7 * r(), x = [1.001 * M * Math.cos(a), 1.001 * M * Math.sin(a)]; for (const p of P) assert.ok(h(y[0] - p[0], y[1] - p[1]) < h(x[0] - p[0], x[1] - p[1])); }
  for (let t = 0; t < 2000; t++) { const th = Array.from({ length: 5 }, z).sort((a, b) => a - b), A = v => v[0] - v[1] ** 2, B = v => Math.sin(v[0]) + v[1], x = [z(), z()], y = [z(), z()], d = th.map(q => A(x) + q * B(x) - A(y) - q * B(y)); if (d[2] > 0) assert.ok(d.filter(v => v > 0).length >= 3); }
  for (let s = 0.5; s <= 4; s += 0.5) { let any = 0; for (let k = 0; k <= 40; k++) if (EP.loss(s, k / 10) < 2e-3) { any++; assert.ok(Math.abs(k / 10 - s * EP.star(s)) < 0.1); } assert.ok(any > 0); }
});
