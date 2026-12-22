// max c₁x₁ + 5x₂ với x₁ ≤ 4, 2x₂ ≤ 12, 3x₁ + 2x₂ ≤ 18. Phá: không khả thi; không bị chặn.
import { L, num } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['feas', 'bdd'];
export const VERT = [[0, 0], [4, 0], [4, 3], [2, 6], [0, 6]];
export const primal = c => VERT.map(v => [c * v[0] + 5 * v[1], v]).reduce((a, b) => (b[0] > a[0] ? b : a));
// Đối ngẫu: min 4y₁ + 12y₂ + 18y₃, y₁ + 3y₃ ≥ c, 2y₂ + 2y₃ ≥ 5. Duyệt y₃, phần còn lại lấy nhỏ nhất.
export const dual = c => [0, c / 3, 2.5].map(t => { const y = [Math.max(0, c - 3 * t), Math.max(0, 2.5 - t), t]; return [4 * y[0] + 12 * y[1] + 18 * y[2], y]; }).reduce((a, b) => (b[0] < a[0] ? b : a));
export const mount = simple({
  labels: { feas: { vi: 'Có điểm khả thi', en: 'A feasible point exists' }, bdd: { vi: 'Mục tiêu bị chặn', en: 'The objective is bounded' } }, init: { c: 3 },
  sliders: [['c', { vi: 'Hệ số c₁', en: 'Coefficient c₁' }, s => `c₁ = ${num(s.c, 1)}`, 0.5, 12, 0.5, s => s.k]],
  say(s) {
    const [v, x] = primal(s.c), [w, y] = dual(s.c);
    return [s.k === 'feas' ? L('Hai nửa mặt phẳng không giao nhau.', 'The two half-planes do not meet.') : s.k ? L('Dọc (t; t) giá trị là 2t.', 'Along (t, t) the value is 2t.') : `x* = (${x.map(q => num(q, 1)).join('; ')}), y* = (${y.map(q => num(q)).join('; ')}). ${num(v, 1)} = ${num(w, 1)}.`,
      s.k === 'feas' ? L('max x₁ + x₂ với x₁ − x₂ ≤ −1 và x₂ − x₁ ≤ −1. Đối ngẫu cũng không khả thi.', 'max x₁ + x₂ with x₁ − x₂ ≤ −1 and x₂ − x₁ ≤ −1. The dual is infeasible too.') : s.k ? L('max x₁ + x₂ với x₁ − x₂ ≤ 1. Không hệ giá nào chặn được lãi, nên đối ngẫu không khả thi.', 'max x₁ + x₂ with x₁ − x₂ ≤ 1. No price system bounds the profit, so the dual is infeasible.') : L('Đổi c₁: nghiệm ở yên tại một đỉnh rồi nhảy sang đỉnh kế bên. Ràng buộc còn dư có giá 0.', 'Change c₁: the solution stays at a vertex, then jumps to the next one. A slack constraint has price 0.'),
      [[!s.k, L('Hai giá trị bằng nhau, cả hai có nghiệm', 'Equal values, both attained'), L('Không có giá trị chung', 'No common value')]]];
  },
  plots: [[{ vi: 'Miền khả thi và đường mục tiêu', en: 'The feasible set and the objective' }, (s, F) => {
    if (s.k) { const P = F({ x: [0, 6], y: [0, 6], sx: 2, sy: 2, xl: 'x₁', yl: 'x₂' }); if (s.k === 'feas') { P.poly([[0, 1], [5, 6], [0, 6]]); P.poly([[1, 0], [6, 5], [6, 0]]); P.line('main red', 0, 1, 5, 6); P.line('main red', 1, 0, 6, 5); } else { P.poly([[0, 0], [1, 0], [6, 5], [6, 6], [0, 6]]); P.line('main', 1, 0, 6, 5); P.arrow('main red', 0.5, 0.5, 5, 5); } return; }
    const P = F({ x: [0, 7], y: [0, 9], sx: 2, sy: 2, xl: 'x₁', yl: 'x₂' }), [v, x] = primal(s.c); P.poly(VERT); P.curve('main', [...VERT, VERT[0]]); P.line('dash', 0, v / 5, 7, (v - 7 * s.c) / 5); P.dot('dot', ...x, 7);
  }], [{ vi: 'Giá trị theo c₁: gốc (đậm) và đối ngẫu (chấm)', en: 'Value against c₁: primal (line) and dual (dots)' }, (s, F) => { const P = F({ x: [0, 12], y: [0, 80], sx: 3, sy: 20, xl: 'c₁' }), T = Array.from({ length: 24 }, (_, i) => 0.5 + i * 0.5); if (s.k) { P.text('red', 1, 40, s.k === 'feas' ? L('Cả hai bài toán không khả thi', 'Both problems are infeasible') : L('Gốc: ∞. Đối ngẫu không khả thi', 'Primal: ∞. The dual is infeasible')); return; } P.curve('main', T.map(c => [c, primal(c)[0]])); T.filter((_, i) => i % 2).forEach(c => P.dot('hole', c, dual(c)[0], 4)); P.dot('dot', s.c, primal(s.c)[0]); }]],
});
