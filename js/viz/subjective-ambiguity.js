// Bình Ellsberg: 1/3 đỏ, đen b, vàng 2/3 − b. Mặc định: một niềm tin b. Phá: tập niềm tin b ∈ [1/3 − d, 1/3 + d].
import { L, num } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['sure'];
export const beliefs = s => (s.k ? [1 / 3 - s.d, 1 / 3 + s.d] : [s.b, s.b]);
// Giá trị của cược trả R, B, Y (lợi ích) khi niềm tin về đen nằm trong [lo, hi]
export const value = ([r, b, y], [lo, hi]) => Math.min(...[lo, hi].map(q => r / 3 + q * b + (2 / 3 - q) * y));
export const BETS = { I: [1, 0, 0], II: [0, 1, 0], III: [1, 0, 1], IV: [0, 1, 1] };
const cmp = d => (Math.abs(d) < 1e-9 ? 0 : Math.sign(d)), rel = d => ['≺', '~', '≻'][cmp(d) + 1];
export const mount = simple({
  labels: { sure: { vi: 'Độc lập đầy đủ (kéo theo sure-thing)', en: 'Full independence (implies sure-thing)' } }, init: { b: 0.25, d: 0.2 },
  sliders: [['b', { vi: 'Niềm tin về xác suất của đen', en: 'Belief about the probability of black' }, s => L(`Tin P(đen) = ${num(s.b, 2)}`, `Believes P(black) = ${num(s.b, 2)}`), 0, 0.66, 0.01, s => s.k], ['d', { vi: 'Độ rộng của tập niềm tin', en: 'Width of the set of beliefs' }, s => L(`P(đen) nằm giữa ${num(1 / 3 - s.d, 2)} và ${num(1 / 3 + s.d, 2)}`, `P(black) between ${num(1 / 3 - s.d, 2)} and ${num(1 / 3 + s.d, 2)}`), 0.03, 0.33, 0.01, s => !s.k]],
  say(s) {
    const C = beliefs(s), v = Object.fromEntries(Object.entries(BETS).map(([n, f]) => [n, value(f, C)])), a = v.I - v.II, b = v.III - v.IV, same = cmp(a) === cmp(b), e = Math.max(0, value([0, 0.5, 0.5], C) - value(BETS.II, C));
    return [`I = ${num(v.I, 3)}, II = ${num(v.II, 3)}, III = ${num(v.III, 3)}, IV = ${num(v.IV, 3)}. I ${rel(a)} II, III ${rel(b)} IV.`,
      s.k ? L('Mỗi cược được chấm theo niềm tin xấu nhất cho nó. Cược II sợ ít bi đen, cược III sợ ít bi vàng. I và IV không phụ thuộc tỷ lệ chưa biết, nên cả hai được chuộng. Trộn đen với vàng cũng xóa được sự mơ hồ, nên đường bàng quan gãy ở đường chéo.', 'Each bet is scored by the belief that is worst for it. Bet II fears few black balls, bet III fears few yellow ones. I and IV do not depend on the unknown proportion, so both are favoured. Mixing black and yellow also removes the ambiguity, so indifference curves have a kink on the diagonal.') : L('Có một niềm tin duy nhất. III và IV là I và II cộng thêm cùng một phần thưởng khi ra vàng, nên hai phép so sánh luôn cùng chiều. Đường bàng quan thẳng.', 'There is a single belief. III and IV are I and II plus the same prize on yellow, so the two comparisons always point the same way. Indifference curves are straight.'),
      [[same, L('I so với II cùng chiều với III so với IV', 'I against II agrees with III against IV'), L('I hơn II nhưng IV hơn III', 'I beats II but IV beats III')], [!s.k, L('Lựa chọn cho biết một xác suất của đen', 'Choices reveal one probability of black'), L('Không có một xác suất nào giải thích cả hai lựa chọn', 'No single probability explains both choices')]]];
  },
  plots: [[{ vi: 'Lợi ích kỳ vọng của bốn cược theo P(đen)', en: 'Expected utility of the four bets against P(black)' }, (s, F) => {
    const P = F({ x: [0, 0.7], y: [0, 1.05], sx: 0.2, sy: 0.5, xl: L('P(đen)', 'P(black)') }), [lo, hi] = beliefs(s), f = (n, q) => value(BETS[n], [q, q]);
    if (s.k) P.poly([[lo, 0], [lo, 1.05], [hi, 1.05], [hi, 0]]); else P.line('dash', s.b, 0, s.b, 1.05);
    for (const [n, x] of [['I', 0.02], ['II', 0.6], ['III', 0.1], ['IV', 0.02]]) { P.line(n === 'II' || n === 'III' ? (s.k ? 'main red' : 'main') : 'faint', 0, f(n, 0), 2 / 3, f(n, 2 / 3)); P.text('', x, f(n, x), n, { dy: -7 }); const q = f(n, lo) <= f(n, hi) ? lo : hi; P.dot(n === 'II' || n === 'III' ? 'dot' : 'hole', q, f(n, q), 5); }
  }], [{ vi: 'Phương án trả x khi đen, y khi vàng, 0 khi đỏ', en: 'Acts paying x on black, y on yellow, 0 on red' }, (s, F) => {
    const P = F({ x: [0, 1.6], y: [0, 1.6], sx: 0.5, sy: 0.5, xl: L('x (đen)', 'x (black)'), yl: L('y (vàng)', 'y (yellow)') }), C = beliefs(s); P.line('faint', 0, 0, 1.6, 1.6);
    for (const c of [0.1, 0.2, value([0, 0.5, 0.5], C), 0.5, 0.7]) { const m = 1.5 * c, cls = s.k ? 'main red' : 'main'; P.line(cls, 0, c / (2 / 3 - C[1]), m, m); P.line(cls, m, m, 1.6, (c - 1.6 * C[0]) / (2 / 3 - C[0])); }
    P.dot('dot', 1, 0, 5); P.dot('dot', 0, 1, 5); P.dot('hole', 0.5, 0.5, 5); P.line('dash', 1, 0, 0, 1); P.text('', 0.5, 0.5, L('trộn một nửa', 'half and half'), { dx: 10, dy: -6 });
  }]],
});
