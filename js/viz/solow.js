// Solow: k̇ = s f(k) − m k. Mặc định f = k^α, m = 0,08. Phá Inada: CES có trọng số 1/2, độ co giãn ε. Phá lợi suất giảm: f = max{√k, 4√k − 7,5}, m = 0,1.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';
import { nice } from '../core/dyn.js';

export const CONDITIONS = ['inada', 'diminish'];
export const G = 0.02, T = 150;
export const M = s => (s.k === 'diminish' ? 0.1 : 0.08);
export function f(s, k) {
  if (s.k === 'diminish') return Math.max(Math.sqrt(k), 4 * Math.sqrt(k) - 7.5);
  if (s.k !== 'inada') return k ** s.a;
  const r = (s.e - 1) / s.e;
  return Math.abs(r) < 1e-9 ? Math.sqrt(k) : ((k ** r + 1) / 2) ** (1 / r);
}
export const rate = (s, k) => s.s * f(s, k) / k - M(s);          // k̇/k
// Mọi trạng thái dừng dương: đổi dấu của k̇/k trên lưới ln k, rồi chia đôi. Dấu giảm: ổn định.
export function steady(s) {
  if (s.k === 'diminish') {   // nghiệm đúng theo x = √k: nhánh √k cho x = s/m khi x ≤ 2,5; nhánh trên cho 1/x là nghiệm của 7,5u² − 4u + m/s = 0. Tại x = 2,5 hai đường chạm nhau: ổn định chỉ từ phía trái
    const h = M(s) / s.s, d = 16 - 30 * h, o = []; if (1 / h <= 2.5 + 1e-9) o.push({ k: h ** -2, stable: 1 / h < 2.5 - 1e-9 });
    if (d > 0) [4 + Math.sqrt(d), 4 - Math.sqrt(d)].forEach((v, i) => { if (15 / v > 2.5 + 1e-9) o.push({ k: (15 / v) ** 2, stable: i === 1 }); });
    return o;
  }
  const X = range(-14, 20, 1360), out = [];
  for (let i = 0; i < 1360; i++) {
    const sa = rate(s, Math.exp(X[i])) > 0; if (sa === rate(s, Math.exp(X[i + 1])) > 0) continue;
    let a = X[i], b = X[i + 1]; for (let j = 0; j < 60; j++) { const c = (a + b) / 2; if (rate(s, Math.exp(c)) > 0 === sa) a = c; else b = c; }
    out.push({ k: Math.exp((a + b) / 2), stable: sa });
  }
  return out;
}
// RK4 theo ln k. Trả về [t, k]
export function path(s, k0, end = T, n = 300) {
  const h = end / n, g = l => rate(s, Math.exp(l)), o = [[0, k0]]; let l = Math.log(k0);
  for (let i = 1; i <= n; i++) { const a = g(l), b = g(l + h / 2 * a), c = g(l + h / 2 * b), d = g(l + h * c); l += h / 6 * (a + 2 * b + 2 * c + d); o.push([i * h, Math.exp(l)]); }
  return o;
}
// Khi không có trạng thái dừng (CES): giới hạn của k̇/k. Phần thu nhập của vốn tiến về 1, nên y có cùng tốc độ giới hạn.
export const limitRate = s => s.s * 0.5 ** (s.e / (s.e - 1)) - M(s);
// Có đúng với mọi s trong (0, 1) rằng k hội tụ (hoặc k̇/k về 0) không? Với CES cần giới hạn của f(k)/k không vượt m khi ε > 1; khi ε < 1 thì s nhỏ luôn làm k về 0
export const allS = s => s.k !== 'inada' || Math.abs(s.e - 1) < 1e-9 || (s.e > 1 && 0.5 ** (s.e / (s.e - 1)) <= M(s));
export const sBar = s => M(s) / 0.5 ** (s.e / (s.e - 1));
export const starts = s => { if (s.k === 'diminish') return [2, 8, 11, 60]; const q = steady(s); return q.length ? [0.1, 0.4, 3].map(v => v * q[0].k) : s.e > 1 ? [0.5, 5, 40] : [0.3, 1, 4]; };
// Đích đến từ k0: trạng thái dừng kế tiếp theo hướng của k̇ (một chiều thì đơn điệu). −1: không có
export const goesTo = (s, k0, q = steady(s)) => (rate(s, k0) > 0 ? q.findIndex(v => v.k > k0) : q.findLastIndex(v => v.k < k0));

