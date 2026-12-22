// Tập ngân sách, rổ được chọn và đường cầu theo p1 (p2 = 1). Phá: có điểm bão hòa; sở thích cực đoan.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['lns', 'quasi'];
export const u = (k, x, y) => (k === 'lns' ? -((x - 2) ** 2) - (y - 2) ** 2 : k ? x * x + y * y : Math.sqrt(x * y));
// Các rổ tối ưu
export function demand(k, p, w) {
  if (k === 'quasi') return Math.abs(p - 1) < 1e-9 ? [[w / p, 0], [0, w]] : p < 1 ? [[w / p, 0]] : [[0, w]];
  if (k === 'lns') { if (2 * p + 2 <= w) return [[2, 2]]; const t = (2 * p + 2 - w) / (p * p + 1), x = 2 - t * p, y = 2 - t; return [x < 0 ? [0, w] : y < 0 ? [w / p, 0] : [x, y]]; }
  return [[w / (2 * p), w / 2]];
}
const level = (k, c, X) => (k === 'lns' ? null : k ? X.filter(x => x * x <= c).map(x => [x, Math.sqrt(c - x * x)]) : X.filter(x => x > 0.02).map(x => [x, c * c / x]));
export const mount = simple({
  labels: { lns: { vi: 'Không bão hòa địa phương', en: 'Local nonsatiation' }, quasi: { vi: 'Tựa lõm chặt', en: 'Strict quasiconcavity' } },
  init: { p: 1, w: 4 }, broken: { lns: { w: 6 }, quasi: { p: 1, w: 3 } },
  sliders: [['p', { vi: 'Giá p₁', en: 'Price p₁' }, s => `p₁ = ${num(s.p, 2)}`, 0.5, 2, 0.05], ['w', { vi: 'Thu nhập w', en: 'Income w' }, s => `w = ${num(s.w, 1)}`, 2, 6, 0.5]],
  say(s) {
    const D = demand(s.k, s.p, s.w), cost = s.p * D[0][0] + D[0][1], full = cost > s.w - 1e-9;
    return [`x = ${D.map(d => `(${num(d[0])}; ${num(d[1])})`).join(L(' và ', ' and '))}, p·x = ${num(cost)}, w = ${num(s.w, 1)}.`,
      s.k === 'lns' ? L('Rổ (2; 2) là tốt nhất trong mọi rổ. Khi nó mua được, phần tiền còn lại không có giá trị gì.', 'The bundle (2, 2) is the best of all. Once it is affordable, the remaining money has no value.') : s.k ? L('Đường bàng quan cong ra ngoài, nên nghiệm luôn nằm ở một đầu mút. Tại p₁ = 1 cả hai đầu mút cùng tốt, và điểm giữa thì kém hơn.', 'Indifference curves bend outward, so the solution is always an endpoint. At p₁ = 1 both endpoints tie and the midpoint is worse.') : L('Đường bàng quan chạm đường ngân sách tại đúng một điểm. Điểm đó trượt liên tục khi giá đổi.', 'The indifference curve touches the budget line at exactly one point. That point slides continuously as the price changes.'),
      [[full, L('Tiêu hết thu nhập: p·x = w', 'All income is spent: p·x = w'), L('Còn tiền thừa: p·x < w', 'Money is left over: p·x < w')], [D.length === 1, L('Nghiệm duy nhất', 'Unique solution'), L('Hai nghiệm cùng lúc', 'Two solutions at once')], [s.k !== 'quasi', L('Cầu liên tục theo giá', 'Demand is continuous in price'), L('Cầu nhảy tại p₁ = 1', 'Demand jumps at p₁ = 1')]]];
  },
  plots: [[{ vi: 'Tập ngân sách và rổ được chọn', en: 'Budget set and chosen bundle' }, (s, F) => {
    const R = s.k === 'quasi' ? 12.5 : 6.3, P = F({ x: [0, s.k === 'quasi' ? 13.5 : R], y: [0, 6.3], sx: s.k === 'quasi' ? 3 : 1, sy: 1, xl: 'x₁', yl: 'x₂' }), D = demand(s.k, s.p, s.w), c = s.k ? '' : u(null, ...D[0]);
    P.poly([[0, 0], [s.w / s.p, 0], [0, s.w]]); P.line('main', 0, s.w, s.w / s.p, 0);
    if (s.k === 'lns') { const r = Math.max(0.6, Math.sqrt(-u('lns', ...D[0]))); for (const q of [r, r + 0.7]) P.curve('faint', range(0, 2 * Math.PI, 60).map(t => [2 + q * Math.cos(t), 2 + q * Math.sin(t)])); P.dot('hole', 2, 2, 9); } else if (s.k) P.curve('dash', level('quasi', D[0][0] ** 2 + D[0][1] ** 2, range(0, R, 800))); else P.curve('dash', level(null, c, range(0, 6.3, 200)));
    D.forEach(d => P.dot(s.k ? 'dot red' : 'dot', ...d));
  }], [{ vi: 'Cầu hàng 1 theo giá p₁', en: 'Demand for good 1 against p₁' }, (s, F) => {
    const P = F({ x: [0.4, 2.1], y: [0, s.k === 'quasi' ? 12.5 : 8], sx: 0.5, sy: 2, xl: 'p₁', yl: 'x₁' }), line = (a, b) => range(a, b, 120).map(p => [p, demand(s.k, p, s.w)[0][0]]);
    if (s.k === 'quasi') { P.curve('main red', line(0.4, 0.9999)); P.curve('main red', line(1.0001, 2.1)); P.line('dash', 1, 0, 1, s.w); } else P.curve(s.k ? 'main red' : 'main', line(0.4, 2.1));
    demand(s.k, s.p, s.w).forEach(d => P.dot(s.k ? 'dot red' : 'dot', s.p, d[0]));
  }]],
});
