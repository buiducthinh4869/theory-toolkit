// Đoán một trong hai trạng thái, đúng được 1, chi phí λ mỗi nat. Trái: giá trị J theo trọng số của A. Phải: xác suất chọn A theo niềm tin ban đầu.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['cost', 'prior'];
export const GUESS = [[1, 0], [0, 1]], COPY = [...GUESS, [0, 1]];                      // hàng: phương án; cột: trạng thái
const pr = m => [m, 1 - m];
export const J = (p, U, mu, l) => l * mu.reduce((t, q, k) => t + q * Math.log(p.reduce((z, x, a) => z + x * Math.exp(U[a][k] / l), 0)), 0);
export const G = (p, U, mu, l) => { const z = mu.map((_, k) => p.reduce((t, x, a) => t + x * Math.exp(U[a][k] / l), 0)); return U.map(r => mu.reduce((t, q, k) => t + q * Math.exp(r[k] / l) / z[k], 0)); };
export const rule = (p, U, l) => { const z = U[0].map((_, k) => p.reduce((t, x, a) => t + x * Math.exp(U[a][k] / l), 0)); return U.map((r, a) => r.map((v, k) => p[a] * Math.exp(v / l) / z[k])); };
// Lặp Blahut–Arimoto: nhân mỗi trọng số với G của nó
export const solve = (U, mu, l, n = 4000) => { let p = U.map(() => 1 / U.length); for (let i = 0; i < n; i++) { const g = G(p, U, mu, l); p = p.map((x, a) => x * g[a]); } return p; };
// Hai phương án: chia đôi trên đạo hàm của J
export const best = (m, l) => { const d = p => { const [a, b] = G([p, 1 - p], GUESS, pr(m), l); return a - b; }; if (d(0) <= 0) return 0; if (d(1) >= 0) return 1; let a = 0, b = 1; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (d(c) > 0) a = c; else b = c; } return a; };
const uniform = (U, m, l) => rule(U.map(() => 1 / U.length), U, l)[0].reduce((t, x, k) => t + x * pr(m)[k], 0);

