// Bài toán Mirrlees tựa tuyến tính, độ co giãn không đổi e, phúc lợi E ln U, số thu ròng bằng 0. Giải bằng lặp trên trọng số g, công thức ABC và PAVA khi thu nhập phải không giảm.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['bounded', 'monotone'];
const SD = 0.5, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
export const upper = x => (x < 0 ? 1 - upper(-x) : erfc(x / Math.SQRT2) / 2);
function erfc(x) { const t = 1 / (1 + x / 2); return t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); }
// Lưới đều theo ln θ. h = θf, S = 1 − F
export function skills(k, e, a) {
  const n = 500, fill = (lo, hi, den) => { const x = range(lo, hi, n), d = (hi - lo) / n; let h = x.map(den); const m = h.reduce((s, v, i) => s + v * (i % n ? 1 : 0.5) * d, 0); h = h.map(v => v / m); const S = Array(n + 1).fill(0); for (let i = n - 1; i >= 0; i--) S[i] = S[i + 1] + (h[i] + h[i + 1]) / 2 * d; return { x, h, S, d, tail: 0 }; };
  if (k === 'monotone') return fill(-1.1, 1.5, x => 0.65 * phi((x + 0.4) / 0.2) / 0.2 + 0.35 * phi((x - 0.8) / 0.18) / 0.18);
  if (k !== 'bounded') return fill(-1.4, 1.6, x => phi(x / SD) / SD);
  // Đuôi Pareto nối tại điểm mà tham số Pareto cục bộ của lognormal bằng a(1 + e)
  const A = a * (1 + e); let lo = -1, hi = 6; for (let i = 0; i < 60; i++) { const c = (lo + hi) / 2; if (phi(c) / upper(c) / SD < A) lo = c; else hi = c; }
  const x0 = lo * SD, S0 = upper(lo), top = x0 + Math.log(S0 / 1e-7) / A, F = fill(-1.4, top, x => (x < x0 ? phi(x / SD) / SD : A * S0 * Math.exp(-A * (x - x0))));
  F.S = F.x.map((x, i) => (x < x0 ? F.S[i] + 1e-7 : S0 * Math.exp(-A * (x - x0)))); F.tail = 1; return F;
}
export function solve(k, e, a) {
  const { x, h, S, d, tail } = skills(k, e, a), n = x.length, th = x.map(Math.exp), p = 1 + 1 / e, w = i => (i === 0 || i === n - 1 ? 0.5 : 1) * d;
  let g = x.map(() => 1), out;
  for (let it = 0; it < 80; it++) {
    const A = Array(n).fill(0); A[n - 1] = tail ? S[n - 1] * (1 - g[n - 1]) : 0;
    for (let i = n - 2; i >= 0; i--) A[i] = A[i + 1] + ((1 - g[i]) * h[i] + (1 - g[i + 1]) * h[i + 1]) / 2 * d;
    A[0] = 0;
    const raw = th.map((t, i) => t * (t / (1 + p * A[i] / h[i])) ** e);
    // PAVA: mỗi khối có z^(1/e) = Σh / (p ΣW)
    const B = []; th.forEach((t, i) => { let b = [h[i], t ** -p * (h[i] / p + A[i]), 1]; while (B.length && B.at(-1)[0] / B.at(-1)[1] > b[0] / b[1]) { const c = B.pop(); b = [b[0] + c[0], b[1] + c[1], b[2] + c[2]]; } B.push(b); });
    const z = B.flatMap(([u, v, m]) => Array(m).fill((u / v / p) ** e)), K = z.map((v, i) => (v / th[i]) ** p), U = [0]; for (let i = 1; i < n; i++) U.push(U[i - 1] + (K[i] + K[i - 1]) / 2 * d);
    const U0 = z.reduce((s, v, i) => s + (v - K[i] / p - U[i]) * h[i] * w(i), 0), m = U.reduce((s, u, i) => s + h[i] * w(i) / (U0 + u), 0), gn = U.map(u => 1 / (U0 + u) / m), diff = Math.max(...gn.map((v, i) => Math.abs(v - g[i])));
    g = g.map((v, i) => (it < 3 ? gn[i] : 0.3 * v + 0.7 * gn[i])); out = { x, th, h, S, z, raw, U: U.map(u => u + U0), g, tau: z.map((v, i) => 1 - (v / th[i]) ** (1 / e) / th[i]), rawTau: raw.map((v, i) => 1 - (v / th[i]) ** (1 / e) / th[i]), diff };
    if (diff < 1e-7) break;
  }
  let c = 0; while (S[c] > 0.5) c++; out.med = out.z[c]; return out;
}

