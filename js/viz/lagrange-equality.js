// max ln x + ln y với x + 2y = b: điểm kéo được trên đường ngân sách, ∇f và λ∇g; V(b) và độ dốc λ.
// Phá "hạng": max −x với y² = (x − 1)³, điểm nhọn (1, 0) có ∇g = 0. Phá "cực đại": điểm khả thi (1; 1,5) không tiếp xúc.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['rank', 'local'];
export const P2 = 2;
export const opt = b => ({ x: b / 2, y: b / (2 * P2), lam: 2 / b });
export const V = b => Math.log(b / 2) + Math.log(b / (2 * P2));
export const f = (x, y) => Math.log(x) + Math.log(y);
export const cuspGrad = (x, y) => [-3 * (x - 1) ** 2, 2 * y];

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', b = 4, x = 2;
  const ui = shell(container, {
    labels: { rank: { vi: 'Dg(x*) có hạng đầy đủ', en: 'Dg(x*) has full rank' }, local: { vi: 'x* là cực đại có ràng buộc', en: 'x* is a constrained maximizer' } }, onConditionChange,
    change(k) { name = k ?? 'base'; const o = x, t = name === 'local' ? 1 : b / 2; ui.animate(1000, s => { x = o + (t - o) * s; ui.draw(); }); },
  });
  ui.slider({ id: 'b', name: { vi: 'Thu nhập b', en: 'Income b' }, text: () => `b = ${num(b)}`, get: () => b, set: v => { const r = x / b; b = v; x = name === 'base' ? b / 2 : r * b; }, bounds: () => [2, 6, 0.05], hidden: () => name === 'rank' });
  ui.onDraw(() => {
    if (name === 'rank') {
      ui.text(`x* = (1; 0), ∇f = (−1; 0), ∇g = (${num(0)}; ${num(0)}).`, L('Tập khả thi y² = (x − 1)³ có điểm nhọn tại (1; 0), nơi ∇g = 0. Nghiệm của max −x nằm đúng ở đó, nhưng không λ nào cho ∇f = λ∇g.', 'The feasible set y² = (x − 1)³ has a cusp at (1; 0), where ∇g = 0. The solution of max −x sits exactly there, but no λ gives ∇f = λ∇g.'));
      ui.conclude([[false, '', L('Nghiệm tồn tại nhưng không có nhân tử Lagrange', 'A solution exists but no Lagrange multiplier')]]); return;
    }
    const y = (b - x) / P2, g = [1 / x, 1 / y], o = opt(b), cross = g[0] * P2 - g[1];
    const tang = Math.abs(cross) < 0.02;
    ui.text(`(x; y) = (${num(x)}; ${num(y)}), ∇f = (${num(g[0])}; ${num(g[1])}), ∇g = (1; 2). V(b) = ${num(V(b), 3)}, λ = 2/b = ${num(o.lam, 3)}.`,
      tang ? L('∇f song song với ∇g: đường mức của f tiếp xúc với đường ngân sách. λ là độ dốc của V tại b: thêm Δb thu nhập làm V tăng khoảng λΔb.', '∇f is parallel to ∇g: the level curve of f is tangent to the budget line. λ is the slope of V at b: Δb more income raises V by about λΔb.')
        : L('∇f không song song với ∇g, nên không có λ. Thành phần của ∇f dọc đường ngân sách khác 0: đi theo hướng đó làm f tăng, nên điểm này không là cực đại.', '∇f is not parallel to ∇g, so no λ exists. The component of ∇f along the budget line is nonzero: moving that way raises f, so this point is not a maximizer.'));
    ui.conclude([[tang, L(`Có nhân tử λ = ${num(o.lam, 3)}`, `A multiplier exists: λ = ${num(o.lam, 3)}`), L('Không có λ với ∇f = λ∇g', 'No λ with ∇f = λ∇g')]]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Tập ràng buộc, đường mức và gradient (kéo điểm)', en: 'Constraint set, level curves and gradients (drag the point)' }, [280, 360], (G, w, H) => {
    if (name === 'rank') {
      const P = frame(G, w, H, { x: [0, 3], y: [-2, 2], sx: 0.5, sy: 0.5 });
      const br = range(1, 2.6, 80).map(t => [t, Math.sqrt((t - 1) ** 3)]);
      P.curve('main', br); P.curve('main', br.map(([u, v]) => [u, -v]));
      P.line('dash', 1, -2, 1, 2); P.arrow('main', 1, 0, 0.3, 0); P.dot('dot red', 1, 0, 6);
      P.text('red', 1, 0, '∇g = 0', { dx: 8, dy: -10 }); return;
    }
    const P = frame(G, w, H, { x: [0, 6.5], y: [0, 3.5], sx: 1, sy: 1 });
    const y = (b - x) / P2, v = f(x, y), o = opt(b);
    P.line('main', 0, b / P2, b, 0);
    [v - 0.6, v, v + 0.5].forEach((c, i) => P.curve(i === 1 ? 'main' : 'faint', range(0.05, 6.5, 200).map(t => [t, Math.exp(c) / t]).filter(([, s]) => s < 3.6)));
    P.dot('hole', o.x, o.y, 4);
    const g = [1 / x, 1 / y], s = 0.9 / Math.hypot(...g);
    P.arrow(name === 'local' ? 'main red' : 'main', x, y, x + s * g[0], y + s * g[1]);
    const lg = Math.hypot(1, P2); P.arrow('faint', x, y, x + 0.9 / lg, y + 0.9 * P2 / lg);
    P.dot(name === 'local' ? 'dot red' : 'dot', x, y, 6);
  });
  ui.drag(svg, u => { if (name === 'base') x = Math.max(0.1, Math.min(b - 0.1, u)); });
  ui.plot(ui.column(), { vi: 'Giá trị tối ưu V(b) và độ dốc λ', en: 'Optimal value V(b) and its slope λ' }, [200, 340], (G, w, H) => {
    const P = frame(G, w, H, { x: [1.5, 6.5], y: [-1.5, 2.5], sx: 1, sy: 1, xl: 'b' });
    P.curve('main', range(1.5, 6.5, 120).map(t => [t, V(t)]));
    if (name === 'rank') return;
    const l = opt(b).lam; P.line('dash', b - 1.2, V(b) - 1.2 * l, b + 1.2, V(b) + 1.2 * l); P.dot('dot', b, V(b), 5);
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
