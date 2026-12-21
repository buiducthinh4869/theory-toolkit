// Kiểm tra số trong thẻ unconstrained-foc-soc và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CRIT, classify, eig, grad, hess, squareMax, z } from '../js/viz/unconstrained-foc-soc.js';

const close = (a, b, e = 1e-9) => Math.abs(a - b) < e;

test('Bốn điểm dừng và loại của chúng; giá trị ±2', () => {
  CRIT.forEach(([x, y]) => assert.ok(Math.hypot(...grad(x, y)) < 1e-12));
  assert.equal(classify(1, 0), 'min'); assert.equal(classify(-1, 0), 'max');
  assert.equal(classify(0, Math.sqrt(3)), 'saddle'); assert.equal(classify(0, -Math.sqrt(3)), 'saddle');
  assert.equal(z(1, 0), -2); assert.equal(z(-1, 0), 2);
  const [l1, l2] = eig(hess(0, Math.sqrt(3))); assert.ok(close(l1, -2 * Math.sqrt(3)) && close(l2, 2 * Math.sqrt(3)));
  const H = hess(0, Math.sqrt(3)); assert.ok(close(H[0][0] * H[1][1] - H[0][1] ** 2, -12));
});

test('Gradient bằng 0 tại các nghiệm của hệ và chỉ ở đó (lưới)', () => {
  for (let i = -300; i <= 300; i++) for (let j = -300; j <= 300; j++) {
    const x = i / 100, y = j / 100; if (Math.hypot(...grad(x, y)) < 1e-9) assert.ok(CRIT.some(c => Math.hypot(c[0] - x, c[1] - y) < 0.02));
  }
});

test('Phá điểm trong: max trên [−2, 2]² là 10 tại (2, ±2), gradient (13, 8)', () => {
  const [x, y, v] = squareMax(2); assert.ok(close(v, 10) && Math.abs(x) === 2 && Math.abs(y) === 2 && x === 2);
  assert.deepEqual(grad(2, 2), [13, 8]);
});

test('Phá xác định âm: tại (0, √3) z tăng theo (1, 1) và giảm theo (1, −1)', () => {
  const s3 = Math.sqrt(3);
  for (const t of [1e-3, 1e-2, 0.1]) { assert.ok(z(t, s3 + t) > z(0, s3)); assert.ok(z(t, s3 - t) < z(0, s3)); }
});

test('Phá lõm: z(3, 0) = 18 > 2 = z(−1, 0); z_xx > 0 khi x > 0', () => { assert.equal(z(3, 0), 18); assert.ok(hess(0.5, 0)[0][0] > 0); });

test('Bài tập 2: nghiệm (6, 8), R = 123, giờ làm 44', () => {
  const R = (x, y) => -x * x - x * y - y * y + 20 * x + 22 * y - 25;
  assert.equal(-2 * 6 - 8 + 20, 0); assert.equal(-6 - 16 + 22, 0); assert.equal(R(6, 8), 123); assert.equal(2 * 6 + 4 * 8, 44);
  for (let i = 0; i < 2000; i++) { const x = 6 + (Math.random() - 0.5) * 40, y = 8 + (Math.random() - 0.5) * 40; assert.ok(R(x, y) <= 123 + 1e-9); }
});

test('Bài tập 3: điểm dừng duy nhất (0, 0), f(4, 1) = −11', () => {
  const f = (x, y) => x * x + y * y * (1 - x) ** 3, fx = (x, y) => 2 * x - 3 * y * y * (1 - x) ** 2, fy = (x, y) => 2 * y * (1 - x) ** 3;
  assert.equal(f(4, 1), -11); assert.equal(fx(1, 5), 2);
  for (let i = -200; i <= 200; i++) for (let j = -200; j <= 200; j++) { const x = i / 40, y = j / 40; if (Math.abs(fx(x, y)) < 1e-12 && Math.abs(fy(x, y)) < 1e-12) assert.ok(x === 0 && y === 0); }
  for (let k = 0; k < 360; k++) { const r = 1e-3, a = k * Math.PI / 180; assert.ok(f(r * Math.cos(a), r * Math.sin(a)) > 0); }
});
