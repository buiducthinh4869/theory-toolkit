// Phương trình bậc hai y(t+2) + a1·y(t+1) + a2·y(t) = 0 (độ lệch khỏi trạng thái dừng).
// Kéo nghiệm z trong mặt phẳng phức. Ngoài trục thực: cặp z, z̄. Trên trục thực: z và nghiệm thứ hai μ (slider).
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['inside'];
export const T = 40;
// Hệ số từ hai nghiệm: a1 = −(λ1 + λ2), a2 = λ1·λ2 (luôn thực).
export function coeffs({ re, im, mu }) {
  return Math.abs(im) > 1e-9 ? { a1: -2 * re, a2: re * re + im * im } : { a1: -(re + mu), a2: re * mu };
}
export const modulus = r => (Math.abs(r.im) > 1e-9 ? Math.hypot(r.re, r.im) : Math.max(Math.abs(r.re), Math.abs(r.mu)));
// Đường đi từ y0, y1 bằng chính phương trình truy hồi.
export function path(r, y0 = 1, y1 = 1, n = T) {
  const { a1, a2 } = coeffs(r), ys = [y0, y1];
  for (let t = 2; t <= n; t++) ys.push(-a1 * ys[t - 1] - a2 * ys[t - 2]);
  return ys;
}
// Tam giác ổn định (bài tập 3).
export const triangle = (a1, a2) => a2 < 1 && Math.abs(a1) < 1 + a2;

export function mount(container, { onConditionChange } = {}) {
  let r = { re: 0.65, im: 0.65, mu: 0.5 };
  const ui = shell(container, {
    labels: { inside: { vi: 'Mọi nghiệm trong hình tròn đơn vị', en: 'All roots inside the unit circle' } }, onConditionChange,
    change(k) {
      const from = { ...r }, to = k ? { re: 0.8, im: 0.8, mu: from.mu } : { re: 0.65, im: 0.65, mu: from.mu };
      ui.animate(1400, s => { r = { re: from.re + (to.re - from.re) * s, im: from.im + (to.im - from.im) * s, mu: from.mu }; ui.draw(); });
    },
  });
  const sync = () => { const out = modulus(r) >= 1; if (out !== (ui.broken === 'inside')) ui.mark(out ? 'inside' : null); };
  ui.onDraw(() => {
    const { a1, a2 } = coeffs(r), m = modulus(r), cx = Math.abs(r.im) > 1e-9;
    const roots = cx ? `${num(r.re)} ± ${num(Math.abs(r.im))}i` : `${num(r.re)}; ${num(r.mu)}`;
    ui.text(`${L('Nghiệm', 'Roots')}: ${roots}. ${L('Mô đun lớn nhất', 'Largest modulus')} ${num(m, 3)}. a₁ = ${num(a1, 3)}, a₂ = ${num(a2, 3)}.`,
      m < 1 ? (cx ? L('Nghiệm phức trong hình tròn: dao động tắt dần với hệ số rᵗ.', 'Complex roots inside the circle: oscillations damped by the factor rᵗ.')
        : L('Hai nghiệm thực trong (−1, 1): độ lệch tắt dần. Nghiệm âm làm đường đi đổi dấu.', 'Two real roots in (−1, 1): the deviation dies out. A negative root makes the path change sign.'))
        : Math.abs(m - 1) < 5e-3 ? (!cx && Math.abs(r.re - r.mu) < 5e-3 ? L('Nghiệm kép có mô đun 1: số hạng t·λᵗ làm độ lệch tăng tuyến tính.', 'A double root of modulus 1: the term t·λᵗ makes the deviation grow linearly.') : L('Mô đun bằng 1 với các nghiệm đơn: độ lệch không tắt và không nổ.', 'Modulus 1 with simple roots: the deviation neither dies out nor explodes.'))
          : (cx ? L('Mô đun lớn hơn 1: dao động ngày càng mạnh. Phần thực vẫn có thể nhỏ hơn 1; điều quyết định là mô đun.', 'Modulus above 1: oscillations grow. The real part may still be below 1; what matters is the modulus.')
            : L('Một nghiệm thực ngoài (−1, 1): độ lệch tăng theo lũy thừa của nghiệm đó.', 'A real root outside (−1, 1): the deviation grows like powers of that root.')));
    ui.conclude([[m < 1, L('y(t) → y* với mọi điều kiện đầu', 'y(t) → y* from every initial condition'), L('Có điều kiện đầu mà y(t) không về y*', 'Some initial conditions do not lead to y*')]]);
  });
  const plane = ui.plot(ui.column(), { vi: 'Nghiệm đặc trưng trong mặt phẳng phức (kéo nghiệm)', en: 'Characteristic roots in the complex plane (drag a root)' }, [260, 340], (g, w, H) => {
    const half = 1.55 * (H - 32) / Math.max(1, w - 44), P = frame(g, w, H, { x: [-1.55, 1.55], y: [-half, half], sx: 1, sy: 1, xl: 'Re', yl: 'Im' });
    P.curve('dash', range(0, 2 * Math.PI, 120).map(t => [Math.cos(t), Math.sin(t)]));
    const bad = modulus(r) >= 1, cls = bad ? 'dot red' : 'dot';
    if (Math.abs(r.im) > 1e-9) { P.dot(cls, r.re, r.im, 7); P.dot('hole', r.re, -r.im, 7); P.line('faint', 0, 0, r.re, r.im); }
    else { P.dot(Math.abs(r.re) >= 1 ? 'dot red' : 'dot', r.re, 0, 7); P.dot(Math.abs(r.mu) >= 1 ? 'hole red' : 'hole', r.mu, 0, 7); }
    P.text('', 1, 0, '1', { dx: 4, dy: -6 });
  });
  ui.drag(plane, (x, y) => {
    const im = Math.abs(y) < 0.05 ? 0 : y;
    r = { re: Math.max(-1.5, Math.min(1.5, x)), im: Math.max(-1.2, Math.min(1.2, im)), mu: r.mu };
    sync();
  }, true);
  ui.plot(ui.column(), { vi: 'Độ lệch y(t) − y*', en: 'Deviation y(t) − y*' }, [200, 340], (g, w, H) => {
    const ys = path(r), cap = 6, P = frame(g, w, H, { x: [0, T], y: [-cap, cap], sx: 10, sy: 2, xl: 't' });
    const bad = modulus(r) >= 1;
    P.line('faint', 0, 0, T, 0);
    P.curve(bad ? 'main red' : 'main', ys.map((y, t) => [t, Math.max(-cap * 1.2, Math.min(cap * 1.2, y))]));
    ys.forEach((y, t) => Math.abs(y) <= cap && P.dot(bad ? 'dot red' : 'dot', t, y, 2.5));
  });
  ui.slider({ id: 'mu', name: { vi: 'Nghiệm thực thứ hai μ', en: 'Second real root μ' }, text: () => `μ = ${num(r.mu)}`, get: () => r.mu, set: v => { r = { ...r, mu: v }; sync(); }, bounds: () => [-1.3, 1.3, 0.05], hidden: () => Math.abs(r.im) > 1e-9 });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
