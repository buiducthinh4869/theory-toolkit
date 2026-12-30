// Ngành CES có rất nhiều hãng, năng suất và wedge phân phối chuẩn theo logarit. Tính phân bổ, TFP thật và TFP suy từ số liệu. Phá: wedge khác nhau; hoặc doanh thu ghi sai mà không có wedge nào.
import { L, num, range } from '../core/vizkit.js';
import { simple, rng, normal } from '../core/simple.js';

export const CONDITIONS = ['wedge', 'measure'];
export const SA = 0.6;                                             // độ lệch chuẩn của ln A
// Lưới cầu phương cho hai biến chuẩn độc lập [x, y, trọng số]: đủ rộng để đuôi không bị cắt sau khi nhân trọng số quy mô
const QUAD = range(-9, 9, 45).flatMap(x => range(-9, 9, 45).filter(y => x * x + y * y < 81).map(y => [x, y, Math.exp(-(x * x + y * y) / 2) * 0.16 / (2 * Math.PI)]));
const r0 = rng(11), SHOW = Array.from({ length: 220 }, () => [normal(r0), normal(r0), 1]);   // các hãng được vẽ
// [ln A, ln của wedge hoặc của sai số doanh thu, trọng số] với độ lệch chuẩn sd, tương quan c
export const firms = (sd, c = 0, pts = QUAD) => pts.map(([x, y, w]) => [SA * x, sd * (c * x + Math.sqrt(1 - c * c) * y), w]);
export const inputs = (F, e) => { const v = F.map(([a, t]) => Math.exp((e - 1) * a - e * t)), s = v.reduce((x, y, i) => x + y * F[i][2], 0); return v.map(x => x / s); };
export const tfp = (F, z, e) => F.reduce((s, [a, , w], i) => s + w * (Math.exp(a) * z[i]) ** ((e - 1) / e), 0) ** (e / (e - 1));
export const best = (F, e) => F.reduce((s, [a, , w]) => s + w * Math.exp((e - 1) * a), 0) ** (1 / (e - 1));
// [TFP thật / hiệu quả, TFP / hiệu quả suy từ doanh thu và đầu vào]; doanh thu ghi được = doanh thu · e^u
export function ratios(k, sd, c, e) {
  const F = firms(sd, c);
  if (k !== 'measure') { const v = tfp(F, inputs(F, e), e) / best(F, e); return [v, v]; }
  const z = inputs(F.map(([a, , w]) => [a, 0, w]), e), B = F.map(([a, u, w]) => [a + e / (e - 1) * u, u, w]); return [tfp(F, z, e) / best(F, e), tfp(B, z, e) / best(B, e)];
}
export const rule = (sd, e) => Math.exp(-e / 2 * sd * sd);
const sdOf = s => (s.k ? s.sd : 0), GRID = range(0, 0.8, 16);
let memo = {};
const curves = s => { const k = `${s.k}|${s.e}|${s.c}`; return memo.k === k ? memo.v : (memo = { k, v: GRID.map(d => [d, ...ratios(s.k, d, s.k === 'wedge' ? s.c : 0, s.e)]) }).v; };
export const mount = simple({
  labels: { wedge: { vi: 'Mọi hãng chịu cùng một wedge', en: 'All firms face the same wedge' }, measure: { vi: 'Số liệu đo đúng', en: 'The data are measured correctly' } },
  init: { e: 3, sd: 0.4, c: 0 }, broken: { wedge: { sd: 0.6 }, measure: { sd: 0.6 } },
  sliders: [['e', { vi: 'Độ co giãn thay thế ε', en: 'Elasticity of substitution ε' }, s => `ε = ${num(s.e, 1)}`, 2, 5, 0.5],
    ['sd', { vi: 'Phân tán của TFPR', en: 'Dispersion of TFPR' }, s => L(`Phân tán của ln TFPR: ${num(s.sd, 2)}`, `Dispersion of ln TFPR: ${num(s.sd, 2)}`), 0.1, 0.8, 0.05, s => !s.k],
    ['c', { vi: 'Tương quan giữa wedge và năng suất', en: 'Correlation of wedge and productivity' }, s => L(`Tương quan với ln A: ${num(s.c, 1)}`, `Correlation with ln A: ${num(s.c, 1)}`), -0.8, 0.8, 0.1, s => s.k !== 'wedge']],
  say(s) {
    const [v, m] = ratios(s.k, sdOf(s), s.k === 'wedge' ? s.c : 0, s.e), p = x => `${num(Math.abs(100 * (1 / x - 1)), 0)}%`;
    return [L(`Phân bổ lại làm TFP tăng: thật ${p(v)}, suy từ số liệu ${p(m)}. Công thức e^(ε·Var/2) cho ${p(rule(sdOf(s), s.e))}.`, `Reallocation raises TFP by: true ${p(v)}, inferred from the data ${p(m)}. The formula e^(ε·Var/2) gives ${p(rule(sdOf(s), s.e))}.`),
      s.k === 'wedge' ? L('Hãng nằm dưới đường thẳng bị đánh thuế nên quá nhỏ, hãng nằm trên được trợ cấp nên quá lớn. Đổi tương quan với năng suất không đổi thiệt hại: khi mọi thứ chuẩn theo logarit, chỉ phương sai có ý nghĩa.', 'Firms below the line are taxed and too small; firms above it are subsidized and too large. Changing the correlation with productivity does not change the loss: under joint lognormality only the variance matters.')
        : s.k ? L('Phân bổ thật là hiệu quả. Doanh thu ghi sai làm cả năng suất đo được lẫn TFPR sai theo, nên các hãng trông như bị méo. Lợi ích suy ra từ số liệu không có thật.', 'The true allocation is efficient. Errors in recorded revenue distort both measured productivity and TFPR, so firms look misallocated. The gain inferred from the data does not exist.')
          : L('Mọi hãng trả cùng giá đầu vào. Đầu vào tăng theo năng suất với độ dốc ε − 1, và TFPR bằng nhau ở mọi hãng.', 'All firms pay the same input prices. Inputs rise with productivity with slope ε − 1, and TFPR is the same in every firm.'),
      [[!s.k, L('TFPR đo được bằng nhau giữa các hãng', 'Measured TFPR is equal across firms'), L('TFPR đo được khác nhau giữa các hãng', 'Measured TFPR differs across firms')], [v > 1 - 1e-6, L('TFP của ngành đạt mức cao nhất', 'Industry TFP is at its maximum'), L('TFP của ngành dưới mức cao nhất', 'Industry TFP is below its maximum')], [Math.abs(m - v) < 1e-6, L('Lợi ích suy từ số liệu là thật', 'The gain inferred from the data is real'), L('Lợi ích suy từ số liệu không có thật', 'The gain inferred from the data is not real')]]];
  },
  plots: [[{ vi: 'Đầu vào theo năng suất đo được (đứt: phân bổ hiệu quả)', en: 'Inputs against measured productivity (dashed: efficient)' }, (s, F) => {
    const e = s.e, me = s.k === 'measure', f = firms(sdOf(s), s.k === 'wedge' ? s.c : 0, SHOW), P = F({ x: [-2.4, 2.4], y: [-8, 8], sx: 1, sy: 4, xl: 'ln A', yl: L('ln đầu vào', 'ln input') }), X = Math.min(2.4, 8 / (e - 1));
    for (const [a, t] of f) P.dot(s.k ? 'dot red' : 'dot', me ? a + e / (e - 1) * t : a, me ? (e - 1) * a : (e - 1) * a - e * t, 1.6);
    P.line('dash', -X, -(e - 1) * X, X, (e - 1) * X);
  }], [{ vi: 'TFP so với mức cao nhất, theo phân tán của ln TFPR', en: 'TFP relative to its maximum, by dispersion of ln TFPR' }, (s, F) => {
    const P = F({ x: [0, 0.84], y: [0, 1.08], sx: 0.2, sy: 0.2, xl: L('độ lệch chuẩn', 'std. dev.') }), C = curves(s), d = sdOf(s), [v, m] = ratios(s.k, d, s.k === 'wedge' ? s.c : 0, s.e);
    P.curve('faint', range(0, 0.8, 60).map(x => [x, rule(x, s.e)]));
    if (s.k) { P.curve('main red', C.map(r => [r[0], r[2]])); if (s.k === 'measure') { P.curve('main', C.map(r => [r[0], r[1]])); P.text('', 0.42, 1, L('thật', 'true'), { dy: 18 }); P.text('', 0.42, rule(0.42, s.e), L('suy từ số liệu', 'inferred'), { dx: 8, dy: -6 }); } }
    else P.text('', 0.42, rule(0.42, s.e), L('công thức (c)', 'formula (c)'), { dx: 8, dy: -6 });
    P.dot('dot', d, v, 5); if (s.k === 'measure') P.dot('hole red', d, m, 5);
  }]],
});
