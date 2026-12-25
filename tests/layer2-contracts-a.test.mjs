// Module 2.4 (lựa chọn nghịch, tín hiệu, sàng lọc, rủi ro đạo đức): số trong thẻ và hàm của mô phỏng, tính lại bằng lưới, mô phỏng hoặc tối ưu số.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as AK from '../js/viz/adverse-selection-akerlof.js';
import * as SP from '../js/viz/signaling-spence.js';
import * as MH from '../js/viz/moral-hazard.js';
import * as SC from '../js/viz/screening.js';
import { density } from '../js/viz/myerson-ironing.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const argmax = (f, a, b) => { for (let i = 0; i < 200; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) < f(d)) a = c; else b = d; } return (a + b) / 2; };
const root = (f, a, b) => { const s = Math.sign(f(a)); for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === s) a = c; else b = c; } return (a + b) / 2; };
const sum = a => a.reduce((s, x) => s + x, 0), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const grid = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), mid = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Thị trường với một lưới các loại: [xác suất, r, v]. Trung bình ở giá p, lãi của người mua, giá cân bằng cao nhất trên lưới giá
const avg = (T, p) => { let g = 0, s = 0; for (const [q, r, v] of T) if (r <= p) { g += q; s += q * v; } return g ? s / g : NaN; };
const uniform = (v, n = 4000) => mid(0, 1, n).map(x => [1 / n, x, v(x)]);

test('Akerlof: cân bằng, thặng dư, kế hoạch hai mức trả của mô phỏng so với một thị trường 4000 loại', () => {
  for (const s of [{ k: null, a: 0.25, b: 1 }, { k: null, a: 0.4, b: 1.8 }, { k: null, a: 0.05, b: 1.3 }, { k: 'gains', g: 1.5 }, { k: 'gains', g: 1.95 }, { k: 'adverse', c: 1.8 }, { k: 'adverse', c: 1.5 }]) {
    const V = AK.line(s), T = uniform(x => V[0] + V[1] * x), p = AK.top(V); let best = 0;
    for (const x of grid(0.002, 2.4, 2400)) if (avg(T, x) >= x) best = x;
    near(p, best, 3e-3);
    const q = Math.min(1, p); near(AK.loss(V), sum(T.map(([w, r, v]) => ((r < q) !== (v > r) ? w * Math.abs(v - r) : 0))), 2e-3);
    // Kế hoạch: ngân sách cân bằng, lợi ích từng loại so với cân bằng
    let gain = false;
    for (const x of grid(0, 1, 200)) {
      const sold = T.filter(t => t[1] <= x), t0 = sum(sold.map(([w, , v]) => w * v)) - x * sum(sold.map(t => t[0])), d = T.map(([, r]) => t0 + Math.max(x, r) - Math.max(p, r));
      const [hi, lo] = AK.change(V, x); near(d.at(-1), hi, 3e-3); near(d[0], lo, 3e-3); assert.ok(Math.min(...d) >= Math.min(hi, lo) - 3e-3);
      if (Math.min(...d) > 5e-3) gain = true;
    }
    assert.equal(AK.possible(V), gain); assert.equal(gain, s.k === 'adverse'); assert.equal(p > 0, s.k !== 'gains');
  }
});

