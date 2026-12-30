// Mô hình Tirole: loga, Cobb–Douglas, khấu hao toàn phần, β = 0,8. x = giá trị bong bóng / sản lượng, x' = αx/(γ − x). Phá: có ngày cuối T; α lớn nên R_D > 1 + n.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['horizon', 'inefficient'];
export const BETA = 0.8, gam = a => BETA * (1 - a) / (1 + BETA), step = (a, x) => a * x / (gam(a) - x);
// Đường đi [x, vốn so với đường không bong bóng], dừng khi người trẻ không đủ tiền mua. x* là điểm bất động không ổn định nên giữ nguyên khi bắt đầu đúng ở đó.
export function path(a, x0, T) {
  const g = gam(a), out = [], fixed = Math.abs(x0 - (g - a)) < 1e-12; let x = x0, lk = 0;
  for (let t = 0; t <= T; t++) { out.push([x, Math.exp(lk)]); if (x >= g) break; lk = a * lk + Math.log(1 - x / g); x = fixed ? x0 : step(a, x); }
  return out;
}
const TMAX = 15, al = s => (s.k === 'inefficient' ? s.hi : s.a), start = s => (s.k === 'inefficient' ? s.s * gam(s.hi) : s.f * (gam(s.a) - s.a));
export const mount = simple({
  labels: { horizon: { vi: 'Không có ngày cuối', en: 'No last date' }, inefficient: { vi: 'Lãi suất dưới tăng trưởng', en: 'Interest rate below growth' } },
  init: { a: 0.25, f: 1, T: 8, hi: 0.4, s: 0.075 }, broken: { horizon: {}, inefficient: {} },
  sliders: [['f', { vi: 'Bong bóng ban đầu so với x*', en: 'Initial bubble relative to x*' }, s => L(`x₀ = ${num(100 * s.f, 0)}% của x*`, `x₀ = ${num(100 * s.f, 0)}% of x*`), 0.1, 1.2, 0.05, s => s.k === 'inefficient'],
    ['a', { vi: 'Phần của vốn α', en: 'Capital share α' }, s => `α = ${num(s.a, 2)}`, 0.18, 0.29, 0.01, s => s.k === 'inefficient'], ['hi', { vi: 'Phần của vốn α', en: 'Capital share α' }, s => `α = ${num(s.hi, 2)}`, 0.32, 0.45, 0.01, s => s.k !== 'inefficient'],
    ['s', { vi: 'Phần tiết kiệm ban đầu', en: 'Initial share of savings' }, s => L(`Bong bóng: ${num(100 * s.s, 1)}% tiết kiệm`, `Bubble: ${num(100 * s.s, 1)}% of savings`), 0.005, 0.3, 0.005, s => s.k !== 'inefficient'], ['T', { vi: 'Ngày cuối', en: 'Last date' }, s => L(`Ngày cuối T = ${s.T}`, `Last date T = ${s.T}`), 1, 14, 1, s => s.k !== 'horizon']],
  say(s) {
    const a = al(s), g = gam(a), x0 = start(s), p = path(a, x0, 400), dead = p.at(-1)[0] >= g, r = a / g, ok = !s.k && !dead;
    return [L(`Bong bóng ban đầu là ${num(100 * x0 / g, 1)}% tiết kiệm. Khi không có bong bóng: R/(1 + n) = ${num(r, 2)}.${s.k !== 'inefficient' ? ` Mức dừng x* chiếm ${num(100 * (1 - r), 1)}% tiết kiệm.` : ''}`, `The initial bubble is ${num(100 * x0 / g, 1)}% of savings. Without a bubble: R/(1 + n) = ${num(r, 2)}.${s.k !== 'inefficient' ? ` The stationary level x* is ${num(100 * (1 - r), 1)}% of savings.` : ''}`),
      s.k === 'horizon' ? L(`Ở ngày ${s.T} không còn ai mua, giá bằng 0. Người trẻ ngày ${s.T - 1} thấy trước nên không mua, và cứ thế lùi về ngày 0. Đường này không bắt đầu được; giá duy nhất hợp lý là 0.`, `At date ${s.T} nobody is left to buy and the price is 0. The young of date ${s.T - 1} foresee this and do not buy, and so on back to date 0. The path cannot start; the only rational price is 0.`)
        : s.k ? L(`Đường cong nằm trên đường chéo ở mọi x > 0, nên bong bóng chiếm phần tiết kiệm ngày càng lớn. Ở ngày ${p.length - 1} nó đòi hơn 100% tiết kiệm. Ai cũng thấy trước, nên không ai mua ở ngày 0.`, `The curve is above the diagonal at every x > 0, so the bubble takes an ever larger share of savings. At date ${p.length - 1} it needs more than 100% of savings. Everyone foresees this, so nobody buys at date 0.`)
          : dead ? L(`Bắt đầu cao hơn x*: bong bóng lớn nhanh hơn tiết kiệm và ở ngày ${p.length - 1} không ai mua nổi. Giá ban đầu này không phải cân bằng.`, `Starting above x*, the bubble outgrows savings and at date ${p.length - 1} nobody can afford it. This initial price is not an equilibrium.`)
            : s.f === 1 ? L(`Đúng ở x*: bong bóng lớn cùng nền kinh tế mãi mãi. Vốn giảm dần còn ${num(100 * Math.pow(r, 1 / (1 - a)), 0)}% mức cũ, vậy mà mọi thế hệ đều khá hơn.`, `Exactly at x*, the bubble grows with the economy forever. Capital falls to ${num(100 * Math.pow(r, 1 / (1 - a)), 0)}% of its former level, and yet every generation is better off.`)
              : L('Bắt đầu thấp hơn x*: lãi suất vẫn dưới tăng trưởng, nên bong bóng teo dần so với nền kinh tế. Vốn giảm một thời gian rồi trở về mức cũ. Mọi thế hệ vẫn khá hơn.', 'Starting below x*, the interest rate stays below growth, so the bubble shrinks relative to the economy. Capital falls for a while and then returns to its former level. Every generation is still better off.'),
      [[ok, L('Giá ban đầu này là một cân bằng', 'This initial price is an equilibrium'), L('Giá ban đầu này không phải cân bằng', 'This initial price is not an equilibrium')], [s.k !== 'horizon' && r < 1, L('Có cân bằng với bong bóng dương', 'An equilibrium with a positive bubble exists'), L('Không cân bằng nào có bong bóng dương', 'No equilibrium has a positive bubble')]]];
  },
  plots: [[{ vi: 'Từ x hôm nay tới x ngày mai (mảnh: đường chéo)', en: 'From x today to x tomorrow (thin: diagonal)' }, (s, F) => {
    const a = al(s), g = gam(a), P = F({ x: [0, 0.36], y: [0, 0.36], sx: 0.1, sy: 0.1, xl: 'x' }), p = path(a, start(s), s.k === 'horizon' ? s.T : TMAX);
    P.line('dash', g, 0, g, 0.36); P.line('faint', 0, 0, 0.36, 0.36); P.curve('main', range(0, g * 0.999, 300).map(x => [x, step(a, x)]).filter(q => q[1] <= 0.4));
    const web = [[p[0][0], 0]]; for (let i = 0; i + 1 < p.length; i++) web.push([p[i][0], Math.min(0.5, p[i + 1][0])], [Math.min(0.5, p[i + 1][0]), Math.min(0.5, p[i + 1][0])]); P.curve(s.k ? 'faint red' : 'dash', web);
    if (!s.k || s.k === 'horizon') { P.dot('hole', g - a, g - a, 5); P.text('', g - a, g - a, 'x*', { dx: -8, dy: -8, anchor: 'end' }); } P.dot(s.k ? 'dot red' : 'dot', p[0][0], 0, 5); P.text('', g, 0.02, L('hết tiết kiệm', 'all savings'), { dx: -5, anchor: 'end' });
  }], [{ vi: 'Theo thế hệ, %: bong bóng trên tiết kiệm (đậm), vốn so với không bong bóng (mảnh)', en: 'By generation, %: bubble over savings (thick), capital relative to no bubble (thin)' }, (s, F) => {
    const a = al(s), g = gam(a), P = F({ x: [0, TMAX], y: [0, 110], sx: 5, sy: 25, xl: 't' }), end = s.k === 'horizon' ? s.T : TMAX, p = path(a, start(s), end), v = p.map(([x], t) => [t, Math.min(130, 100 * x / g)]);
    P.line('dash', 0, 100, TMAX, 100); P.curve('faint', p.map(([, k], t) => [t, 100 * k]));
    if (s.k === 'horizon') { const w = v.slice(0, s.T); if (w.length > 1) P.curve('main red', w); P.line('main red', ...w.at(-1), s.T, 0); P.dot('dot red', s.T, 0, 6); P.text('red', s.T, 0, L('không ai mua', 'no buyer'), { dy: -12, dx: s.T > 8 ? -6 : 6, anchor: s.T > 8 ? 'end' : 'start' }); }
    else P.curve(s.k || p.at(-1)[0] >= g ? 'main red' : 'main', v);
  }]],
});
