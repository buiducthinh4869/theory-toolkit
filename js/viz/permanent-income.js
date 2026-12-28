// Thu nhập 10, biết trước sẽ tăng 2 từ kỳ 15; bất ngờ +1 ở kỳ 5, tắt dần theo ρ. βR = 1.
// Mặc định: lợi ích bậc hai, vay tự do. Phá: CARA với rủi ro thu nhập σ; cấm nợ (a ≥ 0).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['quadratic', 'borrow'];
export const T = 30, S = 5, J = 15, GAMMA = 0.5, FAR = 900;
export const income = (rho, hit) => Array.from({ length: FAR + 1 }, (_, t) => 10 + (t >= J ? 2 : 0) + (hit && t >= S ? rho ** (t - S) : 0));
export const mpc = (r, rho) => r / (1 + r - rho);
export const buffer = (k, r, rho, sg) => (k === 'quadratic' ? GAMMA * mpc(r, rho) ** 2 * sg ** 2 / (2 * r) : 0);
// Mức tiêu dùng đều lớn nhất từ kỳ t: a + giá trị hiện tại của thu nhập, chia cho giá trị hiện tại của 1. Cấm nợ: lấy nhỏ nhất theo mọi kỳ kết thúc.
export function level(k, r, y, t, a) {
  let pv = a, one = 0, q = 1, best = Infinity;
  for (let s = t; s <= FAR; s++) { pv += q * y[s]; one += q; q /= 1 + r; if (k === 'borrow') best = Math.min(best, pv / one); }
  return Math.min(best, (pv + q * y[FAR] * (1 + r) / r) / (one + q * (1 + r) / r));
}
// Một lịch sử: sau kỳ 5 không có bất ngờ nào nữa. Trả về [c, a] từng kỳ
export function path(k, r, rho, sg, n = T, hit = true) {
  const y0 = income(rho, false), y1 = income(rho, hit), out = []; let a = 0;
  for (let t = 0; t <= n; t++) { const y = t < S ? y0 : y1, c = level(k, r, y, t, a) - buffer(k, r, rho, sg); out.push([c, a, y[t]]); a = (1 + r) * (a + y[t] - c); if (k === 'borrow' && a < 1e-9) a = 0; }
  return out;
}
export const jump = (k, r, rho) => level(k, r, income(rho, true), S, 0) - level(k, r, income(rho, false), S, 0);
// Đủ chữ số để số nhỏ khác 0 không hiện thành 0
const fine = (v, d) => num(v, Math.abs(v) < 1e-6 ? d : Math.max(d, 1 - Math.floor(Math.log10(Math.abs(v)))));
export const mount = simple({
  labels: { quadratic: { vi: 'Lợi ích bậc hai', en: 'Quadratic utility' }, borrow: { vi: 'Vay được dựa trên tương lai', en: 'Borrowing against the future' } },
  init: { r: 0.04, rho: 0.9, sg: 0.5 }, broken: { quadratic: { rho: 1 }, borrow: { rho: 0 } },
  sliders: [['rho', { vi: 'Độ bền của cú sốc thu nhập', en: 'Persistence of the income shock' }, s => L(`Độ bền ρ = ${num(s.rho, 2)}`, `Persistence ρ = ${num(s.rho, 2)}`), 0, 1, 0.05],
    ['r', { vi: 'Lãi suất', en: 'Interest rate' }, s => `r = ${num(100 * s.r, 0)}%`, 0.03, 0.1, 0.01],
    ['sg', { vi: 'Rủi ro thu nhập', en: 'Income risk' }, s => L(`Rủi ro σ = ${num(s.sg, 2)}`, `Risk σ = ${num(s.sg, 2)}`), 0.1, 0.6, 0.05, s => s.k !== 'quadratic']],
  say(s) {
    const p = path(s.k, s.r, s.rho, s.sg), d = t => p[t][0] - p[t - 1][0], m = jump(s.k, s.r, s.rho), slope = s.r * buffer(s.k, s.r, s.rho, s.sg);
    return [L(`Kỳ 5, thu nhập bất ngờ tăng 1: tin này làm tiêu dùng tăng ${num(m, 3)}. Kỳ 15, thu nhập tăng 2 như đã biết từ đầu: tiêu dùng đổi ${fine(d(J), 4)}.`, `Period 5, income rises by 1 unexpectedly: this news raises consumption by ${num(m, 3)}. Period 15, income rises by 2 as known from the start: consumption changes by ${fine(d(J), 4)}.`),
      s.k === 'borrow' ? L('Không được nợ, nên người này không thể tiêu trước khoản tăng đã biết. Tiêu dùng bám theo thu nhập, và một khoản bất ngờ tạm thời được chia cho ít kỳ hơn.', 'Without debt this person cannot spend the known rise in advance. Consumption tracks income, and a temporary windfall is spread over fewer periods.')
        : s.k ? L(`CARA với hệ số ${num(GAMMA, 1)}: vì rủi ro, tiêu dùng ban đầu thấp hơn ${fine(buffer(s.k, s.r, s.rho, s.sg), 2)}, rồi tăng đều ${fine(slope, 4)} mỗi kỳ dù không có tin gì. Bước nhảy ở kỳ 5 do tin mới vẫn như cũ.`, `CARA with coefficient ${num(GAMMA, 1)}: because of risk consumption starts ${fine(buffer(s.k, s.r, s.rho, s.sg), 2)} lower and then rises by ${fine(slope, 4)} every period without any news. The jump due to news in period 5 is unchanged.`)
          : L('Tiêu dùng chỉ đổi đúng một lần, khi có tin. Khoản tăng ở kỳ 15 đã được tiêu trước nhờ vay. Cú sốc càng bền, bước nhảy càng lớn: r/(1 + r − ρ).', 'Consumption changes exactly once, when news arrives. The rise in period 15 was spent in advance by borrowing. The more persistent the shock, the larger the jump: r/(1 + r − ρ).'),
      [[Math.abs(d(J)) < 1e-6, L('Tiêu dùng không đổi khi không có tin mới', 'Consumption does not change without news'), L('Tiêu dùng đổi dù không có tin mới', 'Consumption changes without any news')],
        [Math.abs(p[0][0] - level(null, s.r, income(s.rho, false), 0, 0)) < 1e-6, L('Mức tiêu dùng bằng lãi của tổng của cải', 'Consumption equals the interest on total wealth'), L('Mức tiêu dùng thấp hơn lãi của tổng của cải', 'Consumption is below the interest on total wealth')]]];
  },
  plots: [[{ vi: 'Một lịch sử (đậm: tiêu dùng, mảnh: thu nhập)', en: 'One history (thick: consumption, thin: income)' }, (s, F) => {
    const P = F({ x: [0, T], y: [8, 14], sx: 5, sy: 1, xl: 't' }), p = path(s.k, s.r, s.rho, s.sg), step = i => p.flatMap((v, t) => [[t, v[i]], [Math.min(T, t + 1), v[i]]]); P.curve('faint', step(2)); P.curve(s.k ? 'main red' : 'main', step(0));
  }], [{ vi: 'Tiêu dùng tăng bao nhiêu khi thu nhập bất ngờ tăng 1, theo độ bền', en: 'Rise in consumption when income unexpectedly rises by 1, against persistence' }, (s, F) => {
    const P = F({ x: [0, 1.02], y: [0, 1.05], sx: 0.2, sy: 0.2, xl: 'ρ' }), X = range(0, 1, 40); if (s.k === 'borrow') P.curve('dash', X.map(x => [x, mpc(s.r, x)])); P.curve(s.k === 'borrow' ? 'main red' : 'main', X.map(x => [x, jump(s.k, s.r, x)])); P.dot('dot', s.rho, jump(s.k, s.r, s.rho), 5);
    if (s.k === 'borrow') P.text('', 0.05, 0.95, L('đứt: khi vay tự do', 'dashed: with free borrowing'));
  }]],
});
