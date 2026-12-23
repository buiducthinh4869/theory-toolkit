// u = (√x + √y)² cho cả hai kiểu, ω1 = (4, 0), ω2 = (0, 4). Phân bổ (t, t) và (4 − t, 4 − t). Nhóm (n1, n2) đạt tổng c nhiều nhất (√n1 + √n2)².
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['replicate'];
export const value = (a, b) => (Math.sqrt(a) + Math.sqrt(b)) ** 2;
export function blocker(t, N) { for (let n = 1; n <= N; n++) for (let a = 0; a <= n; a++) for (let b = 0; b <= n; b++) if (Math.max(a, b) === n && a * t + b * (4 - t) < value(a, b) - 1e-12) return [a, b]; return null; }
// Đầu dưới của core theo N; đầu trên là 4 trừ đi số này
export const low = N => { let m = 0; for (let a = 1; a <= N; a++) for (let b = 0; b < a; b++) m = Math.max(m, (value(a, b) - 4 * b) / (a - b)); return m; };
export const mount = simple({
  labels: { replicate: { vi: 'Nhân bản tùy ý nhiều lần', en: 'Any number of replicas' } }, init: { N: 3, t: 1.7 }, broken: { replicate: { N: 1 } },
  sliders: [['N', { vi: 'Số người mỗi kiểu', en: 'People of each type' }, s => L(`Số người mỗi kiểu: ${s.N}`, `People of each type: ${s.N}`), 1, 20, 1, s => s.k], ['t', { vi: 'Phần của kiểu 1', en: 'Share of type 1' }, s => L(`Kiểu 1 nhận (${num(s.t, 2)}; ${num(s.t, 2)})`, `Type 1 gets (${num(s.t, 2)}, ${num(s.t, 2)})`), 0.8, 3.2, 0.05]],
  say(s) {
    const N = s.k ? 1 : s.N, a = low(N), g = blocker(s.t, N), f = Math.abs(s.t - 2) < 1e-9, far = f ? null : blocker(s.t, 40);
    return [L(`Core khi có ${N} người mỗi kiểu: t từ ${num(a, 3)} tới ${num(4 - a, 3)}. Cân bằng: t = 2.`, `Core with ${N} of each type: t from ${num(a, 3)} to ${num(4 - a, 3)}. Equilibrium: t = 2.`),
      g ? L(`Phân bổ đang chọn bị chặn bởi nhóm có ${g[0]} người kiểu 1 và ${g[1]} người kiểu 2.`, `The chosen allocation is blocked by a group of ${g[0]} of type 1 and ${g[1]} of type 2.`) : f ? L('Phân bổ cân bằng không bị chặn, dù có bao nhiêu người.', 'The equilibrium allocation is not blocked, however many people there are.') : L(`Chưa nhóm nào chặn được phân bổ này. Nó bị chặn khi có đủ ${Math.max(...far)} người mỗi kiểu.`, `No group can block this allocation yet. It is blocked once there are ${Math.max(...far)} people of each type.`),
      [[true, L('Phân bổ cân bằng nằm trong core', 'The equilibrium allocation is in the core'), ''], [!s.k, L('Mọi phân bổ khác bị chặn khi N đủ lớn', 'Every other allocation is blocked for large N'), L('Core còn chứa cả một đoạn không phải cân bằng', 'The core still contains a whole segment of non-equilibria')]]];
  },
  plots: [[{ vi: 'Hộp Edgeworth: đoạn đậm là core', en: 'Edgeworth box: the bold segment is the core' }, (s, F) => {
    const N = s.k ? 1 : s.N, a = low(N), P = F({ x: [0, 4.1], y: [0, 4.6], sx: 1, sy: 1, xl: L('hàng 1 của kiểu 1', 'good 1 of type 1'), yl: L('hàng 2 của kiểu 1', 'good 2 of type 1') });
    P.curve('faint', [[0, 4], [4, 4], [4, 0]]); P.line('faint', 0, 0, 4, 4); const X = range(0, 4, 200); P.curve('dash', X.map(x => [x, (2 - Math.sqrt(x)) ** 2])); P.curve('dash', X.map(x => [x, 4 - (2 - Math.sqrt(4 - x)) ** 2]));
    P.curve(s.k ? 'main red' : 'main', [[a, a], [4 - a, 4 - a]]); P.dot('hole', 2, 2, 6); P.dot('dot', s.t, s.t, 4); P.dot('dot', 4, 0, 4); P.text('', 4, 0, 'ω', { dx: -14, dy: -8 });
  }], [{ vi: 'Core theo số người mỗi kiểu', en: 'The core against the number of each type' }, (s, F) => {
    const P = F({ x: [0, 20.5], y: [0.8, 3.2], sx: 5, sy: 0.4, xl: 'N' }), N = s.k ? 1 : s.N; P.line('faint', 0, 2, 20.5, 2); P.line('dash', 0, s.t, 20.5, s.t);
    for (let n = 1; n <= 20; n++) { const a = low(n); P.curve(s.k && n === 1 ? 'main red' : n === N ? 'main' : 'faint', [[n, a], [n, 4 - a]]); } P.dot(blocker(s.t, N) ? 'hole' : 'dot', N, s.t, 5);
  }]],
});
