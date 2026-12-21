// Ổn định của x* = 1 cho f(x) = (1+r)x − r x². f'(1) = 1 − r.
// 0 < r < 1: hội tụ đơn điệu. 1 < r < 2: dao động tắt dần. r = 2: f'(1) = −1, phép thử im lặng. 2 < r < √6: chu kỳ hai.
import { L, frame, num, shell, short } from '../core/vizkit.js';
import { drawCobweb, drawPath, orbit } from '../core/dyn.js';

export const CONDITIONS = ['slope'];
export const T = 60;
export const f = r => x => (1 + r) * x - r * x * x;
export const slope = r => 1 - r;
// f(x) ≥ 0 khi x ≤ (1+r)/r; giữ x₀ trong đoạn đó để quỹ đạo không rời miền.
export const xmax = r => Math.min(1.55, (1 + r) / r - 0.02);
// Chu kỳ hai: f liên hợp với ánh xạ logistic u ↦ μu(1 − u), μ = 1 + r, qua x = u(1+r)/r. Tồn tại khi r > 2.
export function twoCycle(r) {
  const mu = 1 + r;
  if (mu <= 3) return null;
  const s = Math.sqrt((mu + 1) * (mu - 3));
  return [(mu + 1 - s) / (2 * mu), (mu + 1 + s) / (2 * mu)].map(u => u * (1 + r) / r);
}

export function mount(container, { onConditionChange } = {}) {
  let r = 0.6, x0 = 0.3, steps = T;
  const ui = shell(container, {
    labels: { slope: { vi: 'f khả vi tại x* và |f′(x*)| < 1', en: 'f differentiable at x* with |f′(x*)| < 1' } }, onConditionChange,
    change(k) { const from = r, to = k ? 2.3 : 1.5; ui.animate(1600, s => { r = from + (to - from) * s; x0 = Math.min(x0, xmax(r)); steps = T; ui.draw(); }); },
  });
  const sync = () => { const bad = Math.abs(slope(r)) >= 1 - 1e-9; if (bad !== (ui.broken === 'slope')) ui.mark(bad ? 'slope' : null); };
  let xs = [];
  ui.onDraw(() => {
    xs = orbit(f(r), x0, T);
    const d = slope(r), cyc = twoCycle(r);
    ui.text(`r = ${num(r)}. f′(1) = ${num(d)}. x(${T}) = ${num(xs[T], 4)}.`,
      Math.abs(Math.abs(d) - 1) < 0.005 ? L('f′(1) = −1: phép thử đạo hàm im lặng. Ở đây quỹ đạo vẫn về 1 nhưng rất chậm; điều đó đến từ các số hạng bậc ba của f∘f, không từ f′.', 'f′(1) = −1: the derivative test is silent. Here the orbit still reaches 1, very slowly; that comes from third-order terms of f∘f, not from f′.')
        : d > 0 ? L('0 < f′(1) < 1: gần x*, hàm như một đường thẳng độ dốc dương nhỏ hơn 1. Quỹ đạo tiến về x* từ một phía.', '0 < f′(1) < 1: near x* the map is like a line with positive slope below 1. The orbit approaches x* from one side.')
          : d > -1 ? L('−1 < f′(1) < 0: mỗi bước quỹ đạo đổi phía, nhưng độ lệch vẫn co lại.', '−1 < f′(1) < 0: the orbit changes side at every step, but the deviation still shrinks.')
            : L(`f′(1) < −1: độ lệch nhân với hơn 1 về trị tuyệt đối, nên x* đẩy quỹ đạo ra. Quỹ đạo rơi vào chu kỳ hai {${short(cyc[0], 3)}; ${short(cyc[1], 3)}}.`, `f′(1) < −1: the deviation is multiplied by more than 1 in absolute value, so x* repels orbits. The orbit settles on the two-cycle {${short(cyc[0], 3)}, ${short(cyc[1], 3)}}.`));
    ui.conclude([[Math.abs(d) < 1, L('x* = 1 ổn định tiệm cận cục bộ', 'x* = 1 is locally asymptotically stable'), L('x* = 1 không ổn định', 'x* = 1 is unstable')]]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Mạng nhện và tiếp tuyến tại x* = 1', en: 'Cobweb and the tangent at x* = 1' }, [260, 340], (g, w, H) => {
    const P = frame(g, w, H, { x: [0, 1.6], y: [0, 1.6], sx: 0.5, sy: 0.5, xl: 'x(t)', yl: 'x(t+1)' }), bad = Math.abs(slope(r)) >= 1;
    drawCobweb(P, f(r), xs, [0, 1.6], { cls: bad ? 'main red' : 'main', steps });
    const d = slope(r); P.line(bad ? 'dash red' : 'dash', 0.6, 1 - 0.4 * d, 1.4, 1 + 0.4 * d);
    P.dot(bad ? 'dot red' : 'dot', 1, 1, 6);
  });
  ui.drag(svg, x => { x0 = Math.max(0.02, Math.min(xmax(r), x)); steps = T; });
  ui.plot(ui.column(), { vi: 'Đường thời gian x(t)', en: 'Time path x(t)' }, [200, 340], (g, w, H) => {
    const P = frame(g, w, H, { x: [0, T], y: [0, 1.6], sx: 20, sy: 0.5, xl: 't', yl: 'x' });
    P.line('dash', 0, 1, T, 1);
    drawPath(P, xs, Math.abs(slope(r)) >= 1 ? 'main red' : 'main');
  });
  ui.slider({ id: 'r', name: { vi: 'Tham số r', en: 'Parameter r' }, text: () => `r = ${num(r)}`, get: () => r, set: v => { r = v; x0 = Math.min(x0, xmax(r)); steps = T; sync(); }, bounds: () => [0.1, 2.4, 0.05] });
  ui.slider({ id: 'x0', name: { vi: 'Điểm xuất phát x₀', en: 'Starting point x₀' }, text: () => `x₀ = ${num(x0)}`, get: () => x0, set: v => { x0 = v; steps = T; }, bounds: () => [0.02, xmax(r), 0.01] });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
