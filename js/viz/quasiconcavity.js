// Tập mức trên {f ≥ α} của một hàm một biến, với mức α kéo được và dây cung giữa hai đầu của tập.
// Phá "tựa lõm": f = x³ − x, tổng của hai hàm đơn điệu. Phá "chặt": f = x⁴, điều kiện bậc hai chỉ đúng không chặt.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['levels', 'strict'];
export const FUNCS = {
  base: { f: x => Math.exp(-x * x), d1: x => -2 * x * Math.exp(-x * x), d2: x => (4 * x * x - 2) * Math.exp(-x * x), dom: [-2.5, 2.5], y: [-0.2, 1.2], a: [0.05, 0.95], a0: 0.4, crit: [0] },
  levels: { f: x => x ** 3 - x, d1: x => 3 * x * x - 1, d2: x => 6 * x, dom: [-1.6, 1.6], y: [-2, 2], a: [-0.9, 0.9], a0: 0, crit: [-1 / Math.sqrt(3), 1 / Math.sqrt(3)] },
  strict: { f: x => x ** 4, d1: x => 4 * x ** 3, d2: x => 12 * x * x, dom: [-1.5, 1.5], y: [-0.5, 3], a: [0.05, 2.5], a0: 1, crit: [0] },
};
// Các khoảng của {f ≥ α} trên lưới.
export function upperSet(name, a, n = 3001) {
  const F = FUNCS[name], xs = range(F.dom[0], F.dom[1], n), out = [];
  let lo = null;
  xs.forEach((x, i) => { const in_ = F.f(x) >= a; if (in_ && lo === null) lo = x; if ((!in_ || i === xs.length - 1) && lo !== null) { out.push([lo, in_ ? x : xs[i - 1]]); lo = null; } });
  return out;
}
// Dây cung giữa điểm trái nhất và phải nhất của tập; điểm thấp nhất ở giữa.
export function chord(name, a) {
  const I = upperSet(name, a); if (!I.length) return null;
  const x = I[0][0], y = I[I.length - 1][1], F = FUNCS[name];
  const z = [...range(x, y, 2001), ...F.crit.filter(t => t > x && t < y)].reduce((m, t) => (F.f(t) < F.f(m) ? t : m), x);
  return { x, y, z, low: F.f(z), broken: F.f(z) < a - 1e-9 };
}
// Phép thử bậc hai tại điểm dừng: 'strict' nếu f'' < 0, 'weak' nếu f'' = 0, 'fail' nếu f'' > 0.
export const test2 = (name, x) => { const v = FUNCS[name].d2(x); return Math.abs(v) < 1e-12 ? 'weak' : v < 0 ? 'strict' : 'fail'; };

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', a = FUNCS.base.a0;
  const ui = shell(container, {
    labels: { levels: { vi: 'f tựa lõm', en: 'f is quasiconcave' }, strict: { vi: 'Điều kiện bậc hai chặt', en: 'Strict second-order condition' } }, onConditionChange,
    change(k) { name = k ?? 'base'; const F = FUNCS[name]; ui.animate(1800, s => { a = F.a[0] + (F.a0 - F.a[0]) * s; ui.draw(); }); },
  });
  ui.slider({ id: 'alpha', name: { vi: 'Mức α', en: 'Level α' }, text: () => `α = ${num(a, 2)}`, get: () => a, set: v => { a = v; }, bounds: () => [...FUNCS[name].a, 0.01] });
  const z0 = v => (Math.abs(v) < 5e-3 ? 0 : v), fmt = I => I.map(([p, q]) => `[${num(z0(p), 2)}; ${num(z0(q), 2)}]`).join(' ∪ ');
  ui.onDraw(() => {
    const I = upperSet(name, a), c = chord(name, a), F = FUNCS[name];
    const read = `{f ≥ ${num(a, 2)}} ≈ ${I.length ? fmt(I) : '∅'}`;
    if (name === 'base') {
      ui.text(read, L('f = e^(−x²) tăng rồi giảm. Mọi tập mức trên là một khoảng, và tại điểm dừng duy nhất x = 0 có f″(0) = −2 < 0.', 'f = e^(−x²) rises and then falls. Every upper level set is an interval, and at the only critical point x = 0, f″(0) = −2 < 0.'));
      ui.conclude([[true, L('f tựa lõm chặt', 'f is strictly quasiconcave'), '']]); return;
    }
    if (name === 'levels') {
      ui.text(read, L('x³ và −x đều đơn điệu nên tựa lõm, nhưng tổng x³ − x giảm rồi tăng giữa hai cực trị. Tại x = 1/√3, f′ = 0 và f″ = 2√3 > 0: điều kiện cần (d) cũng sai.', 'x³ and −x are monotone, hence quasiconcave, but the sum x³ − x falls and then rises between its extrema. At x = 1/√3, f′ = 0 and f″ = 2√3 > 0: the necessary condition (d) fails too.'));
    } else {
      ui.text(read, L('Tại x = 0, f′ = 0 và f″ = 0: điều kiện không chặt z·f″·z ≤ 0 đúng ở mọi điểm, nhưng x⁴ giảm rồi tăng. Điều kiện cần không đủ.', 'At x = 0, f′ = 0 and f″ = 0: the weak condition z·f″·z ≤ 0 holds everywhere, yet x⁴ falls and then rises. The necessary condition is not sufficient.'));
    }
    ui.conclude([[!c?.broken, L('Tập mức trên lồi', 'The upper level set is convex'), c ? L(`Tập mức trên không lồi: f(${num(z0(c.z), 2)}) = ${num(z0(c.low), 2)} < α`, `The upper level set is not convex: f(${num(z0(c.z), 2)}) = ${num(z0(c.low), 2)} < α`) : L('Tập mức trên rỗng', 'The upper level set is empty')]]);
  });
  ui.plot(ui.column(), { vi: 'Đồ thị, mức α và tập {f ≥ α} (kéo thanh trượt)', en: 'Graph, level α and the set {f ≥ α} (use the slider)' }, [260, 340], (g, w, H) => {
    const F = FUNCS[name], P = frame(g, w, H, { x: F.dom, y: F.y, sx: 0.5, sy: name === 'base' ? 0.2 : 0.5 });
    P.curve('main', range(F.dom[0], F.dom[1], 300).map(x => [x, F.f(x)]));
    P.line('dash', F.dom[0], a, F.dom[1], a);
    const c = chord(name, a);
    upperSet(name, a).forEach(([p, q]) => P.line('main thick', p, F.y[0] + 0.02 * (F.y[1] - F.y[0]), q, F.y[0] + 0.02 * (F.y[1] - F.y[0])));
    if (c) { P.line(c.broken ? 'main red' : 'faint', c.x, a, c.y, a); P.dot('dot', c.x, a, 4); P.dot('dot', c.y, a, 4); if (c.broken) { P.dot('hole red', c.z, F.f(c.z), 5); P.line('dash red', c.z, F.f(c.z), c.z, a); } }
  });
  ui.plot(ui.column(), { vi: 'f′(x) và dấu của f″ tại các điểm dừng', en: 'f′(x) and the sign of f″ at critical points' }, [220, 340], (g, w, H) => {
    const F = FUNCS[name], vs = range(F.dom[0], F.dom[1], 300).map(x => [x, F.d1(x)]), m = Math.max(...vs.map(p => Math.abs(p[1])));
    const P = frame(g, w, H, { x: F.dom, y: [-m * 1.1, m * 1.1], sx: 0.5, sy: m / 2 });
    P.curve('main', vs);
    F.crit.forEach(x => { const t = test2(name, x); P.dot(t === 'strict' ? 'dot' : 'hole red', x, 0, 6); P.text(t === 'strict' ? 'm' : 'red', x, 0, t === 'strict' ? 'f″ < 0' : t === 'weak' ? 'f″ = 0' : 'f″ > 0', { anchor: 'middle', dy: -12 }); });
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
