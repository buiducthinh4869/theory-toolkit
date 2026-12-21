// Kiểm tra số trong thẻ kkt-sufficiency và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASES, best, isKKT, quartic, quarticD } from '../js/viz/kkt-sufficiency.js';
const close = (a, b, e = 1e-6) => Math.abs(a - b) < e;

test('Gốc: điểm KKT của f lõm là cực đại toàn cục', () => {
  for (let c = -1.6; c <= 1.6; c += 0.1) { const x = Math.max(-1, Math.min(1, c)); assert.ok(isKKT('base', x, c)); assert.ok(close(CASES.base.f(x, c), best('base', c)[1], 1e-4)); }
});
test('Ba trạng thái phá: KKT đúng tại điểm nêu trong thẻ nhưng không phải cực đại', () => {
  for (const k of ['concave', 'grad', 'quasi']) { const a = CASES[k].at; assert.ok(isKKT(k, a, 0, 1e-9)); assert.ok(best(k)[1] > CASES[k].f(a) + 0.5); }
});
test('quasi: g′(1) = 2, λ = 1/2, tập khả thi là [0, 1] ∪ [2, 3]', () => {
  assert.equal(quarticD(1), 2);
  for (let x = -1; x <= 4; x += 0.01) if ([0, 1, 2, 3].every(r => Math.abs(x - r) > 1e-3)) assert.equal(quartic(x) <= 0, (x >= 0 && x <= 1) || (x >= 2 && x <= 3));
});
test('Bài tập 1: (0, 1) là hình chiếu của (0, 2)', () => {
  let m = Infinity, at; for (let x = -1; x <= 1; x += 0.01) for (let y = -1; y <= 1.0001; y += 0.01) if (x * x + y * y <= 1 + 1e-9 && x <= y + 1e-9) { const v = x * x + (y - 2) ** 2; if (v < m) { m = v; at = [x, y]; } }
  assert.ok(close(m, 1, 1e-3) && close(at[0], 0, 0.02) && close(at[1], 1, 0.02));
});
test('Bài tập 2: chi phí tối thiểu và λ = c(q)/q', () => {
  const r = 2, w = 3, A = 1.5, q = 4, Ls = q / A * (r / (3 * w)) ** 0.75, K = q / A * (3 * w / r) ** 0.25;
  assert.ok(close(A * K ** 0.75 * Ls ** 0.25, q, 1e-9) && close(r * K, 3 * w * Ls, 1e-9));
  for (let l = 0.1; l < 20; l += 0.05) { const k = (q / (A * l ** 0.25)) ** (4 / 3); assert.ok(r * k + w * l >= 4 * w * Ls - 1e-9); }
  assert.ok(close(4 * w * Ls / q * 0.75 * q / K, r, 1e-9));
});
test('Bài tập 3: nghỉ ngơi, kể cả nghiệm góc', () => {
  for (const [T, w, m] of [[16, 2, 10], [16, 2, 40]]) {
    const l = m <= w * T ? (w * T + m) / (2 * w) : T, u = l * (w * T + m - w * l);
    for (let k = 0.01; k <= T; k += 0.01) assert.ok(k * (w * T + m - w * k) <= u + 1e-9);
  }
});