test('Akerlof: phản ví dụ, xổ số, bài tập', () => {
  // gains: k = 1,5; ngưỡng k = 2; phân phối θ^a
  assert.ok(grid(0.01, 3, 300).every(p => avg(uniform(x => 1.5 * x), p) < p)); near(sum(mid(0, 1, 1000).map(x => 0.5 * x / 1000)), 0.25);
  // lựa chọn thuận với ngưỡng 0,7
  const v = x => 1.8 * (1 - x); near(root(p => 1.8 - 0.9 * p - p, 0, 1), 18 / 19); near(v(18 / 19), 0.0947, 1e-4);
  near(sum(mid(0, 0.7, 700).map(x => v(x) / 1000)), 0.819, 1e-9); near(0.7 * 1.029 + 0.3 * 0.329, 0.819, 1e-9); for (const r of grid(0, 1, 100)) assert.ok(Math.max(r <= 0.7 ? 1.029 : r + 0.329) > Math.max(18 / 19, r));
  // xổ số: không kế hoạch hai mức trả nào làm được điều xổ số làm
  const T = [[0.6, 0, 1], [0.4, 2, 3]]; near(0.6 * (1 - 1) + 0.4 * (0.5 * 3 - 1), 0.2); near(1 + 0.5 * 2, 2);
  for (const s of grid(-0.5, 4, 450)) for (const xi of [0, 0.25, 0.5, 1]) { const x = T.map(([, r]) => (Math.abs(r - s) < 1e-9 ? xi : r < s ? 1 : 0)), t0 = sum(T.map(([w, , b], i) => w * x[i] * (b - s))), d = T.map(([, r]) => t0 + Math.max(s, r) - Math.max(1, r)); assert.ok(Math.min(...d) <= 1e-9 && !(Math.min(...d) > -1e-9 && Math.max(...d) > 1e-9)); }
  // khối điểm: m nhảy qua đường chéo; chia nhóm bàng quan
  const J = [[0.5, 0.2, 0.9], [0.5, 0.7, 0.3]]; assert.ok(grid(0.2, 2, 1800).every(p => Math.abs(avg(J, p) - p) > 0.05)); near((0.5 * 0.9 + 0.25 * 0.3) / 0.75, 0.7);
  // bài 1
  const U = (lo, k) => mid(lo, 1, 4000).map(x => [1 / 4000, x, k * x]); near(avg(U(0.2, 1.5), 0.6), 0.6, 1e-3); near(avg(U(0.5, 1.5), 2), 0.75 * 1.5, 1e-9);
  for (const a of [0.5, 1, 3]) { const F = mid(0, 1, 20000).map(u => [1 / 20000, u ** (1 / a), 0]); for (const p of [0.3, 0.8]) near(sum(F.filter(t => t[1] <= p).map(t => t[1])) / F.filter(t => t[1] <= p).length, a / (a + 1) * p, 1e-3); } near(1.5 * 3 / 4, 1.125);
  // bài 2: ba cân bằng
  const f = x => (2 + 5 * x) / (1 + x); near(f(0), 2); near(f(1), 3.5); near(root(x => f(x) - 3, 0, 1), 0.5); near(3.5 - 3.2, 0.3);
  // bài 3: bảo hiểm với b = 0,2
  const b = 0.2, C = mid(0, 1, 20000), ac = p => { const S = C.filter(c => c + b >= p); return sum(S) / S.length; }; near(root(p => ac(p) - p, 0.3, 1.1), 0.8, 1e-3); near(C.filter(c => c + b >= 0.8).length / 20000, 0.4, 1e-3); near(0.2 * 0.6, 0.12); near(C.filter(c => c + b < 0.5).length / 20000, 0.3, 1e-3);
  { const D = p => 1.2 - p, A = p => (1 + p - b) / 2, h = 1e-5, p = 0.7; near((A(p + h) * D(p + h) - A(p - h) * D(p - h)) / (D(p + h) - D(p - h)), p - b, 1e-6); near((A(p + h) - A(p - h)) / (2 * h), (A(p) - p + b) / D(p), 1e-6); }
  // Stiglitz–Weiss
  const rev = R => (R <= 2 ? 0.75 * R : R <= 2.8 ? R / 2 : 0); near(Math.max(...grid(0, 3, 3000).map(rev)), 1.5); assert.ok(grid(2.001, 3, 999).every(R => rev(R) <= 1.4));
});

// Trò chơi tín hiệu trên lưới mức học. T: [năng suất, chi phí(e)]. Mỗi kết quả: mức học và lương của từng loại
const EG = grid(0, 4, 1600);
const payoff = (T, out) => T.map(([, c], i) => out[i][1] - c(out[i][0]));
// Đứng được với niềm tin xấu nhất, có hoặc không có tiêu chí trực giác (chỉ giữ các loại chưa bị loại trừ)
function stands(T, out, intuitive) {
  const u = payoff(T, out), top = Math.max(...T.map(t => t[0])), low = Math.min(...T.map(t => t[0]));
  for (const [e, w] of out) if (T.some(([, c], i) => w - c(e) > u[i] + 1e-9)) return false;
  for (const e of EG) {
    if (out.some(o => Math.abs(o[0] - e) < 1e-9)) continue;
    const keep = T.filter(([, c], i) => top - c(e) >= u[i] - 1e-9), w = intuitive && keep.length ? Math.min(...keep.map(t => t[0])) : low;
    if (T.some(([, c], i) => w - c(e) > u[i] + 1e-9)) return false;
  }
  return true;
}

