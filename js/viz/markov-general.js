// Hai dân số xuất phát thấp và cao, cùng một nhân chuyển, trên lưới ô rộng 1/40. Phá: trôi ra vô hạn; bẫy nghèo.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['compact', 'mix'];
export const N = 40, TMAX = 20;
// Từ x, ngày mai phân phối đều trên [lo, hi]
export const next = (k, x) => (k === 'compact' ? [x, x + 0.5] : k === 'mix' ? (x < 0.5 ? [0.5 * x, 0.5 * x + 0.25] : [0.5 * x + 0.25, 0.5 * x + 0.5]) : [0.5 * x, 0.5 * x + 0.5]);
export function step(k, mu) {
  const out = mu.map(() => 0);
  mu.forEach((m, i) => { if (!m) return; const [a, b] = next(k, (i + 0.5) / N); for (let j = Math.floor(a * N); j < Math.min(mu.length, Math.ceil(b * N)); j++) out[j] += m * Math.max(0, Math.min(b, (j + 1) / N) - Math.max(a, j / N)) / (b - a); });
  return out;
}
export function run(k) {
  const len = k === 'compact' ? 12 * N : N, start = i0 => Array.from({ length: len }, (_, i) => (i >= i0 && i < i0 + 4 ? 0.25 : 0)), out = [[start(0), start(N - 4)]];
  for (let t = 0; t < TMAX; t++) out.push(out[t].map(m => step(k, m)));
  return out;
}
export const tv = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / 2;
const memo = {}, get = k => (memo[k ?? 'ok'] ??= run(k));
export const mount = simple({
  labels: { compact: { vi: 'X compact', en: 'X is compact' }, mix: { vi: 'Điều kiện Doeblin', en: 'Doeblin condition' } }, init: { t: 2 },
  sliders: [['t', { vi: 'Số kỳ t', en: 'Periods t' }, s => `t = ${s.t}`, 1, TMAX, 1]],
  say(s) {
    const [a, b] = get(s.k)[s.t], low = m => m.slice(0, N).reduce((x, y) => x + y, 0);
    return [L(`Khoảng cách biến phân giữa hai dân số: ${num(tv(a, b), 3)}.`, `Total variation distance between the two populations: ${num(tv(a, b), 3)}.`) + (s.k === 'compact' ? L(` Phần dân số đầu còn trong [0, 1]: ${num(100 * low(a), 0)}%.`, ` Share of the first population still in [0, 1]: ${num(100 * low(a), 0)}%.`) : ''),
      s.k === 'compact' ? L('Mọi người luôn đi lên. Khối lượng rời khỏi mọi khoảng bị chặn, nên không có phân phối nào đứng yên.', 'Everyone keeps moving up. Mass leaves every bounded interval, so no distribution stands still.') : s.k ? L('Không ai vượt được ngưỡng 0,5. Hai dân số ổn định ở hai phân phối khác nhau mãi mãi.', 'No one crosses the threshold 0.5. The two populations settle at different distributions forever.') : L('Hai dân số quên dần điểm xuất phát và tiến về cùng một phân phối.', 'The two populations gradually forget where they started and approach the same distribution.'),
      [[s.k !== 'compact', L('Có phân phối dừng', 'A stationary distribution exists'), L('Không có phân phối dừng', 'No stationary distribution')], [!s.k, L('Dài hạn không phụ thuộc điểm xuất phát', 'The long run does not depend on the start'), s.k === 'mix' ? L('Dài hạn phụ thuộc điểm xuất phát', 'The long run depends on the start') : L('Không có phân phối dài hạn', 'No long-run distribution')]]];
  },
  plots: [[{ vi: 'Mật độ của hai dân số', en: 'Densities of the two populations' }, (s, F) => {
    const R = s.k === 'compact' ? 6 : 1, P = F({ x: [0, R], y: [0, 4], sx: R / 2, sy: 1, xl: 'x' }), [a, b] = get(s.k)[s.t], st = m => m.slice(0, R * N).flatMap((v, i) => [[i / N, Math.min(4, v * N)], [(i + 1) / N, Math.min(4, v * N)]]);
    if (s.k === 'mix') P.line('dash', 0.5, 0, 0.5, 4); P.curve('faint', st(b)); P.curve(s.k ? 'main red' : 'main', st(a));
  }], [{ vi: 'Khoảng cách biến phân theo thời gian', en: 'Total variation distance over time' }, (s, F) => { const P = F({ x: [0, TMAX], y: [0, 1.05], sx: 5, sy: 0.5, xl: 't' }), d = get(s.k).map(([a, b], t) => [t, tv(a, b)]); P.curve(s.k === 'mix' ? 'main red' : 'main', d); P.dot(s.k === 'mix' ? 'dot red' : 'dot', ...d[s.t]); }]],
});
