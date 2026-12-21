// Kiểm tra số trong thẻ hessian-definiteness và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eig, fullSays, leadingSays, psd } from '../js/viz/hessian-definiteness.js';

let s = 9; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 4 - 2;
const q = (a, b, c, z) => a * z[0] ** 2 + 2 * b * z[0] * z[1] + c * z[1] ** 2;

test('Giá trị riêng và véctơ riêng đúng', () => {
  for (let i = 0; i < 2000; i++) {
    const a = r(), b = r(), c = r(), e = eig(a, b, c), v = e.v1;
    assert.ok(Math.abs(a * v[0] + b * v[1] - e.l1 * v[0]) < 1e-9 && Math.abs(b * v[0] + c * v[1] - e.l1 * v[1]) < 1e-9);
    assert.ok(Math.abs(e.l1 + e.l2 - (a + c)) < 1e-9 && Math.abs(e.l1 * e.l2 - (a * c - b * b)) < 1e-9);
  }
});

test('Phép thử mọi định thức con chính trùng với nửa xác định dương; phép thử đầu sai đúng ở a = b = 0, c < 0', () => {
  const vals = Array.from({ length: 21 }, (_, i) => i - 10);   // số nguyên: định thức tính đúng
  for (const a of vals) for (const b of vals) for (const c of vals) {
    assert.equal(fullSays(a, b, c), psd(a, b, c));
    if (leadingSays(a, b, c) && !psd(a, b, c)) assert.ok(a === 0 && b === 0 && c < 0, `${a} ${b} ${c}`);
  }
  assert.ok(leadingSays(0, 0, -1) && !psd(0, 0, -1) && q(0, 0, -1, [0, 1]) === -1);
});

test('Phá psd: x² − y² có dây cung từ (0, −1) tới (0, 1) dưới đồ thị', () => {
  const f = (x, y) => x * x - y * y;
  assert.equal(0.5 * f(0, -1) + 0.5 * f(0, 1), -1); assert.equal(f(0, 0), 0);
  assert.ok(!psd(1, 0, -1));
});

test('Bài tập 1: dấu của đạo hàm bậc hai', () => {
  for (const x of [-0.9, 0, 3]) assert.ok(-0.25 * (x + 1) ** -1.5 < 0);
  for (const n of [1, 2, 5]) for (const x of [-2, 0, 0.5]) assert.ok(2 * n * (2 * n - 1) * x ** (2 * n - 2) >= 0);
  assert.ok(6 * -1 < 0 && 6 * 1 > 0);
  for (const x of [0.01, 1, 50]) assert.ok(6 * x + 1 / (x * x) > 0);
});

test('Bài tập 2: D₂ của x₁ᵃx₂ᵇ bằng ab f²(1 − a − b)/(x₁x₂)²', () => {
  for (const [a, b] of [[0.3, 0.5], [0.5, 0.5], [0.7, 0.6]]) for (const [x1, x2] of [[1, 2], [0.5, 3]]) {
    const f = x1 ** a * x2 ** b, f11 = a * (a - 1) * f / x1 ** 2, f22 = b * (b - 1) * f / x2 ** 2, f12 = a * b * f / (x1 * x2);
    const D2 = f11 * f22 - f12 * f12;
    assert.ok(Math.abs(D2 - a * b * f * f * (1 - a - b) / (x1 * x2) ** 2) < 1e-12);
    if (Math.abs(1 - a - b) < 1e-12) assert.ok(Math.abs(D2) < 1e-12); else assert.equal(Math.sign(D2), Math.sign(1 - a - b));
  }
});

test('Bài tập 3b: diag(1, 0, −1) có D₁ = 1, D₂ = D₃ = 0, và z = e₃ cho −1', () => {
  const d = [1, 0, -1]; assert.equal(d[0], 1); assert.equal(d[0] * d[1], 0); assert.equal(d[0] * d[1] * d[2], -0);
  assert.equal(d[2], -1);
});
