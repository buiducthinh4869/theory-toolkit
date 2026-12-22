// Hai phân phối đều trên [mF − w, mF + w] và [0,4; 1,8]. Phá: hai hàm phân phối cắt nhau; u không đơn điệu.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['cross', 'incr'];
export const cdf = (x, m, w) => Math.max(0, Math.min(1, (x - m + w) / (2 * w)));
export const expect = (u, m, w) => { const n = 2000; let s = 0; for (let i = 0; i < n; i++) s += u(m - w + (i + 0.5) * 2 * w / n) / n; return s; };
export const U = { conc: x => Math.sqrt(x + 0.1), low: x => Math.min(x, 0.6), peak: x => -((x - 1) ** 2) };
export const G = [1.1, 0.7], pick = s => (s.k === 'incr' ? U.peak : s.k === 'cross' ? U.low : U.conc);
export const mount = simple({
  labels: { cross: { vi: 'F ≤ G tại mọi x', en: 'F ≤ G at every x' }, incr: { vi: 'u không giảm', en: 'u is nondecreasing' } }, init: { m: 1.5, w: 0.9 }, broken: { cross: { m: 1.3, w: 1.3 }, incr: { m: 2, w: 0.8 } },
  sliders: [['m', { vi: 'Trung bình của F', en: 'Mean of F' }, s => `m = ${num(s.m, 1)}`, 1.3, 2, 0.1, s => s.k]],
  say(s) {
    const a = expect(pick(s), s.m, s.w), b = expect(pick(s), ...G);
    return [`E u(F) = ${num(a, 3)}, E u(G) = ${num(b, 3)}.`, s.k === 'cross' ? L('F có trung bình cao hơn nhưng cũng có xác suất cao hơn cho kết quả rất thấp. Người chỉ quan tâm tới mức tối thiểu chọn G.', 'F has the higher mean but also a higher probability of very low outcomes. A person who cares only about a minimum level chooses G.') : s.k ? L('F vẫn trội bậc nhất, nhưng u giảm khi x > 1: nhiều hơn không còn là tốt hơn.', 'F still dominates, but u falls for x > 1: more is no longer better.') : L('Hàm phân phối F nằm dưới G ở mọi nơi. Mọi người có u không giảm đều chọn F.', 'The distribution function F lies below G everywhere. Everyone with nondecreasing u chooses F.'),
      [[a >= b, 'E u(F) ≥ E u(G)', 'E u(F) < E u(G)']]];
  },
  plots: [[{ vi: 'Hai hàm phân phối (nét đậm: F)', en: 'The two distribution functions (thick: F)' }, (s, F) => { const P = F({ x: [0, 3], y: [0, 1.05], sx: 1, sy: 0.5, xl: 'x' }); P.curve('faint', range(0, 3, 200).map(x => [x, cdf(x, ...G)])); P.curve(s.k === 'cross' ? 'main red' : 'main', range(0, 3, 200).map(x => [x, cdf(x, s.m, s.w)])); }],
    [{ vi: 'Hàm lợi ích u', en: 'The utility function u' }, (s, F) => { const P = F({ x: [0, 3], y: s.k === 'incr' ? [-4, 0.5] : [0, 2], sx: 1, sy: 1, xl: 'x', yl: 'u' }); P.curve(s.k === 'incr' ? 'main red' : 'main', range(0, 3, 200).map(x => [x, pick(s)(x)])); }]],
});
