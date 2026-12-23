// Hai trạng thái xác suất 1/2, v = ln c. ω1 = (2 + d, 2 − d), ω2 = (2 − d, 2 + d − g). Tài sản: trái phiếu (1, 1) và tài sản thứ hai (1, b). Phá: b = 1.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['span'];
export const endow = (d, g) => [[2 + d, 2 - d], [2 - d, 2 + d - g]];
export function solve(d, g, b) {
  const [w1, w2] = endow(d, g), W = [w1[0] + w2[0], w1[1] + w2[1]], pi = [1 / W[0], 1 / W[1]];
  if (b === 1) return { W, x: [w1, w2], th: [0, 0], q: null };
  const k = (w1[0] / W[0] + w1[1] / W[1]) / 2, x = W.map(v => k * v), tau = x.map((v, i) => v - w1[i]), c = (tau[0] - tau[1]) / (1 - b);
  return { W, k, x: [x, W.map((v, i) => v - x[i])], th: [tau[0] - c, c], q: [pi[0] + pi[1], pi[0] + b * pi[1]] };
}
export const util = c => (Math.log(c[0]) + Math.log(c[1])) / 2;
export const mount = simple({
  labels: { span: { vi: 'Tài sản trải mọi trạng thái', en: 'Assets span the states' } }, init: { d: 1, g: 0.5, b: 0 }, broken: { span: {} },
  sliders: [['d', { vi: 'Rủi ro riêng', en: 'Individual risk' }, s => L(`Rủi ro riêng ${num(s.d, 1)}`, `Individual risk ${num(s.d, 1)}`), 0.1, 1.5, 0.1], ['g', { vi: 'Rủi ro chung', en: 'Aggregate risk' }, s => L(`Rủi ro chung ${num(s.g, 1)}`, `Aggregate risk ${num(s.g, 1)}`), 0, 1.5, 0.1], ['b', { vi: 'Tài sản 2 trả ở trạng thái 2', en: 'Payoff of asset 2 in state 2' }, s => L(`Tài sản 2 trả (1; ${num(s.b, 2)})`, `Asset 2 pays (1, ${num(s.b, 2)})`), 0, 0.95, 0.05, s => s.k]],
  say(s) {
    const r = solve(s.d, s.g, s.k ? 1 : s.b), c = solve(s.d, s.g, 0), v = i => num(util(r.x[i]), 3), lost = util(c.x[0]) > util(r.x[0]) + 1e-9 && util(c.x[1]) > util(r.x[1]) + 1e-9, share = r.x[0].map((x, i) => x / r.W[i]);
    return [L(`Người 1 tiêu dùng (${num(r.x[0][0], 2)}; ${num(r.x[0][1], 2)}). Lợi ích: ${v(0)} và ${v(1)}. Danh mục của người 1: trái phiếu ${num(r.th[0], 2)}, tài sản 2 ${num(r.th[1], 2)}.`, `Person 1 consumes (${num(r.x[0][0], 2)}, ${num(r.x[0][1], 2)}). Utilities: ${v(0)} and ${v(1)}. Person 1 holds ${num(r.th[0], 2)} bonds and ${num(r.th[1], 2)} of asset 2.`),
      s.k ? L('Hai tài sản trả giống hệt nhau, nên hạng chỉ bằng 1. Không danh mục nào chuyển được tiền từ trạng thái tốt sang trạng thái xấu. Mỗi người giữ nguyên rủi ro của mình.', 'The two assets pay exactly the same, so the rank is only 1. No portfolio moves money from the good state to the bad one. Each person keeps their own risk.') : L(`Mỗi người nhận một phần cố định của tổng hàng, người 1 là ${num(r.k * 100, 0)}%. Kéo tài sản 2 tới gần trái phiếu: tiêu dùng không đổi, nhưng danh mục cần có phình ra rất nhanh.`, `Each person gets a constant share of the total, ${num(r.k * 100, 0)}% for person 1. Move asset 2 close to the bond: consumption does not change, but the portfolio needed grows very fast.`),
      [[Math.abs(share[0] - share[1]) < 1e-9, L('Tiêu dùng chỉ phụ thuộc tổng hàng', 'Consumption depends only on the total'), L('Tiêu dùng đi theo rủi ro riêng', 'Consumption follows individual risk')], [!s.k || !lost, L('Phân bổ cân bằng hiệu quả', 'The equilibrium allocation is efficient'), L('Có phân bổ tốt hơn cho cả hai', 'Another allocation is better for both')]]];
  },
  plots: [[{ vi: 'Hộp Edgeworth theo trạng thái (vòng tròn: hàng tồn đầu)', en: 'Edgeworth box by state (ring: endowment)' }, (s, F) => {
    const r = solve(s.d, s.g, s.k ? 1 : s.b), P = F({ x: [0, 4.1], y: [0, 4.1], sx: 1, sy: 1, xl: L('trạng thái 1', 'state 1'), yl: L('trạng thái 2', 'state 2') }), [w1, w2] = endow(s.d, s.g), X = range(0.05, 3.95, 200), u1 = w1[0] * w1[1], u2 = w2[0] * w2[1];
    P.curve('faint', [[0, r.W[1]], [4, r.W[1]], [4, 0]]); P.line('faint', 0, 0, 4, r.W[1]); P.curve('dash', X.map(x => [x, u1 / x]).filter(([, y]) => y <= r.W[1])); P.curve('dash', X.map(x => [x, r.W[1] - u2 / (4 - x)]).filter(([, y]) => y >= 0));
    if (!s.k) P.line('main', w1[0], w1[1], r.x[0][0], r.x[0][1]); P.dot('hole', w1[0], w1[1], 6); P.dot(s.k ? 'dot red' : 'dot', r.x[0][0], r.x[0][1], 4);
  }], [{ vi: 'Danh mục của người 1 (liền: trái phiếu, đứt: tài sản 2)', en: 'Portfolio of person 1 (solid: bonds, dashed: asset 2)' }, (s, F) => {
    const P = F({ x: [0, 1], y: [-20, 20], sx: 0.25, sy: 10, xl: 'b' }), Bs = range(0, 0.995, 300); P.line('faint', 0, 0, 1, 0);
    for (const [j, c] of [[0, 'main'], [1, 'dash']]) P.curve(c, Bs.map(b => [b, solve(s.d, s.g, b).th[j]]).filter(([, y]) => Math.abs(y) <= 20));
    if (s.k) P.line('main red', 1, -20, 1, 20); else { const t = solve(s.d, s.g, s.b).th; P.dot('dot', s.b, t[0], 5); P.dot('hole', s.b, t[1], 5); }
  }]],
});
