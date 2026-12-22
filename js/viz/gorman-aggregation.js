// Hai hộ, p = (1, 1). Mặc định Stone–Geary cùng độ dốc 1/2; phá: Cobb–Douglas 1/4 và 3/4; hoặc ln x1 + x2 với nghiệm góc.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['slope', 'interior'];
export const total = k => (k === 'interior' ? 4 : 8);
// Cầu hàng 1 của hộ i ∈ {0, 1} với thu nhập w
export const engel = (k, i, w) => (k === 'slope' ? (i ? 0.75 : 0.25) * w : k ? Math.min(w, 1) : i ? (w - 1) / 2 : 1 + (w - 1) / 2);
export const aggregate = (k, share) => { const W = total(k); return engel(k, 0, share * W) + engel(k, 1, (1 - share) * W); };
const S = range(0.15, 0.85, 70);
export const mount = simple({
  labels: { slope: { vi: 'Đường Engel song song', en: 'Parallel Engel curves' }, interior: { vi: 'Thu nhập trong miền Gorman', en: 'Incomes in the Gorman region' } },
  init: { s: 0.5 }, broken: { slope: { s: 0.75 }, interior: { s: 0.85 } },
  sliders: [['s', { vi: 'Phần thu nhập của hộ A', en: 'Income share of household A' }, s => L(`Hộ A nhận ${num(100 * s.s, 0)}% tổng thu nhập`, `Household A receives ${num(100 * s.s, 0)}% of total income`), 0.15, 0.85, 0.05]],
  say(s) {
    const W = total(s.k), a = s.s * W, x = aggregate(s.k, s.s), v = S.map(q => aggregate(s.k, q)), flat = Math.max(...v) - Math.min(...v) < 1e-9;
    return [L(`Thu nhập (${num(a)}; ${num(W - a)}), cầu hàng 1 (${num(engel(s.k, 0, a))}; ${num(engel(s.k, 1, W - a))}), tổng ${num(x)}.`, `Incomes (${num(a)}, ${num(W - a)}), demand for good 1 (${num(engel(s.k, 0, a))}, ${num(engel(s.k, 1, W - a))}), total ${num(x)}.`),
      s.k === 'slope' ? L('Hộ A chi 1/4 đồng thêm cho hàng 1, hộ B chi 3/4. Chuyển một đồng từ B sang A làm tổng cầu giảm 0,5.', 'Household A spends 1/4 of an extra unit of income on good 1, household B 3/4. Moving one unit from B to A lowers the total by 0.5.') : s.k ? L('Hai hộ giống hệt nhau, nhưng dưới thu nhập 1 đường Engel dốc hơn. Khi một hộ rơi xuống đó, tổng cầu giảm.', 'The households are identical, but below income 1 the Engel curve is steeper. When one household falls there, the total declines.') : L('Hai hộ có nhu cầu cơ bản khác nhau nhưng cùng chi nửa đồng cuối cho hàng 1. Phần một hộ bớt mua đúng bằng phần hộ kia mua thêm.', 'The households have different basic needs but both spend half of the marginal unit on good 1. What one stops buying, the other adds.'),
      [[flat, L('Tổng cầu chỉ phụ thuộc tổng thu nhập', 'Aggregate demand depends only on total income'), L('Tổng cầu phụ thuộc phân phối thu nhập', 'Aggregate demand depends on the distribution')], [flat, L('Có hộ đại diện cho mọi cách chia', 'One representative household for every split'), L('Không có hộ đại diện chung cho mọi cách chia', 'No representative household common to all splits')]]];
  },
  plots: [[{ vi: 'Đường Engel của hai hộ', en: 'Engel curves of the two households' }, (s, F) => {
    const W = total(s.k), top = s.k === 'interior' ? 2 : 6, P = F({ x: [0, W], y: [0, top], sx: W / 4, sy: top / 4, xl: 'w', yl: 'x₁' }), a = s.s * W, lo = s.k ? 0 : 1;
    P.curve(s.k ? 'main red' : 'main', range(lo, W, 80).map(w => [w, engel(s.k, 0, w)])); if (s.k !== 'interior') P.curve('dash', range(lo, W, 80).map(w => [w, engel(s.k, 1, w)]));
    P.dot('dot', a, engel(s.k, 0, a)); P.dot('hole', W - a, engel(s.k, 1, W - a)); P.text('', a, engel(s.k, 0, a), 'A', { dy: -10, anchor: 'middle' }); P.text('', W - a, engel(s.k, 1, W - a), 'B', { dy: 20, anchor: 'middle' });
  }], [{ vi: 'Tổng cầu hàng 1 theo phần của hộ A', en: 'Aggregate demand for good 1 against the share of A' }, (s, F) => {
    const top = s.k === 'interior' ? 3 : 6, P = F({ x: [0, 1], y: [0, top], sx: 0.25, sy: top / 3, xl: 's', yl: 'X₁' });
    P.curve(s.k ? 'main red' : 'main', S.map(q => [q, aggregate(s.k, q)])); P.dot(s.k ? 'dot red' : 'dot', s.s, aggregate(s.k, s.s));
  }]],
});
