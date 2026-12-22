// Hai trạng thái (việc làm, thất nghiệp): tỷ lệ thất nghiệp từ hai điểm đầu. Phá: không thông nhau; đổi chỗ mỗi kỳ.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['irr', 'aper'];
export const path = (s, f, u, n) => { const p = [u]; for (let i = 0; i < n; i++) p.push(p.at(-1) * (1 - f) + (1 - p.at(-1)) * s); return p; };
export const mount = simple({
  labels: { irr: { vi: 'Bất khả quy', en: 'Irreducible' }, aper: { vi: 'Phi chu kỳ', en: 'Aperiodic' } }, init: { s: 0.1, f: 0.3 }, broken: { irr: { s: 0, f: 0 }, aper: { s: 1, f: 1 } },
  sliders: [['s', { vi: 'Xác suất mất việc s', en: 'Separation probability s' }, q => `s = ${num(q.s)}`, 0.02, 0.6, 0.02, q => q.k], ['f', { vi: 'Xác suất tìm việc f', en: 'Finding probability f' }, q => `f = ${num(q.f)}`, 0.02, 0.9, 0.02, q => q.k]],
  say: q => [q.k ? `λ₂ = ${num(1 - q.s - q.f, 0)}.` : `u* = s/(s + f) = ${num(q.s / (q.s + q.f), 3)}, λ₂ = 1 − s − f = ${num(1 - q.s - q.f)}.`,
    q.k === 'irr' ? L('Không ai đổi trạng thái. Mọi tỷ lệ ban đầu đều giữ nguyên, nên có vô số phân phối dừng.', 'Nobody changes state. Every initial share persists, so there are infinitely many stationary distributions.') : q.k ? L('Mọi người đổi chỗ mỗi kỳ. Chỉ 50% là dừng, nhưng các điểm khác dao động mãi.', 'Everybody switches each period. Only 50% is stationary, and all other starting points oscillate forever.') : L('Khoảng cách giữa hai đường nhân với |λ₂| mỗi kỳ. Sau vài kỳ, điểm đầu không còn quan trọng.', 'The distance between the two paths is multiplied by |λ₂| each period. After a few periods the starting point no longer matters.'),
    [[q.k !== 'irr', L('Phân phối dừng duy nhất', 'A unique stationary distribution'), L('Vô số phân phối dừng', 'Infinitely many stationary distributions')], [!q.k, L('Hội tụ từ mọi điểm đầu', 'Convergence from every starting point'), L('Không quên điểm đầu', 'The starting point is not forgotten')]]],
  plots: [[{ vi: 'Tỷ lệ thất nghiệp từ hai điểm đầu', en: 'The unemployment share from two starting points' }, (q, F) => { const P = F({ x: [0, 20], y: [0, 1], sx: 5, sy: 0.5, xl: 't', yl: 'u' }), c = q.k ? 'main red thin2' : 'main thin2'; for (const u of [0.9, 0]) { const p = path(q.s, q.f, u, 20); P.curve(c, p.map((v, i) => [i, v])); p.forEach((v, i) => P.dot(q.k ? 'dot red' : 'dot', i, v, 2.5)); } if (!q.k) P.line('dash', 0, q.s / (q.s + q.f), 20, q.s / (q.s + q.f)); }],
    [{ vi: 'uₜ₊₁ theo uₜ', en: 'uₜ₊₁ against uₜ' }, (q, F) => { const P = F({ x: [0, 1], y: [0, 1], sx: 0.5, sy: 0.5, xl: 'uₜ' }); P.line('dash', 0, 0, 1, 1); P.line(q.k ? 'main red' : 'main', 0, q.s, 1, 1 - q.f); const w = []; let u = 0.9; w.push([u, 0]); for (const v of path(q.s, q.f, 0.9, 8).slice(1)) { w.push([u, v], [v, v]); u = v; } P.curve('faint', w); }]],
});
