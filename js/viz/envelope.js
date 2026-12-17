// Envelope theorem. π(x,θ) = θx − x²/2, tập lựa chọn gốc X = [0, 3].
import { frame, num, range, shell, short } from '../core/vizkit.js';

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
    labels: { unique: 'Nghiệm duy nhất', fixedset: 'X không phụ thuộc θ', smooth: 'π khả vi theo θ' }, onConditionChange,
    change(k) { name = k ?? rest(); sync(); const end = k === 'fixedset' || !k ? 1.6 : 1; ui.animate(1500, s => { t = Math.round((0.2 + (end - 0.2) * s) * 20) / 20; ui.draw(); }); },
  });
  const sync = () => capBtn.text(cap ? 'Bỏ ràng buộc x ≤ 1' : 'Thêm ràng buộc x ≤ 1').style('display', ui.broken ? 'none' : null);

  const story = {
    base: 'Mỗi đường mảnh là lợi nhuận khi giữ cố định một sản lượng x. V là đường bao trên của chúng. Tại θ đang chọn, V tiếp xúc với đường của x*(θ), nên hai độ dốc bằng nhau.',
    cap: 'Ràng buộc x ≤ 1 chặn lại từ θ = 1. x*(θ) bị gãy tại đó, nhưng V vẫn khả vi: hai độ dốc một phía đều bằng 1. Nghiệm ở biên không làm hỏng định lý khi X không đổi theo θ.',
    unique: 'Chỉ chọn được x = 0 hoặc x = 2. Tại θ = 1 cả hai cùng tối ưu. V gãy: độ dốc trái bằng 0, độ dốc phải bằng 2.',
    fixedset: 'Ràng buộc là x ≤ θ/2, nên θ tăng còn nới tập lựa chọn. V dốc hơn đường của x*(θ). Phần chênh θ/4 là giá trị của ràng buộc được nới: λ · 1/2 với λ = θ/2.',
    smooth: 'π có thêm số hạng −|θ − 1|. Tại θ = 1, ∂π/∂θ không tồn tại với mọi x, nên V cũng gãy.',
  };

  ui.onDraw(() => {
    const s = CASES[name].solve(t), kink = Math.abs(s.dL - s.dR) > 1e-9;
    ui.text(`x*(θ) = ${s.x.map(v => short(v)).join(' hoặc ')}. V(θ) = ${short(s.V)}. ${kink ? `Độ dốc trái ${short(s.dL)}, phải ${short(s.dR)}.` : `V′(θ) = ${short(s.dL)}${s.ft.length ? `, ∂π/∂θ = ${short(s.ft[0])}` : ''}.`}`, story[name]);
    ui.conclude([
      [name !== 'unique' && name !== 'smooth', 'V khả vi tại mọi θ trong hình', 'V gãy tại θ = 1'],
      [name === 'base' || name === 'cap', 'V′(θ) = ∂π/∂θ tại x*(θ)', name === 'fixedset' ? 'V′(θ) ≠ ∂π/∂θ tại x*(θ)' : 'Công thức không dùng được tại θ = 1'],
    ]);
  });

  ui.plot(ui.column(), 'Lợi nhuận theo θ: mỗi đường một x cố định', [230, 380], (g, w, H) => {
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
  ui.plot(ui.column(), 'Độ dốc của V so với ∂π/∂θ tại x*', [180, 380], (g, w, H) => {
    const P = frame(g, w, H, { x: T, y: [-0.2, 2.6], sx: 1, sy: 1, xl: 'θ' });
    const { solve } = CASES[name], s = solve(t), jump = name === 'unique' || name === 'smooth';
    const part = (a, b) => P.curve('main', range(a, b, 60).map(v => [v, solve(v).dL]));
    if (jump) {
      part(0, 1 - 1e-6); part(1 + 1e-6, T[1]);
      const o = solve(1); P.line('dash red', 1, o.dL, 1, o.dR); P.dot('hole red', 1, o.dL); P.dot('hole red', 1, o.dR);
    } else part(...T);
    if (name === 'fixedset') { P.curve('dash red', range(...T, 20).map(v => [v, solve(v).ft[0]])); P.text('red', 1.9, 0.95, '∂π/∂θ tại x*', { anchor: 'middle', dy: 22 }); }
    P.line('faint', t, -0.2, t, 2.6);
    if (Math.abs(s.dL - s.dR) < 1e-9) P.dot('dot', t, s.dL, 7);
    P.text('m', 0.5, solve(0.5).dL, 'V′(θ)', { dx: -8, dy: -14, anchor: 'end' });
  });
  ui.slider({ id: 'theta', name: 'Giá θ', text: () => `θ = ${num(t)}`, get: () => t, set: v => { t = v; }, bounds: () => [0.05, 2.4, 0.05] });
  const capBtn = ui.button('cap', '', () => { cap = !cap; name = rest(); sync(); ui.draw(); });
  sync(); ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