export const mount = simple({
  labels: { cost: { vi: 'Thông tin có giá', en: 'Information is costly' }, prior: { vi: 'Trọng số được chọn tối ưu', en: 'Weights are optimal' } },
  init: { l: 0.9, m: 0.6 }, broken: { cost: {}, prior: {} },
  sliders: [['l', { vi: 'Giá một nat', en: 'Price of a nat' }, s => `λ = ${num(s.l, 2)}`, 0.2, 2, 0.05, s => s.k === 'cost'], ['m', { vi: 'Niềm tin ban đầu', en: 'Prior' }, s => `μ(θ₁) = ${num(s.m, 2)}`, 0.05, 0.95, 0.05]],
  say(s) {
    const free = s.k === 'cost', fix = s.k === 'prior', p = free ? s.m : fix ? uniform(GUESS, s.m, s.l) : best(s.m, s.l), q = free ? s.m : fix ? uniform(COPY, s.m, s.l) : solve(COPY, pr(s.m), s.l)[0];
    const w = fix ? 0.5 : p, R = free ? [1, 0] : rule([w, 1 - w], GUESS, s.l)[0], hit = s.m * R[0] + (1 - s.m) * (1 - R[1]), hi = 1 / (1 + Math.exp(-1 / s.l));
    return [L(`A: đoán θ₁. P(A) = ${num(p, 3)}; khi θ₁: ${num(R[0], 2)}, khi θ₂: ${num(R[1], 2)}. Đoán đúng ${num(hit, 2)}. Khi thêm một bản sao của B: P(A) = ${num(q, 3)}.`, `A: guess θ₁. P(A) = ${num(p, 3)}; in θ₁: ${num(R[0], 2)}, in θ₂: ${num(R[1], 2)}. Right with ${num(hit, 2)}. With a copy of B added: P(A) = ${num(q, 3)}.`),
      free ? L('Biết sự thật không tốn gì, nên người đó luôn đoán đúng và luôn tìm hiểu. Trọng số ban đầu không còn quan trọng: J phẳng ở mọi điểm trong.', 'The truth is free, so the person always learns and always guesses right. Initial weights no longer matter: J is flat in the interior.')
        : fix ? L('Logit với trọng số bằng nhau: mỗi bản sao được cộng thêm một phần, và niềm tin ban đầu bị bỏ qua khi đặt trọng số. Chấm đỏ thường không ở đỉnh của J.', 'Logit with equal weights: every copy gets its own share, and the prior is ignored when weights are set. The red dot is usually not at the top of J.')
          : p > 0 && p < 1 ? L(`Người đó học vừa đủ để hậu nghiệm lên ${num(hi, 2)} hoặc xuống ${num(1 - hi, 2)}, rồi dừng.`, `The person learns just enough to move the posterior to ${num(hi, 2)} or ${num(1 - hi, 2)}, and stops.`) : L(`Niềm tin ban đầu đã ở ngoài khoảng (${num(1 - hi, 2)}; ${num(hi, 2)}), nên học thêm không đáng tiền.`, `The prior is already outside the interval (${num(1 - hi, 2)}, ${num(hi, 2)}), so learning is not worth its price.`),
      [[Math.abs(p - q) < 1e-3, L('Bản sao không đổi xác suất chọn A', 'A copy does not change the probability of A'), L('Bản sao kéo xác suất chọn A xuống', 'A copy lowers the probability of A')], [!s.k, L('Người khá chắc từ đầu thì không tìm hiểu gì', 'Someone fairly sure at the start learns nothing'), free ? L('Ai cũng tìm hiểu, dù đã khá chắc', 'Everyone learns, even if fairly sure') : L('Vẫn chọn cả hai, dù đã khá chắc', 'Both are still chosen, even if fairly sure')]]];
  },
  plots: [[{ vi: 'Giá trị J theo trọng số của A', en: 'Value J against the weight of A' }, (s, F) => {
    const free = s.k === 'cost', f = p => (free ? 1 : J([p, 1 - p], GUESS, pr(s.m), s.l)), P = F({ x: [0, 1], y: [0, 1.1], sx: 0.25, sy: 0.25, xl: 'p' }), p = free ? s.m : s.k === 'prior' ? 0.5 : best(s.m, s.l);
    P.curve('main', range(0, 1, 100).map(x => [x, f(x)])); P.line('dash', p, 0, p, f(p)); if (s.k === 'prior') P.dot('hole', best(s.m, s.l), f(best(s.m, s.l)), 5); P.dot(s.k === 'prior' ? 'dot red' : 'dot', p, f(p), 5);
  }], [{ vi: 'Xác suất chọn A theo niềm tin ban đầu', en: 'Probability of A against the prior' }, (s, F) => {
    const P = F({ x: [0, 1], y: [0, 1.04], sx: 0.25, sy: 0.25, xl: 'μ' }), X = range(0.005, 0.995, 198); P.line('dash', 0, 0, 1, 1);
    if (s.k !== 'cost') P.curve(s.k ? 'faint' : 'main', X.map(m => [m, best(m, s.l)]));
    if (s.k === 'cost') P.line('main red', 0, 0, 1, 1); if (s.k === 'prior') P.curve('main red', X.map(m => [m, uniform(GUESS, m, s.l)]));
    P.dot(s.k ? 'dot red' : 'dot', s.m, s.k === 'cost' ? s.m : s.k ? uniform(GUESS, s.m, s.l) : best(s.m, s.l), 5); P.text('', 0.98, 0.1, s.k === 'prior' ? L('nét mảnh: trọng số tối ưu', 'thin: optimal weights') : L('nét đứt: biết hết sự thật', 'dashed: truth known'), { anchor: 'end' });
  }]],
});
