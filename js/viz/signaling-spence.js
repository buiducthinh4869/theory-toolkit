// Năng suất 1 và 2, chi phí e (loại thấp) và h·e (loại cao), tỷ lệ loại cao q. Mặc định: cân bằng tách với mức học e*. beliefs: cân bằng gộp có học. crossing: h > 1, chỉ còn cân bằng gộp.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['crossing', 'beliefs'];
export const high = s => (s.k === 'crossing' ? s.j : s.h);
// Cân bằng đang xem: [mức học của loại thấp, của loại cao, lương của loại thấp, của loại cao]
export const eq = s => { const h = high(s); if (!s.k) { const e = 1 + s.z * (1 / h - 1); return [0, e, 1, 2]; } const e = s.y * s.q / Math.max(1, h); return [e, e, 1 + s.q, 1 + s.q]; };
export const pay = ([a, b, wa, wb], h) => [wa - a, wb - h * b];
// Lợi thêm nếu lệch sang e và được tin là loại cao: [loại thấp, loại cao]
export const lure = (E, h, e) => { const [u, v] = pay(E, h); return [2 - e - u, 2 - h * e - v]; };
// Khoảng các mức học chỉ loại cao có thể được lợi
export const only = (E, h) => { const [u, v] = pay(E, h), a = 2 - u, b = (2 - v) / h; return b > a + 1e-9 ? [a, b] : null; };
export const separates = h => h < 1;
// Mọi cân bằng tách và gộp trên lưới, giữ lại những cân bằng qua được tiêu chí trực giác
export const survivors = (h, q, n = 40) => [...(separates(h) ? range(1, 1 / h, n).map(e => [0, e, 1, 2]) : []), ...range(0, q / Math.max(1, h), n).map(e => [e, e, 1 + q, 1 + q])].filter(E => !only(E, h));
export const mount = simple({
  labels: { crossing: { vi: 'Single crossing', en: 'Single crossing' }, beliefs: { vi: 'Niềm tin theo tiêu chí trực giác', en: 'Beliefs satisfy the intuitive criterion' } },
  init: { h: 0.5, j: 1.2, q: 0.5, z: 0, y: 1 }, broken: { crossing: { y: 0.6 }, beliefs: { y: 1 } },
  sliders: [['z', { vi: 'Mức học của loại cao', en: 'Education of the high type' }, s => L(`Loại cao học e* = ${num(eq(s)[1], 2)}`, `High type studies e* = ${num(eq(s)[1], 2)}`), 0, 1, 0.05, s => s.k], ['y', { vi: 'Mức học chung', en: 'Common education' }, s => L(`Cả hai học ${num(eq(s)[1], 2)}`, `Both study ${num(eq(s)[1], 2)}`), 0, 1, 0.05, s => !s.k],
    ['h', { vi: 'Chi phí của loại cao', en: 'Cost of the high type' }, s => L(`Chi phí loại cao ${num(s.h, 2)} e`, `High type's cost ${num(s.h, 2)} e`), 0.4, 0.9, 0.05, s => s.k === 'crossing'], ['j', { vi: 'Chi phí của loại cao', en: 'Cost of the high type' }, s => L(`Chi phí loại cao ${num(s.j, 2)} e`, `High type's cost ${num(s.j, 2)} e`), 1.05, 1.6, 0.05, s => s.k !== 'crossing'],
    ['q', { vi: 'Tỷ lệ loại cao', en: 'Share of the high type' }, s => L(`Tỷ lệ loại cao q = ${num(s.q, 2)}`, `Share of the high type q = ${num(s.q, 2)}`), 0.1, 0.9, 0.05]],
  say(s) {
    const h = high(s), E = eq(s), [u, v] = pay(E, h), gap = only(E, h), sep = separates(h), left = survivors(h, s.q), one = left.length === 1 && left[0][0] === 0 && Math.abs(left[0][1] - 1) < 1e-9;
    return [L(`Loại thấp được ${num(u, 2)}, loại cao được ${num(v, 2)}. Nếu không ai học, mỗi người được ${num(1 + s.q, 2)}.`, `The low type gets ${num(u, 2)}, the high type ${num(v, 2)}. If nobody studied, each would get ${num(1 + s.q, 2)}.`),
      s.k === 'crossing' ? L('Học tốn với loại cao hơn. Mức học nào làm loại thấp nản thì loại cao nản trước. Không ai tự chứng minh được, và vùng mà chỉ loại cao được lợi không tồn tại.', 'Study costs the high type more. Any level that deters the low type deters the high type first. Nobody can prove themselves, and there is no range in which only the high type could gain.')
        : s.k ? (gap ? L(`Hãng tin ai học khác mức này là loại thấp, nên không ai dám lệch. Nhưng khi học từ ${num(gap[0], 2)} tới ${num(gap[1], 2)}, chỉ loại cao có thể được lợi (vùng tô). Tiêu chí trực giác buộc hãng nhận ra họ, và cân bằng này sụp.`, `Firms believe that anyone with another level is the low type, so nobody dares to deviate. Yet between ${num(gap[0], 2)} and ${num(gap[1], 2)} only the high type could gain (shaded). The intuitive criterion makes firms recognize them, and this equilibrium falls.`) : '')
          : gap ? L(`Loại cao đang học quá mức cần thiết. Từ ${num(gap[0], 2)} tới ${num(gap[1], 2)} chỉ loại cao có thể được lợi khi lệch (vùng tô), nên tiêu chí trực giác loại cân bằng này. Chỉ e* = 1 còn lại.`, `The high type studies more than needed. Between ${num(gap[0], 2)} and ${num(gap[1], 2)} only the high type could gain by deviating (shaded), so the intuitive criterion rejects this equilibrium. Only e* = 1 remains.`)
            : L(`Loại cao học vừa đủ để loại thấp bàng quan. Không còn mức nào mà chỉ loại cao được lợi, nên cân bằng này qua được tiêu chí. ${1 + s.q > v + 1e-9 ? 'Vậy mà cả hai loại đều thích một thế giới không ai học.' : 'So với khi không ai học, loại cao không thiệt, còn loại thấp thì thiệt.'}`, `The high type studies just enough to leave the low type indifferent. No level is left at which only the high type could gain, so the equilibrium passes. ${1 + s.q > v + 1e-9 ? 'And yet both types would prefer a world where nobody studies.' : 'The high type does at least as well as when nobody studies, the low type does worse.'}`),
      [[sep, L('Có cân bằng tách hai loại', 'There is an equilibrium that separates the types'), L('Không có cân bằng tách hai loại', 'No equilibrium separates the types')],
        [one && s.k !== 'beliefs', L('Chỉ kết quả tách rẻ nhất được chọn', 'Only the least cost separating outcome is selected'), s.k === 'crossing' ? L('Tiêu chí trực giác không loại cân bằng gộp nào', 'The intuitive criterion rejects no pooling equilibrium') : L('Vô số kết quả cùng là cân bằng, cả khi hai loại học như nhau', 'Infinitely many outcomes are equilibria, also with both types alike')]]];
  },
  plots: [[{ vi: 'Lương theo mức học; đường bàng quan (liền: loại cao, đứt: loại thấp)', en: 'Wage against education; indifference curves (solid: high, dashed: low)' }, (s, F) => {
    const h = high(s), E = eq(s), [u, v] = pay(E, h), P = F({ x: [-0.12, 2.6], y: [0.6, 2.4], sx: 0.5, sy: 0.5, xl: L('học e', 'study e') }), X = [0, 2.6];
    P.curve('dash', X.map(e => [e, u + e])); P.curve(s.k ? 'main red' : 'main', X.map(e => [e, v + h * e]));
    if (s.k) P.line('faint', 0, 1, 2.6, 1); else P.curve('faint', [[0, 1], [E[1], 1], [E[1], 2], [2.6, 2]]);
    P.dot('hole', E[0], E[2], 6); P.dot('dot', E[1], E[3], s.k ? 4 : 6); P.text('', 2.55, s.k ? 1 : 2, L('lương hãng trả', 'wage offered'), { anchor: 'end', dy: 17 });
  }], [{ vi: 'Lợi thêm nếu lệch và được tin là loại cao (tô nền: chỉ loại cao lợi)', en: 'Gain from deviating if believed to be high (shaded: only high gains)' }, (s, F) => {
    const h = high(s), E = eq(s), g = only(E, h), P = F({ x: [0, 2.6], y: [-1, 1.1], sx: 0.5, sy: 0.5, xl: L('mức lệch tới', 'deviation to') }), X = range(0, 2.6, 60);
    if (g) P.poly([[g[0], -1], [g[0], 1.1], [g[1], 1.1], [g[1], -1]]);
    P.curve('dash', X.map(e => [e, lure(E, h, e)[0]])); P.curve(s.k ? 'main red' : 'main', X.map(e => [e, lure(E, h, e)[1]])); P.dot('dot', E[1], lure(E, h, E[1])[1], 5);
  }]],
});
