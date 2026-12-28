// Đá phạt đền 2×2: a là xác suất ghi bàn khi cả hai chọn trái. zerosum: trò chơi gặp nhau (2, 1), (1, 2). mixed: chỉ được chọn chắc chắn.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['zerosum', 'mixed'];
// Lợi ích của người 1 và người 2
export const game = s => { if (s.k === 'zerosum') return { A: [[2, 0], [0, 1]], B: [[1, 0], [0, 2]] }; const A = [[s.a, 0.95], [0.9, 0.7]]; return { A, B: A.map(r => r.map(z => -z)) }; };
export const row = (A, x) => [0, 1].map(j => x * A[0][j] + (1 - x) * A[1][j]);
export const col = (A, y) => A.map(r => y * r[0] + (1 - y) * r[1]);
// Chiến lược an toàn: cực đại của hàm lõm, tuyến tính từng khúc nên chỉ cần thử hai đầu và chỗ hai đường cắt nhau
const top = f => { const d0 = f(0)[0] - f(0)[1], d1 = f(1)[0] - f(1)[1], c = [0, 1]; if (d0 * d1 < 0) c.push(d0 / (d0 - d1)); return c.map(p => [p, Math.min(...f(p))]).reduce((a, b) => (b[1] > a[1] + 1e-12 ? b : a)); };
const swap = B => [[B[0][0], B[1][0]], [B[0][1], B[1][1]]];
export function solve(s) {
  const { A, B } = game(s), [x, g1] = top(p => row(A, p)), [y, g2] = top(q => row(swap(B), q)), cap = -top(q => col(A, q).map(z => -z))[1];
  const pure = { low: Math.max(...A.map(r => Math.min(...r))), high: Math.min(...[0, 1].map(j => Math.max(A[0][j], A[1][j]))) };
  const px = Math.min(...A[0]) >= Math.min(...A[1]) ? 1 : 0, py = Math.max(A[0][0], A[1][0]) <= Math.max(A[0][1], A[1][1]) ? 1 : 0;
  return { x, y, g1, g2, cap, pure, px, py };
}
// Người 1 và người 2 được thêm bao nhiêu nếu đổi khỏi (x, y)
export const regret = ({ A, B }, x, y) => { const a = col(A, y), b = row(B, x); return [Math.max(...a) - x * a[0] - (1 - x) * a[1], Math.max(...b) - y * b[0] - (1 - y) * b[1]]; };
// Trọng số nhân trong T vòng: [t, trung bình của x bảo đảm, trung bình của y cho phép]
export function learn(s, T) {
  const { A, B } = game(s), M = s.k === 'zerosum' ? 2 : 1, h = Math.sqrt(8 * Math.log(2) / T) / M, out = []; let P = 0, Q = 0, X = 0, Y = 0;
  for (let t = 1; t <= T; t++) { const x = 1 / (1 + Math.exp(-h * P)), y = 1 / (1 + Math.exp(-h * Q)), a = col(A, y), b = row(B, x); X += x; Y += y; P += a[0] - a[1]; Q += b[0] - b[1]; out.push([t, Math.min(...row(A, X / t)), Math.max(...col(A, Y / t))]); }
  return out;
}
export const bound = T => 2 * Math.sqrt(Math.log(2) / (2 * T));
export const mount = simple({
  labels: { zerosum: { vi: 'Tổng lợi ích bằng không', en: 'Payoffs sum to zero' }, mixed: { vi: 'Được dùng chiến lược hỗn hợp', en: 'Mixed strategies allowed' } },
  init: { a: 0.6, T: 400 }, broken: { zerosum: {}, mixed: {} },
  sliders: [['a', { vi: 'Xác suất ghi bàn khi cả hai chọn trái', en: 'Scoring probability when both choose left' }, s => L(`Trái gặp trái: ghi bàn ${num(s.a, 2)}`, `Left against left: scores ${num(s.a, 2)}`), 0.3, 0.85, 0.05, s => s.k === 'zerosum'], ['T', { vi: 'Số vòng học', en: 'Rounds of learning' }, s => L(`Số vòng học T = ${s.T}`, `Rounds of learning T = ${s.T}`), 100, 1000, 100, s => s.k === 'mixed']],
  say(s) {
    const r = solve(s), G = game(s), z = s.k === 'zerosum', m = s.k === 'mixed', p = m ? [r.px, r.py] : [r.x, r.y], reg = regret(G, ...p), e = learn(s, s.T).at(-1), gap = e[2] - e[1], lo = m ? r.pure.low : r.g1, hi = m ? r.pure.high : r.cap, n = v => num(v, 3);
    return [z ? L(`Chiến lược an toàn: người 1 chọn nơi thứ nhất với xác suất ${n(r.x)}, người 2 với xác suất ${n(r.y)}, mỗi người bảo đảm ${n(r.g1)}. Nếu biết người kia chơi an toàn, người 1 đổi thì thêm ${n(reg[0])}, người 2 thêm ${n(reg[1])}.`, `Security strategies: player 1 picks the first place with probability ${n(r.x)}, player 2 with probability ${n(r.y)}, and each guarantees ${n(r.g1)}. Knowing that the other plays safe, player 1 gains ${n(reg[0])} by switching and player 2 gains ${n(reg[1])}.`)
      : L(`Người sút bảo đảm ${n(lo)}. Thủ môn giữ được ở ${n(hi)}.`, `The kicker guarantees ${n(lo)}. The goalkeeper's cap is ${n(hi)}.`) + (m ? '' : L(` Sút trái với xác suất ${n(r.x)}, bay trái với xác suất ${n(r.y)}. Sau ${s.T} vòng học, khoảng cách là ${n(gap)}, biên là ${n(bound(s.T))}.`, ` Shoot left with probability ${n(r.x)}, dive left with probability ${n(r.y)}. After ${s.T} rounds of learning the gap is ${n(gap)} and the bound is ${n(bound(s.T))}.`)),
      z ? L('Mỗi đường chỉ dùng lợi ích của chính người đó. Người kia không muốn hạ thấp họ, nên phòng điều tệ nhất không phải là phản ứng đúng. Ở đồ thị phải, hai đường của cách chơi trung bình không ép lại với nhau.', 'Each curve uses only that player’s own payoffs. The other does not want to push them down, so preparing for the worst is not the right reply. In the right plot the two curves of average play do not squeeze together.')
        : m ? L('Chỉ hai đầu của mỗi đường được phép dùng. Ai lộ lựa chọn chắc chắn của mình trước thì thiệt, nên còn một khoảng hở. Trộn cho phép cả hai đi tới đỉnh và đáy, nơi hai đường ở cùng một độ cao.', 'Only the two ends of each curve may be used. Whoever reveals a sure choice first loses by it, so a gap remains. Mixing lets both reach the peak and the bottom, where the two curves are at the same height.')
          : L('Đường dưới là mức người sút bảo đảm, đường trên là mức thủ môn cho phép. Đỉnh của đường dưới cao đúng bằng đáy của đường trên: đó là giá trị. Khi cả hai học từ kết quả cũ, trung bình cách chơi bị ép về giá trị này từ hai phía.', 'The lower curve is what the kicker guarantees, the upper one what the goalkeeper allows. The peak of the lower curve is exactly as high as the bottom of the upper one: this is the value. When both learn from past results, average play is squeezed to this value from two sides.'),
      [[Math.abs(hi - lo) < 1e-9, L('Mức người 1 bảo đảm bằng mức người 1 bị giữ lại', 'What player 1 guarantees equals what player 1 can be held to'), L('Hai mức cách nhau một khoảng', 'There is a gap between the two levels')], [Math.max(...reg) < 1e-9, L('Hai chiến lược an toàn tạo thành cân bằng', 'The two security strategies form an equilibrium'), L('Hai chiến lược an toàn không phải là cân bằng', 'The two security strategies are not an equilibrium')],
        ...(m ? [] : [[gap <= bound(s.T) * (z ? 2 : 1) + 1e-9, L('Cách chơi trung bình khi học cách giá trị không quá biên', 'Average play under learning is within the bound of the value'), L('Khoảng cách của cách chơi trung bình vượt quá biên', 'The gap of average play exceeds the bound')]])]];
  },
  plots: [[{ vi: 'Mức an toàn theo xác suất chọn cách 1 (đậm: người 1, mảnh: người 2)', en: 'Security levels against the probability of the first choice (bold: player 1; thin: player 2)' }, (s, F) => {
    const { A, B } = game(s), r = solve(s), z = s.k === 'zerosum', m = s.k === 'mixed', P = F({ x: [0, 1.02], y: z ? [0, 1.05] : [0.25, 1], sx: 0.25, sy: z ? 0.25 : 0.1, xl: L('xác suất', 'probability'), left: 40 }), X = range(0, 1, 200), f = p => Math.min(...row(A, p)), g = q => (z ? Math.min(...row(swap(B), q)) : Math.max(...col(A, q)));
    P.curve(z ? 'main red' : m ? 'faint' : 'main', X.map(p => [p, f(p)])); P.curve('faint', X.map(q => [q, g(q)]));
    if (m) { P.line('dash', 0, r.pure.low, 1.02, r.pure.low); P.line('dash', 0, r.pure.high, 1.02, r.pure.high); for (const p of [0, 1]) { P.dot('dot red', p, f(p), 5); P.dot('hole red', p, g(p), 5); } } else { P.line('dash', 0, r.g1, 1.02, r.g1); P.dot(z ? 'dot red' : 'dot', r.x, f(r.x), 6); P.dot(z ? 'hole red' : 'hole', r.y, g(r.y), 6); }
  }], [{ vi: 'Cách chơi trung bình khi học (đậm: người 1 bảo đảm; mảnh: người 1 được nhiều nhất)', en: 'Average play while learning (bold: player 1’s guarantee; thin: the most player 1 can get)' }, (s, F) => {
    const z = s.k === 'zerosum', m = s.k === 'mixed', T = m ? 400 : s.T, d = learn(s, T), r = solve(s), P = F({ x: [0, T * 1.02], y: z ? [0, 1.25] : [0.5, 1], sx: T / 4, sy: z ? 0.25 : 0.1, xl: L('vòng', 'round'), left: 40 });
    if (m) { P.line('main red', 0, r.pure.low, T, r.pure.low); P.line('main red', 0, r.pure.high, T, r.pure.high); P.text('red', T * 0.03, r.pure.low, L('không trộn: bảo đảm', 'no mixing: guarantee'), { dy: 18 }); P.text('red', T * 0.03, r.pure.high, L('không trộn: mức giữ', 'no mixing: cap'), { dy: -8 }); P.line('dash', 0, r.g1, T, r.g1); P.text('', T * 0.98, r.g1, L('giá trị khi trộn', 'value with mixing'), { anchor: 'end', dy: -7 }); return; }
    P.curve(z ? 'main red' : 'main', d.map(q => [q[0], q[1]])); P.curve('faint', d.map(q => [q[0], q[2]])); P.line('dash', 0, r.g1, T * 1.02, r.g1);
  }]],
});
