// Bốn đường AR(1) và trung bình theo thời gian của chúng. Phá: nghiệm đơn vị; mỗi đường có một mức riêng Z = ±2.
import { L, num } from '../core/vizkit.js';
import { normal, rng, simple } from '../core/simple.js';

export const CONDITIONS = ['root', 'ergodic'];
export const T = 400, LEVEL = [2, -2, 2, -2];
export function paths(k, a, seed = 11) {
  const r = rng(seed), rho = k === 'root' ? 1 : a;
  return LEVEL.map(z => { let x = k === 'root' ? 0 : normal(r) / Math.sqrt(1 - a * a), sum = 0; const p = [], m = []; for (let t = 1; t <= T; t++) { x = rho * x + normal(r); const y = x + (k === 'ergodic' ? z : 0); sum += y; p.push([t, y]); m.push([t, sum / t]); } return { p, m }; });
}
export const mount = simple({
  labels: { root: { vi: 'ρ(A) < 1', en: 'ρ(A) < 1' }, ergodic: { vi: 'Ergodic', en: 'Ergodic' } }, init: { a: 0.6 },
  sliders: [['a', { vi: 'Hệ số a', en: 'Coefficient a' }, s => `a = ${num(s.a, 2)}`, 0, 0.95, 0.05, s => s.k === 'root']],
  say(s) {
    const e = paths(s.k, s.a).map(q => q.m[T - 1][1]);
    return [L(`Trung bình của bốn đường sau ${T} kỳ: `, `Averages of the four paths after ${T} periods: `) + e.map(v => num(v, 2)).join('; ') + '.', s.k === 'root' ? L('Mọi cú sốc còn lại mãi mãi. Phương sai tăng theo thời gian và trung bình không ổn định.', 'Every shock stays forever. The variance grows with time and the averages do not settle.') : s.k ? L('Mỗi đường dừng quanh mức riêng 2 hoặc −2. Trung bình của một đường không cho biết trung bình 0 của phân phối.', 'Each path is stationary around its own level 2 or −2. The average of one path does not reveal the mean 0 of the distribution.') : L(`Phương sai dừng là ${num(1 / (1 - s.a ** 2), 2)}. Mọi đường có cùng trung bình dài hạn. a càng gần 1, hội tụ càng chậm.`, `The stationary variance is ${num(1 / (1 - s.a ** 2), 2)}. All paths share the same long-run average. The closer a is to 1, the slower the convergence.`),
      [[s.k !== 'root', L('Có nghiệm dừng', 'A stationary solution exists'), L('Không có nghiệm dừng', 'No stationary solution')], [!s.k, L('Trung bình theo thời gian → E[x]', 'Time averages → E[x]'), L('Trung bình theo thời gian không về E[x]', 'Time averages do not reach E[x]')]]];
  },
  plots: [[{ vi: 'Bốn đường đi', en: 'Four paths' }, (s, F) => { const R = s.k === 'root' ? 40 : 10, P = F({ x: [0, T], y: [-R, R], sx: 100, sy: R / 2, xl: 't' }); paths(s.k, s.a).forEach((q, i) => P.curve(i ? 'faint' : s.k ? 'main red' : 'main', q.p)); }],
    [{ vi: 'Trung bình theo thời gian của mỗi đường', en: 'Time average of each path' }, (s, F) => { const R = s.k === 'root' ? 20 : 4, P = F({ x: [0, T], y: [-R, R], sx: 100, sy: R / 2, xl: 't' }); P.line('dash', 0, 0, T, 0); paths(s.k, s.a).forEach((q, i) => P.curve(i ? 'faint' : s.k ? 'main red' : 'main', q.m)); }]],
});
