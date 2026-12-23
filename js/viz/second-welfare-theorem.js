// Hộp Edgeworth 2 × 2. Mặc định: u1 = u2 = √(xy), phân bổ (t, t). convex: u1 = x² + y², phân bổ (0; 1,5). cheaper: u1 = √x + y, u2 = x, phân bổ (0, 2).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['convex', 'cheaper'];
export const econ = (k, t) => k === 'convex' ? { u: [(x, y) => x * x + y * y, (x, y) => Math.sqrt(x * y)], a: [0, 1.5] } : k === 'cheaper' ? { u: [(x, y) => Math.sqrt(x) + y, x => x], a: [0, 2] } : { u: [(x, y) => Math.sqrt(x * y), (x, y) => Math.sqrt(x * y)], a: [t, t] };
// Giá (q, 1 − q): chi phí nhỏ nhất của giỏ tốt bằng phân bổ, trừ của cải của người đó. Công thức đóng cho từng nền kinh tế.
export function gaps(k, t, q) {
  const r = 1 - q;
  if (k === 'convex') return [1.5 * (Math.min(q, r) - r), 2 * Math.sqrt(q * r) - 2 * q - r / 2];
  if (k === 'cheaper') return [r > 4 * q ? 4 * q - 2 * r : q ? -r * r / (4 * q) : 0, 0];
  return [t, 2 - t].map(v => v * (2 * Math.sqrt(q * r) - 1));
}
// Tựa cân bằng: không giỏ tốt hơn nào rẻ hơn chặt. Cân bằng: thêm nữa, không hàng nào miễn phí mà người đó còn muốn.
export function test(k, t, q) {
  const quasi = gaps(k, t, q).every(g => g > -1e-9), free = k === 'cheaper' ? q > 1 - 1e-9 || q < 1e-9 : q * (1 - q) < 1e-9;
  return { quasi, eq: quasi && !free };
}
export const best = k => { const all = range(0, 1, 1000).map(q => test(k, 1, q)); return { quasi: all.some(r => r.quasi), eq: all.some(r => r.eq) }; };
const memo = {};
export const mount = simple({
  labels: { convex: { vi: 'Sở thích lồi', en: 'Convex preferences' }, cheaper: { vi: 'Có điểm rẻ hơn', en: 'A cheaper point' } }, init: { t: 1, q: 0.7 }, broken: { convex: { q: 0.2 }, cheaper: { q: 1 } },
  sliders: [['t', { vi: 'Phần của người 1', en: 'Share of person 1' }, s => L(`Người 1 nhận (${num(s.t, 2)}; ${num(s.t, 2)})`, `Person 1 gets (${num(s.t, 2)}, ${num(s.t, 2)})`), 0.25, 1.75, 0.25, s => s.k], ['q', { vi: 'Giá hàng 1, với tổng hai giá bằng 1', en: 'Price of good 1, prices sum to 1' }, s => L(`Thử giá (${num(s.q, 2)}; ${num(1 - s.q, 2)})`, `Try prices (${num(s.q, 2)}, ${num(1 - s.q, 2)})`), 0, 1, 0.05]],
  say(s) {
    const { a } = econ(s.k, s.t), r = test(s.k, s.t, s.q), b = memo[s.k] ??= best(s.k), w = s.q * a[0] + (1 - s.q) * a[1];
    return [L(`Phân bổ hiệu quả: người 1 (${num(a[0], 2)}; ${num(a[1], 2)}), người 2 (${num(2 - a[0], 2)}; ${num(2 - a[1], 2)}). Của cải của người 1 ở giá này: ${num(w, 2)}.`, `Efficient allocation: person 1 (${num(a[0], 2)}, ${num(a[1], 2)}), person 2 (${num(2 - a[0], 2)}, ${num(2 - a[1], 2)}). Wealth of person 1 at this price: ${num(w, 2)}.`),
      s.k === 'convex' ? L('Người 1 thích dồn hết vào một hàng. Giá làm người 2 hài lòng, (0,2; 0,8), lại khiến người 1 muốn đổi hết sang hàng 1.', 'Person 1 likes to put everything into one good. The price that suits person 2, (0.2, 0.8), makes person 1 want to switch entirely to good 1.')
        : s.k === 'cheaper' ? L('Chỉ giá (1; 0) đỡ được phân bổ. Ở giá đó người 1 có của cải bằng 0 mà hàng 2 miễn phí: giỏ tốt hơn không rẻ hơn, nhưng cũng không đắt hơn.', 'Only the price (1, 0) supports the allocation. At that price person 1 has wealth 0 and good 2 is free: better bundles are not cheaper, but not more expensive either.')
          : r.eq ? L('Ở giá này không ai muốn đổi. Phân bổ là cân bằng sau khi chia lại của cải.', 'At this price nobody wants to trade. The allocation is an equilibrium after wealth is redistributed.') : L('Ở giá này có người muốn đổi. Thử (0,5; 0,5): hai hàng có vai trò như nhau.', 'At this price someone wants to trade. Try (0.5, 0.5): the two goods play the same role.'),
      [[b.quasi, L('Có giá đỡ phân bổ này (tựa cân bằng)', 'Some price supports it (quasi-equilibrium)'), L('Không giá nào đỡ được phân bổ này', 'No price supports this allocation')], [b.eq, L('Có giá làm nó thành cân bằng', 'Some price makes it an equilibrium'), L('Không giá nào làm nó thành cân bằng', 'No price makes it an equilibrium')]]];
  },
  plots: [[{ vi: 'Hộp Edgeworth: hai đường bàng quan và đường giá đang thử (đứt)', en: 'Edgeworth box: two indifference curves and the trial price line (dashed)' }, (s, F) => {
    const P = F({ x: [0, 2.05], y: [0, 2.3], sx: 0.5, sy: 0.5, xl: L('hàng 1 của người 1', 'good 1 of person 1'), yl: L('hàng 2 của người 1', 'good 2 of person 1') }), { a } = econ(s.k, s.t), X = range(0, 2, 200), t = s.t, inn = c => c.filter(([, y]) => y >= 0 && y <= 2.001);
    P.curve('faint', [[0, 2], [2, 2], [2, 0]]);
    const c1 = s.k === 'convex' ? X.filter(x => x <= 1.5).map(x => [x, Math.sqrt(2.25 - x * x)]) : s.k === 'cheaper' ? X.map(x => [x, 2 - Math.sqrt(x)]) : X.slice(1).map(x => [x, t * t / x]);
    P.curve('main', inn(c1));
    if (s.k === 'cheaper') P.curve('main red', [[0, 0], [0, 2]]); else { const v = s.k ? 1 : (2 - t) ** 2; P.curve(s.k ? 'main red' : 'main', inn(X.slice(0, -1).map(x => [x, 2 - v / (2 - x)]))); }
    const w = s.q * a[0] + (1 - s.q) * a[1]; if (s.q < 0.999) P.curve('dash', X.map(x => [x, (w - s.q * x) / (1 - s.q)]).filter(([, y]) => y >= 0 && y <= 2)); else P.curve('dash', [[a[0], 0], [a[0], 2]]);
    P.dot('dot', a[0], a[1], 5);
  }], [{ vi: 'Giỏ rẻ nhất tốt bằng phân bổ, trừ của cải (0: đỡ được)', en: 'Cheapest equally good bundle minus wealth (0: supported)' }, (s, F) => {
    const P = F({ x: [0, 1.02], y: [-2.1, 0.4], sx: 0.25, sy: 0.5, xl: L('giá hàng 1', 'price of good 1') }), Q = range(0, 1, 200);
    P.line('faint', 0, 0, 1.02, 0);
    [0, 1].forEach(i => { P.curve(i ? 'dash' : 'main', Q.map(q => [q, gaps(s.k, s.t, q)[i]])); P.dot(i ? 'hole' : 'dot', s.q, gaps(s.k, s.t, s.q)[i], i ? 6 : 4); });
    P.text('', 0.03, -1.95, L('liền: người 1, đứt: người 2', 'solid: person 1, dashed: person 2'), { dy: 0 });
  }]],
});
