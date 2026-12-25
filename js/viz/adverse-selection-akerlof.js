// Chất lượng θ đều trên [0,1], r(θ) = θ, v(θ) = A + Bθ. Vì r đều nên tỷ lệ hàng được bán ở giá p ≤ 1 bằng p. Mặc định v = a + bθ; gains: v = gθ, g < 2; adverse: v = c(1 − θ).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['gains', 'adverse'];
export const line = s => (s.k === 'gains' ? [0, s.g] : s.k === 'adverse' ? [s.c, -s.c] : [s.a, s.b]);
// Giá trị trung bình của hàng được bán ở giá p, và lãi của người mua ở ngưỡng p
export const mean = ([A, B], p) => A + B * Math.min(p, 1) / 2;
export const profit = (V, p) => Math.min(p, 1) * (mean(V, p) - p);
// Giá cân bằng cao nhất; 0 nếu không có trao đổi
export const top = ([A, B]) => (A + B / 2 >= 1 ? A + B / 2 : A > 0 ? A / (1 - B / 2) : 0);
// Thay đổi lợi ích so với cân bằng khi ngưỡng là s và người mua hòa vốn: [loại cao nhất, loại thấp nhất]
export const change = (V, s) => { const p = top(V), t = profit(V, s); return [t + 1 - Math.max(p, 1), t + s - p]; };
export const better = d => Math.min(...d) >= -1e-12 && Math.max(...d) > 1e-9;
export const possible = V => range(0, 1, 500).some(s => better(change(V, s)));
// Thặng dư mất đi: món đáng bán mà không bán, hoặc ngược lại
export const loss = ([A, B]) => { const q = Math.min(1, top([A, B])), n = 1000; let t = 0; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n, e = A + B * x - x; if ((x < q) !== (e > 0)) t += Math.abs(e) / n; } return t; };
export const mount = simple({
  labels: { gains: { vi: 'Khoảng cách giá trị đủ lớn', en: 'Large enough gap in values' }, adverse: { vi: 'Lựa chọn nghịch: r và v cùng tăng', en: 'Adverse selection: r and v rise together' } },
  init: { a: 0.25, b: 1, g: 1.5, c: 1.8, s: 0.3 }, broken: { gains: { s: 0.5 }, adverse: { s: 0.7 } },
  sliders: [['a', { vi: 'Phần đáng giá thêm của loại thấp nhất', en: 'Extra value of the lowest type' }, s => `v = ${num(s.a, 2)} + ${num(s.b, 1)} θ`, 0.05, 0.4, 0.05, s => s.k], ['b', { vi: 'Độ dốc của v', en: 'Slope of v' }, s => L(`Độ dốc ${num(s.b, 1)}`, `Slope ${num(s.b, 1)}`), 1, 1.8, 0.1, s => s.k],
    ['g', { vi: 'Tỷ số giá trị', en: 'Ratio of values' }, s => `v = ${num(s.g, 2)} θ`, 1.05, 1.95, 0.05, s => s.k !== 'gains'], ['c', { vi: 'Mức của v', en: 'Level of v' }, s => `v = ${num(s.c, 1)} (1 − θ)`, 1.5, 1.9, 0.1, s => s.k !== 'adverse'],
    ['s', { vi: 'Ngưỡng của kế hoạch', en: 'Threshold of the plan' }, s => L(`Ngưỡng s = ${num(s.s, 2)}`, `Threshold s = ${num(s.s, 2)}`), 0, 1, 0.05]],
  say(s) {
    const V = line(s), p = top(V), q = Math.min(1, p), t = profit(V, s.s), lost = loss(V), can = possible(V);
    return [(p ? L(`Giá cân bằng cao nhất ${num(p, 3)}, bán ${num(100 * q, 0)}% số hàng.`, `Highest equilibrium price ${num(p, 3)}, ${num(100 * q, 0)}% of the goods are sold.`) : L('Không giá nào có trao đổi.', 'No price supports trade.')) + L(` Thặng dư mất đi ${num(lost, 3)}. Kế hoạch: trả ${num(t + s.s, 3)} cho người giao hàng, ${num(t, 3)} cho người giữ hàng.`, ` Surplus lost ${num(lost, 3)}. The plan pays ${num(t + s.s, 3)} for a unit handed over and ${num(t, 3)} for a unit kept.`),
      s.k === 'gains' ? L('m nằm dưới r ở mọi tỷ lệ: giá nào cũng cao hơn giá trị trung bình của hàng được bán, nên thị trường biến mất, dù v luôn trên r. Hai mức trả cũng không cứu được: hễ có hàng được giao thì người giữ hàng phải đóng tiền.', 'm lies below r at every share: any price exceeds the average value of the goods it attracts, so the market vanishes although v is always above r. Two payments do not help either: as soon as something is handed over, those who keep the good have to pay.')
        : s.k ? L('Lựa chọn thuận: món ở ngưỡng là món kém nhất với người mua. Thị trường bán cả những món có v dưới r (vùng tô). Một ngưỡng thấp hơn một chút bỏ những món đó, và phần tiết kiệm đủ chia cho mọi người.', 'Advantageous selection: the marginal unit is the one buyers value least. The market sells units with v below r (shaded). A slightly lower threshold drops them, and the savings are enough to pay everyone.')
          : q < 1 ? L('m cắt r ở cân bằng. Bên phải điểm đó v vẫn trên r: những món này đáng bán mà không được bán (vùng tô). Nhưng muốn bán thêm thì người giữ hàng phải đóng tiền, còn bán ít đi thì người bán nhận ít hơn.', 'm crosses r at the equilibrium. To the right v is still above r: these units ought to be sold and are not (shaded). But selling more requires money from those who keep the good, and selling less leaves the sellers with less.')
            : L('m nằm trên r tới tận cùng: mọi món được bán, không mất gì, và không ngưỡng nào làm tốt hơn.', 'm stays above r all the way: every unit is sold, nothing is lost, and no threshold does better.'),
      [[p > 0, L('Có cân bằng có trao đổi', 'There is an equilibrium with trade'), L('Không có cân bằng có trao đổi', 'There is no equilibrium with trade')], [!can, L('Không kế hoạch hai mức trả nào làm mọi người khá hơn', 'No two-payment plan makes everyone better off'), L('Có kế hoạch hai mức trả làm mọi người khá hơn', 'Some two-payment plan makes everyone better off')]]];
  },
  plots: [[{ vi: 'Theo tỷ lệ hàng được bán: trung bình m; r và v của món ở ngưỡng', en: 'Against the share sold: the average m; r and v of the marginal unit' }, (s, F) => {
    const V = line(s), [A, B] = V, P = F({ x: [0, 1.04], y: [0, 2.4], sx: 0.25, sy: 0.5, xl: L('tỷ lệ', 'share') }), p = top(V), q = Math.min(1, p), v = x => A + B * x, X = range(0, 1, 100), e = s.k === 'adverse' ? A / (1 - B) : 1, [lo, hi] = [Math.min(q, e), Math.max(q, e)];
    if (hi > lo) P.poly([[lo, lo], [hi, hi], [hi, v(hi)], [lo, v(lo)]]);
    P.line('faint', 0, 0, 1, 1); P.curve('dash', X.map(x => [x, v(x)])); P.curve(s.k ? 'main red' : 'main', X.map(x => [x, mean(V, x)])); if (p) P.dot('dot', q, p, 6);
    const at = s.k === 'adverse' ? 0.35 : 0.985; P.text('m', at, at, 'r', { dy: 17, anchor: 'end' }); P.text('m', at, mean(V, at), 'm', { dy: s.k === 'adverse' ? -9 : A + B / 2 >= 1 ? -9 : 17, anchor: 'end' }); P.text('m', at, v(at), 'v', { dy: s.k === 'adverse' ? 19 : -9, anchor: 'end' });
  }], [{ vi: 'Các kế hoạch so với cân bằng (tô nền: không ai thiệt)', en: 'Plans against the equilibrium (shaded: nobody loses)' }, (s, F) => {
    const V = line(s), P = F({ x: [-0.6, 0.6], y: [-1, 1], sx: 0.2, sy: 0.5, xl: L('loại cao nhất', 'highest type'), yl: L('loại thấp nhất', 'lowest type') }), d = change(V, s.s);
    P.poly([[0, 0], [0.6, 0], [0.6, 1], [0, 1]]); P.curve(s.k ? 'main red' : 'main', range(0, 1, 200).map(x => change(V, x))); P.dot('hole', 0, 0, 5); P.dot(better(d) ? 'dot red' : 'dot', d[0], d[1], 6);
  }]],
});
