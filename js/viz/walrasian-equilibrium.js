// Hai người: u1 = √x + √y với ω1 = (1, e); u2 = y − (x − 1)² với ω2 = (2, 1). Giá (p, 1). Phá: e = 0, không có cân bằng.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['interior'];
export const d1 = (p, e) => { const w = p + e; return [w / (p * (1 + p)), w * p / (1 + p)]; };
export const d2 = p => { const x = Math.max(0, 1 - p / 2); return [x, 2 * p + 1 - p * x]; };
export const z1 = (p, e) => d1(p, e)[0] + d2(p)[0] - 3;
export const equilibrium = e => { if (e <= 0) return null; let a = 1e-9, b = 50; for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (z1(c, e) > 0) a = c; else b = c; } return (a + b) / 2; };
export const mount = simple({
  labels: { interior: { vi: 'Người 1 có cả hai hàng', en: 'Person 1 owns both goods' } }, init: { p: 0.8, e: 1 }, broken: { interior: { e: 0 } },
  sliders: [['p', { vi: 'Giá tương đối của hàng 1', en: 'Relative price of good 1' }, s => L(`Giá hàng 1: p = ${num(s.p, 2)}`, `Price of good 1: p = ${num(s.p, 2)}`), 0.03, 1, 0.01], ['e', { vi: 'Lượng hàng 2 người 1 có', en: 'Good 2 owned by person 1' }, s => L(`Người 1 có ${num(s.e, 2)} hàng 2`, `Person 1 owns ${num(s.e, 2)} of good 2`), 0.1, 1, 0.05, s => s.k]],
  say(s) {
    const e = s.k ? 0 : s.e, a = d1(s.p, e), b = d2(s.p), z = z1(s.p, e), q = equilibrium(e), z2 = a[1] + b[1] - 1 - e;
    return [L(`Cầu dư hàng 1: ${num(z, 2)}. Cầu dư hàng 2: ${num(z2, 2)}. Giá trị tổng: ${num(Math.abs(s.p * z + z2), 2)}.`, `Excess demand for good 1: ${num(z, 2)}. For good 2: ${num(z2, 2)}. Total value: ${num(Math.abs(s.p * z + z2), 2)}.`),
      s.k ? L('Người 1 chỉ có hàng 1. Khi giá hàng 1 giảm, người đó nghèo đi cùng tốc độ, nên cầu không bùng lên. Hàng 1 thừa ở mọi giá dương.', 'Person 1 owns only good 1. As its price falls that person becomes poorer at the same rate, so demand does not explode. Good 1 is in excess supply at every positive price.') : L(`Mọi thị trường khớp ở p = ${num(q, 3)}. Kéo giá: hai điểm mong muốn trong hộp chỉ trùng nhau ở giá đó.`, `All markets clear at p = ${num(q, 3)}. Move the price: the two desired points in the box coincide only at that price.`),
      [[!!q, L('Có giá làm mọi thị trường khớp', 'Some price clears every market'), L('Không giá nào làm thị trường khớp', 'No price clears the markets')], [true, L('Luật Walras đúng ở mọi giá', 'Walras’ law holds at every price'), '']]];
  },
  plots: [[{ vi: 'Hộp Edgeworth (chấm đặc: người 1 muốn, vòng tròn: người 2 muốn)', en: 'Edgeworth box (solid dot: wanted by 1, ring: wanted by 2)' }, (s, F) => {
    const e = s.k ? 0 : s.e, H = 1 + e, P = F({ x: [0, 3.1], y: [-1.6, 2.3], sx: 1, sy: 0.5, xl: L('hàng 1', 'good 1'), yl: L('hàng 2', 'good 2') }), a = d1(s.p, e), b = d2(s.p);
    P.curve('faint', [[0, H], [3, H], [3, 0], [0, 0]]); P.curve('main', [[Math.max(0, 1 - (H - e) / s.p), Math.min(H, e + s.p)], [Math.min(3, 1 + e / s.p), Math.max(0, e - 2 * s.p)]]);
    P.dot('dot', 1, e, 3); P.text('', 1, e, L('ω', 'ω'), { dx: 7, dy: -5 }); P.dot('dot', a[0], a[1], 5); P.dot('hole', 3 - b[0], H - b[1], 6);
  }], [{ vi: 'Cầu dư hàng 1 theo giá', en: 'Excess demand for good 1 against its price' }, (s, F) => {
    const e = s.k ? 0 : s.e, P = F({ x: [0, 1.02], y: [-3, 3], sx: 0.25, sy: 1, xl: 'p' }), q = equilibrium(e); P.line('faint', 0, 0, 1.02, 0);
    P.curve(s.k ? 'main red' : 'main', range(0.02, 1, 300).map(p => [p, z1(p, e)]).filter(([, z]) => z < 3)); P.dot(s.k ? 'dot red' : 'dot', s.p, z1(s.p, e), 5); if (q) P.dot('hole', q, 0, 5);
  }]],
});
