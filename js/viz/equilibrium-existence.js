// Hai hàng, giá (p, 1 − p). Trái: cầu dư hàng 1. Phải: quy tắc F trên [ε, 1 − ε] và điểm bất động.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['convex', 'bound'];
// Mặc định: hai người Cobb–Douglas với trọng số a và 1/2, mỗi người có (1, 1). convex: người 1 có u = x² + y². bound: ω1 = (1, 0), u2 = y − (x − 1)².
export function z1(k, p, a = 0.7) {
  if (k === 'convex') return (p < 0.5 ? 1 / p : 0) + 0.5 / p - 2;
  if (k === 'bound') { const r = p / (1 - p); return 1 / (1 + r) + Math.max(0, 1 - r / 2) - 3; }
  return (a + 0.5) / p - 2;
}
// Điểm mà z1 đổi dấu từ dương sang âm trong [ε, 1 − ε], hoặc đầu mút
export function fixed(k, eps, a = 0.7) {
  let lo = eps, hi = 1 - eps; if (z1(k, lo, a) < 0) return lo; if (z1(k, hi, a) > 0) return hi;
  for (let i = 0; i < 100; i++) { const c = (lo + hi) / 2; if (z1(k, c, a) > 0) lo = c; else hi = c; } return (lo + hi) / 2;
}
export const gap = n => (n % 2 ? 1 / (2 * n) : 0);
export const mount = simple({
  labels: { convex: { vi: 'Sở thích lồi', en: 'Convex preferences' }, bound: { vi: 'Cầu bùng lên ở biên', en: 'Demand explodes at the boundary' } }, init: { a: 0.7, e: 0.1, n: 1 }, broken: { convex: {}, bound: {} },
  sliders: [['a', { vi: 'Phần ngân sách người 1 dành cho hàng 1', en: 'Budget share of good 1 for person 1' }, s => L(`Người 1 dành ${num(s.a, 2)} cho hàng 1`, `Person 1 spends ${num(s.a, 2)} on good 1`), 0.1, 0.9, 0.05, s => s.k], ['e', { vi: 'Dải sát biên bị cắt', en: 'Strip cut off near the boundary' }, s => L(`Cắt bỏ ε = ${num(s.e, 2)}`, `Cut off ε = ${num(s.e, 2)}`), 0.02, 0.45, 0.01, s => s.k === 'convex'], ['n', { vi: 'Số người mỗi kiểu', en: 'People of each type' }, s => L(`Số người mỗi kiểu: ${s.n}`, `People of each type: ${s.n}`), 1, 9, 2, s => s.k !== 'convex']],
  say(s) {
    if (s.k === 'convex') return [L(`Ở giá (½; ½), độ lệch nhỏ nhất trên đầu người: ${num(gap(s.n), 3)}.`, `At prices (½, ½) the smallest gap per person is ${num(gap(s.n), 3)}.`), L('Người kiểu 1 mua hết hàng rẻ hơn, nên cầu nhảy qua mức cung ở p = ½ mà không chạm. Với số người lẻ ở mỗi kiểu, không chia đều được. Số người càng lớn, độ lệch trên đầu người càng nhỏ. Với số chẵn thì khớp đúng.', 'Type 1 buys only the cheaper good, so demand jumps over supply at p = ½ without touching it. With an odd number of each type an even split is impossible. The more people, the smaller the gap per person. With an even number the market clears exactly.'), [[false, '', L('Không có giá cân bằng', 'No equilibrium price')], [false, '', L('Cầu của người 1 không có giá trị lồi', 'The demand of person 1 is not convex valued')]]];
    const f = fixed(s.k, s.e, s.a), z = z1(s.k, f, s.a), inside = Math.abs(z) < 1e-6;
    return [L(`Điểm bất động trên tập đã cắt: p = ${num(f, 3)}. Cầu dư hàng 1 ở đó: ${num(z, 2)}.`, `Fixed point on the cut set: p = ${num(f, 3)}. Excess demand for good 1 there: ${num(z, 2)}.`),
      s.k ? L('Hàng 1 thừa ở mọi giá. Điểm bất động luôn dính ở mép ε và trượt về 0 khi ε nhỏ dần. Giới hạn nằm ở biên, nơi người 1 không có lựa chọn tối ưu.', 'Good 1 is in excess supply at every price. The fixed point sticks to the edge ε and slides to 0 as ε shrinks. The limit is on the boundary, where person 1 has no optimal choice.') : inside ? L('Ở điểm bất động này cầu dư bằng 0: đây là giá cân bằng.', 'Excess demand is 0 at this fixed point: it is the equilibrium price.') : L('Dải cắt quá rộng: điểm bất động dính ở mép và chưa phải cân bằng. Giảm ε.', 'The strip is too wide: the fixed point sticks to the edge and is not an equilibrium. Lower ε.'),
      [[true, L('Có điểm bất động trên tập đã cắt', 'There is a fixed point on the cut set'), ''], [!s.k, L('Khi ε đủ nhỏ, điểm đó là cân bằng', 'For small ε that point is an equilibrium'), L('Giới hạn rơi vào biên, không có cân bằng', 'The limit falls on the boundary; no equilibrium')]]];
  },
  plots: [[{ vi: 'Cầu dư hàng 1', en: 'Excess demand for good 1' }, (s, F) => {
    const P = F({ x: [0, 1], y: [-3, 5], sx: 0.25, sy: 1, xl: L('p', 'p') }), c = s.k ? 'main red' : 'main', put = (a, b) => P.curve(c, range(a, b, 200).map(p => [p, z1(s.k, p, s.a)]).filter(([, z]) => z < 5)); P.line('faint', 0, 0, 1, 0);
    if (s.k === 'convex') { put(0.02, 0.49999); put(0.50001, 0.98); P.dot('hole', 0.5, 1, 4); P.dot('hole', 0.5, -1, 4); } else { put(0.02, 0.98); const f = fixed(s.k, s.e, s.a); P.line('dash', s.e, -3, s.e, 5); P.line('dash', 1 - s.e, -3, 1 - s.e, 5); P.dot(s.k ? 'dot red' : 'dot', f, z1(s.k, f, s.a), 5); }
  }], [{ vi: 'Quy tắc F: dồn giá vào hàng đang thiếu', en: 'The rule F: put the price on the scarce good' }, (s, F) => {
    const P = F({ x: [0, 1], y: [0, 1], sx: 0.25, sy: 0.25, xl: 'p', yl: 'F(p)' }), e = s.k === 'convex' ? 0.1 : s.e, f = s.k === 'convex' ? 0.5 : fixed(s.k, e, s.a), c = s.k ? 'main red' : 'main'; P.line('faint', 0, 0, 1, 1);
    if (f > e) P.curve(c, [[e, 1 - e], [f, 1 - e]]); if (f < 1 - e) P.curve(c, [[f, e], [1 - e, e]]);
    if (s.k === 'convex') { P.dot('hole', 0.5, 0.9, 4); P.dot('hole', 0.5, 0.1, 4); } else { if (f > e && f < 1 - e) P.curve(c, [[f, e], [f, 1 - e]]); P.dot(s.k ? 'dot red' : 'dot', f, f, 5); }
  }]],
});
