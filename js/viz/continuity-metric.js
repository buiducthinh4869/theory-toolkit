// Dải ε quanh f(c) và δ lớn nhất dùng được tại c. Phá "liên tục": f nhảy lên JUMP tại x = A (liên tục bên phải).
// Khi đó với ε ≤ JUMP không δ nào dùng được tại A, và dãy xₙ = A − 1/n cho f(xₙ) → f(A) − JUMP.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['cont'];
export const A = 1.5, JUMP = 0.6, DOM = [0, 3];
export const smooth = x => 1 + 0.5 * Math.sin(1.3 * x) + 0.15 * x;
export const jumpy = x => smooth(x) + (x >= A ? JUMP : 0);
// δ* = inf{|x − c| : x ∈ DOM, |f(x) − f(c)| ≥ ε}, tính trên lưới bước h; trả về khoảng cách tới biên miền nếu không có điểm vi phạm.
export function deltaStar(f, c, eps, h = 1e-4) {
  const fc = f(c); let best = Infinity;
  for (const s of [-1, 1]) {
    for (let k = 1; ; k++) {
      const x = c + s * k * h;
      if (x < DOM[0] || x > DOM[1]) { best = Math.min(best, s < 0 ? c - DOM[0] : DOM[1] - c); break; }
      if (Math.abs(f(x) - fc) >= eps) { best = Math.min(best, (k - 1) * h); break; }
    }
  }
  return best;
}

export function mount(container, { onConditionChange } = {}) {
  let broken = false, c = 0.9, eps = 0.25, n = 1;
  const f = x => (broken ? jumpy : smooth)(x);
  const ui = shell(container, {
    labels: { cont: { vi: 'f liên tục', en: 'f is continuous' } }, onConditionChange,
    change(k) {
      broken = !!k; if (broken) { c = A; eps = 0.3; }
      ui.animate(2400, s => { n = Math.max(1, Math.round(12 * s)); ui.draw(); });
    },
  });
  ui.onDraw(() => {
    const d = deltaStar(f, c, eps), fail = d < 2e-4;
    ui.text(`c = ${num(c)}, f(c) = ${num(f(c), 3)}, ε = ${num(eps)}. δ* = ${num(fail ? 0 : d, 3)}.`,
      fail ? L(`f nhảy ${num(JUMP)} tại c. Mọi khoảng quanh c chứa điểm bên trái có f(x) cách f(c) ít nhất ${num(JUMP)} > ε, nên không δ nào dùng được. Dãy c − 1/n hội tụ về c, nhưng f(c − 1/n) hội tụ về ${num(f(c) - JUMP, 3)}, không về f(c).`,
        `f jumps by ${num(JUMP)} at c. Every interval around c contains points on the left where f(x) is at least ${num(JUMP)} > ε away from f(c), so no δ works. The sequence c − 1/n converges to c, but f(c − 1/n) converges to ${num(f(c) - JUMP, 3)}, not to f(c).`)
        : broken && Math.abs(c - A) < 1e-9 ? L(`ε lớn hơn bước nhảy ${num(JUMP)}, nên một δ dùng được. Giảm ε xuống dưới ${num(JUMP)} để thấy liên tục bị phá.`, `ε exceeds the jump ${num(JUMP)}, so some δ works. Lower ε below ${num(JUMP)} to see continuity fail.`)
          : L('Mọi x trong (c − δ*, c + δ*) cho f(x) trong dải ε. Giảm ε thì δ* nhỏ lại nhưng vẫn dương.', 'Every x in (c − δ*, c + δ*) gives f(x) inside the ε band. Shrinking ε shrinks δ*, but it stays positive.'));
    ui.conclude([[!fail, L('Có δ > 0 cho ε đã chọn', 'Some δ > 0 works for the chosen ε'), L('Không δ > 0 nào dùng được', 'No δ > 0 works')]]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Hàm f, dải ε quanh f(c) và khoảng δ quanh c (kéo c)', en: 'The function f, the ε band around f(c) and the δ interval around c (drag c)' }, [260, 340], (g, w, H) => {
    const P = frame(g, w, H, { x: DOM, y: [0, 2.6], sx: 0.5, sy: 0.5, xl: 'x', yl: 'f' });
    const fc = f(c), d = deltaStar(f, c, eps), fail = d < 2e-4;
    P.poly([[DOM[0], fc - eps], [DOM[1], fc - eps], [DOM[1], fc + eps], [DOM[0], fc + eps]]);
    P.line('dash', DOM[0], fc - eps, DOM[1], fc - eps); P.line('dash', DOM[0], fc + eps, DOM[1], fc + eps);
    const xs = range(DOM[0], DOM[1], 400);
    if (broken) { P.curve('main', xs.filter(x => x < A).map(x => [x, f(x)])); P.curve('main', xs.filter(x => x >= A).map(x => [x, f(x)])); P.dot('hole', A, smooth(A), 4.5); P.dot('dot', A, jumpy(A), 4.5); }
    else P.curve('main', xs.map(x => [x, f(x)]));
    if (!fail) { P.line('thick', c - d, 0.06, c + d, 0.06); P.line('faint', c - d, 0, c - d, 2.6); P.line('faint', c + d, 0, c + d, 2.6); }
    P.dot(fail ? 'dot red' : 'dot', c, fc, 6);
    if (broken && fail) for (let k = 1; k <= n; k++) { const x = c - 1 / (k + 1); P.dot('dot red', x, f(x), 3); }
  });
  ui.drag(svg, x => { c = Math.min(DOM[1] - 0.05, Math.max(DOM[0] + 0.05, x)); });
  ui.plot(ui.column(), { vi: 'δ lớn nhất theo ε, tại c', en: 'Largest δ against ε, at c' }, [200, 340], (g, w, H) => {
    const P = frame(g, w, H, { x: [0, 1], y: [0, 1], sx: 0.2, sy: 0.2, xl: 'ε', yl: 'δ*' });
    const pts = range(0.01, 1, 100).map(e => [e, Math.min(1, deltaStar(f, c, e, 1e-3))]);
    P.curve(pts.some(p => p[1] < 2e-3) ? 'main red' : 'main', pts);
    P.dot('dot', eps, Math.min(1, deltaStar(f, c, eps, 1e-3)), 5);
  });
  ui.slider({ id: 'eps', name: { vi: 'Sai số ε', en: 'Tolerance ε' }, text: () => `ε = ${num(eps)}`, get: () => eps, set: v => { eps = v; }, bounds: () => [0.02, 1, 0.01] });
  ui.slider({ id: 'c', name: { vi: 'Điểm c', en: 'Point c' }, text: () => `c = ${num(c)}`, get: () => c, set: v => { c = v; }, bounds: () => [0.05, 2.95, 0.01] });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
