// Ax = b trong mặt phẳng: b có nằm trong không gian các cột không, và tập nghiệm là điểm hay đường thẳng.
import { L, num } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['range', 'kernel'];
export const solve = (a, c, b) => { const d = a[0] * c[1] - a[1] * c[0]; return Math.abs(d) < 1e-9 ? null : [(b[0] * c[1] - b[1] * c[0]) / d, (a[0] * b[1] - a[1] * b[0]) / d]; };
const A1 = [2, 1];
export const second = s => (s.k === 'kernel' ? [-1, -0.5] : [Math.cos(s.th), Math.sin(s.th)].map(v => 1.6 * v));
export const mount = simple({
  labels: { range: { vi: 'b ∈ im A', en: 'b ∈ im A' }, kernel: { vi: 'ker A = {0}', en: 'ker A = {0}' } },
  init: { th: 2, bx: 1, by: 2 }, broken: { kernel: { bx: 3, by: 1.5 } },
  sliders: [['th', { vi: 'Góc của cột 2', en: 'Angle of column 2' }, s => L(`góc ${num(s.th * 180 / Math.PI, 0)}°`, `angle ${num(s.th * 180 / Math.PI, 0)}°`), 0.9, 2.9, 0.05, s => s.k]],
  say(s) {
    const x = solve(A1, second(s), [s.bx, s.by]);
    return [s.k === 'range' ? L('A chỉ có một cột (2; 1). Hạng 1, số chiều hạt nhân 0.', 'A has one column (2, 1). Rank 1, kernel dimension 0.') : s.k === 'kernel' ? L('Hạng 1, số chiều hạt nhân 1. Tổng bằng 2.', 'Rank 1, kernel dimension 1. The sum is 2.') : `x = (${num(x[0])}; ${num(x[1])}). ${L('Hạng 2, số chiều hạt nhân 0.', 'Rank 2, kernel dimension 0.')}`,
      s.k === 'range' ? L('Mọi bội của cột nằm trên một đường thẳng, và b ở ngoài đường ấy.', 'All multiples of the column lie on one line, and b is off that line.') : s.k === 'kernel' ? L('Hai cột cùng phương. b nằm trên đường ấy, nên có vô số tổ hợp cho cùng b.', 'The two columns are parallel. b lies on their line, so infinitely many combinations give the same b.') : L('Hai cột độc lập sinh ra cả mặt phẳng: đi x₁ bước theo cột 1 rồi x₂ bước theo cột 2 thì tới b.', 'Two independent columns span the plane: go x₁ steps along column 1 and x₂ along column 2 to reach b.'),
      [[s.k !== 'range', L('Có nghiệm', 'A solution exists'), L('Không có nghiệm', 'No solution')], [s.k !== 'kernel', s.k === 'range' ? L('Nghiệm, nếu có, là duy nhất', 'A solution, if any, is unique') : L('Nghiệm duy nhất', 'The solution is unique'), L('Vô số nghiệm', 'Infinitely many solutions')]]];
  },
  plots: [[{ vi: 'Các cột của A và b', en: 'The columns of A and b' }, (s, F) => {
    const P = F({ x: [-3, 4], y: [-2.5, 3.5], sx: 1, sy: 1 }), c = second(s), x = solve(A1, c, [s.bx, s.by]); if (s.k) P.line('dash', -4, -2, 6, 3);
    if (x && !s.k) { P.line('faint', 0, 0, x[0] * 2, x[0]); P.line('faint', x[0] * 2, x[0], s.bx, s.by); }
    P.arrow('main', 0, 0, 2, 1); if (s.k !== 'range') P.arrow('main', 0, 0, ...c); P.arrow(s.k === 'range' ? 'main red' : 'dash', 0, 0, s.bx, s.by); P.dot(s.k === 'range' ? 'dot red' : 'dot', s.bx, s.by); P.text('m', s.bx, s.by, 'b', { dx: 9 });
  }], [{ vi: 'Tập nghiệm (x₁, x₂)', en: 'Solution set (x₁, x₂)' }, (s, F) => {
    const P = F({ x: [-3, 5], y: [-3, 5], sx: 1, sy: 1, xl: 'x₁', yl: 'x₂' }), x = solve(A1, second(s), [s.bx, s.by]);
    if (s.k === 'kernel') P.line('main red', 0, -3, 4, 5); else if (s.k === 'range') P.text('red', -2.4, 2, L('Tập rỗng', 'Empty set')); else P.dot('dot', x[0], x[1], 7);
  }]],
});
