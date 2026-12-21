// Hàm bậc thang tăng trên [0, 1] với các bậc kéo được; điểm bất động nhỏ nhất và lớn nhất; lặp từ 0 và từ 1.
// Phá "tăng": 0,8 rồi 0,2. Phá "đầy đủ": bỏ điểm 1/2 khỏi [0, 1], f = 1/4 + x/2.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['increasing', 'complete'];
export const N = 5;
export const step = (h, x) => h[Math.min(h.length - 1, Math.floor(x * h.length + 1e-9))];
export function fixedPoints(h) { return [...new Set(h.filter(v => Math.abs(step(h, v) - v) < 1e-9))].sort((a, b) => a - b); }
export function iterate(f, x, n) { const o = [x]; for (let i = 0; i < n; i++) o.push(f(o.at(-1))); return o; }
export const down = x => (x <= 0.5 ? 0.8 : 0.2);
export const gap = x => 0.25 + x / 2;

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', h = [0.12, 0.3, 0.45, 0.74, 0.88], pick = 0, n = 10;
  const ui = shell(container, {
    labels: { increasing: { vi: 'f tăng', en: 'f increasing' }, complete: { vi: 'L là dàn đầy đủ', en: 'L is a complete lattice' } }, onConditionChange,
    change(k) { name = k ?? 'base'; ui.animate(1600, s => { n = Math.max(1, Math.round(10 * s)); ui.draw(); }); },
  });
  const f = x => (name === 'base' ? step(h, x) : name === 'increasing' ? down(x) : gap(x));
  ui.onDraw(() => {
    if (name === 'increasing') ui.text('f(0,2) = 0,8; f(0,8) = 0,2.'.replaceAll('0,', L('0,', '0.')), L('Đồ thị nhảy xuống đúng chỗ nó cần cắt đường chéo, nên không có giao điểm. Lặp thì dao động mãi giữa 0,2 và 0,8.', 'The graph jumps down exactly where it should cross the diagonal, so they never meet. The iterates alternate between 0.2 and 0.8 forever.'));
    else if (name === 'complete') ui.text(`x₁₀ = ${num(iterate(gap, 0, 10).at(-1), 4)}.`, L('f tăng, nhưng 1/2 đã bị bỏ khỏi L. Tập các điểm f đẩy lên là [0; 1/2), không có cận trên đúng trong L.', 'f is increasing, but 1/2 has been removed from L. The set of points that f pushes up is [0, 1/2), which has no supremum in L.'));
    else { const p = fixedPoints(h); ui.text(`${L('Điểm bất động', 'Fixed points')}: ${p.map(v => num(v)).join('; ')}.`, p.length > 1 ? L('Lặp từ 0 đi lên điểm nhỏ nhất, lặp từ 1 đi xuống điểm lớn nhất. Kéo một bậc lên: cả hai điểm này không giảm.', 'Iterating from 0 climbs to the smallest fixed point, from 1 descends to the largest. Drag a step up: neither of the two falls.') : L('Chỉ còn một điểm bất động: lặp từ hai đầu gặp nhau. Kéo các bậc để tạo thêm giao điểm.', 'Only one fixed point is left: the iterates from both ends meet. Drag the steps to create more crossings.')); }
    ui.conclude([[name === 'base', L('Có điểm bất động nhỏ nhất và lớn nhất', 'A smallest and a largest fixed point exist'), L('Không có điểm bất động', 'No fixed point')]]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Đồ thị f và đường chéo (kéo các bậc)', en: 'Graph of f and the diagonal (drag the steps)' }, [280, 360], (g, w, H) => {
    const P = frame(g, w, H, { x: [-0.02, 1.04], y: [-0.02, 1.04], sx: 0.2, sy: 0.2, xl: 'x', yl: 'f(x)' }); P.line('faint', 0, 0, 1, 1);
    if (name === 'increasing') { P.line('main red thick', 0, 0.8, 0.5, 0.8); P.line('main red thick', 0.5, 0.2, 1, 0.2); P.dot('dot red', 0.5, 0.8, 5); P.dot('hole red', 0.5, 0.2, 5); return; }
    if (name === 'complete') { P.line('main', 0, 0.25, 1, 0.75); P.line('dash', 0.5, 0, 0.5, 0.5); P.dot('hole red', 0.5, 0.5, 7); P.dot('hole red', 0.5, 0, 5); return; }
    h.forEach((v, i) => { P.line('main thick', i / N, v, (i + 1) / N, v); if (i) P.line('dash', i / N, h[i - 1], i / N, v); });
    const p = fixedPoints(h); p.forEach((v, i) => { P.dot('dot', v, v, i === 0 || i === p.length - 1 ? 7 : 4); }); if (p.length > 1) { P.text('m', p[0], p[0], L('nhỏ nhất', 'smallest'), { dx: 10, dy: 16 }); P.text('m', p.at(-1), p.at(-1), L('lớn nhất', 'largest'), { dx: -10, dy: -10, anchor: 'end' }); }
  });
  ui.drag(svg, (x, y, first) => {
    if (name !== 'base') return; if (first) pick = Math.max(0, Math.min(N - 1, Math.floor(x * N)));
    const v = Math.round(100 * Math.max(0, Math.min(1, y))) / 100; h = h.map((q, i) => (i === pick ? v : i < pick ? Math.min(q, v) : Math.max(q, v)));
  });
  ui.plot(ui.column(), { vi: 'Lặp f từ 0 và từ 1', en: 'Iterating f from 0 and from 1' }, [220, 340], (g, w, H) => {
    const P = frame(g, w, H, { x: [0, 10.4], y: [-0.03, 1.04], sx: 2, sy: 0.2, xl: 'k' }), c = name === 'base' ? 'main' : 'main red', d = name === 'base' ? 'dot' : 'dot red';
    for (const s of [0, 1]) { const o = iterate(f, s, n).map((v, i) => [i, v]); P.curve(s ? 'dash' : c, o); o.forEach(p => P.dot(s ? 'hole' : d, ...p, 4)); }
    if (name === 'complete') P.line('dash red', 0, 0.5, 10.4, 0.5);
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
