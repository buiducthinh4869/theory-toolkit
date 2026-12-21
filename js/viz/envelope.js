// Envelope theorem. π(x,θ) = θx − x²/2, tập lựa chọn gốc X = [0, 3].
import { L, frame, num, range, shell, short } from '../core/vizkit.js';

export const CONDITIONS = ['unique', 'fixedset', 'smooth'];
const quad = (x, t) => t * x - x * x / 2;
const at1 = t => Math.abs(t - 1) < 1e-9;

// choices(θ): đoạn [a,b] hoặc {set: [...]}; solve(θ): nghiệm giải tích
export const CASES = {
  base: { f: quad, X: () => [0, 3], solve: t => ({ x: [t], V: t * t / 2, dL: t, dR: t, ft: [t] }) },
  cap: { f: quad, X: () => [0, 1], solve: t => { const x = Math.min(t, 1); return { x: [x], V: quad(x, t), dL: x, dR: x, ft: [x] }; } },
  unique: {
    f: quad, X: () => ({ set: [0, 2] }),
    solve: t => at1(t) ? { x: [0, 2], V: 0, dL: 0, dR: 2, ft: [0, 2] } : t < 1 ? { x: [0], V: 0, dL: 0, dR: 0, ft: [0] } : { x: [2], V: 2 * t - 2, dL: 2, dR: 2, ft: [2] },
  },
  fixedset: { f: quad, X: t => [0, t / 2], solve: t => ({ x: [t / 2], V: 3 * t * t / 8, dL: 3 * t / 4, dR: 3 * t / 4, ft: [t / 2] }) },
  smooth: {
    f: (x, t) => quad(x, t) - Math.abs(t - 1), X: () => [0, 3],
    solve: t => ({ x: [t], V: t * t / 2 - Math.abs(t - 1), dL: at1(t) || t < 1 ? t + 1 : t - 1, dR: at1(t) || t > 1 ? t - 1 : t + 1, ft: at1(t) ? [] : [t + (t < 1 ? 1 : -1)] }),
  },
};

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', t = 1.4;
  const T = [0, 2.4], rest = () => (cap ? 'cap' : 'base');
  let cap = false;
  const ui = shell(container, {
    labels: { unique: { vi: 'Nghiệm duy nhất', en: 'Unique maximizer' }, fixedset: { vi: 'X không phụ thuộc θ', en: 'X does not depend on θ' }, smooth: { vi: 'π khả vi theo θ', en: 'π differentiable in θ' } }, onConditionChange,
    change(k) { name = k ?? rest(); const end = k === 'fixedset' || !k ? 1.6 : 1; ui.animate(1500, s => { t = Math.round((0.2 + (end - 0.2) * s) * 20) / 20; ui.draw(); }); },
  });

  const story = () => ({
    base: L('Mỗi đường mảnh là lợi nhuận khi giữ cố định một sản lượng x. V là đường bao trên của chúng. Tại θ đang chọn, V tiếp xúc với đường của x*(θ), nên hai độ dốc bằng nhau.', 'Each thin line is profit at a fixed output x. V is their upper envelope. At the chosen θ, V is tangent to the line of x*(θ), so the two slopes are equal.'),
    cap: L('Ràng buộc x ≤ 1 chặn lại từ θ = 1. x*(θ) bị gãy tại đó, nhưng V vẫn khả vi: hai độ dốc một phía đều bằng 1. Nghiệm ở biên không làm hỏng định lý khi X không đổi theo θ.', 'The constraint x ≤ 1 binds from θ = 1. x*(θ) has a kink there, but V is still differentiable: both one-sided slopes equal 1. A boundary solution does no harm when X does not change with θ.'),
    unique: L('Chỉ chọn được x = 0 hoặc x = 2. Tại θ = 1 cả hai cùng tối ưu. V gãy: độ dốc trái bằng 0, độ dốc phải bằng 2.', 'Only x = 0 or x = 2 can be chosen. At θ = 1 both are optimal. V has a kink: the left slope is 0 and the right slope is 2.'),
    fixedset: L('Ràng buộc là x ≤ θ/2, nên θ tăng còn nới tập lựa chọn. V dốc hơn đường của x*(θ). Phần chênh θ/4 là giá trị của ràng buộc được nới: λ · 1/2 với λ = θ/2.', 'The constraint is x ≤ θ/2, so a higher θ also enlarges the choice set. V is steeper than the line of x*(θ). The gap θ/4 is the value of relaxing the constraint: λ · 1/2 with λ = θ/2.'),
    smooth: L('π có thêm số hạng −|θ − 1|. Tại θ = 1, ∂π/∂θ không tồn tại với mọi x, nên V cũng gãy.', 'π contains the extra term −|θ − 1|. At θ = 1, ∂π/∂θ does not exist for any x, and V has a kink as well.'),
  });

  ui.onDraw(() => {
    const s = CASES[name].solve(t), kink = Math.abs(s.dL - s.dR) > 1e-9;
    ui.text(`x*(θ) = ${s.x.map(v => short(v)).join(L(' hoặc ', ' or '))}. V(θ) = ${short(s.V)}. ${kink ? L(`Độ dốc trái ${short(s.dL)}, phải ${short(s.dR)}.`, `Left slope ${short(s.dL)}, right slope ${short(s.dR)}.`) : `V′(θ) = ${short(s.dL)}${s.ft.length ? `, ∂π/∂θ = ${short(s.ft[0])}` : ''}.`}`, story()[name]);
    ui.conclude([
      [name !== 'unique' && name !== 'smooth', L('V khả vi tại mọi θ trong hình', 'V is differentiable at every θ shown'), L('V gãy tại θ = 1', 'V has a kink at θ = 1')],
      [name === 'base' || name === 'cap', L('V′(θ) = ∂π/∂θ tại x*(θ)', 'V′(θ) = ∂π/∂θ at x*(θ)'), name === 'fixedset' ? L('V′(θ) ≠ ∂π/∂θ tại x*(θ)', 'V′(θ) ≠ ∂π/∂θ at x*(θ)') : L('Công thức không dùng được tại θ = 1', 'The formula cannot be used at θ = 1')],
    ]);
  });

  ui.plot(ui.column(), { vi: 'Lợi nhuận theo θ: mỗi đường một x cố định', en: 'Profit against θ: one line for each fixed x' }, [230, 380], (g, w, H) => {
    const P = frame(g, w, H, { x: T, y: [-1.2, 3], sx: 1, sy: 1, xl: 'θ' });
    const { f, solve } = CASES[name], s = solve(t);
    const bars = name === 'unique' ? [0, 2] : range(0, name === 'cap' ? 1 : 2.4, name === 'cap' ? 5 : 12);
    for (const x of bars) {
      const from = name === 'fixedset' ? 2 * x : T[0];
      if (from < T[1]) P.curve('faint', [from, 1, T[1]].filter((v, i) => i !== 1 || v > from).map(v => [v, f(x, v)]));
    }
    P.curve('main thick', range(T[0], T[1], 240).map(v => [v, solve(v).V]));
    const tan = (cls, d) => P.line(cls, t - 0.7, s.V - 0.7 * d, t + 0.7, s.V + 0.7 * d);
    if (Math.abs(s.dL - s.dR) > 1e-9) { tan('dash red', s.dL); tan('dash red', s.dR); }
    else { tan('dash', s.dL); if (name === 'fixedset') tan('dash red', s.ft[0]); }
    P.dot('dot', t, s.V, 7);
    P.text('m', 2.1, solve(2.1).V, 'V(θ)', { anchor: 'end', dx: -12, dy: -8 });
  });
  ui.plot(ui.column(), { vi: 'Độ dốc của V so với ∂π/∂θ tại x*', en: 'Slope of V against ∂π/∂θ at x*' }, [180, 380], (g, w, H) => {
    const P = frame(g, w, H, { x: T, y: [-0.2, 2.6], sx: 1, sy: 1, xl: 'θ' });
    const { solve } = CASES[name], s = solve(t), jump = name === 'unique' || name === 'smooth';
    const part = (a, b) => P.curve('main', range(a, b, 60).map(v => [v, solve(v).dL]));
    if (jump) {
      part(0, 1 - 1e-6); part(1 + 1e-6, T[1]);
      const o = solve(1); P.line('dash red', 1, o.dL, 1, o.dR); P.dot('hole red', 1, o.dL); P.dot('hole red', 1, o.dR);
    } else part(...T);
    if (name === 'fixedset') { P.curve('dash red', range(...T, 20).map(v => [v, solve(v).ft[0]])); P.text('red', 1.9, 0.95, L('∂π/∂θ tại x*', '∂π/∂θ at x*'), { anchor: 'middle', dy: 22 }); }
    P.line('faint', t, -0.2, t, 2.6);
    if (Math.abs(s.dL - s.dR) < 1e-9) P.dot('dot', t, s.dL, 7);
    P.text('m', 0.5, solve(0.5).dL, 'V′(θ)', { dx: -8, dy: -14, anchor: 'end' });
  });
  ui.slider({ id: 'theta', name: { vi: 'Giá θ', en: 'Price θ' }, text: () => `θ = ${num(t)}`, get: () => t, set: v => { t = v; }, bounds: () => [0.05, 2.4, 0.05] });
  ui.button('cap', () => (cap ? L('Bỏ ràng buộc x ≤ 1', 'Remove the constraint x ≤ 1') : L('Thêm ràng buộc x ≤ 1', 'Add the constraint x ≤ 1')), () => { cap = !cap; name = rest(); ui.draw(); }, () => ui.broken);
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
