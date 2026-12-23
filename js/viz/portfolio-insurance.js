// Tài sản rủi ro Z = ±1/2, P(Z = 1/2) = p. Mặc định u = ln. Phá: E Z = 0; lợi ích bậc hai với điểm bão hòa B (A tăng).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['ez', 'dara'];
export const G = 0.5, B = 10, prob = s => (s.k === 'ez' ? 0.5 : s.p);
export const best = (k, w, p) => 2 * (2 * p - 1) * (k === 'dara' ? B - w : w);
// Mức tương đương chắc chắn trừ w
export function gain(k, w, p, a) {
  const hi = w + G * a, lo = w - G * a;
  if (k === 'dara') return B - Math.sqrt(p * (B - hi) ** 2 + (1 - p) * (B - lo) ** 2) - w;
  return hi > 0 && lo > 0 ? Math.exp(p * Math.log(hi) + (1 - p) * Math.log(lo)) - w : null;
}
export const mount = simple({
  labels: { ez: { vi: 'E Z > 0 (bảo hiểm: giá trên mức công bằng)', en: 'E Z > 0 (insurance: price above fair)' }, dara: { vi: 'Aᵤ không tăng theo của cải', en: 'Aᵤ nonincreasing in wealth' } },
  init: { w: 3, p: 0.6 }, broken: { dara: { w: 3 } },
  sliders: [['w', { vi: 'Của cải w', en: 'Wealth w' }, s => `w = ${num(s.w, 1)}`, 2, 6, 0.1], ['p', { vi: 'Xác suất Z = 1/2', en: 'Probability of Z = 1/2' }, s => `P(Z = ${num(0.5, 1)}) = ${num(s.p, 2)}, E Z = ${num(s.p - 0.5, 2)}`, 0.52, 0.7, 0.01, s => s.k === 'ez']],
  say(s) {
    const p = prob(s), a = best(s.k, s.w, p), g = Math.max(0, gain(s.k, s.w, p, a)), up = best(s.k, s.w + 0.5, p) >= a - 1e-9;
    return [L(`Nắm a* = ${num(a)} đơn vị. Đáng giá thêm ${num(g, 3)} tiền chắc chắn so với không nắm.`, `Holds a* = ${num(a)} units. This is worth ${num(g, 3)} more sure money than holding none.`),
      s.k === 'ez' ? L('Rủi ro không được trả công. Đường mức tương đương chắc chắn cao nhất tại a = 0. Trong ngôn ngữ bảo hiểm: giá công bằng thì mua đủ, không giữ lại phần thiệt hại nào.', 'The risk is not rewarded. The certainty equivalent is highest at a = 0. In the language of insurance: at a fair price coverage is full and no loss is retained.') : s.k ? L('Lợi ích bậc hai có Aᵤ = 1/(10 − x), tăng theo của cải. Người giàu hơn sợ cùng một rủi ro hơn, nên nắm ít tài sản rủi ro hơn.', 'Quadratic utility has Aᵤ = 1/(10 − x), increasing in wealth. A richer person fears the same risk more and holds less of the risky asset.') : L('Tại a = 0 đường cong dốc lên: đơn vị đầu tiên luôn đáng nhận vì E Z > 0. Với lợi ích loga, tỷ trọng a*/w không đổi, nên lượng nắm giữ tăng theo của cải.', 'The curve slopes up at a = 0: the first unit is always worth taking because E Z > 0. With log utility the share a*/w is constant, so the amount held rises with wealth.'),
      [[a > 1e-9, L('Nhận một phần rủi ro: a* > 0', 'Takes some of the risk: a* > 0'), L('Không nhận chút rủi ro nào: a* = 0', 'Takes none of the risk: a* = 0')], [up, L('Người giàu hơn không nắm ít hơn', 'A richer person holds no less'), L('Người giàu hơn nắm ít hơn', 'A richer person holds less')]]];
  },
  plots: [[{ vi: 'Mức tương đương chắc chắn trừ w, theo a', en: 'Certainty equivalent minus w, against a' }, (s, F) => {
    const P = F({ x: [-2, 7], y: [-1, 0.8], sx: 1, sy: 0.4, xl: 'a' }), p = prob(s), a = best(s.k, s.w, p), pts = range(-2, 7, 360).map(x => [x, gain(s.k, s.w, p, x)]).filter(q => q[1] !== null);
    P.curve(s.k ? 'main red' : 'main', pts); P.line('dash', a, -1, a, gain(s.k, s.w, p, a)); P.dot('dot', a, gain(s.k, s.w, p, a), 6);
  }], [{ vi: 'Lượng tài sản rủi ro a* theo của cải', en: 'Holding of the risky asset a* against wealth' }, (s, F) => {
    const P = F({ x: [1.5, 6.5], y: [-0.5, 7], sx: 1, sy: 1, xl: 'w', yl: 'a*' }), p = prob(s); P.curve(s.k ? 'main red' : 'main', range(2, 6, 80).map(w => [w, best(s.k, w, p)])); P.dot('dot', s.w, best(s.k, s.w, p), 6);
  }]],
});
