// Ba cử tri. Mặc định: điểm Borda trên a, b, c, hòa thì theo bảng chữ cái. three: hai phương án, đa số. domain: đỉnh trên [0, 1], trung vị (so với trung bình).
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['three', 'domain'];
export const ORD = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], TWO = [[0, 1], [1, 0]], GRID = range(0, 1, 10);
const best = v => v.indexOf(Math.max(...v)), wins = (p, x, y) => p.filter(o => o.indexOf(x) < o.indexOf(y)).length;
export const med = p => [...p].sort((a, b) => a - b)[(p.length - 1) / 2], mean = p => p.reduce((s, v) => s + v, 0) / p.length;
// Quy tắc: nhận danh sách lá phiếu, trả về kết quả
export const RULES = {
  three: { dict: p => p[0][0], maj: p => (wins(p, 0, 1) > 1 ? 0 : 1), minor: p => (wins(p, 0, 1) > 1 ? 1 : 0) },
  domain: { dict: p => p[0], med, mean },
  base: { dict: p => p[0][0], borda: p => best([0, 1, 2].map(x => p.reduce((s, o) => s - o.indexOf(x), 0))), plural: p => best([0, 1, 2].map(x => p.filter(o => o[0] === x).length)), cope: p => best([0, 1, 2].map(x => [0, 1, 2].filter(y => y !== x && wins(p, x, y) > 1).length)) },
};
const key = k => k ?? 'base', ballots = k => (k === 'three' ? TWO : k === 'domain' ? GRID : ORD);
export const value = (k, truth, x) => (k === 'domain' ? -Math.abs(x - truth) : truth.length - 1 - truth.indexOf(x));
export const gain = (k, rule, p, i, r) => value(k, p[i], rule(p.map((o, j) => (j === i ? r : o)))) - value(k, p[i], rule(p));
const memo = {};
// Tỷ lệ hồ sơ mà có người lợi khi khai sai
export function share(k, name) {
  const D = ballots(k), f = RULES[key(k)][name]; return memo[key(k) + name] ??= (() => { let n = 0, bad = 0; for (const a of D) for (const b of D) for (const c of D) { n++; if ([0, 1, 2].some(i => D.some(r => gain(k, f, [a, b, c], i, r) > 1e-9))) bad++; } return bad / n; })();
}
const NAME = { dict: { vi: 'độc tài', en: 'dictator' }, borda: { vi: 'Borda', en: 'Borda' }, plural: { vi: 'đầu phiếu', en: 'plurality' }, cope: { vi: 'Copeland', en: 'Copeland' }, maj: { vi: 'đa số', en: 'majority' }, minor: { vi: 'thiểu số', en: 'minority' }, med: { vi: 'trung vị', en: 'median' }, mean: { vi: 'trung bình', en: 'mean' } };
const show = o => [...o].map(i => 'abc'[i]).join(' ≻ '), prof = s => (s.k === 'domain' ? [s.q1, s.q2, s.q3] : s.k === 'three' ? [TWO[s.t1], TWO[s.t2], TWO[s.t3]] : [ORD[s.p1], ORD[s.p2], ORD[s.p3]]);
const ord = (i, c, D, k) => [`${c}${i}`, { vi: `Sở thích của cử tri ${i}`, en: `Preference of voter ${i}` }, s => `${L('Cử tri', 'Voter')} ${i}: ${show(D[s[`${c}${i}`]])}`, 0, D.length - 1, 1, s => s.k !== k];
const peak = i => [`q${i}`, { vi: `Đỉnh của cử tri ${i}`, en: `Peak of voter ${i}` }, s => L(`Đỉnh ${i}: ${num(s[`q${i}`], 2)}`, `Peak ${i}: ${num(s[`q${i}`], 2)}`), 0, 1, 0.05, s => s.k !== 'domain'];
export const mount = simple({
  labels: { three: { vi: 'Ít nhất ba kết quả', en: 'At least three outcomes' }, domain: { vi: 'Nhận mọi sở thích', en: 'All preferences admitted' } },
  init: { p1: 0, p2: 2, p3: 2, t1: 0, t2: 0, t3: 1, q1: 0.3, q2: 0.2, q3: 0.7, r: 0 }, broken: { three: {}, domain: {} },
  sliders: [1, 2, 3].flatMap(i => [ord(i, 'p', ORD, null), ord(i, 't', TWO, 'three'), peak(i)]).concat([['r', { vi: 'Cử tri 1 khai', en: 'Voter 1 reports' }, s => L(`Cử tri 1 khai ${num(s.r, 2)}`, `Voter 1 reports ${num(s.r, 2)}`), 0, 1, 0.05, s => s.k !== 'domain']]),
  say(s) {
    const p = prof(s), k = s.k, bad = k ? 0 : share(null, 'borda');
    const rows = [[true, L('Quy tắc không có nhà độc tài', 'The rule has no dictator'), ''], [!k, L(`Có hồ sơ mà khai sai có lợi (${num(bad * 216, 0)} trong 216)`, `At some profiles lying pays (${num(bad * 216, 0)} of 216)`), L('Khai thật luôn tốt nhất, với mọi người', 'Telling the truth is always best, for everyone')]];
    if (k === 'domain') {
      const q = [s.r, p[1], p[2]], a = med(p), b = mean(p);
      return [L(`Khai thật: trung vị ${num(a, 2)}, trung bình ${num(b, 2)}. Cử tri 1 khai ${num(s.r, 2)}: trung vị ${num(med(q), 2)}, trung bình ${num(mean(q), 2)}.`, `Truth: median ${num(a, 2)}, mean ${num(b, 2)}. Voter 1 reports ${num(s.r, 2)}: median ${num(med(q), 2)}, mean ${num(mean(q), 2)}.`),
        L('Dưới quy tắc trung vị (nét đậm), lá phiếu thật luôn là một điểm cao nhất: khai sai không bao giờ đưa kết quả lại gần đỉnh hơn. Dưới quy tắc trung bình (nét xanh), khai cực đoan thường có lợi.', 'Under the median rule (bold) the true report is always a highest point: a lie never brings the outcome closer to the peak. Under the mean rule (green) exaggeration often pays.'), rows];
    }
    const f = RULES[key(k)][k ? 'maj' : 'borda'], D = ballots(k), top = D.reduce((m, r) => (gain(k, f, p, 0, r) > gain(k, f, p, 0, m) ? r : m), p[0]), g = gain(k, f, p, 0, top), out = r => 'abc'[f([r, p[1], p[2]])];
    return [L(`Cử tri 1 khai thật: chọn ${out(p[0])}. `, `Voter 1 tells the truth: ${out(p[0])} is chosen. `) + (g > 0 ? L(`Khai ${show(top)}: chọn ${out(top)}.`, `Reporting ${show(top)}: ${out(top)} is chosen.`) : L('Không lá phiếu nào cho kết quả tốt hơn.', 'No ballot gives a better outcome.')),
      k ? L('Với hai phương án, đổi phiếu chỉ có thể giúp phương án mình không thích. Đa số không độc tài mà vẫn không ai nên nói dối.', 'With two alternatives, switching the vote can only help the alternative one dislikes. Majority has no dictator, and still nobody should lie.')
        : g > 0 ? L('Cử tri 1 được lợi khi khai sai thứ tự của mình. Định lý nói quy tắc không độc tài nào có từ ba kết quả cũng gặp chuyện này ở một hồ sơ nào đó.', 'Voter 1 gains by misreporting. The theorem says that every rule without a dictator and with at least three outcomes has this problem at some profile.') : L('Ở hồ sơ này cử tri 1 không có gì để lợi. Đồ thị bên phải đếm mọi hồ sơ và cả ba cử tri.', 'At this profile voter 1 has nothing to gain. The plot on the right counts all profiles and all three voters.'), rows];
  },
  plots: [[{ vi: 'Kết quả tốt tới đâu cho cử tri 1, theo lá phiếu nộp (vòng: phiếu thật)', en: 'How good the outcome is for voter 1, by ballot cast (ring: true ballot)' }, (s, F) => {
    const p = prof(s), k = s.k;
    if (k === 'domain') {
      const P = F({ x: [0, 1.02], y: [-0.8, 0.06], sx: 0.25, sy: 0.2, xl: L('vị trí khai', 'report') }), v = (f, r) => value(k, p[0], f([r, p[1], p[2]])), X = range(0, 1, 200);
      P.curve('faint', X.map(r => [r, v(mean, r)])); P.curve('main', X.map(r => [r, v(med, r)])); P.dot('hole', p[0], v(med, p[0]), 7); P.dot('dot', s.r, v(med, s.r), 4); P.dot('dot', s.r, v(mean, s.r), 4); return;
    }
    const D = ballots(k), f = RULES[key(k)][k ? 'maj' : 'borda'], m = D.length, P = F({ x: [0.3, m + 0.7], y: [-0.45, D[0].length - 0.7], sx: 50, sy: 1 });
    D.forEach((r, j) => { const v = value(k, p[0], f([r, p[1], p[2]])), mine = r === p[0]; if (mine) P.dot('hole', j + 1, v, 10); if (v) P.line('main', j + 1, 0, j + 1, v); P.dot('dot', j + 1, v, 5); P.text('', j + 1, -0.25, [...r].map(i => 'abc'[i]).join(''), { anchor: 'middle', dy: 4 }); P.text('m', j + 1, v, 'abc'[f([r, p[1], p[2]])], { anchor: 'middle', dy: -13 }); });
  }], [{ vi: 'Tỷ lệ hồ sơ mà có người lợi khi khai sai, theo quy tắc', en: 'Share of profiles where someone gains by lying, by rule' }, (s, F) => {
    const R = Object.keys(RULES[key(s.k)]), P = F({ x: [0.4, R.length + 0.6], y: [-0.22, 1.1], sx: 50, sy: 0.5 });
    R.forEach((r, j) => { const v = share(s.k, r), red = r === 'maj' || r === 'med'; if (v) P.line('main', j + 1, 0, j + 1, v); P.dot(red ? 'dot red' : 'dot', j + 1, v, 6); P.text('', j + 1, -0.12, L(NAME[r].vi, NAME[r].en), { anchor: 'middle', dy: 4 }); P.text('', j + 1, v, `${num(v * 100, 0)}%`, { anchor: 'middle', dy: -12 }); });
  }]],
});
