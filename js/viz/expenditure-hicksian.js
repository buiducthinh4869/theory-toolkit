// Tối thiểu chi phí với u = √(x1 x2), p2 = 1, và e lõm theo p1. Phá: u nhảy cóc; u bị chặn (bão hòa).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['cont', 'lns'];
// Lợi ích theo chỉ số c = √(x1 x2)
export const util = (k, c) => (k === 'cont' ? (c < 1 ? c : c + 1) : k ? Math.min(c, 1) : c);
export const need = (k, U) => (k === 'cont' && U > 1 ? Math.max(1, U - 1) : U);     // chỉ số nhỏ nhất đạt mức U
export const e = (k, p, U) => 2 * need(k, U) * Math.sqrt(p);
export const v = (k, p, w) => util(k, w / (2 * Math.sqrt(p)));
const level = s => (s.k === 'lns' ? v('lns', s.p, s.w) : s.U);
export const mount = simple({
  labels: { cont: { vi: 'u liên tục', en: 'u is continuous' }, lns: { vi: 'Không bão hòa địa phương', en: 'Local nonsatiation' } },
  init: { p: 1, U: 1.5, w: 4 },
  sliders: [['p', { vi: 'Giá p₁', en: 'Price p₁' }, s => `p₁ = ${num(s.p, 2)}`, 0.25, 4, 0.05], ['U', { vi: 'Mức lợi ích cần đạt', en: 'Target utility' }, s => `ū = ${num(s.U, 1)}`, 0.5, 2.5, 0.1, s => s.k === 'lns'], ['w', { vi: 'Thu nhập w', en: 'Income w' }, s => `w = ${num(s.w, 1)}`, 1, 6, 0.5, s => s.k !== 'lns']],
  say(s) {
    const U = level(s), E = e(s.k, s.p, U), back = v(s.k, s.p, E), w = s.k === 'lns' ? s.w : E, same = Math.abs(back - U) < 1e-9, spent = Math.abs(E - w) < 1e-9;
    return [s.k === 'lns' ? `v(p, w) = ${num(U)}, e(p, v) = ${num(E)}, w = ${num(w)}.` : `e(p, ū) = ${num(E)}, v(p, e) = ${num(back)}, ū = ${num(U)}.`,
      s.k === 'cont' ? L('Lợi ích nhảy từ gần 1 lên 2 khi chỉ số tiêu dùng chạm 1. Muốn đạt một mức nằm trong khoảng nhảy, phải trả tiền cho mức 2.', 'Utility jumps from just below 1 to 2 when the consumption index reaches 1. A target inside the jump costs as much as utility 2.') : s.k ? L('Lợi ích bị chặn ở 1. Với thu nhập cao, người đó đạt mức cao nhất mà vẫn còn cách rẻ hơn để sống như vậy.', 'Utility is capped at 1. With high income the person reaches the cap, and there is a cheaper way to live equally well.') : L('Giữ nguyên rổ hiện tại, chi phí đi theo đường thẳng nét đứt. Được đổi rổ thì chi phí nằm dưới đường đó, nên e lõm.', 'If the current bundle is kept, cost follows the dashed line. If it can change, cost lies below that line, so e is concave.'),
      [[true, L('e lõm theo giá', 'e is concave in the price'), ''], [same, L('Đi rồi về: v(p, e(p, ū)) = ū', 'Round trip: v(p, e(p, ū)) = ū'), L('v(p, e(p, ū)) > ū: thừa lợi ích', 'v(p, e(p, ū)) > ū: excess utility')], [spent, L('Đi rồi về: e(p, v(p, w)) = w', 'Round trip: e(p, v(p, w)) = w'), L('e(p, v(p, w)) < w: thừa tiền', 'e(p, v(p, w)) < w: wasted money')]]];
  },
  plots: [[{ vi: 'Rổ rẻ nhất đạt mức lợi ích', en: 'The cheapest bundle reaching the utility level' }, (s, F) => {
    const P = F({ x: [0, 6.2], y: [0, 6.2], sx: 1, sy: 1, xl: 'x₁', yl: 'x₂' }), c = need(s.k, level(s)), E = 2 * c * Math.sqrt(s.p), X = range(c * c / 6.2, 6.2, 200);
    P.poly([...X.map(x => [x, c * c / x]), [6.2, 6.2]]); P.curve('main', X.map(x => [x, c * c / x])); P.line('dash', 0, E, E / s.p, 0);
    if (s.k === 'lns' && s.w > E + 1e-9) { P.line('main red', 0, s.w, s.w / s.p, 0); P.dot('dot red', s.w / (2 * s.p), s.w / 2); P.text('', s.w / (2 * s.p), s.w / 2, L('cũng tối đa u', 'also maximizes u'), { dx: 9, dy: -4 }); }
    P.dot('dot', c / Math.sqrt(s.p), c * Math.sqrt(s.p));
  }], [{ vi: 'e theo p₁, và chi phí của rổ cố định (nét đứt)', en: 'e against p₁, and the cost of a fixed bundle (dashed)' }, (s, F) => {
    const U = level(s), P = F({ x: [0, 4.1], y: [0, 10], sx: 1, sy: 2, xl: 'p₁', yl: 'e' }), c = need(s.k, U), h = [c / Math.sqrt(s.p), c * Math.sqrt(s.p)];
    P.line('dash', 0, h[1], 4.1, 4.1 * h[0] + h[1]); P.curve('main', range(0, 4.1, 200).map(p => [p, e(s.k, p, U)])); if (s.k === 'cont' && c > U - 1 + 1e-9 && U > 1) P.curve('faint', range(0, 4.1, 200).map(p => [p, 2 * U * Math.sqrt(p)])); if (s.k === 'lns') P.line('main red', 0, s.w, 4.1, s.w);
    P.dot('dot', s.p, e(s.k, s.p, U));
  }]],
});
