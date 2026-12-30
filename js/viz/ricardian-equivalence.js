// Nền kinh tế nhỏ mở, lãi suất cố định R = 1,04, βR = 1, lợi ích log. Nhà nước giảm thuế D ở năm 0, trả bằng thuế cao hơn trong 5 năm kể từ năm N. Chi tiêu G = 0,2 không đổi.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['lump', 'borrow', 'horizon'];
export const R = 1.04, G = 0.2, M = 5, LAST = 40, FAR = 400;
export const taxes = (D, N) => { const pay = D * R ** N / range(0, M - 1, M - 1).reduce((s, j) => s + R ** -j, 0); return range(0, FAR, FAR).map(t => G + (t === 0 ? -D : t >= N && t < N + M ? pay : 0)); };
// Thuế suất trên tiền công để thu đúng T: thu nhập là y = ((1 − τ)/0,8)^e, chuẩn hóa y = 1 khi τ = 0,2
export const income = (tau, e) => ((1 - tau) / 0.8) ** e;
export const rate = (T, e) => { let a = 0, b = 1 / (1 + e); for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (c * income(c, e) < T) a = c; else b = c; } return (a + b) / 2; };
export function path({ k, D, N, p = 0, m = 0, e = 0.5 }) {
  const T = taxes(D, N), q = k === 'horizon' ? p : 0, tau = k === 'lump' ? T.map(t => rate(t, e)) : null, y = T.map((_, t) => (tau ? income(tau[t], e) : 1));
  // v(ℓ) theo đơn vị hàng: v = e/(1 + e) (1 − τ) y, vì v isoelastic
  const v = y.map((x, t) => (tau ? e / (1 + e) * (1 - tau[t]) * x : 0)), net = y.map((x, t) => x - T[t]), C = [], A = [0], B = [0], H = Array(FAR + 2).fill(0);
  H[FAR + 1] = (net[FAR] - v[FAR]) / (1 - (1 - q) / R); for (let t = FAR; t >= 0; t--) H[t] = net[t] - v[t] + (1 - q) / R * H[t + 1];
  for (let t = 0; t <= FAR; t++) {
    const free = (1 - (1 - q) / R) * ((k === 'borrow' ? A[t] / (1 - m) : A[t]) + H[t]) + v[t];
    C.push(k === 'borrow' ? m * net[t] + (1 - m) * free : free); A.push(R * (A[t] + net[t] - C[t])); B.push(R * (B[t] + G - T[t]));
  }
  return { T, tau, y, C, A, B };
}
export const mount = simple({
  labels: { lump: { vi: 'Thuế khoán', en: 'Lump-sum taxes' }, borrow: { vi: 'Không ai bị giới hạn vay', en: 'No binding borrowing limits' }, horizon: { vi: 'Người trả thuế là người được giảm thuế', en: 'Those who pay later are those who gain now' } },
  init: { D: 0.1, N: 15, p: 0.05, m: 0.3, e: 0.5 }, broken: { lump: {}, borrow: {}, horizon: {} },
  sliders: [['D', { vi: 'Mức giảm thuế D', en: 'Tax cut D' }, s => L(`Giảm thuế D = ${num(s.D, 2)}`, `Tax cut D = ${num(s.D, 2)}`), 0.02, 0.2, 0.02], ['N', { vi: 'Năm bắt đầu trả', en: 'Year repayment starts' }, s => L(`Trả từ năm N = ${s.N}`, `Repaid from year N = ${s.N}`), 5, 25, 1],
    ['p', { vi: 'Xác suất chết mỗi năm π', en: 'Yearly death probability π' }, s => `π = ${num(s.p, 2)}`, 0.01, 0.1, 0.01, s => s.k !== 'horizon'], ['m', { vi: 'Tỷ lệ hộ bị giới hạn vay μ', en: 'Share of constrained households μ' }, s => L(`Tỷ lệ hộ bị giới hạn vay μ = ${num(s.m, 2)}`, `Constrained share μ = ${num(s.m, 2)}`), 0.1, 0.6, 0.05, s => s.k !== 'borrow'], ['e', { vi: 'Độ co giãn cung lao động e', en: 'Labor supply elasticity e' }, s => L(`Độ co giãn lao động e = ${num(s.e, 1)}`, `Labor elasticity e = ${num(s.e, 1)}`), 0.1, 0.9, 0.1, s => s.k !== 'lump']],
  say(s) {
    const r = path(s), up = r.C[0] - 0.8, same = r.C.slice(0, LAST).every(c => Math.abs(c - 0.8) < 1e-9), save = r.A.slice(0, LAST).every((a, t) => Math.abs(a - r.B[t]) < 1e-9), pc = num(100 * up / s.D, 0) + '%';
    return [L(`Tiêu dùng năm 0 thay đổi ${num(up, 3)}, bằng ${pc} mức giảm thuế. Năm ${s.N}: ${num(r.C[s.N] - 0.8, 3)}. Nợ lớn nhất ${num(Math.max(...r.B), 2)}.`, `Consumption in year 0 changes by ${num(up, 3)}, ${pc} of the tax cut. Year ${s.N}: ${num(r.C[s.N] - 0.8, 3)}. Highest debt ${num(Math.max(...r.B), 2)}.`),
      s.k === 'lump' ? L(`Thuế đánh theo tiền công. Thuế suất giảm còn ${num(100 * r.tau[0], 0)}% ở năm 0, rồi lên ${num(100 * r.tau[s.N], 0)}% khi trả nợ. Người ta làm nhiều hơn khi thuế thấp và ít hơn khi thuế cao, nên thời điểm đánh thuế có ảnh hưởng thật.`, `The tax falls on wages. The rate drops to ${num(100 * r.tau[0], 0)}% in year 0 and rises to ${num(100 * r.tau[s.N], 0)}% when the debt is repaid. People work more when taxes are low and less when they are high, so timing has real effects.`)
        : s.k === 'borrow' ? L('Một nhóm hộ rất thiếu kiên nhẫn muốn vay nhưng không vay được. Giảm thuế là khoản vay mà nhà nước đứng ra vay hộ. Họ tiêu hết ngay, rồi cắt tiêu dùng khi thuế tăng.', 'Some very impatient households want to borrow and cannot. The tax cut is a loan that the government takes out for them. They spend it at once and cut consumption when taxes rise.')
          : s.k === 'horizon' ? L(`Mỗi năm một phần π dân số được thay bằng người mới. Người đang sống chỉ tính phần thuế tương lai mà họ còn sống để trả. Họ coi một phần nợ là của cải và tiêu bớt; thế hệ sau nhận tài sản ròng ít hơn.`, `Each year a share π of people is replaced by newcomers. Those alive today count only the future taxes that they will live to pay. They treat part of the debt as wealth and spend some of it; later cohorts are left with less net wealth.`)
            : L('Hộ gia đình tiết kiệm toàn bộ khoản được giảm, mua đúng số trái phiếu mới, và dùng gốc cùng lãi để nộp thuế sau này. Tiêu dùng không đổi ở năm nào.', 'Households save the whole tax cut, buy exactly the new bonds, and use principal and interest to pay the later taxes. Consumption does not change in any year.'),
      [[same, L('Đường tiêu dùng không phụ thuộc thời điểm đánh thuế', 'The consumption path does not depend on the timing of taxes'), L('Tiêu dùng thay đổi theo thời điểm đánh thuế', 'Consumption depends on the timing of taxes')], [save, L('Tài sản tư nhân tăng đúng bằng nợ công', 'Private assets rise by exactly the public debt'), L('Tài sản tư nhân khác nợ công', 'Private assets differ from the public debt')], [Math.abs(r.B[s.N + M]) < 1e-9, L('Ngân sách nhà nước vẫn cân bằng theo giá trị hiện tại', 'The government budget still balances in present value'), '']]];
  },
  plots: [[{ vi: 'Tiêu dùng theo năm (đứt: không có giảm thuế)', en: 'Consumption by year (dashed: no tax cut)' }, (s, F) => {
    const r = path(s), dev = Math.max(...r.C.slice(0, LAST).map(c => Math.abs(c - 0.8))), h = s.k ? [0.01, 0.02, 0.05, 0.1, 0.2].find(v => v > dev * 1.05) ?? 0.3 : 0.1, P = F({ x: [-3, LAST], y: [0.8 - h, 0.8 + h], sx: 10, sy: h < 0.05 ? 0.01 : h < 0.2 ? 0.05 : 0.1, xl: L('năm', 'year') }), pts = [[-3, 0.8], [0, 0.8]]; for (let t = 0; t < LAST; t++) pts.push([t, r.C[t]], [t + 1, r.C[t]]);
    P.line('dash', -3, 0.8, LAST, 0.8); P.curve(s.k ? 'main red' : 'main', pts);
  }], [{ vi: 'Nợ công (đứt) và tài sản tư nhân (liền)', en: 'Public debt (dashed) and private assets (solid)' }, (s, F) => {
    const r = path(s), top = Math.max(0.2, Math.ceil(Math.max(...r.B, ...r.A) * 5 + 0.3) / 5), low = s.k ? -Math.max(0.1, Math.ceil(-Math.min(0, ...r.A.slice(0, LAST)) * 5) / 5) : 0, P = F({ x: [-3, LAST], y: [low, top], sx: 10, sy: top > 0.3 ? 0.2 : 0.1, xl: L('năm', 'year') }), at = z => range(0, LAST, LAST).map(t => [t, z[t]]);
    P.curve(s.k ? 'main red' : 'main', at(r.A)); P.curve('dash', at(r.B));
  }]],
});