test('Spence: tập cân bằng tách, gộp và tiêu chí trực giác bằng kiểm tra từng mức lệch', () => {
  for (const [h, q] of [[0.5, 0.5], [0.4, 0.8], [0.8, 0.3], [1.2, 0.5], [1.5, 0.9]]) {
    const T = [[1, e => e], [2, e => h * e]], S = SP.survivors(h, q);
    for (const e of grid(0, 3, 60)) {
      const sep = [[0, 1], [e, 2]], pool = [[e, 1 + q], [e, 1 + q]];
      if (e > 0) assert.equal(stands(T, sep, false), e >= 1 - 1e-9 && h * e <= 1 + 1e-9, `tách ${h} ${e}`);
      assert.equal(stands(T, pool, false), Math.max(1, h) * e <= q + 1e-9);
      if (e > 0 && stands(T, sep, false)) assert.equal(stands(T, sep, true), Math.abs(e - 1) < 1e-9);
      if (stands(T, pool, false)) assert.equal(stands(T, pool, true), h > 1);
    }
    assert.equal(S.some(E => E[0] === 0 && E[1] === 1), h < 1); assert.equal(S.length === 1, h < 1);
    const s = { k: h > 1 ? 'crossing' : null, h, j: h, q, z: 0.4, y: 0.5 }, E = SP.eq(s), [u, v] = SP.pay(E, h), g = SP.only(E, h);
    for (const e of grid(0, 3, 300)) { const o = 2 - e < u - 1e-9 && 2 - h * e > v + 1e-9; if (!g) assert.ok(!o); else if (Math.abs(e - g[0]) > 1e-6 && Math.abs(e - g[1]) > 1e-6) assert.equal(o, e > g[0] && e < g[1]); }
  }
  // Bước 4 với chi phí lồi bất kỳ có single crossing: luôn có mức học chỉ loại cao được lợi
  for (let i = 0; i < 200; i++) {
    const a = 0.2 + rnd(), b = rnd(), k = 0.1 + 0.85 * rnd(), cL = e => a * e + b * e * e, cH = e => k * cL(e), e0 = 2 * rnd(), w0 = 1 + 0.95 * rnd(), e1 = root(e => cL(e) - cL(e0) - (2 - w0), e0, 40), e2 = e1 + 1e-6;
    assert.ok(2 - cL(e2) < w0 - cL(e0) && 2 - cH(e2) > w0 - cH(e0));
  }
});

test('Spence: phản ví dụ, phúc lợi, thuế, liên tục loại', () => {
  const T3 = [[1, e => e], [2, e => 0.75 * e], [3, e => 0.25 * e]], mix = [[0, 1.5], [0, 1.5], [2, 3]];
  assert.ok(stands(T3, mix, true)); near(1 - 0, 2 - 1); near(2 - 0.75, 3 - 0.75 * 7 / 3); assert.ok(stands(T3, [[0, 1], [1, 2], [7 / 3, 3]], true));
  { const e = 0.1, need = [1.5 + e, 1.5 + 0.75 * e, 2.5 + 0.25 * e]; assert.equal(need.indexOf(Math.min(...need)), 1); assert.ok(2 - 0.75 * e > 1.5); }   // D1 gán mức học nhỏ cho loại 2, và loại 2 lệch
  // phản ví dụ của niềm tin và bẫy phúc lợi
  near(1.5 - 0.5, 1); near(1.5 - 0.25, 1.25); assert.ok(2 - 1.2 < 1 && 2 - 0.6 > 1.25); assert.ok(2 - 0.3 < 1.8 && 2 - 0.15 > 1.8);
  // q* và thuế: tính lại kết quả tách rẻ nhất từ điều kiện bàng quan
  const least = (kL, kH, q, tau) => { const e = root(x => 2 - (kL + tau) * x - 1, 0, 50), R = q * tau * e; return [1 + R, 2 - (kH + tau) * e + R]; };
  for (const [kL, kH, q] of [[1, 0.5, 0.4], [1, 0.5, 0.6], [2, 1.5, 0.2], [2, 1.5, 0.3]]) { const base = least(kL, kH, q, 0), qs = 1 - kH / kL; assert.equal(1 + q > base[1], q > qs); for (const tau of [0.01, 1, 20]) { const r = least(kL, kH, q, tau); assert.ok(r[0] > base[0]); assert.equal(r[1] > base[1], q > qs); near(r[1] - base[1], tau / (kL + tau) * (q - qs), 1e-9); } }
  near(least(1, 0.5, 0.4, 0)[1], 1.5); near(1.4 - 1.5, -0.1);
  // học có ích
  const f = (t, e, c) => t * e - e * e / (2 * c); near(argmax(e => f(1.2, e, 1.2), 0, 5), 1.44, 1e-5); near(f(2, 4, 1), 0); near(f(1.2, 1.44, 1), 0.691, 1e-3); near(root(e => f(1.2, e, 1) - 0.5, 1.44, 3), 1.863, 1e-3);
  // liên tục loại: phương trình vi phân giải số, rồi kiểm tra không ai muốn bắt chước
  const G = grid(1, 2, 400); let e = 0; const E = G.map((t, i) => { if (i) e += (G[i - 1] + t) / 2 * (t - G[i - 1]); return e; }); E.forEach((x, i) => near(x, (G[i] ** 2 - 1) / 2, 1e-9));
  G.forEach((t, i) => { const u = t - E[i] / t; G.forEach((z, j) => assert.ok(z - E[j] / t <= u + 1e-12)); assert.ok(u < 1.5); near(u, (t + 1 / t) / 2, 1e-9); }); near(2 - E.at(-1) / 2, 1.25);
});

