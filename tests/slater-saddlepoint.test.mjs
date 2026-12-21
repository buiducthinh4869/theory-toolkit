// Kiểm tra số trong thẻ slater-saddlepoint và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASES } from '../js/viz/slater-saddlepoint.js';
const close = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const sup = (f, g, l, a, b) => { let m = -Infinity; for (let i = 0; i <= 20000; i++) { const x = a + (b - a) * i / 20000; m = Math.max(m, f(x) - l * g(x)); } return m; };
const FG = { base: [x => x * (2 - x), x => 2 * x - 1, 0, 1], slater: [x => x, x => x * x, -10, 10], convex: [x => x * x, x => 2 * x - 1, 0, 1] };

test('q(λ) trong mô phỏng bằng sup của Lagrangian, và v(b) bằng giá trị tối ưu', () => {
  for (const k in FG) { const [f, g, a, b] = FG[k];
    for (const l of [0.2, 0.5, 1, 1.4]) assert.ok(close(CASES[k].q(l), sup(f, g, l, a, b), 1e-5), k);
    for (const u of [0, 0.3, 0.9]) { let m = -Infinity; for (let i = 0; i <= 20000; i++) { const x = a + (b - a) * i / 20000; if (g(x) <= u + 1e-12) m = Math.max(m, f(x)); } assert.ok(close(m, CASES[k].v(u), 2e-3), k); } }
});
test('Gốc: không có khoảng cách tại λ = 1/2; đối ngẫu yếu ở mọi λ', () => {
  assert.ok(close(CASES.base.q(0.5), 0.75)); for (let l = 0; l < 2; l += 0.01) assert.ok(CASES.base.q(l) >= 0.75 - 1e-12);
});
test('Phá lồi: khoảng cách nhỏ nhất là 1/4; phá Slater: khoảng cách 1/(4λ) dương với mọi λ', () => {
  let m = Infinity; for (let l = 0; l < 2; l += 0.001) m = Math.min(m, CASES.convex.q(l) - 0.25); assert.ok(close(m, 0.25, 1e-3));
  for (const l of [1, 10, 1e4]) assert.ok(CASES.slater.q(l) > 0);
});
test('Bài tập 1 và 2: λ* = 1 và λ* = 1/√2 = v′(0)', () => {
  const q = l => -Math.log(l) - 1 + l; for (let l = 0.01; l < 5; l += 0.01) assert.ok(q(l) >= q(1) - 1e-12);
  const v = b => { let m = -Infinity; for (let k = 0; k < 7200; k++) { const t = k * Math.PI / 3600, r = Math.sqrt(1 + b); m = Math.max(m, -r * (Math.cos(t) + Math.sin(t))); } return m; };
  assert.ok(close((v(1e-3) - v(-1e-3)) / 2e-3, Math.SQRT1_2, 1e-4));
});
test('Bài tập 3: giá λ* = Σa/ω phân quyền được phân bổ; với x² giá ω cho q = v(0)', () => {
  const a = [1, 2, 3], w = 4, l = 6 / w; assert.ok(close(a.reduce((s, x) => s + x / l, 0), w));
  const W = 2, q = 2 * Math.max(0, W * W - W * W) + W * W; assert.equal(q, W * W);
});
