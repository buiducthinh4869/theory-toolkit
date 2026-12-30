// CCAPM một kỳ với CRRA. ln G ~ N(0,0175; ν²), β = 0,97. Phá "loga chuẩn": thêm thảm họa, G nhân 0,65 với xác suất p. Phá "đi cùng": khoản trả độc lập với tiêu dùng.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['covariance', 'lognormal'];
export const BETA = 0.97, MU = 0.0175, B = 0.35;
const Z = range(-7, 7, 280), W = Z.map(z => Math.exp(-z * z / 2)), TW = W.reduce((a, b) => a + b);
// E[G^a] bằng tổng trên lưới chuẩn; p là xác suất thảm họa
export const mom = (a, nu, p) => Z.reduce((t, z, i) => t + W[i] * Math.exp(a * (MU + nu * z)), 0) / TW * (1 - p + p * (1 - B) ** a);
export function solve(k, sig, nu, p0) {
  const p = k === 'lognormal' ? p0 : 0, Em = BETA * mom(-sig, nu, p), Eg = mom(1, nu, p), kk = BETA * mom(1 - sig, nu, p);
  const price = k === 'covariance' ? Em * Eg : kk, lb = Math.log(1 - B);                     // giá của khoản trả có cùng phân phối với G
  const cov = k === 'covariance' ? 0 : nu * nu + p * (1 - p) * lb * lb;                          // Cov(ln R, ln G)
  return { rf: Math.log(1 / Em), premium: Math.log(Eg / price * Em), formula: sig * cov, k: kk, pd: kk < 1 ? kk / (1 - kk) : Infinity };
}
const pc = (v, d = 2) => num(Math.abs(v) < 5e-6 ? 0 : 100 * v, d) + '%';
export const mount = simple({
  labels: { covariance: { vi: 'Lợi suất đi cùng tiêu dùng', en: 'The return moves with consumption' }, lognormal: { vi: 'Tăng trưởng loga chuẩn', en: 'Lognormal growth' } },
  init: { sig: 4, nu: 0.035, p: 0.017 }, broken: { covariance: {}, lognormal: {} },
  sliders: [['sig', { vi: 'Hệ số CRRA σ', en: 'CRRA coefficient σ' }, s => `σ = ${num(s.sig, 1)}`, 1, 10, 0.5], ['nu', { vi: 'Độ biến động tiêu dùng', en: 'Consumption volatility' }, s => `ν = ${num(100 * s.nu, 1)}%`, 0.01, 0.06, 0.005], ['p', { vi: 'Xác suất thảm họa mỗi năm', en: 'Disaster probability per year' }, s => `p = ${num(100 * s.p, 1)}%`, 0.005, 0.03, 0.001, s => s.k !== 'lognormal']],
  say(s) {
    const dg = s.k === 'lognormal' ? 3 : 2, r = solve(s.k, s.sig, s.nu, s.p), up = MU > s.sig * s.nu ** 2, pd = r.pd < Infinity ? num(r.pd, 1) : L('vô hạn', 'infinite');
    return [L(`Phần bù ${pc(r.premium, dg)}, lãi suất phi rủi ro ${pc(r.rf)} (loga). Giá cây chia cho quả: ${pd}. Số liệu 1889–1978: phần bù khoảng 6%, lãi suất 0,8%.`, `Premium ${pc(r.premium, dg)}, riskless rate ${pc(r.rf)} (logs). Price of the tree over fruit: ${pd}. Data 1889–1978: premium about 6%, rate 0.8%.`),
      s.k === 'covariance' ? L('Lợi suất không đổi theo tăng trưởng tiêu dùng, nên nhân tử chiết khấu cao hay thấp không liên quan tới nó. Rủi ro vẫn lớn như cũ, nhưng không được trả công.', 'The return does not vary with consumption growth, so whether the discount factor is high or low has nothing to do with it. The risk is as large as before, but it earns nothing.')
        : s.k ? L('Trạng thái hiếm ở bên trái có nhân tử chiết khấu cao hơn hẳn, và đúng lúc đó tài sản mất 35%. Nó làm phần bù tăng và lãi suất giảm cùng lúc. Hiệp phương sai không thấy hết điều này.', 'The rare state on the left has a much higher discount factor, and exactly then the asset loses 35%. It raises the premium and lowers the interest rate at the same time. The covariance does not capture all of this.')
          : L('Nhân tử chiết khấu dốc xuống, lợi suất dốc lên: tài sản trả ít đúng lúc tiền quý. Nhưng tăng trưởng gần như luôn nằm trong vùng tô, nên phần bù vẫn thấp hơn số liệu.' + (up ? ' Tăng σ thì lãi suất rời xa số liệu.' : ' Khi σν² lớn, tiết kiệm phòng ngừa kéo lãi suất xuống.'), 'The discount factor slopes down and the return slopes up: the asset pays little exactly when money is dear. But growth is almost always in the shaded range, so the premium stays below the data.' + (up ? ' Raising σ moves the interest rate away from the data.' : ' When σν² is large, precautionary saving pulls the interest rate down.')),
      [[r.premium > 1e-9, L('Có phần bù dương', 'The premium is positive'), L('Phần bù bằng 0', 'The premium is zero')], [Math.abs(r.premium - r.formula) < 1e-7, L(`Phần bù bằng σ · Cov(ln R, ln G) = ${pc(r.formula)}`, `Premium equals σ · Cov(ln R, ln G) = ${pc(r.formula)}`), L(`σ · Cov(ln R, ln G) cho ${pc(r.formula, dg)}`, `σ · Cov(ln R, ln G) gives ${pc(r.formula, dg)}`)]]];
  },
  plots: [[{ vi: 'Theo tăng trưởng: m/E m (đậm), R/E R (mảnh)', en: 'Against growth: m/E m (thick), R/E R (thin)' }, (s, F) => {
    const dis = s.k === 'lognormal', r = solve(s.k, s.sig, s.nu, s.p), lo = dis ? -0.5 : -0.2, top = dis ? Math.max(2, Math.ceil(1.15 * BETA * Math.exp(-s.sig * (MU + Math.log(1 - B))) * Math.exp(r.rf))) : 3;
    const P = F({ x: [100 * lo, 20], y: [0, top], sx: 10, sy: top > 40 ? 20 : top > 16 ? 5 : top > 6 ? 2 : 1, xl: '%' }), X = range(lo, 0.2, 200), m = x => BETA * Math.exp(-s.sig * x + r.rf), Eg = mom(1, s.nu, dis ? s.p : 0), ret = x => (s.k === 'covariance' ? 1 : Math.exp(x) / Eg);
    P.poly([[100 * (MU - 2 * s.nu), 0], [100 * (MU + 2 * s.nu), 0], [100 * (MU + 2 * s.nu), top], [100 * (MU - 2 * s.nu), top]]);
    P.curve('faint', X.map(x => [100 * x, ret(x)])); P.curve('main', X.map(x => [100 * x, m(x)]).filter(q => q[1] <= top));
    if (dis) { const x = MU + Math.log(1 - B); P.line('main red', 100 * x, ret(x), 100 * x, m(x)); P.dot('dot red', 100 * x, m(x), 5); P.dot('dot red', 100 * x, ret(x), 5); P.text('red', 100 * x, m(x), L('thảm họa', 'disaster'), { dx: 10, dy: 4 }); }
    else if (s.k) P.curve('main red', X.map(x => [100 * x, 1]));
  }], [{ vi: 'Phần bù (đậm) và lãi suất (mảnh) theo σ, đơn vị %; đứt: số liệu', en: 'Premium (thick) and riskless rate (thin) against σ, in %; dashed: data' }, (s, F) => {
    const P = F({ x: [1, 10], y: [-6, 18], sx: 1, sy: 3, xl: 'σ' }), X = range(1, 10, 45).map(q => [q, solve(s.k, q, s.nu, s.p)]), r = solve(s.k, s.sig, s.nu, s.p);
    P.line('dash', 1, 5.95, 10, 5.95); P.line('dash', 1, 0.8, 10, 0.8);
    P.curve('faint', X.map(([q, v]) => [q, 100 * v.rf])); P.curve(s.k ? 'main red' : 'main', X.map(([q, v]) => [q, 100 * v.premium]));
    P.dot(s.k ? 'dot red' : 'dot', s.sig, 100 * r.premium, 5); P.dot('hole', s.sig, 100 * r.rf, 5);
  }]],
});
