// Bài toán một biến: điểm kéo được, kiểm tra KKT tại đó và so với cực đại toàn cục.
// Gốc: f = 1 − (x − c)² trên [−1, 1]. Phá "concave": x². Phá "grad": x³. Phá "quasi": max x trên [0, 1] ∪ [2, 3].
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['concave', 'grad', 'quasi'];
export const quartic = x => x * (x - 1) * (x - 2) * (x - 3);
export const quarticD = x => 4 * x ** 3 - 18 * x * x + 22 * x - 6;
export const CASES = {
  base: { f: (x, c) => 1 - (x - c) ** 2, d: (x, c) => -2 * (x - c), sets: [[-1, 1]] },
  concave: { f: x => x * x, d: x => 2 * x, sets: [[-1, 1]], at: 0 },
  grad: { f: x => x ** 3, d: x => 3 * x * x, sets: [[-1, 1]], at: 0 },
  quasi: { f: x => x, d: () => 1, sets: [[0, 1], [2, 3]], at: 1 },
};
// Trong một biến, KKT tại x: f′ = 0 ở điểm trong, f′ ≥ 0 ở mút phải, f′ ≤ 0 ở mút trái của khoảng khả thi chứa x.
export function isKKT(name, x, c = 0, e = 0.02) {
  const k = CASES[name], s = k.sets.find(([a, b]) => x >= a - 1e-9 && x <= b + 1e-9); if (!s) return false;
  const d = k.d(x, c); return Math.abs(d) < e || (d > 0 && Math.abs(x - s[1]) < 1e-9) || (d < 0 && Math.abs(x - s[0]) < 1e-9);
}
export function best(name, c = 0) {
  const k = CASES[name]; let m = [NaN, -Infinity];
  for (const [a, b] of k.sets) for (const x of range(a, b, 400)) { const v = k.f(x, c); if (v > m[1] + 1e-12) m = [x, v]; }
  return m;
}

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', c = 0.4, x = 0.4;
  const near = (a, b) => Math.max(a, Math.min(b, x));
  const ui = shell(container, {
    labels: { concave: { vi: 'f lõm (hoặc tựa lõm)', en: 'f concave (or quasiconcave)' }, grad: { vi: '∇f(x*) ≠ 0', en: '∇f(x*) ≠ 0' }, quasi: { vi: 'g tựa lồi', en: 'g quasiconvex' } }, onConditionChange,
    change(k) { name = k ?? 'base'; const o = near(CASES[name].sets[0][0], CASES[name].sets[0][1]), t = CASES[name].at ?? Math.max(-1, Math.min(1, c)); ui.animate(900, s => { x = o + (t - o) * s; ui.draw(); }); },
  });
  ui.slider({ id: 'c', name: { vi: 'Đỉnh c của f', en: 'Peak c of f' }, text: () => `c = ${num(c)}`, get: () => c, set: v => { c = v; x = Math.max(-1, Math.min(1, c)); }, bounds: () => [-1.6, 1.6, 0.05], hidden: () => name !== 'base' });
  const state = () => { const k = CASES[name], kkt = isKKT(name, x, c), b = best(name, c), top = k.f(x, c) >= b[1] - 1e-3; return { k, kkt, b, top }; };
  ui.onDraw(() => {
    const { k, kkt, b, top } = state();
    const why = { concave: L('x² lồi: tại 0 đạo hàm bằng 0 nhưng đó là đáy, không phải đỉnh.', 'x² is convex: at 0 the derivative vanishes, but this is the bottom, not the top.'), grad: L('x³ tựa lõm nhưng phẳng tại 0. Gradient bằng 0 nên KKT không phân biệt được 0 với một đỉnh.', 'x³ is quasiconcave but flat at 0. With a zero gradient, KKT cannot tell 0 from a peak.'), quasi: L('Tập khả thi gồm hai đoạn rời nhau. KKT tại 1 chỉ biết về đoạn [0; 1], không thấy điểm 3.', 'The feasible set has two separate pieces. KKT at 1 only knows about [0, 1] and does not see the point 3.') };
    ui.text(`x = ${num(x)}, f(x) = ${num(k.f(x, c))}, f′(x) = ${num(k.d(x, c))}. ${L('Giá trị lớn nhất', 'Largest value')}: ${num(b[1])}.`, name === 'base' ? (kkt ? L('f lõm và KKT đúng: mọi điểm khả thi nằm dưới tiếp tuyến, nên x là cực đại toàn cục.', 'f is concave and KKT holds: every feasible point lies below the tangent, so x is a global maximizer.') : L('KKT không đúng tại x: còn một hướng khả thi làm f tăng ở bậc một. Kéo điểm theo hướng đó.', 'KKT fails at x: some feasible direction still raises f to first order. Drag the point that way.')) : why[name]);
    ui.conclude([[kkt, L('x là điểm KKT', 'x is a KKT point'), L('x không là điểm KKT', 'x is not a KKT point')], [top, L('x là cực đại toàn cục', 'x is a global maximizer'), L('x không là cực đại toàn cục', 'x is not a global maximizer')]]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Mục tiêu trên tập khả thi và tiếp tuyến tại x (kéo điểm)', en: 'Objective on the feasible set and the tangent at x (drag the point)' }, [280, 360], (g, w, H) => {
    const { k, kkt, b, top } = state(), wide = name === 'quasi', X = wide ? [-0.4, 3.4] : [-1.4, 1.4], Y = wide ? [-0.8, 3.6] : name === 'base' ? [-3, 2] : [-1.4, 1.8];
    const P = frame(g, w, H, { x: X, y: Y, sx: wide ? 1 : 0.5, sy: 1, xl: 'x', yl: 'f' });
    P.curve('faint', range(...X, 160).map(t => [t, k.f(t, c)]));
    k.sets.forEach(([l, r]) => { P.curve('main thick', range(l, r, 100).map(t => [t, k.f(t, c)])); P.line('main', l, Y[0] + 0.12, r, Y[0] + 0.12); P.line('dash', l, Y[0], l, k.f(l, c)); P.line('dash', r, Y[0], r, k.f(r, c)); });
    const d = k.d(x, c), h = (X[1] - X[0]) / 4; P.line('dash', x - h, k.f(x, c) - h * d, x + h, k.f(x, c) + h * d);
    if (!top) P.dot('hole', b[0], b[1], 6);
    P.dot(kkt && !top ? 'dot red' : 'dot', x, k.f(x, c), 7);
  });
  ui.drag(svg, u => { const s = CASES[name].sets; let q = null; for (const [a, b] of s) { const v = Math.max(a, Math.min(b, u)); if (q === null || Math.abs(v - u) < Math.abs(q - u)) q = v; } x = q; });
  ui.plot(ui.column(), { vi: 'Thay đổi thật của f và thay đổi bậc một', en: 'Actual change in f and its first-order change' }, [220, 340], (g, w, H) => {
    const { k } = state(), wide = name === 'quasi', X = wide ? [-0.4, 3.4] : [-1.4, 1.4], P = frame(g, w, H, { x: X, y: wide ? [-2, 3] : [-4, 2], sx: wide ? 1 : 0.5, sy: 1, xl: 'x′' });
    const act = t => k.f(t, c) - k.f(x, c); P.line('faint', X[0], 0, X[1], 0);
    k.sets.forEach(([l, r]) => {
      P.curve('dash', [[l, k.d(x, c) * (l - x)], [r, k.d(x, c) * (r - x)]]);
      const pts = range(l, r, 120).map(t => [t, act(t)]); let seg = [], up = null;
      for (const p of pts) { const u = p[1] > 1e-6; if (up !== null && u !== up) { P.curve(up ? 'main red' : 'main', seg); seg = [seg.at(-1)]; } seg.push(p); up = u; }
      P.curve(up ? 'main red' : 'main', seg);
    });
    P.dot('dot', x, 0, 5);
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
