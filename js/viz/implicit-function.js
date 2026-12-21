// Đường mức F(x, a) = x² + a² − 1 = 0 (a ngang, x dọc) với một điểm kéo được trên đường mức và tiếp tuyến dx/da = −F_a/F_x.
// Phá "F_x khả nghịch": điểm (a, x) = (1, 0), tiếp tuyến thẳng đứng, hai nhánh. Phá "C¹": f(x) = x + 2x² sin(1/x), f'(0) = 1 nhưng f không đơn điệu gần 0.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['Fx', 'c1'];
export const F = (x, a) => x * x + a * a - 1;
export const slope = (x, a) => -a / x;                       // ξ'(a) = −F_a/F_x
export const wig = x => (x === 0 ? 0 : x + 2 * x * x * Math.sin(1 / x));
export const wigD = x => (x === 0 ? 1 : 1 + 4 * x * Math.sin(1 / x) - 2 * Math.cos(1 / x));
// Số nghiệm x của G(x) = 0 trong (c − r, c + r), đếm bằng đổi dấu trên lưới mịn.
export function count(G, c, r, n = 20000) {
  let k = 0, prev = G(c - r);
  for (let i = 1; i <= n; i++) { const v = G(c - r + 2 * r * i / n); if (prev === 0 || prev * v < 0) k++; prev = v; }
  return k;
}
export const R = 0.25;

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', th = Math.atan2(0.8, 0.6);
  const ui = shell(container, {
    labels: { Fx: { vi: 'F_x(x̄, ā) ≠ 0', en: 'F_x(x̄, ā) ≠ 0' }, c1: { vi: 'F khả vi liên tục', en: 'F continuously differentiable' } }, onConditionChange,
    change(k) { name = k ?? 'base'; const o = th, t = name === 'Fx' ? 0 : Math.atan2(0.8, 0.6); ui.animate(1200, s => { th = o + (t - o) * s; ui.draw(); }); },
  });
  ui.onDraw(() => {
    const a = Math.cos(th), x = Math.sin(th);
    if (name === 'c1') {
      ui.text(`f(x) = x + 2x² sin(1/x): f′(0) = 1, f′(1/(2π·5)) = ${num(wigD(1 / (10 * Math.PI)))}.`, L('f′(0) ≠ 0 nhưng f′ không liên tục tại 0 và âm tại các điểm 1/(2πk). f lên xuống trong mọi lân cận của 0, nên f(x) = a có nhiều nghiệm gần 0.', 'f′(0) ≠ 0, but f′ is discontinuous at 0 and negative at the points 1/(2πk). f goes up and down in every neighbourhood of 0, so f(x) = a has several solutions near 0.'));
      ui.conclude([[false, '', L('Không có nghiệm duy nhất gần 0', 'No unique solution near 0')]]); return;
    }
    const Fx = 2 * x, flat = Math.abs(Fx) < 0.02;
    ui.text(`(a; x) = (${num(a)}; ${num(x)}). F_x = ${num(Fx)}, F_a = ${num(2 * a)}.${flat ? '' : ` ξ′(a) = −F_a/F_x = ${num(slope(x, a))}.`}`,
      flat ? L('F_x = 0: tiếp tuyến thẳng đứng. Với a < 1 có hai nghiệm gần x̄, với a > 1 không có nghiệm nào; không hàm x = ξ(a) nào mô tả đường mức ở đây.', 'F_x = 0: the tangent is vertical. For a < 1 there are two solutions near x̄, for a > 1 none; no function x = ξ(a) describes the level curve here.')
        : L('F_x ≠ 0: gần điểm này đường mức là đồ thị của một hàm x = ξ(a), với độ dốc −F_a/F_x. Kéo điểm về (1; 0) để thấy định lý không áp dụng.', 'F_x ≠ 0: near this point the level curve is the graph of a function x = ξ(a), with slope −F_a/F_x. Drag the point to (1; 0) to see the theorem fail.'));
    ui.conclude([[!flat, L('Giải được địa phương: một nghiệm duy nhất gần x̄', 'Locally solvable: a unique solution near x̄'), L('Không giải được địa phương', 'Not locally solvable')]]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Đường mức F = 0 và tiếp tuyến (kéo điểm)', en: 'The level curve F = 0 and its tangent (drag the point)' }, [280, 360], (g, w, H) => {
    if (name === 'c1') {
      const P = frame(g, w, H, { x: [-0.1, 0.1], y: [-1.5, 3.5], sx: 0.05, sy: 1, xl: 'x', yl: 'f′' });
      P.curve('main', range(-0.1, 0.1, 4000).filter(t => Math.abs(t) > 1e-4).map(t => [t, wigD(t)]));
      P.line('dash red', -0.1, 0, 0.1, 0); P.dot('dot', 0, 1, 5); return;
    }
    const k = (w - 44) / Math.max(1, H - 32), r = 1.4, P = frame(g, w, H, k > 1 ? { x: [-r * k, r * k], y: [-r, r], sx: 0.5, sy: 0.5, xl: 'a', yl: 'x' } : { x: [-r, r], y: [-r / k, r / k], sx: 0.5, sy: 0.5, xl: 'a', yl: 'x' });
    const a = Math.cos(th), x = Math.sin(th), flat = Math.abs(x) < 0.01;
    P.curve('main', range(0, 2 * Math.PI, 200).map(t => [Math.cos(t), Math.sin(t)]));
    P.poly([[a - 0.3, x - R], [a + 0.3, x - R], [a + 0.3, x + R], [a - 0.3, x + R]]);
    if (flat) P.line('main red', a, x - 0.6, a, x + 0.6);
    else { const s = slope(x, a); P.line('main', a - 0.5, x - 0.5 * s, a + 0.5, x + 0.5 * s); }
    P.dot(flat ? 'dot red' : 'dot', a, x, 6);
  });
  ui.drag(svg, (a, x) => { if (name !== 'c1') th = Math.atan2(x, a); });
  ui.plot(ui.column(), { vi: 'Số nghiệm gần x̄ theo a', en: 'Number of solutions near x̄ against a' }, [200, 340], (g, w, H) => {
    if (name === 'c1') {
      const P = frame(g, w, H, { x: [-0.02, 0.02], y: [0, 8], sx: 0.01, sy: 2, xl: 'a' });
      const pts = range(-0.02, 0.02, 160).map(b => [b, count(t => wig(t) - b, 0, 0.1)]);
      pts.forEach(([b, c]) => P.dot(c === 1 ? 'dot' : 'dot red', b, c, 2.5)); return;
    }
    const a0 = Math.cos(th), x0 = Math.sin(th), P = frame(g, w, H, { x: [a0 - 0.3, a0 + 0.3], y: [0, 3], sx: 0.1, sy: 1, xl: 'a' });
    range(a0 - 0.3, a0 + 0.3, 120).forEach(b => { const c = count(t => F(t, b), x0, R, 2000); P.dot(c === 1 ? 'dot' : 'dot red', b, c, 2.5); });
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
