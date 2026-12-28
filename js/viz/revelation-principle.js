// Cơ chế trực tiếp của biểu giá T(q) = q^(1+a)/(1+a), q trong [0,1]. Phá: người bán dùng lời khai để đặt giá ngày mai; hai người mua biết cùng v có thêm cân bằng.
import { L, num, range, short } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['commitment', 'all'];
export const tariff = (q, a) => q ** (1 + a) / (1 + a);
export const demand = (v, a) => v ** (1 / a);                       // lượng tối đa hóa vq − T(q)
// Lợi ích của người có giá trị v khi khai z: nhận demand(z), trả tariff(demand(z)). Ngày mai (trọng số b) người bán đòi giá z cho một đơn vị nữa.
export const direct = (z, v, a, b = 0) => v * demand(z, a) - tariff(demand(z, a), a) + b * Math.max(0, v - z);
// Hai người mua biết cùng v, người kia khai r: nhận hàng với xác suất 1/2, trả r khi nhận, phạt |z − r|/2
export const pair = (z, v, r) => (v - r) / 2 - Math.abs(z - r) / 2;
export function argmax(f, n = 400) {
  let k = 0; for (let i = 1; i <= n; i++) if (f(i / n) > f(k / n) + 1e-13) k = i;
  let a = Math.max(0, (k - 1) / n), b = Math.min(1, (k + 1) / n);
  for (let i = 0; i < 40; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (f(c) >= f(d)) b = d; else a = c; }
  return (a + b) / 2;
}
export const best = (k, v, s) => argmax(k === 'all' ? z => pair(z, v, (1 - s.l) * v) : z => direct(z, v, s.a, k ? s.b : 0));
export const mount = simple({
  labels: { commitment: { vi: 'Cam kết được thể lệ', en: 'Commitment to the rules' }, all: { vi: 'Chỉ đòi một cân bằng tốt', en: 'One good equilibrium is enough' } },
  init: { v: 0.7, a: 1, b: 0.3, l: 0.7 },
  sliders: [['v', { vi: 'Giá trị thật v', en: 'True value v' }, s => L(`Giá trị thật v = ${num(s.v, 2)}`, `True value v = ${num(s.v, 2)}`), 0.3, 0.9, 0.05],
    ['a', { vi: 'Độ cong của biểu giá', en: 'Curvature of the tariff' }, s => L(`Biểu giá T(q) = q^${short(1 + s.a)}/${short(1 + s.a)}`, `Tariff T(q) = q^${short(1 + s.a)}/${short(1 + s.a)}`), 0.5, 2, 0.25, s => s.k === 'all'],
    ['b', { vi: 'Trọng số của ngày mai', en: 'Weight of tomorrow' }, s => L(`Trọng số ngày mai β = ${num(s.b, 2)}`, `Weight of tomorrow β = ${num(s.b, 2)}`), 0.05, 0.4, 0.05, s => s.k !== 'commitment'],
    ['l', { vi: 'Phần giá trị cả hai cùng giấu', en: 'Share of the value that both hide' }, s => L(`Cả hai giấu ${num(100 * s.l, 0)}% giá trị`, `Both hide ${num(100 * s.l, 0)}% of the value`), 0.1, 1, 0.1, s => s.k !== 'all']],
  say(s) {
    const { v, a, b, k } = s, q = demand(v, a), t = tariff(q, a), z = best(k, v, s), r = (1 - s.l) * v;
    return [k === 'all' ? L(`Người kia khai thật ${num(v)}: tốt nhất là khai ${num(argmax(x => pair(x, v, v)))}, được ${num(0)}. Người kia khai ${num(r)}: tốt nhất là khai ${num(z)}, được ${num(pair(z, v, r), 3)}. Doanh thu ${num(v)} hoặc ${num(r)}.`, `The other reports the truth ${num(v)}: the best report is ${num(argmax(x => pair(x, v, v)))}, payoff ${num(0)}. The other reports ${num(r)}: the best report is ${num(z)}, payoff ${num(pair(z, v, r), 3)}. Revenue ${num(v)} or ${num(r)}.`)
      : k ? L(`Khai thật được ${num(direct(v, v, a, b), 3)}. Lời khai tốt nhất là ${num(z)}, được ${num(direct(z, v, a, b), 3)}.`, `The truth pays ${num(direct(v, v, a, b), 3)}. The best report is ${num(z)} and pays ${num(direct(z, v, a, b), 3)}.`)
        : L(`Với biểu giá: mua ${num(q)}, trả ${num(t, 3)}. Với cơ chế trực tiếp: lời khai tốt nhất là ${num(z)}, nhận ${num(demand(z, a))}, trả ${num(tariff(demand(z, a), a), 3)}.`, `With the tariff: buys ${num(q)}, pays ${num(t, 3)}. With the direct mechanism: the best report is ${num(z)}, receives ${num(demand(z, a))}, pays ${num(tariff(demand(z, a), a), 3)}.`),
    k === 'all' ? L('Hai người mua biết cùng giá trị v. Mỗi người trả số mà người kia khai, và bị phạt khi hai lời khai lệch nhau. Ai cũng muốn khai giống người kia, nên khai thật là cân bằng, và mọi con số chung khác cũng vậy.', 'Two buyers know the same value v. Each pays what the other reports and is fined when the reports differ. Each wants to match the other, so the truth is an equilibrium, and so is any other common number.')
      : k ? L('Ngày mai người bán còn một đơn vị và đòi đúng giá trị đã khai. Khai thấp thì ngày mai mua rẻ, nên đỉnh dời sang trái. Lời khai thật đã cho người bán thông tin để đổi luật chơi.', 'Tomorrow the seller has one more unit and asks for exactly the reported value. A low report buys cheaply tomorrow, so the peak moves left. A true report hands the seller the information needed to change the rules.')
        : L('Cơ chế trực tiếp nghe z rồi giao đúng lượng mà người có giá trị z sẽ tự mua. Khai khác v là nhận phần dành cho người khác, nên đỉnh nằm ở z = v với mọi biểu giá.', 'The direct mechanism hears z and delivers the amount that a buyer with value z would have bought. Reporting something other than v means taking a deal meant for someone else, so the peak is at z = v for every tariff.'),
    [[k !== 'commitment', L('Khai thật là một cân bằng', 'Truth-telling is an equilibrium'), L('Khai thật không còn là cân bằng', 'Truth-telling is no longer an equilibrium')],
      [!k, L('Cân bằng nào cũng cho lại kết quả ban đầu', 'Every equilibrium reproduces the original outcome'), k === 'all' ? L('Có cân bằng khác, với doanh thu thấp hơn', 'There is another equilibrium with lower revenue') : L('Cơ chế trực tiếp không cho lại kết quả ban đầu', 'The direct mechanism does not reproduce the original outcome')]]];
  },
  plots: [[{ vi: 'Lợi ích theo lời khai z của người có giá trị v (nét mảnh: để so sánh)', en: 'Payoff against the report z, buyer with value v (thin: for comparison)' }, (s, F) => {
    const { v, a, b, k } = s, P = F({ x: [0, 1.02], y: [-0.45, 0.75], sx: 0.5, sy: 0.25, xl: 'z', left: 42 }), X = range(0, 1, 300), z = best(k, v, s), r = (1 - s.l) * v;
    P.line('dash', v, -0.45, v, 0.75); P.text('m', v, 0.68, 'v', { dx: 7 });
    if (k === 'all') {
      P.curve('main', X.map(x => [x, pair(x, v, v)])); P.curve('main red', X.map(x => [x, pair(x, v, r)])); P.dot('dot', v, 0, 6); P.dot('dot red', z, pair(z, v, r), 6);
      P.text('', 0.98, pair(0.98, v, v), L('người kia khai thật', 'the other is truthful'), { anchor: 'end', dy: v > 0.8 ? 40 : 34 }); P.text('red', z, pair(z, v, r), L(`người kia khai ${num(r)}`, `the other reports ${num(r)}`), { dx: 8, dy: -10 });
    } else {
      if (!k) for (const w of [0.45, 0.95]) { const t = argmax(x => direct(x, w, a)); P.curve('faint', X.map(x => [x, direct(x, w, a)])); P.dot('hole', t, direct(t, w, a), 4); }
      P.curve(k ? 'faint' : 'main', X.map(x => [x, direct(x, v, a)])); P.dot(k ? 'hole' : 'dot', v, direct(v, v, a), 6);
      if (k) { P.curve('main red', X.map(x => [x, direct(x, v, a, b)])); P.dot('dot red', z, direct(z, v, a, b), 6); }
    }
  }], [{ vi: 'Lời khai tốt nhất theo giá trị thật (đường chéo: khai thật)', en: 'Best report against the true value (diagonal: the truth)' }, (s, F) => {
    const { v, k } = s, P = F({ x: [0, 1.02], y: [0, 1.02], sx: 0.5, sy: 0.5, xl: 'v', yl: 'z' }), X = range(0, 1, 50), z = best(k, v, s);
    P.line(k === 'commitment' ? 'dash' : 'main', 0, 0, 1, 1);
    if (k) P.curve('main red', X.map(x => [x, best(k, x, s)])); else P.curve('main', X.map(x => [x, best(null, x, s)]));
    P.dot(k ? 'dot red' : 'dot', v, z, 6); if (k === 'all') { P.dot('dot', v, v, 6); P.text('', 0.42, 0.42, L('cùng khai thật', 'both tell the truth'), { anchor: 'end', dx: -8, dy: -8 }); P.text('red', 1, (1 - s.l) * (s.l < 0.5 ? 0.6 : 1), L('cùng khai thấp', 'both report low'), { anchor: 'end', dy: s.l < 0.5 ? 18 : -10 }); }
  }]],
});
