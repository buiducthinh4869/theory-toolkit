// Từ U đều trên (0, 1) tới X = F⁻¹(U). F có một bước nhảy tại 1. Phá "liên tục phải": giá trị tại điểm nhảy sai phía.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['rc'];
export const F = (x, rc = true) => (x < 0 ? 0 : x < 1 || (x === 1 && !rc) ? 0.3 * x : Math.min(1, 0.6 + 0.2 * (x - 1)));   // nhảy từ 0,3 lên 0,6 tại x = 1
export const inv = u => (u <= 0.3 ? u / 0.3 : u <= 0.6 ? 1 : 1 + (u - 0.6) / 0.2);
export const mount = simple({
  labels: { rc: { vi: 'F liên tục phải', en: 'F is right-continuous' } }, init: { u: 0.45 },
  sliders: [['u', { vi: 'Giá trị u', en: 'Value u' }, s => `u = ${num(s.u)}`, 0.02, 0.98, 0.02]],
  say: s => [`X(u) = ${num(inv(s.u))}. P(X = 1) = ${num(0.3, 1)}.`,
    s.k ? L('Giá trị tại điểm nhảy lấy ở phía dưới: F(1) = 0,3, trong khi F(1 + 1/n) → 0,6. Tính liên tục của P đòi hỏi hai số bằng nhau.', 'The value at the jump is taken from below: F(1) = 0.3, while F(1 + 1/n) → 0.6. Continuity of P requires the two to be equal.') : L('Đi ngang từ u tới đồ thị rồi xuống trục x. Mọi u trong (0,3; 0,6] cho X = 1: bước nhảy của F là một khối xác suất.', 'Go across from u to the graph and down to the x axis. Every u in (0.3, 0.6] gives X = 1: a jump of F is a mass of probability.'),
    [[!s.k, L('F là hàm phân phối của X = F⁻¹(U)', 'F is the distribution function of X = F⁻¹(U)'), L('Không biến ngẫu nhiên nào có F(x) = P(X ≤ x)', 'No random variable has F(x) = P(X ≤ x)')]]],
  plots: [[{ vi: 'F và cách đọc ngược', en: 'F and how to read it backwards' }, (s, Fr) => {
    const P = Fr({ x: [0, 3.2], y: [0, 1.05], sx: 1, sy: 0.5, xl: 'x', yl: 'F' }), c = s.k ? 'main red' : 'main', x = inv(s.u); P.line(c, 0, 0, 1, 0.3); P.line(c, 1, 0.6, 3, 1); P.line(c, 3, 1, 3.2, 1); P.line('dash', 1, 0.3, 1, 0.6);
    P.dot(s.k ? 'dot red' : 'hole', 1, 0.3, 5); P.dot(s.k ? 'hole red' : 'dot', 1, 0.6, 5); P.line('faint', 0, s.u, x, s.u); P.line('faint', x, s.u, x, 0); P.dot('dot', x, 0, 5);
  }], [{ vi: 'X là hàm của u', en: 'X as a function of u' }, (s, Fr) => { const P = Fr({ x: [0, 1], y: [0, 3.2], sx: 0.5, sy: 1, xl: 'u', yl: 'X' }); P.curve('main', range(0, 1, 300).map(u => [u, inv(u)])); P.dot('dot', s.u, inv(s.u)); }]],
});
