// Dạng toàn phương q(z) = a z₁² + 2b z₁z₂ + c z₂² với A = [[a, b], [b, c]] chỉnh bằng thanh trượt.
// Phá "psd": A = diag(1, −1), mặt yên ngựa. Phá "minors": A = diag(0, −1), D₁ = D₂ = 0 nhưng không nửa xác định dương.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['psd', 'minors'];
export function eig(a, b, c) {
  const m = (a + c) / 2, r = Math.hypot((a - c) / 2, b), l1 = m - r, l2 = m + r;
  const v = Math.abs(b) > 1e-12 ? [l1 - c, b] : a <= c ? [1, 0] : [0, 1], n = Math.hypot(...v);
  return { l1, l2, v1: [v[0] / n, v[1] / n] };   // l1 ≤ l2, v1 ứng với l1
}
export const minors = (a, b, c) => ({ D1: a, D2: a * c - b * b, all: [a, c, a * c - b * b] });
export const psd = (a, b, c) => eig(a, b, c).l1 >= -1e-12;
export const leadingSays = (a, b, c) => a >= 0 && a * c - b * b >= 0;
export const fullSays = (a, b, c) => minors(a, b, c).all.every(m => m >= 0);
const PRESET = { base: [2, 0.5, 1], psd: [1, 0, -1], minors: [0, 0, -1] };

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', [a, b, c] = PRESET.base;
  const ui = shell(container, {
    labels: { psd: { vi: 'A nửa xác định dương', en: 'A is positive semidefinite' }, minors: { vi: 'Xét mọi định thức con chính', en: 'Check every principal minor' } }, onConditionChange,
    change(k) { name = k ?? 'base'; [a, b, c] = PRESET[name]; ui.draw(); },
  });
  ui.onDraw(() => {
    const e = eig(a, b, c), m = minors(a, b, c), ok = psd(a, b, c), lead = leadingSays(a, b, c);
    ui.text(`q(z) = zᵀAz, D²q = 2A. A = [[${num(a)}; ${num(b)}]; [${num(b)}; ${num(c)}]]. λ = ${num(e.l1, 3)}; ${num(e.l2, 3)}. D₁ = ${num(m.D1, 3)}, D₂ = ${num(m.D2, 3)}, ${L('định thức con chính', 'principal minor')} {2}: ${num(c, 3)}.`,
      !ok && lead ? L('Các định thức con chính đầu đều không âm, nhưng giá trị riêng nhỏ nhất âm. Định thức con chính {2} = c < 0 phát hiện hướng z = (0; 1) với q(z) < 0.', 'The leading minors are all nonnegative, but the smallest eigenvalue is negative. The principal minor {2} = c < 0 detects the direction z = (0, 1) with q(z) < 0.')
        : !ok ? L('Một giá trị riêng âm: q giảm theo hướng riêng của nó, nên f(z) = q(z) không lồi. Dây cung qua gốc theo hướng đó nằm dưới đồ thị.', 'One eigenvalue is negative: q decreases along its eigenvector, so f(z) = q(z) is not convex. The chord through the origin in that direction lies below the graph.')
          : L('Mọi giá trị riêng không âm, và q cong lên theo mọi hướng. Các phép thử định thức cho cùng kết luận.', 'Every eigenvalue is nonnegative, and q curves upward in every direction. The determinant tests agree.'));
    ui.conclude([[ok, L('A nửa xác định dương, q lồi', 'A is positive semidefinite, q is convex'), L('A không nửa xác định dương', 'A is not positive semidefinite')],
      [lead === ok, L('Phép thử định thức con chính đầu cho đúng kết luận', 'The leading-minor test gives the right answer'), L('Phép thử định thức con chính đầu cho kết luận sai', 'The leading-minor test gives the wrong answer')]]);
  });
  ui.plot(ui.column(), { vi: 'Đường mức của q: liền khi q > 0, đứt khi q < 0', en: 'Level curves of q: solid where q > 0, dashed where q < 0' }, [260, 340], (g, w, H) => {
    const k = (w - 44) / Math.max(1, H - 32), P = frame(g, w, H, k > 1 ? { x: [-2 * k, 2 * k], y: [-2, 2], sx: 1, sy: 1 } : { x: [-2, 2], y: [-2 / k, 2 / k], sx: 1, sy: 1 });
    const Q = t => a * Math.cos(t) ** 2 + 2 * b * Math.cos(t) * Math.sin(t) + c * Math.sin(t) ** 2;
    for (const lev of [0.25, 1, 2.25, -0.25, -1, -2.25]) {
      let run = []; const flush = () => { if (run.length > 1) P.curve(lev > 0 ? 'main' : 'dash red', run); run = []; };
      range(0, 2 * Math.PI, 721).forEach(t => { const q = Q(t), r = q * lev > 0 ? Math.sqrt(lev / q) : Infinity; if (r < 6) run.push([r * Math.cos(t), r * Math.sin(t)]); else flush(); }); flush();
    }
    const e = eig(a, b, c), v = e.v1;
    P.arrow(e.l1 < -1e-12 ? 'main red' : 'main', 0, 0, 1.6 * v[0], 1.6 * v[1]);
    P.dot('dot', 0, 0, 4);
  });
  ui.plot(ui.column(), { vi: 'q dọc hướng riêng của λ nhỏ nhất: q(t·v) = λ t²', en: 'q along the eigenvector of the smallest λ: q(t·v) = λ t²' }, [200, 340], (g, w, H) => {
    const e = eig(a, b, c), P = frame(g, w, H, { x: [-2, 2], y: [-3, 3], sx: 1, sy: 1, xl: 't' });
    P.line('faint', -2, 0, 2, 0);
    P.curve(e.l1 < -1e-12 ? 'main red' : 'main', range(-2, 2, 120).map(t => [t, e.l1 * t * t]));
    P.line(e.l1 < -1e-12 ? 'dash red' : 'dash', -1.5, e.l1 * 2.25, 1.5, e.l1 * 2.25);
  });
  for (const [id, vi, en, get, set] of [['a', 'Phần tử a', 'Entry a', () => a, v => { a = v; }], ['b', 'Phần tử b', 'Entry b', () => b, v => { b = v; }], ['c', 'Phần tử c', 'Entry c', () => c, v => { c = v; }]])
    ui.slider({ id, name: { vi, en }, text: () => `${id} = ${num(get())}`, get, set, bounds: () => [-2, 2, 0.05] });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
