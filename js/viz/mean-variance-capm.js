// Hai tài sản không tương quan: trung bình 1,05 và 1,10, độ lệch chuẩn 0,1 và 0,2. Nhà đầu tư CARA tối đa hóa lợi ích kỳ vọng bằng số.
// Phá "chuẩn": tài sản 2 có cùng trung bình và phương sai nhưng chỉ hai giá trị, sụp mạnh với xác suất q. Phá "danh mục chuẩn": dùng (g, 1 − g) thay danh mục thị trường.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['normal', 'market'];
export const MU = [1.05, 1.1], SD = [0.1, 0.2];
const Z = range(-7, 7, 140), N = Z.map(z => [z, Math.exp(-z * z / 2)]), T = N.reduce((t, [, w]) => t + w, 0), GAUSS = N.map(([z, w]) => [z, w / T]);
// Phân phối chuẩn hóa của tài sản 2: [giá trị, xác suất]
export const shock = (k, q) => (k === 'normal' ? [[Math.sqrt(q / (1 - q)), 1 - q], [-Math.sqrt((1 - q) / q), q]] : GAUSS);
// Lượng nắm tối ưu của CARA; hai tài sản độc lập nên giải riêng: E[(e + sZ) exp(−a w (e + sZ))] = 0
export function demand(i, a, rf, dist) {
  const e = MU[i] - rf, f = w => dist.reduce((t, [z, p]) => t + p * (e + SD[i] * z) * Math.exp(-a * w * (e + SD[i] * z)), 0); let lo = 0, hi = 20 / a;
  for (let j = 0; j < 60; j++) { const c = (lo + hi) / 2; if (f(c) > 0) lo = c; else hi = c; } return (lo + hi) / 2;
}
export const stats = (w, rf) => { const m = rf + w[0] * (MU[0] - rf) + w[1] * (MU[1] - rf), v = (w[0] * SD[0]) ** 2 + (w[1] * SD[1]) ** 2; return { m, sd: Math.sqrt(v), beta: w.map((x, i) => x * SD[i] ** 2 / v), sharpe: (m - rf) / Math.sqrt(v) }; };
export function model(s) {
  const hold = [demand(0, s.a, s.rf, GAUSS), demand(1, s.a, s.rf, shock(s.k, s.q))], sum = hold[0] + hold[1], mkt = hold.map(x => x / sum), bench = s.k === 'market' ? [s.g, 1 - s.g] : mkt, b = stats(bench, s.rf);
  return { hold, mkt, bench, b, inv: stats(hold, s.rf), best: Math.hypot((MU[0] - s.rf) / SD[0], (MU[1] - s.rf) / SD[1]), alpha: MU.map((m, i) => m - s.rf - b.beta[i] * (b.m - s.rf)) };
}
const pc = (v, d = 1) => num(100 * (Math.abs(v) < 5e-7 ? 0 : v), d) + '%', pair = (x, d) => `(${x.map(v => num(v, d)).join(L('; ', ', '))})`;
export const mount = simple({
  labels: { normal: { vi: 'Lợi suất chuẩn', en: 'Normal returns' }, market: { vi: 'Danh mục chuẩn là thị trường', en: 'The benchmark is the market' } },
  init: { a: 5, rf: 1.02, q: 0.04, g: 0.5 }, broken: { normal: {}, market: {} },
  sliders: [['a', { vi: 'Mức ngại rủi ro', en: 'Risk aversion' }, s => L(`Mức ngại rủi ro ${s.a}`, `Risk aversion ${s.a}`), 4, 12, 1], ['rf', { vi: 'Lãi suất phi rủi ro', en: 'Riskless rate' }, s => L(`Lãi suất ${pc(s.rf - 1)}`, `Riskless rate ${pc(s.rf - 1)}`), 1, 1.035, 0.005],
    ['q', { vi: 'Xác suất sụp giá', en: 'Crash probability' }, s => L(`Xác suất sụp ${pc(s.q, 0)}`, `Crash probability ${pc(s.q, 0)}`), 0.02, 0.2, 0.01, s => s.k !== 'normal'], ['g', { vi: 'Tỷ trọng tài sản 1', en: 'Weight of asset 1' }, s => L(`Tài sản 1: ${pc(s.g, 0)}`, `Asset 1: ${pc(s.g, 0)}`), 0.05, 0.5, 0.05, s => s.k !== 'market']],
  say(s) {
    const r = model(s), eff = r.best - r.inv.sharpe < 1e-6, line = Math.max(...r.alpha.map(Math.abs)) < 1e-6;
    return [L(`Nhà đầu tư nắm ${pair(r.hold, 2)} của cải vào hai tài sản, tỷ số Sharpe ${num(r.inv.sharpe, 3)} (lớn nhất có thể: ${num(r.best, 3)}). Danh mục chuẩn ${pair(r.bench, 2)}, beta ${pair(r.b.beta, 2)}, alpha ${pc(r.alpha[0], 2)} và ${pc(r.alpha[1], 2)}.`, `The investor puts ${pair(r.hold, 2)} of wealth in the two assets, Sharpe ratio ${num(r.inv.sharpe, 3)} (largest possible: ${num(r.best, 3)}). Benchmark ${pair(r.bench, 2)}, betas ${pair(r.b.beta, 2)}, alphas ${pc(r.alpha[0], 2)} and ${pc(r.alpha[1], 2)}.`),
      s.k === 'normal' ? L('Tài sản 2 có trung bình và phương sai như cũ, nhưng đôi khi sụp rất mạnh. Người ngại rủi ro tránh bớt nó. Mọi người cùng làm vậy thì chính thị trường không còn hiệu quả, và tài sản 2 có alpha dương.', 'Asset 2 has the same mean and variance as before but sometimes crashes. A risk-averse person holds less of it. When everyone does so, the market itself is no longer efficient, and asset 2 has a positive alpha.')
        : s.k ? L('Nhà đầu tư vẫn chọn đúng, nhưng beta được tính theo một danh mục khác. Alpha ở đây không phải là bằng chứng chống lại hành vi của họ, mà do chuẩn đo sai.', 'Investors still choose well, but betas are computed against another portfolio. The alphas are no evidence against their behaviour; the yardstick is wrong.')
          : L('Mức ngại rủi ro chỉ quyết định đi xa bao nhiêu trên đường thẳng. Tỷ lệ giữa hai tài sản rủi ro không đổi, nên danh mục thị trường là danh mục tiếp xúc và mọi alpha bằng 0.', 'Risk aversion only decides how far to go along the line. The ratio of the two risky assets does not change, so the market portfolio is the tangency portfolio and every alpha is zero.'),
      [[eff, L('Danh mục của nhà đầu tư hiệu quả', 'The investor’s portfolio is efficient'), L('Danh mục của nhà đầu tư không hiệu quả', 'The investor’s portfolio is not efficient')], [line, L('Mọi tài sản nằm trên đường beta', 'Every asset lies on the beta line'), L('Hai tài sản lệch khỏi đường beta', 'Both assets are off the beta line')]]];
  },
  plots: [[{ vi: 'Độ lệch chuẩn và lợi suất kỳ vọng, đơn vị %', en: 'Standard deviation and expected return, in %' }, (s, F) => {
    const r = model(s), P = F({ x: [0, 25], y: [0, 14], sx: 5, sy: 2, xl: 'sd' }), pt = w => { const q = stats(w, s.rf); return [100 * q.sd, 100 * (q.m - 1)]; }, ln = b => P.line(b, 0, 100 * (s.rf - 1), 25, 100 * (s.rf - 1) + 25 * r.best);
    P.curve('faint', range(-0.6, 1.8, 120).map(x => pt([x, 1 - x]))); ln('main'); [[1, 0], [0, 1]].forEach((w, i) => { P.dot('hole', ...pt(w), 5); P.text('', ...pt(w), L(`tài sản ${i + 1}`, `asset ${i + 1}`), i ? { dx: 2, dy: 18 } : { dx: -9, dy: 12, anchor: 'end' }); });
    P.dot(s.k === 'normal' ? 'dot red' : 'dot', ...pt(r.hold), 6); if (s.k === 'market') { P.dot('dot red', ...pt(r.bench), 5); P.text('red', ...pt(r.bench), L('chuẩn', 'benchmark'), { dx: 8, dy: 12 }); }
    P.text('', ...pt(r.hold), L('nhà đầu tư', 'investor'), { dx: -8, dy: -8, anchor: 'end' });
  }], [{ vi: 'Beta và lợi suất kỳ vọng (%); đường: dự đoán theo danh mục chuẩn', en: 'Beta and expected return (%); line: prediction from the benchmark' }, (s, F) => {
    const r = model(s), P = F({ x: [0, 2.1], y: [0, 14], sx: 0.5, sy: 2, xl: 'β' }), f = b => 100 * (s.rf - 1 + b * (r.b.m - s.rf)), c = s.k ? 'main red' : 'main', off = Math.abs(r.alpha[0]) > 1e-6;
    P.line('main', 0, f(0), 2.1, f(2.1)); MU.forEach((m, i) => { const x = r.b.beta[i], y = 100 * (m - 1); if (off) P.line(c, x, f(x), x, y); P.dot(off ? 'dot red' : 'dot', x, y, 6); P.text('', x, y, L(`tài sản ${i + 1}`, `asset ${i + 1}`), y >= f(x) - 1e-6 ? { dx: -8, dy: -12, anchor: 'end' } : { dx: 9, dy: 14 }); });
    P.dot('hole', 1, 100 * (r.b.m - 1), 5);
  }]],
});
