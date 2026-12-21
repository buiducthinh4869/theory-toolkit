// Chân dung phi tuyến và tuyến tính hóa đặt cạnh nhau, với thanh phóng to quanh trạng thái dừng.
// Gốc và "near": con lắc có ma sát. Phá "hyper": tâm tuyến tính với phần dư μ r³.
import { L, frame, num, shell } from '../core/vizkit.js';
import { field, path } from '../core/ode.js';

export const CONDITIONS = ['hyper', 'near'];
export const pend = (x, y) => [y, -Math.sin(x) - 0.5 * y];
export const pendL = (x, y) => [y, -x - 0.5 * y];
export const swirl = m => (x, y) => { const r = x * x + y * y; return [-y + m * x * r, x + m * y * r]; };
export const centre = (x, y) => [-y, x];

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', zoom = 3, mu = 0.12, y0 = 1;
  const ui = shell(container, {
    labels: { hyper: { vi: 'Trạng thái dừng hyperbolic', en: 'Hyperbolic steady state' }, near: { vi: 'Điểm đầu gần x*', en: 'Start near x*' } }, onConditionChange,
    change(k) { name = k ?? 'base'; const a = y0, b = name === 'near' ? 3.5 : 1, c = zoom, d = name === 'near' ? 7.5 : name === 'hyper' ? 1.6 : 3; ui.animate(1300, s => { y0 = a + (b - a) * s; zoom = c + (d - c) * s; ui.draw(); }); },
  });
  ui.slider({ id: 'zoom', name: { vi: 'Cửa sổ quanh x*', en: 'Window around x*' }, text: () => `±${num(zoom)}`, get: () => zoom, set: v => { zoom = v; }, bounds: () => (name === 'near' ? [1, 8, 0.1] : [0.2, 4, 0.05]) });
  ui.slider({ id: 'mu', name: { vi: 'Phần dư μ', en: 'Remainder μ' }, text: () => `μ = ${num(mu)}`, get: () => mu, set: v => { mu = v; }, bounds: () => [-1, 1, 0.05], hidden: () => name !== 'hyper' });
  const start = () => (name === 'near' ? [[0, y0]] : name === 'hyper' ? [[0.45 * zoom, 0]] : [[0, 0.6 * zoom], [0.8 * zoom, 0], [-0.7 * zoom, -0.3 * zoom], [0.2 * zoom, -0.8 * zoom]]);
  ui.onDraw(() => {
    if (name === 'hyper') { ui.text('λ = ±i.', Math.abs(mu) < 0.03 ? L('μ = 0: hệ đúng bằng hệ tuyến tính, quỹ đạo khép kín.', 'μ = 0: the system equals its linearization and paths are closed.') : mu > 0 ? L('Bên phải luôn là một tâm. Bên trái phần dư đẩy ra: quỹ đạo xoắn ra ngoài, dù phóng to tới đâu.', 'The right panel is always a centre. On the left the remainder pushes outward: paths spiral out, however far you zoom in.') : L('Bên phải luôn là một tâm. Bên trái phần dư kéo vào: quỹ đạo xoắn về 0.', 'The right panel is always a centre. On the left the remainder pulls inward: paths spiral into 0.')); ui.conclude([[false, '', L('Tuyến tính hóa không quyết định được tính ổn định', 'Linearization does not decide stability')]]); return; }
    const l = '−0,25 ± 0,97i'; ui.text(`λ = ${L(l, l.replaceAll(',', '.'))}.`, name === 'near' ? L('Từ (0; 3,5), con lắc quay trọn một vòng và dừng ở x = 2π. Hệ tuyến tính vẫn dự báo về 0.', 'From (0, 3.5) the pendulum makes a full turn and settles at x = 2π. The linear system still predicts a return to 0.') : zoom < 1 ? L('Cửa sổ nhỏ: hai chân dung gần như trùng nhau. Tuyến tính hóa đúng ở gần x*.', 'In a small window the two portraits nearly coincide. Linearization is accurate near x*.') : L('Cửa sổ lớn: hai chân dung khác nhau ở rìa. Thu nhỏ cửa sổ để thấy chúng trùng lại.', 'In a large window the portraits differ near the edge. Shrink the window to see them agree.'));
    ui.conclude([[true, L('x* ổn định tiệm cận địa phương', 'x* is locally asymptotically stable'), ''], [name === 'base', L('Quỹ đạo phi tuyến và tuyến tính cùng về x*', 'The nonlinear and linear paths both go to x*'), L('Quỹ đạo phi tuyến không về x*', 'The nonlinear path does not go to x*')]]);
  });
  const panel = (vi, en, F, bad) => ui.plot(ui.column(), { vi, en }, [270, 360], (g, w, H) => {
    const k = (w - 44) / Math.max(1, H - 32), X = [-zoom * Math.max(1, k), zoom * Math.max(1, k)], Y = [-zoom / Math.min(1, k), zoom / Math.min(1, k)], st = zoom > 4 ? 2 : zoom > 1.5 ? 1 : zoom > 0.6 ? 0.5 : 0.1, P = frame(g, w, H, { x: X, y: Y, sx: st, sy: st, xl: 'x', yl: 'y' });
    field(P, F(), X, Y, 11); const T = name === 'hyper' ? 5000 : 1600;
    for (const s of start()) { P.curve(bad() ? 'main red' : 'main', path(F(), s, 0.02, T, [...X, ...Y])); P.dot('dot', ...s, 5); }
    P.dot('hole', 0, 0, 5); if (name === 'near' && zoom > 6.4) P.dot('hole red', 2 * Math.PI, 0, 6);
  });
  panel('Hệ phi tuyến', 'Nonlinear system', () => (name === 'hyper' ? swirl(mu) : pend), () => name !== 'base');
  panel('Hệ tuyến tính hóa', 'Linearized system', () => (name === 'hyper' ? centre : pendL), () => false);
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