const memo = new Map(), get = s => { const key = `${s.k}|${s.e}|${s.k === 'bounded' ? s.a : 0}`; if (!memo.has(key)) { if (memo.size > 40) memo.clear(); memo.set(key, solve(s.k, s.e, s.a)); } return memo.get(key); };
export const mount = simple({
  labels: { bounded: { vi: 'Năng lực bị chặn trên', en: 'Skills are bounded above' }, monotone: { vi: 'Công thức cho thu nhập không giảm', en: 'The formula gives nondecreasing income' } },
  init: { e: 0.25, a: 1.5 }, broken: { bounded: {}, monotone: {} },
  sliders: [['e', { vi: 'Độ co giãn e', en: 'Elasticity e' }, s => L(`Độ co giãn e = ${num(s.e, 2)}`, `Elasticity e = ${num(s.e, 2)}`), 0.15, 0.8, 0.05],
    ['a', { vi: 'Tham số Pareto của thu nhập a', en: 'Pareto parameter of incomes a' }, s => L(`Tham số Pareto của thu nhập a = ${num(s.a, 1)}`, `Pareto parameter of incomes a = ${num(s.a, 1)}`), 1.5, 3, 0.1, s => s.k !== 'bounded']],
  say(s) {
    const r = get(s), i = r.tau.indexOf(Math.max(...r.tau)), pc = v => num(100 * v, 1) + '%', top = r.tau.at(-1), lim = 1 / (1 + s.a * s.e), bad = r.raw.some((v, j) => j && v < r.raw[j - 1] - 1e-9), p99 = r.tau[r.S.findIndex(v => v <= 0.01)];
    const drop = bad ? r.raw.findIndex((v, j) => v > r.raw[j + 1]) : 0, flat = bad ? r.z.filter((v, j) => (j && Math.abs(v - r.z[j - 1]) < 1e-12) || Math.abs(v - (r.z[j + 1] ?? 1e9)) < 1e-12) : [];
    return [L(`Phúc lợi E ln U, số thu ròng 0. Thuế suất biên lớn nhất ${pc(r.tau[i])}, ở phân vị năng lực 99 là ${pc(p99)}, ở cuối lưới ${pc(Math.abs(top))}.`, `Welfare E ln U, zero net revenue. Highest marginal rate ${pc(r.tau[i])}; ${pc(p99)} at the 99th percentile of skill; ${pc(Math.abs(top))} at the end of the grid.`),
      s.k === 'bounded' ? L(`Phía trên một ngưỡng, đuôi năng lực là Pareto với tham số a(1 + e) = ${num(s.a * (1 + s.e), 2)}, vẽ tới người thứ 1 trong 10 triệu. Trên mỗi mức thu nhập cao luôn còn đủ nhiều người giàu hơn để số thu thêm bù được méo mó, nên thuế suất tiến tới 1/(1 + ae) = ${pc(lim)}. Nét mảnh: năng lực bị chặn.`, `Above a threshold the skill tail is Pareto with parameter a(1 + e) = ${num(s.a * (1 + s.e), 2)}, drawn up to the top 1 in 10 million. Above every high income there are always enough richer people for the extra revenue to pay for the distortion, so the rate tends to 1/(1 + ae) = ${pc(lim)}. Thin line: bounded skills.`)
        : s.k === 'monotone' ? (bad ? L(`Hai nhóm năng lực với một khoảng thưa người ở giữa. Ở khoảng thưa, thuế suất theo công thức rất cao, và thu nhập theo công thức giảm theo năng lực (đường đỏ). Người giỏi hơn sẽ chọn phần của người kém hơn. Nghiệm đúng dồn cả nhóm vào thu nhập ${num(flat[0] / r.med, 2)} lần trung vị. Nét mảnh bên trái: trường hợp gốc.`, `Two skill groups with few people in between. In the sparse region the formula gives a very high rate and an income that falls with skill (red curve). The more able would pick what is meant for the less able. The true solution puts the whole group at one income, ${num(flat[0] / r.med, 2)} times the median. Thin line on the left: the base case.`) : L('Ở độ co giãn này công thức vẫn cho thu nhập không giảm. Tăng e để thấy vi phạm.', 'At this elasticity the formula still gives nondecreasing income. Raise e to see a violation.'))
          : L('Phân phối lognormal bị cắt ở hai đầu. Thuế suất biên về 0 ở người giỏi nhất, vì không còn ai ở trên để thu thêm. Nhưng nó chỉ về 0 ở sát đỉnh: ở phân vị 99 thuế suất vẫn đáng kể.', 'A lognormal distribution cut at both ends. The marginal rate falls to 0 for the most able person, because nobody is left above to pay more. But it reaches 0 only at the very top: at the 99th percentile the rate is still sizeable.'),
      [[Math.abs(top) < 1e-3, L('Thuế suất biên ở đỉnh bằng 0', 'The marginal rate at the top is 0'), L(`Thuế suất biên ở đuôi không về 0 mà về ${pc(lim)}`, `In the tail the marginal rate tends to ${pc(lim)}, not to 0`)],
        [!bad, L('Công thức ABC cho phân bổ incentive compatible', 'The ABC formula gives an incentive compatible allocation'), L('Công thức ABC vi phạm tính đơn điệu: cần dồn nhóm (bunching)', 'The ABC formula violates monotonicity: bunching is needed')],
        [r.tau.every(v => v > -1e-6 && v < 1), L('Mọi thuế suất biên nằm trong [0, 1)', 'All marginal rates lie in [0, 1)'), '']]];
  },
  plots: [[{ vi: 'Thuế suất biên theo thu nhập (0: trung vị, 1: gấp 10 lần)', en: 'Marginal rate by income (0: median, 1: ten times)' }, (s, F) => {
    const wide = s.k === 'bounded', P = F({ x: wide ? [-1, 4] : [-1, 1.5], y: [0, 1], sx: wide ? 1 : 0.5, sy: 0.2, xl: 'log₁₀' }), r = get(s), X = (q, z) => q.th.map((_, i) => [Math.log10(z[i] / q.med), i]);
    if (s.k) { const b = get({ ...s, k: null }); P.curve('faint', X(b, b.z).map(([x, i]) => [x, b.tau[i]])); }
    if (wide) { const l = 1 / (1 + s.a * s.e); P.line('dash', -1, l, 4, l); P.text('', 4, l, '1/(1 + ae)', { anchor: 'end', dy: -8 }); }
    P.curve(wide ? 'main red' : 'main', X(r, r.z).map(([x, i]) => [x, Math.max(0, r.tau[i])]).filter(([x]) => x <= 4.5)); if (!wide) P.dot('dot', Math.log10(r.z.at(-1) / r.med), 0, 5);
  }], [{ vi: 'Thu nhập trước thuế theo năng lực θ (trung vị = 1)', en: 'Pre-tax income by skill θ (median = 1)' }, (s, F) => {
    const m = s.k === 'monotone', P = F({ x: [0, 3], y: [0, 5], sx: 0.5, sy: 1, xl: 'θ' }), r = get(s), line = z => r.th.map((t, i) => [t, z[i] / r.med]).filter(([t, z]) => t <= 3.2 && z <= 5.5);
    if (m) P.curve('main red', line(r.raw)); P.curve('main', line(r.z));
  }]],
});
