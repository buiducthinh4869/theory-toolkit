// Cầu tuyến tính ξ1 = 4 − b p1 + c p2, ξ2 = 4 − b p2 + d p1, không có hiệu ứng thu nhập. Tiền bù cộng dồn theo hai lối đi từ (1, 1) tới (1+T, 1+T).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['sym', 'nsd'];
export const coef = k => (k === 'sym' ? { b: 1, c: 0.5, d: -0.5 } : k ? { b: 1, c: 1.5, d: 1.5 } : { b: 1, c: 0.5, d: 0.5 });
export const xi = (k, p, q) => { const { b, c, d } = coef(k); return [4 - b * p + c * q, 4 - b * q + d * p]; };
const mid = (k, a, b, i) => xi(k, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)[i] * (b[i] - a[i]);   // ξ tuyến tính nên điểm giữa cho tích phân đúng
export const leg = (k, a, b) => mid(k, a, b, 0) + mid(k, a, b, 1);
export const paths = (k, T) => { const o = [1, 1], z = [1 + T, 1 + T], m = [1 + T, 1], n = [1, 1 + T]; return { first1: leg(k, o, m) + leg(k, m, z), first2: leg(k, o, n) + leg(k, n, z), line: leg(k, o, z) }; };
export const bend = k => { const { b, c, d } = coef(k); return -2 * b + c + d; };   // đạo hàm bậc hai của tiền bù theo hướng (1, 1)
export const mount = simple({
  labels: { sym: { vi: 'σ đối xứng', en: 'σ is symmetric' }, nsd: { vi: 'σ nửa xác định âm', en: 'σ is negative semidefinite' } },
  init: { T: 1 },
  sliders: [['T', { vi: 'Mức tăng của cả hai giá', en: 'Increase in both prices' }, s => L(`Hai giá cùng tăng từ 1 lên ${num(1 + s.T, 1)}`, `Both prices rise from 1 to ${num(1 + s.T, 1)}`), 0.2, 1.6, 0.1]],
  say(s) {
    const { first1, first2, line } = paths(s.k, s.T), same = Math.abs(first1 - first2) < 1e-9, cv = bend(s.k) <= 0, [a, b] = xi(s.k, 1, 1);
    return [L(`Tiền bù: tăng p₁ trước ${num(first1)}; tăng p₂ trước ${num(first2)}; giữ rổ cũ ${num((a + b) * s.T)}.`, `Compensation: p₁ first ${num(first1)}; p₂ first ${num(first2)}; keeping the old bundle ${num((a + b) * s.T)}.`),
      s.k === 'sym' ? L('Cùng điểm đầu, cùng điểm cuối, nhưng số tiền bù khác nhau. Không có hàm chi tiêu nào cho hai con số ở cùng một mức giá.', 'Same start and same end, but different compensation. No expenditure function takes two values at the same prices.') : s.k ? L('Hai lối đi khớp nhau, nhưng tiền bù cong lên trên đường giữ rổ cũ. Người này trả nhiều hơn mức cần để sống như cũ.', 'The two paths agree, but compensation bends above the cost of the old bundle. This person pays more than needed to live as before.') : L('Hai lối đi cho cùng một số tiền, và số đó thấp hơn chi phí giữ nguyên rổ cũ: đúng dáng của một hàm chi tiêu.', 'Both paths give the same amount, and it is below the cost of keeping the old bundle: the shape of an expenditure function.'),
      [[same, L('Tiền bù không phụ thuộc lối đi: có e(p)', 'Compensation is path independent: e(p) exists'), L('Tiền bù phụ thuộc lối đi: không có e(p)', 'Compensation depends on the path: no e(p)')], [cv, L('Tiền bù lõm theo giá', 'Compensation is concave in prices'), L('Tiền bù lồi theo giá: không phải chi phí nhỏ nhất', 'Compensation is convex in prices: not a minimum cost')], [same && cv, L('Có sở thích sinh ra cầu này', 'Some preference generates this demand'), L('Không sở thích nào sinh ra cầu này', 'No preference generates this demand')]]];
  },
  plots: [[{ vi: 'Hai lối đi trong mặt phẳng giá', en: 'Two paths in the price plane' }, (s, F) => {
    const P = F({ x: [0.7, 2.9], y: [0.7, 2.9], sx: 0.5, sy: 0.5, xl: 'p₁', yl: 'p₂' }), e = 1 + s.T, { first1, first2 } = paths(s.k, s.T), bad = s.k === 'sym';
    P.arrow('main', 1, 1, e, 1); P.arrow('main', e, 1, e, e); P.arrow(bad ? 'main red' : 'dash', 1, 1, 1, e); P.arrow(bad ? 'main red' : 'dash', 1, e, e, e);
    P.dot('hole', 1, 1, 5); P.dot('dot', e, e, 5); P.text('', (1 + e) / 2, 1, num(first1), { anchor: 'middle', dy: 18 }); P.text('', (1 + e) / 2, e, num(first2), { anchor: 'middle', dy: -9 });
  }], [{ vi: 'Tiền bù khi hai giá cùng tăng (đứt: giữ rổ cũ)', en: 'Compensation as both prices rise (dashed: old bundle)' }, (s, F) => {
    const P = F({ x: [0, 1.65], y: [0, 16], sx: 0.5, sy: 5, xl: 'T', yl: '' }), X = range(0, 1.6, 80), [a, b] = xi(s.k, 1, 1);
    P.line('dash', 0, 0, 1.6, 1.6 * (a + b));
    if (s.k === 'sym') { P.curve('main', X.map(t => [t, paths(s.k, t).first1])); P.curve('main red', X.map(t => [t, paths(s.k, t).first2])); P.dot('dot red', s.T, paths(s.k, s.T).first2); } else P.curve(s.k ? 'main red' : 'main', X.map(t => [t, paths(s.k, t).line]));
    P.dot('dot', s.T, paths(s.k, s.T).first1);
  }]],
});
