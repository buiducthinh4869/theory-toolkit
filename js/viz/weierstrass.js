// f(x) = x/(1 + x) trên K = [0, b]. Giá trị lớn nhất đạt tại b.
// Phá "đóng": K = [0, b). Phá "bị chặn": K = [0, ∞). Phá "liên tục": f(b) = 0. Mỗi lần phá, cận trên không đạt.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['closed', 'bounded', 'cont'];
export const g = x => x / (1 + x);
export const XMAX = 12;
// Trả về { sup, attained, argmax } của f trên K theo điều kiện bị phá.
export function solve(name, b) {
  if (name === 'bounded') return { sup: 1, attained: false, argmax: null };
  if (name === 'closed' || name === 'cont') return { sup: g(b), attained: false, argmax: null };
  return { sup: g(b), attained: true, argmax: b };
}
export const value = (name, b, x) => (name === 'cont' && x === b ? 0 : g(x));

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', b = 2, n = 1;
  const ui = shell(container, {
    labels: { closed: { vi: 'K đóng', en: 'K is closed' }, bounded: { vi: 'K bị chặn', en: 'K is bounded' }, cont: { vi: 'f liên tục', en: 'f is continuous' } }, onConditionChange,
    change(k) { name = k ?? 'base'; ui.animate(2400, s => { n = Math.max(1, Math.round(10 * s)); ui.draw(); }); },
  });
  const seq = k => (name === 'bounded' ? 2 ** k / 4 : b - b / (k + 2));
  ui.onDraw(() => {
    const r = solve(name, b), K = name === 'bounded' ? '[0; ∞)' : name === 'closed' ? `[0; ${num(b)})` : `[0; ${num(b)}]`;
    ui.text(`K = ${K}. sup f = ${num(r.sup, 3)}${r.attained ? `, ${L('đạt tại', 'attained at')} x = ${num(b)}` : `, ${L('không đạt', 'not attained')}`}.`,
      name === 'closed' ? L('Điểm b không thuộc K. Dãy xₙ → b có f(xₙ) → sup f, nhưng giới hạn là một lỗ trên biên.', 'The point b is not in K. The sequence xₙ → b has f(xₙ) → sup f, but the limit is a hole on the boundary.')
        : name === 'bounded' ? L('K đóng nhưng không bị chặn. f tăng mãi về 1 khi x → ∞, và dãy cực đại hóa không có dãy con hội tụ.', 'K is closed but unbounded. f keeps rising toward 1 as x → ∞, and the maximizing sequence has no convergent subsequence.')
          : name === 'cont' ? L('Dãy xₙ → b vẫn hội tụ trong K, nhưng f nhảy xuống 0 tại b, nên giá trị tại giới hạn thấp hơn cận trên.', 'The sequence xₙ → b still converges in K, but f drops to 0 at b, so the value at the limit is below the supremum.')
            : L('K đóng, bị chặn và f liên tục: dãy cực đại hóa hội tụ về b, và f(b) bằng cận trên.', 'K is closed and bounded and f is continuous: the maximizing sequence converges to b, and f(b) equals the supremum.'));
    ui.conclude([[r.attained, L('Giá trị lớn nhất đạt được', 'The maximum is attained'), L('Cận trên không đạt', 'The supremum is not attained')]]);
  });
  ui.plot(ui.column(), { vi: 'f trên K, cận trên và một dãy cực đại hóa', en: 'f on K, the supremum and a maximizing sequence' }, [260, 340], (gr, w, H) => {
    const top = name === 'bounded' ? XMAX : 4.2, P = frame(gr, w, H, { x: [0, top], y: [0, 1.1], sx: name === 'bounded' ? 2 : 1, sy: 0.2, xl: 'x', yl: 'f' });
    const r = solve(name, b), end = name === 'bounded' ? top : b;
    P.line('thick', 0, 0.02, end, 0.02);
    P.line('dash', 0, r.sup, top, r.sup);
    P.curve('main', range(0, end, 200).map(x => [x, g(x)]));
    if (name === 'bounded') P.arrow('main', top - 1.2, 0.02, top, 0.02);
    else if (name === 'closed') P.dot('hole red', b, g(b), 6);
    else if (name === 'cont') { P.dot('hole red', b, g(b), 6); P.dot('dot red', b, 0, 6); }
    else P.dot('dot', b, g(b), 6);
    for (let k = 1; k <= n; k++) { const x = seq(k); if (x <= top) P.dot(r.attained ? 'dot' : 'dot red', x, value(name, b, x), 3); }
  });
  ui.plot(ui.column(), { vi: 'sup f − f(xₙ) theo n', en: 'sup f − f(xₙ) against n' }, [200, 340], (gr, w, H) => {
    const P = frame(gr, w, H, { x: [0, 11], y: [0, 0.4], sx: 2, sy: 0.1, xl: 'n' });
    const r = solve(name, b), pts = Array.from({ length: n }, (_, i) => [i + 1, r.sup - value(name, b, seq(i + 1))]);
    P.curve(r.attained ? 'main' : 'main red', pts); pts.forEach(p => P.dot(r.attained ? 'dot' : 'dot red', ...p, 3.5));
  });
  ui.slider({ id: 'b', name: { vi: 'Điểm cuối b', en: 'Endpoint b' }, text: () => `b = ${num(b)}`, get: () => b, set: v => { b = v; }, bounds: () => [0.5, 4, 0.1], hidden: () => name === 'bounded' });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
