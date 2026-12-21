// Kiểm tra số trong thẻ implicit-function và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { F, R, count, slope, wig, wigD } from '../js/viz/implicit-function.js';

const close = (a, b, e = 1e-6) => Math.abs(a - b) < e;

test('Gốc: tại (a, x) = (0,6; 0,8), ξ′ = −0,75 khớp với đạo hàm của √(1 − a²); một nghiệm gần x̄', () => {
  assert.ok(close(slope(0.8, 0.6), -0.75, 1e-12));
  const h = 1e-6, xi = a => Math.sqrt(1 - a * a); assert.ok(close((xi(0.6 + h) - xi(0.6 - h)) / (2 * h), -0.75));
  for (let b = 0.45; b <= 0.75; b += 0.01) assert.equal(count(t => F(t, b), 0.8, R), 1);
});

test('Phá F_x: tại (1, 0), hai nghiệm khi a < 1 gần 1, không nghiệm khi a > 1', () => {
  for (const b of [0.99, 0.98, 0.97]) assert.equal(count(t => F(t, b), 0, R), 2);
  for (const b of [1.001, 1.01, 1.1]) assert.equal(count(t => F(t, b), 0, R), 0);
});

test('Phá C¹: f′(0) = 1, f′(1/(2πk)) = −1, và f(x) = a có ít nhất hai nghiệm gần 0 với a nhỏ tùy ý', () => {
  assert.ok(close((wig(1e-9) - wig(-1e-9)) / 2e-9, 1, 1e-6));
  for (const k of [1, 5, 50, 500]) assert.ok(close(wigD(1 / (2 * Math.PI * k)), -1, 1e-6));
  for (const k of [5, 20, 80]) { const x0 = 1 / (2 * Math.PI * k), b = wig(x0); assert.ok(count(t => wig(t) - b, 0, 3 * x0, 200000) >= 2); }
});

test('Bài tập 1: ξ′(e) = 1/(2e); cực tiểu của xeˣ là −1/e tại −1', () => {
  assert.ok(close(1 / (2 * Math.E), 0.18394, 1e-5));
  const g = x => x * Math.exp(x); for (let x = -5; x <= 2; x += 0.001) assert.ok(g(x) >= -1 / Math.E - 1e-12);
  // Nghịch đảo nhánh x > −1 gần a = e bằng Newton, rồi đạo hàm số.
  const inv = a => { let x = 1; for (let i = 0; i < 60; i++) x -= (g(x) - a) / ((1 + x) * Math.exp(x)); return x; };
  assert.ok(close((inv(Math.E + 1e-5) - inv(Math.E - 1e-5)) / 2e-5, 1 / (2 * Math.E)));
});

test('Bài tập 2: D = 10 − q, S = p cho p = (10 − τ)/2, p′ = −1/2', () => {
  for (const t of [0, 1, 2.5]) { const p = (10 - t) / 2; assert.ok(close(10 - (p + t), p, 1e-12)); }
  assert.equal(-1 / (1 - -1), -0.5);
});

test('Bài tập 3: x* = √(a/2) và −f_xa/f_xx = 1/(2√(2a))', () => {
  for (const a of [0.5, 1, 3, 10]) {
    const x = Math.sqrt(a / 2), fxx = -a / (x * x) - 2, fxa = 1 / x, h = 1e-6;
    assert.ok(close(a / x - 2 * x, 0, 1e-12) && close(-fxa / fxx, 1 / (2 * Math.sqrt(2 * a)), 1e-12));
    assert.ok(close((Math.sqrt((a + h) / 2) - Math.sqrt((a - h) / 2)) / (2 * h), 1 / (2 * Math.sqrt(2 * a))));
  }
});
