// Kiểm tra số trong thẻ fixed-point-stability-1d và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { f, slope, twoCycle, xmax } from '../js/viz/fixed-point-stability-1d.js';
import { orbit } from '../js/core/dyn.js';

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test('x* = 1 với f′(1) = 1 − r; hội tụ khi 0 < r < 2, đơn điệu khi r < 1', () => {
  for (const r of [0.3, 0.6, 0.9, 1.3, 1.8]) {
    near(f(r)(1), 1); near((f(r)(1 + 1e-6) - f(r)(1 - 1e-6)) / 2e-6, slope(r), 1e-6);
    const xs = orbit(f(r), 0.9, 2000); near(xs.at(-1), 1, 1e-9);
    const side = xs.slice(1, 30).map(x => Math.sign(x - 1)), flips = side.slice(1).filter((s, i) => s !== side[i]).length;
    assert.ok(r < 1 ? flips === 0 : flips > 5);
  }
});

test('Phản ví dụ r = 2,3: chu kỳ hai {0,688; 1,182}, x* đẩy ra', () => {
  const [p, q] = twoCycle(2.3);
  near(p, 0.688, 1e-3); near(q, 1.182, 1e-3);
  near(f(2.3)(p), q, 1e-12); near(f(2.3)(q), p, 1e-12);
  const xs = orbit(f(2.3), 0.999, 4000);
  assert.ok(Math.abs(xs.at(-1) - p) < 1e-6 || Math.abs(xs.at(-1) - q) < 1e-6);
  assert.equal(twoCycle(1.9), null);
});

test('r = 2: f′(1) = −1, vẫn hội tụ nhưng chậm', () => {
  near(slope(2), -1);
  const e1 = Math.abs(orbit(f(2), 0.9, 1000).at(-1) - 1), e2 = Math.abs(orbit(f(2), 0.9, 100000).at(-1) - 1);
  assert.ok(e2 < e1 && e1 > 1e-3 && e2 < 1e-2);
});

test('x₀ ≤ (1+r)/r giữ quỹ đạo không âm', () => {
  for (const r of [0.1, 1, 2.4]) for (const x of [0.02, xmax(r)]) assert.ok(orbit(f(r), x, 200).every(v => v >= 0));
});

test('(c) x − x³ về 0; x + x³ ra vô cùng; cả hai có g′(0) = 1', () => {
  assert.ok(orbit(x => x - x ** 3, 0.5, 100000).at(-1) < 0.01);
  assert.ok(!(orbit(x => x + x ** 3, 0.5, 100).at(-1) < 1e6));
});

test('Phản ví dụ khả vi: dốc trái 1/2, dốc phải 2', () => {
  const g = x => (x < 1 ? 1 + (x - 1) / 2 : 1 + 2 * (x - 1));
  near(orbit(g, 0.5, 60).at(-1), 1, 1e-12);
  near(orbit(g, 1.001, 10).at(-1) - 1, 0.001 * 2 ** 10, 1e-9);
});

test('Bài 2 Malthus: x* = (a/b)², f′(x*) = 1 − a/2, hội tụ về x* từ hai phía', () => {
  for (const [a, b] of [[0.3, 0.1], [0.8, 2]]) {
    const g = x => x * (1 + a - b * Math.sqrt(x)), xs = (a / b) ** 2, xhat = (2 * (1 + a) / (3 * b)) ** 2;
    near(g(xs), xs, 1e-12); near((g(xs * (1 + 1e-7)) - g(xs * (1 - 1e-7))) / (2e-7 * xs), 1 - a / 2, 1e-5);
    assert.ok(xhat > xs && g(xhat) < xhat); near(g(xhat), xhat * (1 + a) / 3, 1e-12);
    for (const n0 of [xs * 0.2, xs * 1.1, (xhat + ((1 + a) / b) ** 2) / 2]) near(orbit(g, n0, 3000).at(-1), xs, 1e-8);
    near(g(((1 + a) / b) ** 2), 0, 1e-9);
  }
});

test('Bài 3 điều chỉnh giá: g′(1) = 1 − κ; κ = 1 hội tụ từ mọi p₀; κ = 2,5 không ổn định', () => {
  const g = k => p => p + k * (1 / p - 1);
  for (const p0 of [0.05, 0.5, 3, 40]) near(orbit(g(1), p0, 3000).at(-1), 1, 1e-6);
  assert.ok(Math.abs(orbit(g(2.5), 1.001, 200).at(-1) - 1) > 0.01);
  near(orbit(g(1.5), 1.1, 400).at(-1), 1, 1e-9);
});

test('Cạm bẫy: √(1 + x²) có |g′| < 1 nhưng không có điểm bất động', () => {
  const xs = orbit(x => Math.sqrt(1 + x * x), 0, 10000);
  assert.ok(xs.at(-1) > 99);
});
