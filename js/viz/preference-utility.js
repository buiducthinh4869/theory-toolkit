// Tập tốt hơn của một rổ, và số bậc phải nhét vào [0, 1]. Phá: thứ tự từ điển.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['cont'];
// x ≿ y: từ điển (k) hoặc thay thế hoàn hảo x1 + x2
export const better = (k, x, y) => (k ? x[0] > y[0] || (x[0] === y[0] && x[1] >= y[1]) : x[0] + x[1] >= y[0] + y[1]);
// Lợi ích chuẩn hóa về [0, 1] trên lưới N giá trị của x1 và hai mức x2 ∈ {0, 1}: đếm số bậc thấp hơn, chia đều
export function ladder(k, N) {
  const pts = Array.from({ length: N }, (_, i) => [[i / (N - 1), 0], [i / (N - 1), 1]]);
  if (!k) return pts.map(([a, b]) => [(a[0] + a[1]) / 2, (b[0] + b[1]) / 2]);
  return pts.map((_, i) => [2 * i / (2 * N - 1), (2 * i + 1) / (2 * N - 1)]);
}
export const gap = (k, N) => { const [a, b] = ladder(k, N)[0]; return b - a; };
const Y = [1, 1];
export const mount = simple({
  labels: { cont: { vi: 'Sở thích liên tục', en: 'Continuous preference' } }, init: { n: 2, N: 6 }, broken: { cont: { n: 3, N: 12 } },
  sliders: [['n', { vi: 'Phần tử thứ n của dãy', en: 'Term n of the sequence' }, s => `n = ${s.n}`, 1, 20, 1], ['N', { vi: 'Số giá trị của x₁', en: 'Number of values of x₁' }, s => L(`Số giá trị của x₁: ${s.N}`, `Values of x₁: ${s.N}`), 3, 40, 1]],
  say(s) {
    const x = [1 + 1 / s.n, s.k ? 0.3 : 1], lim = [1, x[1]], g = gap(s.k, s.N);
    return [L(`Khoảng lợi ích dành cho mỗi giá trị của x₁ dài ${num(g, 3)}.`, `The utility interval left for each value of x₁ has length ${num(g, 3)}.`),
      s.k ? L('Mỗi xₙ tốt hơn y vì có nhiều hàng 1 hơn, dù rất ít. Giới hạn thì kém hơn y. Mỗi giá trị của x₁ cần một khoảng riêng, không chồng lên khoảng khác. Hình chia đều, nên mỗi khoảng dài 1/(2N − 1). Với đếm được giá trị, chia không đều vẫn đủ chỗ. Với mọi số thực x₁ thì không: mỗi khoảng chứa một số hữu tỷ riêng, mà số hữu tỷ chỉ đếm được.', 'Each xₙ beats y because it has more of good 1, however little. The limit is worse than y. Every value of x₁ needs an interval of its own that overlaps no other. The plot spaces them equally, so each has length 1/(2N − 1). For countably many values, unequal lengths would still fit. For all real x₁ they cannot: each interval would hold its own rational number, and the rationals are countable.')
        : L('Mọi xₙ tốt ít nhất bằng y, và giới hạn cũng vậy. Các khoảng của những x₁ khác nhau được phép chồng lên nhau, nên không bị ép nhỏ lại.', 'Every xₙ is at least as good as y, and so is the limit. Intervals for different x₁ may overlap, so nothing forces them to shrink.'),
      [[better(s.k, lim, Y), L('Giới hạn của dãy vẫn tốt ít nhất bằng y', 'The limit is still at least as good as y'), L('Giới hạn của dãy kém hơn y', 'The limit is worse than y')],
        [!s.k, L('Có hàm lợi ích liên tục trên cả ℝ²₊', 'A continuous utility function exists on all of ℝ²₊'), L('Không có hàm lợi ích nào trên ℝ²₊', 'No utility function exists on ℝ²₊')]]];
  },
  plots: [[{ vi: 'Các rổ tốt ít nhất bằng y = (1, 1)', en: 'Bundles at least as good as y = (1, 1)' }, (s, F) => {
    const P = F({ x: [0, 2.2], y: [0, 2.2], sx: 0.5, sy: 0.5, xl: 'x₁', yl: 'x₂' }), h = s.k ? 0.3 : 1;
    if (s.k) { P.poly([[1, 0], [2.2, 0], [2.2, 2.2], [1, 2.2]]); P.line('dash', 1, 0, 1, 1); P.line('main red', 1, 1, 1, 2.2); } else { P.poly([[2, 0], [2.2, 0], [2.2, 2.2], [0, 2.2], [0, 2]]); P.line('main', 0, 2, 2, 0); }
    for (let m = 1; m <= s.n; m++) P.dot('dot', 1 + 1 / m, h, 4);
    P.dot(s.k ? 'hole' : 'dot', 1, h, 6); P.dot('dot', 1, 1, 6);
    P.text('', 1, 1, 'y', { dx: s.k ? -16 : -4, dy: s.k ? 4 : -10 }); if (s.k) P.text('', 1, h, L('giới hạn', 'limit'), { dx: -10, anchor: 'end', dy: 4 }); P.text('', 1 + 1 / s.n, h, 'xₙ', { dx: 6, dy: -9 });
  }], [{ vi: 'Lợi ích của (x₁, 0) và (x₁, 1) với từng x₁', en: 'Utility of (x₁, 0) and (x₁, 1) for each x₁' }, (s, F) => {
    const P = F({ x: [-0.05, 1.05], y: [0, 1.05], sx: 0.5, sy: 0.5, xl: 'x₁', yl: 'u' });
    ladder(s.k, s.N).forEach(([a, b], i) => { const r = i / (s.N - 1); P.line(s.k ? 'main red' : 'main', r, a, r, b); P.dot('dot', r, a, 2.5); P.dot('dot', r, b, 2.5); });
  }]],
});