// Quy hoạch động: q trên lưới, đơn điệu (dấu +1: không giảm, −1: không tăng), tối đa tổng thặng dư ảo rời rạc g(i, q)
function monotoneBest(n, Qs, g, dir) { let V = Qs.map(() => 0); const back = []; for (let i = n - 1; i >= 0; i--) { const W = [], K = []; const order = dir > 0 ? [...Qs.keys()].reverse() : [...Qs.keys()]; let b = -1e18, bk = 0; for (const k of order) { const x = g(i, Qs[k]) + V[k]; if (x > b) { b = x; bk = k; } W[k] = b; K[k] = bk; } V = W; back[i] = K; } let k = dir > 0 ? 0 : Qs.length - 1; const q = []; for (let i = 0; i < n; i++) { k = back[i][k]; q.push(Qs[k]); } return q; }

test('Sàng lọc: nghiệm của mô phỏng so với quy hoạch động trên các q đơn điệu; khai sai', () => {
  const n = 200, Qs = grid(0, 1, 200), X = mid(0, 1, n);
  for (const [s, F, f] of [[{ k: null, m: 1 }, x => x, () => 1], [{ k: null, m: 2.5 }, x => 1 - (1 - x) ** 2.5, x => 2.5 * (1 - x) ** 1.5], [{ k: 'hazard', w: 0.85 }, null, density(0.85)]]) {
    const fs = X.map(f), Z = sum(fs) / n; let c = 0; const G = F ? X.map(F) : fs.map(y => { c += y / n / Z; return c - y / n / Z / 2; }), phi = X.map((x, i) => x - (1 - G[i]) * Z / fs[i]);
    const q = monotoneBest(n, Qs, (i, y) => (phi[i] * y - y * y / 2) * fs[i] / Z / n, 1), r = SC.solve(s); q.forEach((y, i) => { if (Math.abs(X[i] - 0.36) > 0.02) near(r.q[Math.round(X[i] * 400)], y, 0.03); });
    near(r.profit, sum(q.map((y, i) => (phi[i] * y - y * y / 2) * fs[i] / Z / n)), 2e-3); assert.ok(SC.truthful(r.g) && SC.sound(r)); assert.equal(SC.truthful(r.gp), s.k === null);
  }
  const r = SC.solve({ k: 'crossing' }), q = monotoneBest(n, grid(0, 2.5, 250), (i, y) => (1 + 2.5 * X[i] + (1 - X[i]) * y - y * y / 2 - (1 - X[i]) * (2.5 - y)) / n, -1);
  q.forEach((y, i) => { near(y, 2 - 2 * X[i], 0.011); near(r.q[Math.round(X[i] * 400)], y, 0.02); }); assert.ok(!SC.sound(r) && SC.truthful(r.g));
  // khai sai trong trường hợp đảo dấu: tính thẳng từ hợp đồng (q, t)
  const u = (y, x) => 1 + 2.5 * x + (1 - x) * y, T = r.q.map((y, i) => u(y, i / 400) - r.U[i]); for (const i of [0, 100, 200, 400]) { const L = SC.lie(r.g, i); for (const j of [0, 50, 300, 400]) near(u(r.q[j], i / 400) - T[j] - r.U[i], L[j], 1e-9); }
});

