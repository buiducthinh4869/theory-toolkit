// Giá trị của dòng (1, 1, …) cắt tại ngày T. Giá trong ℓ¹: q_t = (1 − β)βᵗ. Phá: φ mở rộng của giới hạn, không gán giá cho ngày nào.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['dual'];
export const price = (k, t, b) => (k ? 0 : (1 - b) * b ** t);
export const cut = (k, T, b) => (k ? 0 : 1 - b ** (T + 1));
export const mount = simple({
  labels: { dual: { vi: 'Mỗi ngày có một giá', en: 'One price per date' } }, init: { b: 0.85, T: 8 },
  sliders: [['T', { vi: 'Ngày cuối T', en: 'Last date T' }, s => `T = ${s.T}`, 0, 40, 1], ['b', { vi: 'Hệ số chiết khấu β', en: 'Discount factor β' }, s => `β = ${num(s.b, 2)}`, 0.5, 0.95, 0.05, s => s.k]],
  say: s => [L(`Giá trị tới ngày ${s.T}: ${num(cut(s.k, s.T, s.b), 3)}. Giá trị cả dòng: 1.`, `Value up to date ${s.T}: ${num(cut(s.k, s.T, s.b), 3)}. Value of the whole stream: 1.`), s.k ? L('Cả dòng có giá trị 1 nhưng mọi phần hữu hạn của nó có giá trị 0. Giá trị nằm ở vô cực, giống một bong bóng.', 'The whole stream is worth 1, but every finite part of it is worth 0. The value sits at infinity, like a bubble.') : L('Giá của các ngày cộng lại thành giá trị cả dòng. Phần đuôi có giá trị βᵀ⁺¹, tiến về 0.', 'The prices of the dates add up to the value of the stream. The tail is worth βᵀ⁺¹, which goes to 0.'),
    [[!s.k, 'φ(x) = Σ qₜxₜ', L('φ(x) ≠ Σ qₜxₜ', 'φ(x) ≠ Σ qₜxₜ')], [true, L('φ tuyến tính, liên tục, ‖φ‖ = 1', 'φ is linear and continuous, ‖φ‖ = 1'), '']]],
  plots: [[{ vi: 'Giá φ(eₜ) của từng ngày', en: 'Price φ(eₜ) of each date' }, (s, F) => { const P = F({ x: [0, 40], y: [0, 0.5], sx: 10, sy: 0.1, xl: 't' }); for (let t = 0; t <= 40; t++) { const v = price(s.k, t, s.b); if (v) P.line(t <= s.T ? 'main' : 'faint', t, 0, t, v); P.dot(s.k ? 'dot red' : t <= s.T ? 'dot' : 'hole', t, v, 2.5); } }],
    [{ vi: 'Giá trị tới ngày T (nét đứt: cả dòng)', en: 'Value up to date T (dashed: the whole stream)' }, (s, F) => { const P = F({ x: [0, 40], y: [0, 1.1], sx: 10, sy: 0.5, xl: 'T' }); P.line('dash', 0, 1, 40, 1); P.curve(s.k ? 'main red' : 'main', range(0, 40, 40).map(T => [T, cut(s.k, T, s.b)])); P.dot(s.k ? 'dot red' : 'dot', s.T, cut(s.k, s.T, s.b)); }]],
});
