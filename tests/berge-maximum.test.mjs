// Chạy từ thư mục gốc của repo: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { CASES, CONDITIONS, conclusions, conditionKey, price, sequence, solve } from '../js/viz/berge-maximum.js';

const near = (a, b, tol = 1e-3) => assert.ok(Math.abs(a - b) <= tol, `${a} khác ${b}`);
const contains = (c, x) => (c.open ? x > c.lo && x < c.hi : x >= c.lo && x <= c.hi);
// Lưới điểm khả thi. Khoảng mở: bỏ hai đầu mút.
const points = (c, N = 20000) => c.hi === c.lo ? [c.lo]
  : Array.from({ length: N + 1 }, (_, i) => c.lo + (c.hi - c.lo) * i / N).filter(x => contains(c, x));
const dist = (x, c) => Math.max(c.lo - x, 0, x - c.hi);              // khoảng cách tới bao đóng của C
const excess = (A, B) => Math.max(...points(A, 500).map(x => dist(x, B)));  // sup_{a∈A} d(a,B)
const thetas = [-1, -0.5, 0, 0.3, 1];
const EPS = 1e-6;

// Khoảng cách một phía khi θ' → θ. uhc: C(θ') không vượt khỏi C(θ). lhc: C(θ) không bỏ lại C(θ').
// Với C compact-valued, đây đúng là uhc/lhc. Với C hằng số (0,1), C liên tục một cách hiển nhiên.
const uhcGap = (name, t) => Math.max(...[-EPS, EPS].map(e => excess(CASES[name].C(t + e), CASES[name].C(t))));
const lhcGap = (name, t) => Math.max(...[-EPS, EPS].map(e => excess(CASES[name].C(t), CASES[name].C(t + e))));

test('sup giải tích khớp với vét lưới, mọi trường hợp', () => {
  for (const [name, { f, C }] of Object.entries(CASES)) for (const t of thetas)
    near(solve(name, t).sup, Math.max(...points(C(t)).map(f)));
});

test('attained đúng khi và chỉ khi có điểm khả thi đạt sup', () => {
  for (const [name, { f, C }] of Object.entries(CASES)) for (const t of thetas) {
    const s = solve(name, t), c = C(t);
    assert.equal(points(c).some(x => f(x) === s.sup), s.attained, `${name} θ=${t}`);
    if (s.attained) { assert.ok(contains(c, s.argmax)); assert.equal(f(s.argmax), s.sup); }
  }
});

test('mỗi phản ví dụ phá đúng một điều kiện', () => {
  const status = name => {
    const { f, C } = CASES[name];
    return {
      lhc: thetas.every(t => lhcGap(name, t) < 1e-3),
      uhc: thetas.every(t => uhcGap(name, t) < 1e-3),
      compact: thetas.every(t => !C(t).open),
      fcont: [0.25, 0.5, 1].every(x => Math.abs(f(x - 1e-9) - f(x)) < 1e-6),
    };
  };
  assert.deepEqual(status('base'), { lhc: true, uhc: true, compact: true, fcont: true });
  for (const broken of CONDITIONS)
    assert.deepEqual(status(broken), Object.fromEntries(CONDITIONS.map(c => [c, c !== broken])), broken);
});

test('trường hợp gốc: V = 1/p, liên tục, giảm theo θ', () => {
  for (let t = -1; t < 1; t += 0.01) {
    near(solve('base', t).sup, 1 / price(t), 1e-12);
    const step = solve('base', t).sup - solve('base', t + 0.01).sup;
    assert.ok(step > 0 && step < 0.01);
  }
});

test('phá lhc: V nhảy từ 1 xuống 0 tại θ = 0', () => {
  assert.equal(solve('lhc', 0).sup, 1); assert.equal(solve('lhc', 1e-12).sup, 0);
});
test('phá uhc: V nhảy từ 0 lên 1 tại θ = 0', () => {
  assert.equal(solve('uhc', 0).sup, 0); assert.equal(solve('uhc', 1e-12).sup, 1);
});
test('phá compact hoặc f liên tục: x_n khả thi, f(x_n) tăng ngặt về 1, không đạt 1', () => {
  for (const name of ['compact', 'fcont']) {
    const { f, C } = CASES[name];
    for (let n = 1; n <= 1000; n++) {
      assert.ok(contains(C(0), sequence(n)));
      assert.ok(f(sequence(n)) < f(sequence(n + 1)) && f(sequence(n)) < 1);
    }
    near(f(sequence(1e7)), 1, 1e-6);
    assert.equal(solve(name, 0).attained, false);
  }
});

test('kết luận hiển thị khớp với tính số', () => {
  for (const name of Object.keys(CASES)) {
    const k = conclusions(name), s = t => solve(name, t);
    assert.equal(k.exists, thetas.every(t => s(t).attained));
    if (!k.exists) { assert.equal(k.Vcont, null); continue; }
    const jumpV = Math.max(...thetas.flatMap(t => [-EPS, EPS].map(e => Math.abs(s(t + e).sup - s(t).sup))));
    const jumpX = Math.max(...thetas.flatMap(t => [-EPS, EPS].map(e => Math.abs(s(t + e).argmax - s(t).argmax))));
    assert.equal(k.Vcont, jumpV < 1e-3);
    assert.equal(k.argmaxUhc, jumpX < 1e-3);   // nghiệm duy nhất: uhc ⇔ liên tục
  }
});

test('nút phá nối đúng với điều kiện trong thẻ', async () => {
  const { readFileSync } = await import('node:fs');
  const card = JSON.parse(readFileSync(new URL('../data/cards/berge-maximum.json', import.meta.url)));
  assert.deepEqual(card.conditions.map(c => conditionKey(c.cond)), ['fcont', 'compact', 'lhc', 'uhc']);
});
test('bài tập: tập ngân sách liên tục khi p ≫ 0, w > 0; giá bằng 0 làm hỏng uhc, thu nhập bằng 0 làm hỏng lhc', () => {
  // phép co λx nằm trong B(p_n) và tiến về x
  const p = [1, 2], x = [1, 1], w = 3;
  for (const e of [0.1, 0.01, 0.001]) { const cost = (p[0] + e) * x[0] + (p[1] + e) * x[1], l = Math.min(1, w / cost); assert.ok(l * cost <= w + 1e-12 && 1 - l <= e); }
  // giá p₁ = 0, w = 1: lhc vẫn đúng, vì co điểm (5, 1) về 0 một chút là đủ khi p₁ = 1/n
  for (const n of [10, 1e3, 1e6]) { const c = 5 / n + 1, l = Math.min(1, 1 / c); assert.ok(l * c <= 1 + 1e-12 && 1 - l <= 5 / n); }
  // giá (1, 0), w = 1: B không bị chặn theo x₂
  // uhc theo tập mở hỏng: O = {x₁ < 1 + 1/(1 + x₂)} chứa B(1, 0), nhưng p = (1 − e, 0) cho x₁ = 1/(1 − e) với x₂ lớn tùy ý, nằm ngoài O
  for (const e of [0.1, 1e-3]) { const x1 = 1 / (1 - e), x2 = 2 / e; assert.ok((1 - e) * x1 <= 1 + 1e-12); assert.ok(x1 >= 1 + 1 / (1 + x2)); }
  // w = 0: B = {px ≤ 0}. p = 0 cho mọi x ≥ 0, p > 0 chỉ cho {0}: điểm x = 1 không được tiếp cận.
  const hi = (q, m) => (q > 0 ? m / q : Infinity); assert.equal(hi(0, 0), Infinity); assert.equal(hi(1e-9, 0), 0);
});
