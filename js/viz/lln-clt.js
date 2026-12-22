// Trung bình tích lũy của một mẫu và phân phối của trung bình đã chuẩn hóa. Phá: Cauchy; mọi quan sát chung một cú sốc.
import { L, num, range } from '../core/vizkit.js';
import { normal, rng, simple } from '../core/simple.js';

export const CONDITIONS = ['mean', 'indep'];
const draw = (r, k) => (k === 'mean' ? Math.tan(Math.PI * (r() - 0.5)) : -Math.log(1 - r()) - 1);   // Cauchy, hoặc mũ trừ 1 (trung bình 0, phương sai 1)
export const running = (k, N, seed) => { const r = rng(seed), out = []; let s = 0; const z = draw(r, null); for (let i = 1; i <= N; i++) { s += k === 'indep' ? z : draw(r, k); out.push([i, s / i]); } return out; };
export const scaled = (k, n, M = 3000) => { const r = rng(7), out = []; for (let j = 0; j < M; j++) { let s = 0; const z = draw(r, null); for (let i = 0; i < n; i++) s += k === 'indep' ? z : draw(r, k); out.push(s / Math.sqrt(n)); } return out; };
const seeds = [3, 11, 29, 42];
export const mount = simple({
  labels: { mean: { vi: 'E|X| hữu hạn', en: 'E|X| is finite' }, indep: { vi: 'Quan sát độc lập', en: 'Independent observations' } }, init: { n: 20 },
  sliders: [['n', { vi: 'Cỡ mẫu n', en: 'Sample size n' }, s => `n = ${s.n}`, 1, 80, 1]],
  say(s) {
    const z = scaled(s.k, s.n), sh = z.filter(v => Math.abs(v) <= 1.96).length / z.length;
    return [L(`P(|√n·Mₙ| ≤ 1,96) ≈ ${num(sh)} (chuẩn: 0,95).`, `P(|√n·Mₙ| ≤ 1.96) ≈ ${num(sh)} (normal: 0.95).`), s.k === 'mean' ? L('Phân phối Cauchy: những quan sát khổng lồ cứ xuất hiện, và trung bình nhảy mãi.', 'Cauchy draws: enormous observations keep arriving, and the average keeps jumping.') : s.k ? L('Mọi quan sát chung một cú sốc. Trung bình đứng yên tại cú sốc ấy, không phải tại 0.', 'All observations share one shock. The average sits at that shock, not at 0.') : L('Từng quan sát có phân phối mũ, rất lệch. Trung bình về 0, và khi n tăng biểu đồ tiến gần đường chuẩn.', 'Each observation is exponential, very skewed. The average goes to 0, and as n grows the histogram approaches the normal curve.'),
      [[!s.k, L('Mₙ → μ', 'Mₙ → μ'), L('Mₙ không về μ', 'Mₙ does not go to μ')], [!s.k, L('√n(Mₙ − μ) gần chuẩn', '√n(Mₙ − μ) is close to normal'), L('Không có giới hạn chuẩn với tốc độ √n', 'No normal limit at the √n rate')]]];
  },
  plots: [[{ vi: 'Trung bình mẫu Mₙ, bốn mẫu', en: 'Sample means Mₙ of four samples' }, (s, F) => { const P = F({ x: [0, 400], y: [-2, 2], sx: 100, sy: 1, xl: 'n' }); P.line('dash', 0, 0, 400, 0); for (const q of seeds) P.curve(s.k ? 'faint red' : 'main thin2', running(s.k, 400, q).map(([a, b]) => [a, Math.max(-2, Math.min(2, b))])); }],
    [{ vi: 'Phân phối của √n·Mₙ', en: 'Distribution of √n·Mₙ' }, (s, F) => { const P = F({ x: [-4, 4], y: [0, 0.8], sx: 2, sy: 0.2 }), z = scaled(s.k, s.n), w = 0.4; for (let a = -4; a < 4 - 1e-9; a += w) { const h = Math.min(0.8, z.filter(v => v >= a && v < a + w).length / z.length / w); P.poly([[a, 0], [a, h], [a + w, h], [a + w, 0]]); } P.curve(s.k ? 'main red thin2' : 'main thin2', range(-4, 4, 160).map(x => [x, Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)])); }]],
});
