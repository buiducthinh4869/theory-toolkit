// Chiếu f(x) = |x − 0,4| trong L²(0, 1) lên các đa thức bậc ≤ n. Phá: lấy M là mọi đa thức, tập không đóng.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['closed'];
export const f = x => Math.abs(x - 0.4), G = 2000, NMAX = 14;
// Đa thức Legendre trên (0, 1), chuẩn hóa: ‖eₖ‖ = 1
export function leg(n, x) { const z = 2 * x - 1; let a = 1, b = z; if (!n) return 1; for (let k = 1; k < n; k++) [a, b] = [b, ((2 * k + 1) * z * b - k * a) / (k + 1)]; return b * Math.sqrt(2 * n + 1); }
const ip = (u, v) => { let s = 0; for (let i = 0; i < G; i++) { const x = (i + 0.5) / G; s += u(x) * v(x) / G; } return s; };
export const coef = Array.from({ length: NMAX + 1 }, (_, k) => ip(f, x => leg(k, x))), norm2 = ip(f, f);
export const proj = (n, x) => { let s = 0; for (let k = 0; k <= n; k++) s += coef[k] * leg(k, x); return s; };
export const dist = n => { let s = norm2; for (let k = 0; k <= n; k++) s -= coef[k] ** 2; return Math.sqrt(Math.max(0, s)); };
export const inner = (n, k) => ip(x => f(x) - proj(n, x), x => leg(k, x));
export const mount = simple({
  labels: { closed: { vi: 'M đóng', en: 'M is closed' } }, init: { n: 2 }, broken: { closed: { n: 8 } },
  sliders: [['n', { vi: 'Bậc n', en: 'Degree n' }, s => `n = ${s.n}`, 0, NMAX, 1]],
  say: s => [`‖f − p‖ = ${num(dist(s.n), 4)}.`, s.k ? L('M giờ là mọi đa thức. Tăng bậc luôn gần hơn, cận dưới đúng là 0, nhưng f có điểm gãy nên không đa thức nào đạt tới.', 'M is now the set of all polynomials. A higher degree is always closer and the infimum is 0, but f has a kink, so no polynomial attains it.') : L('M là các đa thức bậc không quá n, một không gian con hữu hạn chiều. Phần dư vuông góc với mọi đa thức trong M.', 'M is the set of polynomials of degree at most n, a finite-dimensional subspace. The residual is orthogonal to every polynomial in M.'),
    [[!s.k, L('Có đúng một điểm gần nhất trong M', 'There is exactly one nearest point in M'), L('Không có điểm gần nhất trong M', 'There is no nearest point in M')], [!s.k, 'f − p ⊥ M', L('Không có phép chiếu lên M', 'No projection on M exists')]]],
  plots: [[{ vi: 'f (nét mảnh) và đa thức gần nhất bậc n', en: 'f (thin) and the nearest polynomial of degree n' }, (s, F) => { const P = F({ x: [0, 1], y: [-0.1, 0.7], sx: 0.5, sy: 0.2, xl: 'x' }), X = range(0, 1, 200); P.curve('faint', X.map(x => [x, f(x)])); P.curve(s.k ? 'main red' : 'main', X.map(x => [x, proj(s.n, x)])); }],
    [{ vi: 'Khoảng cách theo bậc', en: 'Distance by degree' }, (s, F) => { const P = F({ x: [0, NMAX], y: [0, 0.2], sx: 2, sy: 0.05, xl: 'n' }); P.curve(s.k ? 'main red' : 'main', range(0, NMAX, NMAX).map(n => [n, dist(n)])); P.dot(s.k ? 'dot red' : 'dot', s.n, dist(s.n)); }]],
});
