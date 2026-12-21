// Lặp x_{n+1} = T(x_n) trên một khoảng: đồ thị bậc thang và sai số so với chặn β^n/(1 − β)·d(x₁, x₀).
// Gốc: T = β cos x trên [0, 1]. Phá môđun: x + 1/x trên [1, ∞). Phá đầy đủ: x/2 trên (0, 1]. Phá tự ánh: x/2 + 2 trên [0, 3].
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['modulus', 'complete', 'self'];
export const CASES = {
  base: { T: (x, b) => b * Math.cos(x), X: [0, 1], start: 0.05 },
  modulus: { T: x => x + 1 / x, X: [1, 9], start: 1 },
  complete: { T: x => x / 2, X: [0, 1], start: 1 },
  self: { T: x => x / 2 + 2, X: [0, 3], start: 0 },
};
export function orbit(name, x0, n, b = 0.8) { const o = [x0]; for (let i = 0; i < n; i++) { if (name === 'self' && o.at(-1) > 3) break; o.push(CASES[name].T(o.at(-1), b)); } return o; }
export function fixed(b) { let x = 0.5; for (let i = 0; i < 2000; i++) x = b * Math.cos(x); return x; }
export const bound = (n, b, d) => b ** n / (1 - b) * d;

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', b = 0.8, x0 = 0.05, n = 12;
  const ui = shell(container, {
    labels: { modulus: { vi: 'Môđun β < 1 chung', en: 'Common modulus β < 1' }, complete: { vi: 'X đầy đủ', en: 'X complete' }, self: { vi: 'T(X) ⊆ X', en: 'T(X) ⊆ X' } }, onConditionChange,
    change(k) { name = k ?? 'base'; x0 = CASES[name].start; ui.animate(1800, s => { n = Math.max(1, Math.round((name === 'modulus' ? 30 : 12) * s)); ui.draw(); }); },
  });
  ui.slider({ id: 'beta', name: { vi: 'Môđun β', en: 'Modulus β' }, text: () => `β = ${num(b)}`, get: () => b, set: v => { b = v; }, bounds: () => [0.1, 0.95, 0.05], hidden: () => name !== 'base' });
  ui.slider({ id: 'x0', name: { vi: 'Điểm đầu x₀', en: 'Start x₀' }, text: () => `x₀ = ${num(x0)}`, get: () => x0, set: v => { x0 = v; }, bounds: () => (name === 'modulus' ? [1, 4, 0.05] : name === 'self' ? [0, 3, 0.05] : [0.05, 1, 0.05]) });
  ui.onDraw(() => {
    const o = orbit(name, x0, n, b), z = o.at(-1);
    const why = { modulus: L('Mọi cặp điểm đều lại gần nhau, nhưng tỷ số co tiến về 1. Bước nhảy 1/x giảm quá chậm và dãy tăng ra vô hạn.', 'Every pair gets closer, but the contraction ratio tends to 1. The jumps 1/x shrink too slowly and the sequence grows without bound.'), complete: L('Dãy lặp là Cauchy và dồn về 0, nhưng 0 không thuộc X = (0; 1].', 'The iterates are Cauchy and gather at 0, but 0 does not belong to X = (0, 1].'), self: L('Dãy lặp ra khỏi X = [0; 3]. Điểm bất động của công thức là 4, nằm ngoài X.', 'The iterates leave X = [0, 3]. The fixed point of the formula is 4, outside X.') };
    if (name === 'base') { const f = fixed(b), d = Math.abs(o[1] - o[0]); ui.text(`x* = ${num(f, 4)}. n = ${o.length - 1}: |xₙ − x*| = ${num(Math.abs(z - f), 5)}, ${L('chặn', 'bound')} = ${num(bound(o.length - 1, b, d), 5)}.`, L('Mỗi bước nhảy nhỏ hơn bước trước ít nhất theo hệ số β. Tăng β: chặn sai số giảm chậm hơn nhưng dãy vẫn hội tụ.', 'Each jump is smaller than the previous one by at least the factor β. Raise β: the bound falls more slowly, but the iterates still converge.')); }
    else ui.text(`n = ${o.length - 1}: xₙ = ${num(z, 3)}.`, why[name]);
    ui.conclude([[name === 'base', L('Có đúng một điểm bất động trong X', 'Exactly one fixed point in X'), L('Không có điểm bất động trong X', 'No fixed point in X')]]);
  });
  ui.plot(ui.column(), { vi: 'Đồ thị T, đường chéo và các bước lặp', en: 'Graph of T, the diagonal and the iterates' }, [280, 360], (g, w, H) => {
    const k = CASES[name], [a, c] = k.X, top = name === 'self' ? 4.4 : c, P = frame(g, w, H, { x: [name === 'modulus' ? 0.5 : -0.03 * top, top * 1.04], y: [name === 'modulus' ? 0.5 : -0.03 * top, top * 1.04], sx: top > 5 ? 2 : top > 2 ? 1 : 0.25, sy: top > 5 ? 2 : top > 2 ? 1 : 0.25, xl: 'x', yl: 'T(x)' });
    P.line('faint', name === 'modulus' ? 0.5 : 0, name === 'modulus' ? 0.5 : 0, top, top);
    P.curve('main', range(name === 'complete' ? 0.002 : a, c, 200).map(x => [x, k.T(x, b)]).filter(p => p[1] <= top * 1.04));
    if (name === 'self') { P.curve('dash', [[3, 3.5], [4.4, 4.2]]); P.line('dash', 3, 0, 3, top); P.dot('hole red', 4, 4, 6); }
    if (name === 'complete') P.dot('hole red', 0, 0, 6);
    const o = orbit(name, x0, n, b), pts = [[o[0], name === 'modulus' ? 0.5 : 0]]; for (let i = 0; i + 1 < o.length; i++) pts.push([o[i], o[i + 1]], [o[i + 1], o[i + 1]]);
    P.curve(name === 'base' ? 'main' : 'main red', pts.filter(p => p[0] <= top * 1.04 && p[1] <= top * 1.04));
    if (name === 'base') { const f = fixed(b); P.dot('dot', f, f, 6); }
  });
  ui.plot(ui.column(), { vi: 'Dãy lặp theo n', en: 'Iterates against n' }, [220, 340], (g, w, H) => {
    const o = orbit(name, x0, n, b);
    if (name === 'base') {
      const f = fixed(b), d = Math.abs(o[1] - o[0]), m = 12, P = frame(g, w, H, { x: [0, m + 0.5], y: [-4.5, 1.5], sx: 2, sy: 1, xl: 'n', yl: 'log₁₀' }), lg = v => Math.max(-4.4, Math.log10(Math.max(v, 1e-12)));
      P.curve('dash', range(0, m, 60).map(i => [i, lg(bound(i, b, d))]).filter(p => p[1] < 1.5)); o.forEach((x, i) => P.dot('dot', i, lg(Math.abs(x - f)), 4)); P.text('m', 5, lg(bound(5, b, d)), L('chặn', 'bound'), { dx: 6, dy: -8 }); return;
    }
    const m = name === 'modulus' ? 30 : 12, top = name === 'modulus' ? 9 : name === 'self' ? 4.4 : 1.05, P = frame(g, w, H, { x: [0, m + 0.5], y: [0, top], sx: name === 'modulus' ? 5 : 2, sy: top > 5 ? 2 : top > 2 ? 1 : 0.25, xl: 'n' });
    if (name === 'self') P.line('dash red', 0, 3, m, 3); o.forEach((x, i) => { if (x <= top) P.dot('dot red', i, x, 3.5); });
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
