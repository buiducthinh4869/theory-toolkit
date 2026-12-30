// Nền kinh tế Judd: nhà tư bản tiết kiệm, người lao động ăn hết, không có nợ công, phúc lợi chỉ tính người lao động. Tham số như Straub và Werning (2020), hình 1.
// Đường tiêu dùng tối ưu ln C của nhà tư bản được giải trước bằng phương pháp Newton trên 260 năm (bảng LNC, sai số thuế dưới 0,001). Mọi đại lượng khác tính trực tiếp từ mô hình. Trường hợp σ = 1 giải ngay tại đây.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['converge', 'eis'];
export const B = 0.95, AL = 0.3, DE = 0.1, T = 260, KZ = ((1 / B - 1 + DE) / AL) ** (1 / (AL - 1)), G = 0.2 * KZ ** AL;
export const Rs = k => AL * k ** (AL - 1) + 1 - DE, out = k => k ** AL + (1 - DE) * k - G;
const NODES = [0, 1, 2, 3, 4, 5, 6, 8, 10, 13, 16, 20, 25, 30, 36, 42, 50, 58, 66, 74, 82, 90, 98, 106, 114, 122, 130, 138, 146, 154, 162, 170, 178, 186, 194, 202, 210, 218, 226, 234, 242, 248, 252, 255, 257, 258, 259, 260];
const LNC = {
  '0.5': [-1.96129, -2.20355, -2.36088, -2.46039, -2.52083, -2.55501, -2.57165, -2.57385, -2.55496, -2.51243, -2.46634, -2.40783, -2.34304, -2.28757, -2.23186, -2.18612, -2.13769, -2.10059, -2.07217, -2.0504, -2.03373, -2.02097, -2.01118, -2.00369, -1.99794, -1.99354, -1.99017, -1.98758, -1.9856, -1.98407, -1.98291, -1.98201, -1.98133, -1.9808, -1.9804, -1.98009, -1.97985, -1.97967, -1.97953, -1.97943, -1.97935, -1.9793, -1.97927, -1.97924, -1.97922, -1.9792, -1.97918, -1.97916],
  '0.6': [-1.97044, -2.14229, -2.2661, -2.35351, -2.41377, -2.454, -2.47961, -2.50194, -2.50172, -2.48202, -2.45354, -2.41301, -2.36486, -2.32152, -2.27587, -2.23643, -2.19206, -2.15553, -2.12539, -2.10051, -2.07993, -2.06289, -2.04877, -2.03706, -2.02733, -2.01925, -2.01253, -2.00694, -2.00229, -1.99842, -1.9952, -1.99251, -1.99028, -1.98841, -1.98686, -1.98557, -1.98449, -1.98359, -1.98284, -1.98222, -1.98171, -1.98137, -1.98114, -1.98093, -1.98073, -1.9806, -1.98045, -1.98025],
  '0.7': [-1.98895, -2.11483, -2.2118, -2.28536, -2.3403, -2.3806, -2.40952, -2.44304, -2.45562, -2.45367, -2.43996, -2.41518, -2.38228, -2.35076, -2.31597, -2.28456, -2.24745, -2.21511, -2.18688, -2.1622, -2.14059, -2.12165, -2.10501, -2.09038, -2.07751, -2.06616, -2.05616, -2.04734, -2.03954, -2.03266, -2.02657, -2.02118, -2.01641, -2.01219, -2.00845, -2.00514, -2.00221, -1.99961, -1.99731, -1.99527, -1.99346, -1.99218, -1.99124, -1.99034, -1.98953, -1.98901, -1.98838, -1.98761],
  '0.8': [-2.00915, -2.10443, -2.18122, -2.24245, -2.29074, -2.32842, -2.35748, -2.39611, -2.41673, -2.4278, -2.42612, -2.41508, -2.39626, -2.37632, -2.35304, -2.33105, -2.30387, -2.27899, -2.25622, -2.23534, -2.21618, -2.19857, -2.18238, -2.16748, -2.15374, -2.14108, -2.1294, -2.11861, -2.10863, -2.09941, -2.09088, -2.08298, -2.07567, -2.06889, -2.0626, -2.05678, -2.05137, -2.04636, -2.0417, -2.03738, -2.03332, -2.03027, -2.02793, -2.02566, -2.02362, -2.02234, -2.02082, -2.01899],
  '0.9': [-2.02899, -2.10327, -2.16511, -2.2162, -2.25812, -2.29229, -2.31997, -2.36003, -2.38522, -2.40534, -2.41308, -2.41374, -2.40778, -2.39913, -2.3878, -2.37643, -2.36168, -2.34752, -2.33396, -2.32098, -2.30854, -2.29663, -2.28521, -2.27425, -2.26374, -2.25366, -2.24398, -2.23468, -2.22575, -2.21717, -2.20892, -2.201, -2.19337, -2.18603, -2.17898, -2.17218, -2.16564, -2.15935, -2.15328, -2.14743, -2.1417, -2.13719, -2.13364, -2.13015, -2.12704, -2.1251, -2.12282, -2.12011],
  '1.1': [-2.06775, -2.11635, -2.15862, -2.19527, -2.22697, -2.25434, -2.27795, -2.31589, -2.34419, -2.37411, -2.3943, -2.41254, -2.42828, -2.44063, -2.45389, -2.46675, -2.48417, -2.50227, -2.52118, -2.54098, -2.56175, -2.58355, -2.60645, -2.63052, -2.65586, -2.68255, -2.71071, -2.74043, -2.77184, -2.80508, -2.8403, -2.87766, -2.91733, -2.95952, -3.00444, -3.05232, -3.10342, -3.158, -3.21636, -3.27885, -3.34629, -3.40288, -3.4493, -3.49804, -3.54667, -3.58023, -3.62379, -3.68245],
  '1.2': [-2.0886, -2.12916, -2.165, -2.19662, -2.22449, -2.24906, -2.27073, -2.30679, -2.33518, -2.36753, -2.39169, -2.41643, -2.44124, -2.4633, -2.48907, -2.51554, -2.55315, -2.59421, -2.63935, -2.68919, -2.74446, -2.80602, -2.87488, -2.95227, -3.03964, -3.13877, -3.25173, -3.38089, -3.52884, -3.69799, -3.88981, -4.1034, -4.33387, -4.57189, -4.80597, -5.02649, -5.2282, -5.40975, -5.57205, -5.71697, -5.84658, -5.93494, -5.99011, -6.03073, -6.06345, -6.09027, -6.14289, -6.27845],
  '1.3': [-2.11383, -2.14831, -2.1792, -2.20687, -2.23167, -2.25392, -2.27393, -2.30824, -2.33647, -2.37058, -2.39803, -2.42855, -2.46195, -2.49378, -2.53281, -2.57451, -2.63614, -2.70646, -2.78739, -2.88123, -2.99082, -3.11979, -3.27286, -3.45606, -3.67667, -3.9414, -4.25043, -4.58695, -4.91668, -5.21049, -5.46031, -5.67078, -5.84912, -6.00166, -6.1334, -6.24814, -6.34883, -6.43776, -6.51674, -6.58721, -6.65034, -6.69345, -6.72037, -6.73973, -6.7532, -6.76281, -6.78408, -6.86009],
  '1.4': [-2.14667, -2.17651, -2.2036, -2.22821, -2.25061, -2.27104, -2.28972, -2.32264, -2.35078, -2.3865, -2.41699, -2.45299, -2.49482, -2.5365, -2.58923, -2.64696, -2.73434, -2.83659, -2.95734, -3.10123, -3.27462, -3.48656, -3.74962, -4.07747, -4.46926, -4.8804, -5.24366, -5.5365, -5.77129, -5.96305, -6.12259, -6.25736, -6.37264, -6.47223, -6.55898, -6.63504, -6.70211, -6.76152, -6.81436, -6.86151, -6.90369, -6.93244, -6.95035, -6.96319, -6.97185, -6.9776, -6.99038, -7.04155],
  '1.5': [-2.18796, -2.21428, -2.23847, -2.26075, -2.28131, -2.30035, -2.31803, -2.34993, -2.37813, -2.41539, -2.44867, -2.4897, -2.53929, -2.59003, -2.65524, -2.72733, -2.83721, -2.96662, -3.12053, -3.30596, -3.53366, -3.82036, -4.18702, -4.63248, -5.08136, -5.44675, -5.72655, -5.94635, -6.12415, -6.27118, -6.39482, -6.50012, -6.59072, -6.6693, -6.7379, -6.79813, -6.85123, -6.89822, -6.93994, -6.97708, -7.01019, -7.03268, -7.04665, -7.05664, -7.0633, -7.06758, -7.077, -7.1165]
};
const spline = (X, Y) => {
  const n = X.length, h = X.slice(1).map((v, i) => v - X[i]), l = Array(n).fill(1), z = Array(n).fill(0), m = Array(n).fill(0), c = Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) { l[i] = 2 * (X[i + 1] - X[i - 1]) - h[i - 1] * m[i - 1]; m[i] = h[i] / l[i]; z[i] = (3 * ((Y[i + 1] - Y[i]) / h[i] - (Y[i] - Y[i - 1]) / h[i - 1]) - h[i - 1] * z[i - 1]) / l[i]; }
  for (let i = n - 2; i >= 0; i--) c[i] = z[i] - m[i] * c[i + 1];
  return t => { let i = 0; while (i < n - 2 && t > X[i + 1]) i++; const s = t - X[i]; return Y[i] + s * ((Y[i + 1] - Y[i]) / h[i] - h[i] * (c[i + 1] + 2 * c[i]) / 3 + s * (c[i] + s * (c[i + 1] - c[i]) / 3 / h[i])); };
};
// Từ đường ln C suy ra vốn: k(t+1) = C(t)^σ Σ β^j C(t+j)^(1−σ), rồi tiêu dùng của người lao động. Sau năm T mọi thứ đứng yên.
export function fromC(sig, x, k0 = KZ) {
  const n = x.length, C = x.map(Math.exp), m = Array(n), k = [k0], c = []; m[n - 1] = B * C[n - 1] ** (1 - sig) / (1 - B);
  for (let t = n - 2; t >= 0; t--) m[t] = B * C[t] ** (1 - sig) + B * m[t + 1];
  for (let t = 0; t < n; t++) k.push(C[t] ** sig * m[Math.min(t + 1, n - 1)]);
  for (let t = 0; t < n; t++) c.push(out(k[t]) - C[t] - k[t + 1]); c.push(out(k[n]) - k[n] - C[n - 1]);
  return { C, k, c, tax: k.map((v, t) => (t && t < n ? 1 - (C[t] / C[t - 1]) ** sig / B / Rs(v) : null)) };
}
export const welfare = (sig, c) => c.reduce((s, v, t) => s + B ** t * (t === c.length - 1 ? 1 / (1 - B) : 1) * (sig === 1 ? Math.log(v) : v ** (1 - sig) / (1 - sig)), 0);
// σ = 1: nhà tư bản tiết kiệm phần β, nên max Σβ^t ln c với c = out(k) − k'/β. Tìm tiêu dùng đầu bằng chia đôi trên đường yên ngựa.
export const KL = ((1 / B ** 2 - 1 + DE) / AL) ** (1 / (AL - 1));
export function logPath() {
  const run = c0 => { const k = [KZ], c = [c0]; for (let t = 0; t < T; t++) { const n = B * (out(k[t]) - c[t]); if (!(n > 0.02)) return { k, c, hi: true }; k.push(n); c.push(c[t] * B * B * Rs(n)); if (n > KZ * 1.2) return { k, c, hi: false }; } return { k, c, hi: k[T] < KL }; };
  let a = 0.01, b = out(KZ); for (let i = 0; i < 100; i++) { const c = (a + b) / 2; if (run(c).hi) b = c; else a = c; }
  const p = run(a), near = p.k.findIndex(v => Math.abs(v - KL) < 1e-5 * KL), k = range(0, T, T).map(t => (near >= 0 && t >= near ? KL : p.k[t])), C = k.slice(1).map(v => (1 - B) / B * v);
  return { k, C, c: k.slice(0, -1).map((v, t) => out(v) - k[t + 1] / B), tax: k.map((v, t) => (t ? 1 - (k[Math.min(T, t + 1)] / B / v) / Rs(v) : null)) };
}
const memo = {};
export const path = sig => (memo[sig = (+sig).toFixed(1)] ??= sig === '1.0' ? logPath() : fromC(+sig, range(0, T, T).map(spline(NODES, LNC[sig]))));
const END = 250, sg = s => (s.k === 'eis' ? s.u : s.k ? 1 : s.s);
export const mount = simple({
  labels: { converge: { vi: 'Nhân tử hội tụ', en: 'Multipliers converge' }, eis: { vi: 'Độ co giãn liên thời gian 1/σ không dưới 1', en: 'Intertemporal elasticity 1/σ not below 1' } },
  init: { s: 0.7, u: 1.3, t: 100 }, broken: { converge: {}, eis: {} },
  sliders: [['s', { vi: 'σ của nhà tư bản', en: 'σ of capitalists' }, s => `σ = ${num(s.s, 1)}`, 0.5, 0.9, 0.1, s => s.k], ['u', { vi: 'σ của nhà tư bản', en: 'σ of capitalists' }, s => `σ = ${num(s.u, 1)}`, 1.1, 1.5, 0.1, s => s.k !== 'eis'], ['t', { vi: 'Năm xem', en: 'Year shown' }, s => L(`Năm xem: ${s.t}`, `Year shown: ${s.t}`), 1, END, 1]],
  say(s) {
    const p = path(sg(s)), pc = (v, d = 1) => num(100 * v, d) + '%', x = p.tax[s.t], last = p.tax[END];
    return [L(`Năm ${s.t}: thuế trên tài sản ${pc(x)}, vốn bằng ${pc(p.k[s.t] / KZ)} mức dừng khi không thuế, người lao động tiêu dùng ${num(p.c[s.t], 2)}. Năm ${END}: thuế ${pc(last)}.`, `Year ${s.t}: wealth tax ${pc(x)}, capital at ${pc(p.k[s.t] / KZ)} of its untaxed steady state, workers consume ${num(p.c[s.t], 2)}. Year ${END}: tax ${pc(last)}.`),
      s.k === 'converge' ? L('σ = 1: nhà tư bản luôn tiết kiệm phần β của tài sản, thuế tương lai không làm họ đổi hành vi hôm nay. Vốn và tiêu dùng hội tụ về mức dương, nhưng nhân tử thì không, và thuế trên tài sản dừng ở 1 − β = 5%, tức khoảng 51% lãi ròng. Nét mảnh: σ = 0,7.', 'σ = 1: capitalists always save the share β of wealth, and future taxes do not change what they do today. Capital and consumption converge to positive levels, but the multipliers do not, and the wealth tax settles at 1 − β = 5%, about 51% of the net return. Thin line: σ = 0.7.')
        : s.k === 'eis' ? L('σ > 1: khi biết thuế sau này cao hơn, nhà tư bản tiết kiệm nhiều hơn ngay bây giờ. Vì vậy lời hứa tăng thuế mãi có ích cho người lao động lúc đầu. Sau những năm đầu, thuế cứ tăng, vốn và tiêu dùng của người lao động giảm dần về mức thấp nhất có thể, nên điều kiện hội tụ về mức dương cũng hỏng. Nét mảnh: σ = 0,7.', 'σ > 1: when capitalists know that later taxes will be higher, they save more now. So a promise of ever rising taxes helps workers early on. After the first years the tax keeps rising, and capital and the consumption of workers fall towards the lowest feasible levels, so convergence to positive levels fails as well. Thin line: σ = 0.7.')
          : L('σ < 1: thuế tương lai thấp hơn làm nhà tư bản tiết kiệm nhiều hơn ngay bây giờ, nên nhà nước hứa giảm thuế dần. Ở đây thuế về 0, đúng như Judd, nhưng rất chậm khi σ gần 1.', 'σ < 1: lower future taxes make capitalists save more now, so the government promises falling taxes. Here the tax goes to 0, as in Judd, but very slowly when σ is close to 1.'),
      [[!s.k, L('Thuế vốn dài hạn tiến về 0', 'The capital tax tends to 0 in the long run'), s.k === 'eis' ? L('Sau những năm đầu, thuế vốn tăng dần và không về 0', 'After the first years the capital tax keeps rising and does not tend to 0') : L('Thuế vốn dài hạn là 5% tài sản', 'The long-run tax is 5% of wealth')],
        [s.k !== 'eis', L('Vốn và tiêu dùng hội tụ về mức dương', 'Capital and consumption converge to positive levels'), L('Tiêu dùng của người lao động tiến về 0', 'The consumption of workers tends to 0')]]];
  },
  plots: [[{ vi: 'Thuế trên tài sản tối ưu theo năm', en: 'Optimal wealth tax by year' }, (s, F) => {
    const p = path(sg(s)), big = s.k === 'eis', P = F({ x: [0, END], y: big ? [0, 1] : [0, 0.15], sx: 50, sy: big ? 0.2 : 0.05, xl: L('năm', 'year') }), line = q => range(1, END, END - 1).map(t => [t, q.tax[t]]);
    if (s.k) P.curve('faint', line(path(0.7))); if (s.k === 'converge') { P.line('dash', 0, 1 - B, END, 1 - B); P.text('', END, 1 - B, '1 − β', { anchor: 'end', dy: -8 }); }
    P.curve(s.k ? 'main red' : 'main', line(p)); P.dot(s.k ? 'dot red' : 'dot', s.t, p.tax[s.t], 5);
  }], [{ vi: 'Vốn so với mức dừng khi không thuế', en: 'Capital relative to the untaxed steady state' }, (s, F) => {
    const p = path(sg(s)), P = F({ x: [0, END], y: [0, 1.05], sx: 50, sy: 0.2, xl: L('năm', 'year') }), line = q => range(0, END, END).map(t => [t, q.k[t] / KZ]);
    if (s.k) P.curve('faint', line(path(0.7))); P.line('dash', 0, 1, END, 1); P.curve(s.k ? 'main red' : 'main', line(p)); P.dot(s.k ? 'dot red' : 'dot', s.t, p.k[s.t] / KZ, 5);
  }]],
});
