// Bước ngẫu nhiên dừng ở b hoặc −a: phân phối chính xác của M(t∧τ). Phá: bỏ rào dưới; đồng xu lệch.
import { L, num } from '../core/vizkit.js';
import { rng, simple } from '../core/simple.js';

export const CONDITIONS = ['bound', 'fair'];
// Trả về [E M(t∧τ), P(chạm b trước t)] với t = 0..T. low = −Infinity nếu không có rào dưới.
export function stopped(p, a, b, T) {
  let d = new Map([[0, 1]]), hit = 0, ruin = 0; const out = [[0, 0, 0]];
  for (let t = 1; t <= T; t++) { const n = new Map(); for (const [x, q] of d) for (const [y, w] of [[x + 1, p], [x - 1, 1 - p]]) { if (y >= b) hit += q * w; else if (y <= -a) ruin += q * w; else n.set(y, (n.get(y) ?? 0) + q * w); } d = n; let e = hit * b - ruin * a || 0; if (!ruin) e = hit * b; for (const [x, q] of d) e += x * q; out.push([e, hit, ruin]); }
  return out;
}
const A = s => (s.k === 'bound' ? 1e6 : s.a), B = s => (s.k === 'bound' ? 1 : s.b);
export const mount = simple({
  labels: { bound: { vi: 'M(t∧τ) bị chặn', en: 'M(t∧τ) is bounded' }, fair: { vi: 'Trò chơi công bằng', en: 'A fair game' } }, init: { a: 5, b: 5, p: 0.5 }, broken: { fair: { p: 0.45 } },
  sliders: [['a', { vi: 'Rào dưới −a', en: 'Lower barrier −a' }, s => `a = ${s.a}`, 1, 8, 1, s => s.k === 'bound'], ['b', { vi: 'Rào trên b', en: 'Upper barrier b' }, s => `b = ${s.b}`, 1, 8, 1, s => s.k === 'bound']],
  say(s) {
    const o = stopped(s.p, A(s), B(s), 200).at(-1);
    return [L(`Sau 200 bước: P(chạm b) = ${num(o[1], 3)}, E M(t∧τ) = ${num(o[0], 3)}.`, `After 200 steps: P(hit b) = ${num(o[1], 3)}, E M(t∧τ) = ${num(o[0], 3)}.`), s.k === 'bound' ? L('Dừng khi lãi 1, không có rào dưới. Xác suất dừng tiến về 1, nhưng kỳ vọng tại mỗi t vẫn là 0: phần chưa dừng gánh khoản lỗ ngày càng sâu.', 'Stop when ahead by 1, with no lower barrier. The stopping probability tends to 1, yet the expectation at every t is still 0: the paths that have not stopped carry deeper and deeper losses.') : s.k ? L('Xác suất thắng mỗi lần chỉ thấp hơn 5 điểm phần trăm, nhưng cơ hội chạm b trước giảm mạnh.', 'The chance of winning each round is only 5 points lower, yet the chance of hitting b first falls sharply.') : L('Trò chơi công bằng: xác suất chạm b trước đúng bằng a/(a + b), và kỳ vọng luôn là 0.', 'A fair game: the probability of hitting b first is exactly a/(a + b), and the expectation stays 0.'),
      [[!s.k, 'E M(τ) = E M(0)', s.k === 'bound' ? 'E M(τ) = 1 ≠ 0' : 'E M(τ) < 0']]];
  },
  plots: [[{ vi: 'Sáu đường đi, dừng khi chạm rào', en: 'Six paths, stopped at the barriers' }, (s, F) => {
    const lo = s.k === 'bound' ? -14 : -s.a, P = F({ x: [0, 60], y: [Math.min(-6, lo - 1), Math.max(3, B(s) + 1)], sx: 20, sy: 2, xl: 't' }), r = rng(5); P.line('dash', 0, B(s), 60, B(s)); if (s.k !== 'bound') P.line('dash', 0, -s.a, 60, -s.a);
    for (let j = 0; j < 6; j++) { const p = [[0, 0]]; let x = 0; for (let t = 1; t <= 60 && x < B(s) && x > -A(s); t++) { x += r() < s.p ? 1 : -1; p.push([t, x]); } P.curve(s.k ? 'faint red' : 'faint', p); P.dot(s.k ? 'dot red' : 'dot', ...p.at(-1), 4); }
  }], [{ vi: 'P(đã chạm b) và E M(t∧τ)', en: 'P(b has been hit) and E M(t∧τ)' }, (s, F) => { const P = F({ x: [0, 200], y: [-3, 1.1], sx: 50, sy: 1, xl: 't' }), o = stopped(s.p, A(s), B(s), 200); P.curve('faint', o.map((v, t) => [t, v[1]])); P.curve(s.k ? 'main red' : 'main', o.map((v, t) => [t, v[0]])); P.text('', 150, o[150][1], 'P', { dy: -8 }); P.text('', 150, o[150][0], 'E', { dy: -8 }); }]],
});
