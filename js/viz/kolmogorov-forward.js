// Mật độ của dx = −κx dt + dW từ x₀ = 2, và tỷ lệ thất nghiệp từ hai điểm xuất phát. Phá: κ = 0; không ai chuyển trạng thái.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['irr', 'revert'];
export const X0 = 2, DEL = 0.1, FIND = 0.9;
export const law = (t, k) => (k ? [X0 * Math.exp(-k * t), (1 - Math.exp(-2 * k * t)) / (2 * k)] : [X0, t]);
export const dens = (x, t, k) => { const [m, v] = law(t, k); return Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v); };
export const stat = (x, k) => Math.sqrt(k / Math.PI) * Math.exp(-k * x * x);
export const u = (t, u0, stuck) => (stuck ? u0 : DEL / (DEL + FIND) + (u0 - DEL / (DEL + FIND)) * Math.exp(-(DEL + FIND) * t));
export const mount = simple({
  labels: { irr: { vi: 'Λ bất khả quy', en: 'Λ is irreducible' }, revert: { vi: 'Có lực kéo về', en: 'The drift pulls back' } }, init: { t: 0.5, kap: 1 },
  sliders: [['t', { vi: 'Thời gian t', en: 'Time t' }, s => `t = ${num(s.t, 1)}`, 0.1, 6, 0.1], ['kap', { vi: 'Lực kéo về κ', en: 'Pull κ' }, s => `κ = ${num(s.kap, 1)}`, 0.2, 2, 0.1, s => s.k === 'revert']],
  say(s) {
    const b = s.k === 'revert', i = s.k === 'irr', [m, v] = law(s.t, b ? 0 : s.kap);
    return [L(`Trung bình ${num(m, 2)}, phương sai ${num(v, 2)}. `, `Mean ${num(m, 2)}, variance ${num(v, 2)}. `) + `u = ${num(u(s.t, 1, i), 3)}; ${num(u(s.t, 0, i), 3)}.`,
      b ? L('Không có lực kéo về, mật độ phẳng dần và không dừng ở đâu.', 'Without a pull back the density keeps flattening and never settles.') : i ? L('Không ai đổi trạng thái, nên hai nền kinh tế giữ nguyên khác biệt ban đầu.', 'No one changes state, so the two economies keep their initial difference.') : L('Khuếch tán trải khối lượng ra, độ dời kéo về giữa. Khi hai dòng cân bằng, mật độ đứng yên.', 'Diffusion spreads the mass and the drift pulls it to the middle. When the two flows balance, the density stands still.'),
      [[!b, L('g(x, t) → mật độ dừng', 'g(x, t) → the stationary density'), L('Không có mật độ dừng', 'No stationary density')], [!i, L('u(t) → 0,1 từ mọi điểm xuất phát', 'u(t) → 0.1 from every start'), L('Mọi u đều dừng', 'Every u is stationary')]]];
  },
  plots: [[{ vi: 'Mật độ g(x, t) (nét mảnh: mật độ dừng)', en: 'Density g(x, t) (thin: stationary density)' }, (s, F) => {
    const b = s.k === 'revert', P = F({ x: [-4, 6], y: [0, 1.3], sx: 2, sy: 0.5, xl: 'x' }), X = range(-4, 6, 200);
    if (!b) P.curve('faint', X.map(x => [x, stat(x, s.kap)])); P.curve(b ? 'main red' : 'main', X.map(x => [x, dens(x, s.t, b ? 0 : s.kap)]));
  }], [{ vi: 'Tỷ lệ thất nghiệp từ u(0) = 1 và u(0) = 0', en: 'Unemployment rate from u(0) = 1 and u(0) = 0' }, (s, F) => {
    const i = s.k === 'irr', P = F({ x: [0, 6], y: [-0.05, 1.1], sx: 2, sy: 0.5, xl: 't' }), T = range(0, 6, 120);
    if (!i) P.line('dash', 0, 0.1, 6, 0.1); P.curve(i ? 'main red' : 'main', T.map(t => [t, u(t, 1, i)])); P.curve('faint', T.map(t => [t, u(t, 0, i)])); P.dot(i ? 'dot red' : 'dot', s.t, u(s.t, 1, i)); P.dot('hole', s.t, u(s.t, 0, i));
  }]],
});
