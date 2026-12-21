// Tập E là hình tròn đơn vị (đóng), quả cầu quanh điểm kéo được theo ba chuẩn d1, d2, d∞.
// Phá "đóng": E thành hình tròn mở; dãy (1 − 1/n)(cos θ, sin θ) trong E hội tụ về một điểm biên không thuộc E.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['closed'];
export const NORMS = { 1: ([x, y]) => Math.abs(x) + Math.abs(y), 2: ([x, y]) => Math.hypot(x, y), inf: ([x, y]) => Math.max(Math.abs(x), Math.abs(y)) };
// Đỉnh của quả cầu theo chuẩn p, bán kính r. Hàm khoảng cách tới 0 lồi, nên điểm xa nhất là một đỉnh.
const extreme = (p, [x, y], r) => p === 1 ? [[x + r, y], [x - r, y], [x, y + r], [x, y - r]] : [[x + r, y + r], [x + r, y - r], [x - r, y + r], [x - r, y - r]];
// Bán kính lớn nhất để quả cầu theo chuẩn p tâm c nằm trong hình tròn đơn vị đóng.
export function maxRadius(p, c) {
  if (Math.hypot(...c) >= 1) return 0;
  if (p === 2) return 1 - Math.hypot(...c);
  let lo = 0, hi = 2;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (extreme(p, c, m).every(q => Math.hypot(...q) <= 1 + 1e-12)) lo = m; else hi = m; }
  return lo;
}
// Miền vẽ cùng tỉ lệ hai trục, chứa [−r, r]² và mở rộng theo chiều dư.
const fit = (w, H, r) => { const k = (w - 44) / Math.max(1, H - 32); return k > 1 ? { x: [-r * k, r * k], y: [-r, r] } : { x: [-r, r], y: [-r / k, r / k] }; };
export const seq = (theta, n) => [(1 - 1 / n) * Math.cos(theta), (1 - 1 / n) * Math.sin(theta)];
const ball = (p, [x, y], r) => p === 1 ? [[x + r, y], [x, y + r], [x - r, y], [x, y - r], [x + r, y]]
  : p === 'inf' ? [[x + r, y + r], [x - r, y + r], [x - r, y - r], [x + r, y - r], [x + r, y + r]]
    : range(0, 2 * Math.PI, 80).map(t => [x + r * Math.cos(t), y + r * Math.sin(t)]);

export function mount(container, { onConditionChange } = {}) {
  let open = false, p = 2, c = [0.45, 0.3], n = 1;
  const theta = 0.6, N = 30;   // vẽ x₂, …, x₃₁ (x₁ = 0)
  const ui = shell(container, {
    labels: { closed: { vi: 'E đóng', en: 'E is closed' } }, onConditionChange,
    change(k) { open = !!k; ui.animate(2400, s => { n = Math.max(1, Math.round(N * s)); ui.draw(); }); },
  });
  const name = () => ({ 1: 'd₁', 2: 'd₂', inf: 'd∞' })[p];
  ui.onDraw(() => {
    const r = maxRadius(p, c), onEdge = Math.hypot(...c) >= 1 - 1e-9;
    ui.text(`${L('Chuẩn', 'Norm')} ${name()}. x = (${num(c[0])}; ${num(c[1])}). ${L('Bán kính lớn nhất để quả cầu nằm trong E', 'Largest radius with the ball inside E')}: ${num(r, 3)}.`,
      open ? L('E là hình tròn mở. Mọi số hạng của dãy nằm trong E, nhưng giới hạn nằm trên đường tròn và không thuộc E. E không đóng.', 'E is the open disc. Every term of the sequence lies in E, but the limit is on the circle and not in E. E is not closed.')
        : onEdge ? L('Điểm biên: không quả cầu nào quanh nó nằm trong E, theo chuẩn nào cũng vậy. E đóng nhưng không mở.', 'A boundary point: no ball around it lies in E, for any of the norms. E is closed but not open.')
          : L('Điểm trong: có một quả cầu quanh nó nằm trong E. Đổi chuẩn làm thay đổi bán kính, không làm thay đổi việc quả cầu có tồn tại.', 'An interior point: some ball around it lies in E. Changing the norm changes the radius, not whether a ball exists.'));
    ui.conclude([[!open, L('Giới hạn của mọi dãy hội tụ trong E nằm trong E', 'Limits of convergent sequences in E stay in E'), L('Một dãy trong E hội tụ ra ngoài E', 'A sequence in E converges outside E')]]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Tập E, quả cầu quanh x và một dãy trong E (kéo x)', en: 'The set E, a ball around x and a sequence in E (drag x)' }, [280, 360], (g, w, H) => {
    const P = frame(g, w, H, { ...fit(w, H, 1.15), sx: 0.5, sy: 0.5 });
    const circ = range(0, 2 * Math.PI, 120).map(t => [Math.cos(t), Math.sin(t)]);
    P.poly(circ); P.curve(open ? 'dash red' : 'main', circ);
    const r = maxRadius(p, c);
    if (r > 1e-6) P.curve('faint', ball(p, c, r));
    P.dot('dot', c[0], c[1], 6);
    const pts = Array.from({ length: n }, (_, i) => seq(theta, i + 2));
    pts.forEach(([x, y]) => P.dot(open ? 'dot red' : 'dot', x, y, 2.6));
    P.dot(open ? 'hole red' : 'dot', Math.cos(theta), Math.sin(theta), 6);
  });
  ui.drag(svg, (x, y) => { const m = Math.hypot(x, y); c = m > 1 ? [x / m, y / m] : [x, y]; });
  ui.plot(ui.column(), { vi: 'B₁(0,1) ⊆ B₂(0,1) ⊆ B∞(0,1) ⊆ B₁(0,2)', en: 'B₁(0,1) ⊆ B₂(0,1) ⊆ B∞(0,1) ⊆ B₁(0,2)' }, [220, 360], (g, w, H) => {
    const P = frame(g, w, H, { ...fit(w, H, 2.15), sx: 1, sy: 1 });
    P.curve('faint', ball(1, [0, 0], 2)); P.curve(p === 'inf' ? 'main' : 'faint', ball('inf', [0, 0], 1));
    P.curve(p === 2 ? 'main' : 'faint', ball(2, [0, 0], 1)); P.curve(p === 1 ? 'main' : 'faint', ball(1, [0, 0], 1));
  });
  ui.button('norm', () => `${L('Đổi chuẩn', 'Switch norm')}: ${name()}`, () => { p = p === 2 ? 'inf' : p === 'inf' ? 1 : 2; ui.draw(); });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
