// Họ hàm trên [0, 1]: sin(nx)/n có dãy con hội tụ đều; xⁿ thì không; hằng số n bị đẩy ra vô cùng.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['equi', 'bdd'];
export const fam = { base: (n, x) => Math.sin(n * x) / n, equi: (n, x) => x ** n, bdd: n => 0.25 * n };
export const gap = (k, n) => Math.max(...range(0, 1, 2000).map(x => Math.abs(fam[k](n, x) - fam[k](2 * n, x))));   // ‖fₙ − f₂ₙ‖
export const mount = simple({
  labels: { equi: { vi: 'Đồng liên tục', en: 'Equicontinuous' }, bdd: { vi: 'Bị chặn', en: 'Bounded' } }, init: { n: 4 },
  sliders: [['n', { vi: 'Chỉ số n', en: 'Index n' }, s => `n = ${s.n}`, 1, 20, 1]],
  say(s) {
    const k = s.k ?? 'base';
    return [`‖fₙ − f₂ₙ‖ = ${num(gap(k, s.n), 3)}.`, k === 'equi' ? L('Mọi hàm nằm trong [0; 1], nhưng đoạn dốc gần x = 1 ngày càng đứng. Khoảng cách giữa fₙ và f₂ₙ luôn là 1/4.', 'All functions stay in [0, 1], but the climb near x = 1 gets ever steeper. The distance between fₙ and f₂ₙ is always 1/4.') : k === 'bdd' ? L('Mỗi hàm là hằng số nên không uốn lượn, nhưng cả họ trôi lên mãi.', 'Each function is constant and does not wiggle, but the family drifts up forever.') : L('Độ dốc của mọi hàm không quá 1, và mọi giá trị bị chặn. Dãy hội tụ đều về 0.', 'Every function has slope at most 1 and values are bounded. The sequence converges uniformly to 0.'),
      [[!s.k, L('Có dãy con hội tụ đều', 'Some subsequence converges uniformly'), L('Không dãy con nào hội tụ đều', 'No subsequence converges uniformly')]]];
  },
  plots: [[{ vi: 'f₁, …, fₙ (đậm: fₙ)', en: 'f₁, …, fₙ (thick: fₙ)' }, (s, F) => { const k = s.k ?? 'base', P = F({ x: [0, 1], y: k === 'bdd' ? [0, 5] : [-0.2, 1], sx: 0.5, sy: k === 'bdd' ? 1 : 0.5, xl: 'x' }); for (let n = 1; n <= s.n; n++) P.curve(n === s.n ? (s.k ? 'main red' : 'main') : 'dash', range(0, 1, 240).map(x => [x, fam[k](n, x)])); }],
    [{ vi: '‖fₙ − f₂ₙ‖ theo n', en: '‖fₙ − f₂ₙ‖ against n' }, (s, F) => { const k = s.k ?? 'base', P = F({ x: [0, 20], y: k === 'bdd' ? [0, 5] : [0, 1], sx: 5, sy: k === 'bdd' ? 1 : 0.2, xl: 'n' }); P.curve(s.k ? 'main red' : 'main', range(1, 20, 19).map(n => [n, gap(k, n)])); P.dot(s.k ? 'dot red' : 'dot', s.n, gap(k, s.n)); }]],
});
