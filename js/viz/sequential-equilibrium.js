// Trò chơi gia nhập. Người 1: đứng ngoài (w, 2), hoặc vào rồi chọn S hay T. Người 2 chỉ biết người 1 đã vào, tin T với xác suất μ, chọn A (nhường) hay F (đánh).
import { L, num } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['consistent', 'rational'];
export const PAY = { SA: [2, 1], SF: [-1, 0], TA: [1, -1], TF: [-2, 0] };
// Lợi ích của người 1 khi vào rồi chọn c, và của người 2 khi chọn r, theo xác suất bị đánh f và niềm tin μ
export const one = (c, f) => (1 - f) * PAY[c + 'A'][0] + f * PAY[c + 'F'][0];
export const two = (r, mu) => (1 - mu) * PAY['S' + r][1] + mu * PAY['T' + r][1];
// Niềm tin của người 2 khi người 1 vào với xác suất enter rồi chọn T với xác suất tough (công thức Bayes)
export const bayes = (enter, tough) => enter * tough / (enter * tough + enter * (1 - tough));
// Cặp chiến lược và niềm tin ở mỗi trạng thái, cùng các kiểm tra. plan: xác suất T trong kế hoạch của người 1 (S trội T nên bằng 0)
export function assess({ k, w, e, m, f }) {
  const plan = one('T', 0) > one('S', 0) ? 1 : 0, mu = k === 'consistent' ? m : k === 'rational' ? plan : e, best = Math.max(two('A', mu), two('F', mu));
  const fight = k === 'rational' ? f : two('F', mu) >= two('A', mu) ? 1 : 0, inside = Math.max(one('S', fight), one('T', fight)), enter = inside >= w, got = p => (1 - fight) * two('A', p) + fight * two('F', p), at = Math.max(two('A', plan), two('F', plan));
  return { mu, plan, fight, inside, enter, rational: got(mu) >= best - 1e-9, consistent: k !== 'consistent' || Math.abs(m - plan) < 1e-9, nash: !enter || got(plan) >= at - 1e-9, spe: got(plan) >= at - 1e-9 };
}
export const mount = simple({
  labels: { consistent: { vi: 'Niềm tin nhất quán', en: 'Consistent beliefs' }, rational: { vi: 'Tối ưu tại mọi tập thông tin', en: 'Optimal at every information set' } },
  init: { w: 0, e: 0.1, m: 0, f: 0 }, broken: { consistent: { m: 1 }, rational: { f: 1 } },
  sliders: [['e', { vi: 'Độ run tay của người 1', en: 'Tremble of player 1' }, s => L(`Độ run tay ${num(s.e, 2)}`, `Tremble ${num(s.e, 2)}`), 0.01, 0.4, 0.01, s => s.k],
    ['w', { vi: 'Lợi ích khi đứng ngoài', en: 'Payoff of staying out' }, s => L(`Đứng ngoài được ${num(s.w, 1)}`, `Staying out pays ${num(s.w, 1)}`), -1, 3, 0.1, s => s.k],
    ['m', { vi: 'Niềm tin của người 2 vào T', en: 'Belief of player 2 in T' }, s => L(`Niềm tin μ = ${num(s.m, 2)}`, `Belief μ = ${num(s.m, 2)}`), 0, 1, 0.05, s => s.k !== 'consistent'],
    ['f', { vi: 'Xác suất người 2 đánh', en: 'Probability that player 2 fights' }, s => L(`Xác suất đánh ${num(s.f, 2)}`, `Fight with ${num(s.f, 2)}`), 0, 1, 0.05, s => s.k !== 'rational']],
  say(s) {
    const a = assess(s), go = a.enter ? 1 - s.e : s.e;
    return [L(`Người 1 ${a.enter ? 'vào' : 'đứng ngoài'}, kế hoạch nếu vào: S. Người 2 tin T với xác suất μ = ${num(a.mu, 2)}: nhường được ${num(two('A', a.mu), 2)}, đánh được ${num(two('F', a.mu), 2)}.`, `Player 1 ${a.enter ? 'enters' : 'stays out'} and plans S after entry. Player 2 believes T with probability μ = ${num(a.mu, 2)}: accommodating pays ${num(two('A', a.mu), 2)}, fighting pays ${num(two('F', a.mu), 2)}.`),
      s.k === 'consistent' ? (a.fight ? L('Người 2 đánh vì tin rằng người vào sẽ chọn T. Người 1 sợ bị đánh nên đứng ngoài, và Bayes không phản đối gì vì không ai vào. Nhưng T luôn kém S, nên niềm tin này trái với kế hoạch của người 1.', 'Player 2 fights because an entrant is believed to play T. Player 1 fears the fight and stays out, and Bayes’ rule has no objection because nobody enters. But T is always worse than S, so this belief contradicts player 1’s plan.')
        : a.consistent ? L('Niềm tin khớp với kế hoạch của người 1. Người 2 nhường, và người 1 vào.', 'The belief agrees with player 1’s plan. Player 2 accommodates and player 1 enters.') : L('Người 1 vào và chọn S, nên Bayes đòi μ = 0. Niềm tin này sai, dù chưa đủ để người 2 đổi lựa chọn.', 'Player 1 enters and plays S, so Bayes’ rule requires μ = 0. The belief is wrong, though not enough to change player 2’s choice.'))
        : s.k === 'rational' ? (!s.f ? L('Không còn lời dọa nào. Người 2 nhường và người 1 vào.', 'There is no threat left. Player 2 accommodates and player 1 enters.') : a.enter ? L('Lời dọa quá yếu: người 1 vẫn vào, và người 2 phải thực hiện một lựa chọn kém.', 'The threat is too weak: player 1 enters, and player 2 has to carry out a bad choice.') : L('Niềm tin đúng với kế hoạch của người 1, và với niềm tin đó người 2 nên nhường. Lời dọa đánh chỉ có tác dụng vì không ai thử nó.', 'The belief agrees with player 1’s plan, and with this belief player 2 should accommodate. The threat to fight works only because nobody tests it.'))
          : L(`Khi run tay, người 1 vào với xác suất ${num(go, 2)}, rồi chọn T với xác suất ${num(s.e, 2)}. Xác suất vào triệt tiêu trong công thức Bayes: μ = ${num(bayes(go, s.e), 2)}. Cho độ run về 0, μ về 0 dù người 1 vào hay đứng ngoài.`, `With trembles player 1 enters with probability ${num(go, 2)} and then plays T with probability ${num(s.e, 2)}. The probability of entry cancels in Bayes’ rule: μ = ${num(bayes(go, s.e), 2)}. As the tremble goes to 0, so does μ, whether player 1 enters or stays out.`),
      [[a.rational, L('Mọi lựa chọn tối ưu với niềm tin tại đó', 'Every choice is optimal given the belief there'), L('Người 2 không chọn tối ưu với niềm tin của mình', 'Player 2’s choice is not optimal given the belief')],
        [a.consistent, L('Niềm tin là giới hạn của niềm tin Bayes khi run tay', 'Beliefs are limits of Bayesian beliefs under trembles'), L('Niềm tin không phải giới hạn của niềm tin Bayes nào', 'The belief is not a limit of Bayesian beliefs')],
        [a.nash, L('Chiến lược là cân bằng Nash', 'The strategies form a Nash equilibrium'), L('Chiến lược không phải cân bằng Nash', 'The strategies do not form a Nash equilibrium')],
        [a.spe, L('Chiến lược là cân bằng cả trong trò chơi con', 'They are also an equilibrium in the subgame'), L('Trong trò chơi con, đó không phải cân bằng', 'In the subgame they are not an equilibrium')]]];
  },
  plots: [[{ vi: 'Người 2: lợi ích theo niềm tin μ vào T', en: 'Player 2: payoff against the belief μ in T' }, (s, F) => {
    const a = assess(s), P = F({ x: [-0.03, 1.03], y: [-1.2, 1.35], sx: 0.25, sy: 0.5, xl: 'μ' }), y = m => (1 - a.fight) * two('A', m) + a.fight * two('F', m), red = !a.rational || !a.consistent;
    P.curve('faint', [[0, two('A', 0)], [1, two('A', 1)]]); P.curve('faint', [[0, two('F', 0)], [1, two('F', 1)]]); P.curve('main', [[0, 1], [0.5, 0], [1, 0]]);
    P.text('', 0.79, two('A', 0.79), L('nhường', 'accommodate'), { anchor: 'end', dx: -8, dy: 12 }); P.text('', 0.98, 0, L('đánh', 'fight'), { anchor: 'end', dy: -9 });
    if (!s.k) P.arrow('faint', a.mu, two('A', a.mu), 0.02, two('A', 0.02)); if (a.mu > 0) P.dot('hole', 0, two('A', 0), 5);
    P.dot(red ? 'dot red' : 'dot', a.mu, y(a.mu), 6);
  }], [{ vi: 'Người 1: lợi ích theo xác suất bị đánh', en: 'Player 1: payoff against the probability of a fight' }, (s, F) => {
    const a = assess(s), P = F({ x: [-0.03, 1.03], y: [-2.2, 3.3], sx: 0.25, sy: 1, xl: L('xác suất bị đánh', 'probability of a fight') }), l = c => [[0, one(c, 0)], [1, one(c, 1)]];
    P.curve('main', l('S')); P.curve('faint', l('T')); P.line('dash', 0, s.w, 1, s.w);
    P.text('', 0.3, one('S', 0.3), L('vào rồi S', 'enter, then S'), { dx: 10, dy: -6 }); P.text('', 0.5, one('T', 0.5), L('vào rồi T', 'enter, then T'), { anchor: 'end', dx: -8, dy: 14 }); P.text('', 0.96, s.w, L('đứng ngoài', 'stay out'), { anchor: 'end', dy: -7 });
    if (a.fight) P.dot('hole', 0, Math.max(one('S', 0), s.w), 5); P.dot(a.spe ? 'dot' : 'dot red', a.fight, Math.max(a.inside, s.w), 6);
  }]],
});
