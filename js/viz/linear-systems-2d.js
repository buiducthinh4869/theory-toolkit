// Mặt phẳng vết – định thức với một điểm kéo được, và chân dung pha của A = [[T/2, 1], [T²/4 − D, T/2]].
import { L, frame, num, range, shell } from '../core/vizkit.js';
import { field, path } from '../core/ode.js';

export const CONDITIONS = ['trace', 'det'];
export const matrix = (T, D) => [[T / 2, 1], [T * T / 4 - D, T / 2]];
export function kind(T, D) { if (D < 0) return 'saddle'; const s = T * T >= 4 * D ? 'node' : 'spiral'; return Math.abs(T) < 1e-9 ? 'centre' : `${T < 0 ? 'stable' : 'unstable'}-${s}`; }
const NAME = { saddle: ['yên ngựa', 'saddle'], centre: ['tâm', 'centre'], 'stable-node': ['nút ổn định', 'stable node'], 'stable-spiral': ['xoắn ổn định', 'stable spiral'], 'unstable-node': ['nút không ổn định', 'unstable node'], 'unstable-spiral': ['xoắn không ổn định', 'unstable spiral'] };

export function mount(container, { onConditionChange } = {}) {
  let T = -1, D = 1.5;
  const ui = shell(container, {
    labels: { trace: { vi: 'T < 0', en: 'T < 0' }, det: { vi: 'D > 0', en: 'D > 0' } }, onConditionChange,
    change(k) { const a = T, b = D, [c, d] = k === 'trace' ? [0, 1.5] : k === 'det' ? [-1, -1] : [-1, 1.5]; ui.animate(1200, s => { T = a + (c - a) * s; D = b + (d - b) * s; ui.draw(); }); },
  });
  ui.onDraw(() => {
    const q = T * T / 4 - D, k = kind(T, D), ok = T < -1e-9 && D > 1e-9;
    ui.text(`T = ${num(T)}, D = ${num(D)}. λ = ${q >= 0 ? `${num(T / 2 - Math.sqrt(q))}; ${num(T / 2 + Math.sqrt(q))}` : `${num(T / 2)} ± ${num(Math.sqrt(-q))}i`}. ${L(...NAME[k])}.`,
      k === 'saddle' ? L('Một giá trị riêng dương, một âm. Chỉ hai nhánh dọc véctơ riêng ổn định đi vào 0; mọi quỹ đạo khác bị đẩy ra.', 'One positive and one negative eigenvalue. Only the two branches along the stable eigenvector enter 0; every other path is pushed away.')
        : k === 'centre' ? L('Phần thực bằng 0: quỹ đạo khép kín, không tới gần cũng không rời xa.', 'The real part is 0: the paths are closed and neither approach nor leave.')
          : ok ? L('Cả hai phần thực âm: mọi quỹ đạo về 0. Kéo điểm trong mặt phẳng (T; D) để đổi kiểu chân dung.', 'Both real parts are negative: every path goes to 0. Drag the point in the (T, D) plane to change the portrait.') : L('Cả hai phần thực dương: mọi quỹ đạo rời xa 0.', 'Both real parts are positive: every path leaves 0.'));
    ui.conclude([[ok, L('Hội tụ từ mọi điểm đầu', 'Convergence from every starting point'), L('Không hội tụ từ mọi điểm đầu', 'No convergence from every starting point')]]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Mặt phẳng vết và định thức (kéo điểm)', en: 'Trace–determinant plane (drag the point)' }, [260, 340], (g, w, H) => {
    const P = frame(g, w, H, { x: [-3, 3], y: [-2, 3], sx: 1, sy: 1, xl: 'T', yl: 'D' });
    P.poly([[-3, 0], [0, 0], [0, 3], [-3, 3]]); P.curve('main', range(-3, 3, 120).map(t => [t, t * t / 4])); P.line('faint', -3, 0, 3, 0); P.line('faint', 0, 0, 0, 3);
    P.text('m', -1.5, 2.6, L('ổn định', 'stable'), { anchor: 'middle' }); P.text('m', 1.6, 2.6, L('không ổn định', 'unstable'), { anchor: 'middle' }); P.text('m', 0, -1.6, L('yên ngựa', 'saddle'), { anchor: 'middle' });
    P.dot(T < -1e-9 && D > 1e-9 ? 'dot' : 'dot red', T, D, 7);
  });
  ui.drag(svg, (t, d) => { T = Math.max(-2.9, Math.min(2.9, t)); D = Math.max(-1.9, Math.min(2.9, d)); if (Math.abs(T) < 0.06) T = 0; if (Math.abs(D) < 0.05) D = D < 0 ? -0.05 : 0.05; });
  ui.plot(ui.column(), { vi: 'Chân dung pha', en: 'Phase portrait' }, [280, 360], (g, w, H) => {
    const k = (w - 44) / Math.max(1, H - 32), X = [-2 * Math.max(1, k), 2 * Math.max(1, k)], Y = [-2 / Math.min(1, k), 2 / Math.min(1, k)], P = frame(g, w, H, { x: X, y: Y, sx: 1, sy: 1, xl: 'x₁', yl: 'x₂' }), A = matrix(T, D), F = (x, y) => [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y];
    field(P, F, X, Y, 11); const bad = !(T < -1e-9 && D > 1e-9), q = T * T / 4 - D, box = [...X, ...Y], c = bad ? 'main red' : 'main';
    for (const [x, y] of [[1.6, 0.4], [-1.6, -0.4], [0.4, 1.6], [-0.4, -1.6], [-1.2, 1.4], [1.2, -1.4]]) { P.curve(c, path(F, [x, y], 0.02, 900, box)); if (D < 0) P.curve(c, path(F, [x, y], -0.02, 900, box)); P.dot('dot', x, y, 3); }
    if (q > 1e-6) for (const s of [-1, 1]) { const m = s * Math.sqrt(q), r = Math.min(X[1], Y[1] / Math.max(1e-9, Math.abs(m))); P.line('dash', -r, -r * m, r, r * m); }
    P.dot('hole', 0, 0, 5);
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
