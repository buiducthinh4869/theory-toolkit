// Kiểm tra số trong thẻ lagrange-equality và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { V, cuspGrad, f, opt } from '../js/viz/lagrange-equality.js';

const close = (a, b, e = 1e-6) => Math.abs(a - b) < e;

test('Gốc: x* = b/2, y* = b/4 là cực đại trên đường ngân sách và V′(b) = λ = 2/b', () => {
  for (const b of [2, 4, 5.5]) {
    const o = opt(b), h = 1e-6; assert.ok(close(o.x + 2 * o.y, b, 1e-12));
    assert.ok(close(1 / o.x, o.lam, 1e-12) && close(1 / o.y, 2 * o.lam, 1e-12));
    for (let x = 0.01; x < b; x += 0.01) assert.ok(f(x, (b - x) / 2) <= f(o.x, o.y) + 1e-12);
    assert.ok(close((V(b + h) - V(b - h)) / (2 * h), o.lam));
  }
});

test('Phá hạng: điểm khả thi có x ≥ 1, ∇g(1, 0) = 0, ∇f = (−1, 0) không là bội của 0', () => {
  for (let y = -3; y <= 3; y += 0.01) { const x = 1 + Math.cbrt(y * y); assert.ok(x >= 1 && close(y * y - (x - 1) ** 3, 0, 1e-9)); }
  const g = cuspGrad(1, 0); assert.ok(g.every(v => v === 0));
});

test('Phá cực đại: tại (1; 1,5), ∇f = (1; 2/3) không song song với (1; 2) và f tăng về (2; 1)', () => {
  assert.ok(Math.abs(1 * 2 - (2 / 3) * 1) > 0.1); assert.ok(f(2, 1) > f(1, 1.5));
});

test('Bài tập 1: Cobb–Douglas, λ = u/w = ∂v/∂w', () => {
  const a = 0.3, p1 = 2, p2 = 5, w = 12, x1 = a * w / p1, x2 = (1 - a) * w / p2, u = x1 ** a * x2 ** (1 - a);
  const lam = a * u / (p1 * x1); assert.ok(close(lam, u / w, 1e-12) && close(lam, (a / p1) ** a * ((1 - a) / p2) ** (1 - a), 1e-12));
  assert.ok(close((1 - a) * u / x2, lam * p2, 1e-12));
});

test('Bài tập 2: β = 0,9, R = 1,05, w = 10 cho c₁ ≈ 5,263, c₂ ≈ 4,974, λ = 0,19, V′ = λ', () => {
  const be = 0.9, R = 1.05, Vw = w => Math.log(w / (1 + be)) + be * Math.log(be * R * w / (1 + be));
  assert.ok(close(10 / 1.9, 5.263, 1e-3) && close(be * R * 10 / 1.9, 4.974, 1e-3) && close(1.9 / 10, 0.19, 1e-12));
  assert.ok(close((Vw(10 + 1e-6) - Vw(10 - 1e-6)) / 2e-6, 0.19));
});

test('Bài tập 3: max xy trên x² + y² = b: V = b/2, dạng toàn phương ∓2b', () => {
  for (const b of [1, 2, 7]) {
    let best = -Infinity; for (let k = 0; k < 3600; k++) { const t = k * Math.PI / 1800; best = Math.max(best, b * Math.cos(t) * Math.sin(t)); }
    assert.ok(close(best, b / 2, 1e-5));
    for (const [lam, sg] of [[0.5, 1], [-0.5, -1]]) { const x = Math.sqrt(b / 2), y = sg * x, z = [-y, x], q = -2 * lam * z[0] ** 2 + 2 * z[0] * z[1] - 2 * lam * z[1] ** 2; assert.ok(close(q, lam > 0 ? -2 * b : 2 * b, 1e-9)); }
  }
});
