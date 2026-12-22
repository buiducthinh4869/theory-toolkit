// θ ~ N(0, 1), tín hiệu có độ chính xác τ. Phá tính chuẩn: θ = ±1. Phá độc lập: các sai số tương quan 0,5.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['normal', 'indep'];
export const C = 0.5;
export const claimed = (n, t) => 1 / (1 + n * t), trueVar = (n, t, c) => 1 / (1 + (n ? n * t / (1 + (n - 1) * c) : 0));
export const linear = (s, t) => t / (1 + t) * s, twoPoint = (s, t) => Math.tanh(t * s);
export const mount = simple({
  labels: { normal: { vi: 'Chuẩn đồng thời', en: 'Jointly normal' }, indep: { vi: 'Sai số độc lập', en: 'Independent errors' } }, init: { s: 1.5, t: 1, n: 4 },
  sliders: [['s', { vi: 'Tín hiệu s', en: 'Signal s' }, s => `s = ${num(s.s, 1)}`, -3, 3, 0.1, s => s.k === 'indep'], ['t', { vi: 'Độ chính xác của tín hiệu τ', en: 'Signal precision τ' }, s => `τ = ${num(s.t, 1)}`, 0.2, 4, 0.1], ['n', { vi: 'Số tín hiệu n', en: 'Number of signals n' }, s => `n = ${s.n}`, 0, 20, 1, s => s.k === 'normal']],
  say(s) {
    if (s.k === 'normal') { const m = twoPoint(s.s, s.t); return [`E[θ|s] = ${num(m, 3)}, Var(θ|s) = ${num(1 - m * m, 3)}.`, L('θ chỉ nhận −1 hoặc 1. Kỳ vọng có điều kiện là đường cong, và tín hiệu mạnh làm niềm tin chắc hơn tín hiệu gần 0.', 'θ takes only the values −1 and 1. The conditional mean is a curve, and a strong signal makes the belief firmer than a signal near 0.'), [[false, '', L('E[θ|s] không tuyến tính theo s', 'E[θ|s] is not linear in s')], [false, '', L('Phương sai phụ thuộc s', 'The variance depends on s')]]]; }
    const v = trueVar(s.n, s.t, s.k ? C : 0), w = claimed(s.n, s.t);
    return [L(`Phương sai sau ${s.n} tín hiệu: ${num(v, 3)}. Công thức cộng độ chính xác: ${num(w, 3)}.`, `Variance after ${s.n} signals: ${num(v, 3)}. The formula that adds precisions: ${num(w, 3)}.`), s.k ? L('Các sai số có phần chung không trung bình hóa được. Người cộng độ chính xác tự tin quá mức.', 'The errors share a part that does not average out. Someone who adds precisions is overconfident.') : L('Mỗi tín hiệu cộng thêm τ vào độ chính xác. Trung bình sau là trung bình có trọng số của 0 và s.', 'Each signal adds τ to the precision. The posterior mean is a weighted average of 0 and s.'), [[true, L('E[θ|s] tuyến tính theo s', 'E[θ|s] is linear in s'), ''], [Math.abs(v - w) < 1e-9, L('Độ chính xác cộng dồn', 'Precisions add'), L('Độ chính xác không cộng dồn', 'Precisions do not add')]]];
  },
  plots: [[{ vi: 'E[θ|s] sau một tín hiệu', en: 'E[θ|s] after one signal' }, (s, F) => {
    const P = F({ x: [-3, 3], y: [-2.6, 2.6], sx: 1, sy: 1, xl: 's' }), b = s.k === 'normal', f = b ? twoPoint : linear;
    P.line('faint', -3, -3, 3, 3); if (b) P.line('dash', -3, linear(-3, s.t), 3, linear(3, s.t)); P.curve(b ? 'main red' : 'main', range(-3, 3, 120).map(x => [x, f(x, s.t)])); P.dot(b ? 'dot red' : 'dot', s.s, f(s.s, s.t));
  }], [{ vi: 'Phương sai có điều kiện', en: 'Conditional variance' }, (s, F) => {
    if (s.k === 'normal') { const P = F({ x: [-3, 3], y: [0, 1.1], sx: 1, sy: 0.5, xl: 's' }); P.line('dash', -3, claimed(1, s.t), 3, claimed(1, s.t)); P.curve('main red', range(-3, 3, 120).map(x => [x, 1 - twoPoint(x, s.t) ** 2])); P.dot('dot red', s.s, 1 - twoPoint(s.s, s.t) ** 2); return; }
    const P = F({ x: [0, 20], y: [0, 1.1], sx: 5, sy: 0.5, xl: 'n' }), N = range(0, 20, 20);
    if (s.k) P.curve('dash', N.map(n => [n, claimed(n, s.t)])); P.curve(s.k ? 'main red' : 'main', N.map(n => [n, trueVar(n, s.t, s.k ? C : 0)])); P.dot(s.k ? 'dot red' : 'dot', s.n, trueVar(s.n, s.t, s.k ? C : 0));
  }]],
});