test('Sàng lọc: hai loại, biểu giá, giá niêm yết, mua sắm công, Rothschild–Stiglitz', () => {
  const C = q => q * q / 2; let best = [-9];
  for (const a of grid(0, 3, 60)) for (const b of grid(0, 4, 80)) { const tL = 2 * a, tH = Math.min(3 * b, tL + 3 * (b - a)); if (2 * b - tH > 1e-9) continue; const p = 2 / 3 * (tL - C(a)) + 1 / 3 * (tH - C(b)); if (p > best[0]) best = [p, a, b, tL, tH]; }
  [2.25, 1.5, 3, 3, 7.5].forEach((x, i) => near(best[i], x)); near(2 / 3 * 2 + 1 / 3 * 4.5, 2.8333, 1e-4); near(1 - (C(2) - C(1.5)), 0.125); assert.ok(3 * 2 - 4 > 3 * 1.5 - 3);
  const T = q => q / 2 + q * q / 4; let pr = 0, cs = 0; for (const x of mid(0, 1, 2000)) { const q = argmax(y => x * y - T(y), 0, 1); near(q, Math.max(0, 2 * x - 1), 1e-5); pr += (T(q) - C(q)) / 2000; cs += (x * q - T(q)) / 2000; } near(pr, 1 / 12, 1e-6); near(cs, 1 / 24, 1e-6); for (const q of [0, 0.3, 0.8]) near(argmax(p => (p - q) * (1 - p), q, 1), (1 + q) / 2, 1e-6);
  // giá niêm yết: thực đơn ngẫu nhiên (x, t), khách chọn tối ưu, phân phối rời rạc bất kỳ
  for (let k = 0; k < 300; k++) { const n = 5, th = Array.from({ length: n }, () => rnd()), w = th.map(() => rnd()), W = sum(w), c = 0.3 * rnd(), menu = [[0, 0], ...Array.from({ length: 4 }, () => [rnd(), rnd() * 0.8])]; const v = sum(th.map((x, i) => { const u = menu.map(([q, t]) => x * q - t), m = Math.max(...u); return w[i] / W * Math.max(...menu.map(([q, t], j) => (u[j] > m - 1e-12 ? t - c * q : -9))); })); const post = Math.max(0, ...th.map(p => (p - c) * sum(th.map((x, i) => (x >= p ? w[i] / W : 0))))); assert.ok(v <= post + 1e-9); }
  // mua sắm công
  const V = q => 4 * q - q * q / 2, I = g => sum(mid(1, 2, 4000).map(g)) / 4000; for (const [q, gov, firm] of [[x => 5 - 2 * x, 13 / 6, 5 / 6], [x => 4 - x, 2, 7 / 6]]) { near(I(x => q(x) * (x - 1)), firm, 1e-6); near(I(x => V(q(x)) - x * q(x)) - firm, gov, 1e-6); }
  for (const a of [0, 0.5, 1]) for (const x of [1, 1.4, 2]) near(argmax(q => V(q) - (x + (1 - a) * (x - 1)) * q, 0, 4), 4 - x - (1 - a) * (x - 1), 1e-6);
  // Rothschild–Stiglitz: tìm hợp đồng của L trên lưới, rồi ngưỡng ν
  let uL = 0, at; for (const x of grid(5, 10, 5000)) { const y = Math.min(2 * Math.sqrt(50) - x, Math.sqrt(Math.max(0, 4 * (75 - 0.75 * x * x)))); if (y >= 0 && 0.75 * x + 0.25 * y > uL) { uL = 0.75 * x + 0.25 * y; at = [x * x, y * y]; } } near(uL, 8.365, 1e-3); near(at[0], 93.3, 0.05); near(at[1], 20.1, 0.05); near(Math.sqrt(50) / 4 * (3 + Math.sqrt(3)), uL, 1e-3);
  const pool = v => { const p = (1 + v) / 4, y = x => Math.sqrt(Math.max(0, (100 * (1 - p) - (1 - p) * x * x) / p)), x = argmax(z => 0.75 * z + 0.25 * y(z), 1, 10); return 0.75 * x + 0.25 * y(x); }; near(root(v => pool(v) - Math.sqrt(50) / 4 * (3 + Math.sqrt(3)), 0.01, 0.9), 0.2515, 1e-4); near(4 / (3 * Math.sqrt(3) - 2) - 1, 0.2515, 1e-4);
});

