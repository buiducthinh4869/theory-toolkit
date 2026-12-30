// Tiến bộ kỹ thuật có định hướng, bản lab equipment. Ban đầu H = L = 1 và nền kinh tế tăng trưởng cân bằng. Ở t = 0, H tăng lên x. Đường chuyển tiếp giải bằng tích phân ngược từ điểm tăng trưởng cân bằng mới.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['elastic', 'substitute'];
export const A = 1 / 3, RHO = 0.03, SG = 2, RSTAR = 0.07, G = (RSTAR - RHO) / SG;   // tỷ trọng máy, chiết khấu, CRRA, lãi suất và tốc độ tăng dài hạn
export const goods = f => 1 + (f - 1) / (1 - A);                 // độ co giãn giữa hai hàng, từ độ co giãn f giữa H và L
// [p_L^{1/(1-α)}, p_H^{1/(1-α)}] khi công nghệ là n = N_H/N_L và cung là h; γ = 1/2
export function price(n, h, f) {
  const p1 = (n * h) ** (-1 / f), w = 0.5 ** goods(f), a = f - 1;          // p1 = (p_H/p_L)^{1/(1-α)}; (1-α)(ε-1) = f - 1
  const pl = (w + w * p1 ** -a) ** (1 / a);
  return [pl, pl * p1];
}
export const premium = (n, h, f) => { const [l, u] = price(n, h, f); return n * u / l; };
export const nstar = (h, f) => h ** (f - 1);                               // η_H = η_L, γ = 1/2
// Hiệu suất nghiên cứu, chọn để lãi suất dài hạn là RSTAR khi H = x
export const eta = (x, f) => RSTAR / ((1 - A) * price(nstar(x, f), x, f)[0]);
export const net = (nl, nh, x, f) => { const [l, u] = price(nh / nl, x, f); return (1 / A - A) * (l * nl + u * nh * x); };   // sản lượng trừ máy
// Chuyển tiếp sau cú sốc: chỉ loại nghiên cứu đang có lời hoạt động. Trả về [t, N_H/N_L, C, lãi suất]
export function transition(x, f, steps = 160) {
  const up = nstar(x, f) > 1, top = up ? nstar(x, f) : 1 / nstar(x, f), e = eta(x, f), i = up ? 1 : 0, F = up ? x : 1;
  const n = s => (up ? s : 1 / s), out = s => (up ? net(1, s, x, f) : net(s, 1, x, f)), r = s => e * (1 - A) * price(n(s), x, f)[i] * F;
  const d = (s, c) => { const v = e * (out(s) - c); return [c * (r(s) - RHO) / SG / v, 1 / v]; };
  let s = top, c = out(top) - G * (1 + top) / e, t = 0; const h = (1 - top) / steps, P = [[0, s, c]];
  for (let k = 0; k < steps; k++) {
    const a = d(s, c), b = d(s + h / 2, c + h / 2 * a[0]), g = d(s + h / 2, c + h / 2 * b[0]), z = d(s + h, c + h * g[0]);
    c += h * (a[0] + 2 * b[0] + 2 * g[0] + z[0]) / 6; t += h * (a[1] + 2 * b[1] + 2 * g[1] + z[1]) / 6; s += h; P.push([t, s, c]);
  }
  return P.reverse().map(([u, v, w]) => [u - t, n(v), w, r(v)]);
}
const BOX = { base: [-0.6, 1.2, 0.4], elastic: [-0.9, 0.6, 0.3], substitute: [-2, 1, 0.5] }, LEV = { base: [0.5, 3, 0.5], elastic: [0.4, 1.1, 0.2], substitute: [0, 1.1, 0.2] };
const own = k => s => (s.k || 'base') !== k, f = s => s[s.k || 'base'], lab = s => L(`Co giãn giữa H và L: ${num(f(s), 1)}`, `Elasticity between H and L: ${num(f(s), 1)}`), name = { vi: 'Độ co giãn giữa hai loại lao động', en: 'Elasticity between the two kinds of labor' };
let memo = {};
const run = s => { const k = `${f(s)}|${s.x}`; return memo.k === k ? memo.v : (memo = { k, v: transition(s.x, f(s)) }).v; };
export const mount = simple({
  labels: { elastic: { vi: 'Nếu hai hàng thay thế nhau: co giãn giữa H và L trên 2', en: 'If the goods are substitutes: elasticity of H and L above 2' }, substitute: { vi: 'Hai hàng là hàng thay thế', en: 'The two goods are substitutes' } },
  init: { base: 2.5, elastic: 1.4, substitute: 0.6, x: 2 }, broken: { elastic: {}, substitute: {} },
  sliders: [['x', { vi: 'Cung H/L tăng lên gấp', en: 'H/L is multiplied by' }, s => L(`H/L tăng gấp ${num(s.x, 1)}`, `H/L is multiplied by ${num(s.x, 1)}`), 1.2, 2.5, 0.1],
    ['base', name, lab, 2.1, 3, 0.1, own('base')], ['elastic', name, lab, 1.1, 1.9, 0.1, own('elastic')], ['substitute', name, lab, 0.5, 0.9, 0.1, own('substitute')]],
  say(s) {
    const e = f(s), P = run(s), n = nstar(s.x, e), a = premium(1, s.x, e), b = premium(n, s.x, e), T = P.at(-1)[0];
    return [L(`Lương H/L: trước cú sốc 1, ngay sau ${num(a, 2)}, dài hạn ${num(b, 2)}. Tỷ lệ máy N_H/N_L: từ 1 tới ${num(n, 2)} sau ${num(T, 0)} năm.`, `Wage of H over L: 1 before the shock, ${num(a, 2)} right after, ${num(b, 2)} in the long run. Machine ratio N_H/N_L: from 1 to ${num(n, 2)} in ${num(T, 0)} years.`),
      s.k === 'substitute' ? L('Hai hàng bổ sung cho nhau, và co giãn giữa H và L cũng dưới 1. Hàng của H rẻ đi nhanh, nên nghiên cứu chuyển sang máy cho L. Nhưng khi hai hàng bổ sung, thêm máy cho L lại làm người ta cần H hơn, nên công nghệ vẫn nghiêng về H.', 'The two goods are complements, and the elasticity between H and L is below 1 too. The good made by H becomes cheap quickly, so research moves to machines for L. But with complements more machines for L raise the need for H, so technology is still biased toward H.')
        : s.k ? L('Nhiều H hơn vẫn kéo nghiên cứu về phía H và lương H hồi lại một phần. Phần hồi này không đủ bù cú giảm ban đầu, nên đường cầu dài hạn vẫn dốc xuống.', 'More H still pulls research toward H, and the wage of H recovers in part. The recovery does not make up for the initial fall, so the long-run demand curve still slopes down.')
          : L('Lương tương đối của H giảm ngay, vì có nhiều H hơn. Sau đó chỉ máy cho H được nghiên cứu, và lương H vượt mức ban đầu. Đường cầu dài hạn dốc lên.', 'The relative wage of H falls at once because there is more H. After that only machines for H are developed, and the wage of H passes its initial level. The long-run demand curve slopes up.'),
      [[b > a, L('Công nghệ nghiêng về yếu tố dồi dào hơn', 'Technology is biased toward the more abundant factor'), ''], [n > 1, L('Tỷ lệ máy N_H/N_L tăng', 'The machine ratio N_H/N_L rises'), L('Tỷ lệ máy N_H/N_L giảm', 'The machine ratio N_H/N_L falls')], [b > 1, L('Lương H/L dài hạn cao hơn trước cú sốc', 'The long-run wage of H over L is above its initial level'), L('Lương H/L dài hạn thấp hơn trước cú sốc', 'The long-run wage of H over L is below its initial level')]]];
  },
  plots: [[{ vi: 'Cầu tương đối về H (mảnh: công nghệ cố định, đậm: dài hạn)', en: 'Relative demand for H (thin: fixed technology, bold: long run)' }, (s, F) => {
    const e = f(s), [lo, hi, st] = BOX[s.k || 'base'], P = F({ x: [-0.1, 1.05], y: [lo, hi], sx: 0.5, sy: st, xl: 'ln H/L', yl: L('ln lương H/L', 'ln wage H/L') }), u = Math.log(s.x), n = nstar(s.x, e), X = range(-0.1, 1.05, 60), w = (m, v) => Math.log(premium(m, Math.exp(v), e));
    P.line('dash', u, lo, u, hi); P.curve('faint', X.map(v => [v, w(1, v)])); P.curve('dash', X.map(v => [v, w(n, v)])); P.curve(s.k ? 'main red' : 'main', X.map(v => [v, w(nstar(Math.exp(v), e), v)]));
    const a = w(1, u), b = w(n, u); P.dot('hole', 0, 0, 5); P.dot('hole', u, a, 5); P.dot(b > 0 ? 'dot' : 'dot red', u, b, 5);
    P.text('', 0, 0, 'A', { dx: 9, dy: -9 }); P.text('', u, a, 'B', { dx: -10, dy: 16, anchor: 'end' }); P.text('', u, b, 'C', { dx: -8, dy: -11, anchor: 'end' });
  }], [{ vi: 'Lương H/L theo năm (đứt: mức trước cú sốc)', en: 'Wage of H over L by year (dashed: level before the shock)' }, (s, F) => {
    const e = f(s), R = run(s), T = R.at(-1)[0], [lo, hi, st] = LEV[s.k || 'base'], X = Math.max(20, Math.ceil(T * 1.35 / 10) * 10), P = F({ x: [-X / 8, X], y: [lo, hi], sx: X > 60 ? 20 : 10, sy: st, xl: L('năm', 'year') }), b = premium(nstar(s.x, e), s.x, e), c = s.k ? 'main red' : 'main';
    P.line('dash', -X / 8, 1, X, 1); P.line('main', -X / 8, 1, 0, 1); P.line('faint', 0, 1, 0, R[0] && premium(1, s.x, e)); P.curve(c, [...R.map(([t, n]) => [t, premium(n, s.x, e)]), [X, b]]); P.dot('hole', 0, premium(1, s.x, e), 5); P.dot(b > 1 ? 'dot' : 'dot red', T, b, 5);
    P.text('', 0, premium(1, s.x, e), 'B', { dx: 9, dy: 16 }); P.text('', T, b, 'C', { dx: 0, dy: b > 1 ? -12 : 20, anchor: 'middle' });
  }]],
});
