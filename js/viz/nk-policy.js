// Ba phương trình: x = E x' − (i − E π' − r)/σ; π = β E π' + κ x + u; quy tắc lãi suất. Quý; κ từ thẻ đường Phillips (θₚ = 0,75, σ = φ = 1), trọng số ω = κ/ε.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';
import { slope } from './new-keynesian-phillips.js';

export const CONDITIONS = ['taylor', 'commit', 'bound'];
export const beta = 0.99, sigma = 1, kappa = slope(0.75).kap, omega = kappa / 6, RL = -0.5, N = 16;
export const taylor = (fp, fx = 0) => kappa * (fp - 1) + (1 - beta) * fx;
// Kỳ sau từ kỳ này khi không có cú sốc: (x, π) → (x', π')
export const step = ([x, p], fp, fx = 0) => { const q = (p - kappa * x) / beta; return [x + (fp * p + fx * x - q) / sigma, q]; };
// Mô đun hai trị riêng của bước trên, và véctơ (x/π) ứng với trị riêng thực nhỏ
export function eig(fp, fx = 0) {
  const [a, c] = step([1, 0], fp, fx), [b, d] = step([0, 1], fp, fx), tr = a + d, det = a * d - b * c, D = tr * tr / 4 - det;
  if (D < 0) return { mod: [Math.sqrt(det), Math.sqrt(det)] };
  const m = tr / 2 - Math.sqrt(D); return { mod: [m, tr / 2 + Math.sqrt(D)], m, ratio: (m - d) / c };
}
export const deltaC = () => { const a = omega / (omega * (1 + beta) + kappa ** 2); return (1 - Math.sqrt(1 - 4 * beta * a * a)) / (2 * a * beta); };
// Cú sốc chi phí đẩy u₀ = 1 (%), AR(1) hệ số r. Mỗi phần tử [x, π]
export const commitment = (r, n = N) => { const d = deltaC(), out = []; let p = 0; for (let t = 0; t <= n; t++) { const q = d * p + d / (1 - d * beta * r) * r ** t; out.push([-kappa / omega * q, q - p]); p = q; } return out; };
export const discretion = (r, n = N) => { const q = 1 / (kappa ** 2 + omega * (1 - beta * r)); return range(0, n, n).map(t => [-kappa * q * r ** t, omega * q * r ** t]); };
export const loss = z => z.reduce((s, [x, p], t) => s + beta ** t * (p * p + omega * x * x) / 2, 0);
// Bẫy: lãi suất tự nhiên r_L, mỗi quý kéo dài với xác suất p, lãi suất bằng 0
export const trapD = p => sigma * (1 - p) * (1 - beta * p) - kappa * p;
export const trap = p => { const x = (1 - beta * p) * RL / trapD(p); return [x, kappa * x / (1 - beta * p)]; };
// Độ lệch khỏi kế hoạch thỏa đủ ba phương trình: thụ động đi theo hướng ổn định, chủ động bắt đầu từ π cao hơn c
export const deviation = (fp, c, n = N) => { const e = eig(fp); let z = e.m !== undefined && Math.abs(e.m) < 1 ? [e.ratio * c, c] : [0, c]; const out = []; for (let t = 0; t <= n; t++) { out.push(z); z = e.m !== undefined && Math.abs(e.m) < 1 ? z.map(v => v * e.m) : step(z, fp); } return out; };
const add = (a, b) => a.map((z, t) => [z[0] + b[t][0], z[1] + b[t][1]]);
export function run(s) {
  const plan = commitment(s.r), len = Math.round(1 / (1 - s.p));
  if (s.k === 'bound') return { main: range(0, N, N).map(t => t < len ? trap(s.p) : [0, 0]), other: range(0, N, N).map(() => [0, 0]), len };
  if (s.k === 'commit') return { main: discretion(s.r), other: plan };
  if (s.k === 'taylor') return { main: add(plan, deviation(s.g, s.c)), other: plan };
  return { main: plan, other: discretion(s.r), off: add(plan, deviation(s.f, 0.1)) };
}
export const level = z => { let p = 0; return z.map(([, q]) => (p += q)); };
const names = { taylor: { vi: 'Phản ứng đủ mạnh với lạm phát', en: 'Strong enough response to inflation' }, commit: { vi: 'Cam kết được', en: 'Commitment' }, bound: { vi: 'Lãi suất không chạm sàn 0', en: 'Rate not stuck at zero' } };
export const mount = simple({
  labels: names, init: { f: 1.5, g: 0.8, c: 0.3, r: 0.5, p: 0.5 }, broken: { taylor: {}, commit: {}, bound: {} },
  sliders: [['f', { vi: 'Hệ số phản ứng với lạm phát', en: 'Response to inflation' }, s => L(`Hệ số phản ứng φπ = ${num(s.f, 1)}`, `Response φπ = ${num(s.f, 1)}`), 1.1, 3, 0.1, s => s.k],
    ['g', { vi: 'Hệ số phản ứng với lạm phát', en: 'Response to inflation' }, s => L(`Hệ số phản ứng φπ = ${num(s.g, 1)}`, `Response φπ = ${num(s.g, 1)}`), 0, 0.9, 0.1, s => s.k !== 'taylor'],
    ['c', { vi: 'Lạm phát thêm vì niềm tin', en: 'Extra inflation from beliefs' }, s => L(`Niềm tin thêm ${num(s.c, 1)}% lạm phát`, `Beliefs add ${num(s.c, 1)}% inflation`), -0.6, 0.6, 0.1, s => s.k !== 'taylor'],
    ['r', { vi: 'Độ dai của cú sốc chi phí', en: 'Persistence of the cost shock' }, s => L(`Độ dai của cú sốc ρᵤ = ${num(s.r, 1)}`, `Shock persistence ρᵤ = ${num(s.r, 1)}`), 0, 0.8, 0.1, s => s.k === 'bound'],
    ['p', { vi: 'Xác suất bẫy kéo thêm một quý', en: 'Probability that the trap lasts another quarter' }, s => L(`Bẫy kéo thêm một quý: ${num(s.p, 2)}`, `Trap lasts on with: ${num(s.p, 2)}`), 0, 0.6, 0.05, s => s.k !== 'bound']],
  say(s) {
    const { main, len } = run(s), P = level(main), big = loss(commitment(s.r, 200)), d = loss(discretion(s.r, 200)), end = P[N], fp = s.k === 'taylor' ? s.g : s.f, e = eig(fp);
    const back = s.k === 'taylor' ? Math.abs(s.c) < 0.05 : Math.abs(s.k === 'commit' ? level(discretion(s.r, 200)).at(-1) : s.k === null ? level(commitment(s.r, 400)).at(-1) : end) < 0.05;
    return [s.k === 'bound' ? L(`Lãi suất tự nhiên −0,5% một quý. Trong bẫy: sản lượng ${num(main[0][0], 2)}%, lạm phát ${num(main[0][1], 2)}% một quý. Hình vẽ một bẫy dài ${len} quý.`, `Natural rate −0.5% a quarter. In the trap: output gap ${num(main[0][0], 2)}%, inflation ${num(main[0][1], 2)}% a quarter. The figure shows a trap of ${len} quarters.`)
      : L(`Cú sốc chi phí 1%. Quý 0: lạm phát ${num(main[0][1], 2)}%, sản lượng ${num(main[0][0], 2)}%. Mất mát: cam kết ${num(big, 3)}, tùy nghi ${num(d, 3)}. Trị riêng: ${num(e.mod[0], 2)} và ${num(e.mod[1], 2)}.`, `Cost shock of 1%. Quarter 0: inflation ${num(main[0][1], 2)}%, output gap ${num(main[0][0], 2)}%. Loss: commitment ${num(big, 3)}, discretion ${num(d, 3)}. Eigenvalues: ${num(e.mod[0], 2)} and ${num(e.mod[1], 2)}.`),
    s.k === 'bound' ? L('Lãi suất cần âm nhưng không xuống được. Kỳ vọng giảm phát làm lãi suất thực cao hơn, cầu giảm thêm. Bẫy càng dai thì càng sâu.', 'The rate would have to be negative but cannot be. Expected deflation raises the real rate and demand falls further. The longer the trap is expected to last, the deeper it is.')
      : s.k === 'commit' ? L('Không ai tin lời hứa giữ sản lượng thấp về sau, nên ngân hàng trung ương chỉ cân nhắc từng quý. Lạm phát ban đầu cao hơn và mức giá ở lại mức cao. Nét mảnh: kế hoạch có cam kết.', 'Nobody believes a promise to keep output low later, so the central bank weighs one quarter at a time. Inflation starts higher and the price level stays high. Thin line: the plan with commitment.')
        : s.k === 'taylor' ? L('Đổi niềm tin là đổi đường đi. Lạm phát và sản lượng trên mọi đường như thế đều quay về kế hoạch, nên không có gì loại chúng. Nét mảnh: kế hoạch.', 'Change the beliefs and the path changes. Inflation and output return to the plan on every such path, so nothing rules them out. Thin line: the plan.')
          : L('Quy tắc: lãi suất của kế hoạch cộng φπ lần chênh lệch lạm phát so với kế hoạch. Nét đứt: nếu lạm phát bắt đầu cao hơn 0,1%, ba phương trình đẩy nó đi xa mãi. Chỉ đường liền bị chặn. Nét mảnh: tùy nghi.', 'The rule is the planned rate plus φπ times the deviation of inflation from the plan. Dashed: if inflation started 0.1% higher, the three equations would push it ever further away. Only the solid path is bounded. Thin line: discretion.'),
    [[s.k !== 'taylor' || taylor(s.g) > 0, L('Có đúng một cân bằng bị chặn', 'There is exactly one bounded equilibrium'), L('Có vô số cân bằng bị chặn', 'There are infinitely many bounded equilibria')],
      [back, L('Mức giá trở về chỗ cũ', 'The price level returns to where it was'), L('Mức giá không trở về chỗ cũ', 'The price level does not return to where it was')],
      [s.k !== 'bound', L('Lãi suất khử được cú sốc cầu', 'The interest rate can offset demand shocks'), L('Lãi suất không khử được cú sốc cầu', 'The interest rate cannot offset the demand shock')]]];
  },
  plots: [[{ vi: 'Mức giá, % so với ban đầu', en: 'Price level, % from its start' }, (s, F) => draw(s, F, level)], [{ vi: 'Chênh lệch sản lượng, %', en: 'Output gap, %' }, (s, F) => draw(s, F, z => z.map(q => q[0]))]],
});
function draw(s, F, pick) {
  const { main, other, off } = run(s), a = pick(main), b = pick(other), v = [...a, ...b], hi = Math.max(0.5, ...v), lo = Math.min(-0.5, ...v), m = 0.15 * (hi - lo), st = [0.5, 1, 2, 5, 10].find(u => (hi - lo) / u <= 7) ?? 20;
  const P = F({ x: [0, N], y: [lo - m, hi + m], sx: 4, sy: st, xl: L('quý', 'quarter') }), at = z => z.map((y, t) => [t, y]);
  if (off) P.curve('dash', at(pick(off))); P.curve('faint', at(b)); P.curve(s.k ? 'main red' : 'main', at(a));
}
