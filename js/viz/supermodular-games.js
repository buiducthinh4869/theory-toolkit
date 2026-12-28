// Hai người chọn mức đầu tư x, y trong [0, 1]. Đầu tư thêm một đơn vị được t + b·(mức của người kia), trừ chi phí có phân phối logistic F, trung bình 1/2, thang 0,2.
// Lợi ích u(x, y) = ∫₀ˣ (t + b y − F⁻¹(z)) dz, nên phản ứng tốt nhất là F(t + b y), và lợi ích biên tăng theo y khi b ≥ 0.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['complements'];
const TAU = 0.2;
const pars = s => (s.k ? [s.w, -1] : [s.t, s.b]);
export const marginal = (s, x, y) => { const [t, b] = pars(s); return t + b * y - 0.5 - TAU * Math.log(x / (1 - x)); };
export const reply = (s, y) => { const [t, b] = pars(s); return 1 / (1 + Math.exp(-(t + b * y - 0.5) / TAU)); };
// Mọi cân bằng (x, y): nghiệm của x = h(h(x))
export function equilibria(s, n = 4000) {
  const f = x => reply(s, reply(s, x)) - x, X = range(0, 1, n), out = [], add = x => { if (!out.some(e => Math.abs(e[0] - x) < 1e-6)) out.push([x, reply(s, x)]); };
  for (let i = 0; i < n; i++) { let a = X[i], b = X[i + 1]; const fa = f(a); if (Math.abs(fa) < 1e-14) { add(a); continue; } if (fa * f(b) >= 0) continue; for (let j = 0; j < 60; j++) { const m = (a + b) / 2; if (f(m) * fa > 0) a = m; else b = m; } add((a + b) / 2); }
  return out;
}
// Phản ứng lặp của cả hai người, bắt đầu từ mức cao nhất hoặc thấp nhất
export const iterate = (s, x0, n) => { const z = [x0]; for (let i = 0; i < n; i++) z.push(reply(s, z.at(-1))); return z; };
export const extremes = E => { const top = E.find(e => E.every(g => g[0] <= e[0] + 1e-9 && g[1] <= e[1] + 1e-9)), low = E.find(e => E.every(g => g[0] >= e[0] - 1e-9 && g[1] >= e[1] - 1e-9)); return { top, low }; };
export const mount = simple({
  labels: { complements: { vi: 'Bổ sung chiến lược: người kia làm nhiều thì mình càng muốn làm nhiều', en: 'Strategic complements: more by one makes the other want more' } },
  init: { t: 0, b: 1, w: 1 }, broken: { complements: {} },
  sliders: [['t', { vi: 'Lợi ích riêng t của đầu tư', en: 'Stand-alone return t' }, s => L(`Lợi ích riêng t = ${num(s.t, 2)}`, `Stand-alone return t = ${num(s.t, 2)}`), -0.3, 0.3, 0.01, s => s.k], ['b', { vi: 'Mức bổ sung b', en: 'Complementarity b' }, s => L(`Mức bổ sung b = ${num(s.b, 1)}`, `Complementarity b = ${num(s.b, 1)}`), 0, 1.5, 0.1, s => s.k], ['w', { vi: 'Lợi ích riêng t của đầu tư', en: 'Stand-alone return t' }, s => L(`Lợi ích riêng t = ${num(s.w, 2)} (b = −1)`, `Stand-alone return t = ${num(s.w, 2)} (b = −1)`), 0.8, 1.2, 0.02, s => !s.k]],
  say(s) {
    const E = equilibria(s), { top, low } = extremes(E), hi = iterate(s, 1, 20000), lo = iterate(s, 0, 20000), n = v => num(v, 3), mono = hi.every((v, i) => !i || v <= hi[i - 1] + 1e-12) && lo.every((v, i) => !i || v >= lo[i - 1] - 1e-12), reach = !!top && Math.abs(hi.at(-1) - top[0]) < 0.01 && Math.abs(lo.at(-1) - low[0]) < 0.01;
    const up = extremes(equilibria({ ...s, t: s.t + 0.01 })), rises = !s.k && up.top[0] >= top[0] - 1e-9 && up.low[0] >= low[0] - 1e-9;
    return [s.k ? L(`Cân bằng (người 1; người 2): ${E.map(e => `(${n(e[0])}; ${n(e[1])})`).join(', ')}.`, `Equilibria (player 1, player 2): ${E.map(e => `(${n(e[0])}, ${n(e[1])})`).join('; ')}.`) : L(`Cân bằng, hai người như nhau: ${E.map(e => n(e[0])).join('; ')}. Lặp từ trên xuống tới ${n(hi.at(-1))}, từ dưới lên tới ${n(lo.at(-1))}.`, `Equilibria, the same for both players: ${E.map(e => n(e[0])).join(', ')}. Iterating from the top reaches ${n(hi.at(-1))}, from the bottom ${n(lo.at(-1))}.`),
      s.k ? (E.length > 1 ? L('Phản ứng đi xuống. Có cân bằng mà một người làm nhiều, người kia làm ít, và cân bằng ngược lại. Không cái nào lớn hơn cái nào. Lặp từ hai đầu chỉ nhảy qua nhảy lại.', 'Replies slope down. There is an equilibrium in which one does a lot and the other little, and the reverse. Neither is larger. Iterating from the two ends only jumps back and forth.') : L('Phản ứng đi xuống. Ở đây chỉ có một cân bằng, nhưng lặp từ hai đầu nhảy qua lại quanh nó thay vì đi một chiều.', 'Replies slope down. Here there is a single equilibrium, but iterating from the two ends jumps around it instead of moving one way.'))
        : E.length > 1 ? L('Lặp từ trên chỉ có thể đi xuống và dừng ở cân bằng lớn nhất; từ dưới thì ngược lại. Mọi chiến lược ngoài khoảng giữa hai giới hạn đều bị loại. Tăng t thì hai cân bằng ngoài cùng tăng, còn cân bằng giữa giảm.', 'Iterating from the top can only go down and stops at the greatest equilibrium; from the bottom it is the reverse. Every strategy outside the two limits is eliminated. Raising t raises the two outer equilibria, while the middle one falls.')
          : L('Hai dãy gặp nhau ở cùng một điểm. Cân bằng duy nhất, nên loại lặp chỉ để lại đúng cân bằng đó.', 'The two sequences meet at the same point. The equilibrium is unique, so iterated elimination leaves exactly this equilibrium.'),
      [[!!top && !!low, L('Có cân bằng lớn nhất và cân bằng nhỏ nhất', 'There are a greatest and a least equilibrium'), L('Các cân bằng không xếp được lớn nhỏ', 'The equilibria are not ordered')], [mono && reach, L('Lặp từ hai đầu đi một chiều và dừng ở hai cân bằng đó', 'Iterations from the two ends are monotone and stop at them'), L('Lặp từ hai đầu dao động', 'Iterations from the two ends oscillate')], ...(s.k ? [] : [[rises, L('Tăng t không làm hai cân bằng này giảm', 'Raising t does not lower these two equilibria'), '']])]];
  },
  plots: [[{ vi: 'Phản ứng tốt nhất trước mức của người kia, và đường lặp', en: 'Best reply to the other’s level, and the iterations' }, (s, F) => {
    const P = F({ x: [0, 1.02], y: [0, 1.05], sx: 0.25, sy: 0.25, xl: L('người 2', 'player 2'), left: 40 }), X = range(0, 1, 300), h = X.map(x => [x, reply(s, x)]), web = x0 => { const z = iterate(s, x0, 14), p = [[x0, x0]]; for (let i = 1; i < z.length; i++) p.push([z[i - 1], z[i]], [z[i], z[i]]); return p; };
    P.line('faint', 0, 0, 1, 1); if (s.k) P.curve('faint', h.map(([a, b]) => [b, a])); P.curve('dash', web(1)); P.curve('dash', web(0)); P.curve(s.k ? 'main red' : 'main', h);
    for (const e of equilibria(s)) P.dot(s.k ? 'hole red' : 'dot', e[1], e[0], 5);
  }], [{ vi: 'Lặp phản ứng từ mức cao nhất (đậm) và thấp nhất (mảnh)', en: 'Iterated replies from the highest (bold) and lowest (thin) level' }, (s, F) => {
    const N = 12, P = F({ x: [0, N + 0.3], y: [0, 1.05], sx: 2, sy: 0.25, xl: L('lượt', 'step'), left: 40 }), hi = iterate(s, 1, N), lo = iterate(s, 0, N);
    for (const e of equilibria(s)) P.line('dash', 0, e[0], N, e[0]); P.curve(s.k ? 'main red' : 'main', hi.map((v, i) => [i, v])); P.curve('faint', lo.map((v, i) => [i, v])); hi.forEach((v, i) => P.dot(s.k ? 'dot red' : 'dot', i, v, 4)); lo.forEach((v, i) => P.dot('hole', i, v, 4));
  }]],
});
