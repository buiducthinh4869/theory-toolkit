// Một đầu vào giá 1, đầu ra giá p. Mặc định q = √z; phá: q = z²/4 với giới hạn quy mô K, cho K tăng.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['finite'];
export const f = (k, z) => (k ? z * z / 4 : Math.sqrt(z));
export const input = (k, p, K = Infinity) => (k ? (p * K / 4 >= 1 ? K : 0) : p * p / 4);
export const profit = (k, p, K) => { const z = input(k, p, K); return p * f(k, z) - z; };
export const mount = simple({
  labels: { finite: { vi: 'Lợi nhuận bị chặn', en: 'Profit is bounded' } }, init: { p: 2, K: 3 }, broken: { finite: { p: 2 } },
  sliders: [['p', { vi: 'Giá đầu ra p', en: 'Output price p' }, s => `p = ${num(s.p, 2)}`, 0.5, 3.5, 0.05], ['K', { vi: 'Giới hạn quy mô K', en: 'Scale limit K' }, s => L(`Đầu vào tối đa K = ${num(s.K, 1)}`, `Largest input K = ${num(s.K, 1)}`), 1, 4, 0.1, s => !s.k]],
  say(s) {
    const z = input(s.k, s.p, s.K), q = f(s.k, z), v = profit(s.k, s.p, s.K);
    return [`z = ${num(z)}, q = ${num(q)}, π = ${num(v)}.` + (s.k ? ` ${L('Nếu K gấp mười', 'With K ten times larger')}: π = ${num(profit(s.k, s.p, 10 * s.K), 1)}.` : ''),
      s.k ? L('Đầu vào gấp đôi thì đầu ra gấp bốn. Với mọi giới hạn K, doanh nghiệp hoặc không làm gì, hoặc chạy hết quy mô. Nới K thì lãi tăng không giới hạn.', 'Twice the input gives four times the output. For every limit K the firm does nothing or runs at full scale. Relaxing K raises profit without bound.') : L('Đường đẳng lợi nhuận chạm công nghệ tại kế hoạch tối ưu. Giữ nguyên kế hoạch đó khi giá đổi, lợi nhuận đi theo đường nét đứt, không bao giờ nằm trên π.', 'The isoprofit line touches the technology at the optimal plan. If that plan is kept as the price changes, profit follows the dashed line, never above π.'),
      [[!s.k, L('Có kế hoạch tối ưu ở mọi giá', 'An optimal plan exists at every price'), L('Không có kế hoạch tối ưu khi bỏ giới hạn K', 'No optimal plan without the limit K')], [!s.k, L('Độ dốc của π là lượng cung', 'The slope of π is supply'), L('π = ∞ khi bỏ giới hạn K, không có độ dốc', 'π = ∞ without the limit K, so there is no slope')]]];
  },
  plots: [[{ vi: 'Công nghệ và đường đẳng lợi nhuận', en: 'Technology and the isoprofit line' }, (s, F) => {
    const P = F({ x: [0, 4.2], y: [0, 4.2], sx: 1, sy: 1, xl: 'z', yl: 'q' }), z = input(s.k, s.p, s.K), v = profit(s.k, s.p, s.K), X = range(0, 4.2, 200);
    P.poly([[0, 0], ...X.map(a => [a, f(s.k, a)]), [4.2, 0]]); P.curve(s.k ? 'main red' : 'main', X.map(a => [a, f(s.k, a)])); P.line('dash', 0, v / s.p, 4.2, (v + 4.2) / s.p); if (s.k) P.line('faint', s.K, 0, s.K, 4.2);
    P.dot(s.k ? 'dot red' : 'dot', z, f(s.k, z));
  }], [{ vi: 'Lợi nhuận theo giá đầu ra (đứt: giữ kế hoạch)', en: 'Profit against the output price (dashed: plan kept)' }, (s, F) => {
    const P = F({ x: [0, 3.6], y: [-2, 10.5], sx: 1, sy: 2, xl: 'p', yl: 'π' }), z = input(s.k, s.p, s.K), q = f(s.k, z), X = range(0, 3.6, 180);
    if (s.k) [s.K / 2, s.K * 1.5].forEach(K => P.curve('faint', X.map(p => [p, profit(s.k, p, K)])));
    P.line('dash', 0, -z, 3.6, 3.6 * q - z); P.curve(s.k ? 'main red' : 'main', X.map(p => [p, profit(s.k, p, s.K)])); P.dot(s.k ? 'dot red' : 'dot', s.p, profit(s.k, s.p, s.K));
  }]],
});
