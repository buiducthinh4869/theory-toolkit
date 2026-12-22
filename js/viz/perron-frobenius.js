// Lặp z → Az rồi chuẩn hóa. Nguyên thủy: mọi hướng dương quay về véctơ Perron. Phá: chu kỳ, phần tử âm.
import { L, num } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['nonneg', 'prim'];
export const A = s => (s.k === 'nonneg' ? [[0.8, -0.9], [0.9, 0.8]] : s.k === 'prim' ? [[0, 1], [1, 0]] : [[1, s.a], [3, 2]]);
export const perron = a => { const r = (3 + Math.sqrt(1 + 12 * a)) / 2; return { r, x: [a / (a + r - 1), (r - 1) / (a + r - 1)] }; };   // [[1, a], [3, 2]]
export const orbit = (M, z, n) => { const p = [z]; for (let i = 0; i < n; i++) { const [x, y] = p.at(-1), u = M[0][0] * x + M[0][1] * y, v = M[1][0] * x + M[1][1] * y, l = Math.hypot(u, v); p.push([u / l, v / l]); } return p; };
const starts = [0.05, 0.5, 1.1, 1.5];
export const mount = simple({
  labels: { nonneg: { vi: 'A ≥ 0', en: 'A ≥ 0' }, prim: { vi: 'A nguyên thủy', en: 'A is primitive' } }, init: { a: 2 },
  sliders: [['a', { vi: 'Phần tử a₁₂', en: 'Entry a₁₂' }, s => `a₁₂ = ${num(s.a, 1)}`, 0.2, 4, 0.2, s => s.k]],
  say(s) {
    const { r, x } = perron(s.a);
    return [s.k ? (s.k === 'prim' ? 'λ = 1; −1.' : L('λ = 0,8 ± 0,9i.', 'λ = 0.8 ± 0.9i.')) : `r = ${num(r)}, x = (${num(x[0])}; ${num(x[1])}). ${L('Tổng hàng', 'Row sums')}: ${num(1 + s.a, 1)}; 5.`,
      s.k === 'prim' ? L('Hai tọa độ đổi chỗ mỗi bước. Hướng nhảy qua lại mãi, trừ khi bắt đầu đúng trên đường chéo.', 'The two coordinates swap each step. The direction jumps forever unless it starts on the diagonal.') : s.k ? L('Một phần tử âm biến A thành phép quay. Hướng ra khỏi góc dương và không dừng.', 'A negative entry turns A into a rotation. The direction leaves the positive orthant and never settles.') : L('Bốn hướng xuất phát khác nhau nhanh chóng trùng với véctơ Perron. r luôn nằm giữa hai tổng hàng.', 'Four different starting directions quickly line up with the Perron vector. r always lies between the two row sums.'),
      [[s.k !== 'nonneg', L('ρ(A) là một trị riêng, có véctơ riêng dương', 'ρ(A) is an eigenvalue with a positive eigenvector'), L('Không có trị riêng thực', 'No real eigenvalue')], [!s.k, L('Hướng của Aᵗz hội tụ', 'The direction of Aᵗz converges'), L('Hướng của Aᵗz không hội tụ', 'The direction of Aᵗz does not converge')]]];
  },
  plots: [[{ vi: 'Hướng của Aᵗz từ bốn điểm đầu', en: 'The direction of Aᵗz from four starting points' }, (s, F) => {
    const P = F({ x: s.k === 'nonneg' ? [-1.2, 1.2] : [0, 1.2], y: s.k === 'nonneg' ? [-1.2, 1.2] : [0, 1.2], sx: 0.5, sy: 0.5 });
    for (const t of starts) orbit(A(s), [Math.cos(t), Math.sin(t)], 6).forEach(([x, y], i) => { P.line(i === 6 ? (s.k ? 'main red thin2' : 'main thin2') : 'faint', 0, 0, x * (0.55 + 0.07 * i), y * (0.55 + 0.07 * i)); });
    if (!s.k) { const { x } = perron(s.a), l = Math.hypot(...x); P.dot('dot', 1.08 * x[0] / l, 1.08 * x[1] / l); }
  }], [{ vi: 'Góc của Aᵗz theo t (độ)', en: 'Angle of Aᵗz over t (degrees)' }, (s, F) => {
    const wide = s.k === 'nonneg', P = F({ x: [0, 12], y: wide ? [-180, 180] : [0, 90], sx: 2, sy: wide ? 90 : 30, xl: 't' });
    for (const t of starts) P.curve(s.k ? 'faint red' : 'main thin2', orbit(A(s), [Math.cos(t), Math.sin(t)], 12).map(([x, y], i) => [i, Math.atan2(y, x) * 180 / Math.PI]));
  }]],
});
