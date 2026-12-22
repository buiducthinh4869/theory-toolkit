// v theo p1 (p2 = 1) với tiếp tuyến, và cầu đọc từ Roy so với cầu trực tiếp. Phá: bão hòa; điểm gãy.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['lns', 'diff'];
export const v = (k, p, w) => (k === 'diff' ? w / Math.min(p, 1) : k ? Math.min(1, w / (2 * Math.sqrt(p))) : w / (2 * Math.sqrt(p)));
// Khoảng các lượng x1 tối ưu [thấp, cao]
export function demand(k, p, w) {
  if (k === 'diff') return Math.abs(p - 1) < 1e-9 ? [0, w] : p < 1 ? [w / p, w / p] : [0, 0];
  if (k && w * w > 4 * p) { const d = Math.sqrt(w * w - 4 * p); return [(w - d) / (2 * p), (w + d) / (2 * p)]; }   // p x + 1/x ≤ w
  return [w / (2 * p), w / (2 * p)];
}
const D = 1e-5, dp = (k, p, w, s) => (v(k, p + s * D, w) - v(k, p, w)) / (s * D);
export const roy = (k, p, w) => { const vl = (v(k, p, w) - v(k, p, w - D)) / D, vw = (v(k, p, w + D) - v(k, p, w)) / D; if (Math.abs(vl - vw) > 1e-3) return null; const a = -dp(k, p, w, -1), b = -dp(k, p, w, 1); return Math.abs(vw) < 1e-9 ? null : [b / vw, a / vw]; };
export const mount = simple({
  labels: { lns: { vi: 'Không bão hòa địa phương', en: 'Local nonsatiation' }, diff: { vi: 'v khả vi', en: 'v is differentiable' } },
  init: { p: 1, w: 3 },
  sliders: [['p', { vi: 'Giá p₁', en: 'Price p₁' }, s => `p₁ = ${num(s.p, 2)}`, 0.5, 2, 0.05], ['w', { vi: 'Thu nhập w', en: 'Income w' }, s => `w = ${num(s.w, 1)}`, 1.5, 4, 0.5]],
  say(s) {
    const r = roy(s.k, s.p, s.w), [a, b] = demand(s.k, s.p, s.w), one = b - a < 1e-9, same = r && Math.abs(r[0] - r[1]) < 0.01;
    return [`v = ${num(v(s.k, s.p, s.w), 3)}. ${L('Cầu trực tiếp', 'Direct demand')}: ${one ? num(a, 3) : `[${num(a, 2)}; ${num(b, 2)}]`}. Roy: ${!r ? L('không xác định', 'undefined') : same ? num(r[1], 3) : L(`độ dốc trái cho ${num(r[1], 2)}, phải cho ${num(r[0], 2)}`, `left slope gives ${num(r[1], 2)}, right slope ${num(r[0], 2)}`)}.`,
      s.k === 'lns' ? L('Mức sống bị chặn ở 1. Khi đã đạt mức đó, thêm tiền hay đổi giá chút ít không thay đổi v, nên v không còn nói gì về lượng mua.', 'Utility is capped at 1. Once the cap is reached, a little more money or a small price change leaves v unchanged, so v says nothing about quantities.') : s.k ? L('Hai hàng thay thế hoàn hảo. Tại p₁ = 1, mọi cách chia tiền đều tối ưu, và v gãy: mỗi đầu của tập cầu ứng với một độ dốc.', 'The goods are perfect substitutes. At p₁ = 1 every split is optimal and v has a kink: each end of the demand set matches one slope.') : L('Độ dốc của v theo giá, chia cho giá trị của một đồng thu nhập, đổi dấu, đúng bằng lượng mua.', 'Minus the slope of v in the price, divided by the value of one unit of income, equals the quantity bought.'),
      [[!!r, L('v tăng ngặt theo thu nhập ở gần (p, w)', 'v is strictly increasing in income near (p, w)'), L('v không đổi khi thu nhập tăng', 'v does not rise with income')], [!!r && same && one, L('Roy cho đúng lượng cầu', 'Roy gives the exact demand'), L('Roy không xác định được cầu', 'Roy does not pin down demand')]]];
  },
  plots: [[{ vi: 'v(p₁) và độ dốc tại giá đang chọn', en: 'v(p₁) and its slope at the chosen price' }, (s, F) => {
    const top = s.k === 'diff' ? 8 : s.k ? 1.5 : 3, P = F({ x: [0.4, 2.1], y: [0, top], sx: 0.5, sy: s.k === 'diff' ? 2 : 0.5, xl: 'p₁', yl: 'v' }), y = v(s.k, s.p, s.w);
    P.curve(s.k ? 'main red' : 'main', range(0.4, 2.1, 340).map(p => [p, v(s.k, p, s.w)]));
    const l = dp(s.k, s.p, s.w, -1), r = dp(s.k, s.p, s.w, 1); P.line('dash', s.p - 0.5, y - 0.5 * l, s.p + 0.5, y + 0.5 * l); if (Math.abs(l - r) > 0.01) P.line('dash', s.p - 0.5, y - 0.5 * r, s.p + 0.5, y + 0.5 * r);
    P.dot(s.k ? 'dot red' : 'dot', s.p, y);
  }], [{ vi: 'Cầu hàng 1 theo p₁ (vùng tô: nhiều nghiệm)', en: 'Demand for good 1 against p₁ (shaded: many solutions)' }, (s, F) => {
    const P = F({ x: [0.4, 2.1], y: [0, 8], sx: 0.5, sy: 2, xl: 'p₁', yl: 'x₁' }), X = range(0.4, 2.1, 340), cls = s.k ? 'main red' : 'main', [a, b] = demand(s.k, s.p, s.w);
    if (s.k === 'diff') { P.curve(cls, X.filter(p => p < 1).map(p => [p, s.w / p])); P.line(cls, 1, s.w, 1, 0); P.line(cls, 1, 0, 2.1, 0); } else { if (s.k) P.poly([...X.map(p => [p, demand('lns', p, s.w)[0]]), ...X.slice().reverse().map(p => [p, demand('lns', p, s.w)[1]])]); P.curve(cls, X.map(p => [p, demand(s.k, p, s.w)[0]])); if (s.k) P.curve(cls, X.map(p => [p, demand('lns', p, s.w)[1]])); }
    if (b - a > 1e-9) P.line('dash', s.p, a, s.p, b); P.dot(s.k ? 'dot red' : 'dot', s.p, a); if (b - a > 1e-9) P.dot('dot red', s.p, b);
  }]],
});
