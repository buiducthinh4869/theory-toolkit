// Kiểm tra số trong thẻ linear-systems-2d và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kind, matrix } from '../js/viz/linear-systems-2d.js';
import { path } from '../js/core/ode.js';
const close = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const lin = A => (x, y) => [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y];

test('Ma trận của mô phỏng có đúng vết và định thức; T < 0, D > 0 khi và chỉ khi về 0', () => {
  for (let T = -2; T <= 2; T += 0.5) for (let D = -1.75; D <= 2.5; D += 0.5) {
    const A = matrix(T, D); assert.ok(close(A[0][0] + A[1][1], T, 1e-12) && close(A[0][0] * A[1][1] - A[0][1] * A[1][0], D, 1e-12));
    const z = path(lin(A), [0.7, 0.9], 0.02, 5000).at(-1), small = Math.hypot(...z) < 1e-3; assert.equal(small, T < 0 && D > 0, `${T} ${D}`);
  }
  assert.equal(kind(0, 1), 'centre'); assert.equal(kind(-1, -1), 'saddle'); assert.equal(kind(-3, 1), 'stable-node'); assert.equal(kind(1, 2), 'unstable-spiral');
});
test('Phản ví dụ D < 0 và hệ phụ thuộc thời gian', () => {
  const z = path(lin([[-1, 1], [2, -1]]), [1, Math.SQRT2], 0.01, 500).at(-1); assert.ok(close(z[0], Math.exp((Math.SQRT2 - 1) * 5), 1e-6));
  const At = t => { const c = Math.cos(t), s = Math.sin(t); return [[-1 + 1.5 * c * c, 1 - 1.5 * s * c], [-1 - 1.5 * s * c, -1 + 1.5 * s * s]]; };
  for (let t = 0; t < 7; t += 0.3) { const A = At(t), c = Math.cos(t), s = Math.sin(t), e = Math.exp(t / 2), x = [-e * c, e * s], d = [-e * c / 2 + e * s, e * s / 2 + e * c];
    assert.ok(close(A[0][0] + A[1][1], -0.5, 1e-12) && close(A[0][0] * A[1][1] - A[0][1] * A[1][0], 0.5, 1e-12)); const v = lin(A)(...x); assert.ok(close(v[0], d[0], 1e-9) && close(v[1], d[1], 1e-9)); }
});
test('Bài tập 1 và 3', () => {
  const z = path(lin([[-2, 1], [1, -2]]), [2, 0], 0.01, 200).at(-1), e = Math.exp(-2), h = Math.exp(-6); assert.ok(close(z[0], e + h) && close(z[1], e - h));
  const l = (0.04 - Math.sqrt(0.0016 + 0.04)) / 2; assert.ok(close(l, -0.082, 1e-3) && close(0.04 - l, 0.122, 1e-3)); assert.ok(Math.hypot(...path(lin([[0.04, -1], [-0.01, 0]]), [1, 0.04 - l], 0.05, 1200).at(-1)) < 0.05);
});
test('Bài tập 2: hàng thay thế, ổn định khi và chỉ khi ad > bc, không dao động', () => {
  for (const [a, b, c, d] of [[1, 0.5, 0.5, 1], [1, 2, 1, 1], [3, 1, 2, 0.5]]) { assert.ok((a + d) ** 2 - 4 * (a * d - b * c) > 0); const z = path(lin([[-a, b], [c, -d]]), [1, 1], 0.01, 8000, [-50, 50, -50, 50]); assert.equal(Math.hypot(...z.at(-1)) < 1e-2, a * d > b * c); }
});
