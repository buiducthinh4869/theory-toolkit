// ẋ = a(x − 1): trường hướng, nghiệm từ x₀ kéo được, và đường pha. Phá "a < 0": a = 0,5. Phá "liên tục": tẋ = 2x, họ Ct².
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['stable', 'cont'];
export const sol = (a, x0, t) => 1 + (x0 - 1) * Math.exp(a * t);          // b = −a, x* = 1

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', a = -0.6, x0 = 2.4;
  const ui = shell(container, {
    labels: { stable: { vi: 'a < 0', en: 'a < 0' }, cont: { vi: 'a(t) liên tục', en: 'a(t) continuous' } }, onConditionChange,
    change(k) { name = k ?? 'base'; const o = a, t = name === 'stable' ? 0.5 : -0.6, p = x0, q = name === 'stable' ? 1.1 : 2.4; ui.animate(1100, s => { a = o + (t - o) * s; x0 = p + (q - p) * s; ui.draw(); }); },
  });
  ui.slider({ id: 'a', name: { vi: 'Hệ số a', en: 'Coefficient a' }, text: () => `a = ${num(a)}`, get: () => a, set: v => { a = v; }, bounds: () => (name === 'stable' ? [0.05, 1, 0.05] : [-2, -0.05, 0.05]), hidden: () => name === 'cont' });
  ui.onDraw(() => {
    if (name === 'cont') { ui.text('x(t) = Ct².', L('Hệ số 2/t không liên tục tại t = 0. Mọi parabol Ct² đi qua (0; 0) và đều thỏa phương trình, nên giá trị đầu không xác định nghiệm.', 'The coefficient 2/t is discontinuous at t = 0. Every parabola Ct² passes through (0, 0) and satisfies the equation, so the initial value does not determine the solution.')); ui.conclude([[false, '', L('Vô số nghiệm với x(0) = 0', 'Infinitely many solutions with x(0) = 0')]]); return; }
    const h = Math.LN2 / Math.abs(a);
    ui.text(`x* = 1, x(6) = ${num(sol(a, x0, 6))}. ${a < 0 ? L('Đi nửa đường mất', 'Half-life') : L('Khoảng cách gấp đôi sau', 'Doubling time')} ${num(h)}.`,
      a < 0 ? L('Khoảng cách tới x* giảm theo tốc độ |a|. Kéo điểm đầu: mọi nghiệm đều về x* = 1.', 'The distance to x* falls at rate |a|. Drag the starting point: every solution goes to x* = 1.') : L('Khoảng cách tới x* tăng theo tốc độ a. Chỉ nghiệm bắt đầu đúng tại x* mới ở lại.', 'The distance to x* grows at rate a. Only the solution that starts exactly at x* stays.'));
    ui.conclude([[true, L('Đúng một nghiệm từ mỗi x₀', 'Exactly one solution from each x₀'), ''], [a < 0, L('x* ổn định tiệm cận toàn cục', 'x* is globally asymptotically stable'), L('x* không ổn định', 'x* is unstable')]]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Trường hướng và nghiệm (kéo điểm đầu)', en: 'Direction field and solution (drag the starting point)' }, [280, 360], (g, w, H) => {
    if (name === 'cont') { const P = frame(g, w, H, { x: [-2, 2], y: [-3, 3], sx: 1, sy: 1, xl: 't', yl: 'x' }); [-2, -1, -0.4, 0.4, 1, 2].forEach(c => P.curve(c === 1 ? 'main red' : 'main', range(-2, 2, 80).map(t => [t, c * t * t]).filter(p => Math.abs(p[1]) <= 3))); P.dot('dot red', 0, 0, 7); return; }
    const P = frame(g, w, H, { x: [0, 6], y: [-1, 3], sx: 1, sy: 1, xl: 't', yl: 'x' }), n = 12;
    for (let i = 0; i < n; i++) for (let j = 0; j < 10; j++) { const t = (i + 0.5) * 6 / n, x = -1 + (j + 0.5) * 0.4, v = a * (x - 1), l = Math.hypot(1 / 0.5, v / 0.4); P.line('faint', t, x, t + 0.36 / l, x + 0.36 * v / l); }
    P.line('dash', 0, 1, 6, 1); P.curve(a < 0 ? 'main thick' : 'main red thick', range(0, 6, 160).map(t => [t, sol(a, x0, t)]).filter(p => p[1] <= 3 && p[1] >= -1)); P.dot('dot', 0, x0, 7);
  });
  ui.drag(svg, (t, x) => { if (name !== 'cont') x0 = Math.max(-0.95, Math.min(2.95, x)); });
  ui.plot(ui.column(), { vi: 'Đường pha: ẋ theo x', en: 'Phase line: ẋ against x' }, [220, 340], (g, w, H) => {
    if (name === 'cont') { const P = frame(g, w, H, { x: [-2, 2], y: [-8, 8], sx: 1, sy: 4, xl: 't', yl: 'a(t)' }); P.curve('main', range(-2, -0.25, 60).map(t => [t, 2 / t])); P.curve('main', range(0.25, 2, 60).map(t => [t, 2 / t])); P.line('dash red', 0, -8, 0, 8); return; }
    const P = frame(g, w, H, { x: [-1, 3], y: [-1.6, 1.6], sx: 1, sy: 0.5, xl: 'x', yl: 'ẋ' }), c = a < 0 ? 'main' : 'main red'; P.line('faint', -1, 0, 3, 0);
    P.curve(c, range(-1, 3, 200).map(x => [x, a * (x - 1)]).filter(p => Math.abs(p[1]) <= 1.6)); for (const x of [-0.6, 0.2, 1.8, 2.6]) { const s = 0.35 * Math.sign(a * (x - 1)); P.arrow(c, x - s / 2, 0, x + s / 2, 0); }
    P.dot(a < 0 ? 'dot' : 'hole red', 1, 0, 6); P.dot('dot', x0, a * (x0 - 1), 5);
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
