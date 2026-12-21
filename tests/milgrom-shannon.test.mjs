// Kiểm tra số trong thẻ milgrom-shannon và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { argBundle, f, peak, raw } from '../js/viz/milgrom-shannon.js';
const close = (a, b, e = 1e-9) => Math.abs(a - b) < e, G = Array.from({ length: 21 }, (_, i) => i / 20);
const scp = g => { for (const a of G) for (const b of G) if (a < b) for (const s of G) for (const t of G) if (s < t) { const u = g(b, s) - g(a, s), v = g(b, t) - g(a, t); if ((u > 1e-9 && v <= 1e-12) || (u >= 0 && v < -1e-9)) return false; } return true; };
const id = g => { for (const a of G) for (const b of G) if (a < b) for (const s of G) for (const t of G) if (s < t && g(b, t) - g(a, t) < g(b, s) - g(a, s) - 1e-9) return false; return true; };

test('Gốc: ID và SCP đúng; sau exp, ID sai mà SCP vẫn đúng', () => { const e = (x, t) => Math.exp(raw(x, t)); assert.ok(id(raw) && scp(raw)); assert.ok(!id(e) && scp(e)); });
test('Phá SCP: nghiệm 4t(1 − t) quay lại', () => { assert.ok(!scp(f.scp)); assert.ok(peak(0.5) > peak(1)); assert.ok(f.scp(0.9, 0.5) > f.scp(0.1, 0.5) && f.scp(0.1, 1) > f.scp(0.9, 1)); });
test('Phá QSM: (0, 1) tại t = 0, (1, 0) tại t = 1; f(1, 1) = −7,5 tại t = 0', () => {
  assert.deepEqual(argBundle(0), [0, 1]); assert.deepEqual(argBundle(1), [1, 0]); assert.equal(f.qsm([1, 1], 0), -7.5); assert.ok(f.qsm([1, 0], 0) > f.qsm([0, 0], 0));
});
test('Bài tập 1: f_xt = 2f(1 − 2(x − t)²)', () => {
  const g = (x, t) => Math.exp(-((x - t) ** 2)), h = 1e-4; for (const [x, t] of [[1, 0], [0.3, 0.1]]) assert.ok(close((g(x + h, t + h) - g(x + h, t - h) - g(x - h, t + h) + g(x - h, t - h)) / (4 * h * h), 2 * g(x, t) * (1 - 2 * (x - t) ** 2), 1e-5));
});
test('Bài tập 2: giá tối ưu bằng θ; đạo hàm chéo âm khi p > 2θ; giá tăng theo c với cầu bất kỳ giảm', () => {
  const arg = g => { let m = [-Infinity]; for (let p = 0.001; p < 12; p += 0.001) { const v = g(p); if (v > m[0]) m = [v, p]; } return m[1]; };
  for (const th of [1, 2]) assert.ok(close(arg(p => p * Math.exp(-p / th)), th, 2e-3));
  const pi = (p, s) => p * Math.exp(-p / s), h = 1e-4; assert.ok((pi(3 + h, 1 + h) - pi(3 + h, 1 - h) - pi(3 - h, 1 + h) + pi(3 - h, 1 - h)) < 0);
  const D = p => 1 / (1 + p ** 3) + 0.2 * Math.exp(-p); let prev = 0; for (const c of [0, 0.3, 0.8, 1.5]) { const p = arg(q => (q - c) * D(q)); assert.ok(p >= prev); prev = p; }
});
