// Kiểm tra số trong thẻ stable-manifold và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { F, K0, MAT, lamS, slope } from '../js/viz/stable-manifold.js';
import { path } from '../js/core/ode.js';
const close = (a, b, e = 1e-6) => Math.abs(a - b) < e, B = [-1e3, 1e3, -1e3, 1e3];

test('Gốc: E^s là véctơ riêng ổn định; chỉ c(0) trên đó hội tụ', () => {
  const v = F(MAT.base)(1, slope); assert.ok(close(v[0], lamS, 1e-12) && close(v[1], lamS * slope, 1e-12) && lamS < 0);
  assert.ok(Math.hypot(...path(F(MAT.base), [K0, slope * K0], 0.01, 1000).at(-1)) < 1e-3);
  for (const d of [-0.1, 0.1]) assert.ok(Math.hypot(...path(F(MAT.base), [K0, slope * K0 + d], 0.01, 1000).at(-1)) > 100);
});
test('few: mọi c(0) phân kỳ; many: mọi c(0) hội tụ; vết và định thức như trong thẻ', () => {
  for (const [k, T] of [['few', 0.8], ['many', -0.8]]) { const A = MAT[k]; assert.ok(close(A[0][0] + A[1][1], T, 1e-12) && close(A[0][0] * A[1][1] - A[0][1] * A[1][0], 1.15, 1e-12)); for (const c of [-2, 0, 1.5]) { const r = Math.hypot(...path(F(A), [K0, c], 0.01, 3000, B).at(-1)); assert.ok(k === 'few' ? r > 100 : r < 1e-3); } }
});
test('Bài tập 1: (3, 6)e^(−t)', () => { const z = path((k, c) => [k - c, -2 * k], [3, 6], 0.001, 2000).at(-1); assert.ok(close(z[0], 3 * Math.exp(-2)) && close(z[1], 6 * Math.exp(-2))); });
test('Bài tập 2: nguyên lý Taylor', () => {
  for (const phi of [1.5, 0.5]) { const T = 0.04, D = 0.1 * (phi - 1), q = T * T - 4 * D, re = q < 0 ? [T / 2, T / 2] : [(T - Math.sqrt(q)) / 2, (T + Math.sqrt(q)) / 2]; assert.equal(re.filter(r => r < 0).length, phi > 1 ? 0 : 1); }
});
test('Bài tập 3: h(x) = −x²/3', () => {
  const f = (x, y) => [-x, y + x * x]; for (const x of [0.5, 1, 2]) { const d = f(x, -x * x / 3); assert.ok(close(d[1], (-2 * x / 3) * d[0], 1e-12)); }
  const z = path(f, [1, 0], 0.001, 3000).at(-1); assert.ok(close(z[1], Math.exp(3) / 3 - Math.exp(-6) / 3));
});
