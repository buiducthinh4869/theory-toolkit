// Kiểm tra số trong thẻ cauchy-completeness và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { harmonic, newton, tailDiameter, toNum } from '../js/viz/cauchy-completeness.js';

test('Newton cho √2: 1, 3/2, 17/12, 577/408; p² − 2q² = 1 với n ≥ 1; hội tụ về √2 trong ℝ', () => {
  const fr = newton(6);
  assert.deepEqual(fr.slice(0, 4).map(([p, q]) => `${p}/${q}`), ['1/1', '3/2', '17/12', '577/408']);
  fr.slice(1).forEach(([p, q]) => assert.equal(p * p - 2n * q * q, 1n));
  assert.ok(Math.abs(toNum(fr[5]) - Math.SQRT2) < 1e-15);
  const xs = fr.map(toNum);
  for (let n = 0; n < 5; n++) assert.ok(tailDiameter(xs, n + 1) <= tailDiameter(xs, n));
});

test('Chuỗi điều hòa: bước liền nhau 1/(n+1) → 0 nhưng x(2n) − x(n) ≥ 1/2', () => {
  const H = harmonic(4000);
  for (let n = 1; n <= 2000; n++) {
    assert.ok(Math.abs(H[n] - H[n - 1] - 1 / (n + 1)) < 1e-12);
    assert.ok(H[2 * n - 1] - H[n - 1] >= 0.5 - 1e-12);
  }
  assert.ok(H[3999] > 8);
});

test('Bài 1: tổng 1/k² có |x(m) − x(n)| < 1/n, giới hạn π²/6', () => {
  const x = n => { let s = 0; for (let k = 1; k <= n; k++) s += 1 / k ** 2; return s; };
  for (const [n, m] of [[1, 5], [10, 400], [50, 3000]]) assert.ok(x(m) - x(n) < 1 / n && x(m) - x(n) <= 1 / n - 1 / m + 1e-15);
  assert.ok(Math.abs(x(200000) - Math.PI ** 2 / 6) < 1e-5);
});

test('Bài 2: |max(x,y) − max(x′,y′)| ≤ max(|x−x′|, |y−y′|)', () => {
  let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 4 - 2;
  for (let i = 0; i < 5000; i++) { const [x, y, u, v] = [r(), r(), r(), r()]; assert.ok(Math.abs(Math.max(x, y) - Math.max(u, v)) <= Math.max(Math.abs(x - u), Math.abs(y - v)) + 1e-15); }
});

test('Bài 3: |x(k) − x(n)| ≤ c rⁿ/(1 − r) khi bước ≤ c rⁿ; ln n là phản ví dụ', () => {
  const c = 2, r = 0.7, xs = [0]; for (let n = 0; n < 60; n++) xs.push(xs[n] + c * r ** n * Math.cos(n));
  for (let n = 0; n < 60; n++) for (let k = n + 1; k <= 60; k++) assert.ok(Math.abs(xs[k] - xs[n]) <= c * r ** n / (1 - r) + 1e-12);
  for (let n = 1; n < 5000; n++) assert.ok(Math.log(1 + 1 / (n + 1)) < Math.log(1 + 1 / n));   // bước ln(n+1) − ln n giảm
  for (const B of [5, 10, 20]) assert.ok(Math.log(Math.ceil(Math.exp(B)) + 1) > B);              // ln n vượt mọi B
});
