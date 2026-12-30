// Trái: hai hàng, lợi ích tựa tuyến tính bậc hai, giá sản xuất bằng 1, thu nhập thuế R cho trước. Quy tắc Ramsey so với quy tắc nghịch độ co giãn.
// Phải: hàng cuối làm từ lao động và năng lượng, lợi nhuận không bị đánh thuế. Phúc lợi khi đánh thuế năng lượng và chỉnh thuế hàng cuối để giữ R = 1.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['cross', 'profits'];
export const D = [4, 3];                                   // a − p
export const inv = g => { const k = 1 / (1 - g * g); return [[k, -g * k], [-g * k, k]]; };      // B⁻¹ với B = [[1, g], [g, 1]]
export const mul = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
export const quantity = (g, t) => mul(inv(g), [D[0] - t[0], D[1] - t[1]]);
export const revenue = (g, t) => dot(t, quantity(g, t));
export const loss = (g, t) => dot(t, mul(inv(g), t)) / 2;  // phần mất mát ngoài số thuế thu được
export const ramsey = (g, R) => { const m = dot(D, mul(inv(g), D)), s = (1 - Math.sqrt(1 - 4 * R / m)) / 2; return D.map(d => s * d); };
// Thuế thỏa t_k/q_k = c/η_k với độ co giãn bù của chính hàng k, tính tại điểm có thuế
const ruleAt = (g, c) => { const a = 1 + c, k = c / (a * a - g * g); return [k * (a * D[0] - g * D[1]), k * (a * D[1] - g * D[0])]; };
export const inverse = (g, R) => { let a = 0, b = 0; while (revenue(g, ruleAt(g, b)) < R && b < 5) b += 0.01; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (revenue(g, ruleAt(g, c)) < R) a = c; else b = c; } return ruleAt(g, b); };
export const cut = (g, t) => { const x = quantity(g, t); return mul(inv(g), t).map((v, k) => v / x[k]); };   // Σ t S / x, đổi dấu
// Hàng cuối: 4x − x²/2, x = (2√(nm))^ν, năng lượng có giá 1 + s, e = 1/ν. Trả về lượng x và phúc lợi (đã trừ 1 đơn vị lao động nhà nước dùng) khi số thuế thu được bằng 1.
export const make = (nu, s) => {
  const e = 1 / nu, y = Math.sqrt(1 + s), k = (y + 1 / y) / 2, rev = x => (4 - x) * x - ((e - 1) * y + k) * x ** e;
  let a = 0, b = 4; for (let i = 0; i < 80; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (rev(c) < rev(d)) a = c; else b = d; }
  if (rev(a) < 1) return null;
  b = 4; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (rev(c) > 1) a = c; else b = c; }
  return { x: a, W: 4 * a - a * a / 2 - k * a ** e - 1 };
};
export const gain = (nu, s) => make(nu, s).W - make(nu, 0).W;
export const best = nu => range(-0.6, 0.6, 240).reduce((m, s) => (gain(nu, s) > gain(nu, m) + 1e-9 ? s : m), 0);
export const mount = simple({
  labels: { cross: { vi: 'Không có hiệu ứng chéo', en: 'No cross-price effects' }, profits: { vi: 'Không có lợi nhuận ngoài thuế', en: 'No untaxed profits' } },
  init: { g: 0, R: 1.56, nu: 1, s: -0.36 }, broken: { cross: { g: 0.5 }, profits: { nu: 0.5 } },
  sliders: [['R', { vi: 'Số thuế phải thu R', en: 'Required revenue R' }, s => L(`Số thuế phải thu R = ${num(s.R, 2)}`, `Required revenue R = ${num(s.R, 2)}`), 0.5, 3, 0.02, s => s.k === 'profits'],
    ['g', { vi: 'Hiệu ứng chéo γ', en: 'Cross effect γ' }, s => L(`Hiệu ứng chéo γ = ${num(s.g, 2)}`, `Cross effect γ = ${num(s.g, 2)}`), -0.6, 0.6, 0.05, s => s.k !== 'cross'],
    ['s', { vi: 'Thuế năng lượng s', en: 'Energy tax s' }, s => L(`Thuế năng lượng s = ${num(100 * s.s, 0)}%`, `Energy tax s = ${num(100 * s.s, 0)}%`), -0.6, 0.6, 0.02, s => s.k === 'cross'],
    ['nu', { vi: 'Lợi suất theo quy mô ν', en: 'Returns to scale ν' }, s => L(`Lợi suất theo quy mô ν = ${num(s.nu, 2)}`, `Returns to scale ν = ${num(s.nu, 2)}`), 0.5, 1, 0.05, s => s.k !== 'profits']],
  say(s) {
    const t = ramsey(s.g, s.R), i = inverse(s.g, s.R), c = cut(s.g, t), a = loss(s.g, t), b = loss(s.g, i), same = b < a * 1.0001, o = best(s.nu), G = gain(s.nu, s.s), pc = v => num(100 * v, 0) + '%';
    return [L(`Trái: Ramsey (${num(t[0], 2)}; ${num(t[1], 2)}), mất mát ${num(a, 3)}. Nghịch độ co giãn (${num(i[0], 2)}; ${num(i[1], 2)}), mất mát ${num(b, 3)}. Phải: thuế năng lượng ${pc(s.s)} đổi phúc lợi ${num(G, 3)}.`, `Left: Ramsey (${num(t[0], 2)}, ${num(t[1], 2)}), loss ${num(a, 3)}. Inverse elasticity (${num(i[0], 2)}, ${num(i[1], 2)}), loss ${num(b, 3)}. Right: an energy tax of ${pc(s.s)} changes welfare by ${num(G, 3)}.`),
      s.k === 'cross' ? L('Thuế trên hàng 1 cũng đổi cầu của hàng 2 (γ dương: hai hàng thay thế nhau). Quy tắc nghịch độ co giãn chỉ nhìn cầu của từng hàng theo giá của chính nó, nên rời khỏi điểm tiếp xúc khi γ khác 0. Quy tắc Ramsey tính cả hiệu ứng chéo.', 'A tax on good 1 also moves the demand for good 2 (γ positive: substitutes). The inverse elasticity rule looks only at own-price responses, so it leaves the tangency point when γ is not 0. The Ramsey rule includes the cross effects.')
        : s.k === 'profits' ? L('Khi ν nhỏ hơn 1, hãng có lợi nhuận mà nhà nước không đánh thuế được. Trợ giá năng lượng và tăng thuế hàng cuối làm lợi nhuận tính trên mỗi mức sản lượng nhỏ lại. Đó là một cách thu gián tiếp phần lợi nhuận, và nó đáng giá hơn méo mó sản xuất ban đầu.', 'When ν is below 1 the firm earns profits that cannot be taxed. Subsidizing energy and taxing the final good more shrinks profit at each level of output. This collects part of the profit indirectly, and at first it is worth more than the distortion of production.')
          : L('Trái: đường thu R tiếp xúc với đường bàng quan của người tiêu dùng tại nghiệm Ramsey, và quy tắc nghịch độ co giãn cho cùng một điểm. Phải: hãng không có lợi nhuận, nên thuế hay trợ giá năng lượng chỉ làm sản xuất lãng phí.', 'Left: the curve that raises R touches an indifference curve of the consumer at the Ramsey solution, and the inverse elasticity rule selects the same point. Right: firms earn no profit, so a tax or subsidy on energy only wastes resources.'),
      [[Math.abs(c[0] - c[1]) < 1e-6, L(`Ramsey: cầu bù của cả hai hàng giảm cùng tỷ lệ κ = ${num(c[0], 3)}`, `Ramsey: compensated demand for both goods falls by the same proportion κ = ${num(c[0], 3)}`), ''],
        [same, L('Quy tắc nghịch độ co giãn là tối ưu', 'The inverse elasticity rule is optimal'), L(`Quy tắc nghịch độ co giãn mất thêm ${num(100 * (b / a - 1), 1)}%`, `The inverse elasticity rule loses ${num(100 * (b / a - 1), 1)}% more`)],
        [Math.abs(o) < 1e-9, L('Không đánh thuế năng lượng là tốt nhất', 'Leaving energy untaxed is best'), L(`Tốt nhất là s ≈ ${pc(o)}: sản xuất không hiệu quả`, `The best choice is s ≈ ${pc(o)}: production is inefficient`)]]];
  },
  plots: [[{ vi: 'Hai mức thuế (đậm: thu đúng R, đứt: bàng quan)', en: 'The two tax rates (solid: raises R, dashed: indifference)' }, (s, F) => {
    const P = F({ x: [0, 1.2], y: [0, 1.2], sx: 0.2, sy: 0.2, xl: 't₁', yl: 't₂' }), t = ramsey(s.g, s.R), i = inverse(s.g, s.R), M = inv(s.g), c = D.map(d => d / 2), r0 = dot(c, mul(M, c)) - s.R, e = D.map((d, k) => d - t[k]), r1 = dot(e, mul(M, e));
    const ell = (o, r) => range(0, 2 * Math.PI, 720).map(a => { const u = [Math.cos(a), Math.sin(a)], q = Math.sqrt(r / dot(u, mul(M, u))); return [o[0] + q * u[0], o[1] + q * u[1]]; });
    P.curve('main', ell(c, r0)); P.curve('dash', ell(D, r1)); P.dot(s.k === 'cross' && Math.hypot(t[0] - i[0], t[1] - i[1]) > 1e-3 ? 'dot red' : 'hole', i[0], i[1], s.k === 'cross' ? 5 : 9); P.dot('dot', t[0], t[1], 5);
    P.text('', 1.2, 1.1, L('chấm: Ramsey', 'dot: Ramsey'), { anchor: 'end' }); P.text(s.k === 'cross' ? 'red' : '', 1.2, 1, L(s.k === 'cross' ? 'đỏ: nghịch độ co giãn' : 'vòng: nghịch độ co giãn', s.k === 'cross' ? 'red: inverse elasticity' : 'ring: inverse elasticity'), { anchor: 'end' });
  }], [{ vi: 'Thay đổi phúc lợi theo thuế năng lượng', en: 'Change in welfare against the energy tax' }, (s, F) => {
    const P = F({ x: [-0.62, 0.62], y: [-0.3, 0.1], sx: 0.2, sy: 0.1, xl: 's' }), o = best(s.nu), red = s.k === 'profits' && o !== 0;
    P.line('faint', -0.62, 0, 0.62, 0); P.curve(red ? 'main red' : 'main', range(-0.6, 0.6, 80).map(x => [x, gain(s.nu, x)])); P.line('dash', o, -0.3, o, gain(s.nu, o)); P.dot('hole', o, gain(s.nu, o), 5); P.dot(red ? 'dot red' : 'dot', s.s, gain(s.nu, s.s), 6);
  }]],
});
