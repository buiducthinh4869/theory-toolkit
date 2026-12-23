// Tam giác xác suất: ngang là xác suất của kết quả kém nhất, dọc là của kết quả tốt nhất. Phá: độc lập (phụ thuộc hạng); liên tục (từ điển).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['indep', 'cont'];
export const T = 2;                                             // u(0) = 0, u(1) = 1, u(5) = T
export const V = (k, x, y) => (k === 'indep' ? (1 - x) ** 2 + (T - 1) * y * y : (1 - x) + (T - 1) * y);
// Allais: phần chung 0,89 trả 1 triệu với tỷ lệ 1 − c và 0 với tỷ lệ c. c = 0: cặp A, B. c = 1: cặp C, D.
export const pair = c => [[0.89 * c, 0], [0.01 + 0.89 * c, 0.1]];
export const diff = (k, c) => { const [a, b] = pair(c); return V(k, ...a) - V(k, ...b); };
// So xổ số (t: tốt nhất, 1 − t: kém nhất) với kết quả giữa. Từ điển: xác suất kết quả kém nhất trước.
export const mix = (k, t) => (k === 'cont' ? (t < 1 ? -1 : 1) : T * t - 1);
export const mount = simple({
  labels: { indep: { vi: 'Độc lập: phần chung không quan trọng', en: 'Independence: common parts do not matter' }, cont: { vi: 'Liên tục: không có kết quả xấu vô hạn', en: 'Continuity: no infinitely bad outcome' } },
  init: { c: 0, t: 0.5 }, broken: { indep: { c: 1 }, cont: { t: 0.95 } },
  sliders: [['c', { vi: 'Phần chung chuyển từ 1 triệu sang 0', en: 'Common part moved from 1 million to 0' }, s => L(`Phần chung là 0: ${num(100 * s.c, 0)}%`, `Common part on 0: ${num(100 * s.c, 0)}%`), 0, 1, 0.05, s => s.k === 'cont'],
    ['t', { vi: 'Xác suất của kết quả tốt nhất', en: 'Probability of the best outcome' }, s => `t = ${num(s.t, 2)}`, 0, 0.99, 0.01, s => s.k !== 'cont']],
  say(s) {
    const d = diff(s.k, s.c), flip = diff(s.k, 0) * diff(s.k, 1) < 0;
    if (s.k === 'cont') return [L(`Xổ số: tốt nhất với xác suất ${num(s.t, 2)}, kém nhất với xác suất ${num(1 - s.t, 2)}. So với chắc chắn kết quả giữa: kém hơn.`, `Lottery: best with probability ${num(s.t, 2)}, worst with probability ${num(1 - s.t, 2)}. Compared with the middle outcome for sure: worse.`),
      L('Người này so xác suất của kết quả kém nhất trước mọi thứ khác. Dù t gần 1 tới đâu, xổ số vẫn kém kết quả giữa. Chỉ tại t = 1 nó mới tốt hơn. Không có mức t nào làm hai bên ngang nhau, nên không đo được lợi ích của kết quả giữa.', 'This person compares the probability of the worst outcome before anything else. However close t is to 1, the lottery is worse than the middle outcome; only at t = 1 is it better. No t makes the two equal, so the utility of the middle outcome cannot be measured.'),
      [[true, L('Các tiên đề khác vẫn đúng', 'The other axioms still hold'), ''], [false, '', L('Không có t nào làm xổ số ngang với kết quả giữa', 'No t makes the lottery as good as the middle outcome')]]];
    return [L(`Giá trị của xổ số bên trái trừ xổ số bên phải: ${num(d, 4)}.`, `Value of the left lottery minus the right lottery: ${num(d, 4)}.`),
      s.k ? L('Giá trị ở đây là P(x ≥ 1)² + P(x = 5)². Đường bàng quan cong. Khi hai xổ số cùng trượt sang phải, chúng gặp các đường có độ dốc khác, và thứ tự đảo lại. Đó là mẫu Allais.', 'The value here is P(x ≥ 1)² + P(x = 5)². Indifference curves bend. As both lotteries slide to the right they meet curves of a different slope, and the ranking flips. This is the Allais pattern.') : L('Hai xổ số có chung 89% xác suất. Khi phần chung này là 1 triệu, đó là cặp A, B của Allais; khi là 0, đó là cặp C, D. Đường bàng quan là những đường thẳng song song, nên đổi phần chung làm cả hai xổ số trượt cùng một đoạn và hiệu giá trị không đổi.', 'The two lotteries share 89% of the probability. With this common part on 1 million they are Allais pair A, B; with it on 0 they are pair C, D. Indifference curves are parallel straight lines, so changing the common part slides both lotteries by the same amount and the difference in value does not change.'),
      [[!flip, L('Thứ tự không đổi với mọi phần chung', 'The ranking is the same for every common part'), L('Thứ tự đảo khi đổi phần chung', 'The ranking flips as the common part changes')], [true, L('Có t làm xổ số tốt nhất/kém nhất ngang với kết quả giữa', 'Some t makes the best/worst lottery as good as the middle outcome'), '']]];
  },
  plots: [[{ vi: 'Tam giác xác suất và đường bàng quan', en: 'The probability triangle and indifference curves' }, (s, F) => {
    const P = F({ x: [0, 1.02], y: [0, 1.02], sx: 0.5, sy: 0.5, xl: L('P(kém nhất)', 'P(worst)'), yl: L('P(tốt nhất)', 'P(best)') }); P.line('faint', 0, 1, 1, 0);
    if (s.k === 'cont') { P.line('main red', 0, 0, 0, 1); P.line('dash', 1, 0, 0, 1); P.dot('hole', 0, 0, 6); P.text('', 0, 0, L('kết quả giữa', 'middle outcome'), { dx: 12, dy: -12 }); P.dot('dot', 1 - s.t, s.t, 6); P.text('', 0, 0.75, L('đoạn đỏ: tốt ít nhất bằng', 'red segment: at least as good'), { dx: 8 }); return; }
    for (const [a, b] of [[0.1, 0], [0.3, 0], [0.5, 0], [0.7, 0], [0.89, 0], [0, 0], [0, 0.25], [0, 0.5], [0, 0.75]]) { const z = V(s.k, a, b), pts = range(0, 1, 200).map(x => [x, s.k ? Math.sqrt(Math.max(0, z - (1 - x) ** 2)) : z - (1 - x)]).filter(([x, y]) => y >= -1e-9 && x + y <= 1 + 1e-9 && (!s.k || z >= (1 - x) ** 2 - 1e-9)); P.curve(s.k ? 'main red' : 'main', pts); }
    const [a, b] = pair(s.c); P.line('dash', ...a, ...b); P.dot('hole', ...a, 6); P.dot('dot', ...b, 6);
  }], [() => L('Xổ số thứ nhất trừ xổ số thứ hai', 'First lottery minus second lottery'), (s, F) => {
    if (s.k === 'cont') { const P = F({ x: [0, 1.02], y: [-1.5, 1.5], sx: 0.5, sy: 1, xl: 't' }); P.line('main red', 0, -1, 1, -1); P.dot('hole', 1, -1, 5); P.dot('dot red', 1, 1, 5); P.dot('dot', s.t, mix('cont', s.t), 6); P.text('', 0.1, 1, L('tốt hơn', 'better')); P.text('', 0.1, -1, L('kém hơn', 'worse'), { dy: -8 }); return; }
    const P = F({ x: [0, 1.02], y: [-0.12, 0.04], sx: 0.5, sy: 0.04, xl: 'c', left: 42 }); P.curve(s.k ? 'main red' : 'main', range(0, 1, 100).map(c => [c, diff(s.k, c)])); P.dot('dot', s.c, diff(s.k, s.c), 6);
  }]],
});
