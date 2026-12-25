// Loại θ trên [0,1], chi phí q²/2. Mặc định: lợi ích θq, F = 1 − (1 − θ)^m. hazard: mật độ hai đỉnh, φ tụt ở giữa, phải ironing. crossing: lợi ích 1 + 2,5θ + (1 − θ)q, θ đều.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';
import { density, iron } from './myerson-ironing.js';

export const CONDITIONS = ['crossing', 'hazard'];
const N = 400, B = 2.5, G = range(0, 1, N), up = a => a.map(x => Math.max(0, x)), memo = new Map();
export const cumul = g => { let t = 0; return g.map((x, i) => (i ? (t += (x + g[i - 1]) / 2 / N) : 0)); };   // tích phân từ 0
// Kỳ vọng theo F với trọng số là số gia của F
export const mean = (y, F) => y.reduce((t, x, i) => t + (i ? (x + y[i - 1]) / 2 * (F[i] - F[i - 1]) : 0), 0);
export function solve(s) {
  const key = `${s.k}|${s.m}|${s.w}`; if (memo.has(key)) return memo.get(key);
  let r;
  if (s.k === 'crossing') { const qe = G.map(t => 1 - t), q = G.map(t => 2 - 2 * t), g = q.map(x => B - x); r = { F: G, qe, qp: q, q, g, gp: g, U: cumul(g), profit: mean(G.map((t, i) => 1 + B * t + (1 - t) * q[i] - q[i] ** 2 / 2 - (1 - t) * g[i]), G), first: mean(G.map(t => 1 + B * t + (1 - t) ** 2 / 2), G), pools: [] }; }
  else {
    const z = s.k ? iron(density(s.w), N) : null, F = z ? z.F : G.map(t => 1 - (1 - t) ** s.m), phi = z ? z.phi : G.map(t => t - (1 - t) / s.m), q = up(z ? z.bar : phi), qp = up(phi);
    r = { F, qe: G, qp, q, g: q, gp: qp, U: cumul(q), profit: mean(q.map((x, i) => phi[i] * x - x * x / 2), F), first: mean(G.map(t => t * t / 2), F), pools: z ? z.pools : [] };
  }
  r.rent = mean(r.U, r.F); memo.set(key, r); return r;
}
// Lợi thêm của loại thứ i khi khai loại thứ j, với tiền trả theo công thức bao
export const lie = (g, i) => { const U = cumul(g); return g.map((x, j) => U[j] + (G[i] - G[j]) * x - U[i]); };
export const truthful = g => G.every((_, i) => i % 10 || Math.max(...lie(g, i)) < 1e-9);
export const sound = r => r.q.every((x, i) => (!i || x >= r.q[i - 1] - 1e-9) && x <= r.qe[i] + 1e-9);
export const mount = simple({
  labels: { crossing: { vi: 'Single crossing: loại cao coi trọng đơn vị thêm hơn', en: 'Single crossing: high types value extra units more' }, hazard: { vi: 'φ không giảm', en: 'φ nondecreasing' } },
  init: { m: 1, w: 0.85, x: 0.8 }, broken: { hazard: { x: 0.65 }, crossing: { x: 0.5 } },
  sliders: [['m', { vi: 'Hazard rate', en: 'Hazard rate' }, s => L(`f/(1 − F) = ${num(s.m, 1)}/(1 − θ)`, `f/(1 − F) = ${num(s.m, 1)}/(1 − θ)`), 0.5, 3, 0.1, s => s.k], ['w', { vi: 'Tỷ trọng hai đỉnh', en: 'Weight of the two peaks' }, s => L(`Tỷ trọng hai đỉnh ${num(100 * s.w, 0)}%`, `Weight of the two peaks ${num(100 * s.w, 0)}%`), 0.7, 0.95, 0.05, s => s.k !== 'hazard'],
    ['x', { vi: 'Loại đang xét', en: 'Type considered' }, s => L(`Loại đang xét θ = ${num(s.x, 2)}`, `Type considered θ = ${num(s.x, 2)}`), 0, 1, 0.05]],
  say(s) {
    const r = solve(s), i = Math.round(s.x * N), ok = truthful(r.gp), p = r.pools[0], b = lie(r.gp, i), j = b.indexOf(Math.max(...b));
    return [L(`Lãi kỳ vọng ${num(r.profit, 3)}, so với ${num(r.first, 3)} nếu thấy được loại. Khách giữ lại ${num(r.rent, 3)}. Loại θ = ${num(s.x, 2)} nhận q = ${num(r.q[i], 2)}, mức hiệu quả là ${num(r.qe[i], 2)}.`, `Expected profit ${num(r.profit, 3)}, against ${num(r.first, 3)} if types were seen. Customers keep ${num(r.rent, 3)}. Type θ = ${num(s.x, 2)} gets q = ${num(r.q[i], 2)}; the efficient level is ${num(r.qe[i], 2)}.`),
      s.k === 'crossing' ? L('Loại cao coi trọng món hàng hơn nhưng coi trọng chất lượng thêm ít hơn. Để loại cao khỏi bắt chước, người bán làm chất lượng của loại thấp cao quá mức hiệu quả. Méo đổi chiều, và loại cao nhận ít hơn.', 'High types value the good more but extra quality less. To keep them from copying, the seller raises the quality of low types above the efficient level. The distortion changes direction, and high types get less.')
        : s.k ? L(`Giữa hai đỉnh ít khách nên φ tụt (đường đỏ).${b[j] > 1e-6 ? ` Nếu bán theo φ, loại θ = ${num(s.x, 2)} khai θ = ${num(G[j], 2)} thì được hơn.` : ''} Nghiệm đúng gộp các loại${p ? ` từ ${num(p.a, 2)} tới ${num(p.b, 2)}` : ''} vào một chất lượng.`, `Few customers lie between the peaks, so φ falls (red curve).${b[j] > 1e-6 ? ` If quality followed φ, type θ = ${num(s.x, 2)} would gain by reporting θ = ${num(G[j], 2)}.` : ''} The correct solution pools the types${p ? ` from ${num(p.a, 2)} to ${num(p.b, 2)}` : ''} at one quality.`)
          : L('Loại cao nhất nhận mức hiệu quả. Mọi loại ở giữa 0 và 1 nhận ít hơn, vì chất lượng của họ là thứ loại cao hơn có thể bắt chước. Loại có φ âm không được phục vụ. Không ai khai sai mà được lợi.', 'The highest type gets the efficient level. All types between 0 and 1 get less, because their quality is what higher types could copy. Types with negative φ are not served. No false report pays.'),
      [[ok, L('Chất lượng chọn từng điểm theo φ thực hiện được', 'Quality chosen pointwise by φ can be implemented'), L('Chất lượng chọn từng điểm theo φ khiến khách khai sai', 'Quality chosen pointwise by φ makes customers misreport')], [sound(r), L('Loại cao nhận nhiều hơn, không ai nhận quá mức hiệu quả', 'Higher types get more, and nobody gets more than is efficient'), L('Loại cao nhận ít hơn, và có loại nhận quá mức hiệu quả', 'Higher types get less, and some get more than is efficient')]]];
  },
  plots: [[{ vi: 'Chất lượng theo loại (đứt: mức hiệu quả)', en: 'Quality against type (dashed: efficient level)' }, (s, F) => {
    const r = solve(s), c = s.k === 'crossing', P = F({ x: [0, 1.02], y: c ? [0, 2.1] : [0, 1.05], sx: 0.25, sy: c ? 0.5 : 0.25, xl: 'θ', yl: 'q' }), i = Math.round(s.x * N), xy = a => a.map((y, j) => [G[j], y]);
    P.curve('dash', xy(r.qe)); if (s.k === 'hazard') P.curve('faint red thin2', xy(r.qp)); P.curve(c ? 'main red' : 'main', xy(r.q)); P.line('dash', s.x, 0, s.x, r.q[i]); P.dot('dot', s.x, r.q[i], 6);
  }], [{ vi: 'Lợi thêm của loại đang xét khi khai loại khác (đỏ: theo điều kiện bị phá)', en: 'Gain of the chosen type from reporting another (red: broken condition)' }, (s, F) => {
    const r = solve(s), i = Math.round(s.x * N), h = s.k === 'hazard', P = F({ x: [0, 1.02], y: h ? [-0.1, 0.05] : s.k ? [-1, 0.5] : [-0.4, 0.2], sx: 0.25, sy: h ? 0.05 : s.k ? 0.5 : 0.2, xl: L('loại được khai', 'reported type'), left: 42 }), xy = a => a.map((y, j) => [G[j], y]);
    P.curve(s.k === 'crossing' ? 'main red' : 'main', xy(lie(r.g, i))); P.dot('dot', s.x, 0, 6);
    if (h) { const b = lie(r.gp, i), j = b.indexOf(Math.max(...b)); P.curve('faint red thin2', xy(b)); if (b[j] > 1e-6) P.dot('dot red', G[j], b[j], 5); }
  }]],
});
