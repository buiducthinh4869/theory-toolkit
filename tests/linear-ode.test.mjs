// Kiểm tra số trong thẻ linear-ode và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sol } from '../js/viz/linear-ode.js';
import { path } from '../js/core/ode.js';
const close = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const end = (f, x0, T, n = 2000) => path((t, x) => [1, f(t, x)], [0, x0], T / n, n).at(-1)[1];

test('Công thức (a) với hệ số thay đổi khớp RK4', () => {
  const a = t => Math.cos(t), b = t => 1 + t, A = t => Math.sin(t), T = 3; let I = 0; const n = 20000; for (let i = 0; i < n; i++) { const s = (i + 0.5) * T / n; I += Math.exp(A(T) - A(s)) * b(s) * T / n; }
  assert.ok(close(end((t, x) => a(t) * x + b(t), 0.7, T), Math.exp(A(T)) * 0.7 + I, 1e-5));
});
test('(b) và mô phỏng: a < 0 về 1, a > 0 rời xa', () => { for (const a of [-0.6, 0.5]) assert.ok(close(end((t, x) => a * x - a, 1.1, 6), sol(a, 1.1, 6))); assert.ok(sol(0.5, 1.1, 20) > 1000 && close(sol(-0.6, 2.4, 60), 1)); });
test('(c): nghiệm tiến với b = sin t là −(a sin t + cos t)/(1 + a²)', () => { const a = 0.7, z = t => -(a * Math.sin(t) + Math.cos(t)) / (1 + a * a); let I = 0; const n = 200000, M = 60; for (let i = 0; i < n; i++) { const s = (i + 0.5) * M / n; I += Math.exp(-a * s) * Math.sin(1 + s) * M / n; } assert.ok(close(-I, z(1), 1e-5)); });
test('Bài tập 1: nợ công', () => { assert.ok(close(end((t, d) => -0.02 * d + 0.02, 0.6, 50), 1 - 0.4 * Math.exp(-1))); assert.ok(close(Math.LN2 / 0.02, 34.7, 0.05)); assert.ok(close(end((t, d) => 0.02 * d + 0.02, 0.6, 50), -1 + 1.6 * Math.E)); });
test('Bài tập 2: Solow dạng đóng', () => { const al = 1 / 3, s = 0.3, de = 0.1, k0 = 1, z = t => s / de + (k0 ** (1 - al) - s / de) * Math.exp(-(1 - al) * de * t); assert.ok(close(end((t, k) => s * k ** al - de * k, k0, 30), z(30) ** 1.5)); assert.ok(close(3 ** 1.5, 5.196, 1e-3)); });
test('Bài tập 3: Gordon cộng bong bóng', () => { const r = 0.06, g = 0.02, C = 0.3; assert.ok(close(end((t, p) => r * p - Math.exp(g * t), 1 / (r - g) + C, 20), Math.exp(g * 20) / (r - g) + C * Math.exp(r * 20), 1e-5)); });
