// Ba kỳ, lợi ích CRRA, của cải 1. Trái: kế hoạch của kỳ 0, điều kỳ 0 dự đoán và điều xảy ra. Phải: tiêu dùng kỳ 0 theo σ của người hiểu mình và người ngây thơ.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['exponential', 'sophisticated'];
export const u = (c, s) => (Math.abs(s - 1) < 1e-9 ? Math.log(c) : c ** (1 - s) / (1 - s));
export const share = (b, d, s) => 1 / (1 + (b * d) ** (1 / s));                       // phần kỳ 1 lấy của số còn lại
const first = (b, d, s, m) => 1 / (1 + (b * (d * m ** (1 - s) + d * d * (1 - m) ** (1 - s))) ** (1 / s));   // m: phần mà kỳ 0 tin kỳ 1 sẽ lấy
const path = (c, m) => [c, m * (1 - c), (1 - m) * (1 - c)];
// plan: cam kết; think: điều kỳ 0 tin; real: điều xảy ra
export const solve = (b, d, s, naive) => { const m = share(b, d, s), p = share(1, d, s), c = first(b, d, s, p), k = naive ? c : first(b, d, s, m); return { plan: path(c, p), think: path(k, naive ? p : m), real: path(k, m) }; };
export const U0 = ([x, y, z], b, d, s) => u(x, s) + b * (d * u(y, s) + d * d * u(z, s));
// Phần của cải sẵn lòng bỏ để cam kết: tìm quy mô t mà kế hoạch cam kết với của cải t cho cùng U0
export const pay = (b, d, s, naive) => { const { plan, real } = solve(b, d, s, naive), v = U0(real, b, d, s); let lo = 0.2, hi = 1; for (let i = 0; i < 50; i++) { const t = (lo + hi) / 2; if (U0(plan.map(c => c * t), b, d, s) > v) hi = t; else lo = t; } return 1 - hi; };
const D = 0.95, same = (a, b) => a.every((x, i) => Math.abs(x - b[i]) < 1e-6);

export const mount = simple({
  labels: { exponential: { vi: 'Chiết khấu mũ (b = 1)', en: 'Exponential discounting (b = 1)' }, sophisticated: { vi: 'Đoán đúng hành vi của mình', en: 'Predicts own behaviour' } },
  init: { b: 1, s: 0.5 }, broken: { exponential: { b: 0.5 }, sophisticated: { b: 0.5 } },
  sliders: [['s', { vi: 'Hệ số CRRA', en: 'CRRA coefficient' }, s => `σ = ${num(s.s, 2)}`, 0.3, 4, 0.05], ['b', { vi: 'Thiên lệch hiện tại', en: 'Present bias' }, s => `b = ${num(s.b, 2)}`, 0.3, 0.95, 0.05, s => !s.k]],
  say(s) {
    const n = s.k === 'sophisticated', { plan, think, real } = solve(s.b, D, s.s, n), f = p => p.map(c => num(c, 3)).join('; '), w = pay(s.b, D, s.s, n), S = solve(s.b, D, s.s, false).real[0], N = plan[0];
    return [L(`Kế hoạch của kỳ 0: ${f(plan)}. Thực tế: ${f(real)}. Cam kết đáng ${num(100 * w, 1)}% của cải.`, `Plan of date 0: ${f(plan)}. What happens: ${f(real)}. Commitment is worth ${num(100 * w, 1)}% of wealth.`),
      !s.k ? L('Mọi kỳ xếp hạng tương lai giống nhau, nên kế hoạch được giữ và không cần trói tay ai. Hai đường ở hình phải trùng nhau.', 'All dates rank the future in the same way, so the plan is kept and nobody needs to be bound. The two curves on the right coincide.')
        : n ? L('Người ngây thơ tính theo kế hoạch, rồi tới kỳ 1 tiêu nhiều hơn dự định. Vì không thấy vấn đề, họ không hỏi mua cam kết, dù cam kết có giá trị.', 'The naif reckons with the plan, then spends more than intended at date 1. Seeing no problem, they do not ask for commitment, although it has value.')
          : L(`Người hiểu mình biết trước kỳ 1 sẽ tiêu quá tay nên chỉnh kỳ 0: ${Math.abs(S - N) < 5e-4 ? 'ở đây gần như không đổi' : S > N ? 'σ < 1, tiêu nhiều hơn người ngây thơ' : 'σ > 1, tiêu ít hơn người ngây thơ'}. Họ chịu trả tiền để cam kết.`, `The sophisticate foresees overspending at date 1 and adjusts date 0: ${Math.abs(S - N) < 5e-4 ? 'here almost no change' : S > N ? 'σ < 1, spending more than the naif' : 'σ > 1, spending less than the naif'}. They would pay for commitment.`),
      [[same(plan, real), L('Kế hoạch của kỳ 0 được thực hiện', 'The plan of date 0 is carried out'), L('Kỳ 1 bỏ kế hoạch của kỳ 0', 'Date 1 abandons the plan of date 0')], [same(think, real), L('Kỳ 0 dự đoán đúng', 'Date 0 predicts correctly'), L('Kỳ 0 dự đoán sai về mình', 'Date 0 mispredicts itself')]]];
  },
  plots: [[{ vi: 'Tiêu dùng (nét mảnh: kế hoạch, nét đậm: thực tế)', en: 'Consumption (thin: plan, thick: actual)' }, (s, F) => {
    const { plan, real } = solve(s.b, D, s.s, s.k === 'sophisticated'), top = Math.max(0.6, Math.ceil(10 * Math.max(plan[0], real[0]) + 0.5) / 10), P = F({ x: [-0.15, 2.25], y: [0, top], sx: 1, sy: 0.2, xl: L('kỳ', 'date') }), pt = p => p.map((c, t) => [t, c]);
    P.curve(s.k ? 'main red' : 'main', pt(real)); P.curve('faint', pt(plan)); pt(plan).forEach(([a, b]) => P.dot('hole', a, b, 5)); pt(real).forEach(([a, b]) => P.dot(s.k && Math.abs(b - plan[a]) > 1e-6 ? 'dot red' : 'dot', a, b, 4));
  }], [{ vi: 'Tiêu dùng kỳ 0 theo σ', en: 'Date 0 consumption against σ' }, (s, F) => {
    const X = range(0.3, 4, 150), a = X.map(x => [x, solve(s.b, D, x, false).real[0]]), b = X.map(x => [x, solve(s.b, D, x, true).real[0]]), hi = Math.min(1, Math.max(...a.map(p => p[1])) + 0.05), P = F({ x: [0, 4], y: [0.2, hi], sx: 1, sy: 0.2, xl: 'σ' });
    P.line('dash', 1, 0.2, 1, hi); P.curve('main', a); P.curve('faint', b); P.dot('dot', s.s, solve(s.b, D, s.s, false).real[0], 5); P.dot('hole', s.s, solve(s.b, D, s.s, true).real[0], 4);
    P.text('', 4, hi, L('nét đậm: hiểu mình; nét mảnh: ngây thơ', 'thick: sophisticate; thin: naif'), { anchor: 'end', dy: 14 });
  }]],
});
