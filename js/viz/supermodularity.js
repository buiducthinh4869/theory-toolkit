// Kiểm tra hình chữ nhật trên đường mức: kéo hai góc, so tổng hai đường chéo; bản đồ dấu của đạo hàm chéo.
// Gốc: f = √(xy). Phá "cross": f = y·x(1 − x), f_xy = 1 − 2x < 0 khi x > 1/2.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['cross'];
export const CASES = {
  base: { f: (x, y) => Math.sqrt(x * y), c: (x, y) => 1 / (4 * Math.sqrt(x * y)) },
  cross: { f: (x, y) => y * x * (1 - x), c: x => 1 - 2 * x },
};
export const rect = (f, [a, b], [c, d]) => ({ same: f(Math.max(a, c), Math.max(b, d)) + f(Math.min(a, c), Math.min(b, d)), mixed: f(Math.max(a, c), Math.min(b, d)) + f(Math.min(a, c), Math.max(b, d)) });

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', p = [0.6, 0.2], q = [0.9, 0.8], pick = 0;
  const ui = shell(container, {
    labels: { cross: { vi: 'f_xy ≥ 0 trên toàn miền', en: 'f_xy ≥ 0 on the whole domain' } }, onConditionChange,
    change(k) { name = k ?? 'base'; const a = p, b = q; ui.animate(900, s => { p = [a[0] + (0.6 - a[0]) * s, a[1] + (0.2 - a[1]) * s]; q = [b[0] + (0.9 - b[0]) * s, b[1] + (0.8 - b[1]) * s]; ui.draw(); }); },
  });
  ui.onDraw(() => {
    const r = rect(CASES[name].f, p, q), d = r.same - r.mixed, ok = d >= -1e-9;
    ui.text(`${L('Cùng thấp + cùng cao', 'Both low + both high')} = ${num(r.same, 3)}. ${L('Lệch', 'Mixed')} = ${num(r.mixed, 3)}. ${L('Hiệu', 'Difference')} = ${num(Math.abs(d) < 5e-4 ? 0 : d, 3)}.`,
      name === 'base' ? L('Hiệu bằng tích phân của f_xy trên hình chữ nhật. f_xy > 0 nên hiệu không âm với mọi hình chữ nhật.', 'The difference is the integral of f_xy over the rectangle. f_xy > 0, so it is nonnegative for every rectangle.')
        : ok ? L('Hình chữ nhật này nằm chủ yếu ở vùng f_xy > 0, nên bất đẳng thức vẫn đúng ở đây. Kéo nó sang phải x = 1/2.', 'This rectangle lies mostly where f_xy > 0, so the inequality still holds here. Drag it to the right of x = 1/2.') : L('Hình chữ nhật nằm ở vùng f_xy < 0: hai góc lệch cho tổng lớn hơn. Tăng y làm lợi ích của việc tăng x giảm đi.', 'The rectangle lies where f_xy < 0: the mixed corners give the larger sum. Raising y lowers the gain from raising x.'));
    ui.conclude([[ok, L('Bất đẳng thức supermodular đúng trên hình chữ nhật này', 'The supermodular inequality holds on this rectangle'), L('Bất đẳng thức supermodular sai trên hình chữ nhật này', 'The supermodular inequality fails on this rectangle')], [name === 'base', L('f supermodular trên cả miền', 'f is supermodular on the whole domain'), L('f không supermodular trên cả miền', 'f is not supermodular on the whole domain')]]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Đường mức của f và hình chữ nhật (kéo hai góc)', en: 'Level curves of f and the rectangle (drag two corners)' }, [280, 360], (g, w, H) => {
    const P = frame(g, w, H, { x: [0, 1], y: [0, 1], sx: 0.2, sy: 0.2, xl: 'x', yl: 'y' });
    if (name === 'cross') P.poly([[0.5, 0], [1, 0], [1, 1], [0.5, 1]]);
    const lev = name === 'base' ? [0.2, 0.35, 0.5, 0.65, 0.8] : [0.03, 0.07, 0.11, 0.15, 0.2];
    lev.forEach(v => P.curve('faint', range(0.01, 0.99, 160).map(x => [x, name === 'base' ? v * v / x : v / (x * (1 - x))]).filter(t => t[1] <= 1)));
    const [a, b] = p, [c, d] = q, bad = rect(CASES[name].f, p, q); const cls = bad.same < bad.mixed - 1e-9 ? 'main red' : 'main';
    [[a, b, c, b], [c, b, c, d], [c, d, a, d], [a, d, a, b]].forEach(l => P.line(cls, ...l));
    const lo = [Math.min(a, c), Math.min(b, d)], hi = [Math.max(a, c), Math.max(b, d)]; P.dot('dot', ...lo, 6); P.dot('dot', ...hi, 6); P.dot('hole', lo[0], hi[1], 6); P.dot('hole', hi[0], lo[1], 6);
    P.text('m', ...lo, L('cùng thấp', 'both low'), { dx: 4, dy: 18 }); P.text('m', ...hi, L('cùng cao', 'both high'), { dx: -6, dy: -10, anchor: 'end' });
  });
  ui.drag(svg, (x, y, first) => {
    const z = [Math.max(0.02, Math.min(0.98, x)), Math.max(0.02, Math.min(0.98, y))];
    if (first) pick = Math.hypot(z[0] - p[0], z[1] - p[1]) < Math.hypot(z[0] - q[0], z[1] - q[1]) ? 0 : 1;
    if (pick) q = z; else p = z;
  });
  ui.plot(ui.column(), { vi: 'Lợi ích f(x′, y) − f(x, y) khi y tăng', en: 'Gain f(x′, y) − f(x, y) as y rises' }, [220, 340], (g, w, H) => {
    const { f } = CASES[name], a = Math.min(p[0], q[0]), c = Math.max(p[0], q[0]), pts = range(0.01, 1, 120).map(y => [y, f(c, y) - f(a, y)]);
    const P = frame(g, w, H, { x: [0, 1], y: name === 'base' ? [-0.05, 0.9] : [-0.26, 0.26], sx: 0.2, sy: name === 'base' ? 0.2 : 0.1, xl: 'y' }); P.line('faint', 0, 0, 1, 0);
    P.curve(pts.at(-1)[1] < pts[0][1] - 1e-9 ? 'main red' : 'main', pts); for (const y of [p[1], q[1]]) P.dot('dot', y, f(c, y) - f(a, y), 5);
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
