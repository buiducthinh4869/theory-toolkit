// (a) Brouwer một chiều: f gấp khúc qua 5 điểm kéo được. (b) Matching pennies: best response và cân bằng.
import { L, frame, num, shell, short } from '../core/vizkit.js';

export const CONDITIONS = ['cont', 'compact', 'domain', 'values'];
export const XS = [0, 0.25, 0.5, 0.75, 1];
const GAP = 0.08;

// Các khúc [[x,y],[x,y]] của đồ thị f. Khi phá liên tục: nửa trái nằm trên đường 45°, nửa phải nằm dưới.
export function pieces(ys, jump = false) {
  const link = pts => pts.slice(1).map((p, i) => [pts[i], p]);
  if (!jump) return link(XS.map((x, i) => [x, ys[i]]));
  const up = i => [XS[i], Math.max(ys[i], XS[i] + GAP)], down = i => [XS[i], Math.min(ys[i], XS[i] - GAP)];
  return [...link([0, 1, 2].map(up)), ...link([2, 3, 4].map(down))];
}
// Mọi nghiệm của f(x) = x, tính chính xác trên từng khúc. Đầu trái của khúc bắt đầu sau bước nhảy không thuộc đồ thị.
export function fixedPoints(segs) {
  const out = [];
  for (const [[a, ya], [b, yb]] of segs) {
    const u = ya - a, v = yb - b;
    if (u === 0 && v === 0) out.push(a, b);
    else if (u * v <= 0) out.push(a + (b - a) * u / (u - v));
  }
  return [...new Set(out.map(x => Math.round(x * 1e9) / 1e9))];
}
export const escape = x => (1 + x) / 2;                       // [0,1) → [0,1), chỉ bất động tại x = 1

// Best response: tập các đoạn [lo,hi]. mode: 'mixed' | 'domain' (chỉ chiến lược thuần) | 'values' (bỏ phần trộn khi bàng quan)
const step = (z, up, mode) => (Math.abs(z - 0.5) < 1e-12 ? (mode === 'values' ? [[0, 0], [1, 1]] : [[0, 1]]) : [(z > 0.5) === up ? [1, 1] : [0, 0]]);
export const br1 = (q, mode) => step(q, true, mode);          // người 1 muốn trùng
export const br2 = (p, mode) => step(p, false, mode);         // người 2 muốn khác
const has = (sets, v) => sets.some(([a, b]) => v >= a && v <= b);
export const isNash = (p, q, mode = 'mixed') => (mode !== 'domain' || [p, q].every(v => v === 0 || v === 1)) && has(br1(q, mode), p) && has(br2(p, mode), q);

