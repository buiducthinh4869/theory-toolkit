// Xₙ = nᵖ·1{U < 1/n}: hội tụ về 0 tại mọi điểm, còn E Xₙ = nᵖ⁻¹.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['dom', 'nonneg'];
export const mean = (n, p, sign = 1) => sign * n ** (p - 1);
export const mount = simple({
  labels: { dom: { vi: 'Có Y khả tích chặn trội', en: 'An integrable Y dominates' }, nonneg: { vi: 'Xₙ ≥ 0', en: 'Xₙ ≥ 0' } },
  init: { n: 4, p: 0.5, sg: 1 }, broken: { dom: { p: 1 }, nonneg: { p: 1, sg: -1 } },
  sliders: [['n', { vi: 'Chỉ số n', en: 'Index n' }, s => `n = ${s.n}`, 1, 40, 1]],
  say: s => [`E Xₙ = ${num(mean(s.n, s.p, s.sg), 3)}. ${L('Giới hạn từng điểm: 0', 'Pointwise limit: 0')}.`,
    s.sg < 0 ? L('Khối lượng âm chạy ra vô cùng: kỳ vọng của giới hạn là 0, lớn hơn giới hạn của kỳ vọng, là −1. Dãy này cũng không có cận khả tích nào, vì có cận thì Fatou vẫn đúng.', 'Negative mass escapes: the expectation of the limit is 0, above the limit of the expectations, which is −1. This sequence has no integrable bound either: with one, Fatou would still hold.') : s.k ? L('Cột hẹp dần nhưng cao dần đúng tỷ lệ, diện tích luôn bằng 1. Cận nhỏ nhất, cỡ 1/u, có tích phân vô hạn.', 'The column narrows and rises in proportion, so its area stays 1. The smallest bound, of order 1/u, has infinite integral.') : L('Cột cao √n nằm dưới đường cong u^(−1/2), có tích phân 2. Diện tích 1/√n về 0.', 'The column of height √n stays under the curve u^(−1/2), whose integral is 2. Its area 1/√n goes to 0.'),
    [[s.p < 1, L('E Xₙ → E(lim Xₙ)', 'E Xₙ → E(lim Xₙ)'), L('E Xₙ không tới E(lim Xₙ)', 'E Xₙ does not tend to E(lim Xₙ)')], [s.sg > 0, L('Fatou: E(lim inf Xₙ) ≤ lim inf E Xₙ', 'Fatou: E(lim inf Xₙ) ≤ lim inf E Xₙ'), L('Bất đẳng thức Fatou đảo chiều', "Fatou's inequality is reversed")]]],
  plots: [[{ vi: 'Xₙ theo u và cận Y', en: 'Xₙ against u and the bound Y' }, (s, F) => {
    const y = s.sg < 0 ? [-10, 1] : [0, 10], P = F({ x: [0, 1], y, sx: 0.5, sy: 2, xl: 'u' }), h = s.sg * s.n ** s.p, c = s.k ? 'main red' : 'main', H = Math.max(y[0], Math.min(y[1], h)); P.poly([[0, 0], [0, H], [1 / s.n, H], [1 / s.n, 0]]); P.curve(c, [[0, H], [1 / s.n, H], [1 / s.n, 0], [1, 0]]);
    P.curve('dash', range(0.011, 1, 300).map(u => [u, s.sg * u ** -s.p]).filter(v => v[1] <= 10 && v[1] >= -10));
  }], [{ vi: 'E Xₙ theo n', en: 'E Xₙ against n' }, (s, F) => { const P = F({ x: [0, 40], y: s.sg < 0 ? [-1.2, 0.4] : [0, 1.2], sx: 10, sy: 0.5, xl: 'n' }); P.curve(s.k ? 'main red' : 'main', range(1, 40, 39).map(n => [n, mean(n, s.p, s.sg)])); P.dot('dot', s.n, mean(s.n, s.p, s.sg)); }]],
});
