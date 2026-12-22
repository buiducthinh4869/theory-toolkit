// p1 đổi từ 1 sang p, p2 = 1, W = 5,5. A → B: đổi giá và bù đủ tiền mua rổ cũ. B → C: rút tiền bù. Phá: cầu tùy ý; hàng cấp thấp (Giffen).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['rational', 'normal'];
export const W = 5.5;
export const x1 = (k, p, w) => (k === 'rational' ? w * p / (p * p + 1) : k ? 2 + (5 - w) / p : w / (2 * p));
export const steps = (k, p) => { const a = x1(k, 1, W), wc = W + (p - 1) * a; return { a, b: x1(k, p, wc), c: x1(k, p, W), wc }; };
export const S11 = (k, p, w, d = 1e-5) => (x1(k, p + d, w) - x1(k, p - d, w)) / (2 * d) + x1(k, p, w) * (x1(k, p, w + d) - x1(k, p, w - d)) / (2 * d);
export const mount = simple({
  labels: { rational: { vi: 'Cầu đến từ tối đa lợi ích', en: 'Demand comes from utility maximization' }, normal: { vi: 'Hàng 1 là hàng thường', en: 'Good 1 is normal' } },
  init: { p: 1.6 },
  sliders: [['p', { vi: 'Giá mới p₁', en: 'New price p₁' }, s => L(`Giá p₁ từ 1 thành ${num(s.p, 2)}`, `Price p₁ from 1 to ${num(s.p, 2)}`), 1.05, 1.9, 0.05]],
  say(s) {
    const { a, b, c } = steps(s.k, s.p), d = s.p - 1, S = S11(s.k, 1, W), sub = d * (b - a) <= 1e-9, tot = d * (c - a) <= 1e-9;
    return [L(`Thay thế: ${num(b - a)}. Thu nhập: ${num(c - b)}. Tổng: ${num(c - a)}. S₁₁ tại giá đầu: ${num(S)}.`, `Substitution: ${num(b - a)}. Income: ${num(c - b)}. Total: ${num(c - a)}. S₁₁ at the initial price: ${num(S)}.`),
      s.k === 'rational' ? L('Quy tắc này tiêu hết tiền và không đổi khi nhân mọi giá với một số, nhưng sau khi được bù, người đó vẫn mua nhiều hàng đắt lên. Không sở thích nào làm vậy.', 'This rule spends all income and ignores proportional price changes, yet after compensation the person buys more of the good that became dearer. No preference does that.') : s.k ? L('Hàng 1 là hàng cấp thấp. Giá tăng làm người đó nghèo đi, và nghèo đi thì mua nhiều hàng 1 hơn. Phần này lớn hơn phần thay thế.', 'Good 1 is inferior. The higher price makes the person poorer, and a poorer person buys more of good 1. This part outweighs substitution.') : L('Hai hiệu ứng cùng chiều: được bù thì đã mua ít hàng đắt lên, nghèo đi thì mua ít hơn nữa.', 'Both effects have the same direction: compensation leaves less of the dearer good, and lower real income reduces it further.'),
      [[sub, L('Hiệu ứng thay thế ngược chiều giá', 'The substitution effect opposes the price'), L('Hiệu ứng thay thế cùng chiều giá', 'The substitution effect follows the price')], [tot, L('Cầu Marshall ngược chiều giá', 'Marshallian demand opposes the price'), L('Cầu Marshall cùng chiều giá', 'Marshallian demand follows the price')]]];
  },
  plots: [[{ vi: 'A: giá cũ. B: giá mới, bù đủ mua rổ A. C: giá mới', en: 'A: old price. B: new price, A still affordable. C: new price' }, (s, F) => {
    const P = F({ x: [0, 6.2], y: [0, 6.2], sx: 1, sy: 1, xl: 'x₁', yl: 'x₂' }), { a, b, c, wc } = steps(s.k, s.p), pt = (x, p, w) => [x, w - p * x];
    P.line('faint', 0, W, W, 0); P.line('dash', 0, wc, wc / s.p, 0); P.line('main', 0, W, W / s.p, 0);
    [[pt(a, 1, W), 'A', 'hole'], [pt(b, s.p, wc), 'B', 'dot'], [pt(c, s.p, W), 'C', s.k ? 'dot red' : 'dot']].forEach(([q, n, cls], i) => { P.dot(cls, ...q, 5); P.text('', ...q, n, { dx: 9, dy: i === 2 ? 12 : -6 }); });
  }], [{ vi: 'Cầu hàng 1: Marshall (liền) và có bù (đứt)', en: 'Demand for good 1: Marshallian (solid), compensated (dashed)' }, (s, F) => {
    const y = s.k === 'normal' ? [1, 2.2] : [0, 5], P = F({ x: [0.5, 2], y, sx: 0.5, sy: s.k === 'normal' ? 0.5 : 1, xl: 'p₁', yl: 'x₁' }), X = range(0.55, 1.95, 140), { a, b, c } = steps(s.k, s.p);
    P.curve('dash', X.map(p => [p, steps(s.k, p).b])); P.curve(s.k ? 'main red' : 'main', X.map(p => [p, x1(s.k, p, W)])); P.dot('hole', 1, a, 5); P.dot('dot', s.p, b, 5); P.dot(s.k ? 'dot red' : 'dot', s.p, c, 5);
  }]],
});
