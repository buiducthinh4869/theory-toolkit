// Ba cử tri, ba phương án a, b, c. Mặc định: cử tri 1 quyết định. domain: đa số, chỉ nhận thứ tự một đỉnh trên trục a, b, c. iia: điểm Borda. pareto: luôn a ≻ b ≻ c.
import { L } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['domain', 'iia', 'pareto'];
export const ORD = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], SP = ORD.filter(o => o[2] !== 1);
const NAMES = 'abc', PAIRS = [[0, 1], [1, 2], [2, 0]], ALL = [...PAIRS, ...PAIRS.map(([x, y]) => [y, x])];
const over = (o, x, y) => o.indexOf(x) < o.indexOf(y);
export const votes = (p, x, y) => p.filter(o => over(o, x, y)).length;
export const borda = p => [0, 1, 2].map(x => p.reduce((s, o) => s + 2 - o.indexOf(x), 0));
// Thứ hạng xã hội của (x, y): 1 nếu x trên y, 0 nếu hòa, −1 nếu y trên x
export const social = (k, p, x, y) => Math.sign(k === 'domain' ? 2 * votes(p, x, y) - 3 : k === 'iia' ? borda(p)[x] - borda(p)[y] : k === 'pareto' ? y - x : over(p[0], x, y) ? 1 : -1);
export const profiles = k => { const D = k === 'domain' ? SP : ORD; return D.flatMap(a => D.flatMap(b => D.map(c => [a, b, c]))); };
const memo = {};
// Kiểm tra quy tắc trên mọi hồ sơ được nhận. share[g]: tỷ lệ hồ sơ có a trên b (chặt, hòa) khi đúng nhóm g (mặt nạ bit) xếp a trên b.
export function audit(k) {
  if (memo[k]) return memo[k];
  const P = profiles(k), seen = {}, r = { n: P.length, transitive: true, pareto: true, iia: true, dict: [0, 1, 2], share: Array.from({ length: 8 }, () => [0, 0]) }, cnt = Array(8).fill(0);
  for (const p of P) {
    for (const [x, y] of ALL) {
      const v = social(k, p, x, y), z = 3 - x - y, key = `${x}${y}${p.map(o => +over(o, x, y)).join('')}`;
      if (v >= 0 && social(k, p, y, z) >= 0 && (social(k, p, x, z) < 0 || (v + social(k, p, y, z) > 0 && social(k, p, x, z) <= 0))) r.transitive = false;
      if (votes(p, x, y) === 3 && v !== 1) r.pareto = false;
      if ((seen[key] ??= v) !== v) r.iia = false;
      r.dict = r.dict.filter(i => !over(p[i], x, y) || v === 1);
    }
    const g = p.reduce((s, o, i) => s + (over(o, 0, 1) ? 1 << i : 0), 0), v = social(k, p, 0, 1); cnt[g]++; if (v >= 0) r.share[g][v ? 0 : 1]++;
  }
  r.share = r.share.map((s, g) => s.map(v => v / cnt[g]));
  return (memo[k] = r);
}
// Hồ sơ gần nhất có cùng thứ hạng cá nhân giữa a và b nhưng khác thứ hạng xã hội
export function twin(k, p) {
  const v = social(k, p, 0, 1), c = profiles(k).filter(q => q.every((o, i) => over(o, 0, 1) === over(p[i], 0, 1)) && social(k, q, 0, 1) !== v);
  const d = q => q.filter((o, i) => o.join() !== p[i].join()).length; return c.sort((a, b) => d(a) - d(b))[0] ?? null;
}
const prof = s => (s.k === 'domain' ? [SP[s.q1], SP[s.q2], SP[s.q3]] : [ORD[s.p1], ORD[s.p2], ORD[s.p3]]);
const say3 = o => [...o].map(i => NAMES[i]).join(' ≻ ');
const rank = (k, p) => [0, 1, 2].map(x => 1 + [0, 1, 2].filter(y => y !== x && social(k, p, y, x) > 0).length);
const order = (k, p) => { const r = rank(k, p), o = [0, 1, 2].sort((x, y) => r[x] - r[y]); return o.map((x, i) => (i ? (r[x] === r[o[i - 1]] ? ' ~ ' : ' ≻ ') : '') + NAMES[x]).join(''); };
const cycle = p => { const w = PAIRS.map(([x, y]) => votes(p, x, y) > 1); return w.every(Boolean) || !w.some(Boolean); };
const voter = (i, key, D, hide) => [key, { vi: `Thứ tự của cử tri ${i}`, en: `Order of voter ${i}` }, s => `${L('Cử tri', 'Voter')} ${i}: ${say3(D[s[key]])}`, 0, D.length - 1, 1, hide];
export const mount = simple({
  labels: { domain: { vi: 'Nhận mọi hồ sơ', en: 'All profiles admitted' }, iia: { vi: 'Độc lập (IIA)', en: 'Independence (IIA)' }, pareto: { vi: 'Pareto yếu', en: 'Weak Pareto' } },
  init: { p1: 0, p2: 3, p3: 4, q1: 0, q2: 2, q3: 3 }, broken: { domain: {}, iia: { p1: 0, p2: 0, p3: 3 }, pareto: { p1: 5, p2: 5, p3: 5 } },
  sliders: [1, 2, 3].flatMap(i => [voter(i, `p${i}`, ORD, s => s.k === 'domain'), voter(i, `q${i}`, SP, s => s.k !== 'domain')]),
  say(s) {
    const p = prof(s), A = audit(s.k), cyc = cycle(p), t = PAIRS.map(([x, y]) => L(`${NAMES[x]} gặp ${NAMES[y]} ${votes(p, x, y)}:${3 - votes(p, x, y)}`, `${NAMES[x]} against ${NAMES[y]} ${votes(p, x, y)}:${3 - votes(p, x, y)}`)).join(', '), B = borda(p);
    const how = s.k === 'domain' ? L('đa số', 'majority') : s.k === 'iia' ? L(`điểm Borda ${B.join(', ')}`, `Borda points ${B.join(', ')}`) : s.k === 'pareto' ? L('cố định', 'fixed') : L('theo cử tri 1', 'copied from voter 1');
    const q = s.k === 'iia' ? twin('iia', p) : null, moved = q && q.map((o, i) => (o.join() === p[i].join() ? null : L(`cử tri ${i + 1} đổi thành ${say3(o)}`, `voter ${i + 1} changes to ${say3(o)}`))).filter(Boolean).join(', '), over3 = s.k === 'pareto' && ALL.find(([x, y]) => votes(p, x, y) === 3 && social('pareto', p, x, y) < 0);
    return [L(`Đa số: ${t}. Thứ hạng xã hội: ${order(s.k, p)} (${how}).`, `Majority: ${t}. Social ranking: ${order(s.k, p)} (${how}).`),
      s.k === 'domain' ? L('Chỉ nhận bốn thứ tự một đỉnh trên trục a, b, c: không ai xếp b cuối. Đa số không bao giờ đi vòng. Hai người bất kỳ quyết định được, một người thì không.', 'Only the four orders that are single-peaked on the axis a, b, c are admitted: nobody ranks b last. Majority never cycles. Any two people can decide, one person cannot.')
        : s.k === 'iia' ? (q ? L(`Giữ nguyên cách mỗi người xếp a với b, chỉ dời c: ${moved}. Điểm thành ${borda(q).join(', ')} và thứ hạng của a với b thay đổi.`, `Keep each person's ranking of a against b and move only c: ${moved}. The points become ${borda(q).join(', ')} and the ranking of a against b changes.`) : L('Ở hồ sơ này cả ba xếp a với b như nhau, nên dời c không đổi được thứ hạng của cặp đó. Cho một người đổi ý về a và b để thấy vi phạm.', 'At this profile all three agree on a against b, so moving c cannot change the ranking of that pair. Let one person change their mind about a and b to see the violation.'))
          : s.k === 'pareto' ? (over3 ? L(`Cả ba đều xếp ${NAMES[over3[0]]} trên ${NAMES[over3[1]]}, nhưng xã hội vẫn xếp ngược lại.`, `All three rank ${NAMES[over3[0]]} above ${NAMES[over3[1]]}, but society still ranks them the other way.`) : L('Ở hồ sơ này không có ý kiến nhất trí nào bị gạt. Kéo cả ba về c ≻ b ≻ a để thấy vi phạm.', 'No unanimous opinion is overruled at this profile. Move all three to c ≻ b ≻ a to see the violation.'))
            : (cyc ? L('Đa số đi vòng nên không cho thứ hạng nào. ', 'Majority cycles, so it gives no ranking. ') : L('Ở đây đa số không đi vòng, nhưng ở 12 trong 216 hồ sơ thì có. ', 'Majority does not cycle here, but it does at 12 of the 216 profiles. ')) + L('Quy tắc qua được mọi yêu cầu ở cả 216 hồ sơ là chép lại thứ tự của một người.', 'The rule that passes every requirement at all 216 profiles copies the order of one person.'),
      [[A.transitive, L('Thứ hạng xã hội luôn bắc cầu', 'The social ranking is always transitive'), ''], [A.pareto, L('Ý kiến nhất trí luôn được theo', 'Unanimous opinions are always followed'), L('Có ý kiến nhất trí bị gạt', 'Some unanimous opinions are overruled')],
        [A.iia, L('Thứ hạng của mỗi cặp chỉ phụ thuộc cặp đó', 'The ranking of a pair depends only on that pair'), L('Thứ hạng của một cặp phụ thuộc phương án thứ ba', 'The ranking of a pair depends on a third option')],
        [A.n === 216, L('Dùng được ở cả 216 hồ sơ', 'Works at all 216 profiles'), L(`Chỉ dùng ở ${A.n} trong 216 hồ sơ`, `Used only at ${A.n} of the 216 profiles`)],
        [A.dict.length > 0, L(`Có nhà độc tài: cử tri ${A.dict.map(i => i + 1).join()}`, `There is a dictator: voter ${A.dict.map(i => i + 1).join()}`), L('Không có nhà độc tài', 'There is no dictator')]]];
  },
  plots: [[{ vi: 'Đối đầu theo đa số (mũi tên từ bên thắng) và hạng xã hội', en: 'Majority contests (arrows start at the winner) and social rank' }, (s, F) => {
    const P = F({ x: [0.001, 1], y: [0.001, 1], sx: 50, sy: 50 }), p = prof(s), r = rank(s.k, p), AT = [[0.5, 0.86], [0.16, 0.28], [0.84, 0.28]], off = [[-10, 0, 'end'], [0, 20, 'middle'], [10, 0, 'start']];
    PAIRS.forEach(([x, y], i) => { const v = votes(p, x, y), [w, l] = v > 1 ? [x, y] : [y, x], a = AT[w], b = AT[l], at = t => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])], red = s.k === 'pareto' && Math.max(v, 3 - v) === 3 && social('pareto', p, w, l) < 0;
      P.arrow(red ? 'main red' : 'main', ...at(0.16), ...at(0.84)); P.text('', ...at(0.5), `${Math.max(v, 3 - v)}:${Math.min(v, 3 - v)}`, { anchor: off[i][2], dx: off[i][0], dy: off[i][1] }); });
    AT.forEach(([x, y], i) => { P.dot('hole', x, y, 15); P.text('m', x, y, NAMES[i], { anchor: 'middle', dy: 5 }); P.text('', x, y, `${L('hạng', 'rank')} ${r[i]}`, i ? { anchor: 'middle', dy: 34 } : { dx: 24, dy: 4 }); });
    if (cycle(p)) P.text('', 0.5, 0.44, L('vòng', 'cycle'), { anchor: 'middle' });
  }], [{ vi: 'Tỷ lệ hồ sơ mà xã hội xếp a trên b, theo nhóm xếp a trên b (vòng: tính cả hòa)', en: 'Share of profiles where society puts a above b, by the group that does (ring: ties included)' }, (s, F) => {
    const P = F({ x: [0.3, 8.7], y: [-0.3, 1.12], sx: 50, sy: 0.5 }), { share } = audit(s.k), G = [0, 1, 2, 4, 3, 5, 6, 7], now = prof(s).reduce((m, o, i) => m + (over(o, 0, 1) ? 1 << i : 0), 0);
    G.forEach((g, j) => { const [a, t] = share[g], i = j + 1, bad = (s.k === 'iia' && (a % 1 || t)) || (s.k === 'pareto' && !g); if (g === now) P.poly([[i - 0.45, -0.3], [i + 0.45, -0.3], [i + 0.45, 1.12], [i - 0.45, 1.12]]);
      if (a) P.line(bad ? 'main red' : 'main', i, 0, i, a); if (t) P.dot('hole red', i, a + t, 5); P.dot(bad ? 'dot red' : 'dot', i, a, 5); P.text('', i, -0.2, g ? [0, 1, 2].filter(b => g >> b & 1).map(b => b + 1).join('') : '∅', { anchor: 'middle', dy: 4 }); });
  }]],
});
