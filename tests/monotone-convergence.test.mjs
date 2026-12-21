// Kiểm tra số trong thẻ monotone-convergence và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALPHA, LAMBDA, MAPS, T, kstar, monotoneType, path } from '../js/viz/monotone-convergence.js';
import { orbit } from '../js/core/dyn.js';

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test('Solow: k* = (λ/δ)^(1/(1−α)) là điểm bất động; dãy đơn điệu và hội tụ về k*', () => {
  for (const d of [0.1, 0.2, 0.35, 0.5]) {
    near(MAPS.base(d)(kstar(d)), kstar(d), 1e-9);
    for (const k0 of [0.05, 0.5, kstar(d) * 0.9, kstar(d) * 1.5]) {
      const xs = path('base', d, k0);
      assert.equal(monotoneType(xs), k0 < kstar(d) ? 1 : -1);
      for (const x of xs) assert.ok(k0 < kstar(d) ? x <= kstar(d) + 1e-12 : x >= kstar(d) - 1e-12);
      near(orbit(MAPS.base(d), k0, 3000).at(-1), kstar(d), 1e-8);
    }
  }
});

test('Bài 2: k* giảm theo δ, tăng theo λ', () => {
  assert.ok(kstar(0.2) < kstar(0.1));
  const ks = (lam, d) => (lam / d) ** (1 / (1 - ALPHA));
  assert.ok(ks(LAMBDA * 1.1, 0.2) > ks(LAMBDA, 0.2));
  near(ks(LAMBDA, 0.2), kstar(0.2));
});

test('Phá bị chặn: không khấu hao, k(t) ≥ k0 + tλk0^α nên tăng ra vô cùng', () => {
  const k0 = 0.4, xs = path('bounded', 0.2, k0);
  assert.equal(monotoneType(xs), 1);
  xs.forEach((x, t) => assert.ok(x >= k0 + t * LAMBDA * k0 ** ALPHA - 1e-12));
  assert.ok(orbit(MAPS.bounded(), k0, 500).at(-1) > 1e3);
});

test('Phá đơn điệu: 2k* − k bị chặn, nhảy giữa hai giá trị, không hội tụ', () => {
  const d = 0.2, k0 = 0.4, xs = path('monotone', d, k0);
  assert.equal(monotoneType(xs), 0);
  xs.forEach((x, t) => near(x, t % 2 ? 2 * kstar(d) - k0 : k0, 1e-9));
  assert.equal(xs.length, T + 1);
});

test('Bài 1: x(n+1) = √(2 + x(n)) từ 0 tăng, ≤ 2, về 2', () => {
  const xs = orbit(x => Math.sqrt(2 + x), 0, 60);
  assert.equal(monotoneType(xs), 1);
  for (const x of xs) assert.ok(x <= 2);
  near(xs.at(-1), 2, 1e-12);
});

test('Bài 3: lợi suất tăng, k* = (δ/(sA))^(1/(α−1)) là ngưỡng', () => {
  const a = 1.5, s = 0.3, A = 1, d = 0.1, f = k => (1 - d) * k + s * A * k ** a, ks = (d / (s * A)) ** (1 / (a - 1));
  near(ks, 1 / 9, 1e-12);
  near(f(ks), ks, 1e-12);
  const lo = orbit(f, ks * 0.9, 400), hi = orbit(f, ks * 1.1, 400);
  assert.equal(monotoneType(lo), -1); assert.ok(lo.at(-1) < 1e-8);
  assert.equal(monotoneType(hi.filter(Number.isFinite)), 1); assert.ok(!(hi.at(-1) < 1e6));
});
