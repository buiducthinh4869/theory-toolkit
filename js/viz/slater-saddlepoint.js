// Tập các cặp (u, r) với u ≥ g(x), r ≤ f(x), và đường thẳng r = q(λ) + λu nằm trên tập. q(λ) là chỗ đường cắt trục u = 0.
// Gốc: f = x(2 − x), g = 2x − 1 trên [0, 1]. Phá Slater: f = x, g = x². Phá lồi: f = x², g = 2x − 1.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['slater', 'convex'];
// v(b): giá trị tối ưu khi g ≤ b; q(λ): hàm đối ngẫu.
export const CASES = {
  base: { v: b => { const x = Math.min(1, (1 + b) / 2); return x * (2 - x); }, lo: -1, v0: 0.75, q: l => { const x = Math.max(0, Math.min(1, 1 - l)); return x * (2 - x) - l * (2 * x - 1); }, opt: 0.5 },
  slater: { v: b => Math.sqrt(b), lo: 0, v0: 0, q: l => (l > 0 ? 1 / (4 * l) : Infinity), opt: null },
  convex: { v: b => Math.min(1, (1 + b) / 2) ** 2, lo: -1, v0: 0.25, q: l => Math.max(l, 1 - l), opt: 0.5 },
};

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', lam = 0.5;
  const ui = shell(container, {
    labels: { slater: { vi: 'Điều kiện Slater', en: 'Slater condition' }, convex: { vi: 'Bài toán lồi', en: 'Convex problem' } }, onConditionChange,
    change(k) { name = k ?? 'base'; const o = lam, t = name === 'slater' ? 4 : 0.5; ui.animate(1400, s => { lam = o + (t - o) * s; ui.draw(); }); },
  });
  ui.slider({ id: 'lam', name: { vi: 'Giá λ', en: 'Price λ' }, text: () => `λ = ${num(lam)}`, get: () => lam, set: v => { lam = v; }, bounds: () => (name === 'slater' ? [0.1, 8, 0.05] : [0, 1.5, 0.01]) });
  ui.onDraw(() => {
    const k = CASES[name], q = k.q(lam), gap = q - k.v0, ok = gap < 5e-4;
    ui.text(`q(λ) = ${num(q, 3)}, v(0) = ${num(k.v0, 3)}, ${L('khoảng cách', 'gap')} = ${num(gap, 3)}.`,
      name === 'slater' ? L('Đường tựa tại (0; 0) phải thẳng đứng. λ càng lớn, khoảng cách càng nhỏ, nhưng không λ hữu hạn nào làm nó bằng 0.', 'The supporting line at (0, 0) would have to be vertical. A larger λ narrows the gap, but no finite λ closes it.')
        : name === 'convex' ? L('Tập không lồi, nên đường thẳng tựa ở hai đầu và bay qua phía trên điểm tối ưu. Khoảng cách nhỏ nhất là 1/4, tại λ = 1/2.', 'The set is not convex, so the line rests on the two ends and passes above the optimal point. The smallest gap is 1/4, at λ = 1/2.')
          : ok ? L('Đường thẳng tựa đúng tại điểm tối ưu. λ là độ dốc của v tại 0, và (x*, λ) là điểm yên ngựa.', 'The line supports the set exactly at the optimal point. λ is the slope of v at 0, and (x*, λ) is a saddle point.') : L('Đường thẳng nằm trên tập nhưng cắt trục cao hơn v(0): đây là đối ngẫu yếu. Kéo λ về 0,5.', 'The line lies above the set but crosses the axis above v(0): this is weak duality. Move λ to 0.5.'));
    ui.conclude([[true, L('Đối ngẫu yếu: v(0) ≤ q(λ)', 'Weak duality: v(0) ≤ q(λ)'), ''], [ok, L('λ là nhân tử, không có khoảng cách', 'λ is a multiplier, no gap'), name === 'base' ? L('λ này chưa phải nhân tử', 'This λ is not a multiplier') : L('Không λ nào là nhân tử', 'No λ is a multiplier')]]);
  });
  ui.plot(ui.column(), { vi: 'Các cặp đạt được (mức vi phạm u, giá trị r)', en: 'Attainable pairs (violation u, value r)' }, [280, 360], (g, w, H) => {
    const k = CASES[name], P = frame(g, w, H, { x: [-1.3, 1.3], y: [-0.6, 1.7], sx: 0.5, sy: 0.5, xl: 'u', yl: 'r' }), us = range(k.lo, 1.3, 160).map(u => [u, k.v(u)]);
    P.poly([...us, [1.3, -0.6], [k.lo, -0.6]]); P.curve('main', us); P.line('main', k.lo, -0.6, k.lo, k.v(k.lo));
    const q = k.q(lam), bad = name !== 'base'; P.line(bad ? 'main red' : 'main', -1.3, q - 1.3 * lam, 1.3, q + 1.3 * lam);
    P.line('dash', 0, -0.6, 0, 1.7); P.dot('dot', 0, k.v0, 6); P.text('m', 0, k.v0, 'v(0)', { dx: 8, dy: 16 });
    if (q - k.v0 > 5e-3) { P.dot(bad ? 'hole red' : 'hole', 0, q, 5); P.text(bad ? 'red' : 'm', 0, q, 'q(λ)', { dx: -8, dy: -8, anchor: 'end' }); }
  });
  ui.plot(ui.column(), { vi: 'Hàm đối ngẫu q(λ) và giá trị tối ưu', en: 'Dual function q(λ) and the optimal value' }, [220, 340], (g, w, H) => {
    const k = CASES[name], m = name === 'slater' ? 8 : 1.5, P = frame(g, w, H, { x: [0, m], y: [0, 1.6], sx: name === 'slater' ? 2 : 0.5, sy: 0.5, xl: 'λ' });
    P.curve('main', range(m / 300, m, 299).map(t => [t, k.q(t)]).filter(p => p[1] < 1.6)); P.line('dash', 0, k.v0, m, k.v0);
    P.line('faint', lam, 0, lam, Math.min(1.6, k.q(lam))); if (k.q(lam) < 1.6) P.dot(name === 'base' ? 'dot' : 'dot red', lam, k.q(lam), 6);
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
