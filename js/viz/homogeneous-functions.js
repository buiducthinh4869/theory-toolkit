// Đường đồng lượng của KᵃLᵇ và một tia: độ dốc không đổi. Phá "thuần nhất": thêm chi phí cố định và L tối thiểu.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['homog'];
export const F0 = (K, l, a, b, m = 0) => K ** a * Math.max(0, l - m) ** b;           // m: lao động tối thiểu
export const mrts = (K, l, a, b, m = 0) => (b * K) / (a * (l - m));                    // F_L / F_K
export const euler = (K, l, a, b, m = 0) => (a + b * l / (l - m)) * F0(K, l, a, b, m); // ∇F·x
export const mount = simple({
  labels: { homog: { vi: 'F thuần nhất', en: 'F is homogeneous' } },
  init: { a: 0.4, b: 0.6, r: 1, m: 0 }, broken: { homog: { m: 0.5 } },
  sliders: [['r', { vi: 'Tỷ lệ K/L của tia', en: 'Ray K/L' }, s => `K/L = ${num(s.r, 1)}`, 0.5, 2, 0.1], ['b', { vi: 'Số mũ b', en: 'Exponent b' }, s => `b = ${num(s.b, 1)}`, 0.2, 1, 0.1]],
  say(s) {
    const y = F0(2 * s.r, 2, s.a, s.b, s.m), e = euler(2 * s.r, 2, s.a, s.b, s.m), k = s.a + s.b;
    return [L(`Tại L = 2: F = ${num(y)}, ∇F·x = ${num(e)}, (a + b)F = ${num(k * y)}.`, `At L = 2: F = ${num(y)}, ∇F·x = ${num(e)}, (a + b)F = ${num(k * y)}.`),
      s.m ? L('Cần 0,5 đơn vị lao động trước khi có sản lượng. Độ dốc đổi dọc tia, và trả theo sản phẩm biên không còn khớp bậc nào.', 'Half a unit of labour is needed before any output. The slope changes along the ray, and marginal products no longer match any degree.') : L('Ba tiếp tuyến trên tia song song với nhau. Khi a + b = 1, trả sản phẩm biên vừa hết sản lượng.', 'The three tangents on the ray are parallel. When a + b = 1, paying marginal products uses up output exactly.'),
      [[!s.m, '∇F·x = kF (Euler)', L('Đẳng thức Euler hỏng', "Euler's equation fails")], [!s.m, L('Tỷ lệ thay thế không đổi dọc tia', 'The rate of substitution is constant along the ray'), L('Tỷ lệ thay thế đổi dọc tia', 'The rate of substitution changes along the ray')]]];
  },
  plots: [[{ vi: 'Đường đồng lượng và một tia', en: 'Isoquants and a ray' }, (s, F) => {
    const P = F({ x: [0, 4], y: [0, 4], sx: 1, sy: 1, xl: 'L', yl: 'K' }), c = s.m ? 'main red thin2' : 'main thin2'; P.line('dash', 0, 0, 4 / Math.max(1, s.r), 4 * s.r / Math.max(1, s.r));
    for (const l of [0.9, 1.6, 2.3]) { const K = s.r * l, y = F0(K, l, s.a, s.b, s.m), t = mrts(K, l, s.a, s.b, s.m), h = 0.55 / Math.hypot(1, t); P.curve(c, range(s.m + 0.02, 4, 200).map(x => [x, (y / (x - s.m) ** s.b) ** (1 / s.a)]).filter(p => p[1] <= 4)); P.line('faint', l - h, K + t * h, l + h, K - t * h); P.dot('dot', l, K, 5); }
  }], [{ vi: 'F(t, t·K/L) dọc tia', en: 'F along the ray' }, (s, F) => {
    const P = F({ x: [0, 3], y: [0, 5], sx: 1, sy: 1, xl: 't' }), y1 = F0(s.r, 1, s.a, s.b, s.m); P.curve('faint', range(0, 3, 100).map(t => [t, y1 * t ** (s.a + s.b)]).filter(p => p[1] <= 5)); P.curve(s.m ? 'main red' : 'main', range(0, 3, 150).map(t => [t, F0(s.r * t, t, s.a, s.b, s.m)]).filter(p => p[1] <= 5)); P.dot('dot', 1, y1, 5);
  }]],
});
