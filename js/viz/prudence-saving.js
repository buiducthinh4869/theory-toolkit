// Hai kỳ, β = R = 1, w = 1, thu nhập kỳ hai 1 ± e. Mặc định CRRA hệ số g. Phá: lợi ích bậc hai, v' = 3 − c.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['prud'];
export const mu = (k, g, c) => (k ? 3 - c : c ** -g);
export const emu = (k, g, s, e) => (mu(k, g, 1 + s + e) + mu(k, g, 1 + s - e)) / 2;
export function saving(k, g, e) {
  let a = 0, b = 0.999;
  if (mu(k, g, 1) >= emu(k, g, 0, e) - 1e-13) return 0;
  for (let i = 0; i < 80; i++) { const s = (a + b) / 2; if (mu(k, g, 1 - s) < emu(k, g, s, e)) a = s; else b = s; }
  return (a + b) / 2;
}
export const mount = simple({
  labels: { prud: { vi: 'v‴ > 0: lợi ích biên lồi', en: 'v‴ > 0: convex marginal utility' } }, init: { g: 2, e: 0.5 },
  sliders: [['e', { vi: 'Độ lớn rủi ro e', en: 'Size of the risk e' }, s => L(`Thu nhập năm sau: ${num(1 - s.e, 2)} hoặc ${num(1 + s.e, 2)}`, `Income next year: ${num(1 - s.e, 2)} or ${num(1 + s.e, 2)}`), 0.05, 0.8, 0.05], ['g', { vi: 'Hệ số ngại rủi ro tương đối', en: 'Relative risk aversion' }, s => `γ = ${num(s.g, 1)}`, 0.5, 5, 0.5, s => s.k]],
  say(s) {
    const x = saving(s.k, s.g, s.e), m0 = mu(s.k, s.g, 1), m1 = emu(s.k, s.g, 0, s.e);
    return [L(`Lợi ích biên kỳ vọng của năm sau khi chưa tiết kiệm: ${num(m1, 3)}, không rủi ro là ${num(m0, 3)}. Tiết kiệm s* = ${num(x, 3)}.`, `Expected marginal utility next year before saving: ${num(m1, 3)}, against ${num(m0, 3)} without risk. Saving s* = ${num(x, 3)}.`),
      s.k ? L('Lợi ích biên là đường thẳng, nên ngày tốt bù đúng ngày xấu. Người này ngại rủi ro nhưng quyết định tiết kiệm chỉ nhìn trung bình.', 'Marginal utility is a straight line, so good days offset bad days exactly. This person is risk averse, but the saving decision looks only at the mean.') : L('Lợi ích biên lồi: ngày xấu đẩy nó lên nhiều hơn mức ngày tốt kéo xuống. Trung bình nằm trên đường cong, nên để dành đáng giá hơn. Không có rủi ro thì tiết kiệm bằng 0.', 'Marginal utility is convex: a bad day raises it by more than a good day lowers it. The average lies above the curve, so saving is worth more. Without risk saving would be 0.'),
      [[x > 1e-6, L('Rủi ro thu nhập làm tăng tiết kiệm', 'Income risk raises saving'), L('Rủi ro thu nhập không làm đổi tiết kiệm', 'Income risk leaves saving unchanged')], [x > 1e-6, L('Tiêu dùng tăng theo kỳ vọng: E c₂ > c₁', 'Expected consumption growth: E c₂ > c₁'), L('Tiêu dùng không đổi theo kỳ vọng: E c₂ = c₁', 'No expected growth: E c₂ = c₁')]]];
  },
  plots: [[{ vi: 'Lợi ích biên của năm sau khi chưa tiết kiệm', en: 'Marginal utility next year before saving' }, (s, F) => {
    const lo = 1 - s.e, hi = 1 + s.e, ylo = mu(s.k, s.g, lo), yhi = mu(s.k, s.g, hi), top = Math.max(3, 1.05 * (ylo + yhi)), unit = 10 ** Math.floor(Math.log10(top / 2)), step = unit * (top / unit > 10 ? 5 : top / unit > 4 ? 2 : 1), P = F({ left: top > 100 ? 42 : 34, x: [0, 2], y: [0, top], sx: 0.5, sy: step, xl: 'c', yl: "v'" }), m = (ylo + yhi) / 2;
    P.curve(s.k ? 'main red' : 'main', range(0.05, 2, 240).map(c => [c, mu(s.k, s.g, c)])); P.line('dash', lo, ylo, hi, yhi); P.dot('hole', lo, ylo, 5); P.dot('hole', hi, yhi, 5); P.line('faint', 1, 0, 1, top); P.dot('dot', 1, m, 6); P.dot('hole', 1, mu(s.k, s.g, 1), 4); P.text('', 1, m, L('kỳ vọng', 'expected'), { dx: 10, dy: -6 });
  }], [{ vi: 'Tiết kiệm s* theo độ lớn rủi ro e', en: 'Saving s* against the size of the risk e' }, (s, F) => {
    const P = F({ x: [0, 0.85], y: [-0.05, 0.75], sx: 0.2, sy: 0.2, xl: 'e', yl: 's*' }); P.curve(s.k ? 'main red' : 'main', range(0, 0.8, 80).map(e => [e, saving(s.k, s.g, e)])); P.dot('dot', s.e, saving(s.k, s.g, s.e), 6);
  }]],
});
