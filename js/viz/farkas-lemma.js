// Nón sinh bởi a₁, a₂ (kéo được) và một điểm b (kéo được): hoặc trọng số x ≥ 0 với Ax = b, hoặc hướng y tách b khỏi nón.
// Phá "hữu hạn": các véctơ aₖ = (1, k), k = 0, 1, 2, …; nón {u > 0, v ≥ 0} ∪ {0} không đóng, b = (0, 1).
import { L, frame, num, shell } from '../core/vizkit.js';

export const CONDITIONS = ['finite'];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
// Trọng số x ≥ 0 với x₁a₁ + x₂a₂ = b, hoặc null.
export function weights(a1, a2, b) {
  const det = a1[0] * a2[1] - a2[0] * a1[1];
  if (Math.abs(det) > 1e-12) { const x = [(b[0] * a2[1] - a2[0] * b[1]) / det, (a1[0] * b[1] - b[0] * a1[1]) / det]; return x[0] >= -1e-12 && x[1] >= -1e-12 ? x : null; }
  for (const [a, i] of [[a1, 0], [a2, 1]]) { const t = dot(a, b) / dot(a, a); if (t >= 0 && Math.hypot(b[0] - t * a[0], b[1] - t * a[1]) < 1e-12) { const x = [0, 0]; x[i] = t; return x; } }
  return Math.hypot(...b) < 1e-12 ? [0, 0] : null;
}
// Hình chiếu của b lên nón (hai tia, hoặc phần trong nếu b thuộc nón); y = hình chiếu − b.
export function separator(a1, a2, b) {
  if (weights(a1, a2, b)) return null;
  const cands = [[0, 0], ...[a1, a2].map(a => { const t = Math.max(0, dot(a, b) / dot(a, a)); return [t * a[0], t * a[1]]; })];
  const pr = cands.reduce((m, q) => (Math.hypot(b[0] - q[0], b[1] - q[1]) < Math.hypot(b[0] - m[0], b[1] - m[1]) ? q : m));
  return [pr[0] - b[0], pr[1] - b[1]];
}
// Với các sinh tử (1, k), k ≤ n, và b = (0, 1): khe tốt nhất max{−y·b : ‖y‖ = 1, y·aₖ ≥ 0} = 1/√(1 + n²).
export const margin = n => 1 / Math.hypot(1, n);

