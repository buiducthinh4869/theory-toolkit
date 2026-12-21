// Kiểm tra số trong thẻ bolzano-weierstrass và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { K, SEQ, bisect, countIn } from '../js/viz/bolzano-weierstrass.js';

test('Chia đôi trên sin n: đoạn lồng nhau, độ dài giảm một nửa, chỉ số tăng ngặt, x(nₖ) trong đoạn', () => {
  const { bands, picks, xs } = bisect(SEQ.base, -1, 1, K);
  assert.equal(bands.length, K);
  bands.forEach(([a, b], k) => {
    assert.ok(Math.abs(b - a - 2 / 2 ** k) < 1e-12);
    if (k) { const [a0, b0] = bands[k - 1]; assert.ok(a >= a0 && b <= b0); }
    assert.ok(xs[picks[k]] >= a && xs[picks[k]] <= b);
    if (k) assert.ok(picks[k] > picks[k - 1]);
  });
  // Đoạn cuối vẫn còn nhiều số hạng phía sau, nên phép chọn có thể đi tiếp.
  const [a, b] = bands.at(-1);
  assert.ok(countIn(SEQ.base, a, b, picks.at(-1)) > 20);
  // Dãy con là Cauchy: mọi số hạng từ bước k nằm trong đoạn thứ k.
  for (let k = 0; k < K; k++) for (let j = k; j < K; j++) assert.ok(Math.abs(xs[picks[j]] - xs[picks[k]]) <= 2 / 2 ** k + 1e-12);
});

test('Phá bị chặn: x(n) = n/20, đoạn [−B, B] chỉ chứa hữu hạn số hạng', () => {
  for (const B of [15, 30, 55]) assert.equal(countIn(SEQ.bounded, -B, B, 0), 20 * B);
});

test('Bài 2: (−1)ⁿ + 1/n, mọi chỉ số chẵn là đỉnh; hai điểm tụ ±1', () => {
  const x = n => (-1) ** n + 1 / n;
  for (let n = 2; n <= 200; n += 2) for (let k = n + 1; k <= 400; k++) assert.ok(x(k) < x(n));
  assert.ok(Math.abs(x(100000) - 1) < 1e-4 && Math.abs(x(100001) + 1) < 1e-4);
});

test('Điều kiện hữu hạn chiều: ‖eₙ − eₖ‖ = √2 trong ℓ²', () => {
  const e = (n, m) => Array.from({ length: m }, (_, i) => +(i === n));
  const d = (u, v) => Math.hypot(...u.map((x, i) => x - v[i]));
  assert.ok(Math.abs(d(e(2, 9), e(7, 9)) - Math.SQRT2) < 1e-12);
});
