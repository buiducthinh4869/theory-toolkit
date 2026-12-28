// Nền kinh tế có tỷ lệ tiết kiệm không đổi, CES chuẩn hóa: Y = AL [α₀ z^r + 1 − α₀]^{1/r}, z = BK/(3AL), r = (ε − 1)/ε. Tại t = 0: Y = A = B = L = 1, K = 3, phần của vốn α₀ = 1/3.
// B tăng với tốc độ b, A tăng với tốc độ a = g − bα₀/(1 − α₀), nên mọi trường hợp có cùng tăng trưởng tại t = 0.
import { L, num } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['augment', 'cobb'];
export const n = 0.01, g = 0.02, dep = 0.05, a0 = 1 / 3, KY = 3, sav = (n + g + dep) * KY, T = 100;
export const aug = s => (s.k ? s.b : 0);
export function output(s, t, K) {
  const b = aug(s), a = g - b * a0 / (1 - a0), H = Math.exp((a + n) * t), z = Math.exp(b * t) * K / (KY * H), r = (s.e - 1) / s.e;
  if (Math.abs(r) < 1e-9) return { Y: H * z ** a0, share: a0 };
  const v = a0 * z ** r, w = v + 1 - a0;
  return { Y: H * w ** (1 / r), share: v / w };
}
// [t, K/Y, phần của vốn, ln(Y/L)]
export function run(s, end = T, N = 400) {
  const h = end / N, F = (t, l) => { const K = Math.exp(l); return sav * output(s, t, K).Y / K - dep; }, o = []; let l = Math.log(KY);
  for (let i = 0; i <= N; i++) {
    const t = i * h, K = Math.exp(l), q = output(s, t, K); o.push([t, K / q.Y, q.share, Math.log(q.Y) - n * t]);
    const A = F(t, l), B = F(t + h / 2, l + h / 2 * A), C = F(t + h / 2, l + h / 2 * B), D = F(t + h, l + h * C); l += h / 6 * (A + 2 * B + 2 * C + D);
  }
  return o;
}
export const mount = simple({
  labels: { augment: { vi: 'Tiến bộ chỉ tăng cường lao động', en: 'Progress is purely labor-augmenting' }, cobb: { vi: 'Cobb–Douglas, nếu vốn cũng hiệu quả hơn', en: 'Cobb–Douglas, if capital also improves' } },
  init: { e: 0.6, b: 0.02 }, broken: { augment: { e: 0.6 }, cobb: { e: 1.5 } },
  sliders: [['e', { vi: 'Độ co giãn thay thế ε', en: 'Elasticity of substitution ε' }, s => `ε = ${num(s.e, 1)}`, 0.4, 2, 0.1], ['b', { vi: 'Tiến bộ tăng cường vốn', en: 'Capital-augmenting progress' }, s => L(`Vốn: +${num(100 * s.b, 1)}%/năm`, `Capital: +${num(100 * s.b, 1)}%/year`), 0, 0.03, 0.005, s => !s.k]],
  say(s) {
    const o = run(s), z = o.at(-1), rate = (i, j) => (o[j][3] - o[i][3]) / (o[j][0] - o[i][0]), g0 = rate(0, 20), g1 = rate(380, 400), ok = Math.max(...o.map(p => Math.abs(p[2] - a0))) < 1e-6, up = s.e > 1;
    return [L(`Sau ${T} năm: K/Y từ ${num(KY, 1)} thành ${num(z[1], 1)}; phần thu nhập của vốn từ ${num(100 * a0, 0)}% thành ${num(100 * z[2], 0)}%.`, `After ${T} years: K/Y from ${num(KY, 1)} to ${num(z[1], 1)}; capital share from ${num(100 * a0, 0)}% to ${num(100 * z[2], 0)}%.`),
      ok ? (s.k && s.b > 0 ? L('ε = 1: tiến bộ tăng cường vốn viết lại được thành tiến bộ tăng cường lao động, nên mọi tỷ số đứng yên.', 'ε = 1: capital-augmenting progress can be rewritten as labor-augmenting, so every ratio stays put.') : L('Lao động hiệu quả tăng cùng tốc độ với vốn. Tỷ lệ giữa hai đầu vào không đổi, nên ε là bao nhiêu cũng không quan trọng.', 'Effective labor grows as fast as capital. The ratio of the two inputs is constant, so the value of ε does not matter.'))
        : up ? L('Vốn hiệu quả tăng nhanh hơn lao động hiệu quả và dễ thay lao động. Phần của vốn tăng, và tăng trưởng nhanh dần.', 'Effective capital outgrows effective labor and replaces it easily. The capital share rises and growth speeds up.') : L('Vốn hiệu quả tăng nhanh hơn lao động hiệu quả, nhưng khó thay lao động. Lao động thành nút thắt: phần của vốn giảm, và tăng trưởng chậm dần.', 'Effective capital outgrows effective labor but replaces it poorly. Labor becomes the bottleneck: the capital share falls and growth slows down.'),
      [[ok, L('K/Y không đổi', 'K/Y is constant'), L('K/Y thay đổi theo thời gian', 'K/Y drifts over time')], [ok, L('Phần thu nhập của vốn không đổi', 'The capital share is constant'), up ? L('Phần thu nhập của vốn tăng dần', 'The capital share drifts up') : L('Phần thu nhập của vốn giảm dần', 'The capital share drifts down')],
        [ok, L(`Y/L tăng đều ${num(100 * g, 1)}% một năm`, `Y/L grows steadily at ${num(100 * g, 1)}% a year`), L(`Tốc độ tăng của Y/L đi từ ${num(100 * g0, 1)}% tới ${num(100 * g1, 1)}%`, `Growth of Y/L goes from ${num(100 * g0, 1)}% to ${num(100 * g1, 1)}%`)]]];
  },
  plots: [[{ vi: 'Tỷ số vốn trên sản lượng K/Y', en: 'Capital-output ratio K/Y' }, (s, F) => {
    const o = run(s), top = Math.max(5, Math.ceil(1.1 * o.at(-1)[1])), P = F({ x: [0, T], y: [0, top], sx: 25, sy: top > 6 ? 2 : 1, xl: L('năm', 'years') }), bad = Math.abs(o.at(-1)[2] - a0) > 1e-6;
    P.line('dash', 0, KY, T, KY); P.curve(bad ? 'main red' : 'main', o.map(p => [p[0], p[1]]));
  }], [{ vi: 'Phần thu nhập của vốn', en: 'Capital share of income' }, (s, F) => {
    const o = run(s), P = F({ x: [0, T], y: [0, 1], sx: 25, sy: 0.25, xl: L('năm', 'years') }), bad = Math.abs(o.at(-1)[2] - a0) > 1e-6;
    P.line('dash', 0, a0, T, a0); P.curve(bad ? 'main red' : 'main', o.map(p => [p[0], p[2]]));
  }]],
});