// Chi phí nhỏ nhất với u = ln, hai ràng buộc chặt, tối ưu trên các hướng còn lại: v = v0 + Σ s_k d_k với d_k trực giao với pH và pH − pL. Trả về [chi phí, v]
function cheapest(H, l, c) {
  const n = H.length, A = [H, H.map((h, i) => h - l[i])], b = [c, c], on = [];
  for (const a of A) { const v = a.slice(); for (const o of on) { const m = dot(v, o); v.forEach((_, i) => (v[i] -= m * o[i])); } const m = Math.sqrt(dot(v, v)); on.push(v.map(x => x / m)); }
  const D = []; for (let k = 0; k < n; k++) { const v = Array(n).fill(0); v[k] = 1; for (const o of [...on, ...D]) { const m = dot(v, o); v.forEach((_, i) => (v[i] -= m * o[i])); } const m = Math.sqrt(dot(v, v)); if (m > 1e-6 && D.length < n - 2) D.push(v.map(x => x / m)); }
  const G = [[dot(A[0], A[0]), dot(A[0], A[1])], [dot(A[0], A[1]), dot(A[1], A[1])]], q = G[0][0] * G[1][1] - G[0][1] ** 2, y = [(b[0] * G[1][1] - b[1] * G[0][1]) / q, (b[1] * G[0][0] - b[0] * G[0][1]) / q];
  let v = H.map((_, i) => y[0] * A[0][i] + y[1] * A[1][i]); const f = z => dot(H, z.map(Math.exp));
  for (let it = 0; it < 60; it++) for (const d of D) { const s = argmax(t => -f(v.map((x, i) => x + t * d[i])), -6, 6); v = v.map((x, i) => x + s * d[i]); }
  return [f(v), v];
}

test('Rủi ro đạo đức: hợp đồng của mô phỏng so với tối ưu số; nguyên lý thông tin; làm nhiễu', () => {
  for (const k of [null, 'mlrp']) for (const z of [0.5, 0.8, 1]) for (const c of [0.05, 0.2, 0.3]) { const r = MH.contract(k, z, c), [K, v] = cheapest(r.H, r.l, c); near(r.cost, K, 1e-6); r.w.forEach((w, i) => { near(Math.log(w), v[i], 1e-3); near(w, r.la + r.mu * (1 - r.l[i] / r.H[i]), 1e-9); }); near(r.rent, 0, 1e-9); assert.ok(r.la > 0 && r.mu > 0 && r.cost > r.first); assert.equal(r.w[1] >= r.w[0], k === null); if (z < 1) assert.ok(r.cost > MH.contract(k, 1, c).cost); }
  { const r = MH.contract('mlrp', 1, 0.2); [1.26, 0.75, 1.46].forEach((x, i) => near(r.w[i], x, 0.005)); assert.ok(0.3 <= 0.3 && 0.5 <= 0.8); }
  for (const z of [0.5, 1]) { const r = MH.contract('liability', z, 0.2); let m = 9; for (const a of grid(0, 3, 60)) for (const b of grid(0, 3, 60)) { const d = r.H.map((h, i) => h - r.l[i]), e = Math.max(0, (0.2 - d[0] * a - d[1] * b) / d[2]); m = Math.min(m, dot(r.H, [a, b, e])); } near(m, r.cost, 1e-9); near(r.rent, r.cost - 0.2); }
  // tín hiệu thêm: hai kết quả, y nhị phân
  const J = (p, g) => p.flatMap((x, i) => [x * g[i], x * (1 - g[i])]), H = [0.25, 0.75], l = [0.75, 0.25], K = cheapest(H, l, 0.5)[0];
  near(cheapest(J(H, [0.3, 0.6]), J(l, [0.3, 0.6]), 0.5)[0], K, 1e-6); assert.ok(cheapest(J(H, [0.3, 0.6]), J(l, [0.3, 0.5]), 0.5)[0] < K - 1e-4);
});

