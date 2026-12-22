// Đạo hàm theo hướng φ tại gốc. Hàm trơn: tuyến tính theo hướng. x²y/(x² + y²): đạo hàm riêng bằng 0 nhưng đạo hàm theo hướng thì không.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['partials'];
export const smooth = (x, y) => x + 0.5 * y + 0.3 * x * y, rough = (x, y) => (x || y ? x * x * y / (x * x + y * y) : 0);
export const actual = (bad, a) => (bad ? Math.cos(a) ** 2 * Math.sin(a) : Math.cos(a) + 0.5 * Math.sin(a));
export const predicted = (bad, a) => (bad ? 0 : Math.cos(a) + 0.5 * Math.sin(a));
const rad = s => s.a * Math.PI / 180;
export const mount = simple({
  labels: { partials: { vi: 'Đạo hàm riêng liên tục', en: 'Continuous partial derivatives' } }, init: { a: 45 },
  sliders: [['a', { vi: 'Hướng φ', en: 'Direction φ' }, s => `φ = ${s.a}°`, 0, 360, 5]],
  say(s) {
    const d = actual(s.k, rad(s)), p = predicted(s.k, rad(s)), ok = Math.abs(d - p) < 1e-9;
    return [L(`Đạo hàm theo hướng: ${num(d, 3)}. Ma trận Jacobi dự báo: ${num(p, 3)}.`, `Directional derivative: ${num(d, 3)}. The Jacobian predicts ${num(p, 3)}.`), s.k ? L('Cả hai đạo hàm riêng tại gốc bằng 0, nên dự báo là 0 theo mọi hướng. Giữa hai trục, hàm vẫn thay đổi.', 'Both partial derivatives at the origin are 0, so the prediction is 0 in every direction. Between the axes the function still changes.') : L('Biết hai đạo hàm riêng là biết đạo hàm theo mọi hướng.', 'Knowing the two partial derivatives gives the derivative in every direction.'),
      [[ok, L('Dự báo đúng ở hướng này', 'The prediction is right in this direction'), L('Dự báo sai ở hướng này', 'The prediction is wrong in this direction')], [!s.k, L('f khả vi tại gốc', 'f is differentiable at the origin'), L('f không khả vi tại gốc', 'f is not differentiable at the origin')]]];
  },
  plots: [[{ vi: 'Đạo hàm theo hướng φ (nét đứt: dự báo)', en: 'Directional derivative by φ (dashed: predicted)' }, (s, F) => {
    const P = F({ x: [0, 360], y: [-1.3, 1.3], sx: 90, sy: 0.5, xl: 'φ' }), g = f => range(0, 360, 180).map(a => [a, f(s.k, a * Math.PI / 180)]);
    P.curve(s.k ? 'main red' : 'main', g(actual)); P.curve('dash', g(predicted)); P.dot(s.k ? 'dot red' : 'dot', s.a, actual(s.k, rad(s)));
  }], [{ vi: 'f dọc hướng đã chọn (nét đứt: tiếp tuyến dự báo)', en: 'f along the chosen direction (dashed: predicted tangent)' }, (s, F) => {
    const P = F({ x: [-1, 1], y: [-1.5, 1.5], sx: 0.5, sy: 0.5, xl: 't' }), a = rad(s), f = s.k ? rough : smooth;
    P.curve(s.k ? 'main red' : 'main', range(-1, 1, 80).map(t => [t, f(t * Math.cos(a), t * Math.sin(a))])); P.line('dash', -1, -predicted(s.k, a), 1, predicted(s.k, a)); P.dot('dot', 0, 0);
  }]],
});
