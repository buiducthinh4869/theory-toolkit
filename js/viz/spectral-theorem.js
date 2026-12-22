// x'Ax trên đường tròn đơn vị. Đối xứng: cực trị nằm đúng tại véctơ riêng. Không đối xứng: lệch.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['sym'];
export const eig = (a, b, c, d) => { const m = (a + d) / 2, q = Math.sqrt(((a - d) / 2) ** 2 + b * c); return [m + q, m - q]; };   // trị riêng thực
export const quad = (s, t) => { const x = Math.cos(t), y = Math.sin(t); return 2 * x * x + (s.b + s.c) * x * y + y * y; };
export const angle = (s, l) => (Math.abs(s.b) > 1e-9 ? Math.atan2(l - 2, s.b) : Math.abs(l - 2) < 1e-9 ? 0 : Math.PI / 2);          // hướng riêng của [[2, b], [c, 1]]
const lower = s => (s.k ? 0 : s.b);
export const mount = simple({
  labels: { sym: { vi: 'A đối xứng', en: 'A is symmetric' } }, init: { b: 1 },
  sliders: [['b', { vi: 'Phần tử ngoài đường chéo b', en: 'Off-diagonal entry b' }, s => `b = ${num(s.b, 1)}`, -1.2, 1.2, 0.1]],
  say(s) {
    const c = lower(s), [l1, l2] = eig(2, s.b, c, 1), m = Math.max(...range(0, Math.PI, 2000).map(t => quad({ b: s.b, c }, t)));
    return [`a₁₂ = ${num(s.b, 1)}, a₂₁ = ${num(c, 1)}. λ = ${num(l1)}; ${num(l2)}. max x′Ax = ${num(m)}.`, s.k ? L('Hai hướng riêng không vuông góc, và cực đại của x′Ax không nằm tại véctơ riêng.', 'The eigendirections are not perpendicular, and the maximum of x′Ax is not at an eigenvector.') : L('Hai hướng riêng luôn vuông góc. Dọc theo chúng x′Ax đạt lớn nhất và nhỏ nhất.', 'The two eigendirections are always perpendicular. Along them x′Ax is largest and smallest.'),
      [[!s.k, L('Véctơ riêng vuông góc', 'Perpendicular eigenvectors'), L('Véctơ riêng không vuông góc', 'Eigenvectors are not perpendicular')], [Math.abs(m - l1) < 1e-3, L('max x′Ax = trị riêng lớn nhất', 'max x′Ax = largest eigenvalue'), L('max x′Ax lớn hơn mọi trị riêng', 'max x′Ax exceeds every eigenvalue')]]];
  },
  plots: [[{ vi: 'Đường tròn đơn vị, ảnh của nó và các hướng riêng', en: 'The unit circle, its image and the eigendirections' }, (s, F) => {
    const P = F({ x: [-3.4, 3.4], y: [-2.6, 2.6], sx: 1, sy: 1 }), c = lower(s), T = range(0, 2 * Math.PI, 160), col = s.k ? 'main red' : 'main'; P.curve('faint', T.map(t => [Math.cos(t), Math.sin(t)])); P.curve(col, T.map(t => [2 * Math.cos(t) + s.b * Math.sin(t), c * Math.cos(t) + Math.sin(t)]));
    for (const l of eig(2, s.b, c, 1)) { const t = angle({ b: s.b }, l); P.arrow(col, 0, 0, l * Math.cos(t), l * Math.sin(t)); }
  }], [{ vi: 'x′Ax theo góc của x', en: 'x′Ax against the angle of x' }, (s, F) => {
    const P = F({ x: [0, 180], y: [-1, 3.5], sx: 45, sy: 1, xl: '°' }), c = lower(s); P.curve(s.k ? 'main red' : 'main', range(0, 180, 180).map(d => [d, quad({ b: s.b, c }, d * Math.PI / 180)]));
    for (const l of eig(2, s.b, c, 1)) { const t = (angle({ b: s.b }, l) + Math.PI) % Math.PI; P.dot('dot', t * 180 / Math.PI, quad({ b: s.b, c }, t)); }
  }]],
});
