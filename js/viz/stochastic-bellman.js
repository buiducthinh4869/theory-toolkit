// Brock–Mirman: k' = αβ z k^α. Phá β < 1: sai số giữa hai vòng lặp giá trị không co. Phá Markov: quy tắc theo zₜ bỏ mất thông tin.
import { L, num, range } from '../core/vizkit.js';
import { rng, simple } from '../core/simple.js';

export const CONDITIONS = ['beta', 'markov'];
const al = 0.35, Z = [0.8, 1.2];
export const policy = (k, z, b) => al * b * z * k ** al;
// Lặp giá trị trên lưới hai cú sốc; trả về sup|Vₙ − Vₙ₋₁|
export function vfi(b, q = 0.8, n = 30, N = 60) {
  const K = range(0.05, 0.45, N - 1); let V = [0, 1].map(() => K.map(() => 0)); const d = [];
  for (let t = 0; t < n; t++) { const W = [0, 1].map(i => K.map(k => { let m = -Infinity; const y = Z[i] * k ** al; K.forEach((kk, j) => { if (kk < y) m = Math.max(m, Math.log(y - kk) + b * (q * V[i][j] + (1 - q) * V[1 - i][j])); }); return m; })); d.push(Math.max(...[0, 1].flatMap(i => W[i].map((v, j) => Math.abs(v - V[i][j]))))); V = W; }
  return d;
}
// Đầu tư 0,5 hôm nay lấy z(t+1) = z(t−1): lãi trung bình mỗi kỳ của quy tắc theo z(t−1) và theo z(t)
export const lagged = b => ({ full: 0.5 * Math.max(0, b - 0.5), short: Math.max(0, 0.5 * b - 0.5) });
export const mount = simple({
  labels: { beta: { vi: 'β < 1', en: 'β < 1' }, markov: { vi: 'z là Markov', en: 'z is Markov' } }, init: { b: 0.9 }, broken: { beta: { b: 1.05 } },
  sliders: [['b', { vi: 'Hệ số chiết khấu β', en: 'Discount factor β' }, s => `β = ${num(s.b)}`, 0.6, 0.96, 0.02, s => s.k]],
  say(s) {
    const d = vfi(s.b), l = lagged(s.b);
    return [s.k === 'markov' ? L(`Lãi trung bình mỗi kỳ: dùng z(t−1) được ${num(l.full)}, chỉ dùng z(t) được ${num(l.short)}.`, `Average gain per period: ${num(l.full)} using z(t−1), ${num(l.short)} using only z(t).`) : `sup|V₃₀ − V₂₉| = ${num(d[29], 3)}. ${L('Tỷ số cuối', 'Last ratio')}: ${num(d[29] / d[28], 3)}.`,
      s.k === 'markov' ? L('Cú sốc ngày mai lặp lại cú sốc hôm qua. Trạng thái (x; z hôm nay) không chứa thông tin ấy, nên quy tắc theo trạng thái không tối ưu.', "Tomorrow's shock repeats yesterday's. The state (x, today's z) does not contain that information, so a rule based on it is not optimal.") : s.k ? L('Với β > 1 mỗi vòng lặp cộng thêm một lượng không giảm. Giá trị trôi mãi.', 'With β > 1 each iteration adds an amount that does not shrink. The value drifts forever.') : L('Sai số nhân với β mỗi vòng. Đường đi của vốn dao động theo cú sốc trong một khoảng cố định.', 'The error is multiplied by β each round. Capital fluctuates with the shocks inside a fixed interval.'),
      [[s.k !== 'beta', L('T là ánh xạ co', 'T is a contraction'), L('T không co', 'T is not a contraction')], ...(s.k === 'beta' ? [] : [[s.k !== 'markov', L('Quy tắc theo (x, z) là tối ưu', 'A rule in (x, z) is optimal'), L('Quy tắc theo (x, z) không đủ', 'A rule in (x, z) is not enough')]])]];
  },
  plots: [[{ vi: 'Đường đi của vốn dưới quy tắc tối ưu', en: 'Capital under the optimal rule' }, (s, F) => {
    const b = Math.min(s.b, 0.98), P = F({ x: [0, 60], y: [0, 0.35], sx: 20, sy: 0.1, xl: 't', yl: 'k' }), r = rng(8), kz = z => (al * b * z) ** (1 / (1 - al)); let k = 0.03, i = 0; const p = [[0, k]]; for (let t = 1; t <= 60; t++) { k = policy(k, Z[i], b); if (r() > 0.8) i = 1 - i; p.push([t, k]); }
    for (const z of Z) P.line('dash', 0, kz(z), 60, kz(z)); P.curve('main thin2', p);
  }], [{ vi: 'log₁₀ sup|Vₙ − Vₙ₋₁|', en: 'log₁₀ sup|Vₙ − Vₙ₋₁|' }, (s, F) => { const P = F({ x: [0, 30], y: [-6, 2], sx: 10, sy: 2, xl: 'n' }); P.curve(s.k === 'beta' ? 'main red' : 'main', vfi(s.b).map((v, n) => [n + 1, Math.max(-6, Math.log10(v))])); }]],
});
