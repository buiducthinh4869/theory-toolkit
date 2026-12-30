// Mô hình DMP theo tháng, m(u, v) = μ u^η v^(1−η). Giải số điều kiện tạo việc; kế hoạch xã hội là trường hợp sức mặc cả bằng η.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['hosios', 'flexible'];
export const P = { rho: 0.004, s: 0.034, eta: 0.72, mu: 0.45, c: 0.213 };
export const f = th => P.mu * th ** (1 - P.eta), q = th => P.mu * th ** -P.eta;
const root = (g, a, b) => { for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (g(c) < 0) a = c; else b = c; } return (a + b) / 2; };
export const tight = (y, b, g) => Math.exp(root(x => (P.rho + P.s) / q(Math.exp(x)) + g * Math.exp(x) - (1 - g) * (y - b) / P.c, -15, 10));
export const wage = (th, y, b, g) => (1 - g) * b + g * (y + P.c * th);
export const rigid = (y, w) => (P.mu * (y - w) / (P.c * (P.rho + P.s))) ** (1 / P.eta);
export const unemp = th => P.s / (P.s + f(th));
const share = s => s.k === 'hosios' ? s.g : P.eta;
export function solve(s) {
  const g = share(s), y = 1 + s.dy / 100, b = s.k === 'flexible' ? 0.4 : s.b, th0 = tight(1, b, g), w0 = wage(th0, 1, b, g), F = z => s.k === 'flexible' ? rigid(z, w0) : tight(z, b, g), th = F(y), h = 1e-5;
  return { g, y, b, th0, w0, th, w: s.k === 'flexible' ? w0 : wage(th, y, b, g), best: tight(y, b, P.eta), elas: (Math.log(F(1 + h)) - Math.log(F(1 - h))) / (2 * h), cap: 1 / (1 - b) / P.eta };
}
export const mount = simple({
  labels: { hosios: { vi: 'Hosios: sức mặc cả bằng η', en: 'Hosios: bargaining share equals η' }, flexible: { vi: 'Lương mặc cả lại khi năng suất đổi', en: 'Wages are renegotiated' } },
  init: { g: 0.5, b: 0.4, dy: 0 }, broken: { hosios: {}, flexible: { dy: 0.5 } },
  sliders: [['g', { vi: 'Sức mặc cả của người lao động', en: 'Bargaining share of workers' }, s => L(`Sức mặc cả γ = ${num(s.g, 2)}`, `Worker share γ = ${num(s.g, 2)}`), 0.05, 0.95, 0.05, s => s.k !== 'hosios'],
    ['b', { vi: 'Thu nhập khi thất nghiệp', en: 'Income when unemployed' }, s => L(`Trợ cấp b = ${num(s.b, 2)}`, `Unemployment income b = ${num(s.b, 2)}`), 0, 0.95, 0.05, s => s.k === 'flexible'],
    ['dy', { vi: 'Năng suất thay đổi', en: 'Change in productivity' }, s => L(`Năng suất đổi ${num(s.dy, 1)}%`, `Productivity changes by ${num(s.dy, 1)}%`), -1, 1, 0.1]],
  say(s) {
    const r = solve(s), same = Math.abs(r.th / r.best - 1) < 1e-6, less = r.th < r.best;
    return [L(`θ = ${num(r.th, 2)}, lương ${num(r.w, 3)}, thất nghiệp ${num(100 * unemp(r.th), 1)}%. Tối ưu xã hội: θ = ${num(r.best, 2)}, thất nghiệp ${num(100 * unemp(r.best), 1)}%. Độ co giãn của θ theo năng suất: ${num(r.elas, 1)}.`, `θ = ${num(r.th, 2)}, wage ${num(r.w, 3)}, unemployment ${num(100 * unemp(r.th), 1)}%. Social optimum: θ = ${num(r.best, 2)}, unemployment ${num(100 * unemp(r.best), 1)}%. Elasticity of θ in productivity: ${num(r.elas, 1)}.`),
      s.k === 'hosios' ? (less ? L('Hãng giữ quá ít phần thặng dư nên mở quá ít việc. Thất nghiệp cao hơn mức tối ưu.', 'Firms keep too little of the surplus, so they open too few jobs. Unemployment is above the optimum.') : L('Hãng giữ quá nhiều phần thặng dư nên mở quá nhiều việc trống, tranh người của nhau. Thất nghiệp thấp hơn, nhưng tiền mở việc bị lãng phí.', 'Firms keep too much of the surplus, so they open too many vacancies and compete for the same workers. Unemployment is lower, but spending on vacancies is wasted.'))
        : s.k ? L('Lương đứng yên, nên toàn bộ thay đổi của năng suất rơi vào phần lãi mỏng của hãng. Lãi nhỏ thay đổi theo tỷ lệ lớn, và số việc trống nhảy theo. Mũi tên: việc trống nhảy trước, thất nghiệp đi sau.', 'The wage stays put, so the whole change in productivity falls on the thin profit of firms. A small profit changes by a large proportion, and vacancies jump with it. Arrow: vacancies jump first, unemployment follows.')
          : r.elas < 5 ? L('Lương hấp thụ phần lớn thay đổi của năng suất, nên θ thay đổi ít. Tăng b lên gần 1: thặng dư mỏng đi và độ co giãn tăng mạnh.', 'The wage absorbs most of a change in productivity, so θ moves little. Raise b close to 1: the surplus gets thin and the elasticity rises sharply.')
            : L('Lương vẫn hấp thụ phần lớn thay đổi của năng suất, nhưng thặng dư y − b mỏng, nên phần còn lại đủ làm θ thay đổi nhiều.', 'The wage still absorbs most of a change in productivity, but the surplus y − b is thin, so what is left is enough to move θ a lot.'),
      [[same, L('Cân bằng trùng với tối ưu xã hội', 'The equilibrium is the social optimum'), L('Cân bằng khác tối ưu xã hội', 'The equilibrium differs from the social optimum')],
        [r.elas <= r.cap + 1e-3, L(`Độ co giãn của θ không vượt quá y/(η(y − b)) = ${num(r.cap, 1)}`, `The elasticity of θ is at most y/(η(y − b)) = ${num(r.cap, 1)}`), L(`Độ co giãn của θ vượt xa y/(η(y − b)) = ${num(r.cap, 1)}`, `The elasticity of θ far exceeds y/(η(y − b)) = ${num(r.cap, 1)}`)]]];
  },
  plots: [[{ vi: 'Lương theo θ (liền: tạo việc; mảnh: lương; đứt: θ tối ưu)', en: 'Wage against θ (solid: job creation; thin: wage curve; dashed: optimal θ)' }, (s, F) => {
    const r = solve(s), xm = Math.max(2, 1.3 * Math.max(r.th, r.best, r.th0)), lo = Math.max(0, Math.min(r.w - 0.06, 0.92)), Pn = F({ x: [0, xm], y: [lo, 1.03], sx: xm > 5 ? Math.ceil(xm / 5) : 0.5, sy: lo > 0.85 ? 0.05 : 0.2, xl: 'θ' }), X = range(1e-3, xm, 200);
    Pn.line('dash', r.best, lo, r.best, 1.03); Pn.curve('faint', X.map(t => [t, s.k === 'flexible' ? r.w0 : wage(t, r.y, r.b, r.g)])); Pn.curve('main', X.map(t => [t, r.y - (P.rho + P.s) * P.c / q(t)])); Pn.dot(s.k ? 'dot red' : 'dot', r.th, r.w, 5);
  }], [{ vi: 'Thất nghiệp và việc trống, % (liền: Beveridge; mảnh: v = θu; rỗng: tối ưu)', en: 'Unemployment and vacancies, % (solid: Beveridge; thin: v = θu; hollow: optimum)' }, (s, F) => {
    const r = solve(s), pt = t => [100 * unemp(t), 100 * t * unemp(t)], xm = Math.max(12, 1.3 * Math.max(pt(r.th)[0], pt(r.best)[0])), ym = Math.max(12, 1.25 * Math.max(pt(r.th)[1], pt(r.best)[1], r.th * 100 * unemp(r.th0))), Pn = F({ x: [0, xm], y: [0, ym], sx: xm > 30 ? 10 : 5, sy: ym > 60 ? 20 : ym > 30 ? 10 : 5, xl: 'u', yl: 'v' });
    const u0 = 100 * unemp(r.th0), k = Math.min(xm, ym / r.th); Pn.curve('faint', [[0, 0], [k, k * r.th]]); Pn.curve('main', range(-6, 4, 200).map(x => pt(Math.exp(x))).filter(([a, b]) => a <= xm && b <= ym));
    if (Math.abs(r.th / r.th0 - 1) > 0.05) { Pn.dot('dot', ...pt(r.th0), 4); Pn.arrow(s.k ? 'faint red' : 'faint', u0, pt(r.th0)[1], u0, r.th * u0); } Pn.dot('hole', ...pt(r.best), 7); Pn.dot(s.k ? 'dot red' : 'dot', ...pt(r.th), 4);
  }]],
});
