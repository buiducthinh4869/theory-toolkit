// V kẹp giữa tiếp tuyến ở trên và W ở dưới. Mô hình tăng trưởng log: V(k) = A + B ln k.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['concave', 'interior'];
const al = 0.35, b = 0.6, B = al / (1 - al * b), A0 = (Math.log(1 - al * b) + b * B * Math.log(al * b)) / (1 - b);
export const V = k => A0 + B * Math.log(k);
export const W = (k, k0) => Math.log(k ** al - al * b * k0 ** al) + b * V(al * b * k0 ** al);
export const dV = k => B / k;
const Y = 2.2;                                                                    // dời trục cho dễ nhìn
export const mount = simple({
  labels: { concave: { vi: 'V lõm', en: 'V is concave' }, interior: { vi: 'y₀ khả thi quanh x₀', en: 'y₀ feasible around x₀' } }, init: { x: 0.5 },
  sliders: [['x', { vi: 'Điểm x₀', en: 'Point x₀' }, s => `x₀ = ${num(s.x)}`, 0.25, 1.2, 0.05, s => s.k]],
  say: s => [s.k ? L('Đạo hàm trái và phải khác nhau.', 'The left and right derivatives differ.') : `V′(x₀) = ${num(dV(s.x), 3)} = u′(c)f′(x₀).`,
    s.k === 'concave' ? L('|x| nằm trên W = 0 và chạm tại 0, nhưng không có đường thẳng nào nằm trên |x| tại đó, nên góc vẫn còn.', '|x| lies above W = 0 and touches it at 0, but no line lies above |x| there, so the kink survives.') : s.k ? L('Tại x₀ = 1, lựa chọn y₀ = 1 mất tính khả thi ngay khi x giảm. W chỉ có ở một phía.', 'At x₀ = 1 the choice y₀ = 1 stops being feasible as soon as x falls. W exists on one side only.') : L('Tiếp tuyến ở trên vì V lõm. W ở dưới vì giữ nguyên lựa chọn cũ là khả thi nhưng không tối ưu. Cả ba chạm nhau tại x₀ với cùng độ dốc.', 'The tangent lies above because V is concave. W lies below because keeping the old choice is feasible but not optimal. All three touch at x₀ with one slope.'),
    [[!s.k, L('V khả vi tại x₀', 'V is differentiable at x₀'), L('V có góc tại x₀', 'V has a kink at x₀')]]],
  plots: [[{ vi: 'V (đậm), tiếp tuyến và W', en: 'V (thick), the tangent and W' }, (s, F) => {
    if (s.k === 'concave') { const P = F({ x: [-1, 1], y: [-0.4, 1], sx: 0.5, sy: 0.5, xl: 'x' }); P.curve('main red', [[-1, 1], [0, 0], [1, 1]]); P.line('faint', -1, 0, 1, 0); P.dot('dot red', 0, 0); return; }
    if (s.k) { const P = F({ x: [0, 2], y: [0, 1.4], sx: 1, sy: 0.5, xl: 'x' }); P.curve('main red', [[0, 0], [1, 1], [2, 1]]); P.line('faint', 1, 1, 2, 1); P.dot('dot red', 1, 1); return; }
    const P = F({ x: [0, 1.6], y: [0, 2.2], sx: 0.5, sy: 0.5, xl: 'x' }), v = V(s.x) + Y + 1, d = dV(s.x); P.curve('main', range(0.03, 1.6, 200).map(k => [k, V(k) + Y + 1])); P.line('dash', 0, v - d * s.x, 1.6, v + d * (1.6 - s.x)); P.curve('faint', range(0.03, 1.6, 200).filter(k => k ** al > al * b * s.x ** al).map(k => [k, W(k, s.x) + Y + 1]).filter(p => p[1] > 0)); P.dot('dot', s.x, v);
  }], [{ vi: 'Độ dốc của V theo x', en: 'The slope of V against x' }, (s, F) => {
    if (s.k) { const c = s.k === 'concave', P = F({ x: c ? [-1, 1] : [0, 2], y: [-1.4, 1.4], sx: 0.5, sy: 0.5, xl: 'x' }); c ? (P.line('main red', -1, -1, 0, -1), P.line('main red', 0, 1, 1, 1)) : (P.line('main red', 0, 1, 1, 1), P.line('main red', 1, 0, 2, 0)); return; }
    const P = F({ x: [0, 1.6], y: [0, 4], sx: 0.5, sy: 1, xl: 'x' }); P.curve('main', range(0.05, 1.6, 200).map(k => [k, dV(k)]).filter(p => p[1] <= 4)); P.dot('dot', s.x, dV(s.x));
  }]],
});
