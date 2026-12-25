// Mặc cả luân phiên: cận trên M và cận dưới m của phần người 1 trong mọi SPE, lặp theo Shaked–Sutton. βi = exp(−ρi Δ), người 2 có lựa chọn bên ngoài w.
// Phá patience: β = 1. Phá two: ba người, phải cùng đồng ý, hệ số chung b.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['patience', 'two'];
// Một vòng: từ cận của người 1 sang cận của người 2 ở kỳ sau, rồi trở lại
export function rounds(b1, b2, w, n) {
  const out = [[0, 1]];
  for (let i = 0; i < n; i++) { const [m, M] = out[i], M2 = 1 - b1 * m, m2 = 1 - b1 * M; out.push([1 - Math.max(w, b2 * M2), 1 - Math.max(w, b2 * m2)]); }
  return out;
}
// Phần của người 1 khi đề nghị trước: điểm bất động của một vòng, tìm bằng chia đôi (v − G(v) tăng)
export function solve(b1, b2, w = 0) { let a = 0, b = 1; for (let i = 0; i < 60; i++) { const v = (a + b) / 2; if (v < 1 - Math.max(w, b2 * (1 - b1 * v))) a = v; else b = v; } return (a + b) / 2; }
// Ba người: cận cho người đề nghị (P), người kế tiếp (N), người còn lại (E). Trả về [m, M] của P sau từng vòng
export function rounds3(b, n) {
  let mP = 0, mN = 0, mE = 0, MP = 1, MN = 1; const out = [[0, 1]];
  for (let i = 0; i < n; i++) {
    const p = Math.max(mP, 1 - b * MP - b * MN), q = Math.max(mN, b * mP), e = Math.max(mE, b * mN), Mp = Math.min(MP, 1 - q - e), Mn = Math.min(MN, 1 - p - e);
    [mP, mN, mE, MP, MN] = [p, q, e, Mp, Mn]; out.push([mP, MP]);
  }
  return out;
}
export const last3 = b => rounds3(b, 3000).at(-1);
export const stationary3 = b => 1 / (1 + b + b * b);
const N = 12, beta = (r, d) => Math.exp(-r * d);
let K = null, cache = null;
const region3 = () => (cache ??= [...range(0, 0.49, 49), 0.4999].map(b => [b, ...last3(b)]));
const title = (base, three) => () => (K === 'two' ? L(...three) : L(...base));
export const mount = simple({
  labels: { patience: { vi: 'Chờ đợi có giá (β < 1)', en: 'Waiting is costly (β < 1)' }, two: { vi: 'Chỉ có hai người', en: 'Only two players' } },
  init: { r1: 0.2, r2: 0.4, D: 1, w: 0, z: 0.3, b: 0.8 }, broken: { patience: { r1: 0, r2: 0 }, two: {} },
  sliders: [['r1', { vi: 'Độ sốt ruột của người 1', en: 'Impatience of player 1' }, s => `ρ₁ = ${num(s.r1, 2)}`, 0.05, 1, 0.05, s => s.k], ['r2', { vi: 'Độ sốt ruột của người 2', en: 'Impatience of player 2' }, s => `ρ₂ = ${num(s.r2, 2)}`, 0.05, 1, 0.05, s => s.k],
    ['D', { vi: 'Độ dài mỗi kỳ', en: 'Length of a period' }, s => `Δ = ${num(s.D, 2)}`, 0.05, 3, 0.05, s => s.k], ['w', { vi: 'Lựa chọn bên ngoài của người 2', en: 'Outside option of player 2' }, s => `w = ${num(s.w, 2)}`, 0, 0.9, 0.05, s => s.k],
    ['b', { vi: 'Hệ số chiết khấu chung', en: 'Common discount factor' }, s => `β = ${num(s.b, 2)}`, 0.1, 0.95, 0.05, s => s.k !== 'two'],
    ['z', { vi: 'Cách chia mà mọi người trông đợi', en: 'The division that everyone expects' }, s => L(`Người 1 được ${num(s.z, 2)}`, `Player 1 gets ${num(s.z, 2)}`), 0, 1, 0.05, s => !s.k || (s.k === 'two' && s.b < 0.5)]],
  say(s) {
    K = s.k;
    if (s.k === 'patience') return [L(`β₁ = β₂ = 1. Ngày mai người 1 được ${num(s.z, 2)}, và hôm nay cũng thế. Đòi thêm thì bị từ chối, rồi vẫn được ${num(s.z, 2)}.`, `β₁ = β₂ = 1. Player 1 gets ${num(s.z, 2)} tomorrow, and the same today. Asking for more is rejected and still ends with ${num(s.z, 2)}.`),
      L('Chờ không mất gì, nên không vòng suy luận nào thu hẹp được khoảng từ 0 đến 1. Mọi người trông đợi cách chia nào thì cách chia đó tự đứng vững.', 'Waiting costs nothing, so no round of reasoning narrows the range from 0 to 1. Whatever division everyone expects sustains itself.'),
      [[false, '', L('Mọi cách chia đều là kết quả SPE', 'Every division is an SPE outcome')], [false, '', L('Kết quả không phụ thuộc ai kiên nhẫn hơn', 'The outcome does not depend on who is more patient')]]];
    if (s.k) {
      const [m, M] = last3(s.b), st = stationary3(s.b), one = M - m < 1e-6;
      return [one ? L(`β = ${num(s.b, 2)} < ½. Trong mọi SPE, người đề nghị đầu tiên được ${num(m, 3)}.`, `β = ${num(s.b, 2)} < ½. In every SPE the first proposer gets ${num(m, 3)}.`) : L(`β = ${num(s.b, 2)} ≥ ½. Cách chia (${num(s.z, 2)}; ${num((1 - s.z) / 2, 2)}; ${num((1 - s.z) / 2, 2)}) là kết quả SPE.`, `β = ${num(s.b, 2)} ≥ ½. The division (${num(s.z, 2)}, ${num((1 - s.z) / 2, 2)}, ${num((1 - s.z) / 2, 2)}) is an SPE outcome.`),
        one ? L('Khi phần thưởng của ngày mai đáng dưới ½, không ai đủ sức từ chối một đề nghị tử tế, và lập luận hai cận lại chạy được. Kéo β lên trên ½ để thấy nó dừng lại.', 'When all of tomorrow is worth less than ½, nobody can afford to reject a decent offer, and the argument with two bounds works again. Raise β above ½ to see it stop.')
          : L(`Nếu người 1 đòi hơn, một trong hai người kia được mời dưới ½. Người đó từ chối, vì từ nay được tất cả, đáng ${num(s.b, 2)} ngay hôm nay. Phần thưởng cho việc từ chối thay cho sự sốt ruột.`, `If player 1 asks for more, one of the other two is offered less than ½. That player rejects, because everything will then go to them, worth ${num(s.b, 2)} today. The reward for rejecting takes the place of impatience.`),
        [[one, L('Cận trên và cận dưới gặp nhau', 'The upper and lower bounds meet'), L('Mọi cách chia đều là kết quả SPE', 'Every division is an SPE outcome')], [one, L(`Người đề nghị được 1/(1 + β + β²) = ${num(st, 3)}`, `The proposer gets 1/(1 + β + β²) = ${num(st, 3)}`), L(`Kết quả dừng ${num(st, 3)} chỉ là một trong vô số`, `The stationary outcome ${num(st, 3)} is only one of many`)]]];
    }
    const b1 = beta(s.r1, s.D), b2 = beta(s.r2, s.D), v = solve(b1, b2, s.w), own = 1 - solve(b1, b2), lim = Math.min(1 - s.w, s.r2 / (s.r1 + s.r2)), g = rounds(b1, b2, s.w, 4000).at(-1);
    return [L(`β₁ = ${num(b1, 2)}, β₂ = ${num(b2, 2)}. Người 1 được ${num(v, 3)} nếu nói trước, ${num(b1 * v, 3)} nếu người 2 nói trước. Kỳ rất ngắn: ${num(lim, 3)}.`, `β₁ = ${num(b1, 2)}, β₂ = ${num(b2, 2)}. Player 1 gets ${num(v, 3)} when speaking first and ${num(b1 * v, 3)} when player 2 speaks first. With very short periods: ${num(lim, 3)}.`),
      s.w === 0 ? L('Mỗi vòng dùng quyền từ chối của người kia để nâng cận dưới và hạ cận trên. Khoảng cách giữa hai cận nhân với β₁β₂ sau mỗi vòng, nên chỉ còn một giá trị.', 'Each round uses the other side’s right to reject to raise the lower bound and to cut the upper one. The gap is multiplied by β₁β₂ every round, so a single value is left.')
        : s.w <= own ? L(`Lựa chọn bên ngoài ${num(s.w, 2)} không hơn mức ${num(own, 3)} mà người 2 vốn đã được. Dọa bỏ đi không đáng tin, nên không đổi gì.`, `The outside option ${num(s.w, 2)} does not exceed the ${num(own, 3)} that player 2 gets anyway. The threat to leave is not credible and changes nothing.`)
          : L(`Lựa chọn bên ngoài lớn hơn mức ${num(own, 3)} mà người 2 vốn được. Người 1 phải trả đúng ${num(s.w, 2)}, không hơn: không có chuyện chia đôi phần còn lại.`, `The outside option exceeds the ${num(own, 3)} that player 2 would get anyway. Player 1 has to match ${num(s.w, 2)} and no more: the rest is not split.`),
      [[g[1] - g[0] < 1e-6, L('Hai cận gặp nhau: lợi ích SPE duy nhất', 'The two bounds meet: SPE payoffs are unique'), L('Hai cận chưa gặp nhau', 'The two bounds do not meet')], [Math.abs(v + Math.max(s.w, b2 * (1 - b1 * v)) - 1) < 1e-9, L('Thỏa thuận ngay, không phần nào bị mất', 'Agreement at once, nothing is lost'), ''], [Math.abs(solve(beta(s.r1, 1e-4), beta(s.r2, 1e-4), s.w) - lim) < 1e-3, L('Kỳ ngắn dần: tiến tới nghiệm Nash có trọng số, bị chặn bởi w', 'Shorter periods: the limit is the weighted Nash solution, capped by w'), '']]];
  },
  plots: [[title(['Hai cận cho phần của người 1, qua từng vòng suy luận', 'Two bounds on the share of player 1, round by round'], ['Ba người: hai cận cho phần của người đề nghị', 'Three players: two bounds on the proposer’s share']), (s, F) => {
    const P = F({ x: [0, N + 0.4], y: [0, 1.04], sx: 4, sy: 0.25, xl: L('vòng', 'round') }), R = s.k === 'two' ? rounds3(s.b, N) : rounds(beta(s.r1, s.D), beta(s.r2, s.D), s.w, N), wide = s.k && last3(s.k === 'two' ? s.b : 1)[1] > 0.99, c = wide ? 'main red' : 'main';
    P.poly([...R.map(([m], i) => [i, m]), ...R.map(([, M], i) => [i, M]).reverse()]); P.curve(c, R.map(([m], i) => [i, m])); P.curve(c, R.map(([, M], i) => [i, M]));
    const v = wide ? s.z : s.k === 'two' ? last3(s.b)[0] : solve(beta(s.r1, s.D), beta(s.r2, s.D), s.w); P.line('dash', 0, v, N + 0.4, v); P.dot(wide ? 'dot red' : 'dot', N, v, 5);
    P.text('', wide ? 0.4 : 1.3, R[1][1], L('cận trên', 'upper bound'), { dy: wide ? 16 : -8 }); P.text('', wide ? 0.4 : 1.3, R[1][0], L('cận dưới', 'lower bound'), { dy: wide ? -8 : 18 });
  }], [title(['Phần của người 1 theo độ dài kỳ Δ (liền: nói trước, đứt: nói sau)', 'Share of player 1 against the period length Δ (solid: first, dashed: second)'], ['Ba người: phần của người đề nghị theo β (tô nền: các kết quả SPE)', 'Three players: proposer’s share against β (shaded: SPE outcomes)']), (s, F) => {
    if (s.k === 'two') {
      const P = F({ x: [0, 1.03], y: [0, 1.04], sx: 0.25, sy: 0.25, xl: 'β' }), R = region3(), wide = s.b >= 0.5; P.poly([[0.5, 0], [1, 0], [1, 1], [0.5, 1]]); P.curve('main', R.slice(0, -1).map(([b, m]) => [b, m])); P.line('dash', 0.5, 0, 0.5, 1.04);
      P.curve('faint', range(0, 1, 60).map(b => [b, stationary3(b)])); P.text('', 0.02, 0.45, L('đường cong:', 'curve:')); P.text('', 0.02, 0.38, L('chiến lược dừng', 'stationary')); P.dot(wide ? 'dot red' : 'dot', s.b, wide ? s.z : last3(s.b)[0], 6); return;
    }
    const P = F({ x: [0, 3.05], y: [0, 1.04], sx: 1, sy: 0.25, xl: 'Δ' });
    if (s.k) { P.poly([[0, 0], [3, 0], [3, 1], [0, 1]]); P.line('main red', 0, s.z, 3, s.z); P.dot('dot red', s.D, s.z, 6); P.text('', 3, s.z, L('mức nào cũng được', 'any level works'), { anchor: 'end', dy: s.z > 0.8 ? 18 : -8 }); return; }
    const X = range(0.002, 3, 90), f = d => solve(beta(s.r1, d), beta(s.r2, d), s.w), lim = Math.min(1 - s.w, s.r2 / (s.r1 + s.r2)); P.line('faint', 0, lim, 3.05, lim); P.curve('main', X.map(d => [d, f(d)])); P.curve('dash', X.map(d => [d, beta(s.r1, d) * f(d)]));
    P.dot('hole', 0, lim, 6); P.dot('dot', s.D, f(s.D), 5); P.dot('dot', s.D, beta(s.r1, s.D) * f(s.D), 4);
  }]],
});
