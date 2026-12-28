// Mô hình RBC log-tuyến tính: α = 1/3, β = 0,99, δ = 0,025. Giải bằng Blanchard–Kahn. Phá: giờ làm cố định (ν = 0); năng suất không bền (ρ = 0).
import { L, num } from '../core/vizkit.js';
import { normal, rng, simple } from '../core/simple.js';
import { solve } from './linear-rational-expectations.js';

export const CONDITIONS = ['labor', 'persistence'];
export const SIG = 0.72;
// Hệ số của mỗi biến theo (k, z), và k' = pk·k + pz·z
export function model({ nu = 4, rho = 0.979, al = 1 / 3, be = 0.99, de = 0.025 }) {
  const r = 1 / be - 1 + de, sc = 1 - al * de / r, et = nu === Infinity ? 1 / al : nu / (1 + al * nu), th = 1 + (1 - al) * et, D = 1 + be * r * (1 - al) * et, m = be * r * (1 - al * th);
  const a1 = 1 - de + r * th, a2 = -(r / al) * ((1 - al) * et + sc), a3 = r / al * th, A = [[a1, a2], [-m * a1 / D, (1 - m * a2) / D]], B = [a3, (be * r * th * rho - m * a3) / D], c = solve(A, B, rho).rule;
  const n = [et * (al - c[0]), et * (1 - c[1])], y = [al + (1 - al) * n[0], 1 + (1 - al) * n[1]];
  return { A, rho, k: [a1 + a2 * c[0], a3 + a2 * c[1]], c, n, y, i: y.map((v, j) => (v - sc * c[j]) / (1 - sc)), w: y.map((v, j) => v - n[j]) };
}
// Đường đi khi cú sốc ở ngày t là e(t)
export function run(m, T, e) { const out = []; let k = 0, z = 0; for (let t = 0; t <= T; t++) { z = m.rho * z + e(t); const f = v => m[v][0] * k + m[v][1] * z; out.push({ y: f('y'), c: f('c'), n: f('n'), i: f('i') }); k = f('k'); } return out; }
// Độ lệch chuẩn sau lọc HP 1600, tính trên miền tần số
export function sd(m, v, N = 600) {
  let s = 0;
  for (let j = 0; j < N; j++) {
    const w = (j + 0.5) * Math.PI / N, h = 6400 * (1 - Math.cos(w)) ** 2, co = Math.cos(w), si = Math.sin(w), p = m.k[0], q = m.k[1];
    // (b + (a·q − b·p)·L) / ((1 − ρL)(1 − pL))
    const [a, b] = m[v], g = a * q - b * p, up = b * b + g * g + 2 * b * g * co, dn = ((1 - m.rho * co) ** 2 + (m.rho * si) ** 2) * ((1 - p * co) ** 2 + (p * si) ** 2);
    s += up / dn * (h / (1 + h)) ** 2;
  }
  return SIG * Math.sqrt(s / N);
}
export const params = s => ({ nu: s.k === 'labor' ? 0 : s.nu, rho: s.k === 'persistence' ? 0 : s.rho });
const irf = s => run(model(params(s)), 40, t => (t ? 0 : 1));
const pts = (p, v) => p.map((q, t) => [t, q[v]]);
export const mount = simple({
  labels: { labor: { vi: 'Cung lao động co giãn', en: 'Elastic labor supply' }, persistence: { vi: 'Năng suất bền', en: 'Persistent productivity' } },
  init: { nu: 4, rho: 0.979 },
  sliders: [['nu', { vi: 'Độ co giãn Frisch ν', en: 'Frisch elasticity ν' }, s => `Frisch ν = ${num(s.nu, 2)}`, 0.25, 8, 0.25, s => s.k === 'labor'],
    ['rho', { vi: 'Độ bền của năng suất', en: 'Persistence of productivity' }, s => L(`Độ bền ρ = ${num(s.rho, 3)}`, `Persistence ρ = ${num(s.rho, 3)}`), 0.953, 0.995, 0.002, s => s.k === 'persistence']],
  say(s) {
    const m = model(params(s)), p = irf(s), Y = sd(m, 'y'), x = v => num(sd(m, v) / Y, 2);
    return [L(`Năng suất tăng 1%: ngay lập tức sản lượng ${num(p[0].y, 2)}%, giờ làm ${num(p[0].n, 2)}%, tiêu dùng ${num(p[0].c, 2)}%, đầu tư ${num(p[0].i, 2)}%. Sau lọc HP, độ lệch chuẩn của sản lượng là ${num(Y, 2)}%; so với sản lượng: tiêu dùng ${x('c')}, đầu tư ${x('i')}, giờ làm ${x('n')}.`, `Productivity rises by 1%: at once output ${num(p[0].y, 2)}%, hours ${num(p[0].n, 2)}%, consumption ${num(p[0].c, 2)}%, investment ${num(p[0].i, 2)}%. After HP filtering output has standard deviation ${num(Y, 2)}%; relative to output: consumption ${x('c')}, investment ${x('i')}, hours ${x('n')}.`),
      s.k === 'labor' ? L('Giờ làm không đổi, nên lúc đầu sản lượng chỉ tăng đúng bằng năng suất. Mất kênh khuếch đại, chu kỳ nhỏ đi.', 'Hours are fixed, so output at first rises by exactly as much as productivity. Without this amplification the cycle is smaller.')
        : s.k ? L('Cú sốc chỉ kéo dài một quý. Người ta tranh thủ làm nhiều và để dành gần hết, rồi mọi thứ gần như trở lại ngay. Vốn không tự tạo ra độ bền.', 'The shock lasts one quarter. People work hard while it lasts and save almost everything, and then nearly everything returns at once. Capital does not create persistence by itself.')
          : L('Tiêu dùng tăng ít hơn năng suất, nên giờ làm tăng và sản lượng tăng nhiều hơn năng suất. Phần để dành đi vào đầu tư. Sản lượng giảm chậm vì năng suất giảm chậm.', 'Consumption rises by less than productivity, so hours rise and output rises by more than productivity. The saving goes into investment. Output falls slowly because productivity falls slowly.'),
      [[p[0].y > 1 + 1e-9, L('Giờ làm khuếch đại cú sốc: sản lượng tăng hơn 1%', 'Hours amplify the shock: output rises by more than 1%'), L('Không khuếch đại: sản lượng tăng đúng 1%', 'No amplification: output rises by exactly 1%')],
        [p[8].y > p[0].y / 2, L('Sau 8 quý sản lượng còn hơn nửa mức tăng đầu', 'After 8 quarters more than half of the rise in output remains'), L('Sau 8 quý mức tăng gần như biến mất', 'After 8 quarters the rise has almost vanished')]]];
  },
  plots: [[{ vi: 'Sau cú sốc 1% (đậm: sản lượng, mảnh: tiêu dùng, đứt: giờ làm)', en: 'After a 1% shock (thick: output, thin: consumption, dashed: hours)' }, (s, F) => {
    const P = F({ x: [0, 40], y: [-0.5, 2.5], sx: 10, sy: 0.5, xl: L('quý', 'quarters'), yl: '%' }), p = irf(s); P.curve('faint', pts(p, 'c')); P.curve('dash', pts(p, 'n')); P.curve(s.k ? 'main red' : 'main', pts(p, 'y'));
  }], [{ vi: 'Một đường mô phỏng, chưa lọc (đậm: sản lượng, mảnh: tiêu dùng)', en: 'One simulated path, unfiltered (thick: output, thin: consumption)' }, (s, F) => {
    const P = F({ x: [0, 160], y: [-10, 10], sx: 40, sy: 5, xl: L('quý', 'quarters'), yl: '%' }), r = rng(154), e = Array.from({ length: 161 }, () => SIG * normal(r)), p = run(model(params(s)), 160, t => e[t]); P.curve('faint', pts(p, 'c')); P.curve(s.k ? 'main red' : 'main', pts(p, 'y'));
  }]],
});
