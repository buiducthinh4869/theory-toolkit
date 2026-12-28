// Người 1 gây ngoại ứng h, người 2 chịu. Mặc định: u1 = m1 + 4h − h², u2 = m2 − s h²/2. quasi: u1 = m1(1 + h), u2 = m2(2 − h), mỗi người có 1 đơn vị tiền. internal: h không có giá đúng, thuế t tùy chọn.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['internal', 'quasi'];
export const b = h => 4 * h - h * h, D = (s, h) => s * h * h / 2, star = s => 4 / (2 + s), chosen = t => Math.max(0, (4 - t) / 2);
export const loss = (s, t) => b(star(s)) - D(s, star(s)) - b(chosen(t)) + D(s, chosen(t));
// Khoảng thương lượng khi quyền thuộc về người 2 (r = 0, hiện trạng h = 0) hoặc người 1 (r = 1, hiện trạng là mức cao nhất): các cặp [khoản người 1 nhận ròng, h]
export function deals(k, r, s) {
  if (k === 'quasi') { const a = Math.sqrt(1.5), c = Math.sqrt(3), I = r ? [c - 1, 2 - a] : [a - 1, 2 - c]; return I.map(h => [2 * (1 + h) / 3 - 1, h]); }
  const h = star(s); return (r ? [b(2) - b(h), D(s, 2) - D(s, h)] : [-b(h), -D(s, h)]).map(p => [p, h]);
}
const mid = d => [(d[0][0] + d[1][0]) / 2, (d[0][1] + d[1][1]) / 2];
export const mount = simple({
  labels: { internal: { vi: 'Ngoại ứng có giá', en: 'Externality has a price' }, quasi: { vi: 'Lợi ích tựa tuyến tính', en: 'Quasilinear utility' } },
  init: { s: 2, r: 0, t: 0 }, broken: { internal: {}, quasi: {} },
  sliders: [['s', { vi: 'Độ dốc của thiệt hại biên', en: 'Slope of marginal damage' }, s => L(`Độ dốc thiệt hại: ${num(s.s, 1)}`, `Damage slope: ${num(s.s, 1)}`), 0.5, 4, 0.5, s => s.k === 'quasi'], ['r', { vi: 'Ai có quyền', en: 'Who holds the right' }, s => (s.r ? L('Quyền: người 1 (được gây)', 'Right: person 1 (to emit)') : L('Quyền: người 2 (được sạch)', 'Right: person 2 (to clean air)')), 0, 1, 1, s => s.k === 'internal'], ['t', { vi: 'Thuế trên mỗi đơn vị h', en: 'Tax per unit of h' }, s => L(`Thuế: ${num(s.t, 1)}`, `Tax: ${num(s.t, 1)}`), 0, 4, 0.1, s => s.k !== 'internal']],
  say(s) {
    const h = star(s.s);
    if (s.k === 'internal') { const x = chosen(s.t), l = loss(s.s, s.t), ok = l < 2e-3;
      return [L(`Người 1 chọn h = ${num(x, 2)}. Mức hiệu quả là ${num(h, 2)}. Phần mất: ${num(l, 2)}.`, `Person 1 chooses h = ${num(x, 2)}. The efficient level is ${num(h, 2)}. Loss: ${num(l, 2)}.`), ok ? L('Sai lệch không quá một nấc của thanh trượt, thuế này bằng thiệt hại biên tại mức hiệu quả, nên ngoại ứng lại có giá đúng.', 'Up to one step of the slider this tax equals marginal damage at the efficient level, so the externality has the right price again.') : L(`Người 1 không trả đúng thiệt hại mà mình gây ra. Kéo thuế tới ${num(s.s * h, 2)}, thiệt hại biên tại mức hiệu quả, không phải ${num(s.s * 2, 1)}, thiệt hại biên ở mức không thuế.`, `Person 1 does not pay the damage that they cause. Move the tax to ${num(s.s * h, 2)}, marginal damage at the efficient level, not to ${num(s.s * 2, 1)}, marginal damage without a tax.`), [[ok, L('Kết quả hiệu quả', 'The outcome is efficient'), L('Kết quả không hiệu quả', 'The outcome is not efficient')], [true, L('Mức h hiệu quả chỉ có một, bất kể ai giữ bao nhiêu tiền', 'There is one efficient level of h, whoever holds the money'), '']]]; }
    const d = deals(s.k, s.r, s.s), o = deals(s.k, 1 - s.r, s.s), [p, x] = mid(d), pay = p < 0 ? L(`Người 1 trả ${num(-p, 2)} cho người 2`, `Person 1 pays ${num(-p, 2)} to person 2`) : L(`Người 2 trả ${num(p, 2)} cho người 1`, `Person 2 pays ${num(p, 2)} to person 1`);
    return [L(`${pay} (điểm giữa khoảng thỏa thuận), h = ${num(x, 2)}.`, `${pay} (middle of the range of deals), h = ${num(x, 2)}.`), s.k ? L(`Ai có quyền thì giàu hơn, và người giàu hơn trả nhiều hơn cho điều mình thích. Đổi quyền thì h chuyển sang khoảng ${num(o[0][1], 2)} tới ${num(o[1][1], 2)}. Cả hai kết quả đều hiệu quả.`, `The holder of the right is richer, and a richer person pays more for what they like. Reassigning the right moves h to between ${num(o[0][1], 2)} and ${num(o[1][1], 2)}. Both outcomes are efficient.`) : L('Đổi người có quyền chỉ đổi hướng trả tiền. Mức h vẫn là nơi lợi ích biên bằng thiệt hại biên. Thuế bằng thiệt hại biên tại đó cũng cho cùng h.', 'Reassigning the right only changes who pays. The level of h is still where marginal benefit equals marginal damage. A tax equal to marginal damage there gives the same h.'),
      [[true, L('Kết quả hiệu quả', 'The outcome is efficient'), ''], [!s.k, L('Mức h không phụ thuộc ai có quyền', 'The level of h does not depend on who holds the right'), L('Mức h phụ thuộc ai có quyền', 'The level of h depends on who holds the right')]]];
  },
  plots: [[{ vi: 'Lợi ích biên của người 1 (liền) và thiệt hại biên của người 2 (đứt)', en: 'Marginal benefit of person 1 (solid) and marginal damage of person 2 (dashed)' }, (s, F) => {
    if (s.k === 'quasi') { const [p, x] = mid(deals('quasi', s.r)), P = F({ x: [0, 1.02], y: [0, 1.6], sx: 0.25, sy: 0.5, xl: 'h' }), H = range(0, 1, 100), m = 1 + p; for (const q of [s.r, 1 - s.r]) { const [p2, x2] = mid(deals('quasi', q)), me = q === s.r; if (!me) { P.dot('hole', x2, (1 + p2) / (1 + x2), 5); P.text('', x2, (1 + p2) / (1 + x2), L('nếu đổi quyền', 'other right'), { anchor: 'middle', dy: 22 }); } } P.curve('main', H.map(h => [h, m / (1 + h)])); P.curve('dash', H.map(h => [h, (2 - m) / (2 - h)])); P.dot('dot red', x, m / (1 + x), 6); return; }
    const P = F({ x: [0, 2.3], y: [0, 5], sx: 0.5, sy: 1, xl: 'h' }), h = star(s.s), x = s.k ? chosen(s.t) : h; if (s.k) P.poly([[h, 4 - 2 * h], [x, 4 - 2 * x], [x, s.s * x]]);
    P.line('main', 0, 4, 2, 0); P.line('dash', 0, 0, Math.min(2.3, 5 / s.s), Math.min(2.3, 5 / s.s) * s.s); if (s.k) { P.line('faint', 0, s.t, 2.3, s.t); P.dot('dot red', x, s.t, 6); P.dot('hole', h, 4 - 2 * h, 5); } else P.dot('dot', h, 4 - 2 * h, 6);
  }], [{ vi: 'Các thỏa thuận hiệu quả (nét dày: khoảng thỏa thuận của mỗi bên có quyền)', en: 'Efficient deals (thick: range of deals under each assignment of the right)' }, (s, F) => {
    const q = s.k === 'quasi', ds = [0, 1].map(r => deals(s.k, r, s.s)), M = q ? 0.36 : Math.ceil(Math.max(...ds.flat().map(d => Math.abs(d[0]))) * 1.05), P = F({ x: [-M, M], y: q ? [0, 1.05] : [0, 2.2], sx: q ? 0.1 : M > 6 ? 4 : M > 3 ? 2 : 1, sy: q ? 0.25 : 0.5, xl: L('người 1 nhận ròng', 'net payment to 1'), yl: 'h' });
    if (q) P.line('dash', -1 / 3, 0, 1 / 3, 1); else P.line('dash', -M, star(s.s), M, star(s.s));
    if (s.k === 'internal') return P.dot('dot red', 0, chosen(s.t), 6);
    ds.forEach((d, r) => { P.line(q ? 'main thick red' : 'main thick', ...d[0], ...d[1]); P.text('', (d[0][0] + d[1][0]) / 2, d[0][1], r ? L('quyền người 1', 'right of 1') : L('quyền người 2', 'right of 2'), q ? (r ? { dx: 4, dy: 32 } : { anchor: 'end', dx: -14, dy: -4 }) : { anchor: 'middle', dy: r ? -20 : 30 }); }); P.dot(q ? 'dot red' : 'dot', ...mid(ds[s.r]), 6);
  }]],
});
