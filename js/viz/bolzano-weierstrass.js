// Bolzano–Weierstrass bằng chia đôi trên x(n) = sin n (bị chặn, không hội tụ, điểm tụ phủ kín [−1, 1]).
// Với N số hạng hữu hạn, "nửa chứa vô hạn số hạng" được thay bằng nửa chứa nhiều số hạng còn lại hơn.
// Phá "bị chặn": x(n) = n/20; không đoạn bị chặn nào chứa vô hạn số hạng.
import { L, frame, num, shell, short } from '../core/vizkit.js';

export const CONDITIONS = ['bounded'];
export const N = 20000, K = 9;
export const SEQ = { base: n => Math.sin(n), bounded: n => n / 20 };

// Trả về các đoạn lồng nhau [a_k, b_k] và chỉ số n_k với x(n_k) ∈ [a_k, b_k], n_k tăng ngặt.
export function bisect(x, a, b, steps, n = N) {
  const xs = Array.from({ length: n + 1 }, (_, i) => x(i));
  let i = 1;
  while (i <= n && !(xs[i] >= a && xs[i] <= b)) i++;
  const bands = [[a, b]], picks = [i];
  for (let k = 1; k < steps && i <= n; k++) {
    const y = (a + b) / 2;
    let lo = 0, hi = 0;
    for (let j = i + 1; j <= n; j++) { if (xs[j] >= a && xs[j] <= y) lo++; if (xs[j] >= y && xs[j] <= b) hi++; }
    if (lo === 0 && hi === 0) break;
    if (lo >= hi) b = y; else a = y;
    let j = i + 1;
    while (j <= n && !(xs[j] >= a && xs[j] <= b)) j++;
    if (j > n) break;
    i = j; bands.push([a, b]); picks.push(i);
  }
  return { bands, picks, xs };
}
// Số số hạng có chỉ số trong (from, n] nằm trong [a, b].
export const countIn = (x, a, b, from, n = N) => { let c = 0; for (let j = from + 1; j <= n; j++) { const v = x(j); if (v >= a && v <= b) c++; } return c; };

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', k = 1;
  const ui = shell(container, {
    labels: { bounded: { vi: 'Dãy bị chặn', en: 'Bounded sequence' } }, onConditionChange,
    change(c) { name = c ?? 'base'; run(); },
  });
  const run = () => ui.animate(3600, s => { k = Math.max(1, Math.ceil(K * s)); ui.draw(); });
  let res;
  ui.onDraw(() => {
    if (name === 'base') {
      res ??= bisect(SEQ.base, -1, 1, K);
      const [a, b] = res.bands[k - 1], n = res.picks[k - 1];
      ui.text(`${L('Bước', 'Step')} ${k}: [${num(a, 3)}; ${num(b, 3)}], ${L('độ dài', 'length')} ${short(b - a, 4)}. n${sub(k)} = ${n}, x = ${num(res.xs[n], 4)}.`,
        L('Mỗi bước giữ nửa đoạn chứa nhiều số hạng còn lại hơn, rồi chọn số hạng đầu tiên sau chỉ số trước nằm trong nửa đó. Độ dài giảm một nửa mỗi bước, nên dãy con là dãy Cauchy và hội tụ.', 'Each step keeps the half that holds more of the remaining terms, then picks the first later term inside it. The length halves at every step, so the subsequence is Cauchy and converges.'));
    } else {
      const B = 10 + 5 * k, c = countIn(SEQ.bounded, -B, B, 0);
      ui.text(`x(n) = n/20. ${L('Đoạn', 'Interval')} [−${B}; ${B}] ${L('chỉ chứa', 'holds only')} ${c} ${L('số hạng', 'terms')}.`,
        L('Mọi đoạn bị chặn chỉ chứa hữu hạn số hạng. Không có nửa nào chứa vô hạn số hạng để giữ lại, nên không dãy con nào hội tụ.', 'Every bounded interval holds only finitely many terms. No half holds infinitely many terms to keep, so no subsequence converges.'));
    }
    ui.conclude([[!ui.broken, L('Có một dãy con hội tụ', 'A convergent subsequence exists'), L('Không dãy con nào hội tụ', 'No subsequence converges')]]);
  });
  const sub = k => String(k).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'[c]).join('');
  ui.plot(ui.column(), { vi: 'Các số hạng x(n) và đoạn đang giữ', en: 'Terms x(n) and the interval kept' }, [220, 320], (g, w, H) => {
    if (name === 'bounded') {
      const B = 10 + 5 * k, P = frame(g, w, H, { x: [0, 400], y: [-2, 22], sx: 100, sy: 10, xl: 'n', yl: 'x' });
      P.poly([[0, -2], [400, -2], [400, Math.min(B, 22)], [0, Math.min(B, 22)]]);
      for (let n = 1; n <= 400; n += 2) P.dot(n / 20 > B ? 'dot red' : 'dot', n, n / 20, 1.8);
      return;
    }
    const P = frame(g, w, H, { x: [0, 300], y: [-1.15, 1.15], sx: 100, sy: 0.5, xl: 'n', yl: 'x' }), [a, b] = res.bands[k - 1];
    P.poly([[0, a], [300, a], [300, b], [0, b]]);
    for (let n = 1; n <= 300; n++) P.dot(SEQ.base(n) >= a && SEQ.base(n) <= b ? 'dot' : 'hole', n, SEQ.base(n), 1.8);
  });
  ui.plot(ui.column(), { vi: 'Dãy con x(nₖ) và các đoạn lồng nhau', en: 'Subsequence x(nₖ) and the nested intervals' }, [200, 320], (g, w, H) => {
    if (name === 'bounded') {
      const P = frame(g, w, H, { x: [0, K + 1], y: [0, 90], sx: 2, sy: 30, xl: 'k', yl: 'x' });
      const pts = Array.from({ length: k }, (_, i) => [i + 1, (i + 1) ** 2]);   // nₖ = 20k², x(nₖ) = k²
      P.curve('main red', pts); pts.forEach(([i, v]) => P.dot('dot red', i, v, 4));
      return;
    }
    const P = frame(g, w, H, { x: [0, K + 1], y: [-1.15, 1.15], sx: 2, sy: 0.5, xl: 'k', yl: 'x' });
    const bands = res.bands.slice(0, k), pts = res.picks.slice(0, k).map((n, i) => [i + 1, res.xs[n]]);
    bands.forEach(([a, b], i) => { P.line('faint', i + 1, a, i + 1, b); P.line('faint', i + 0.8, a, i + 1.2, a); P.line('faint', i + 0.8, b, i + 1.2, b); });
    P.curve('main', pts); pts.forEach(([i, v]) => P.dot('dot', i, v, 4));
  });
  ui.slider({ id: 'step', name: { vi: 'Số bước chia đôi', en: 'Number of bisection steps' }, text: () => `k = ${k}`, get: () => k, set: v => { k = v; }, bounds: () => [1, K, 1] });
  ui.start(); run();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
