// Dãy Newton cho √2: x(n+1) = (x(n) + 2/x(n))/2, x0 = 1. Các số hạng là phân số p/q với p² − 2q² = 1.
// Phá "đầy đủ": cùng dãy nhưng sống trong ℚ, giới hạn √2 là một lỗ. Phá "Cauchy": tổng riêng chuỗi điều hòa.
import { L, frame, num, shell } from '../core/vizkit.js';

export const CONDITIONS = ['complete', 'cauchy'];
export const NEWTON_N = 6, HARM_N = 60;
// Phân số chính xác bằng BigInt: (p, q) → (p² + 2q², 2pq).
export const newton = n => { const out = [[1n, 1n]]; for (let i = 0; i < n; i++) { const [p, q] = out[i]; out.push([p * p + 2n * q * q, 2n * p * q]); } return out; };
export const toNum = ([p, q]) => Number(p) / Number(q);
export const harmonic = n => { const out = [1]; for (let k = 2; k <= n; k++) out.push(out.at(-1) + 1 / k); return out; };
// Đường kính phần đuôi trong cửa sổ hữu hạn: max − min của x(j), j ≥ n.
export const tailDiameter = (xs, n) => Math.max(...xs.slice(n)) - Math.min(...xs.slice(n));

export function mount(container, { onConditionChange } = {}) {
  let name = 'base', n = NEWTON_N;
  const ui = shell(container, {
    labels: { complete: { vi: 'Không gian đầy đủ (ℝ)', en: 'Complete space (ℝ)' }, cauchy: { vi: 'Dãy Cauchy', en: 'Cauchy sequence' } }, onConditionChange,
    change(k) { name = k ?? 'base'; const top = name === 'cauchy' ? HARM_N : NEWTON_N; ui.animate(2400, s => { n = Math.max(1, Math.round(top * s)); ui.draw(); }); },
  });
  const terms = () => (name === 'cauchy' ? harmonic(HARM_N) : newton(NEWTON_N).map(toNum));
  ui.onDraw(() => {
    if (name === 'cauchy') {
      const xs = harmonic(HARM_N), m = Math.max(1, Math.floor(n / 2));
      ui.text(`x(${n}) = ${num(xs[n - 1], 3)}. x(${n}) − x(${n - 1 || 1}) = ${num(n > 1 ? 1 / n : 0, 4)}. x(${2 * m}) − x(${m}) = ${num(xs[2 * m - 1] - xs[m - 1], 3)}.`,
        L('Bước liền nhau 1/n tiến về 0, nhưng x(2m) − x(m) luôn ít nhất 1/2. Dãy không phải dãy Cauchy và tăng ra vô cùng.', 'Consecutive steps 1/n tend to 0, but x(2m) − x(m) is always at least 1/2. The sequence is not Cauchy and increases to infinity.'));
    } else {
      const fr = newton(NEWTON_N), [p, q] = fr[Math.min(n, NEWTON_N)], s = `${p}/${q}`;
      const show = s.length > 26 ? `${s.slice(0, 10)}…/${String(q).slice(0, 6)}…` : s;
      ui.text(`x(${n}) = ${show}. p² − 2q² = ${p * p - 2n * q * q}. ${L('Đường kính đuôi', 'Tail diameter')} ≈ ${tailDiameter(fr.map(toNum), Math.min(n, NEWTON_N)).toExponential(1)}.`,
        name === 'base' ? L('Đuôi của dãy co lại rất nhanh: dãy là Cauchy. Trong ℝ, giới hạn tồn tại và bằng √2.', 'The tail shrinks very fast: the sequence is Cauchy. In ℝ the limit exists and equals √2.')
          : L('Mọi số hạng hữu tỉ và dãy vẫn là Cauchy. Nhưng p² − 2q² = 1 nên không số hạng nào bằng √2, và giới hạn duy nhất có thể là √2, không thuộc ℚ. Trong ℚ dãy không hội tụ.', 'Every term is rational and the sequence is still Cauchy. But p² − 2q² = 1, so no term equals √2, and the only possible limit is √2, which is not in ℚ. In ℚ the sequence does not converge.'));
    }
    ui.conclude([[!ui.broken, L('Dãy hội tụ trong không gian đang xét', 'The sequence converges in the space under study'), name === 'cauchy' ? L('Dãy không hội tụ: x(n) → ∞', 'No limit: x(n) → ∞') : L('Dãy không hội tụ trong ℚ', 'No limit in ℚ')]]);
  });
  ui.plot(ui.column(), { vi: 'Các số hạng x(n)', en: 'Terms x(n)' }, [210, 320], (g, w, H) => {
    const xs = terms(), top = name === 'cauchy' ? HARM_N : NEWTON_N;
    const P = name === 'cauchy' ? frame(g, w, H, { x: [0, top], y: [0, 5], sx: 20, sy: 1, xl: 'n', yl: 'x' }) : frame(g, w, H, { x: [0, top], y: [0.9, 1.6], sx: 2, sy: 0.2, xl: 'n', yl: 'x' });
    const pts = xs.slice(0, n + 1).map((x, i) => [name === 'cauchy' ? i + 1 : i, x]);
    if (name !== 'cauchy') {
      P.line('dash', 0, Math.SQRT2, top, Math.SQRT2);
      P.text(name === 'complete' ? 'red' : '', top, Math.SQRT2, name === 'complete' ? L('√2 ∉ ℚ', '√2 ∉ ℚ') : '√2', { anchor: 'end', dy: -8 });
    }
    P.curve(ui.broken ? 'main red' : 'main', pts);
    pts.forEach(([i, x]) => P.dot(ui.broken ? 'dot red' : 'dot', i, x, 3.5));
    if (name === 'complete') P.dot('hole', top - 0.2, Math.SQRT2, 6);
  });
  ui.plot(ui.column(), { vi: 'log₁₀: bước liền nhau và đường kính đuôi', en: 'log₁₀: consecutive step and tail diameter' }, [190, 320], (g, w, H) => {
    const xs = terms(), top = name === 'cauchy' ? HARM_N : NEWTON_N, lg = v => Math.log10(Math.max(v, 1e-16));
    const P = name === 'cauchy' ? frame(g, w, H, { x: [0, top], y: [-2, 1], sx: 20, sy: 1, xl: 'n' }) : frame(g, w, H, { x: [0, top], y: [-16, 0.5], sx: 2, sy: 4, xl: 'n' });
    const step = xs.slice(1, n + 1).map((x, i) => [i + 1, lg(Math.abs(x - xs[i]))]);
    // Với dãy điều hòa, đường kính đuôi thật là vô hạn; trong cửa sổ hữu hạn x(2m) − x(m) ≥ 1/2 với mọi m.
    const diam = xs.slice(0, n).map((_, i) => [i + (name === 'cauchy' ? 1 : 0), lg(name === 'cauchy' ? 0.5 : tailDiameter(xs, i))]);
    P.curve('faint', step); step.forEach(([i, v]) => P.dot('hole', i, v, 3));
    P.curve(ui.broken && name === 'cauchy' ? 'main red' : 'main', diam);
    P.text('', top, step.at(-1)?.[1] ?? 0, L('bước liền nhau', 'consecutive step'), { anchor: 'end', dy: 16 });
    P.text(name === 'cauchy' ? 'red' : '', top * 0.05, diam[0]?.[1] ?? 0, name === 'cauchy' ? L('đuôi không co: x(2m) − x(m) ≥ 1/2', 'tail does not shrink: x(2m) − x(m) ≥ 1/2') : L('đường kính đuôi', 'tail diameter'), { dy: -8 });
  });
  ui.slider({ id: 'n', name: { vi: 'Số số hạng', en: 'Number of terms' }, text: () => `n = ${n}`, get: () => n, set: v => { n = v; }, bounds: () => [1, name === 'cauchy' ? HARM_N : NEWTON_N, 1] });
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
}
