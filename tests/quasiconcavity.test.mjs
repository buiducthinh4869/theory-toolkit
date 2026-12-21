// Kiểm tra số trong thẻ quasiconcavity và mô phỏng của nó.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FUNCS, chord, test2, upperSet } from '../js/viz/quasiconcavity.js';

const close = (a, b, e = 2e-3) => Math.abs(a - b) < e;
let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
const minIneq = (f, lo, hi, N = 20000) => { for (let i = 0; i < N; i++) { const x = lo + (hi - lo) * r(), y = lo + (hi - lo) * r(), t = r(); if (f(t * x + (1 - t) * y) < Math.min(f(x), f(y)) - 1e-12) return false; } return true; };

test('Gốc: e^(−x²) có mọi tập mức trên là một khoảng [−√(−ln α), √(−ln α)]', () => {
  for (const a of [0.05, 0.4, 0.9]) { const I = upperSet('base', a); assert.equal(I.length, 1); assert.ok(close(I[0][1], Math.sqrt(-Math.log(a))) && close(I[0][0], -Math.sqrt(-Math.log(a)))); assert.equal(chord('base', a).broken, false); }
  assert.ok(minIneq(FUNCS.base.f, -3, 3)); assert.equal(test2('base', 0), 'strict');
});

test('Phá tựa lõm: x³ − x có {f ≥ 0} = [−1, 0] ∪ [1, 1,6]; x³ và −x thì tựa lõm', () => {
  const I = upperSet('levels', 0); assert.equal(I.length, 2);
  assert.ok(close(I[0][0], -1) && close(I[0][1], 0) && close(I[1][0], 1));
  assert.ok(chord('levels', 0).broken);
  assert.ok(minIneq(x => x ** 3, -3, 3) && minIneq(x => -x, -3, 3) && !minIneq(x => x ** 3 - x, -2, 2));
  const c = 1 / Math.sqrt(3); assert.ok(Math.abs(FUNCS.levels.d1(c)) < 1e-12 && close(FUNCS.levels.d2(c), 2 * Math.sqrt(3), 1e-12)); assert.equal(test2('levels', c), 'fail');
});

test('Phá chặt: x⁴ thỏa điều kiện không chặt nhưng {x⁴ ≥ 1} không lồi', () => {
  assert.equal(test2('strict', 0), 'weak');
  for (let x = -1.5; x <= 1.5; x += 0.001) if (Math.abs(x) > 1e-9) assert.ok(FUNCS.strict.d1(x) !== 0);
  const I = upperSet('strict', 1); assert.equal(I.length, 2); assert.ok(close(I[0][1], -1) && close(I[1][0], 1)); assert.ok(chord('strict', 1).broken);
});

test('Miền không lồi: −|x| trên ℝ∖{0} thỏa điều kiện bậc một nhưng {f ≥ −1} không lồi', () => {
  for (let i = 0; i < 20000; i++) { const x = (r() - 0.5) * 6 || 1, y = (r() - 0.5) * 6; if (-Math.abs(y) >= -Math.abs(x)) assert.ok(-Math.sign(x) * (y - x) >= -1e-12); }
  assert.ok(-Math.abs(-1) >= -1 && -Math.abs(1) >= -1); // 0 nằm giữa nhưng không thuộc miền
});

test('Định thức có viền: |B₂| = −wᵀHw và x₁²x₂² cho 16x₁⁴x₂⁴', () => {
  for (let i = 0; i < 200; i++) {
    const x1 = 0.1 + 3 * r(), x2 = 0.1 + 3 * r();
    const f1 = 2 * x1 * x2 ** 2, f2 = 2 * x1 ** 2 * x2, f11 = 2 * x2 ** 2, f22 = 2 * x1 ** 2, f12 = 4 * x1 * x2;
    const B2 = 2 * f1 * f2 * f12 - f1 ** 2 * f22 - f2 ** 2 * f11, wHw = f11 * f2 ** 2 - 2 * f12 * f1 * f2 + f22 * f1 ** 2;
    assert.ok(Math.abs(B2 + wHw) < 1e-9 * Math.max(1, Math.abs(B2)) && Math.abs(B2 - 16 * x1 ** 4 * x2 ** 4) < 1e-9 * Math.max(1, B2));
  }
});

test('Bài tập 3: Cobb–Douglas có wᵀHw = −f³ab(a + b)/(x₁x₂)²; không lõm khi a + b > 1', () => {
  for (let i = 0; i < 300; i++) {
    const a = 0.1 + 2 * r(), b = 0.1 + 2 * r(), x1 = 0.2 + 3 * r(), x2 = 0.2 + 3 * r(), f = x1 ** a * x2 ** b;
    const f1 = a * f / x1, f2 = b * f / x2, f11 = a * (a - 1) * f / x1 ** 2, f22 = b * (b - 1) * f / x2 ** 2, f12 = a * b * f / (x1 * x2);
    const wHw = f11 * f2 ** 2 - 2 * f12 * f1 * f2 + f22 * f1 ** 2, claim = -(f ** 3) * a * b * (a + b) / (x1 * x2) ** 2;
    assert.ok(Math.abs(wHw - claim) < 1e-8 * Math.max(1, Math.abs(claim)) && wHw < 0);
    if (a + b > 1) assert.ok(2 ** (a + b) < (1 + 3 ** (a + b)) / 2);
  }
});

test('Bài tập 2: (ii), (i) và (v) như lời giải', () => {
  const a = 1.7, b = 0.6, L = x => a * x[0] + b * x[1], M = x => Math.min(a * x[0], b * x[1]), Q = x => x[0] ** 2 + x[1] ** 2;
  assert.ok(close(L([2 / a, 1 / b]), 3, 1e-12) && close(L([1 / a, 2 / b]), 3, 1e-12) && close(L([1.5 / a, 1.5 / b]), 3, 1e-12));
  assert.ok(close(M([1 / a, 1 / b]), 1, 1e-12) && close(M([1 / a, 2 / b]), 1, 1e-12) && close(M([1 / a, 1.5 / b]), 1, 1e-12));
  assert.ok(Q([2, 1]) === 5 && Q([1, 2]) === 5 && Q([1.5, 1.5]) === 4.5);
});
