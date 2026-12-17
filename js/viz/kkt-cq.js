// Bài toán Kuhn–Tucker (1951) và một họ nối nó với bài toán ràng buộc tuyến tính:
//   max x  với  g1 = h(x,s) − y ≥ 0, g2 = y ≥ 0,  h(x,s) = (1−s)(1−x)³ + s(1−x).
// s = 1: tuyến tính. s = 0: điểm nhọn. Nghiệm là (1,0) với mọi s.
import { frame, num, range, shell, short } from '../core/vizkit.js';

export const CONDITIONS = ['cq', 'diff'];
export const h = (x, s) => (1 - s) * (1 - x) ** 3 + s * (1 - x);
export const gradients = s => ({ f: [1, 0], g1: [-s, -1], g2: [0, 1] });     // tại (1,0)
export const det = s => -s;                                                  // det[∇g1, ∇g2]
export const multipliers = s => (s > 0 ? [1 / s, 1 / s] : null);             // ∇f + λ1∇g1 + λ2∇g2 = 0
export const kinked = (x, y) => -Math.abs(x - 0.5) - y;                      // mục tiêu không khả vi, nghiệm (1/2, 0)

export function mount(container, { onConditionChange } = {}) {
  let s = 0.6, kept = 0.6;
  const ui = shell(container, {
    labels: { cq: 'Constraint qualification', diff: 'f và g khả vi liên tục' }, onConditionChange,
    change(k) {
      if (k === 'diff') { s = 1; return ui.draw(); }
      const a = s, b = k === 'cq' ? 0 : kept;
      ui.animate(1400, u => { s = u === 1 ? b : a + (b - a) * u; ui.draw(); });
    },
  });
  ui.onDraw(() => {
    if (ui.broken === 'diff') {
      ui.text('Nghiệm (x, y) = (0,5; 0).', 'Mục tiêu là f = −|x − 1/2| − y. Tại nghiệm, f gãy theo x. Đi từ hai phía, gradient tiến về hai véctơ khác nhau, nên không có ∇f để viết phương trình KKT.');
    } else {
      const m = multipliers(s);
      ui.text(`Nghiệm (1; 0). ∇g₁ = (${short(-s)}; −1), ∇g₂ = (0; 1). ${m ? `λ₁ = λ₂ = ${short(m[0])}.` : 'Không có nhân tử.'}`,
        m ? (s === 1 ? 'Ràng buộc tuyến tính. ' : '') + 'Hai gradient ràng buộc độc lập tuyến tính. −∇f nằm trong nón chúng sinh ra, nên có nhân tử. Kéo s về 0: nón khép lại và nhân tử tăng như 1/s.'
          : 'Tập khả thi có điểm nhọn tại nghiệm. Hai gradient ngược hướng nhau, nên mọi tổ hợp đều nằm trên trục đứng. −∇f nằm ngang và không viết được theo chúng. (1, 0) vẫn là nghiệm tối ưu.');
    }
    ui.conclude([
      [true, 'Bài toán vẫn có nghiệm tối ưu', ''],
      [!ui.broken && s > 0, 'Tồn tại nhân tử KKT tại nghiệm', 'Không tồn tại nhân tử KKT tại nghiệm'],
    ]);
  });
  ui.plot(ui.column(), 'Tập khả thi và các gradient tại nghiệm', [230, 360], (g, w, H) => {
    const P = frame(g, w, H, { x: [-0.2, 1.6], y: [-0.6, 1.3], sx: 1, sy: 1, xl: 'x', yl: 'y' });
    const xs = range(-0.2, 1, 90), bad = ui.broken === 'diff', x0 = bad ? 0.5 : 1, L = 0.45;
    P.poly([...xs.map(x => [x, h(x, s)]), [1, 0], [-0.2, 0]]);
    P.curve('main', xs.map(x => [x, h(x, s)])); P.line('main', -0.2, 0, 1, 0);
    P.line('dash', x0, -0.6, x0, 1.3);
    if (bad) {
      P.arrow('main red', x0, 0, x0 + L * 0.7, -L * 0.7); P.arrow('main red', x0, 0, x0 - L * 0.7, -L * 0.7);
      P.text('red', x0, -0.45, '∇f?', { anchor: 'middle', dy: 10 });
      P.arrow('faint', x0, 0, x0, L); P.text('m', x0, L, '∇g₂', { dx: 8 });
    } else {
      P.arrow('main', 1, 0, 1 + L, 0); P.text('m', 1 + L, 0, '∇f', { dx: -8, dy: -12 });
      const cls = s > 0 ? 'faint' : 'main red', lab = s > 0 ? 'm' : 'red';
      P.arrow(cls, 1, 0, 1 - L * s, -L); P.text(lab, 1 - L * s, -L, '∇g₁', { dx: 8, dy: 4 });
      P.arrow(cls, 1, 0, 1, L); P.text(lab, 1, L, '∇g₂', { dx: 8 });
    }
    P.dot(ui.broken ? 'dot red' : 'dot', x0, 0, 7);
  });
  ui.plot(ui.column(), 'Nón của các gradient ràng buộc có chứa −∇f không?', [230, 360], (g, w, H) => {
    const r = (w - 44) / (H - 32), P = frame(g, w, H, { x: [-1.3 * r, 1.3 * r], y: [-1.3, 1.3], sx: 1, sy: 1 });
    if (ui.broken === 'diff') {
      P.arrow('faint', 0, 0, 0, 1); P.text('m', 0, 1, '∇g₂', { dx: 10, dy: 8 });
      P.arrow('main red', 0, 0, -0.8, 0.8); P.arrow('main red', 0, 0, 0.8, 0.8);
      P.text('red', 0.8, 0.8, '−∇f từ hai phía', { anchor: 'middle', dy: -10 });
      return;
    }
    if (s > 0) P.poly([[0, 0], [-9 * s, -9], [-9, -9], [-9, 9], [0, 9]]);
    const cls = s > 0 ? 'faint' : 'main red', lab = s > 0 ? 'm' : 'red';
    P.arrow(cls, 0, 0, -s, -1); P.text(lab, -s, -1, '∇g₁', { dx: 12, dy: 0 });
    P.arrow(cls, 0, 0, 0, 1); P.text(lab, 0, 1, '∇g₂', { dx: 12, dy: 8 });
    P.arrow('main', 0, 0, -1, 0); P.text('m', -1, 0, '−∇f', { anchor: 'middle', dy: -12 });
  });
  ui.slider({
    id: 's', name: 'Độ tuyến tính s', text: () => `s = ${num(s)}`, get: () => s, bounds: () => [0, 1, 0.05], hidden: () => ui.broken === 'diff',
    set(v) { s = v; if (v > 0) kept = v; const k = v > 0 ? null : 'cq'; if (k !== ui.broken) ui.mark(k); },
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
