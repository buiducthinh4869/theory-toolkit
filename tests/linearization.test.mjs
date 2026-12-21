// Kiểm tra số trong thẻ linearization và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pend, pendL, swirl } from '../js/viz/linearization.js';
import { path } from '../js/core/ode.js';
const close = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const end = (F, p, T, n = 6000) => path(F, p, T / n, n).at(-1);

test('Con lắc: từ (0, 1) về 0; từ (0; 3,5) về (2π, 0); hệ tuyến tính về 0', () => {
  assert.ok(Math.hypot(...end(pend, [0, 1], 80)) < 1e-6); const z = end(pend, [0, 3.5], 80); assert.ok(close(z[0], 2 * Math.PI, 1e-5) && close(z[1], 0, 1e-5)); assert.ok(Math.hypot(...end(pendL, [0, 3.5], 80)) < 1e-6);
  assert.ok(close(Math.sqrt(1 - 1 / 16), 0.97, 2e-3));
});
test('Phá hyperbolic: ρ(t) = ρ₀/(1 − 2μρ₀t), vào khi μ < 0, ra khi μ > 0', () => {
  for (const m of [-0.4, 0.3]) { const z = end(swirl(m), [0.5, 0], 4), r = z[0] ** 2 + z[1] ** 2; assert.ok(close(r, 0.25 / (1 - 2 * m * 0.25 * 4), 1e-8)); assert.equal(r > 0.25, m > 0); }
});
test('Chứng minh (a): P giải AᵀP + PA = −I và V giảm gần 0', () => {
  // với A = [[0, 1], [−1, −1/2]]: P = [[9/4, 1/2], [1/2, 2]]
  const A = [[0, 1], [-1, -0.5]], P = [[2.25, 0.5], [0.5, 2]]; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { let s = 0; for (let k = 0; k < 2; k++) s += A[k][i] * P[k][j] + P[i][k] * A[k][j]; assert.ok(close(s, i === j ? -1 : 0, 1e-12)); }
  for (let a = 0; a < 6.3; a += 0.1) { const z = [0.3 * Math.cos(a), 0.3 * Math.sin(a)], v = pend(...z); assert.ok(2 * (z[0] * (2.25 * v[0] + 0.5 * v[1]) + z[1] * (0.5 * v[0] + 2 * v[1])) < 0); }
});
test('Bài tập 1, 2, 3', () => {
  const al = 1 / 3, de = 0.06, s = 0.3, ks = (s / de) ** 1.5, F = k => s * k ** al - de * k; assert.ok(close((F(ks + 1e-4) - F(ks - 1e-4)) / 2e-4, -0.04)); assert.ok(close(Math.LN2 / 0.04, 17.3, 0.05));
  const lv = (x, y) => [x * (1 - y), y * (x - 1)], H = ([x, y]) => x - Math.log(x) + y - Math.log(y); assert.ok(close(H(end(lv, [1.5, 1], 20)), H([1.5, 1]), 1e-8));
  const c = (x, y) => [x * (1 - x - y / 2), y * (1 - y - x / 2)]; assert.ok(Math.hypot(...end(c, [0.1, 1.3], 60).map(v => v - 2 / 3)) < 1e-6);
});
