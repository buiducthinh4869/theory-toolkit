// Kiểm tra số trong thẻ linear-difference và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coeffs, modulus, path, triangle } from '../js/viz/linear-difference.js';

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test('Phản ví dụ: 0,65 ± 0,65i (a1 = −1,3, a2 = 0,845) tắt dần; 0,8 ± 0,8i (−1,6; 1,28) nổ', () => {
  const d = coeffs({ re: 0.65, im: 0.65 }), e = coeffs({ re: 0.8, im: 0.8 });
  near(d.a1, -1.3); near(d.a2, 0.845); near(e.a1, -1.6); near(e.a2, 1.28);
  near(modulus({ re: 0.65, im: 0.65 }), Math.sqrt(0.845)); near(modulus({ re: 0.8, im: 0.8 }), Math.sqrt(1.28));
  assert.ok(Math.abs(path({ re: 0.65, im: 0.65 }, 1, 1, 400).at(-1)) < 1e-10);
  assert.ok(Math.abs(path({ re: 0.8, im: 0.8 }, 1, 1, 200).at(-1)) > 1e6);
  // Dao động: đổi dấu nhiều lần.
  const ys = path({ re: 0.65, im: 0.65 }, 1, 1, 40), flips = ys.slice(1).filter((y, i) => Math.sign(y) !== Math.sign(ys[i])).length;
  assert.ok(flips >= 8);
});

test('Nghiệm thực: đường đi bằng A1·λ1ᵗ + A2·λ2ᵗ', () => {
  const l1 = 0.9, l2 = -0.5, ys = path({ re: l1, im: 0, mu: l2 }, 1, 1, 30);
  const A2 = (1 - l1) / (l2 - l1), A1 = 1 - A2;               // A1 + A2 = 1, A1·l1 + A2·l2 = 1
  ys.forEach((y, t) => near(y, A1 * l1 ** t + A2 * l2 ** t, 1e-12));
});

test('Bài 3: tam giác ổn định trùng với "mọi nghiệm có mô đun < 1"', () => {
  for (let a1 = -2.5; a1 <= 2.5; a1 += 0.05) for (let a2 = -1.5; a2 <= 1.5; a2 += 0.05) {
    const disc = a1 * a1 - 4 * a2, m = disc < 0 ? Math.sqrt(a2) : Math.max(Math.abs((-a1 + Math.sqrt(disc)) / 2), Math.abs((-a1 - Math.sqrt(disc)) / 2));
    if (Math.abs(m - 1) > 1e-6) assert.equal(triangle(a1, a2), m < 1, `${a1}, ${a2}`);
  }
});

test('Bài 3(b) Samuelson: hội tụ khi cv < 1; mô đun √(cv) khi nghiệm phức', () => {
  for (const [c, v] of [[0.8, 1], [0.8, 1.5], [0.6, 2]]) {
    const a1 = -c * (1 + v), a2 = c * v;
    assert.equal(triangle(a1, a2), c * v < 1);
    const disc = a1 * a1 - 4 * a2;
    if (disc < 0) near(Math.hypot(-a1 / 2, Math.sqrt(-disc) / 2), Math.sqrt(c * v), 1e-12);   // mô đun tính từ nghiệm thật
    assert.equal(disc < 0, c * (1 + v) ** 2 < 4 * v);
  }
});

test('Bài 1 và 2: Y = 250 − 150·0,75ᵗ; Harrod–Domar g = β/(β − α)', () => {
  let Y = 100;
  for (let t = 1; t <= 50; t++) { const prev = Y; Y = (0.6 * Y + 50) / 0.8; near(Y, 250 - 150 * 0.75 ** t, 1e-9); assert.ok(Y > prev); }
  const g = (a, b) => b / (b - a);
  assert.ok(g(0.2, 1) > 1); assert.ok(g(3, 1) < 0 && Math.abs(g(3, 1)) < 1); assert.ok(Math.abs(g(1.5, 1)) > 1); near(g(2, 1), -1);
});

test('Cạm bẫy: mọi phần tử 0,9 nhưng giá trị riêng 1,8', () => {
  const A = [[0.9, 0.9], [0.9, 0.9]], v = [1, 1], Av = [A[0][0] + A[0][1], A[1][0] + A[1][1]];
  near(Av[0], 1.8 * v[0]); near(Av[1], 1.8 * v[1]);
});
