// Ánh xạ ngân sách B(p, w) = {x ≥ 0 : x₁ + p₂x₂ ≤ w} với p₁ = 1. Kéo p₂ và w.
// Phá "p ≫ 0": p₂ = 0 và w = 0. Khi đó B(p, 0) = {0} × [0, ∞), còn B(pₙ, 0) = {0} với p₂ = 1/n: (0, 1) không được tiến tới.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['prices'];
export const YMAX = 4;
export const top = (p2, w) => (p2 > 0 ? w / p2 : Infinity);
const seg = ([ax, ay], [bx, by], [x, y]) => {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0;
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
};
// Khoảng cách từ y tới B(p, w), p = (1, p₂).
export function dist(y, p2, w) {
  const [a, b] = y;
  if (a >= 0 && b >= 0 && a + p2 * b <= w + 1e-12) return 0;
  if (p2 === 0) return Math.hypot(Math.max(0, -a, a - w), Math.max(0, -b));
  const v = [[0, 0], [w, 0], [0, w / p2]];
  return Math.min(seg(v[0], v[1], y), seg(v[1], v[2], y), seg(v[2], v[0], y));
}

export function mount(container, { onConditionChange } = {}) {
  let p2 = 1, w = 2, n = 1, broken = false;
  const ui = shell(container, {
    labels: { prices: { vi: 'Giá dương ngặt p ≫ 0', en: 'Strictly positive prices p ≫ 0' } }, onConditionChange,
    change(k) {
      broken = !!k;
      if (broken) { w = 0; ui.animate(2600, s => { n = Math.max(1, Math.round(10 * s)); p2 = s < 1 ? 1 / (n + 1) : 0; ui.draw(); }); }
      else { p2 = 1; w = 2; ui.draw(); }
    },
  });
  ui.onDraw(() => {
    const zero = p2 === 0, d = dist([0, 1], p2 > 0 ? p2 : 1 / (n + 1), w);
    ui.text(`p = (1; ${num(p2)}), w = ${num(w)}. ${L('Cận trên của x₂', 'Upper bound on x₂')}: ${zero ? '∞' : num(top(p2, w), 2)}.`,
      zero && w === 0 ? L(`B(p, 0) là cả nửa trục {0} × [0; ∞). Với p₂ = 1/n > 0, B(pₙ, 0) = {0}, nên điểm (0; 1) cách mọi B(pₙ, 0) đúng ${num(d)}. B co lại đột ngột: không lhc, và B(p, 0) không compact.`, `B(p, 0) is the whole half-axis {0} × [0, ∞). With p₂ = 1/n > 0, B(pₙ, 0) = {0}, so the point (0, 1) is at distance ${num(d)} from every B(pₙ, 0). B shrinks suddenly: not lhc, and B(p, 0) is not compact.`)
        : zero ? L('Giá hàng hóa 2 bằng 0: tập ngân sách là một dải không bị chặn. Với w > 0, B vẫn lhc, nhưng không compact và không uhc, nên một lợi ích tăng theo x₂ không có cực đại.', 'Good 2 is free: the budget set is an unbounded strip. With w > 0, B is still lhc, but neither compact nor uhc, so a utility increasing in x₂ has no maximum.')
          : broken ? L(`p₂ = ${num(p2, 3)} > 0 và w = 0: B = {0}. Khi p₂ → 0, tập vẫn chỉ là {0}, cho tới điểm giới hạn.`, `p₂ = ${num(p2, 3)} > 0 and w = 0: B = {0}. As p₂ → 0 the set stays {0}, up to the limit point.`)
            : L('p ≫ 0: tam giác ngân sách compact, và thay đổi liên tục theo p và w. Kéo p₂ về 0 để thấy cận trên w/p₂ tăng ra vô cùng.', 'p ≫ 0: the budget triangle is compact and moves continuously with p and w. Drag p₂ toward 0 to see the bound w/p₂ go to infinity.'));
    ui.conclude([[!zero, L('B(p, w) compact, B liên tục tại (p, w)', 'B(p, w) is compact and B is continuous at (p, w)'), w === 0 ? L('B(p, w) không compact và B không lhc', 'B(p, w) is not compact and B is not lhc') : L('B(p, w) không compact', 'B(p, w) is not compact')]]);
  });
  ui.plot(ui.column(), { vi: 'Tập ngân sách B(p, w), p₁ = 1', en: 'The budget set B(p, w), p₁ = 1' }, [260, 340], (g, wd, H) => {
    const P = frame(g, wd, H, { x: [0, 4.2], y: [0, YMAX], sx: 1, sy: 1, xl: 'x₁', yl: 'x₂' });
    if (p2 === 0) {
      if (w > 0) { P.poly([[0, 0], [w, 0], [w, YMAX], [0, YMAX]]); P.line('main red', w, 0, w, YMAX); }
      P.line('thick red', 0, 0, 0, YMAX); P.arrow('main red', 0.15, YMAX - 0.9, 0.15, YMAX - 0.05);
    } else if (w > 0) { P.poly([[0, 0], [w, 0], [0, w / p2]]); P.curve('main', [[w, 0], [0, w / p2]]); }
    P.dot(p2 === 0 || w > 0 ? 'dot' : 'dot red', 0, 0, 5);
    if (broken || (p2 === 0 && w === 0)) P.dot(p2 === 0 ? 'dot red' : 'hole red', 0, 1, 6);
  });
  ui.plot(ui.column(), { vi: 'Đồ thị của p₂ ↦ {x₂ : (0, x₂) ∈ B(p, w)} = [0, w/p₂]', en: 'Graph of p₂ ↦ {x₂ : (0, x₂) ∈ B(p, w)} = [0, w/p₂]' }, [200, 340], (g, wd, H) => {
    const P = frame(g, wd, H, { x: [0, 2], y: [0, YMAX], sx: 0.5, sy: 1, xl: 'p₂', yl: 'x₂' });
    if (w > 0) {
      const pts = range(Math.max(1e-3, w / YMAX), 2, 160).map(q => [q, w / q]);
      P.poly([[0, 0], [0, YMAX], ...pts, [2, 0]]); P.curve('main', pts);
    } else P.line('thick', 0, 0, 2, 0);
    P.line(w === 0 ? 'thick red' : 'thick', 0, 0, 0, YMAX);
    P.line('dash', p2, 0, p2, Math.min(YMAX, top(p2, w))); P.dot(p2 === 0 ? 'dot red' : 'dot', p2, Math.min(YMAX, top(p2, w)), 5);
  });
  ui.slider({ id: 'p2', name: { vi: 'Giá p₂', en: 'Price p₂' }, text: () => `p₂ = ${num(p2)}`, get: () => p2, set: v => { p2 = v; }, bounds: () => [0, 2, 0.05] });
  ui.slider({ id: 'w', name: { vi: 'Thu nhập w', en: 'Income w' }, text: () => `w = ${num(w)}`, get: () => w, set: v => { w = v; }, bounds: () => [0, 4, 0.1] });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
