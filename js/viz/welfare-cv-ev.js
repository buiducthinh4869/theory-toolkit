// Giá hàng 1 đổi từ 1 sang p, p2 = 1, W = 8. Mặc định tựa tuyến tính u = 2A√x1 + x2; phá: u = √(x1 x2).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['quasi'];
export const W = 8, A = 2;
export const x1 = (k, p, w = W) => (k ? w / (2 * p) : (A / p) ** 2);
export const v = (k, p, w = W) => (k ? w / (2 * Math.sqrt(p)) : w + A * A / p);
export const e = (k, p, U) => (k ? 2 * U * Math.sqrt(p) : U - A * A / p);
export const h1 = (k, p, U) => (k ? U / Math.sqrt(p) : (A / p) ** 2);
export const cs = (k, p) => (k ? -W / 2 * Math.log(p) : A * A * (1 / p - 1));
export const EV = (k, p) => e(k, 1, v(k, p)) - W, CV = (k, p) => W - e(k, p, v(k, 1));
export const mount = simple({
  labels: { quasi: { vi: 'Cầu hàng 1 không phụ thuộc thu nhập', en: 'Demand for good 1 does not depend on income' } }, init: { p: 2 }, broken: { quasi: { p: 3 } },
  sliders: [['p', { vi: 'Giá mới p₁', en: 'New price p₁' }, s => L(`Giá p₁ từ 1 thành ${num(s.p, 1)}`, `Price p₁ from 1 to ${num(s.p, 1)}`), 0.7, 4, 0.1]],
  say(s) {
    const a = CV(s.k, s.p), b = cs(s.k, s.p), c = EV(s.k, s.p), eq = Math.abs(a - c) < 1e-9, T = (s.p - 1) * x1(s.k, s.p);
    return [`CV = ${num(a)}, ΔCS = ${num(b)}, EV = ${num(c)}.` + (s.p > 1 ? L(` Nếu là thuế: thu ${num(T)}, mất mát vô ích ${num(-c - T)}.`, ` If this is a tax: revenue ${num(T)}, deadweight loss ${num(-c - T)}.`) : ''),
      s.k ? L('Hai đường Hicks ứng với mức sống cũ và mức sống mới tách nhau. Cầu Marshall đi từ đường này sang đường kia khi giá đổi, nên diện tích của nó nằm giữa.', 'The Hicksian curves for the old and the new standard of living separate. Marshallian demand moves from one to the other as the price changes, so its area lies in between.') : L('Lượng mua hàng 1 không đổi theo thu nhập, nên hai đường Hicks và đường Marshall là một. Chỉ có một diện tích.', 'The quantity of good 1 does not change with income, so the two Hicksian curves and the Marshallian curve are one. There is only one area.'),
      [[a <= b + 1e-9 && b <= c + 1e-9, 'CV ≤ ΔCS ≤ EV', 'CV ≤ ΔCS ≤ EV'], [eq, 'CV = ΔCS = EV', L('Ba số khác nhau', 'The three numbers differ')]]];
  },
  plots: [[{ vi: 'Cầu hàng 1 theo giá (tô: ΔCS)', en: 'Demand for good 1 against its price (shaded: ΔCS)' }, (s, F) => {
    const P = F({ x: [0.4, 4.2], y: [0, 9], sx: 1, sy: 2, xl: 'p₁', yl: 'x₁' }), X = range(0.45, 4.2, 160), u0 = v(s.k, 1), u1 = v(s.k, s.p), [a, b] = [Math.min(1, s.p), Math.max(1, s.p)];
    if (b > a) P.poly([[a, 0], ...range(a, b, 60).map(p => [p, x1(s.k, p)]), [b, 0]]);
    if (s.k) { P.curve('dash', X.map(p => [p, h1(s.k, p, u0)])); P.curve('main red', X.map(p => [p, h1(s.k, p, u1)])); P.text('', 3.9, h1(s.k, 3.9, u0), 'h(u⁰)', { anchor: 'end', dy: -8 }); P.text('', 0.5, h1(s.k, 0.5, u1), 'h(u¹)', { dx: 0, dy: 34 }); }
    P.curve('main', X.map(p => [p, x1(s.k, p)])); P.line('faint', 1, 0, 1, 9); P.line('faint', s.p, 0, s.p, 9); P.dot('hole', 1, x1(s.k, 1), 5); P.dot('dot', s.p, x1(s.k, s.p), 5);
  }], [{ vi: 'Ba thước đo theo giá mới', en: 'The three measures against the new price' }, (s, F) => {
    const P = F({ x: [0.4, 4.2], y: [-9, 5], sx: 1, sy: 2, xl: 'p₁', yl: '' }), X = range(0.7, 4, 140);
    if (s.k) { P.curve('dash', X.map(p => [p, CV(s.k, p)])); P.curve('main red', X.map(p => [p, EV(s.k, p)])); P.text('', 3.9, CV(s.k, 3.9), 'CV', { anchor: 'end', dy: 18 }); P.text('', 3.9, EV(s.k, 3.9), 'EV', { anchor: 'end', dy: -8 }); P.dot('hole', s.p, CV(s.k, s.p), 5); P.dot('dot red', s.p, EV(s.k, s.p), 5); }
    P.curve('main', X.map(p => [p, cs(s.k, p)])); P.dot('dot', s.p, cs(s.k, s.p), 5);
  }]],
});
