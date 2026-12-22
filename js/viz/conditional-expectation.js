// Ω = (0, 1), X(ω) đã cho. Thông tin là m khoảng bằng nhau: E[X|G] là trung bình trên mỗi khoảng.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['meas'];
export const X = w => 1 + Math.sin(5 * w) + w;
const I = (a, b) => b - a + (Math.cos(5 * a) - Math.cos(5 * b)) / 5 + (b * b - a * a) / 2;
export const cell = (m, j) => m * I(j / m, (j + 1) / m);
export const stats = m => { const N = 4000; let e = 0, v = 0, mu = I(0, 1), y2 = 0; for (let i = 0; i < N; i++) { const w = (i + 0.5) / N, y = cell(m, Math.min(m - 1, Math.floor(w * m))); e += (X(w) - y) ** 2 / N; v += (X(w) - mu) ** 2 / N; y2 += (y - mu) ** 2 / N; } return { mse: e, varX: v, varY: y2 }; };
export const mount = simple({
  labels: { meas: { vi: 'Dự đoán chỉ dùng G', en: 'The prediction uses only G' } }, init: { m: 4 },
  sliders: [['m', { vi: 'Số ô thông tin m', en: 'Number of cells m' }, s => `m = ${s.m}`, 1, 16, 1]],
  say(s) {
    const t = stats(s.m);
    return [`Var X = ${num(t.varX, 3)} = ${num(t.varY, 3)} + ${num(t.mse, 3)}.`, s.k ? L('Bỏ ràng buộc thông tin, dự đoán tốt nhất là chính X với sai số 0. Đó không phải dự đoán của người chỉ thấy ô nào xảy ra.', 'Without the information constraint the best prediction is X itself with error 0. That is not the prediction of someone who sees only which cell occurred.') : L('Trong mỗi ô, dự đoán tốt nhất là trung bình của X. Thông tin mịn hơn làm phần không giải thích được giảm.', 'Within each cell the best prediction is the mean of X. Finer information shrinks the unexplained part.'),
      [[!s.k, L('E[X|G] là dự đoán tốt nhất dùng được thông tin G', 'E[X|G] is the best prediction that uses G'), L('Dự đoán dùng thông tin không có', 'The prediction uses unavailable information')], [true, 'E(E[X|G]) = E X', '']]];
  },
  plots: [[{ vi: 'X và dự đoán theo ω', en: 'X and the prediction against ω' }, (s, F) => {
    const P = F({ x: [0, 1], y: [0, 2.6], sx: 0.5, sy: 1, xl: 'ω' }); P.curve('faint', range(0, 1, 200).map(w => [w, X(w)])); for (let j = 1; j < s.m; j++) P.line('dash', j / s.m, 0, j / s.m, 2.6);
    if (s.k) P.curve('main red', range(0, 1, 200).map(w => [w, X(w)])); else for (let j = 0; j < s.m; j++) P.line('main', j / s.m, cell(s.m, j), (j + 1) / s.m, cell(s.m, j));
  }], [{ vi: 'Phương sai không giải thích được theo m', en: 'Unexplained variance against m' }, (s, F) => { const P = F({ x: [0, 16], y: [0, 0.5], sx: 4, sy: 0.1, xl: 'm' }); P.curve('main', range(1, 16, 15).map(m => [m, stats(m).mse])); P.dot(s.k ? 'dot red' : 'dot', s.m, s.k ? 0 : stats(s.m).mse); }]],
});
