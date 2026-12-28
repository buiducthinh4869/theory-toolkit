// Ba cử tri. Mặc định: đỉnh trên [0, 1], u = −|x − p|. peaked: cử tri 3 ghét điểm giữa, u = |x − p3|. onedim: điểm lý tưởng (0, 0), (1, 0), (0,5; h) trên mặt phẳng, khoảng cách Euclid.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['peaked', 'onedim'];
const X = range(0, 1, 100);
export const util = (k, p) => [x => -Math.abs(x - p[0]), x => -Math.abs(x - p[1]), k === 'peaked' ? x => Math.abs(x - p[2]) : x => -Math.abs(x - p[2])];
export const votes = (U, y, x) => U.filter(u => u(y) > u(x) + 1e-9).length;            // số người thích y hơn chặt
export const threat = (U, x) => X.reduce((m, y) => Math.max(m, votes(U, y, x)), 0);     // đối thủ mạnh nhất trước x
export const winners = U => X.filter(x => threat(U, x) <= 1);
export const ideals = h => [[0, 0], [1, 0], [0.5, h]];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const votes2 = (I, y, x) => I.filter(p => dist(y, p) < dist(x, p) - 1e-9).length;
// Đề xuất tiếp theo: đối xứng gần như trọn vẹn của x qua một cạnh, chọn cạnh đưa kết quả đi xa nhất. Hai người ở cạnh đó thích nó hơn x.
export function next(I, x) {
  const c = [(I[0][0] + I[1][0] + I[2][0]) / 3, (I[0][1] + I[1][1] + I[2][1]) / 3];
  return [[0, 1], [0, 2], [1, 2]].map(([i, j]) => { const [a, b] = [I[i], I[j]], d = [b[0] - a[0], b[1] - a[1]], t = ((x[0] - a[0]) * d[0] + (x[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), f = [a[0] + t * d[0], a[1] + t * d[1]]; return [0, 1].map(m => x[m] + 1.96 * (f[m] - x[m])); }).filter(y => votes2(I, y, x) >= 2).sort((y, z) => dist(z, c) - dist(y, c))[0];
}
export const chain = (h, n) => { const I = ideals(h), P = [[0.5, h / 3]]; for (let i = 0; i < n; i++) P.push(next(I, P.at(-1))); return P; };
// Có điểm nào gần hơn với cả ba, hay chỉ với hai người
export const threat2 = (I, x) => { const s = (a, b) => (b[0] - a[0]) * (x[1] - a[1]) - (b[1] - a[1]) * (x[0] - a[0]), v = [s(I[0], I[1]), s(I[1], I[2]), s(I[2], I[0])]; return v.every(t => t >= -1e-9) || v.every(t => t <= 1e-9) ? 2 : 3; };
const peaks = s => (s.k === 'peaked' ? [s.p1, s.p2, s.w] : [s.p1, s.p2, s.p3]), pl = (i, vi, en, hide) => [`p${i}`, { vi: `Đỉnh của cử tri ${i}`, en: `Peak of voter ${i}` }, s => L(`Đỉnh ${i}: ${num(s[`p${i}`], 2)}`, `Peak ${i}: ${num(s[`p${i}`], 2)}`), 0, 1, 0.05, hide];
export const mount = simple({
  labels: { peaked: { vi: 'Sở thích một đỉnh', en: 'Single-peaked preferences' }, onedim: { vi: 'Chính sách một chiều', en: 'One policy dimension' } },
  init: { p1: 0.2, p2: 0.45, p3: 0.9, w: 0.4, h: 0.8, n: 6 }, broken: { peaked: { p1: 0, p2: 0.6 }, onedim: {} },
  sliders: [pl(1, 0, 0, s => s.k === 'onedim'), pl(2, 0, 0, s => s.k === 'onedim'), pl(3, 0, 0, s => s.k), ['w', { vi: 'Điểm cử tri 3 ghét nhất', en: 'Worst point of voter 3' }, s => L(`Cử tri 3 ghét nhất: ${num(s.w, 2)}`, `Worst for voter 3: ${num(s.w, 2)}`), 0.2, 0.8, 0.05, s => s.k !== 'peaked'], ['h', { vi: 'Độ cao của điểm lý tưởng 3', en: 'Height of ideal point 3' }, s => L(`Độ cao của điểm 3: ${num(s.h, 1)}`, `Height of point 3: ${num(s.h, 1)}`), 0.3, 1, 0.1, s => s.k !== 'onedim'], ['n', { vi: 'Số lần biểu quyết', en: 'Number of votes' }, s => L(`Số lần biểu quyết: ${s.n}`, `Votes taken: ${s.n}`), 1, 8, 1, s => s.k !== 'onedim']],
  say(s) {
    if (s.k === 'onedim') {
      const C = chain(s.h, s.n), I = ideals(s.h), [x, y] = C.at(-1);
      return [L(`Bắt đầu ở tâm tam giác (0,50; ${num(s.h / 3, 2)}). Sau ${s.n} lần biểu quyết: (${num(x, 2)}; ${num(y, 2)}).`, `Start at the centre of the triangle (0.50, ${num(s.h / 3, 2)}). After ${s.n} votes: (${num(x, 2)}, ${num(y, 2)}).`),
        L('Mỗi mũi tên là một đề xuất thắng đề xuất trước với ít nhất 2 phiếu trên 3. Không điểm nào của mặt phẳng đứng vững, và người đặt lịch biểu quyết có thể đưa kết quả đi rất xa ba điểm lý tưởng.', 'Each arrow is a proposal that beats the previous one with at least 2 votes of 3. No point of the plane is safe, and whoever sets the agenda can lead the outcome far away from the three ideal points.'),
        [[C.every(p => threat2(I, p) < 2), '', L('Mọi phương án đều thua một phương án khác', 'Every policy loses to some other policy')], [false, '', L('Hai ứng viên không có cân bằng thuần', 'The two candidates have no pure equilibrium')]]];
    }
    const p = peaks(s), U = util(s.k, p), W = winners(U), m = [...p].sort((a, b) => a - b)[1], ok = W.length > 0;
    return [s.k ? L(`Đỉnh của cử tri 1 và 2: ${num(p[0], 2)} và ${num(p[1], 2)}. Cử tri 3 muốn càng xa ${num(p[2], 2)} càng tốt.`, `Peaks of voters 1 and 2: ${num(p[0], 2)} and ${num(p[1], 2)}. Voter 3 wants to be as far as possible from ${num(p[2], 2)}.`) : L(`Đỉnh trung vị: ${num(m, 2)}. Đỉnh trung bình: ${num((p[0] + p[1] + p[2]) / 3, 2)}.`, `Median peak: ${num(m, 2)}. Mean peak: ${num((p[0] + p[1] + p[2]) / 3, 2)}.`),
      !s.k ? L('Trước đỉnh trung vị, không đề xuất nào giành được quá một phiếu. Mọi chính sách khác đều thua ít nhất 2:1. Kéo một đỉnh ở rìa ra xa hơn: kết quả không đổi.', 'Against the median peak no proposal wins more than one vote. Every other policy loses at least 2 to 1. Move an outer peak further out: the result does not change.')
        : ok ? L(`Cử tri 3 có hai đỉnh, nhưng ở vị trí này vẫn có phương án không thua ai: ${num(W[0], 2)}. Định lý không còn bảo đảm điều đó.`, `Voter 3 has two peaks, yet at this position some policy still loses to nobody: ${num(W[0], 2)}. The theorem no longer guarantees it.`) : L('Cử tri 3 có hai đỉnh, ở hai đầu. Mọi chính sách đều thua một chính sách khác với ít nhất 2 phiếu trên 3: đa số đi vòng.', 'Voter 3 has two peaks, one at each end. Every policy loses to some other with at least 2 votes of 3: majority goes round in circles.'),
      [[ok, L('Có phương án không thua ai theo đa số', 'Some policy loses to nobody under majority'), L('Mọi phương án đều thua một phương án khác', 'Every policy loses to some other policy')], [ok, L('Hai ứng viên có cân bằng thuần: cùng chọn phương án đó', 'The two candidates have a pure equilibrium: both choose it'), L('Hai ứng viên không có cân bằng thuần', 'The two candidates have no pure equilibrium')]]];
  },
  plots: [[{ vi: 'Ba cử tri và các phương án', en: 'Three voters and the policies' }, (s, F) => {
    if (s.k === 'onedim') {
      const C = chain(s.h, s.n), I = ideals(s.h), xs = [...C, ...I].map(p => p[0]), ys = [...C, ...I].map(p => p[1]), R = 1.12 * Math.max(...xs.map(x => Math.abs(x - 0.5)), ...ys.map(y => Math.abs(y - 0.4)), 0.7), st = R > 4 ? 2 : R > 2 ? 1 : 0.5, P = F({ x: [0.5 - R * 1.25, 0.5 + R * 1.25], y: [0.4 - R, 0.4 + R], sx: st, sy: st });
      P.poly(I); C.slice(1).forEach((p, i) => P.arrow('main red', ...C[i], ...p)); I.forEach(p => P.dot('dot', ...p, 4)); P.dot('hole', ...C[0], 4); return;
    }
    const p = peaks(s), U = util(s.k, p), P = F({ x: [0, 1.02], y: s.k ? [-1.02, 1.02] : [-1.02, 0.12], sx: 0.25, sy: 0.5, xl: L('chính sách', 'policy'), yl: L('lợi ích', 'utility') });
    U.forEach((u, i) => { P.curve(s.k && i === 2 ? 'main red' : i === 1 ? 'main' : i ? 'faint' : 'dash', X.map(x => [x, u(x)])); const t = s.k && i === 2 ? (p[2] < 0.5 ? 1 : 0) : p[i]; P.dot('dot', t, u(t), 4); P.text('', t, u(t), `${i + 1}`, { anchor: 'middle', dy: s.k && i === 2 ? -10 : -9 }); });
  }], [{ vi: 'Số phiếu nhiều nhất mà một đề xuất khác giành được trước phương án này', en: 'Most votes that another proposal can win against this policy' }, (s, F) => {
    const two = s.k === 'onedim', n = s.n, P = F({ x: two ? [-0.4, n + 0.6] : [0, 1.02], y: [0, 3.2], sx: two ? 1 : 0.25, sy: 1, xl: two ? L('sau lần', 'after vote') : L('chính sách', 'policy') });
    P.line('dash', two ? -0.4 : 0, 1.5, two ? n + 0.6 : 1.02, 1.5); P.text('', two ? -0.3 : 0.02, 1.5, L('quá bán', 'majority'), { dy: -5 });
    if (two) return chain(s.h, n).forEach((p, i) => P.dot('dot red', i, threat2(ideals(s.h), p), 5));
    const U = util(s.k, peaks(s)), T = X.map(x => threat(U, x)); X.forEach((x, i) => { if (T[i] > 1) P.dot(s.k ? 'dot red' : 'dot', x, T[i], 1.6); }); X.forEach((x, i) => { if (T[i] <= 1) P.dot('hole', x, T[i], 5); });
  }]],
});
