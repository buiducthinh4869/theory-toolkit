// Topkis trong một chiều. argmax(θ) trả về [nhỏ nhất, lớn nhất].
import { frame, num, range, shell, short } from '../core/vizkit.js';

export const CONDITIONS = ['id', 'choice'];
const line = { f: (x, t) => t * x - x * x / 2, cross: () => 1, T: [0, 2], X: () => [0, 2], yf: [-2.2, 2.2] };
export const CASES = {
  base: { ...line, argmax: t => [t, t] },
  concave: {                                                     // c(x) = √(2x), không lồi
    ...line, f: (x, t) => t * x - Math.sqrt(2 * x),
    argmax: t => (Math.abs(t - 1) < 1e-9 ? [0, 2] : t < 1 ? [0, 0] : [2, 2]),
  },
  id: {
    f: (x, t) => -((x - Math.sin(t)) ** 2), cross: (x, t) => 2 * Math.cos(t), T: [0, 6.28], X: () => [-1, 1], yf: [-4.2, 0.6],
    argmax: t => [Math.sin(t), Math.sin(t)],
  },
  choice: { ...line, X: t => [0, 2 - t], argmax: t => [Math.min(t, 2 - t), Math.min(t, 2 - t)] },
};

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', t = 1.2, concave = false;
  const ui = shell(container, {
    labels: { id: 'Increasing differences', choice: 'Tập lựa chọn tăng theo θ' }, onConditionChange,
    change(k) { name = k ?? (concave ? 'concave' : 'base'); sync(); sweep(k === 'id' ? 3.4 : 1.7); },
  });
  const sweep = end => ui.animate(1800, s => { t = Math.round(end * s * 50) / 50; ui.draw(); });
  const sync = () => btn.text(concave ? 'Trở lại c lồi' : 'Thử c không lồi').style('display', ui.broken ? 'none' : null);
  const story = {
    base: 'f = θx − x²/2. Đạo hàm chéo bằng 1 ở mọi nơi: θ càng lớn, tăng x càng có lợi. Nghiệm tăng theo θ.',
    concave: 'f = θx − √(2x), chi phí không lồi. Nghiệm nhảy từ 0 lên 2 tại θ = 1, nhưng vẫn chỉ đi lên. Topkis không cần c lồi.',
    id: 'f = −(x − sin θ)². Đạo hàm chéo là 2cos θ, đổi dấu tại π/2. Ở vùng dấu trừ, nghiệm giảm theo θ.',
    choice: 'Hàm mục tiêu vẫn có increasing differences, nhưng tập lựa chọn [0, 2 − θ] co lại khi θ tăng. Từ θ = 1 nghiệm bị đẩy xuống.',
  };
  ui.onDraw(() => {
    const c = CASES[name], [a, b] = c.argmax(t), d = c.cross(0, t);
    ui.text(`x*(θ) = ${a === b ? short(a) : `{${short(a)}; ${short(b)}}`}. ∂²f/∂x∂θ = ${short(d)}.`, story[name]);
    ui.conclude([[!ui.broken, 'argmax không giảm theo θ', name === 'id' ? 'argmax giảm khi θ từ π/2 đến 3π/2' : 'argmax giảm khi θ > 1']]);
  });
  const svg = ui.plot(ui.column(), 'Dấu của ∂²f/∂x∂θ và đường nghiệm x*(θ)', [230, 360], (g, w, H) => {
    const c = CASES[name], wide = name === 'id';
    const P = frame(g, w, H, { x: c.T, y: wide ? [-1.3, 1.3] : [-0.2, 2.2], sx: wide ? 2 : 1, sy: 1, xl: 'θ', yl: 'x' });
    if (name === 'choice') P.poly([[0, 2], [2, 0], [2, 2.2], [0, 2.2]]);
    for (const i of range(0, 7, 7)) for (const x of wide ? [-1, -0.5, 0, 0.5, 1] : [0.25, 0.75, 1.25, 1.75]) {
      const v = c.T[0] + (c.T[1] - c.T[0]) * (i + 0.5) / 8, d = c.cross(x, v);
      P.text(d < 0 ? 'sign red' : 'sign', v, x, d < 0 ? '−' : '+', { anchor: 'middle', dy: 5 });
    }
    const pts = (a, b) => range(a, b, 160).map(v => [v, c.argmax(v)[0]]);
    if (name === 'concave') { P.curve('main', pts(0, Math.min(t, 1 - 1e-6))); if (t >= 1) P.curve('main', pts(1 + 1e-6, Math.max(t, 1 + 1e-6))); }
    else if (ui.broken) {
      const turn = name === 'id' ? Math.PI / 2 : 1, back = name === 'id' ? 3 * Math.PI / 2 : 9;
      P.curve('main', pts(0, Math.min(t, turn)));
      if (t > turn) P.curve('main red', pts(turn, Math.min(t, back)));
      if (t > back) P.curve('main', pts(back, t));
    } else P.curve('main', pts(0, t));
    for (const v of new Set(c.argmax(t))) P.dot('dot', t, v, 7);
    if (name === 'choice') P.text('', 1.9, 2, 'ngoài tập lựa chọn', { anchor: 'end' });
  });
  ui.drag(svg, x => { const [a, b] = CASES[name].T; t = Math.round(Math.max(a, Math.min(b, x)) * 50) / 50; });
  ui.plot(ui.column(), 'f(x, θ) theo x, tại θ đang chọn', [190, 360], (g, w, H) => {
    const c = CASES[name], wide = name === 'id', P = frame(g, w, H, { x: wide ? [-1.2, 1.2] : [-0.1, 2.2], y: c.yf, sx: 1, sy: wide ? 2 : 1, xl: 'x' });
    const [lo, hi] = c.X(t), full = wide ? [-1, 1] : [0, 2];
    P.curve('faint', range(...full, 120).map(x => [x, c.f(x, t)]));
    P.curve('main', range(lo, hi, 120).map(x => [x, c.f(x, t)]));
    for (const v of new Set(c.argmax(t))) { P.line('dash', v, c.yf[0], v, c.f(v, t)); P.dot('dot', v, c.f(v, t), 7); }
  });
  ui.slider({ id: 'theta', name: 'Tham số θ', text: () => `θ = ${num(t)}`, get: () => t, set: v => { t = v; }, bounds: () => [...CASES[name].T, 0.02] });
  const btn = ui.button('concave', '', () => { concave = !concave; name = concave ? 'concave' : 'base'; sync(); sweep(1.7); });
  sync(); ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
