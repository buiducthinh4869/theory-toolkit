// Hai người chọn x, y trong [0, 1]. u1 = −(x − y)². Mặc định và quasi: u2 = 2y(c − x) − κ(y − 1/2)². cont: u2 = −(y − g(x))², g rơi từ 0,8 xuống 0,2 tại c.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['quasi', 'cont'];
const clip = y => Math.min(1, Math.max(0, y)), E = 1e-12;
export const u1 = (x, y) => -((x - y) ** 2);
export const u2 = (s, x, y) => (s.k === 'cont' ? -((y - (x < s.c ? 0.8 : 0.2)) ** 2) : 2 * y * (s.c - x) - curv(s) * (y - 0.5) ** 2);
export const curv = s => (s.k === 'quasi' ? s.b : s.a);
// Phản ứng tốt nhất của người 2 trước x: các đầu mút của tập, và tập có lồi không
export function br2(s, x) {
  if (s.k === 'cont') return { set: [x < s.c ? 0.8 : 0.2], convex: true };
  const k = curv(s); if (k > E) return { set: [clip(0.5 + (s.c - x) / k)], convex: true };
  return Math.abs(x - s.c) < E ? { set: [0, 1], convex: k > -E } : { set: [x < s.c ? 1 : 0], convex: true };
}
// Lợi thêm của người 1 khi đổi, nếu người 2 đã phản ứng tốt nhất trước x (chọn phản ứng có lợi nhất cho x)
export const gain = (s, x) => { const { set, convex } = br2(s, x); return convex && set.length > 1 ? Math.max(0, set[0] - x, x - set[1]) ** 2 : Math.min(...set.map(y => (x - y) ** 2)); };
// Cân bằng thuần: x nằm trong tập phản ứng trước chính x. Cân bằng hỗn hợp: x là trung bình của một cách trộn trên tập đó.
export function equilibrium(s) {
  if (s.k !== 'cont' && curv(s) > E) { let a = 0, b = 1; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (br2(s, m).set[0] > m) a = m; else b = m; } return { pure: (a + b) / 2, mixed: (a + b) / 2 }; }
  const { set, convex } = br2(s, s.c), inside = set.length > 1 && set[0] <= s.c && s.c <= set[1], fixed = range(0, 1, 1000).find(x => br2(s, x).set.some(y => Math.abs(x - y) < E));
  return { pure: inside && convex ? s.c : fixed ?? null, mixed: inside ? s.c : fixed ?? null };
}
export const least = s => Math.min(...range(0, 1, 2000).map(x => gain(s, x)), gain(s, s.c), gain(s, s.c - 1e-9), gain(s, s.c + 1e-9));
export const mount = simple({
  labels: { quasi: { vi: 'Lợi ích tựa lõm theo lựa chọn của mình', en: 'Payoffs quasiconcave in own choice' }, cont: { vi: 'Lợi ích liên tục', en: 'Continuous payoffs' } },
  init: { a: 1, b: -1, c: 0.6 }, broken: { quasi: { c: 0.5 }, cont: { c: 0.5 } },
  sliders: [['a', { vi: 'Độ lõm κ của u₂', en: 'Concavity κ of u₂' }, s => L(`Độ lõm của u₂: κ = ${num(s.a, 1)}`, `Concavity of u₂: κ = ${num(s.a, 1)}`), 0, 2, 0.1, s => s.k], ['b', { vi: 'Độ lõm κ của u₂ (âm: lồi)', en: 'Concavity κ of u₂ (negative: convex)' }, s => L(`Độ lõm của u₂: κ = ${num(s.b, 1)}`, `Concavity of u₂: κ = ${num(s.b, 1)}`), -2, -0.1, 0.1, s => s.k !== 'quasi'],
    ['c', { vi: 'Ngưỡng c trong lợi ích của người 2', en: 'Threshold c in player 2’s payoff' }, s => L(`Ngưỡng của người 2: c = ${num(s.c, 2)}`, `Player 2’s threshold c = ${num(s.c, 2)}`), 0.3, 0.7, 0.05]],
  say(s) {
    const e = equilibrium(s), g = least(s), n = v => num(v, 2);
    return [e.pure !== null ? L(`Cân bằng thuần: x = y = ${num(e.pure, 3)}. Ở đó người 1 đổi thì không được thêm gì.`, `Pure equilibrium: x = y = ${num(e.pure, 3)}. There player 1 gains nothing by switching.`) : L(`Không có cân bằng thuần: với mọi x, người 1 được thêm ít nhất ${num(g, 3)} nếu đổi.`, `No pure equilibrium: for every x, player 1 gains at least ${num(g, 3)} by switching.`) + (e.mixed !== null ? L(` Cân bằng hỗn hợp: x = ${n(s.c)}; người 2 chọn 1 với xác suất ${n(s.c)} và 0 với xác suất ${n(1 - s.c)}.`, ` Mixed equilibrium: x = ${n(s.c)}; player 2 picks 1 with probability ${n(s.c)} and 0 with probability ${n(1 - s.c)}.`) : ''),
      s.k === 'quasi' ? L('u₂ lồi theo y nên người 2 chỉ chọn một trong hai đầu, và nhảy khi x đi qua c. Đường phản ứng bỏ qua khoảng giữa, đúng chỗ đường chéo đi qua. Trộn hai đầu lấp khoảng trống đó (nét đứt).', 'u₂ is convex in y, so player 2 only picks an endpoint and jumps when x passes c. The reply curve skips the middle, exactly where the diagonal passes. Mixing the endpoints fills the gap (dashed).')
        : s.k === 'cont' ? L('Cả hai lợi ích đều lõm theo lựa chọn của chính mình, nhưng u₂ nhảy khi x đi qua c. Trộn không giúp được: trước mọi cách trộn, mỗi người chỉ có đúng một phản ứng tốt nhất.', 'Both payoffs are concave in own choices, but u₂ jumps when x passes c. Mixing does not help: against any mixture each player has exactly one best reply.')
          : s.a < E ? L('κ = 0: u₂ tuyến tính theo y, như khi trộn hai hành động. Tại x = c mọi y đều tốt như nhau. Tập phản ứng là cả một đoạn, vẫn lồi, nên vẫn cắt đường chéo.', 'κ = 0: u₂ is linear in y, as when two actions are mixed. At x = c every y is equally good. The set of replies is a whole segment, still convex, so it still meets the diagonal.')
            : L('u₂ lõm theo y nên phản ứng tốt nhất của người 2 là một đường liền. Đi từ trên đường chéo xuống dưới, nó phải cắt đường chéo. Giảm κ làm đường dốc hơn nhưng không làm đứt.', 'u₂ is concave in y, so player 2’s best reply is an unbroken curve. Going from above the diagonal to below, it has to cross it. A smaller κ makes the curve steeper but does not break it.'),
      [[e.pure !== null, L('Có cân bằng trong chiến lược thuần', 'There is an equilibrium in pure strategies'), L('Không có cân bằng trong chiến lược thuần', 'There is no equilibrium in pure strategies')],
        [e.mixed !== null, L('Có cân bằng khi cho phép trộn', 'There is an equilibrium when mixing is allowed'), L('Không có cân bằng, kể cả khi cho phép trộn', 'There is no equilibrium even when mixing is allowed')]]];
  },
  plots: [[{ vi: 'Phản ứng tốt nhất (đậm: người 2 trước x; mảnh: người 1, x = y)', en: 'Best replies (bold: player 2 to x; thin: player 1, x = y)' }, (s, F) => {
    const P = F({ x: [0, 1.02], y: [0, 1.16], sx: 0.25, sy: 0.25, xl: 'x', yl: 'y' }), k = curv(s), bad = s.k ? 'main red' : 'main', hi = s.k === 'cont' ? 0.8 : 1, lo = s.k === 'cont' ? 0.2 : 0, e = equilibrium(s);
    P.curve('faint', [[0, 0], [1, 1]]);
    if (!s.k && k > E) P.curve('main', range(0, 1, 400).map(x => [x, br2(s, x).set[0]])); else { P.curve(bad, [[0, hi], [s.c, hi]]); P.curve(bad, [[s.c, lo], [1, lo]]); P.curve(s.k ? 'dash' : 'main', [[s.c, lo], [s.c, hi]]); }
    if (s.k) { P.dot(s.k === 'cont' ? 'hole red' : 'dot red', s.c, hi, 4.5); P.dot('dot red', s.c, lo, 4.5); }
    if (e.pure !== null) P.dot('dot', e.pure, e.pure, 6); else if (e.mixed !== null) { P.dot('hole', s.c, s.c, 6); P.text('', s.c, s.c, L('cân bằng hỗn hợp', 'mixed equilibrium'), { dx: 12, dy: 16 }); }
  }], [{ vi: 'Người 1 được thêm bao nhiêu nếu đổi, khi người 2 đã phản ứng tốt nhất trước x', en: 'What player 1 gains by switching, when player 2 already replies best to x' }, (s, F) => {
    const P = F({ x: [0, 1.02], y: [0, 1.05], sx: 0.25, sy: 0.25, xl: 'x' }), cls = s.k ? 'main red' : 'main', e = equilibrium(s), smooth = !s.k && s.a > E, g = least(s);
    if (smooth) P.curve('main', range(0, 1, 400).map(x => [x, gain(s, x)])); else { P.curve(cls, range(0, s.c - 1e-6, 200).map(x => [x, gain(s, x)])); P.curve(cls, range(s.c + 1e-6, 1, 200).map(x => [x, gain(s, x)])); }
    if (e.pure === null) { P.line('dash', 0, g, 1.02, g); P.text('', 0.02, g, L(`ít nhất ${num(g, 3)}`, `at least ${num(g, 3)}`), { dy: -7 }); }
    if (e.pure !== null) P.dot('dot', e.pure, 0, 6); else if (e.mixed !== null) { P.dot('hole', s.c, 0, 6); P.text('', s.c, 0, L('khi được trộn', 'with mixing'), { dx: 12, dy: -10 }); }
  }]],
});
