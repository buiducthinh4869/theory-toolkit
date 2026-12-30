// Sáu ngành, một loại lao động. Mỗi ngành ghép lao động (tỷ trọng 1/2) và đầu vào từ các ngành khác bằng hàm CES độ co giãn e. Giải giá, tỷ trọng doanh thu và GDP thực cho mọi cú sốc năng suất của ngành 1.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['cobb', 'efficient', 'balanced'];
export const N = 6, LAB = 0.5;
// Hàng i: ngành i mua của ai. h = 0: vòng tròn, mỗi ngành mua của ngành đứng trước. h = 1: mọi ngành mua của ngành 1.
export const weights = (n, h) => range(0, n - 1, n - 1).map(i => range(0, n - 1, n - 1).map(j => (j === (i + n - 1) % n ? 1 - h : 0) + (j === 0 ? h : 0)));
const agg = (w, p, e) => (Math.abs(e - 1) < 1e-9 ? Math.exp(w.reduce((s, x, i) => s + x * Math.log(p[i]), 0)) : w.reduce((s, x, i) => s + x * p[i] ** (1 - e), 0) ** (1 / (1 - e)));
// Lương bằng 1, L = 1. Trả về giá, tỷ trọng doanh thu theo GDP, và GDP thực. mu: tỷ số giá trên chi phí biên, chung cho mọi ngành.
export function solve({ h = 0, e = 1, mu = 1, z = 0, n = N }) {
  const W = weights(n, h), a = range(0, n - 1, n - 1).map(i => (i ? 1 : Math.exp(z))), b = Array(n).fill(1 / n), full = W.map(r => [LAB, ...r.map(x => (1 - LAB) * x)]);
  let p = Array(n).fill(1); for (let k = 0; k < 400; k++) { const q = full.map((r, i) => mu * agg(r, [1, ...p], e) / a[i]), d = Math.max(...q.map((x, i) => Math.abs(x / p[i] - 1))); p = q; if (d < 1e-12) break; }
  const P = agg(b, p, e), sh = full.map((r, i) => { const c = p[i] * a[i] / mu; return r.map((x, j) => x * ((j ? p[j - 1] : 1) / c) ** (1 - e) / mu); }), th = b.map((x, i) => x * (p[i] / P) ** (1 - e));
  let v = th; for (let k = 0; k < 200; k++) v = th.map((x, j) => x + v.reduce((s, y, i) => s + y * sh[i][j + 1], 0));
  return { p, v, Y: 1 / (v.reduce((s, y, i) => s + y * sh[i][0], 0) * P) };
}
// Chuẩn của véctơ tỷ trọng doanh thu trong nền kinh tế n ngành, A = 1: độ lệch chuẩn của ln Y chia cho của cú sốc ngành
export function norm(n, h) { let v = Array(n).fill(1 / n); for (let k = 0; k < 60; k++) { const s = v.reduce((a, b) => a + b, 0); v = v.map((_, j) => 1 / n + (1 - LAB) * ((1 - h) * v[(j + 1) % n] + (j ? 0 : h * s))); } return Math.sqrt(v.reduce((a, b) => a + b * b, 0)); }
const NS = [4, 5, 6, 8, 10, 13, 16, 20, 25, 32, 40, 50, 60, 80, 100], RING = NS.map(n => [n, norm(n, 0)]), ZS = range(-1.6, 0.8, 24);
const par = s => ({ e: s.k === 'cobb' ? s.e : 1, mu: s.k === 'efficient' ? s.mu : 1, h: s.k === 'balanced' ? s.h : 0 });
let memo = {};
const all = s => { const o = par(s), k = JSON.stringify(o); return memo.k === k ? memo.v : (memo = { k, v: { S: ZS.map(z => [z, solve({ ...o, z })]), B: solve(o), up: solve({ ...o, z: 1e-4 }), dn: solve({ ...o, z: -1e-4 }), V: NS.map(n => [n, norm(n, o.h)]) } }).v; };
export const mount = simple({
  labels: { cobb: { vi: 'Công nghệ Cobb–Douglas', en: 'Cobb–Douglas technology' }, efficient: { vi: 'Giá bằng chi phí biên', en: 'Price equals marginal cost' }, balanced: { vi: 'Không có ngành trung tâm', en: 'No central sector' } },
  init: { z: -1, e: 0.4, mu: 1.4, h: 0.8 }, broken: { cobb: {}, efficient: {}, balanced: {} },
  sliders: [['z', { vi: 'Cú sốc năng suất của ngành 1', en: 'Productivity shock to sector 1' }, s => L(`Cú sốc ln A₁ = ${num(s.z, 1)}`, `Shock ln A₁ = ${num(s.z, 1)}`), -1.6, 0.8, 0.1],
    ['e', { vi: 'Độ co giãn thay thế', en: 'Elasticity of substitution' }, s => L(`Độ co giãn ${num(s.e, 1)}`, `Elasticity ${num(s.e, 1)}`), 0.2, 0.8, 0.1, s => s.k !== 'cobb'],
    ['mu', { vi: 'Giá trên chi phí biên', en: 'Price over marginal cost' }, s => L(`Giá / chi phí biên ${num(s.mu, 2)}`, `Price / marginal cost ${num(s.mu, 2)}`), 1.1, 1.8, 0.05, s => s.k !== 'efficient'],
    ['h', { vi: 'Phần đầu vào mua của ngành 1', en: 'Share of inputs bought from sector 1' }, s => L(`Mua của ngành 1: ${num(100 * s.h, 0)}%`, `Bought from sector 1: ${num(100 * s.h, 0)}%`), 0.2, 1, 0.1, s => s.k !== 'balanced']],
  say(s) {
    const { B, up, dn } = all(s), C = solve({ ...par(s), z: s.z }), v = B.v[0], sl = (Math.log(up.Y) - Math.log(dn.Y)) / 2e-4, g = Math.log(C.Y / B.Y), pc = x => `${num(100 * (Math.exp(x) - 1), 1)}%`, vol = s.k === 'balanced';
    return [L(`Tỷ trọng doanh thu của ngành 1: ${num(v, 3)}. Tác động biên lên ln Y: ${num(sl, 3)}. Với cú sốc này GDP thực đổi ${pc(g)}; quy tắc Hulten báo ${pc(v * s.z)}.`, `Sales share of sector 1: ${num(v, 3)}. Marginal effect on ln Y: ${num(sl, 3)}. With this shock real GDP changes by ${pc(g)}; Hulten's rule says ${pc(v * s.z)}.`),
      s.k === 'cobb' ? L('Các đầu vào khó thay thế nhau. Khi năng suất của ngành 1 giảm, tỷ trọng doanh thu của nó tăng, nên mỗi phần giảm tiếp theo gây hại nhiều hơn phần trước. Cú sốc tốt thì ngược lại.', 'Inputs are hard to replace. When sector 1 becomes less productive its sales share rises, so each further fall does more harm than the one before. For good shocks the opposite holds.')
        : s.k === 'efficient' ? L('Giá cao hơn chi phí biên ở mỗi khâu, nên doanh thu bán cho ngành khác nhỏ hơn phần đóng góp thật vào chi phí. Tỷ trọng doanh thu đo thiếu tác động của ngành.', 'Price exceeds marginal cost at each stage, so sales to other sectors are smaller than the true contribution to cost. The sales share understates the effect of a sector.')
          : vol ? L('Ngành 1 bán cho mọi ngành. Dù thêm bao nhiêu ngành, tỷ trọng của nó không về 0, nên cú sốc riêng của nó không bị trung bình hóa. Quy tắc Hulten vẫn đúng: chính tỷ trọng doanh thu lớn làm tác động lớn.', 'Sector 1 sells to everyone. However many sectors are added, its share does not go to 0, so its own shocks do not average out. Hulten\'s rule still holds: the effect is large because the sales share is large.')
            : L('Mỗi ngành mua của ngành đứng trước. Mọi ngành có cùng tỷ trọng doanh thu, tỷ trọng này không đổi theo cú sốc, và nó đúng bằng độ dốc của ln Y.', 'Each sector buys from the one before it. All sectors have the same sales share, the share does not change with the shock, and it is exactly the slope of ln Y.'),
      [[Math.abs(sl - v) < 1e-5, L('Tác động biên bằng tỷ trọng doanh thu', 'The marginal effect equals the sales share'), L('Tác động biên khác tỷ trọng doanh thu', 'The marginal effect differs from the sales share')],
        [Math.abs(all(s).S[0][1].v[0] - v) < 1e-6, L('Tỷ trọng doanh thu không đổi, ln Y tuyến tính', 'The sales share is constant and ln Y is linear'), L('Tỷ trọng doanh thu đổi, quy tắc tuyến tính sai với cú sốc lớn', 'The sales share moves and the linear rule fails for large shocks')],
        [!vol, L('Biến động tổng hợp giảm theo 1/√n', 'Aggregate volatility falls as 1/√n'), L('Biến động tổng hợp không về 0 khi n tăng', 'Aggregate volatility does not vanish as n grows')]]];
  },
  plots: [[{ vi: 'Ai bán cho ai (cỡ: tỷ trọng doanh thu sau cú sốc)', en: 'Who sells to whom (size: sales share after the shock)' }, (s, F) => {
    const P = F({ x: [0.01, 1], y: [0.01, 1], sx: 9, sy: 9, left: 6 }), o = par(s), v = solve({ ...o, z: s.z }).v, W = weights(N, o.h), c = range(0, N - 1, N - 1).map(i => { const t = Math.PI / 2 - 2 * Math.PI * i / N; return [0.5 + 0.32 * Math.cos(t), 0.47 + 0.31 * Math.sin(t)]; }), R = v.map(x => 25 * Math.sqrt(x));
    W.forEach((r, i) => r.forEach((w, j) => { if (w < 0.05 || i === j) return; const [x1, y1, x2, y2] = [P.X(c[j][0]), P.Y(c[j][1]), P.X(c[i][0]), P.Y(c[i][1])], d = Math.hypot(x2 - x1, y2 - y1), a = (R[j] + 3) / d, b = 1 - (R[i] + 4) / d; P.arrow(w > 0.45 ? 'main' : 'faint', P.X.invert(x1 + a * (x2 - x1)), P.Y.invert(y1 + a * (y2 - y1)), P.X.invert(x1 + b * (x2 - x1)), P.Y.invert(y1 + b * (y2 - y1))); }));
    c.forEach(([x, y], i) => { P.dot(i ? 'hole' : s.k ? 'dot red' : 'dot', x, y, R[i]); const u = [x - 0.5, y - 0.5], q = i % 3 === 0; P.text('', x, y, `${i + 1}: ${num(v[i], 2)}`, q ? { anchor: 'middle', dy: i ? R[i] + 17 : -R[i] - 6 } : { anchor: u[0] > 0 ? 'start' : 'end', dx: Math.sign(u[0]) * (R[i] + 6), dy: 4 }); });
  }], [{ vi: 'GDP thực theo cú sốc của ngành 1 (đứt: quy tắc Hulten)', en: 'Real GDP against the shock to sector 1 (dashed: Hulten\'s rule)' }, (s, F) => {
    const { S, B } = all(s), y = s.k === 'balanced' ? [-2, 1] : [-1.2, 0.6], P = F({ x: [-1.65, 1], y, sx: 0.5, sy: s.k === 'balanced' ? 0.5 : 0.3, xl: 'ln A₁', yl: 'ln Y' }), f = Y => Math.log(Y / B.Y), C = solve({ ...par(s), z: s.z });
    P.curve(s.k === 'cobb' || s.k === 'efficient' ? 'main red' : 'main', S.map(([z, r]) => [z, f(r.Y)])); P.line('dash', -1.65, -1.65 * B.v[0], 0.85, 0.85 * B.v[0]); P.dot(s.k === 'cobb' || s.k === 'efficient' ? 'dot red' : 'dot', s.z, f(C.Y), 5); P.dot('hole', s.z, B.v[0] * s.z, 4);
  }], [{ vi: 'Tỷ trọng doanh thu của ngành 1 theo cú sốc', en: 'Sales share of sector 1 against the shock' }, (s, F) => {
    const { S } = all(s), P = F({ x: [-1.65, 1], y: s.k === 'balanced' ? [0, 1.4] : [0, 0.8], sx: 0.5, sy: 0.2, xl: 'ln A₁' }); P.curve(s.k === 'cobb' ? 'main red' : 'main', S.map(([z, r]) => [z, r.v[0]])); P.dot(s.k === 'cobb' ? 'dot red' : 'dot', s.z, solve({ ...par(s), z: s.z }).v[0], 5);
  }], [{ vi: 'Biến động của ln Y theo số ngành (cú sốc riêng có độ lệch chuẩn 1)', en: 'Volatility of ln Y by number of sectors (own shocks have std. dev. 1)' }, (s, F) => {
    const P = F({ x: [0, 115], y: [0, 1.4], sx: 25, sy: 0.2, xl: 'n' }); P.curve('faint', RING); P.curve(s.k === 'balanced' ? 'main red' : 'main', all(s).V); P.dot(s.k === 'balanced' ? 'dot red' : 'dot', N, norm(N, par(s).h), 5); P.text('', 52, norm(52, 0), '2/√n', { dy: -9 });
  }]],
});
