// Kiểm tra số trong thẻ banach-fixed-point và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASES, bound, fixed, orbit } from '../js/viz/banach-fixed-point.js';
const close = (a, b, e = 1e-9) => Math.abs(a - b) < e;

test('Gốc: β cos x là ánh xạ co môđun β trên [0, 1], và sai số nằm dưới cả hai chặn', () => {
  for (const b of [0.3, 0.8, 0.95]) {
    for (let x = 0; x <= 1; x += 0.05) { const y = CASES.base.T(x, b); assert.ok(y >= 0 && y <= 1); for (let z = 0; z <= 1; z += 0.05) assert.ok(Math.abs(y - CASES.base.T(z, b)) <= b * Math.abs(x - z) + 1e-12); }
    const f = fixed(b), o = orbit('base', 0.05, 30, b), d = Math.abs(o[1] - o[0]); assert.ok(close(b * Math.cos(f), f));
    o.forEach((x, n) => { assert.ok(Math.abs(x - f) <= bound(n, b, d) + 1e-12); if (n) assert.ok(Math.abs(x - f) <= b / (1 - b) * Math.abs(x - o[n - 1]) + 1e-12); });
  }
});
test('Phá môđun: x + 1/x làm mọi cặp lại gần nhau, không có điểm bất động, dãy ra vô hạn', () => {
  const T = CASES.modulus.T; for (let x = 1; x < 50; x += 0.7) for (let y = 1; y < 50; y += 0.9) if (Math.abs(x - y) > 1e-9) { assert.ok(Math.abs(T(x) - T(y)) < Math.abs(x - y)); assert.ok(close(Math.abs(T(x) - T(y)), Math.abs(x - y) * (1 - 1 / (x * y)))); }
  assert.ok(orbit('modulus', 1, 5000).at(-1) > 90);
});
test('Phá đầy đủ và phá tự ánh: giới hạn 0 và 4 nằm ngoài X', () => {
  assert.ok(orbit('complete', 1, 60).at(-1) < 1e-15); assert.equal(CASES.self.T(3), 3.5); assert.equal(CASES.self.T(4), 4); assert.ok(orbit('self', 0, 20).at(-1) > 3);
});
test('Bài tập 1: 88 bước là đủ, 87 thì chưa', () => { assert.ok(bound(88, 0.9, 1) <= 0.001 && bound(87, 0.9, 1) > 0.001); });
test('Bài tập 2: Cournot hai hãng hội tụ về (a − c)/3; ba hãng có tỷ số đúng bằng 1', () => {
  const A = 9, B = q => q.map((_, i) => Math.max(0, (A - q.reduce((s, x, j) => (j === i ? s : s + x), 0)) / 2));
  let q = [0, 9]; for (let i = 0; i < 100; i++) q = B(q); assert.ok(close(q[0], 3) && close(q[1], 3));
  assert.ok(close(Math.abs(B([1, 1, 1])[0] - B([1.1, 1.1, 1.1])[0]), 0.1)); assert.ok(close(B([A / 4, A / 4, A / 4])[0], A / 4));
});
