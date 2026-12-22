// x(t+1) = A x(t) trong mặt phẳng, phân tích theo véctơ riêng. Phá: ρ(A) > 1; ma trận chỉ có một hướng riêng.
import { L, num } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['basis', 'rho'];
// Véctơ riêng v1 = (2, 1), v2 = (−1, 1) với trị riêng l1, l2; dạng Jordan khi jordan = true
export const matrix = ({ l1, l2, jordan }) => (jordan ? [[l1, 1], [0, l1]] : [[(2 * l1 + l2) / 3, (2 * l1 - 2 * l2) / 3], [(l1 - l2) / 3, (l1 + 2 * l2) / 3]]);
export const path = (A, x, n) => { const p = [x]; for (let i = 0; i < n; i++) { const [a, b] = p.at(-1); p.push([A[0][0] * a + A[0][1] * b, A[1][0] * a + A[1][1] * b]); } return p; };
export const mount = simple({
  labels: { basis: { vi: 'Đủ véctơ riêng', en: 'Enough eigenvectors' }, rho: { vi: 'ρ(A) < 1', en: 'ρ(A) < 1' } },
  init: { l1: 0.9, l2: 0.5, jordan: false, x: [1, 2] }, broken: { basis: { l1: 0.8, jordan: true, x: [0, 1] }, rho: { l1: 1.08 } },
  sliders: [['l1', { vi: 'Trị riêng λ₁', en: 'Eigenvalue λ₁' }, s => `λ₁ = ${num(s.l1)}`, -0.95, 0.95, 0.05, s => s.k], ['l2', { vi: 'Trị riêng λ₂', en: 'Eigenvalue λ₂' }, s => `λ₂ = ${num(s.l2)}`, -0.95, 0.95, 0.05, s => s.jordan]],
  say(s) {
    const p = path(matrix(s), s.x, 20).map(v => Math.hypot(...v)), m = Math.max(...p);
    return [`|x₀| = ${num(p[0])}, max |xₜ| = ${num(m)}, |x₂₀| = ${num(p[20], 3)}.`,
      s.jordan ? L('Hai trị riêng trùng nhau và chỉ có một hướng riêng. Thừa số t làm đường đi phình lên trước khi tắt.', 'The two eigenvalues coincide and there is only one eigendirection. The factor t makes the path swell before it dies out.') : s.k ? L('Thành phần theo véctơ riêng thứ nhất lớn thêm 8% mỗi bước.', 'The component along the first eigenvector grows by 8% each step.') : L('Mỗi thành phần co lại theo trị riêng của nó. Đường đi áp vào hướng có |λ| lớn hơn.', 'Each component shrinks at its own eigenvalue. The path leans toward the direction with the larger |λ|.'),
      [[!s.jordan, 'Aᵗ = PΛᵗP⁻¹', L('A không chéo hóa được', 'A is not diagonalizable')], [s.k !== 'rho', 'Aᵗ → 0', L('Aᵗ không về 0', 'Aᵗ does not go to 0')]]];
  },
  plots: [[{ vi: 'Đường đi và các hướng riêng', en: 'The path and the eigendirections' }, (s, F) => {
    const P = F({ x: [-5, 5], y: [-3, 3], sx: 1, sy: 1 }), p = path(matrix(s), s.x, 24).filter(v => Math.abs(v[0]) <= 5 && Math.abs(v[1]) <= 3);
    if (s.jordan) P.line('dash', -5, 0, 5, 0); else { P.line('dash', -5, -2.5, 5, 2.5); P.line('dash', -3, 3, 3, -3); } P.curve(s.k ? 'faint red' : 'faint', p); p.forEach((v, i) => P.dot(s.k ? 'dot red' : 'dot', v[0], v[1], i ? 3.5 : 6));
  }], [{ vi: '|xₜ| theo t', en: '|xₜ| over time' }, (s, F) => {
    const p = path(matrix(s), s.x, 20).map((v, t) => [t, Math.hypot(...v)]), P = F({ x: [0, 20], y: [0, s.k === 'rho' ? 8 : 3], sx: 5, sy: 1, xl: 't' }); P.curve(s.k ? 'main red' : 'main', p.filter(v => v[1] <= 8));
  }]],
});
