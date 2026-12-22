// Quy nạp như hàng domino: S(n) đúng tới đâu. Bên phải: xⁿ hội tụ từng điểm nhưng không đều.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['base', 'step'];
// Số quân đổ trong N quân: base = quân đầu đổ, gap = bước quy nạp hỏng tại quân này (0 = không hỏng)
export const fallen = (N, base, gap) => (!base ? 0 : gap ? Math.min(gap, N) : N);
export const mount = simple({
  labels: { base: { vi: 'S(1) đúng', en: 'S(1) is true' }, step: { vi: 'S(n) ⇒ S(n+1)', en: 'S(n) ⇒ S(n+1)' } },
  init: { base: true, gap: 0, n: 8 }, broken: { base: { base: false }, step: { gap: 9 } },
  sliders: [['n', { vi: 'Lũy thừa n', en: 'Power n' }, s => `n = ${s.n}`, 1, 40, 1]],
  say(s) {
    const f = fallen(20, s.base, s.gap);
    return [L(`${f}/20 quân đổ. xⁿ = 0,5 tại x = ${num(0.5 ** (1 / s.n), 3)}.`, `${f} of 20 dominoes fall. xⁿ = 0.5 at x = ${num(0.5 ** (1 / s.n), 3)}.`),
      !s.base ? L('Mỗi quân làm đổ quân kế tiếp, nhưng không quân nào bắt đầu.', 'Each domino would knock over the next, but none starts.') : s.gap ? L('Quân thứ 9 không làm đổ quân thứ 10. Kiểm tra vài trường hợp đầu không thay được bước quy nạp.', 'The 9th domino does not reach the 10th. Checking a few cases does not replace the inductive step.')
        : L('Bên phải: với mỗi x < 1, xⁿ → 0, nhưng với mỗi n luôn có x mà xⁿ = 0,5. Không có một n dùng chung cho mọi x.', 'Right: for each x < 1, xⁿ → 0, but for every n some x has xⁿ = 0.5. No single n works for all x.'),
      [[f === 20, L('S(n) đúng với mọi n', 'S(n) holds for every n'), L('Không kết luận được cho mọi n', 'No conclusion for every n')]]];
  },
  plots: [[{ vi: 'Hàng domino: quân đổ là S(n) đã chứng minh', en: 'Dominoes: a fallen one is a proved S(n)' }, (s, F) => {
    const P = F({ x: [0, 21], y: [0, 1.4], sx: 5, sy: 1, xl: 'n' }), f = fallen(20, s.base, s.gap);
    for (let i = 1; i <= 20; i++) i <= f ? P.line('main thin2', i, 0, i + 0.75, 0.62) : P.line('main red thin2', i, 0, i, 1);
  }], [{ vi: 'xⁿ trên [0, 1)', en: 'xⁿ on [0, 1)' }, (s, F) => {
    const P = F({ x: [0, 1], y: [0, 1], sx: 0.5, sy: 0.5, xl: 'x' }), a = 0.5 ** (1 / s.n);
    P.curve('main', range(0, 1, 200).map(x => [x, x ** s.n])); P.line('dash', 0, 0.5, 1, 0.5); P.dot('dot red', a, 0.5, 6);
  }]],
});