export function mount(container, { onConditionChange } = {}) {
  let ys = [0.35, 0.8, 0.3, 0.45, 0.7], q = 0.3, held = 0;
  const ui = shell(container, {
    labels: { cont: { vi: 'Liên tục (đồ thị đóng)', en: 'Continuous (closed graph)' }, compact: { vi: 'Miền compact', en: 'Compact domain' }, domain: { vi: 'Miền lồi', en: 'Convex domain' }, values: { vi: 'Giá trị lồi', en: 'Convex values' } }, onConditionChange,
    change() { ui.draw(); },
  });
  const game = () => ui.broken === 'domain' || ui.broken === 'values';
  const roots = () => fixedPoints(pieces(ys, ui.broken === 'cont'));
  ui.onDraw(() => {
    const b = ui.broken, r = roots();
    const left = b === 'compact' ? L('f(x) = (1 + x)/2 trên [0, 1).', 'f(x) = (1 + x)/2 on [0, 1).') : `${L(`f có ${r.length} điểm bất động`, `f has ${r.length} fixed point${r.length === 1 ? '' : 's'}`)}${r.length ? `: ${r.map(v => short(v)).join('; ')}` : ''}.`;
    const right = game() ? L('Trò chơi không còn cân bằng.', 'The game has no equilibrium.') : L('Cân bằng: p = q = 1/2.', 'Equilibrium: p = q = 1/2.');
    ui.text(`${left} ${right}`, {
      null: L('Kéo các điểm trên hình trái. Đường liên tục đi từ cạnh trái sang cạnh phải của hình vuông luôn cắt đường 45°. Ở hình phải, hai best response cắt nhau tại chiến lược trộn (1/2, 1/2).', 'Drag the points in the left figure. A continuous curve from the left side to the right side of the square always meets the 45° line. In the right figure the two best responses meet at the mixed profile (1/2, 1/2).'),
      cont: L('Đường cong nhảy qua đường 45° tại x = 1/2 mà không chạm nó. Kéo các điểm: mỗi nửa vẫn ở về một phía. Với correspondence, điều kiện tương ứng là đồ thị đóng.', 'The curve jumps across the 45° line at x = 1/2 without touching it. Drag the points: each half stays on its own side. For a correspondence the matching condition is a closed graph.'),
      compact: L('Miền thiếu điểm x = 1. f đẩy mọi điểm đi nửa quãng đường còn lại tới 1. Điểm bất động duy nhất có thể có là 1, và nó nằm ngoài miền.', 'The domain lacks the point x = 1. f moves every point half of the remaining way to 1. The only possible fixed point is 1, and it lies outside the domain.'),
      domain: L('Chỉ cho phép chiến lược thuần. Miền còn bốn điểm rời nhau, không lồi. Mỗi best response vẫn có đúng một phần tử, nên giá trị vẫn lồi. Các mũi tên chạy vòng: luôn có người muốn đổi.', 'Only pure strategies are allowed. The domain is four isolated points, which is not convex. Each best response still has exactly one element, so values are convex. The arrows go round: some player always wants to change.'),
      values: L('Miền vẫn là [0, 1], nhưng khi bàng quan người chơi chỉ được chọn 0 hoặc 1. Tập {0, 1} không lồi. Hai đồ thị lướt qua nhau mà không cắt.', 'Each strategy still lies in [0, 1], but an indifferent player may only choose 0 or 1. The set {0, 1} is not convex. The two graphs pass each other without meeting.'),
    }[b]);
    ui.conclude([
      [b !== 'cont' && b !== 'compact', L('Brouwer: f có điểm bất động', 'Brouwer: f has a fixed point'), L('f không có điểm bất động', 'f has no fixed point')],
      [!game(), L('Kakutani: trò chơi có cân bằng Nash', 'Kakutani: the game has a Nash equilibrium'), L('Không có cân bằng Nash', 'There is no Nash equilibrium')],
    ]);
  });
  const svg = ui.plot(ui.column(), { vi: 'Brouwer: f có cắt đường 45° không?', en: 'Brouwer: does f meet the 45° line?' }, [270, 400], (g, w, H) => {
    const P = frame(g, w, H, { x: [-0.05, 1.05], y: [-0.05, 1.05], sx: 0.5, sy: 0.5, xl: 'x', yl: 'f(x)' });
    P.line('dash', 0, 0, 1, 1);
    if (ui.broken === 'compact') {
      P.line('main', 0, 0.5, 1, 1); P.dot('dot', 0, 0.5); P.dot('hole red', 1, 1, 7); P.text('red', 1, 1, L('x = 1 không thuộc miền', 'x = 1 is not in the domain'), { anchor: 'end', dx: -14, dy: 6 });
      return;
    }
    const jump = ui.broken === 'cont', segs = pieces(ys, jump);
    for (const [a, b] of segs) P.line('main', ...a, ...b);
    if (jump) { const a = segs[1][1], b = segs[2][0]; P.line('dash red', ...a, ...b); P.dot('dot red', ...a, 8); P.dot('hole red', ...b, 7); }
    segs.forEach(([a, b], i) => { if (i === 0) P.dot('hole', ...a, 9); if (!(jump && i === 1)) P.dot('hole', ...b, 9); });
    for (const r of roots()) P.dot('dot', r, r, 6);
  });
  ui.drag(svg, (x, y, first) => {
    if (ui.broken === 'compact') return;
    if (first) held = XS.reduce((best, v, i) => (Math.abs(v - x) < Math.abs(XS[best] - x) ? i : best), 0);
    ys = ys.map((v, i) => (i === held ? Math.max(0, Math.min(1, Math.round(y * 100) / 100)) : v));
  }, true);
  ui.plot(ui.column(), { vi: 'Matching pennies: hai best response', en: 'Matching pennies: the two best responses' }, [270, 400], (g, w, H) => {
    const P = frame(g, w, H, { x: [-0.05, 1.05], y: [-0.05, 1.05], sx: 0.5, sy: 0.5, xl: 'p', yl: 'q' }), b = ui.broken;
    if (b === 'domain') {
      for (const [p, v] of [[0, 0], [0, 1], [1, 0], [1, 1]]) P.dot('dot red', p, v, 7);
      P.arrow('faint', 1, 0.92, 1, 0.08); P.arrow('faint', 0.92, 0, 0.08, 0); P.arrow('faint', 0, 0.08, 0, 0.92); P.arrow('faint', 0.08, 1, 0.92, 1);
      P.text('', 0.5, 0.5, L('Ai cũng có lúc muốn đổi', 'Some player always deviates'), { anchor: 'middle' });
      return;
    }
    P.line('main', 0, 0, 0, 0.5); P.line('main', 1, 0.5, 1, 1);
    P.line('faint thin2', 0, 1, 0.5, 1); P.line('faint thin2', 0.5, 0, 1, 0);
    if (b === 'values') for (const [p, v] of [[0, 0.5], [1, 0.5], [0.5, 0], [0.5, 1]]) P.dot('dot red', p, v, 6);
    else { P.line('main', 0, 0.5, 1, 0.5); P.line('faint thin2', 0.5, 0, 0.5, 1); P.dot('dot', 0.5, 0.5, 7); }
    P.text('m', 1, 0.75, 'BR₁(q)', { anchor: 'end', dx: -8 }); P.text('m', 0.25, 1, 'BR₂(p)', { anchor: 'middle', dy: 22 });
    P.line('dash', -0.05, q, 1.05, q);
    for (const [a, c] of br1(q, b ?? 'mixed')) { if (c > a) P.line('main thick', a, q, c, q); else P.dot('hole', a, q, 7); }
  });
  ui.slider({ id: 'q', name: { vi: 'Xác suất q người 2 ra ngửa', en: 'Probability q that player 2 shows heads' }, text: () => `q = ${num(q)}`, get: () => q, set: v => { q = v; }, bounds: () => [0, 1, 0.05], hidden: () => ui.broken === 'domain' });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
