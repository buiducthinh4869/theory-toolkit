// Mô hình tiền tệ và tài khóa (Leeper 1991): nợ ℓ định trước, lạm phát π nhảy. Trị riêng φ (tiền tệ) và g = 1/β − γ (tài khóa).
// Lãi suất tăng 1 điểm ở ngày 0. Mặc định φ > 1 > g. Phá: cả hai < 1 (thiếu), cả hai > 1 (thừa).
import { L, num } from '../core/vizkit.js';
import { normal, rng, simple } from '../core/simple.js';

export const CONDITIONS = ['few', 'many'];
export const T = 14;
export const leeper = (f, g) => [[g, f - g], [0, f]];
// Trị riêng thực của ma trận 2 x 2, và véctơ riêng trái ứng với một trị riêng
export const eig = ([[a, b], [c, d]]) => { const h = (a + d) / 2, r = Math.sqrt(((a - d) / 2) ** 2 + b * c); return [h - r, h + r]; };
export const left = ([[a, b], [c, d]], l) => (Math.abs(c) + Math.abs(l - a) > 1e-12 ? [c, l - a] : [l - d, b]);
// Giải một biến định trước, một biến nhảy: số trị riêng ngoài, và c = ck·k + cz·z nếu nghiệm bị chặn là duy nhất
export function solve(A, B, rho) {
  const out = eig(A).filter(l => Math.abs(l) > 1), nu = out.length;
  if (nu !== 1) return { nu, rule: null };
  const w = left(A, out[0]);
  return { nu, rule: Math.abs(w[1]) < 1e-12 ? null : [-w[0] / w[1], -(w[0] * B[0] + w[1] * B[1]) / (out[0] - rho) / w[1]] };
}
// Đường đi từ (k0, c0) với cú sốc z0 và sai số kỳ vọng eta(t). Trả về [k, c][]
export function path(A, B, rho, k0, c0, z0, n = T, eta = () => 0) {
  const p = [[k0, c0]]; let z = z0;
  for (let t = 0; t < n; t++) { const [k, c] = p[t]; p.push([A[0][0] * k + A[0][1] * c + B[0] * z, A[1][0] * k + A[1][1] * c + B[1] * z + eta(t + 1)]); z *= rho; }
  return p;
}
export const noise = (sd, seed = 5) => { const r = rng(seed), e = Array.from({ length: T + 1 }, () => sd * normal(r)); return t => e[t]; };
export const setting = s => ({ f: s.k === 'few' ? s.f0 : s.f, g: s.k === 'many' ? s.g1 : s.g });
// Các đường được vẽ: [lớp nét, đường đi, nhãn π0]
export function lines(s) {
  const { f, g } = setting(s), A = leeper(f, g), B = [1, 1], go = (p0, eta) => path(A, B, s.r, 0, p0, 1, T, eta);
  if (s.k === 'few') return [...[-2, -1, 1, 2].map(p0 => ['faint', go(p0), p0]), ['main red', go(0, noise(s.e)), 0]];
  if (s.k === 'many') return [['main red', go(-1 / (f - s.r)), -1 / (f - s.r)], ['faint red', go(0), 0]];
  const p0 = solve(A, B, s.r).rule[1]; return [['dash', go(p0 - 0.1), p0 - 0.1], ['dash', go(p0 + 0.1), p0 + 0.1], ['main', go(p0), p0]];
}
const LIM = 4, inside = v => Math.abs(v) <= LIM + 2;
const show = (s, F, pick, yl) => {
  const P = F({ x: [0, T], y: [-LIM, LIM], sx: 2, sy: 2, xl: 't', yl }); P.line('faint', 0, 0, T, 0);
  for (const [cls, p] of lines(s)) { const q = p.map((v, t) => [t, pick(v)]), end = q.findIndex(([, v]) => !inside(v)); P.curve(cls, end < 0 ? q : q.slice(0, end + 1)); }
  return P;
};
export const mount = simple({
  labels: { few: { vi: 'Đủ trị riêng ngoài đường tròn', en: 'Enough eigenvalues outside' }, many: { vi: 'Không thừa trị riêng ngoài', en: 'No surplus of them' } },
  init: { f: 1.5, f0: 0.8, g: 0.8, g1: 1.1, r: 0.5, e: 0.4 },
  sliders: [
    ['f', { vi: 'Phản ứng của lãi suất φ', en: 'Response of the interest rate φ' }, s => L(`Lãi suất: φ = ${num(s.f, 2)}`, `Interest rate: φ = ${num(s.f, 2)}`), 1.05, 2.5, 0.05, s => s.k === 'few'],
    ['f0', { vi: 'Phản ứng của lãi suất φ', en: 'Response of the interest rate φ' }, s => L(`Lãi suất: φ = ${num(s.f0, 2)}`, `Interest rate: φ = ${num(s.f0, 2)}`), 0, 0.95, 0.05, s => s.k !== 'few'],
    ['g', { vi: 'Trị riêng của nợ g', en: 'Eigenvalue of debt g' }, s => L(`Nợ: g = ${num(s.g, 2)}`, `Debt: g = ${num(s.g, 2)}`), 0, 0.95, 0.05, s => s.k === 'many'],
    ['g1', { vi: 'Trị riêng của nợ g', en: 'Eigenvalue of debt g' }, s => L(`Nợ: g = ${num(s.g1, 2)}`, `Debt: g = ${num(s.g1, 2)}`), 1.05, 1.5, 0.05, s => s.k !== 'many'],
    ['r', { vi: 'Độ bền của cú sốc', en: 'Persistence of the shock' }, s => L(`Độ bền cú sốc ${num(s.r, 2)}`, `Shock persistence ${num(s.r, 2)}`), 0, 0.6, 0.05],
    ['e', { vi: 'Độ lớn của tin đồn', en: 'Size of the rumours' }, s => L(`Độ lớn tin đồn ${num(s.e, 2)}`, `Rumour size ${num(s.e, 2)}`), 0, 1, 0.05, s => s.k !== 'few'],
  ],
  say(s) {
    const { f, g } = setting(s), { nu, rule } = solve(leeper(f, g), [1, 1], s.r), one = nu === 1 && !!rule, p0 = -1 / (f - s.r);
    return [L(`Trị riêng: φ = ${num(f, 2)} và g = 1/β − γ = ${num(g, 2)}. Số nằm ngoài đường tròn: ${nu}. Số biến nhảy: 1. Ngày 0, quy tắc lãi suất cộng thêm 1 điểm.`, `Eigenvalues: φ = ${num(f, 2)} and g = 1/β − γ = ${num(g, 2)}. Outside the circle: ${nu}. Jump variables: 1. At date 0 the interest rate rule adds 1 point.`),
      s.k === 'few' ? L('Nét mảnh: bốn mức lạm phát ban đầu khác nhau, cùng một cú sốc, đều đúng phương trình và đều bị chặn. Nét đỏ: từ mức 0, mỗi kỳ thêm một tin đồn không liên quan gì tới mô hình. Nó cũng là một nghiệm.', 'Thin lines: four different initial inflation rates after the same shock, all satisfy the equations and all stay bounded. Red line: it starts at 0, and each period adds a rumour that has nothing to do with the model. It is a solution too.')
        : s.k === 'many' ? L(`Nét đậm: chọn π₀ = ${num(p0, 2)} để lạm phát không nổ, khi đó nợ nổ. Nét mảnh: chọn π₀ = 0 để nợ không đổi, khi đó lạm phát nổ. Một biến nhảy không thỏa được hai phương trình. Mọi π₀ khác làm cả hai cùng nổ.`, `Thick line: π₀ = ${num(p0, 2)} keeps inflation from exploding, and then debt explodes. Thin line: π₀ = 0 keeps debt unchanged, and then inflation explodes. One jump variable cannot satisfy two equations. Any other π₀ makes both explode.`)
          : L(`Chỉ π₀ = ${num(rule[1], 2)} cho một đường bị chặn. Nét đứt: lệch 0,1 là đủ để lạm phát nổ. Nợ tăng vì lạm phát thấp hơn dự tính, rồi tự giảm vì g < 1.`, `Only π₀ = ${num(rule[1], 2)} gives a bounded path. Dashed: a deviation of 0.1 is enough to make inflation explode. Debt rises because inflation is lower than expected, and then falls by itself because g < 1.`),
      [[nu === 1, L('Số trị riêng ngoài = số biến nhảy', 'Eigenvalues outside = jump variables'), nu < 1 ? L('Ít trị riêng ngoài hơn biến nhảy', 'Fewer eigenvalues outside than jump variables') : L('Nhiều trị riêng ngoài hơn biến nhảy', 'More eigenvalues outside than jump variables')],
        [one, L('Có đúng một nghiệm bị chặn', 'There is exactly one bounded solution'), nu < 1 ? L('Có vô số nghiệm bị chặn', 'There are infinitely many bounded solutions') : L('Không có nghiệm bị chặn', 'There is no bounded solution')]]];
  },
  plots: [[{ vi: 'Lạm phát sau cú sốc lãi suất', en: 'Inflation after the interest rate shock' }, (s, F) => show(s, F, v => v[1], 'π')],
    [{ vi: 'Giá trị thực của nợ công', en: 'Real value of public debt' }, (s, F) => show(s, F, v => v[0] - v[1], 'ℓ − π')]],
});
