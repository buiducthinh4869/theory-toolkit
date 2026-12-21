// Đường mức của z = x³ − 3x + xy² với một điểm kéo được, gradient và loại điểm dừng.
// Phá "điểm trong": cực đại trên hình vuông [−2, 2]² ở góc (2, 2). Phá "xác định âm": điểm yên ngựa (0, √3).
// Phá "lõm": cực đại địa phương (−1, 0) không toàn cục.
import { L, frame, num, range, shell } from '../core/vizkit.js';

export const CONDITIONS = ['interior', 'soc', 'concave'];
export const z = (x, y) => x ** 3 - 3 * x + x * y * y;
export const grad = (x, y) => [3 * x * x - 3 + y * y, 2 * x * y];
export const hess = (x, y) => [[6 * x, 2 * y], [2 * y, 2 * x]];
export const eig = ([[a, b], [, c]]) => { const m = (a + c) / 2, d = Math.hypot((a - c) / 2, b); return [m - d, m + d]; };
export const CRIT = [[1, 0], [-1, 0], [0, Math.sqrt(3)], [0, -Math.sqrt(3)]];
export function classify(x, y) {
  const [l1, l2] = eig(hess(x, y));
  return l2 < 0 ? 'max' : l1 > 0 ? 'min' : l1 < 0 && l2 > 0 ? 'saddle' : 'unknown';
}
// Max của z trên hình vuông [−s, s]² theo lưới.
export function squareMax(s, n = 400) {
  let best = [0, 0, -Infinity];
  for (const x of range(-s, s, n)) for (const y of range(-s, s, n)) { const v = z(x, y); if (v > best[2]) best = [x, y, v]; }
  return best;
}
const START = { base: [-1, 0], interior: [2, 2], soc: [0, Math.sqrt(3)], concave: [-1, 0] };

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', p = START.base.slice();
  const ui = shell(container, {
    labels: { interior: { vi: 'Điểm trong của miền', en: 'Interior point' }, soc: { vi: 'Hessian xác định âm', en: 'Negative definite Hessian' }, concave: { vi: 'f lõm', en: 'f concave' } }, onConditionChange,
    change(k) { name = k ?? 'base'; const q = START[name], o = p.slice(); ui.animate(1200, s => { p = [o[0] + (q[0] - o[0]) * s, o[1] + (q[1] - o[1]) * s]; ui.draw(); }); },
  });
  const kind = { max: L('cực đại địa phương chặt', 'strict local maximum'), min: L('cực tiểu địa phương chặt', 'strict local minimum'), saddle: L('điểm yên ngựa', 'saddle point'), unknown: L('chưa kết luận', 'inconclusive') };
  ui.onDraw(() => {
    const [x, y] = p, g = grad(x, y), [l1, l2] = eig(hess(x, y)), at = `(${num(x)}; ${num(y)})`, read = `${at}: ∇z = (${num(g[0])}; ${num(g[1])}), ${L('trị riêng của D²z', 'eigenvalues of D²z')}: ${num(l1)}, ${num(l2)}.`;
    if (name === 'interior') {
      ui.text(read, L('Trên hình vuông [−2, 2]², z đạt max 10 tại góc (2, 2). Điểm này nằm trên biên, nên gradient (13; 8) khác 0 mà vẫn là cực đại: điều kiện bậc một chỉ áp dụng cho điểm trong.', 'On the square [−2, 2]², z attains its maximum 10 at the corner (2, 2). The point is on the boundary, so the gradient (13; 8) is nonzero at a maximum: the first-order condition applies only to interior points.'));
      ui.conclude([[false, '', L('Cực đại có ∇z ≠ 0', 'A maximizer with ∇z ≠ 0')]]); return;
    }
    if (name === 'soc') {
      ui.text(read, L('∇z = 0 nhưng Hessian có một trị riêng âm và một trị riêng dương. Theo hướng (1; 1) z tăng, theo hướng (1; −1) z giảm.', '∇z = 0, but the Hessian has one negative and one positive eigenvalue. Along (1; 1) z rises, along (1; −1) z falls.'));
      ui.conclude([[false, '', L('Điểm dừng là điểm yên ngựa, không phải cực đại', 'The critical point is a saddle, not a maximum')]]); return;
    }
    if (name === 'concave') {
      ui.text(read, L('(−1; 0) là cực đại địa phương chặt với z = 2, nhưng z(3; 0) = 18. z không lõm (z_xx = 6x > 0 khi x > 0), nên không có gì buộc cực đại địa phương là toàn cục.', '(−1; 0) is a strict local maximum with z = 2, but z(3; 0) = 18. z is not concave (z_xx = 6x > 0 for x > 0), so nothing forces the local maximum to be global.'));
      ui.conclude([[false, '', L('Cực đại địa phương không toàn cục', 'A local maximum that is not global')]]); return;
    }
    const crit = Math.hypot(...g) < 0.05;
    ui.text(read, crit ? L(`Điểm dừng: ${kind[classify(x, y)]}.`, `Critical point: ${kind[classify(x, y)]}.`) : L('Gradient khác 0: đi theo mũi tên làm z tăng, nên điểm này không là cực trị. Kéo điểm về một điểm dừng.', 'Nonzero gradient: moving along the arrow raises z, so this point is not an extremum. Drag the point to a critical point.'));
    ui.conclude([[true, crit ? kind[classify(x, y)] : L('Không là cực trị', 'Not an extremum'), '']]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Đường mức của z (kéo điểm)', en: 'Level curves of z (drag the point)' }, [280, 360], (G, w, H) => {
    const k = (w - 44) / Math.max(1, H - 32), r = 3.2, P = frame(G, w, H, k > 1 ? { x: [-r * k, r * k], y: [-r, r], sx: 1, sy: 1 } : { x: [-r, r], y: [-r / k, r / k], sx: 1, sy: 1 });
    const n = 90, xs = range(-r * Math.max(1, k), r * Math.max(1, k), n - 1), ys = range(-r, r, n - 1), vals = [];
    ys.forEach(y => xs.forEach(x => vals.push(z(x, y))));
    const lev = [-10, -6, -3, -2, -1, 0, 1, 2, 3, 6, 10];
    d3.contours().size([n, n]).thresholds(lev)(vals).forEach(c => c.coordinates.forEach(poly => poly.forEach(ring => {
      // d3 đóng các đường mức dọc theo mép lưới; cắt bỏ những đoạn đó.
      let seg = [];
      const flush = () => { if (seg.length > 1) P.curve(c.value === 2 && name === 'concave' ? 'main red' : 'faint', seg); seg = []; };
      ring.forEach(([i, j]) => { if (i <= 0.5 || j <= 0.5 || i >= n - 0.5 || j >= n - 0.5) flush(); else seg.push([xs[0] + (xs[n - 1] - xs[0]) * (i - 0.5) / (n - 1), ys[0] + (ys[n - 1] - ys[0]) * (j - 0.5) / (n - 1)]); });
      flush();
    })));
    if (name === 'interior') P.curve('main', [[-2, -2], [2, -2], [2, 2], [-2, 2], [-2, -2]]);
    CRIT.forEach(([cx, cy]) => P.dot(classify(cx, cy) === 'saddle' ? 'hole' : 'dot', cx, cy, 4));
    if (name === 'concave') P.dot('dot red', 3, 0, 5);
    const g = grad(...p), m = Math.hypot(...g);
    if (m > 1e-6) { const s = Math.min(1.2, 0.25 * m) / m; P.arrow(name === 'interior' ? 'main red' : 'main', p[0], p[1], p[0] + s * g[0], p[1] + s * g[1]); }
    P.dot(name === 'base' ? 'dot' : 'dot red', p[0], p[1], 6);
  });
  ui.drag(svg, (x, y) => { if (name === 'base') p = [Math.max(-3, Math.min(3, x)), Math.max(-3, Math.min(3, y))]; });
  ui.plot(ui.column(), { vi: 'z dọc một đường qua điểm', en: 'z along a line through the point' }, [200, 340], (G, w, H) => {
    const dirs = name === 'soc' ? [[Math.SQRT1_2, Math.SQRT1_2], [Math.SQRT1_2, -Math.SQRT1_2]] : name === 'interior' ? [[1, 0]] : [[1, 0]];
    const t = name === 'concave' ? [-1.5, 4.5] : name === 'interior' ? [-4, 0] : [-1.5, 1.5];
    const P = frame(G, w, H, { x: t, y: name === 'concave' ? [-4, 20] : [-6, 12], sx: name === 'concave' ? 1 : 0.5, sy: name === 'concave' ? 4 : 2, xl: 't' });
    dirs.forEach((d, i) => P.curve(name === 'soc' && i === 0 ? 'main red' : 'main', range(t[0], t[1], 120).map(s => [s, z(p[0] + s * d[0], p[1] + s * d[1])])));
    P.dot('dot', 0, z(...p), 5);
    if (name === 'concave') { P.line('dash', t[0], 2, t[1], 2); P.dot('dot red', 4, z(3, 0), 5); }
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