export function mount(container, { onConditionChange } = {}) {
  let broken = false, a1 = [2, 0.6], a2 = [0.6, 2], b = [1.6, 1.2], n = 1, pick = null;
  const ui = shell(container, {
    labels: { finite: { vi: 'Nón sinh bởi hữu hạn véctơ', en: 'The cone has finitely many generators' } }, onConditionChange,
    change(k) { broken = !!k; ui.animate(2600, s => { n = Math.max(1, Math.round(12 * s)); ui.draw(); }); },
  });
  ui.onDraw(() => {
    if (broken) {
      ui.text(`aₖ = (1; k), k = 0, …, ${n}. b = (0; 1). ${L('Khe tốt nhất', 'Best margin')} = ${num(margin(n), 3)}.`, L('Thêm sinh tử, nón tiến về {u > 0, v ≥ 0} ∪ {0}, không đóng. b nằm trên biên mà không thuộc nón, nên (i) sai; khe tách tiến về 0, nên (ii) cũng sai.', 'As generators are added, the cone tends to {u > 0, v ≥ 0} ∪ {0}, which is not closed. b sits on the boundary without belonging to the cone, so (i) fails; the separating margin tends to 0, so (ii) fails too.'));
      ui.conclude([[false, '', L('Cả (i) và (ii) đều sai với vô hạn sinh tử', 'Both (i) and (ii) fail with infinitely many generators')]]); return;
    }
    const x = weights(a1, a2, b), y = separator(a1, a2, b);
    ui.text(x ? `x = (${num(x[0], 2)}; ${num(x[1], 2)}) ≥ 0, b = x₁a₁ + x₂a₂.` : `y = (${num(y[0], 2)}; ${num(y[1], 2)}): y·a₁ = ${num(dot(y, a1), 2)}, y·a₂ = ${num(dot(y, a2), 2)}, y·b = ${num(dot(y, b), 2)}.`,
      x ? L('b nằm trong nón: hệ (i) có nghiệm. Kéo b ra ngoài nón để thấy hướng tách.', 'b lies in the cone: system (i) is solvable. Drag b outside the cone to see the separating direction.')
        : L('b nằm ngoài nón: y tạo góc không tù với a₁ và a₂ nhưng góc tù với b. Hệ (ii) có nghiệm.', 'b lies outside the cone: y makes a non-obtuse angle with a₁ and a₂ but an obtuse angle with b. System (ii) is solvable.'));
    ui.conclude([[true, x ? L('(i) đúng, (ii) sai', '(i) holds, (ii) fails') : L('(ii) đúng, (i) sai', '(ii) holds, (i) fails'), '']]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Nón, b và hướng tách (kéo a₁, a₂, b)', en: 'The cone, b and the separating direction (drag a₁, a₂, b)' }, [280, 360], (g, w, H) => {
    const k = (w - 44) / Math.max(1, H - 32), P = frame(g, w, H, k > 1 ? { x: [-2.6 * k, 2.6 * k], y: [-2.6, 2.6], sx: 1, sy: 1 } : { x: [-2.6, 2.6], y: [-2.6 / k, 2.6 / k], sx: 1, sy: 1 });
    if (broken) {
      P.poly([[0, 0], [9, 0], [9, 9 * n]]);
      for (let j = 0; j <= n; j++) P.arrow('main', 0, 0, 2.2 / Math.hypot(1, j), 2.2 * j / Math.hypot(1, j));
      P.line('dash red', 0, 0, 0, 2.6); P.dot('hole red', 0, 1, 6);
      const y = [n / Math.hypot(1, n), -1 / Math.hypot(1, n)]; P.arrow('main red', 0, 0, 1.6 * y[0], 1.6 * y[1]); return;
    }
    const big = t => [9 * t[0] / Math.hypot(...t), 9 * t[1] / Math.hypot(...t)];
    if (Math.abs(a1[0] * a2[1] - a2[0] * a1[1]) > 1e-9) P.poly([[0, 0], big(a1), big([a1[0] + a2[0], a1[1] + a2[1]]), big(a2)]);
    P.arrow('main', 0, 0, ...a1); P.arrow('main', 0, 0, ...a2); P.text('m', ...a1, 'a₁', { dx: 6 }); P.text('m', ...a2, 'a₂', { dx: 6 });
    const x = weights(a1, a2, b), y = separator(a1, a2, b);
    if (x) { P.line('dash', 0, 0, x[0] * a1[0], x[0] * a1[1]); P.line('dash', x[0] * a1[0], x[0] * a1[1], b[0], b[1]); }
    else { const u = [y[0] / Math.hypot(...y), y[1] / Math.hypot(...y)]; P.line('main', -9 * u[1], 9 * u[0], 9 * u[1], -9 * u[0]); P.arrow('main', 0, 0, 1.4 * u[0], 1.4 * u[1]); P.text('m', 1.4 * u[0], 1.4 * u[1], 'y', { dx: 6 }); }
    P.dot('dot', ...b, 6); P.text('m', ...b, 'b', { dx: 8 });
  });
  ui.drag(svg, (x, y, first) => {
    if (broken) return;
    const p = [x, y];
    if (first) { const d = [a1, a2, b].map(q => Math.hypot(q[0] - x, q[1] - y)); pick = d.indexOf(Math.min(...d)); }
    if (pick === 0) a1 = p; else if (pick === 1) a2 = p; else b = p;
  });
  ui.plot(ui.column(), { vi: 'Khe tách tốt nhất khi có n + 1 sinh tử (1, k)', en: 'Best separating margin with n + 1 generators (1, k)' }, [200, 340], (g, w, H) => {
    const P = frame(g, w, H, { x: [0, 13], y: [0, 0.8], sx: 2, sy: 0.2, xl: 'n' });
    const m = broken ? n : 12, pts = Array.from({ length: m }, (_, i) => [i + 1, margin(i + 1)]);
    P.curve(broken ? 'main red' : 'faint', pts); pts.forEach(p => P.dot(broken ? 'dot red' : 'hole', ...p, 3));
  });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
