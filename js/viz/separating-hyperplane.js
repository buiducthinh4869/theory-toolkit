// Tách một hình tròn K (kéo được) khỏi một đa giác lồi C bằng cặp điểm gần nhất.
// Phá "lồi": C = vành khuyên 1 ≤ ‖y‖ ≤ 2, K nằm trong lỗ. Phá "compact": K = {x > 0, y ≥ 1/x}, C = {y ≤ 0}.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['convex', 'compact'];
export const POLY = [[0.6, -1.2], [2.2, -0.8], [2.6, 0.6], [1.6, 1.5], [0.7, 0.8]];
export const R = 0.6, RING = [1, 2], RK = 0.4;
const segPt = ([ax, ay], [bx, by], [x, y]) => {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return [ax + t * dx, ay + t * dy];
};
export const inConvex = (poly, [x, y]) => poly.every((a, i) => { const b = poly[(i + 1) % poly.length]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) >= 0; });
// Điểm của đa giác lồi gần z nhất (z ở ngoài).
export function closest(poly, z) {
  if (inConvex(poly, z)) return z;
  let best = null, d = Infinity;
  poly.forEach((a, i) => { const q = segPt(a, poly[(i + 1) % poly.length], z), e = Math.hypot(q[0] - z[0], q[1] - z[1]); if (e < d) { d = e; best = q; } });
  return best;
}
// Khoảng chiếu {p·y} của mỗi tập lên hướng đơn vị p.
export const projDisc = (c, r, p) => [p[0] * c[0] + p[1] * c[1] - r, p[0] * c[0] + p[1] * c[1] + r];
export const projPoly = (poly, p) => { const v = poly.map(([x, y]) => p[0] * x + p[1] * y); return [Math.min(...v), Math.max(...v)]; };
export function separation(c) {                      // gốc: K = B(c, R), C = POLY
  const y = closest(POLY, c), d = Math.hypot(c[0] - y[0], c[1] - y[1]);
  if (d <= R) return { overlap: true, d };
  const p = [(c[0] - y[0]) / d, (c[1] - y[1]) / d], k = [c[0] - R * p[0], c[1] - R * p[1]];
  return { overlap: false, d, y, k, p, gap: d - R, level: (p[0] * (y[0] + k[0]) + p[1] * (y[1] + k[1])) / 2 };
}

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', c = [-0.6, 0.3], n = 1;
  const ui = shell(container, {
    labels: { convex: { vi: 'Hai tập lồi', en: 'Both sets convex' }, compact: { vi: 'Một tập compact', en: 'One set compact' } }, onConditionChange,
    change(k) { name = k ?? 'base'; c = name === 'convex' ? [0.2, 0.1] : [-0.6, 0.3]; ui.animate(2400, s => { n = Math.max(1, Math.round(12 * s)); ui.draw(); }); },
  });
  const unit = t => [Math.cos(t), Math.sin(t)];
  ui.onDraw(() => {
    if (name === 'convex') {
      ui.text(`K = B((${num(c[0])}; ${num(c[1])}); ${num(RK)}), C = {1 ≤ ‖y‖ ≤ 2}.`, L('C không lồi. Mọi nửa mặt phẳng chứa C chứa cả hình tròn bán kính 2, nên chứa K. Theo mọi hướng p, hai khoảng chiếu chồng lên nhau.', 'C is not convex. Every half-plane containing C contains the whole disc of radius 2, hence K. In every direction p the two projection intervals overlap.'));
      ui.conclude([[false, '', L('Không đường thẳng nào tách K và C', 'No line separates K and C')]]); return;
    }
    if (name === 'compact') {
      ui.text(`(${n}; ${num(1 / n, 3)}) ∈ K, (${n}; 0) ∈ C. ${L('Khoảng cách', 'Distance')} = ${num(1 / n, 3)}.`, L('Hai tập đóng, lồi, rời nhau nhưng không tập nào compact. Khoảng cách 1/n → 0, nên đường y = 0 tách được chúng nhưng không có khe.', 'Both sets are closed, convex and disjoint, but neither is compact. The distance 1/n → 0, so the line y = 0 separates them, but with no gap.'));
      ui.conclude([[false, '', L('Không có siêu phẳng tách mạnh', 'No hyperplane separates them strongly')]]); return;
    }
    const s = separation(c);
    if (s.overlap) { ui.text(L('K và C giao nhau.', 'K and C intersect.'), L('Giả thiết rời nhau không thỏa; kéo K ra xa.', 'The sets are not disjoint; drag K away.')); ui.conclude([[false, '', L('Hai tập giao nhau', 'The sets intersect')]]); return; }
    ui.text(`p = (${num(s.p[0], 2)}; ${num(s.p[1], 2)}). ${L('Khe', 'Gap')} = ${num(s.gap, 3)}.`, L('Cặp điểm gần nhất xác định p. Đường vuông góc với p qua trung điểm tách K và C với khe bằng khoảng cách giữa chúng.', 'The closest pair determines p. The line perpendicular to p through the midpoint separates K and C with a gap equal to their distance.'));
    ui.conclude([[true, L('Có siêu phẳng tách mạnh K và C', 'A hyperplane strongly separates K and C'), '']]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Hai tập và đường thẳng tách (kéo K)', en: 'The two sets and the separating line (drag K)' }, [280, 360], (g, w, H) => {
    const k = (w - 44) / Math.max(1, H - 32);
    if (name === 'compact') {
      const P = frame(g, w, H, { x: [0, 12.5], y: [-1.5, 3], sx: 2, sy: 1 });
      P.poly([[0, 0], [12.5, 0], [12.5, -1.5], [0, -1.5]]); P.line('main', 0, 0, 12.5, 0);
      const hyp = range(1 / 3, 12.5, 200).map(x => [x, 1 / x]); P.poly([...hyp, [12.5, 3], [1 / 3, 3]]); P.curve('main', hyp);
      for (let j = 1; j <= n; j++) { P.dot('dot red', j, 1 / j, 3.5); P.dot('dot red', j, 0, 3.5); }
      P.line('dash red', 0, 0.02, 12.5, 0.02); return;
    }
    const half = 2.6, P = frame(g, w, H, k > 1 ? { x: [-half * k + 0.6, half * k + 0.6], y: [-half, half], sx: 1, sy: 1 } : { x: [-half + 0.6, half + 0.6], y: [-half / k, half / k], sx: 1, sy: 1 });
    const circ = (cx, cy, r) => range(0, 2 * Math.PI, 90).map(t => [cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    if (name === 'convex') {
      P.poly([...circ(0, 0, RING[1]), ...circ(0, 0, RING[0]).reverse()]); P.curve('main red', circ(0, 0, RING[1])); P.curve('main red', circ(0, 0, RING[0]));
      P.poly(circ(c[0], c[1], RK)); P.curve('main', circ(c[0], c[1], RK)); return;
    }
    P.poly(POLY); P.curve('main', [...POLY, POLY[0]]);
    P.poly(circ(c[0], c[1], R)); P.curve('main', circ(c[0], c[1], R));
    const s = separation(c); if (s.overlap) return;
    P.line('dash', s.y[0], s.y[1], s.k[0], s.k[1]); P.dot('dot', ...s.y, 4); P.dot('dot', ...s.k, 4);
    const m = [(s.y[0] + s.k[0]) / 2, (s.y[1] + s.k[1]) / 2], t = [-s.p[1], s.p[0]];
    P.line('main', m[0] - 9 * t[0], m[1] - 9 * t[1], m[0] + 9 * t[0], m[1] + 9 * t[1]);
    P.arrow('main', m[0], m[1], m[0] + 0.7 * s.p[0], m[1] + 0.7 * s.p[1]);
  });
  ui.drag(svg, (x, y) => {
    if (name === 'convex') { const m = Math.hypot(x, y), lim = RING[0] - RK - 0.05; c = m > lim ? [x * lim / m, y * lim / m] : [x, y]; }
    else if (name === 'base') c = [Math.max(-1.8, Math.min(3, x)), Math.max(-1.8, Math.min(1.8, y))];
  });
  ui.plot(ui.column(), { vi: 'Khoảng chiếu {p·y} của mỗi tập', en: 'Projection intervals {p·y} of each set' }, [200, 340], (g, w, H) => {
    const P = frame(g, w, H, { x: [-4, 5], y: [0, 3], sx: 1, sy: 1, xl: 'p·y' });
    let p, iK, iC, bad = name !== 'base';
    if (name === 'compact') { iK = [0, 5]; iC = [-4, 0]; }
    else if (name === 'convex') { p = unit(0.7); iK = projDisc(c, RK, p); iC = [-RING[1], RING[1]]; }
    else { const s = separation(c); if (s.overlap) return; p = s.p; iK = projDisc(c, R, p); iC = projPoly(POLY, p); bad = false; }
    P.line(bad ? 'main thick red' : 'main thick', iK[0], 2, iK[1], 2); P.text('m', iK[0], 2, 'K', { dy: -8 });
    P.line(bad ? 'main thick red' : 'main thick', iC[0], 1, iC[1], 1); P.text('m', iC[0], 1, 'C', { dy: -8 });
    if (name === 'compact') P.dot('hole red', 0, 2, 5);
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
