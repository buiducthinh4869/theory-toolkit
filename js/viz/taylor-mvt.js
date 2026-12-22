// Dây cung và tiếp tuyến song song; đa thức Taylor của eˣ và cận sai số.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['diff', 'cont'];
export const f = x => x ** 3 / 3 - x + 1;
export const xis = (a, b) => { const m = (f(b) - f(a)) / (b - a), r = Math.sqrt(Math.max(0, m + 1)); return [-r, r].filter(x => x > a && x < b); };
export const taylor = (n, x) => { let t = 1, s = 1; for (let k = 1; k <= n; k++) { t *= x / k; s += t; } return s; };
export const bound = (n, x) => { let t = 1; for (let k = 1; k <= n + 1; k++) t *= x / k; return Math.exp(x) * t; };   // x > 0
export const mount = simple({
  labels: { diff: { vi: 'f khả vi bên trong', en: 'f differentiable inside' }, cont: { vi: 'f liên tục ở hai đầu', en: 'f continuous at the endpoints' } },
  init: { b: 2, n: 2 },
  sliders: [['b', { vi: 'Đầu mút b', en: 'Endpoint b' }, s => `b = ${num(s.b, 1)}`, 0, 2.4, 0.1, s => s.k], ['n', { vi: 'Bậc Taylor n', en: 'Taylor degree n' }, s => `n = ${s.n}`, 0, 6, 1]],
  say(s) {
    const x = xis(-1.8, s.b), e = Math.exp(1.5) - taylor(s.n, 1.5);
    return [`${s.k ? '' : `ξ = ${x.map(v => num(v)).join('; ')}. `}${L('Sai số Taylor tại x = 1,5', 'Taylor error at x = 1.5')}: ${num(e, 3)} ≤ ${num(bound(s.n, 1.5), 3)}.`,
      s.k === 'diff' ? L('|x| có dây cung nằm ngang từ −1 tới 1, nhưng độ dốc chỉ là 1 hoặc −1.', '|x| has a horizontal chord from −1 to 1, but its slope is only 1 or −1.') : s.k === 'cont' ? L('Hàm rơi về 0 đúng tại đầu mút. Dây cung nằm ngang, còn đạo hàm bên trong luôn bằng 1.', 'The function drops to 0 exactly at the endpoint. The chord is horizontal while the derivative inside is always 1.') : L('Tại mỗi ξ tiếp tuyến song song với dây cung. Tăng n: đa thức bám hàm trên một khoảng rộng hơn.', 'At each ξ the tangent is parallel to the chord. Raise n: the polynomial follows the function on a wider interval.'),
      [[!s.k, L('Có ξ với f′(ξ) bằng độ dốc dây cung', 'Some ξ has f′(ξ) equal to the chord slope'), L('Không có ξ nào', 'No such ξ exists')]]];
  },
  plots: [[{ vi: 'Dây cung và tiếp tuyến', en: 'Chord and tangent' }, (s, F) => {
    if (s.k) { const P = F({ x: [-1.2, 1.4], y: [-0.4, 1.4], sx: 1, sy: 0.5, xl: 'x' }); if (s.k === 'diff') { P.curve('main red', [[-1, 1], [0, 0], [1, 1]]); P.line('dash', -1, 1, 1, 1); } else { P.line('main red', 0, 0, 1, 1); P.dot('hole red', 1, 1); P.dot('dot red', 1, 0); P.line('dash', 0, 0, 1, 0); } return; }
    const P = F({ x: [-2, 2.6], y: [-0.5, 4], sx: 1, sy: 1, xl: 'x' }), a = -1.8, m = (f(s.b) - f(a)) / (s.b - a);
    P.curve('main', range(-2, 2.6, 150).map(x => [x, f(x)])); P.line('dash', a, f(a), s.b, f(s.b)); P.dot('dot', a, f(a)); P.dot('dot', s.b, f(s.b));
    for (const x of xis(a, s.b)) { P.line('faint', x - 0.7, f(x) - 0.7 * m, x + 0.7, f(x) + 0.7 * m); P.dot('hole', x, f(x)); }
  }], [{ vi: 'eˣ và đa thức Taylor tại 0', en: 'eˣ and its Taylor polynomial at 0' }, (s, F) => {
    const P = F({ x: [-3, 2], y: [-2, 7], sx: 1, sy: 2, xl: 'x' }); P.curve('main', range(-3, 2, 150).map(x => [x, Math.exp(x)])); P.curve('faint', range(-3, 2, 150).map(x => [x, taylor(s.n, x)])); P.dot('dot', 0, 1); P.line('dash', 1.5, taylor(s.n, 1.5), 1.5, Math.exp(1.5));
  }]],
});
