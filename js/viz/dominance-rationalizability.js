// Trò chơi 4×2: người 1 chọn U, M, D, W; người 2 chọn L, R. M cho m dù người 2 chọn gì. Mọi thứ tự loại đều được liệt kê.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['strict', 'mixed'];
const ALL = 'UMDWLR', E = 1e-9, side = s => ('LR'.includes(s) ? 'LR' : 'UMDW'), other = s => ('LR'.includes(s) ? 'UMDW' : 'LR');
// Hàng: lợi ích người 1 trước L, R. Cột: lợi ích người 2 trước U, M, D, W.
export const game = m => ({ U: [3, 0], M: [m, m], D: [0, 3], W: [2, -1], L: [1, 2, 2, 1], R: [1, 1, 2, 2] });
// s có bị trội trong phần còn lại R không? weak: tính cả trội yếu. pure: chỉ xét chiến lược trội thuần. Trộn hai chiến lược là đủ cho trò chơi này.
export function dominated(s, R, m, { weak = false, pure = false } = {}) {
  const g = game(m), T = [...other(s)].map((t, j) => (R.includes(t) ? j : -1)).filter(j => j >= 0), V = [...side(s)].filter(r => r !== s && R.includes(r)).map(r => T.map(j => g[r][j] - g[s][j]));
  const wins = d => (weak ? d.every(x => x > -E) && d.some(x => x > E) : d.every(x => x > E));
  if (V.some(wins)) return true;
  return !pure && V.some((a, i) => V.slice(i + 1).some(b => {
    const cut = [0, 1, ...T.map((_, j) => b[j] / (b[j] - a[j])).filter(x => x > 0 && x < 1)].sort((x, y) => x - y);
    return [...cut, ...cut.slice(1).map((x, k) => (x + cut[k]) / 2)].some(l => wins(a.map((x, j) => l * x + (1 - l) * b[j])));
  }));
}
const RULE = { strict: { weak: true }, mixed: { pure: true }, null: {} };
export const rule = k => RULE[k];
// Các phần còn lại cuối cùng khi loại theo mọi thứ tự, mỗi vòng một nhóm bất kỳ
export function ends(m, r) {
  const out = new Set(), seen = new Set(), go = R => {
    if (seen.has(R)) return; seen.add(R);
    const d = [...R].filter(s => dominated(s, R, m, r)); if (!d.length) { out.add(R); return; }
    for (let k = 1; k < 1 << d.length; k++) go([...R].filter(s => !(k >> d.indexOf(s) & 1) || !d.includes(s)).join(''));
  };
  go(ALL); return [...out];
}
// Loại từng chiến lược một, ưu tiên theo thứ tự order. gone[s] là vòng mà s bị loại.
export function path(m, r, order) { let R = ALL; const gone = {}; for (let k = 1; ; k++) { const s = [...order].find(x => R.includes(x) && dominated(x, R, m, r)); if (!s) return { R, gone }; gone[s] = k; R = R.replace(s, ''); } }
const at = (g, s, q) => g[s][0] * q + g[s][1] * (1 - q);
// Các niềm tin đáng thử: hai đầu, mọi giao điểm của hai đường lợi ích, và các điểm giữa
const beliefs = g => { const c = [0, 1]; for (const a of 'UMDW') for (const b of 'UMDW') { const n = g[b][1] - g[a][1], d = n + g[a][0] - g[b][0]; if (a < b && Math.abs(d) > E && n / d > 0 && n / d < 1) c.push(n / d); } c.sort((x, y) => x - y); return [...c, ...c.slice(1).map((x, k) => (x + c[k]) / 2)]; };
const best = (g, q) => { const v = Math.max(...[...'UMDW'].map(s => at(g, s, q))); return [...'UMDW'].filter(s => at(g, s, q) > v - E); };
// Tập lớn nhất có tính chất phản ứng tốt nhất, tính từ niềm tin, không qua phép loại
export function rationalizable(m) {
  const g = game(m), gap = [...'UMDW'].map((_, j) => g.L[j] - g.R[j]); let Z = ALL;
  for (;;) {
    const Q = beliefs(g).filter(q => (q > 0 || Z.includes('R')) && (q < 1 || Z.includes('L')) && ((q === 0 || q === 1) || (Z.includes('L') && Z.includes('R')))), D = gap.filter((_, j) => Z.includes('UMDW'[j]));
    const N = [...Z].filter(s => (s === 'L' ? Math.max(...D) >= 0 : s === 'R' ? Math.min(...D) <= 0 : Q.some(q => best(g, q).includes(s)))).join('');
    if (N === Z) return Z; Z = N;
  }
}
// Các chiến lược được dùng trong ít nhất một cân bằng Nash
export function nash(m) {
  const g = game(m), use = new Set();
  for (const q of beliefs(g)) {
    const B = best(g, q).map(s => [s, g.L['UMDW'.indexOf(s)] - g.R['UMDW'.indexOf(s)]]), hi = Math.max(...B.map(b => b[1])), lo = Math.min(...B.map(b => b[1]));
    if (q === 1 ? hi < 0 : q === 0 ? lo > 0 : lo > 0 || hi < 0) continue;
    for (const [s, d] of B) if (q === 1 ? d >= 0 || hi > 0 : q === 0 ? d <= 0 || lo < 0 : d === 0 || (d > 0 ? lo < 0 : hi > 0)) use.add(s);
    if (q > 0) use.add('L'); if (q < 1) use.add('R');
  }
  return [...use];
}
export const ORDERS = ['MLUWDR', 'WRMDUL'];
const list = R => [...R].join(', '), set = R => `{${list(R)}}`;
export const mount = simple({
  labels: { strict: { vi: 'Chỉ loại chiến lược bị trội chặt', en: 'Remove only strictly dominated strategies' }, mixed: { vi: 'Chiến lược trội được phép là hỗn hợp', en: 'Dominating strategies may be mixed' } },
  init: { m: 1, q: 0.5 }, broken: { strict: {}, mixed: {} },
  sliders: [['m', { vi: 'Lợi ích của M', en: 'Payoff of M' }, s => L(`M cho m = ${num(s.m, 1)}`, `M gives m = ${num(s.m, 1)}`), 0, 2.5, 0.1, s => s.k === 'strict'], ['q', { vi: 'Niềm tin: xác suất của L', en: 'Belief: probability of L' }, s => L(`Niềm tin P(L) = ${num(s.q, 2)}`, `Belief P(L) = ${num(s.q, 2)}`), 0, 1, 0.05]],
  say(s) {
    const g = game(s.m), r = rule(s.k), F = ends(s.m, r), Z = rationalizable(s.m), low = s.m < 1.5 - E, same = F.length === 1, ok = F.every(R => R === Z), ne = nash(s.m).every(x => F.every(R => R.includes(x))), v = x => num(at(g, x, s.q), 2);
    return [L(`Khi P(L) = ${num(s.q, 2)}: U cho ${v('U')}, M cho ${v('M')}, D cho ${v('D')}, W cho ${v('W')}. Tốt nhất: ${list(best(g, s.q))}. Còn lại sau khi loại: ${F.map(set).join(' hoặc ')}.`, `With P(L) = ${num(s.q, 2)}: U gives ${v('U')}, M gives ${v('M')}, D gives ${v('D')}, W gives ${v('W')}. Best: ${list(best(g, s.q))}. Left after elimination: ${F.map(set).join(' or ')}.`),
      s.k === 'strict' ? L('Cho phép loại cả chiến lược bị trội yếu. Loại M trước thì L chỉ còn hòa hoặc kém R, bị loại, và cuối cùng còn D, R. Loại W trước thì R chỉ còn hòa hoặc kém L, bị loại, và cuối cùng còn U, L. Loại cả hai trong một vòng thì dừng ở U, D, L, R.', 'Weakly dominated strategies may go too. If M goes first, L only ties with R or does worse, so it goes, and D, R are left. If W goes first, R only ties with L or does worse, so it goes, and U, L are left. If both go in the same round, elimination stops at U, D, L, R.')
        : s.k === 'mixed' ? (low ? L('Chỉ xét chiến lược trội thuần. Không đường nào nằm trên M ở cả hai đầu, nên M không bị loại. Nhưng ở mọi niềm tin, U hoặc D cao hơn M: không gì biện hộ được cho M.', 'Only pure dominators are considered. No line lies above M at both ends, so M stays. But at every belief U or D is higher than M: nothing justifies M.') : L('Ở mức m này M là lựa chọn tốt nhất khi P(L) = 1/2, nên giữ M là đúng. Chiến lược trội hỗn hợp chỉ cần khi m < 1,5.', 'At this m, M is a best choice when P(L) = 1/2, so it is right to keep it. Mixed dominators matter only for m < 1.5.'))
          : low ? L('M nằm dưới đường nằm ngang của ½U + ½D nên bị trội chặt, và cũng không bao giờ cao nhất: hai cách nói là một. W nằm dưới U. Loại M hay W trước đều dừng ở cùng một tập.', 'M lies below the horizontal line of ½U + ½D, so it is strictly dominated, and it is never the highest either: the two statements are the same. W lies below U. Removing M or W first stops at the same set.')
            : L('M cho ít nhất 1,5, nên khi P(L) = 1/2 nó là một lựa chọn tốt nhất, và không cách trộn nào trội nó. Chỉ W bị loại.', 'M gives at least 1.5, so at P(L) = 1/2 it is a best choice, and no mixture dominates it. Only W is removed.'),
      [[same, L('Mọi thứ tự loại dừng ở cùng một tập', 'Every order of removal stops at the same set'), L('Kết quả phụ thuộc thứ tự loại', 'The result depends on the order of removal')],
        [ok, L('Phần còn lại đúng là các chiến lược rationalizable', 'What is left is exactly the rationalizable strategies'), s.k === 'mixed' ? L('Phần còn lại chứa M, chiến lược không niềm tin nào biện hộ', 'What is left contains M, which no belief justifies') : L('Có chiến lược rationalizable bị loại mất', 'Some rationalizable strategies are removed')],
        [ne, L('Mọi chiến lược của cân bằng Nash còn lại', 'All strategies used in Nash equilibria are left'), L('Có cân bằng Nash bị loại mất', 'Some Nash equilibria are removed')]]];
  },
  plots: [[{ vi: 'Lợi ích của người 1 theo niềm tin P(L)', en: 'Payoffs of player 1 against the belief P(L)' }, (s, F) => {
    const g = game(s.m), P = F({ x: [0, 1.02], y: [-1.15, 3.3], sx: 0.25, sy: 1, xl: 'P(L)' }), low = s.m < 1.5 - E, wrong = s.k === 'mixed' && low;
    for (const x of 'UDW') P.curve('faint', [[0, g[x][1]], [1, g[x][0]]]);
    P.line('dash', 0, 1.5, 1, 1.5); P.curve(wrong ? 'main red' : 'main', [[0, s.m], [1, s.m]]);
    P.text('m', 0.93, 2.79, 'U', { dx: -20 }); P.text('m', 0.07, 2.79, 'D', { dx: 10 }); P.text('m', 0.93, 1.79, 'W', { dx: 4, dy: 20 }); P.text(wrong ? 'm red' : 'm', 0.02, s.m, 'M', { dy: low ? 17 : -7 }); P.text('', 0.02, 1.5, '½U + ½D', { dy: low ? -7 : 17 });
    P.line('dash', s.q, -1.15, s.q, 3.3); for (const x of 'UMDW') P.dot(best(g, s.q).includes(x) ? 'dot' : 'hole', s.q, at(g, x, s.q), 4.5);
  }], [{ vi: 'Chiến lược còn lại theo vòng (liền: loại M trước; đứt: loại W trước)', en: 'Strategies left by round (solid: M first; dashed: W first)' }, (s, F) => {
    const P = F({ x: [-0.7, 4.6], y: [0.4, 6.6], sx: 1, sy: 100, xl: L('vòng', 'round') }), Z = rationalizable(s.m), end = 4.42;
    P.line('faint', -0.7, 2.5, 4.6, 2.5);
    ORDERS.forEach((o, j) => { const { gone } = path(s.m, rule(s.k), o); [...ALL].forEach((x, i) => { const y = 6 - i + (j ? -0.15 : 0.15), t = gone[x] ?? end, bad = (gone[x] === undefined) !== Z.includes(x); P.curve(j ? 'dash' : 'main', [[0, y], [t, y]]); P.dot((gone[x] === undefined ? 'dot' : 'hole') + (bad ? ' red' : ''), t, y, 4.5); }); });
    [...ALL].forEach((x, i) => P.text('m', -0.36, 6 - i, x, { anchor: 'middle', dy: 5 }));
  }]],
});
