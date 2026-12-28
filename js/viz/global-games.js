// Trò chơi thay đổi chế độ với tín hiệu riêng (độ chính xác tx) và công khai (ty), nhiễu chuẩn. Loại bỏ lặp từ hai phía, ghi theo mức sụp đổ θ̂.
// Phá dominance: cần ít nhất khối lượng FLOOR người tấn công, kể cả khi θ ≤ 0.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';
import { Phi } from './bayesian-nash.js';

export const CONDITIONS = ['private', 'dominance'];
export const FLOOR = 0.1, CRIT = Math.sqrt(2 * Math.PI);
const bisect = (f, a, b) => { for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; } return (a + b) / 2; };   // f giảm
export const inv = p => bisect(z => p - Phi(z), -9, 9);
const floor = k => (k === 'dominance' ? FLOOR : 0);
// Mức sụp đổ khi mọi người tấn công lúc x ≤ k, và ngưỡng k ứng với một mức sụp đổ
export const falls = (s, k) => { const a = floor(s.k), t = bisect(v => Phi(Math.sqrt(s.tx) * (k - v)) - v, 0, 1); return t >= a ? t : k - inv(a) / Math.sqrt(s.tx); };
export const cutoff = (s, t) => t + inv(Math.max(t, floor(s.k))) / Math.sqrt(s.tx);
// Xác suất chế độ sụp đổ theo người thấy x, khi mức sụp đổ là t; ngưỡng phản ứng tốt nhất
export const prob = (s, x, t) => { const T = s.tx + s.ty; return Phi(Math.sqrt(T) * t - (s.tx * x + s.ty * s.y) / Math.sqrt(T)); };
export const reply = (s, t) => { const T = s.tx + s.ty; return (T * t - s.ty * s.y - Math.sqrt(T) * inv(s.c)) / s.tx; };
// Lợi ích của người đúng ở ngưỡng, khi mọi người dùng ngưỡng đó
export const edge = (s, t) => prob(s, cutoff(s, t), t) - s.c;
export function bounds(s, N = 12) {
  const lo = [s.k === 'dominance' ? -Infinity : 0], hi = [1];
  for (let n = 0; n < N; n++) { lo.push(lo[n] === -Infinity ? -Infinity : falls(s, reply(s, lo[n]))); hi.push(falls(s, reply(s, hi[n]))); }
  return { lo, hi };
}
// Nghiệm của phương trình (1), tìm theo z = Φ⁻¹(θ̂) để không sót nghiệm rất gần 0 hay 1. Khi bỏ vùng trội, nghiệm vẫn là 1 − c vì 1 − c > FLOOR.
export function solutions(s) {
  const q = s.ty * s.y + Math.sqrt(s.tx + s.ty) * inv(s.c), g = z => s.ty * Phi(z) - Math.sqrt(s.tx) * z - q, Z = range(-13, 13, 2600), out = [];
  for (let i = 1; i < Z.length; i++) { const up = g(Z[i - 1]) <= 0; if (up !== g(Z[i]) <= 0) out.push(Phi(bisect(z => (up ? -g(z) : g(z)), Z[i - 1], Z[i]))); }
  return out;
}
// Ở trạng thái gốc thanh trượt công khai dừng ở 2,5 < √(2π), nên điều kiện luôn đúng
const now = s => ({ ...s, ty: s.k ? s.ty : s.tb });
const list = v => v.map(x => num(x, 2)).join('; ');
export const mount = simple({
  labels: { private: { vi: 'Tín hiệu riêng đủ chính xác', en: 'Private signals precise enough' }, dominance: { vi: 'Có vùng trội ở hai phía', en: 'Dominance regions on both sides' } },
  init: { c: 0.5, tx: 1, ty: 0, tb: 0, y: 0.5 }, broken: { private: { ty: 4 }, dominance: {} },
  sliders: [['c', { vi: 'Chi phí tấn công', en: 'Cost of attacking' }, s => L(`Chi phí c = ${num(s.c, 2)}`, `Cost c = ${num(s.c, 2)}`), 0.2, 0.8, 0.05],
    ['tb', { vi: 'Độ chính xác công khai', en: 'Public precision' }, s => `τy = ${num(s.tb, 1)}`, 0, 2.5, 0.5, s => s.k],
    ['ty', { vi: 'Độ chính xác công khai', en: 'Public precision' }, s => `τy = ${num(s.ty, 1)}`, 3, 8, 0.5, s => s.k !== 'private'],
    ['tx', { vi: 'Độ chính xác riêng', en: 'Private precision' }, s => `τx = ${num(s.tx, 1)}`, 1, 12, 0.5],
    ['y', { vi: 'Tín hiệu công khai', en: 'Public signal' }, s => L(`Tín hiệu công khai y = ${num(s.y, 2)}`, `Public signal y = ${num(s.y, 2)}`), 0, 1, 0.05, s => !now(s).ty]],
  say(s0) {
    const s = now(s0);
    const S = solutions(s), r = s.ty / Math.sqrt(s.tx), one = S.length === 1 && s.k !== 'dominance', all = r <= CRIT && s.k !== 'dominance';
    return [L(`Mức sụp đổ ở cân bằng ngưỡng: θ* = ${list(S)}. Tỷ số τy/√τx = ${num(r, 2)}, mức tới hạn √(2π) = ${num(CRIT, 2)}.`, `The regime falls up to θ* = ${list(S)} in the threshold equilibria. Ratio τy/√τx = ${num(r, 2)}, critical value √(2π) = ${num(CRIT, 2)}.`),
      s.k === 'dominance' ? L('Chế độ chỉ sụp đổ khi có ít nhất 0,1 khối lượng tấn công. Nếu không ai tấn công thì không tín hiệu nào đủ thấp để một người tấn công một mình. Chuỗi từ dưới không bắt đầu, và không ai tấn công cũng là một cân bằng.', 'The regime falls only if a mass of at least 0.1 attacks. If nobody attacks, no signal is low enough for one person to attack alone. The chain from below cannot start, and nobody attacking is also an equilibrium.')
        : S.length > 1 ? L('Tín hiệu công khai quá chính xác. Người ở ngưỡng dựa vào nó để đoán người khác, nên lợi ích ở ngưỡng cắt mức 0 ba lần. Hai chuỗi loại bỏ dừng ở hai mức khác nhau.', 'The public signal is too precise. The person at the threshold uses it to guess what others do, so the gain at the threshold crosses 0 three times. The two chains of elimination stop at different levels.')
          : all ? (s.ty ? L('Lợi ích của người ở ngưỡng giảm suốt nên chỉ cắt mức 0 một lần. Hai chuỗi loại bỏ tiến về cùng một mức.', 'The gain of the person at the threshold falls throughout, so it crosses 0 only once. The two chains of elimination converge to the same level.') : L('Người ở ngưỡng tin tỷ lệ tấn công phân phối đều, nên lợi ích là 1 − θ − c, một đường thẳng. Hai chuỗi loại bỏ cùng tiến về 1 − c, với mọi τx.', 'The person at the threshold believes the attacking share is uniform, so the gain is 1 − θ − c, a straight line. The two chains of elimination both converge to 1 − c, for every τx.'))
            : L('Với tín hiệu y này chỉ có một cân bằng, nhưng tỷ số vượt mức tới hạn nên có những y khác cho ba.', 'For this signal y there is only one equilibrium, but the ratio exceeds the critical value, so other values of y give three.'),
      [[one, L('Loại bỏ lặp chỉ để lại một ngưỡng', 'Iterated elimination leaves a single threshold'), L('Có nhiều cân bằng', 'There are several equilibria')],
        [all, L('Cân bằng duy nhất với mọi tín hiệu công khai', 'The equilibrium is unique for every public signal'), s.k === 'dominance' ? L('Không ai tấn công luôn là cân bằng', 'Nobody attacking is always an equilibrium') : L('Có những tín hiệu công khai cho ba cân bằng', 'Some public signals give three equilibria')]]];
  },
  plots: [[{ vi: 'Lợi ích của người ở ngưỡng, theo mức sụp đổ θ', en: 'Gain of the person at the threshold, by level θ' }, (s0, F) => {
    const s = now(s0), P = F({ x: [-0.4, 1.02], y: [-0.85, 1], sx: 0.2, sy: 0.4, xl: 'θ' }), S = solutions(s), T = range(s.k === 'dominance' ? -0.4 : 0.001, 0.999, 260);
    if (s.ty) P.curve('faint', [[0, 1 - s.c], [1, -s.c]]); P.curve(s.k ? 'main red' : 'main', T.map(t => [t, edge(s, t)])); S.forEach(t => P.dot(S.length > 1 ? 'dot red' : 'dot', t, 0, 6));
    if (s.ty) P.text('', 0.99, 0.9, L('nét mảnh: không có y', 'thin: without y'), { anchor: 'end' });
  }], [{ vi: 'Hai chuỗi loại bỏ: mức sụp đổ theo vòng', en: 'The two chains: level of collapse by round' }, (s0, F) => {
    const s = now(s0), P = F({ x: [0, 12.4], y: [-0.4, 1.1], sx: 2, sy: 0.2, xl: L('vòng', 'round') }), { lo, hi } = bounds(s), g = s.k === 'dominance';
    solutions(s).forEach(t => P.line('dash', 0, t, 12.4, t)); P.curve('main', hi.map((v, n) => [n, v])); hi.forEach((v, n) => P.dot('dot', n, v, 3.5));
    if (g) { P.curve('main red', [[0, -0.32], [12, -0.32]]); P.text('red', 0.3, -0.32, L('không ai tấn công: không bao giờ sụp đổ', 'nobody attacks: never falls'), { dy: -8 }); } else { P.curve('main', lo.map((v, n) => [n, v])); lo.forEach((v, n) => P.dot('hole', n, v, 3.5)); }
  }]],
});
