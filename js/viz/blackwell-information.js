// Hai trạng thái, hai tín hiệu, niềm tin ban đầu 1/2. Mặc định Q = PM. Phá: P đôi khi chứng minh θ2, Q đôi khi chứng minh θ1.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['order'];
export const mul = (P, M) => P.map(r => M[0].map((_, j) => r.reduce((s, x, i) => s + x * M[i][j], 0)));
export const exps = (k, g) => { const P = k ? [[1, 0], [0.5, 0.5]] : [[0.8, 0.2], [0.3, 0.7]]; return [P, k ? [[0.5, 0.5], [0, 1]] : mul(P, [[1 - g, g], [g, 1 - g]])]; };
// Hậu nghiệm của θ1: [xác suất thấy tín hiệu, hậu nghiệm]
export const post = P => [0, 1].map(j => { const t = (P[0][j] + P[1][j]) / 2; return [t, t ? P[0][j] / 2 / t : 0]; });
export const W = (P, t) => post(P).reduce((s, [q, v]) => s + q * Math.max(0, v - t), 0);
// Vùng (P(chọn | θ2), P(chọn | θ1)) đạt được
export const region = P => { const [a, b] = [0, 1].map(j => [P[1][j], P[0][j]]).sort((x, y) => y[1] * x[0] - x[1] * y[0]); return [[0, 0], a, [1, 1], b]; };
export const mount = simple({
  labels: { order: { vi: 'Q là P cộng thêm nhiễu', en: 'Q is P plus noise' } }, init: { g: 0.2, t: 0.5 }, broken: { order: { t: 0.7 } },
  sliders: [['g', { vi: 'Xác suất báo nhầm tín hiệu của P', en: 'Probability of misreporting the signal of P' }, s => L(`Xác suất báo nhầm ${num(s.g, 2)}`, `Misreports with ${num(s.g, 2)}`), 0, 0.5, 0.05, s => s.k], ['t', { vi: 'Ngưỡng hành động t', en: 'Action threshold t' }, s => L(`Ngưỡng hành động t = ${num(s.t, 2)}`, `Threshold t = ${num(s.t, 2)}`), 0.05, 0.95, 0.05]],
  say(s) {
    const [P, Q] = exps(s.k, s.g), a = W(P, s.t), b = W(Q, s.t), all = range(0, 1, 200).every(t => W(P, t) >= W(Q, t) - 1e-12);
    return [L(`Bài toán: hành động khi xác suất θ₁ vượt t; hành động cho ${num(1 - s.t, 2)} nếu θ₁ và ${num(-s.t, 2)} nếu θ₂, không hành động cho 0. Giá trị: P ${num(a, 3)}, Q ${num(b, 3)}.`, `Problem: act when the probability of θ₁ exceeds t; acting pays ${num(1 - s.t, 2)} in θ₁ and ${num(-s.t, 2)} in θ₂, not acting pays 0. Value: P ${num(a, 3)}, Q ${num(b, 3)}.`),
      s.k ? L('Vùng của Q nhô ra ngoài vùng của P và ngược lại. Ai cần gần chắc chắn về θ₁ mới hành động (t cao) thì chọn Q. Ai luôn hành động trừ khi gần chắc là θ₂ (t thấp) thì chọn P. Không ai đúng cho mọi người.', 'The region of Q sticks out of the region of P and vice versa. Someone who acts only when nearly sure of θ₁ (high t) picks Q. Someone who acts unless nearly sure of θ₂ (low t) picks P. Neither is right for everyone.') : L('Mọi điểm mà Q làm được thì P cũng làm được, bằng cách tự thêm nhiễu. Vì thế đường giá trị của P không bao giờ nằm dưới, với mọi ngưỡng t.', 'Every point that Q can reach P can reach too, by adding the noise itself. So the value curve of P never lies below, for any threshold t.'),
      [[a >= b - 1e-12, L('Ở bài toán này: P không kém Q', 'In this problem: P is no worse than Q'), L('Ở bài toán này: Q có ích hơn P', 'In this problem: Q is more useful than P')], [all, L('P không kém Q với mọi người ra quyết định', 'P is no worse than Q for every decision maker'), L('Không xếp hạng được P và Q', 'P and Q cannot be ranked')]]];
  },
  plots: [[{ vi: 'Các xác suất hành động đạt được (tô nền: P)', en: 'Attainable action probabilities (shaded: P)' }, (s, F) => {
    const Pn = F({ x: [0, 1.02], y: [0, 1.02], sx: 0.5, sy: 0.5, xl: L('khi θ₂', 'in θ₂'), yl: L('khi θ₁', 'in θ₁') }), [P, Q] = exps(s.k, s.g), rp = region(P), rq = region(Q); Pn.poly(rp); Pn.curve('main', [...rp, rp[0]]); Pn.curve(s.k ? 'main red' : 'dash', [...rq, rq[0]]);
  }], [{ vi: 'Giá trị theo ngưỡng t (chấm đặc xanh: P)', en: 'Value against the threshold t (solid blue dot: P)' }, (s, F) => {
    const Pn = F({ x: [0, 1.02], y: [0, 0.52], sx: 0.5, sy: 0.1, xl: 't' }), [P, Q] = exps(s.k, s.g), X = range(0, 1, 200); Pn.curve('faint', X.map(t => [t, Math.max(0, 0.5 - t)])); Pn.curve('main', X.map(t => [t, W(P, t)])); Pn.curve(s.k ? 'main red' : 'dash', X.map(t => [t, W(Q, t)])); Pn.dot('dot', s.t, W(P, s.t), 5); Pn.dot(s.k ? 'dot red' : 'hole', s.t, W(Q, s.t), 5); Pn.text('', 0.02, 0.06, L('nét mảnh: không có tín hiệu', 'thin: no signal'), { dy: 0 });
  }]],
});
