// Một đề nghị thay đổi quanh cân bằng: chuyển τ đơn vị, đổi lấy r đơn vị tiền. Lợi ích thêm của hai bên. Mỗi điều kiện bị phá là một nền kinh tế.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['lns', 'ext', 'infinite'];
const B = x => 4 * x - x * x;
// [bên cho, bên nhận]. Mặc định và ext: hàng x và tiền, mỗi người có 1 đơn vị x. lns: người cho bàng quan với mọi thứ. infinite: mỗi người trẻ chuyển τ cho người già.
export const gains = (k, tau, r) => k === 'infinite' ? [Math.log(3 - tau) + Math.log(1 + tau) - Math.log(3), Math.log(1 + tau)]
  : k === 'lns' ? [0, B(1 + tau) - B(1) - r] : [B(1 - tau) - B(1) + r, B(1 + tau) - B(1) - r + (k === 'ext' ? 2 * tau : 0)];
export const improves = g => Math.min(...g) >= -1e-9 && Math.max(...g) > 1e-9;
export const possible = k => range(0, 1, 50).some(t => range(0, 3, 300).some(r => improves(gains(k, t, r))));
export const mount = simple({
  labels: { lns: { vi: 'Không bão hòa địa phương', en: 'Local nonsatiation' }, ext: { vi: 'Không có ngoại ứng', en: 'No externalities' }, infinite: { vi: 'Tổng giá trị hữu hạn', en: 'Finite total value' } },
  init: { t: 0.5, r: 1.2 }, broken: { lns: { r: 0 }, ext: { r: 1.5 }, infinite: { t: 1, r: 0 } },
  sliders: [['t', { vi: 'Lượng chuyển', en: 'Amount moved' }, s => L(`Lượng chuyển ${num(s.t, 2)}`, `Amount moved ${num(s.t, 2)}`), 0.05, 1, 0.05], ['r', { vi: 'Tiền trả lại', en: 'Money paid back' }, s => L(`Tiền trả lại ${num(s.r, 2)}`, `Money paid back ${num(s.r, 2)}`), 0, 3, 0.05, s => s.k === 'infinite' || s.k === 'lns']],
  say(s) {
    const g = gains(s.k, s.t, s.r), bad = possible(s.k), who = s.k === 'infinite' ? L(['Mỗi thế hệ', 'Người già ban đầu'], ['Each generation', 'The initial old']) : L(['Người 1', 'Người 2'], ['Person 1', 'Person 2']);
    return [L(`Bắt đầu từ cân bằng. ${who[0]} thay đổi ${num(g[0], 3)}. ${who[1]} thay đổi ${num(g[1], 3)}.`, `Start from equilibrium. ${who[0]} changes by ${num(g[0], 3)}. ${who[1]} changes by ${num(g[1], 3)}.`),
      s.k === 'lns' ? L('Người 1 không cần hàng của mình nhưng vẫn giữ. Đưa cho người 2 không làm ai thiệt.', 'Person 1 has no use for the goods but keeps them. Giving them to person 2 hurts nobody.')
        : s.k === 'ext' ? L('Mỗi đơn vị người 1 dùng gây thiệt 2 cho người 2, mà giá không tính tới. Bớt một ít và trả tiền thì cả hai cùng lợi.', 'Each unit that person 1 uses costs person 2 a loss of 2 that the price ignores. A little less, against money, helps both.')
          : s.k === 'infinite' ? L('Mỗi người trẻ đưa một phần cho người già cùng thời, rồi được nhận khi già. Không có thế hệ cuối nên không ai phải trả. Mọi thế hệ cùng lợi.', 'Each young person gives to the old of the same date and receives when old. There is no last generation, so nobody is left to pay. Every generation gains.')
            : L('Ai lợi thì người kia thiệt. Tổng hai thay đổi là −2 lần bình phương lượng chuyển, không bao giờ dương.', 'If one gains the other loses. The two changes sum to −2 times the square of the amount moved, never positive.'),
      [[!improves(g), L('Đề nghị này không phải cải thiện Pareto', 'This proposal is not a Pareto improvement'), L('Đề nghị này là một cải thiện Pareto', 'This proposal is a Pareto improvement')], [!bad, L('Cân bằng hiệu quả', 'The equilibrium is efficient'), L('Cân bằng không hiệu quả', 'The equilibrium is not efficient')]]];
  },
  plots: [[{ vi: 'Thay đổi theo lượng chuyển (liền: bên cho, đứt: bên nhận)', en: 'Changes against the amount moved (solid: giver, dashed: receiver)' }, (s, F) => {
    const inf = s.k === 'infinite', P = F({ x: [0, 1.02], y: inf ? [-0.2, 0.8] : [-3.2, 3.2], sx: 0.25, sy: inf ? 0.2 : 1, xl: L('lượng chuyển', 'amount moved') }), X = range(0, 1, 100), g = gains(s.k, s.t, s.r);
    P.line('faint', 0, 0, 1.02, 0); P.curve('main', X.map(t => [t, gains(s.k, t, s.r)[0]])); P.curve('dash', X.map(t => [t, gains(s.k, t, s.r)[1]])); P.dot('dot', s.t, g[0], 5); P.dot('hole', s.t, g[1], 5);
  }], [{ vi: 'Cặp thay đổi (tô nền: cả hai cùng lợi)', en: 'The pair of changes (shaded: both gain)' }, (s, F) => {
    const inf = s.k === 'infinite', M = inf ? 0.8 : 1.6, P = F({ x: [-M, M], y: [-M, M], sx: M / 2, sy: M / 2, xl: L('bên cho', 'giver'), yl: L('bên nhận', 'receiver') }), g = gains(s.k, s.t, s.r), ok = improves(g);
    P.poly([[0, 0], [M, 0], [M, M], [0, M]]); P.line('faint', -M, 0, M, 0); P.line('faint', 0, -M, 0, M);
    P.curve('main', (inf || s.k === 'lns' ? range(0, 1, 60).map(t => gains(s.k, t, s.r)) : range(0, 3, 60).map(r => gains(s.k, s.t, r))).filter(([a, b]) => Math.abs(a) <= M && Math.abs(b) <= M)); P.dot(ok ? 'dot red' : 'dot', g[0], g[1], 5);
  }]],
});
