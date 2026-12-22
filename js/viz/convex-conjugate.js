// Chi phí f(x), lợi nhuận f*(p) và hàm khôi phục f**. Phá tính lồi: chi phí biên giảm lúc đầu.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['convex'];
export const P0 = 0.95;   // chi phí trung bình nhỏ nhất của hàm không lồi, đạt tại x = 1,5
export const cost = (bad, x) => (bad ? x ** 3 - 3 * x * x + 3.2 * x : 0.6 * x * x);
export const supply = (bad, p) => (bad ? (p < P0 ? 0 : 1 + Math.sqrt((p - 0.2) / 3)) : p / 1.2);
export const profit = (bad, p) => { const x = supply(bad, p); return p * x - cost(bad, x); };
export const hull = (bad, x) => (bad && x < 1.5 ? P0 * x : cost(bad, x));
export const mount = simple({
  labels: { convex: { vi: 'f lồi', en: 'f is convex' } }, init: { p: 1.5 }, broken: { convex: { p: 1 } },
  sliders: [['p', { vi: 'Giá p', en: 'Price p' }, s => `p = ${num(s.p, 2)}`, 0, 2.5, 0.05]],
  say(s) {
    const x = supply(s.k, s.p), v = profit(s.k, s.p);
    return [`x(p) = ${num(x, 3)}, f*(p) = ${num(v, 3)}.`, s.k ? L('Tại p = 0,95 sản lượng nhảy từ 0 lên 1,5. Không mức giá nào làm lộ phần chi phí ở giữa, nên f** thay nó bằng đoạn thẳng.', 'At p = 0.95 output jumps from 0 to 1.5. No price reveals the cost in between, so f** replaces it by a segment.') : L('Mỗi mức giá là độ dốc của một tiếp tuyến. Tung độ gốc của tiếp tuyến là −f*(p), và độ dốc của f* là sản lượng.', 'Each price is the slope of a tangent. The tangent meets the vertical axis at −f*(p), and the slope of f* is output.'),
      [[!s.k, 'f** = f', L('f** < f trên (0; 1,5)', 'f** < f on (0, 1.5)')], [!s.k, L('f* khả vi, đạo hàm là x(p)', 'f* is differentiable with derivative x(p)'), L('f* gãy tại p = 0,95', 'f* has a kink at p = 0.95')]]];
  },
  plots: [[{ vi: 'Chi phí f(x) và tiếp tuyến độ dốc p (nét mảnh: f**)', en: 'Cost f(x) and the tangent of slope p (thin: f**)' }, (s, F) => {
    const P = F({ x: [0, 2.2], y: [-2, 4], sx: 1, sy: 1, xl: 'x' }), X = range(0, 2.2, 110), v = profit(s.k, s.p), x = supply(s.k, s.p);
    P.curve('faint', X.map(q => [q, hull(s.k, q)])); P.curve(s.k ? 'main red' : 'main', X.map(q => [q, cost(s.k, q)])); P.line('dash', 0, -v, 2.2, 2.2 * s.p - v); P.dot('dot', x, cost(s.k, x)); P.dot('hole', 0, -v, 5);
  }], [{ vi: 'Lợi nhuận f*(p)', en: 'Profit f*(p)' }, (s, F) => { const P = F({ x: [0, 2.5], y: [-0.5, 3], sx: 0.5, sy: 1, xl: 'p' }), v = profit(s.k, s.p), x = supply(s.k, s.p); P.curve(s.k ? 'main red' : 'main', range(0, 2.5, 250).map(p => [p, profit(s.k, p)])); P.line('dash', s.p - 0.6, v - 0.6 * x, s.p + 0.6, v + 0.6 * x); P.dot('dot', s.p, v); }]],
});
