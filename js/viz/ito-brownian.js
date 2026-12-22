// Một đường Brown trên [0, 1] và tổng bình phương các bước. Phá: đường trơn (biến phân bậc hai 0); f = |x| có góc.
import { L, num, range } from '../core/vizkit.js';
import { normal, rng, simple } from '../core/simple.js';

export const CONDITIONS = ['qv', 'c2'];
const N = 2048;
export const brown = (() => { const r = rng(8), w = [0]; for (let i = 0; i < N; i++) w.push(w.at(-1) + normal(r) / Math.sqrt(N)); return w; })();
export const smooth = range(0, 1, N).map(t => Math.sin(3 * t));
export const qv = (w, n) => { let s = 0; for (let i = 0; i < n; i++) s += (w[(i + 1) * N / n] - w[i * N / n]) ** 2; return s; };
export const integral = (w, n, g) => { let s = 0; for (let i = 0; i < n; i++) s += g(w[i * N / n]) * (w[(i + 1) * N / n] - w[i * N / n]); return s; };
const W = s => (s.k === 'qv' ? smooth : brown);
export const mount = simple({
  labels: { qv: { vi: 'Biến phân bậc hai bằng t', en: 'Quadratic variation t' }, c2: { vi: 'f khả vi hai lần', en: 'f twice differentiable' } }, init: { e: 6 },
  sliders: [['e', { vi: 'Số bước', en: 'Number of steps' }, s => `n = ${2 ** s.e}`, 1, 11, 1]],
  say(s) {
    const n = 2 ** s.e, w = W(s), q = qv(w, n), x = w[N];
    return [s.k === 'c2' ? `E|W₁| = √(2/π) = ${num(Math.sqrt(2 / Math.PI), 3)}.` : `Σ(ΔW)² = ${num(q, 3)}. W₁² = ${num(x * x, 3)} = 2∫W dW (${num(2 * integral(w, n, v => v), 3)}) + ${num(q, 3)}.`,
      s.k === 'qv' ? L('Đường trơn: tổng bình phương các bước về 0 khi bước nhỏ dần, và quy tắc dây chuyền thường là đủ.', 'A smooth path: the sum of squared steps goes to 0 as the steps shrink, and the ordinary chain rule is enough.') : s.k ? L('|x| có f″ = 0 ngoài gốc, nên công thức ngây thơ nói không có xu hướng. Kỳ vọng thật của |Wₜ| tăng như √t.', '|x| has f″ = 0 away from the origin, so the naive formula reports no drift. The true expectation of |Wₜ| grows like √t.') : L('Bước nhỏ dần nhưng tổng bình phương vẫn gần t = 1. Đó là số hạng thêm trong công thức Itô cho W².', "The steps shrink but the sum of squares stays near t = 1. This is the extra term in Itô's formula for W²."),
      [[s.k !== 'qv', L('Số hạng ½f″ dt có mặt', 'The term ½f″ dt is present'), L('Không có số hạng ½f″ dt', 'The term ½f″ dt vanishes')], [s.k !== 'c2', L('Công thức Itô áp dụng cho f', "Itô's formula applies to f"), L('Công thức bỏ sót phần tích lũy tại góc', 'The formula misses what accumulates at the kink')]]];
  },
  plots: [[{ vi: 'Đường đi, nhìn với n bước', en: 'The path seen with n steps' }, (s, F) => { const n = 2 ** s.e, w = W(s), P = F({ x: [0, 1], y: [-1.6, 1.6], sx: 0.5, sy: 0.5, xl: 't' }), cl = v => Math.max(-1.6, Math.min(1.6, v)); P.curve('faint', w.filter((_, i) => i % 4 === 0).map((v, i) => [i * 4 / N, cl(v)])); P.curve(s.k === 'qv' ? 'main red thin2' : 'main thin2', range(0, 1, n).map((t, i) => [t, cl(w[i * N / n])])); }],
    [{ vi: 'Σ(ΔW)² theo log₂ n, hoặc E|Wₜ|', en: 'Σ(ΔW)² against log₂ n, or E|Wₜ|' }, (s, F) => {
      if (s.k === 'c2') { const P = F({ x: [0, 1], y: [0, 1], sx: 0.5, sy: 0.5, xl: 't' }); P.curve('main red', range(0, 1, 100).map(t => [t, Math.sqrt(2 * t / Math.PI)])); P.line('dash', 0, 0, 1, 0); return; }
      const P = F({ x: [0, 11], y: [0, 2.2], sx: 2, sy: 1, xl: 'log₂ n' }); P.line('dash', 0, 1, 11, 1); P.curve(s.k ? 'main red' : 'main', range(1, 11, 10).map(e => [e, Math.min(2.2, qv(W(s), 2 ** e))])); P.dot(s.k ? 'dot red' : 'dot', s.e, Math.min(2.2, qv(W(s), 2 ** s.e)));
    }]],
});
