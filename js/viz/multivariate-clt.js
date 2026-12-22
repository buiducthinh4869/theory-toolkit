// 200 mẫu cỡ n trong hai chiều: đám mây √n(X̄ − μ) và phân phối của tổng hai tọa độ. Phá: phân phối Cauchy; tọa độ (Z, (−1)ⁿZ).
import { L, num, range } from '../core/vizkit.js';
import { normal, rng, simple } from '../core/simple.js';

export const CONDITIONS = ['moment', 'joint'];
export const S = 200, V = [1, 0.6, 1];   // Var₁, Cov, Var₂
export function cloud(k, n, seed = 5) {
  const r = rng(seed), e = () => -Math.log(1 - r()) - 1, c = () => Math.tan(Math.PI * (r() - 0.5)), out = [];
  for (let i = 0; i < S; i++) {
    if (k === 'joint') { const z = normal(r); out.push([z, n % 2 ? -z : z]); continue; }
    let a = 0, b = 0; for (let j = 0; j < n; j++) { const u = k ? c() : e(), v = k ? c() : e(); a += u; b += 0.6 * u + 0.8 * v; }
    out.push([a / Math.sqrt(n), b / Math.sqrt(n)]);
  }
  return out;
}
const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x < 0 ? -y : y; };
export const Phi = (x, v) => (1 + erf(x / Math.sqrt(2 * v))) / 2, VS = V[0] + 2 * V[1] + V[2];
export const gap = pts => { const q = pts.map(p => p[0] + p[1]).sort((a, b) => a - b); return Math.max(...q.map((x, i) => Math.max(Math.abs((i + 1) / S - Phi(x, VS)), Math.abs(i / S - Phi(x, VS))))); };
const share = pts => pts.filter(p => Math.hypot(...p) > 4).length / S;
export const mount = simple({
  labels: { moment: { vi: 'E‖X‖² < ∞', en: 'E‖X‖² < ∞' }, joint: { vi: 'Hội tụ với mọi t', en: 'Convergence for every t' } }, init: { n: 30 },
  sliders: [['n', { vi: 'Cỡ mẫu n', en: 'Sample size n' }, s => `n = ${s.n}`, 1, 200, 1]],
  say(s) {
    const p = cloud(s.k, s.n);
    return [s.k === 'joint' ? L(`n ${s.n % 2 ? 'lẻ: tổng hai tọa độ bằng 0' : 'chẵn: tổng hai tọa độ bằng 2Z'}.`, `n ${s.n % 2 ? 'odd: the coordinates sum to 0' : 'even: the coordinates sum to 2Z'}.`) : L(`${num(100 * share(p), 0)}% điểm cách tâm hơn 4. Khoảng cách lớn nhất tới hàm phân phối giới hạn: ${num(gap(p), 3)}.`, `${num(100 * share(p), 0)}% of points lie more than 4 from the center. Largest gap to the limit distribution function: ${num(gap(p), 3)}.`),
      s.k === 'joint' ? L('Mỗi tọa độ luôn là N(0, 1), nhưng đám mây lật qua lại giữa hai đường chéo khi n tăng.', 'Each coordinate is always N(0, 1), but the cloud flips between the two diagonals as n grows.') : s.k ? L('Trung bình của biến Cauchy không tập trung lại. Nhân với √n, đám mây bay ra khỏi khung.', 'The mean of Cauchy variables does not concentrate. Multiplied by √n, the cloud flies out of the frame.') : L('Đám mây tiến về hình elip của N(0, Σ), và tổng hai tọa độ tiến về phân phối chuẩn một chiều.', 'The cloud approaches the ellipse of N(0, Σ), and the sum of the coordinates approaches a one-dimensional normal.'),
      [[!s.k, L('√n(X̄ − μ) → N(0, Σ)', '√n(X̄ − μ) → N(0, Σ)').replaceAll('X̄', 'Mₙ'), L('Không hội tụ về một phân phối chuẩn', 'No convergence to a normal law')]]];
  },
  plots: [[{ vi: '200 mẫu, và elip chứa 95% của giới hạn', en: '200 samples, and the 95% ellipse of the limit' }, (s, F) => {
    const P = F({ x: [-5, 5], y: [-5, 5], sx: 2, sy: 2 }), r = Math.sqrt(5.991);
    if (s.k !== 'joint') P.curve('main', range(0, 2 * Math.PI, 80).map(a => [r * Math.cos(a), r * (0.6 * Math.cos(a) + 0.8 * Math.sin(a))]));
    for (const p of cloud(s.k, s.n)) P.dot(s.k ? 'dot red' : 'dot', p[0], p[1], 2);
  }], [{ vi: 'Hàm phân phối của tổng hai tọa độ (nét mảnh: giới hạn)', en: 'Distribution function of the sum (thin: limit)' }, (s, F) => {
    const P = F({ x: [-6, 6], y: [0, 1.05], sx: 2, sy: 0.5 }), q = cloud(s.k, s.n).map(p => p[0] + p[1]).sort((a, b) => a - b), pts = [[-6, q.filter(x => x < -6).length / S]];
    q.forEach((x, i) => { if (Math.abs(x) < 6) pts.push([x, i / S], [x, (i + 1) / S]); }); pts.push([6, q.filter(x => x < 6).length / S]);
    if (s.k !== 'joint') P.curve('faint', range(-6, 6, 120).map(x => [x, Phi(x, VS)])); P.curve(s.k ? 'main red' : 'main', pts);
  }]],
});
