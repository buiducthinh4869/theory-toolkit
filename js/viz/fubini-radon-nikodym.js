// Cộng một mảng vô hạn theo hàng trước và theo cột trước. Đổi trọng số từ P = N(0, 1) sang Q = N(δ, 1).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['integrable', 'abs'];
// n hàng (cột) đầu, mỗi hàng (cột) cộng hết
export const rows = (bad, n) => (bad ? 0 : 0.5 * (1 - 2 ** -n)), cols = (bad, n) => (bad ? (n >= 1 ? 1 : 0) : 0.5 * (1 - 3 ** -n));
export const phi = (x, m = 0) => Math.exp(-((x - m) ** 2) / 2) / Math.sqrt(2 * Math.PI), Z = (x, d) => Math.exp(d * x - d * d / 2);
export const mean = (f, d) => { let s = 0; const N = 4000; for (let i = 0; i < N; i++) { const x = -10 + 20 * (i + 0.5) / N; s += f(x) * Z(x, d) * phi(x) * 20 / N; } return s; };
export const mount = simple({
  labels: { integrable: { vi: 'Σ|f| < ∞', en: 'Σ|f| < ∞' }, abs: { vi: 'Q ≪ P', en: 'Q ≪ P' } }, init: { n: 4, d: 1 },
  sliders: [['n', { vi: 'Số hàng hoặc cột đã cộng', en: 'Rows or columns added' }, s => `n = ${s.n}`, 1, 12, 1], ['d', { vi: 'Trung bình δ theo Q', en: 'Mean δ under Q' }, s => `δ = ${num(s.d, 1)}`, -2, 2, 0.1]],
  say(s) {
    const a = s.k === 'integrable', b = s.k === 'abs', r = rows(a, s.n), c = cols(a, s.n);
    return [L(`Hàng trước: ${num(r, 3)}. Cột trước: ${num(c, 3)}. `, `Rows first: ${num(r, 3)}. Columns first: ${num(c, 3)}. `) + (b ? '' : `E_P[Z] = ${num(mean(() => 1, s.d), 2)}, E_P[ZX] = ${num(mean(x => x, s.d), 2)}.`),
      a ? L('Mỗi hàng có một số 1 và một số −1, nên cộng hàng nào cũng được 0. Cột đầu chỉ có số 1. Hai thứ tự cho hai tổng khác nhau.', 'Each row has one 1 and one −1, so every row sums to 0. The first column has only a 1. The two orders give two different sums.') : b ? L('Q đặt toàn bộ xác suất tại một điểm mà P cho xác suất 0. Không có trọng số Z nào nhân P thành Q.', 'Q puts all its probability at a point to which P gives probability 0. No weights Z turn P into Q.') : L('Hai thứ tự cùng tiến về 0,5. Bên phải, nhân mật độ của P với Z được mật độ của Q.', 'Both orders approach 0.5. On the right, multiplying the density of P by Z gives the density of Q.'),
      [[!a, L('Thứ tự cộng không ảnh hưởng tổng', 'The order does not change the sum'), L('0 theo hàng, 1 theo cột', '0 by rows, 1 by columns')], [!b, L('Có Z với Q(A) = E_P[Z; A]', 'There is Z with Q(A) = E_P[Z; A]'), L('Không có Z', 'No Z exists')]]];
  },
  plots: [[{ vi: 'Tổng sau n hàng (nét đậm) và n cột', en: 'Sum after n rows (thick) and n columns' }, (s, F) => {
    const a = s.k === 'integrable', P = F({ x: [0, 12], y: [-0.2, 1.2], sx: 4, sy: 0.5, xl: 'n' });
    P.curve(a ? 'main red' : 'main', range(0, 12, 12).map(n => [n, rows(a, n)])); P.curve('faint', range(0, 12, 12).map(n => [n, cols(a, n)])); P.dot(a ? 'dot red' : 'dot', s.n, rows(a, s.n)); P.dot(a ? 'hole red' : 'hole', s.n, cols(a, s.n));
  }], [{ vi: 'Mật độ của P (nét mảnh) và Q', en: 'Densities of P (thin) and Q' }, (s, F) => {
    const P = F({ x: [-4, 4], y: [0, 0.6], sx: 2, sy: 0.2, xl: 'x' }), X = range(-4, 4, 160);
    P.curve('faint', X.map(x => [x, phi(x)])); if (s.k === 'abs') P.arrow('main red', s.d, 0, s.d, 0.55); else P.curve('main', X.map(x => [x, Z(x, s.d) * phi(x)]));
  }]],
});
