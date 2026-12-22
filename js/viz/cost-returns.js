// Chi phí của một nhà máy: F + q²/2 khi hoạt động, 0 khi đóng. Mặc định F = 0; phá: F = 1/2. N nhà máy giống nhau.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['convex'];
export const fixed = k => (k ? 0.5 : 0);
export const cost = (k, q) => (q > 1e-12 ? fixed(k) + q * q / 2 : 0);
export const pmin = k => Math.sqrt(2 * fixed(k));               // giá thấp nhất để hoạt động
export const supply = (k, p) => (p >= pmin(k) ? p : 0);
// Chi phí của ngành trên mỗi nhà máy, khi sản lượng trên mỗi nhà máy là x: chọn số nhà máy m hoạt động
export function perPlant(k, N, x) { if (x <= 1e-12) return 0; let best = Infinity; for (let m = 1; m <= N; m++) best = Math.min(best, (m * fixed(k) + (N * x) ** 2 / (2 * m)) / N); return best; }
export const hull = (k, x) => (x < pmin(k) ? pmin(k) * x : cost(k, x));
export const mount = simple({
  labels: { convex: { vi: 'Công nghệ lồi', en: 'Convex technology' } }, init: { p: 1.4, N: 1 }, broken: { convex: { p: 1, N: 3 } },
  sliders: [['p', { vi: 'Giá đầu ra p', en: 'Output price p' }, s => `p = ${num(s.p, 2)}`, 0.2, 2, 0.05], ['N', { vi: 'Số nhà máy N', en: 'Number of plants N' }, s => `N = ${s.N}`, 1, 20, 1]],
  say(s) {
    const q = supply(s.k, s.p), worst = Math.max(...range(0, 1, 100).map(x => perPlant(s.k, s.N, x) - hull(s.k, x))), pi = s.p * q - cost(s.k, q);
    return [L(`Mỗi nhà máy: q = ${num(q)}, π = ${num(pi)}. Ngành: Q = ${num(s.N * q)}, π = ${num(s.N * pi)}.`, `Each plant: q = ${num(q)}, π = ${num(pi)}. Industry: Q = ${num(s.N * q)}, π = ${num(s.N * pi)}.`) + (s.k ? L(` Khoảng cách tới bao lồi: ${num(worst, 3)}.`, ` Distance to the convex hull: ${num(worst, 3)}.`) : ''),
      s.k ? L('Mỗi nhà máy tốn 0,5 để mở cửa, nên dưới giá 1 không ai sản xuất, trên giá 1 mọi nhà máy chạy ít nhất 1 đơn vị. Với nhiều nhà máy, ngành chỉnh sản lượng bằng cách mở thêm hay đóng bớt, và chi phí ngành trên mỗi nhà máy gần như lồi.', 'Each plant costs 0.5 to open, so below price 1 none produces and above it each runs at least 1 unit. With many plants the industry adjusts by opening and closing plants, and industry cost per plant is almost convex.') : L('Chi phí biên tăng từ 0. Giá bằng chi phí biên là điểm lãi nhất, và mọi nhà máy chọn cùng một điểm.', 'Marginal cost rises from 0. Price equal to marginal cost is the most profitable point, and all plants choose it.'),
      [[!s.k, L('Cung liên tục theo giá', 'Supply is continuous in price'), L('Cung của mỗi nhà máy nhảy tại p = 1', 'The supply of each plant jumps at p = 1')], [!s.k, L('p = MC luôn là lãi nhất', 'p = MC always maximizes profit'), L('p = MC có thể gây lỗ', 'p = MC may make a loss')], [true, L('Lợi nhuận ngành bằng tổng lợi nhuận', 'Industry profit equals the sum of profits'), '']]];
  },
  plots: [[{ vi: 'Chi phí biên, chi phí trung bình và cung', en: 'Marginal cost, average cost and supply' }, (s, F) => {
    const P = F({ x: [0, 2.2], y: [0, 2.2], sx: 0.5, sy: 0.5, xl: 'q', yl: 'p' }), q = supply(s.k, s.p), X = range(0.05, 2.2, 160), m = pmin(s.k);
    P.line('faint', 0, 0, 2.2, 2.2); P.curve('dash', X.map(x => [x, cost(s.k, x) / x])); P.line(s.k ? 'main red' : 'main', m, m, 2.2, 2.2); if (s.k) P.line('main red', 0, 0, 0, m); P.line('faint', 0, s.p, 2.2, s.p);
    P.text('', 2.0, 2.0, 'MC', { dx: -8, dy: -4, anchor: 'end' }); P.text('', 2.0, cost(s.k, 2) / 2, 'AC', { dy: 18, anchor: 'middle' }); P.dot(s.k ? 'dot red' : 'dot', q, s.p);
  }], [{ vi: 'Chi phí ngành trên mỗi nhà máy (đứt: bao lồi)', en: 'Industry cost per plant (dashed: convex hull)' }, (s, F) => {
    const P = F({ x: [0, 2.1], y: [0, 2.8], sx: 0.5, sy: 0.5, xl: 'Q/N', yl: 'C/N' }), X = range(0.001, 2.1, 400);
    P.curve(s.k ? 'main red' : 'main', X.map(x => [x, perPlant(s.k, s.N, x)])); P.curve('dash', X.map(x => [x, hull(s.k, x)])); P.dot('dot', supply(s.k, s.p), perPlant(s.k, s.N, supply(s.k, s.p)));
  }]],
});
