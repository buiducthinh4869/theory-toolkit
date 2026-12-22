// Ba món a, b, c và bốn thực đơn. Lựa chọn tính từ điểm số; phá: bỏ thực đơn ba món (vòng), hoặc c làm b hấp dẫn hơn (mồi nhử).
import { L, num } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['triples', 'warp'];
export const MENUS = [[0, 1], [1, 2], [0, 2], [0, 1, 2]], NAMES = ['a', 'b', 'c'], BONUS = 0.4;
// Chọn phần tử có điểm cao nhất; hòa thì chọn cả hai. Khi có vòng: a thắng b, b thắng c, c thắng a, và không quan sát thực đơn ba món.
export function choose(k, u, m) {
  if (k === 'triples') return m.length === 3 ? null : m[0] === 0 && m[1] === 2 ? [2] : [m[0]];
  const v = i => u[i] + (k === 'warp' && i === 1 && m.includes(2) ? BONUS : 0), top = Math.max(...m.map(v));
  return m.filter(i => v(i) >= top - 1e-9);
}
export function warp(C, menus = MENUS) {
  for (const [i, A] of menus.entries()) for (const [j, B] of menus.entries()) if (C[i] && C[j]) for (const x of C[i]) for (const y of C[j]) if (B.includes(x) && A.includes(y) && !C[j].includes(x)) return false;
  return true;
}
// Có thứ tự (cho phép hòa) nào trên ba món giải thích mọi lựa chọn quan sát được không
export function rational(C, menus = MENUS) {
  for (let n = 0; n < 27; n++) { const r = [n % 3, Math.floor(n / 3) % 3, Math.floor(n / 9)]; if (menus.every((m, i) => { if (!C[i]) return true; const t = Math.max(...m.map(x => r[x])); return m.every(x => C[i].includes(x) === (r[x] === t)); })) return true; }
  return false;
}
const all = s => MENUS.map(m => choose(s.k, [s.a, s.b, 0.3], m)), set = m => `{${m.map(i => NAMES[i]).join(', ')}}`;
const AT = [[0.5, 0.86], [0.12, 0.2], [0.88, 0.2]];
export const mount = simple({
  labels: { triples: { vi: 'Có thực đơn ba món', en: 'Menus of three' }, warp: { vi: 'WARP', en: 'WARP' } },
  init: { a: 1, b: 0.8 },
  sliders: [['a', { vi: 'Điểm của a', en: 'Score of a' }, s => `${L('Điểm của a', 'Score of a')}: ${num(s.a, 1)}`, 0.1, 1.5, 0.1, s => s.k === 'triples'], ['b', { vi: 'Điểm của b', en: 'Score of b' }, s => `${L('Điểm của b', 'Score of b')}: ${num(s.b, 1)}`, 0.1, 1.5, 0.1, s => s.k === 'triples']],
  say(s) {
    const C = all(s), r = rational(C);
    return [MENUS.map((m, i) => `C${set(m)} = ${C[i] ? set(C[i]) : L('không quan sát', 'not observed')}`).join('; ') + '.',
      s.k === 'triples' ? L('Hai thực đơn cặp khác nhau chỉ chung một món, nên WARP không so sánh được chúng. Vòng a, b, c lọt qua.', 'Two different pairs share only one option, so WARP has nothing to compare. The cycle a, b, c slips through.')
        : s.k ? (warp(C) ? L('Khi c có mặt, b được cộng 0,4 điểm. Ở các điểm số này, phần cộng thêm không đổi kết quả giữa a và b, nên dữ liệu không để lộ vi phạm.', 'When c is present, b gains 0.4 points. At these scores the bonus does not change the outcome between a and b, so the data reveal no violation.') : L('Khi c có mặt, b được cộng 0,4 điểm. c không được chọn từ {a, b, c}, nhưng đổi kết quả giữa a và b.', 'When c is present, b gains 0.4 points. c is not chosen from {a, b, c}, yet it changes the outcome between a and b.')) : L('c có điểm 0,3. Mỗi món có một điểm cố định, nên mọi thực đơn kể cùng một câu chuyện.', 'c has score 0.3. Each option has a fixed score, so all menus tell the same story.'),
      [[warp(C), L('WARP đúng trên dữ liệu', 'WARP holds in the data'), L('WARP bị vi phạm', 'WARP is violated')], [r, L('Có sở thích đầy đủ, bắc cầu giải thích dữ liệu', 'A complete, transitive preference explains the data'), L('Không có sở thích bắc cầu nào giải thích dữ liệu', 'No transitive preference explains the data')]]];
  },
  plots: [[{ vi: 'Bộc lộ từ các cặp (mũi tên đi từ món được chọn)', en: 'Revealed by pairs (arrows start at the chosen option)' }, (s, F) => {
    const P = F({ x: [0.001, 1], y: [0.001, 1], sx: 50, sy: 50 }), C = all(s);
    MENUS.slice(0, 3).forEach((m, i) => { const w = C[i], [x, y] = w.length === 2 || w[0] === m[0] ? m : [m[1], m[0]], [p, q] = [AT[x], AT[y]], at = t => [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])], cls = s.k === 'triples' ? 'main red' : 'main'; if (w.length === 2) P.line('dash', ...at(0.14), ...at(0.86)); else P.arrow(cls, ...at(0.14), ...at(0.86)); });
    AT.forEach(([x, y], i) => { P.dot('hole', x, y, 15); P.text('', x, y, NAMES[i], { anchor: 'middle', dy: 5 }); });
  }], [{ vi: 'Lựa chọn ở từng thực đơn (chấm đặc: được chọn)', en: 'Choice from each menu (solid: chosen)' }, (s, F) => {
    const P = F({ x: [0.001, 4], y: [0.001, 3.9], sx: 50, sy: 50 }), C = all(s);
    NAMES.forEach((n, i) => P.text('', 1.3 + i, 3.55, n, { anchor: 'middle' }));
    MENUS.forEach((m, j) => { const y = 3 - 0.8 * j; P.text('', 0.08, y, set(m), { dy: 4 }); if (!C[j]) return P.text('', 2.3, y, L('không quan sát', 'not observed'), { anchor: 'middle', dy: 4 }); m.forEach(i => P.dot(C[j].includes(i) ? (s.k ? 'dot red' : 'dot') : 'hole', 1.3 + i, y, 7)); });
  }]],
});
