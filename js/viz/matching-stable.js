// Bốn ứng viên, bốn hãng, sáu cách ghép ổn định. Chạy chấp nhận tạm từng lời ngỏ. Phá: bốn người chia hai phòng (một phía); một cặp vợ chồng và một người độc thân với hai bệnh viện.
import { L, num } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['twosided', 'couples'];
export const A = [[1, 3, 0, 2], [0, 2, 3, 1], [2, 3, 0, 1], [2, 3, 1, 0]], J = [[3, 2, 1, 0], [1, 2, 3, 0], [0, 1, 3, 2], [1, 0, 3, 2]];
const perms = a => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
export const ALL = perms([0, 1, 2, 3]);
export const stable = (m, P = A, Q = J) => m.every((w, i) => P[i].slice(0, P[i].indexOf(w)).every(j => Q[j].indexOf(m.indexOf(j)) < Q[j].indexOf(i)));
export const STABLE = ALL.filter(m => stable(m));
// held[r]: người đang được r giữ (null nếu trống) sau n lời ngỏ
export function run(P, Q, n = Infinity) {
  const next = P.map(() => 0), held = Q.map(() => null), log = [];
  while (log.length < n) { const p = P.findIndex((_, i) => !held.includes(i)); if (p < 0) break; const r = P[p][next[p]++], old = held[r], win = old === null || Q[r].indexOf(p) < Q[r].indexOf(old); if (win) held[r] = p; log.push({ p, r, out: win ? old : p }); }
  return { held, log };
}
export const total = side => run(...(side ? [J, A] : [A, J])).log.length;
export const ranks = m => [m.reduce((s, w, i) => s + A[i].indexOf(w) + 1, 0) / 4, J.reduce((s, q, j) => s + q.indexOf(m.indexOf(j)) + 1, 0) / 4];
// Bạn cùng phòng: A, B, C xếp vòng tròn, D cuối. Mọi cách ghép, kể cả để người ở một mình
export const ROOM = [[1, 2, 3], [2, 0, 3], [0, 1, 3], [0, 1, 2]];
export const ROOMS = (() => { const out = [], go = (left, done) => { if (!left.length) return out.push(done); const [x, ...rest] = left; rest.forEach(y => go(rest.filter(z => z !== y), [...done, [x, y]])); go(rest, done); }; go([0, 1, 2, 3], []); return out.sort((a, b) => b.length - a.length); })();
export function roomBlocks(m) { const mate = x => { const e = m.find(p => p.includes(x)); return e ? e[0] + e[1] - x : -1; }, rk = (x, y) => (y < 0 ? 9 : ROOM[x].indexOf(y)), out = []; for (let x = 0; x < 4; x++) for (let y = x + 1; y < 4; y++) if (rk(x, y) < rk(x, mate(x)) && rk(y, x) < rk(y, mate(y))) out.push([x, y]); return out; }
// Vợ chồng: [cặp vợ chồng có việc ở (h1, h2)?, chỗ của s: 0 h1, 1 h2, null]
export const COUPLES = [[true, null], [false, 0], [false, 1], [false, null]];
export function coupleBlocks([c, s]) { const out = []; if (c) return ['s–h₂']; if (s !== 0) out.push('s–h₁'); if (s === null) out.push('s–h₂'); if (s !== 1) out.push('c₁c₂–h₁h₂'); return out; }
const RN = 'ABCD', roomName = m => m.map(([x, y]) => RN[x] + RN[y]).join(', ') || '∅';
const cName = ([c, s]) => (c ? 'c₁h₁, c₂h₂' : s === null ? '∅' : `s h${'₁₂'[s]}`);
export const mount = simple({
  labels: { twosided: { vi: 'Hai phía tách biệt', en: 'Two separate sides' }, couples: { vi: 'Không có quan hệ bổ sung', en: 'No complementarities' } },
  init: { side: 0, n: 5, w: 1, c: 1 },
  sliders: [['side', { vi: 'Bên ngỏ lời', en: 'Proposing side' }, s => (s.side ? L('Hãng ngỏ lời', 'Firms propose') : L('Ứng viên ngỏ lời', 'Applicants propose')), 0, 1, 1, s => s.k], ['n', { vi: 'Số lời đã ngỏ', en: 'Proposals so far' }, s => L(`Số lời đã ngỏ: ${s.n}`, `Proposals: ${s.n}`), 0, 5, 1, s => s.k],
    ['w', { vi: 'Cách ghép đang xem', en: 'Matching shown' }, s => L(`Cách ghép số ${s.w}`, `Matching ${s.w}`), 1, 10, 1, s => s.k !== 'twosided'], ['c', { vi: 'Cách ghép đang xem', en: 'Matching shown' }, s => L(`Cách ghép số ${s.c}`, `Matching ${s.c}`), 1, 4, 1, s => s.k !== 'couples']],
  say(s) {
    const none = [[false, '', L('Không có cách ghép ổn định nào', 'No stable matching exists')], [false, '', L('Không bên nào có một kết quả ổn định tốt nhất', 'No side has a best stable outcome')]];
    if (s.k === 'twosided') { const m = ROOMS[s.w - 1], b = roomBlocks(m); return [L(`Đang ghép: ${roomName(m)}. Cặp chặn: ${b.map(([x, y]) => RN[x] + RN[y]).join(', ')}.`, `Matched: ${roomName(m)}. Blocking pairs: ${b.map(([x, y]) => RN[x] + RN[y]).join(', ')}.`), L('A thích B nhất, B thích C nhất, C thích A nhất, và cả ba xếp D cuối. Ai phải ở với D, hoặc ở một mình, luôn rủ được một người khác. Cả mười cách ghép đều bị chặn.', 'A likes B best, B likes C best, C likes A best, and all three rank D last. Whoever is with D, or alone, can always tempt someone away. All ten matchings are blocked.'), none]; }
    if (s.k) { const m = COUPLES[s.c - 1]; return [L(`Đang ghép: ${cName(m)}. Nhóm chặn: ${coupleBlocks(m).join(', ')}.`, `Matched: ${cName(m)}. Blocking groups: ${coupleBlocks(m).join(', ')}.`), L('Hai vợ chồng chỉ nhận việc cùng nhau: c₁ ở h₁ và c₂ ở h₂. h₁ thích c₁ hơn s, h₂ thích s hơn c₂, s thích h₁ hơn. Cách nào cũng có một nhóm muốn phá.', 'The couple takes jobs only together: c₁ at h₁ and c₂ at h₂. h₁ prefers c₁ to s, h₂ prefers s to c₂, and s prefers h₁. Every arrangement has a group that wants to break it.'), none]; }
    const r = run(...(s.side ? [J, A] : [A, J]), s.n), full = r.held.every(x => x !== null), last = r.log.at(-1), who = (side, x) => (side ? 'j' : 'i') + '₁₂₃₄'[x], fin = run(...(s.side ? [J, A] : [A, J])).held, m = s.side ? fin : fin.map((_, i) => fin.indexOf(i)), [a, b] = ranks(m), mine = s.side ? b : a, other = s.side ? a : b;
    const bestMine = STABLE.every(x => ranks(x)[s.side] >= mine - 1e-9), worst = STABLE.every(x => ranks(x)[1 - s.side] <= other + 1e-9);
    return [last ? L(`Lời thứ ${r.log.length}: ${who(s.side, last.p)} ngỏ lời với ${who(1 - s.side, last.r)}. ${last.out === null ? 'Được giữ.' : `${who(1 - s.side, last.r)} từ chối ${who(s.side, last.out)}.`} Kết quả cuối: hạng trung bình của ứng viên ${num(a, 2)}, của hãng ${num(b, 2)}.`, `Proposal ${r.log.length}: ${who(s.side, last.p)} to ${who(1 - s.side, last.r)}. ${last.out === null ? 'Held.' : `${who(1 - s.side, last.r)} rejects ${who(s.side, last.out)}.`} Final outcome: average rank for applicants ${num(a, 2)}, for firms ${num(b, 2)}.`) : L('Chưa ai ngỏ lời.', 'Nobody has proposed yet.'),
      full ? L('Không còn ai bị bỏ lại, nên quá trình dừng. Ở hình thứ hai, các chấm đặc là sáu cách ghép ổn định: hạng của ứng viên càng tốt thì hạng của hãng không tốt hơn. Đổi bên ngỏ lời thì nhảy từ đầu này sang đầu kia.', 'Nobody is left out, so the process stops. In the second plot the solid dots are the six stable matchings: as ranks improve for applicants, they never improve for firms. Changing who proposes moves from one end to the other.') : L('Người chưa được giữ ngỏ lời với chỗ tốt nhất chưa từng từ chối mình. Người nhận chỉ giữ lời tốt nhất.', 'Whoever is not held asks the best place that has not rejected them. Receivers hold only the best offer.'),
      [[stable(m), L('Kết quả cuối ổn định', 'The final outcome is stable'), ''], [bestMine && worst, L('Tốt nhất cho bên ngỏ lời, tệ nhất cho bên nhận, trong các cách ghép ổn định', 'Best for proposers and worst for receivers among stable matchings'), '']]];
  },
  plots: [[{ vi: 'Ai đang ghép với ai (đứt: lời vừa bị từ chối, hoặc cặp chặn)', en: 'Who is matched with whom (dashed: just rejected, or blocking)' }, (s, F) => {
    const P = F({ x: [0.1, 4], y: [0.1, 5], sx: 40, sy: 50 }), node = (x, y, t, right) => { P.dot('dot', x, y, 6); P.text('m', x, y, t, { anchor: right ? 'start' : 'end', dx: right ? 12 : -12, dy: 5 }); };
    if (s.k === 'twosided') { const at = [[1, 4], [3, 4], [3, 1], [1, 1]], m = ROOMS[s.w - 1]; for (const [x, y] of m) P.line('main', ...at[x], ...at[y]); for (const [x, y] of roomBlocks(m)) P.line('dash red', ...at[x], ...at[y]); at.forEach(([x, y], i) => node(x, y, RN[i], x > 2)); return; }
    if (s.k) { const m = COUPLES[s.c - 1], l = [[1, 4], [1, 2.8], [1, 1]], r = [[3, 3.6], [3, 1.6]], b = coupleBlocks(m); if (m[0]) { P.line('main', ...l[0], ...r[0]); P.line('main', ...l[1], ...r[1]); } if (m[1] !== null) P.line('main', ...l[2], ...r[m[1]]); if (b.includes('s–h₁')) P.line('dash red', ...l[2], ...r[0]); if (b.includes('s–h₂')) P.line('dash red', ...l[2], ...r[1]); if (b.includes('c₁c₂–h₁h₂')) { P.line('dash red', ...l[0], ...r[0]); P.line('dash red', ...l[1], ...r[1]); } ['c₁', 'c₂', 's'].forEach((t, i) => node(...l[i], t)); ['h₁', 'h₂'].forEach((t, i) => node(...r[i], t, true)); return; }
    const { held, log } = run(...(s.side ? [J, A] : [A, J]), s.n), y = i => 4.4 - 1.15 * i, line = (c, p, r) => P.line(c, 1, y(s.side ? r : p), 3, y(s.side ? p : r)), last = log.at(-1);
    held.forEach((p, r) => p !== null && line('main', p, r)); if (last && last.out !== null) line('dash', last.out, last.r);
    for (let i = 0; i < 4; i++) { node(1, y(i), 'i' + '₁₂₃₄'[i]); node(3, y(i), 'j' + '₁₂₃₄'[i], true); }
  }], [{ vi: 'Mọi cách ghép (đặc hoặc 0: ổn định)', en: 'All matchings (solid or 0: stable)' }, (s, F) => {
    if (s.k) { const list = s.k === 'twosided' ? ROOMS.map(roomBlocks) : COUPLES.map(coupleBlocks), now = s.k === 'twosided' ? s.w : s.c, P = F({ x: [0.4, list.length + 0.9], y: [0, 6.5], sx: 1, sy: 1, xl: L('số', 'no.'), yl: L('số nhóm chặn', 'blocking groups') }); list.forEach((b, i) => { P.line('main red', i + 1, 0, i + 1, b.length); P.dot(i + 1 === now ? 'dot red' : 'hole red', i + 1, b.length, i + 1 === now ? 7 : 4); }); return; }
    const P = F({ x: [1, 4.1], y: [1, 4.1], sx: 1, sy: 1, xl: L('hạng TB của ứng viên', 'applicants, avg rank'), yl: L('hạng TB của hãng', 'firms, avg rank') }), fin = run(...(s.side ? [J, A] : [A, J])).held, m = s.side ? fin : fin.map((_, i) => fin.indexOf(i));
    ALL.forEach(x => P.dot('hole', ...ranks(x), 3)); STABLE.forEach(x => P.dot('dot', ...ranks(x), 5)); P.dot('dot', ...ranks(m), 9);
  }]],
});
