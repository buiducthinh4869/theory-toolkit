// Kiểm tra số trong thẻ euler-tvc và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BETA, cake, climb, f } from '../js/viz/euler-tvc.js';
const close = (a, b, e = 1e-9) => Math.abs(a - b) < e;

test('Bánh: c₀ = 1 − β ăn hết; nửa miếng để lại 1/2 và TVC → 1/(1 − β)', () => { assert.ok(close(cake(1 - BETA, 200), 0)); assert.ok(close(cake(0.1, 200), 0.5) && close(cake(0.1, 200) / 0.1, 1 / (1 - BETA))); });
test('Phá conc: k = 1 thỏa Euler; −2,35 và −1,50', () => {
  assert.ok(close((BETA * (f(1 + 1e-5) - f(1 - 1e-5))) / 2e-5, 1, 1e-8)); assert.ok(close(5 * Math.log(0.625), -2.35, 1e-3)); assert.ok(close(climb(1.5, 200).out.at(-1), -1.5, 6e-3)); assert.ok(f(1) > 1.5 && f(1.5) > 2 && f(2) > 2);
});
test('Phá x ≥ 0 và phá Euler', () => { const b = 0.8; let a = 0, d = 0; for (let t = 0; t < 400; t++) { const c = (1 - b) * b ** t; a += b ** t * Math.log(c); d += b ** t * Math.log(2 * c); } assert.ok(close(d - a, Math.LN2 / (1 - b))); const V = g => Math.log(1 - g) / (1 - b) + (b * Math.log(g)) / (1 - b) ** 2; for (const g of [0.5, 0.7, 0.9]) assert.ok(V(g) < V(b)); });
test('Bài tập 1: chính sách Brock–Mirman thỏa Euler và TVC', () => { const A = 2, al = 0.4, b = 0.9; let k = 0.3; for (let t = 0; t < 5; t++) { const c = (1 - al * b) * A * k ** al, k2 = al * b * A * k ** al, c2 = (1 - al * b) * A * k2 ** al; assert.ok(close(1 / c, (b * al * A * k2 ** (al - 1)) / c2)); assert.ok(close((al * A * k ** al) / c, al / (1 - al * b))); k = k2; } });
test('Bài tập 2: βG^(1−σ) = G/R', () => { for (const [b, R, s] of [[0.95, 1.04, 2], [0.9, 1.2, 0.5]]) { const G = (b * R) ** (1 / s); assert.ok(close(b * G ** (1 - s), G / R)); assert.equal(G < R, b ** (1 / s) * R ** (1 / s - 1) < 1); } });
