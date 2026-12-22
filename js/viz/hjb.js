// Tiết kiệm log: giá trị của quy tắc c = κa. Phá điều kiện biên: V = Cx. Phá V trơn: nghiệm răng cưa của |V′| = 1.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['tvc', 'c1'];
export const J = (k, a, r, rho) => (Math.log(k * a) + (r - k) / rho) / rho;             // ∫e^{−ρt} ln(κa(t)) dt với ȧ = (r − κ)a
export const V = (a, r, rho) => J(rho, a, r, rho);
export const saw = (x, n) => { const w = 2 / n, u = ((x + 1) % w + w) % w; return -Math.min(u, w - u); };
const R = 0.04;
export const mount = simple({
  labels: { tvc: { vi: 'Điều kiện ở vô cùng', en: 'Condition at infinity' }, c1: { vi: 'V khả vi liên tục', en: 'V continuously differentiable' } }, init: { rho: 0.05, kp: 0.1, C: 1, n: 4 },
  sliders: [['kp', { vi: 'Tỷ lệ tiêu dùng κ', en: 'Consumption rate κ' }, s => `κ = ${num(s.kp, 3)}`, 0.01, 0.2, 0.005, s => s.k], ['rho', { vi: 'Chiết khấu ρ', en: 'Discount rate ρ' }, s => `ρ = ${num(s.rho)}`, 0.03, 0.1, 0.01, s => s.k], ['C', { vi: 'Hằng số C', en: 'Constant C' }, s => `C = ${num(s.C, 1)}`, -2, 2, 0.5, s => s.k !== 'tvc'], ['n', { vi: 'Số răng', en: 'Number of teeth' }, s => L(`${s.n} răng`, `${s.n} teeth`), 1, 8, 1, s => s.k !== 'c1']],
  say: s => [s.k === 'tvc' ? `e^(−ρT)V(x(T)) = C·x₀ = ${num(s.C, 1)}·x₀.` : s.k ? L('|V′| = 1 ở hầu hết các điểm, V(±1) = 0.', '|V′| = 1 at almost every point, V(±1) = 0.') : `J(κ) = ${num(J(s.kp, 1, R, s.rho), 1)}, V(1) = ${num(V(1, R, s.rho), 1)}, κ* = ρ = ${num(s.rho)}.`,
    s.k === 'tvc' ? L('Không có lợi tức nào, nên giá trị thật là 0. Nhưng mọi đường thẳng V = Cx đều thỏa HJB: giá trị ảo được đẩy mãi về tương lai.', 'There is no payoff, so the true value is 0. Yet every line V = Cx satisfies HJB: fictitious value is pushed into the future forever.') : s.k ? L('Giá trị đúng chỉ có một răng: khoảng cách tới biên. Các hàm nhiều răng cũng thỏa phương trình trừ tại các góc.', 'The true value has a single tooth: the distance to the boundary. Functions with more teeth also satisfy the equation except at the kinks.') : L('Trong các quy tắc tiêu một tỷ lệ cố định, κ = ρ là tốt nhất. Giá trị của nó đúng bằng nghiệm của HJB.', 'Among rules that consume a constant share, κ = ρ is best. Its value equals the solution of HJB.'),
    [[!s.k, L('Nghiệm của HJB là hàm giá trị', 'The solution of HJB is the value function'), L('HJB có nghiệm không phải hàm giá trị', 'HJB has solutions that are not the value function')]]],
  plots: [[{ vi: 'Nghiệm của HJB', en: 'Solutions of HJB' }, (s, F) => {
    if (s.k === 'tvc') { const P = F({ x: [0, 2], y: [-4, 4], sx: 1, sy: 2, xl: 'x' }); for (const c of [-2, -1, 1, 2]) P.line('faint', 0, 0, 2, 2 * c); P.line('main red', 0, 0, 2, 2 * s.C); P.line('main', 0, 0, 2, 0); return; }
    if (s.k) { const P = F({ x: [-1, 1], y: [-1.1, 0.3], sx: 0.5, sy: 0.5, xl: 'x' }); P.curve('main', [[-1, 0], [0, -1], [1, 0]]); P.curve('main red', range(-1, 1, 480).map(x => [x, saw(x, s.n)])); return; }
    const P = F({ x: [0, 4], y: [-120, 0], sx: 1, sy: 20, xl: 'a', yl: 'V' }); P.curve('main', range(0.05, 4, 200).map(a => [a, V(a, R, s.rho)]).filter(p => p[1] >= -120)); P.curve('faint', range(0.05, 4, 200).map(a => [a, J(s.kp, a, R, s.rho)]).filter(p => p[1] >= -120)); P.dot('dot', 1, J(s.kp, 1, R, s.rho));
  }], [{ vi: 'Giá trị theo κ tại a = 1, hoặc |V′|', en: 'Value against κ at a = 1, or |V′|' }, (s, F) => {
    if (s.k) { const P = F({ x: [-1, 1], y: [0, 2.2], sx: 0.5, sy: 1, xl: 'x' }), h = s.k === 'c1' ? 1 : Math.abs(s.C); P.line('main red', -1, h, 1, h); return; }
    const P = F({ x: [0, 0.2], y: [-120, 0], sx: 0.05, sy: 20, xl: 'κ' }); P.curve('main', range(0.005, 0.2, 200).map(k => [k, J(k, 1, R, s.rho)]).filter(p => p[1] >= -120)); P.line('dash', s.rho, -120, s.rho, 0); P.dot('dot', s.kp, J(s.kp, 1, R, s.rho));
  }]],
});