test('Rủi ro đạo đức: phản ví dụ, Mirrlees, bài tập', () => {
  const [K, v] = cheapest([0.25, 0.75], [0.75, 0.25], Math.log(2)); near(K, 2.298, 1e-3); near(Math.exp(v[1]), 2 * Math.SQRT2, 1e-6); near(Math.exp(v[0]), Math.SQRT1_2, 1e-6); const mu = (2 * Math.SQRT2 - K) * 1.5; near(mu, 0.795, 1e-3); near(K - 2 * mu, Math.SQRT1_2, 1e-6); near(2 * (K - 1), 2.6, 0.005);
  near(0.75 * 2, 1.5); near(1 - 0.75 * 2, -0.5); // √w: lợi ích khi thất bại theo công thức
  const f = a => 0.1 + 0.8 * a * a - 0.8 * a; assert.ok(grid(0, 1, 100).every(a => f(a) >= f(0.5) - 1e-12)); near(f(0), f(1));
  // Mirrlees: Φ bằng tích phân số, u = ln, a = 1 và 0
  const Phi = z => { let s = 0; for (const t of mid(z - 12, z, 6000)) s += Math.exp(-t * t / 2); return s * 12 / 6000 / Math.sqrt(2 * Math.PI); }; let last = 9;
  for (const z of [0, -2, -5, -10]) { const FL = Phi(z), FH = Phi(z - 1), P = 0.5 / (FL - FH), v0 = 0.5 + P * FH, cost = (1 - FH) * Math.exp(v0) + FH * Math.exp(v0 - P); assert.ok(cost < last && cost > Math.exp(0.5)); last = cost; } assert.ok(last - Math.exp(0.5) < 1e-3);
  // tuyến tính và nhiều nhiệm vụ: tối đa tổng thặng dư với phản ứng tính số
  for (const [r, k, V, q] of [[1, 1, 1, 0], [2, 0.5, 3, 0.6]]) { const S = b => { const a = argmax(x => b * x - k * x * x / 2, -10, 10); return a - k * a * a / 2 - r / 2 * b * b * V * (1 - q * q); }; near(argmax(S, 0, 2), 1 / (1 + r * k * V * (1 - q * q)), 1e-4); near(argmax(d => -(0.5 ** 2 * V + 2 * 0.5 * d * q * Math.sqrt(V * 2) + d * d * 2), -5, 5), -0.5 * q * Math.sqrt(V / 2), 1e-5); }
  for (const [B1, B2, m, r, V] of [[2, 1, 0.5, 1, 1], [1, 2, 0.8, 1, 0.5], [1, 1, 0.5, 2, 0]]) { const S = b => { let x = 0, y = 0; for (let i = 0; i < 300; i++) { x = b - m * y; y = -m * x; } return B1 * x + B2 * y - (x * x + 2 * m * x * y + y * y) / 2 - r / 2 * b * b * V; }; near(argmax(S, 0, 5), Math.max(0, (B1 - m * B2) / (1 + r * V * (1 - m * m))), 1e-4); }
});

test('Bổ sung: hợp đồng chung có w₁ = 0, nhóm giỏi bàng quan ở ngưỡng 1 khi q = 1/2, điểm cuối của φ đã ironing', () => {
  // Rothschild–Stiglitz: w₁ = 0, hãng không lỗ trên cả hai loại, thử mọi ν: loại L luôn thích không mua
  let best = 0; for (const nu of grid(0.001, 0.999, 500)) for (const w of grid(0, 400, 800)) { const lossH = 0.5 * 100 - 0.5 * w, lossL = 0.75 * 100 - 0.25 * w; if (nu * lossH + (1 - nu) * lossL >= 0) best = Math.max(best, 0.25 * Math.sqrt(w)); }
  assert.ok(best <= 4.3302 && best > 4.3 && best < 0.75 * Math.sqrt(100));
  // Spence: hai nhóm đông bằng nhau, lợi ích nhóm giỏi so với lương chung 1,5
  near(SP.pay([0, 1, 1, 2], 0.5)[1], 1.5); for (const y of [1.01, 1.5, 2]) assert.ok(SP.pay([0, y, 1, 2], 0.5)[1] < 1.5);
  // Loại cao nhất nhận mức hiệu quả, mọi loại khác trên 0 nhận ít hơn, cả khi phải ironing
  for (const w of [0.7, 0.85, 0.95]) { const r = SC.solve({ k: 'hazard', m: 1, w }), n = r.q.length - 1; near(r.q[n], 1, 1e-2); for (let i = 1; i < n; i++) assert.ok(r.q[i] < i / n); }
});