export const mount = simple({
  labels: { inada: { vi: 'Inada: f(k)/k đi từ ∞ về 0', en: 'Inada: f(k)/k runs from ∞ to 0' }, diminish: { vi: 'Sản phẩm biên của vốn giảm', en: 'Diminishing marginal product of capital' } },
  init: { s: 0.2, a: 0.35, e: 2 }, broken: { inada: { s: 0.4, e: 2 }, diminish: { s: 0.2 } },
  sliders: [['s', { vi: 'Tỷ lệ tiết kiệm s', en: 'Saving rate s' }, s => `s = ${num(s.s, 2)}`, 0.02, 0.6, 0.01], ['a', { vi: 'Phần thu nhập của vốn α', en: 'Capital share α' }, s => `α = ${num(s.a, 2)}`, 0.2, 0.6, 0.05, s => s.k], ['e', { vi: 'Độ co giãn thay thế ε', en: 'Elasticity of substitution ε' }, s => `ε = ${num(s.e, 1)}`, 0.4, 3, 0.1, s => s.k !== 'inada']],
  say(s) {
    const q = steady(s), one = q.length === 1, m = M(s), lam = (1 - s.a) * m, to = new Set(starts(s).map(k0 => goesTo(s, k0, q))), same = one && to.size === 1 && !to.has(-1), x = q.length ? 0 : limitRate(s), pc = (v, d = 1) => `${num(100 * v, d)}%`;
    const head = s.k ? (q.length ? L(`Trạng thái dừng: k = ${q.map(v => num(v.k, v.k < 1 ? 2 : 1)).join('; ')}.`, `Steady states: k = ${q.map(v => num(v.k, v.k < 1 ? 2 : 1)).join(', ')}.`) : L(`Về lâu dài k thay đổi ${pc(x)} một năm.`, `In the long run k changes by ${pc(x)} a year.`))
      : L(`k* = ${num(q[0].k, 1)}, K/Y = ${num(s.s / m, 1)}. Tốc độ hội tụ ${pc(lam)} một năm, nửa đường mất ${num(Math.log(2) / lam, 0)} năm. Quy tắc vàng: s = ${num(s.a, 2)}.`, `k* = ${num(q[0].k, 1)}, K/Y = ${num(s.s / m, 1)}. Speed of convergence ${pc(lam)} a year, half of the way in ${num(Math.log(2) / lam, 0)} years. Golden rule: s = ${num(s.a, 2)}.`);
    const body = s.k === 'diminish' ? (one ? L('Với tỷ lệ tiết kiệm này hai đường chỉ còn cắt nhau một lần, và bẫy nghèo biến mất.', 'At this saving rate the two lines cross only once, and the poverty trap is gone.') : q.length === 2 ? L('Hai đường chạm nhau ở k = 6,25: nước bắt đầu dưới đó vẫn mắc lại, nhưng chỉ cần s cao hơn một chút là bẫy biến mất.', 'The two lines just touch at k = 6.25: a country that starts below it still gets stuck, but a slightly higher s removes the trap.') : L('Sản phẩm bình quân giảm, tăng, rồi lại giảm, nên cắt đường ngang nhiều lần. Điểm giữa đẩy ra hai phía: nước bắt đầu dưới nó mắc lại ở mức thấp.', 'The average product falls, rises and falls again, so it crosses the horizontal line several times. The middle point pushes away on both sides: a country that starts below it stays stuck at the low level.'))
      : s.k && Math.abs(s.e - 1) < 1e-9 ? L('Tại ε = 1 hàm CES là Cobb–Douglas √k, nên Inada lại đúng và mọi kết luận trở lại.', 'At ε = 1 the CES function is Cobb–Douglas, √k, so Inada holds again and all conclusions return.')
        : s.k ? (one ? L('Inada không đúng, nhưng sản phẩm bình quân vẫn cắt đường ngang, nên vẫn có trạng thái dừng. Điều cần thật sự là giới hạn của f(k)/k ở hai đầu.', 'Inada fails, but the average product still crosses the horizontal line, so there is a steady state. What is really needed is the limits of f(k)/k at both ends.') : s.e > 1 ? L('Vốn thay được lao động quá dễ. Sản phẩm bình quân không xuống dưới đường ngang, nên k tăng mãi và tiết kiệm quyết định tốc độ tăng dài hạn.', 'Capital replaces labor too easily. The average product never falls below the horizontal line, so k grows forever and saving sets long-run growth.') : L('Sản phẩm bình quân bị chặn trên, và ngay cả khi k rất nhỏ, đầu tư cũng không đủ bù. k về 0.', 'The average product is bounded above, and even at very small k investment does not cover what is needed. k goes to 0.'))
        : s.s > s.a + 1e-9 ? L('Tiết kiệm quá mức. Từ trạng thái dừng này, hạ s xuống mức quy tắc vàng làm tiêu dùng cao hơn ở mọi thời điểm sau đó.', 'Too much saving. From this steady state, lowering s to the golden rule raises consumption at every later date.') : L('Khoảng cách giữa hai đường là tốc độ tăng của k. Nó dương ở bên trái k*, âm ở bên phải, và càng gần k* càng nhỏ.', 'The gap between the two lines is the growth rate of k. It is positive to the left of k*, negative to the right, and shrinks near k*.');
    return [head, body, [[one, L('Có đúng một trạng thái dừng dương', 'There is exactly one positive steady state'), q.length ? L(`Có ${q.length} trạng thái dừng dương`, `There are ${q.length} positive steady states`) : L('Không có trạng thái dừng dương', 'There is no positive steady state')],
      [same, L('Mọi điểm đầu đều về đó', 'Every starting point leads to it'), q.length ? L('Đích đến phụ thuộc k ban đầu', 'The destination depends on initial k') : s.e > 1 ? L('k tăng không giới hạn', 'k grows without bound') : L('k về 0', 'k goes to 0')],
      [allS(s), L(`Y/L dài hạn tăng ${pc(G)} một năm, dù s là bao nhiêu`, `In the long run Y/L grows ${pc(G)} a year, whatever s is`), q.length || Math.abs(x) < 1e-12 ? (s.e > 1 ? L(`Y/L dài hạn tăng ${pc(G)} một năm ở s này, nhưng nhanh hơn khi s > ${num(sBar(s), 2)}`, `In the long run Y/L grows ${pc(G)} a year at this s, but faster when s > ${num(sBar(s), 2)}`) : L(`Y/L dài hạn tăng ${pc(G)} một năm ở s này, nhưng chậm hơn khi s < ${num(sBar(s), 2)}`, `In the long run Y/L grows ${pc(G)} a year at this s, but more slowly when s < ${num(sBar(s), 2)}`)) : L(`Y/L dài hạn thay đổi ${pc(G + x)} một năm, phụ thuộc s`, `In the long run Y/L changes by ${pc(G + x)} a year, which depends on s`)]]];
  },
  plots: [[{ vi: 'Đầu tư trên một đơn vị vốn và mức phải bù', en: 'Investment per unit of capital and break-even level' }, (s, F) => {
    const q = steady(s), m = M(s), kM = q.length ? 1.6 * q.at(-1).k : 60, top = s.k === 'inada' && !q.length && s.e < 1 ? 1.6 * m : 3 * m, P = F({ x: [0, kM], y: [0, top], sx: nice(kM), sy: nice(top), xl: 'k' });
    P.curve(s.k && q.length !== 1 ? 'main red' : 'main', range(-9, 0, 400).map(v => Math.exp(v) * kM).map(k => [k, rate(s, k) + m]).filter(p => p[1] <= top));
    P.line('dash', 0, m, kM, m); P.text('', kM, m, 'n + g + δ', { anchor: 'end', dy: q.length || s.e < 1 ? -8 : 18 });
    const kl = 0.42 * kM; P.text('m', kl, rate(s, kl) + m, 's·f(k)/k', { dy: s.k === 'diminish' ? -34 : -14, dx: 6 });
    const cut = [0, ...q.map(v => v.k), kM];
    for (let i = 0; i + 1 < cut.length; i++) { const a = cut[i], b = cut[i + 1], c = (a + b) / 2, d = 0.22 * (b - a), sg = Math.sign(rate(s, c)) || 1; P.arrow('faint', c - sg * d, 0.12 * top, c + sg * d, 0.12 * top); }
    q.forEach(v => { P.line('faint', v.k, 0, v.k, m); P.dot(v.stable ? 'dot' : 'hole', v.k, m, 6); });
  }], [{ vi: 'ln(Y/L) theo thời gian, từ các mức vốn đầu khác nhau', en: 'ln(Y/L) over time, from different initial capital' }, (s, F) => {
    const q = steady(s).filter(v => v.stable), R = starts(s).map(k0 => path(s, k0).map(([t, k]) => [t, Math.log(f(s, k)) + G * t])), V = [...R.flat().map(p => p[1]), ...q.flatMap(v => [Math.log(f(s, v.k)), Math.log(f(s, v.k)) + G * T])], a = Math.min(...V), b = Math.max(...V), d = 0.06 * (b - a), st = nice(b - a);
    const P = F({ x: [0, T], y: [a - d, b + d], sx: 50, sy: st, xl: L('năm', 'years') });
    q.forEach(v => P.line('dash', 0, Math.log(f(s, v.k)), T, Math.log(f(s, v.k)) + G * T)); R.forEach(r => P.curve(s.k && steady(s).length !== 1 ? 'main red' : 'main', r));
    if (!q.length) { const r = R[1]; P.line('dash', 0, r[0][1], T, r[0][1] + G * T); }
    P.text('', T, a - d, L(`nét đứt: tăng ${num(100 * G, 0)}% một năm`, `dashed: growth of ${num(100 * G, 0)}% a year`), { anchor: 'end', dy: 0 });
  }]],
});
