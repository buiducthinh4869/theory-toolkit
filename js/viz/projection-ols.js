// Chiếu y lên đường thẳng sinh bởi x. Phá "hạng": thêm cột trùng. Phá "vuông góc": phép chiếu xiên.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['rank', 'orth'];
const Y = [1.2, 2.6];
export const proj = (th, tilt = 0) => { const u = [Math.cos(th), Math.sin(th)], n = [Math.cos(th + Math.PI / 2 + tilt), Math.sin(th + Math.PI / 2 + tilt)], d = u[0] * n[1] - u[1] * n[0], b = (Y[0] * n[1] - Y[1] * n[0]) / d; return { b, hat: [b * u[0], b * u[1]] }; };
export const dist = p => Math.hypot(Y[0] - p[0], Y[1] - p[1]);
export const mount = simple({
  labels: { rank: { vi: 'X hạng cột đầy đủ', en: 'X has full column rank' }, orth: { vi: 'Phần dư ⊥ X', en: 'Residual ⊥ X' } },
  init: { th: 0.5, tilt: 0 }, broken: { orth: { tilt: -0.6 } },
  sliders: [['th', { vi: 'Góc của x', en: 'Angle of x' }, s => L(`góc ${num(s.th * 180 / Math.PI, 0)}°`, `angle ${num(s.th * 180 / Math.PI, 0)}°`), 0, 1.4, 0.05]],
  say(s) {
    const p = proj(s.th, s.tilt), q = proj(s.th);
    return [`β* = ${s.k === 'rank' ? '?' : num(p.b)}. |y − ŷ| = ${num(dist(p.hat))}. ${L('Khoảng cách nhỏ nhất', 'Smallest distance')}: ${num(dist(q.hat))}.`,
      s.k === 'rank' ? L('Hai cột trùng nhau: chỉ tổng β₁ + β₂ được xác định. Điểm dự báo ŷ vẫn duy nhất.', 'The two columns coincide: only the sum β₁ + β₂ is determined. The fitted point ŷ is still unique.') : s.tilt ? L('Đường thả xuống bị nghiêng. Điểm tới vẫn nằm trên S nhưng xa y hơn chân đường vuông góc.', 'The line down to S is tilted. It still lands on S but farther from y than the foot of the perpendicular.') : L('Đường vuông góc là đường ngắn nhất từ y tới S. Đổi góc của x để thấy ŷ trượt theo.', 'The perpendicular is the shortest line from y to S. Change the angle of x and watch ŷ slide.'),
      [[!s.tilt, L('ŷ là điểm của S gần y nhất', 'ŷ is the point of S closest to y'), L('Có điểm của S gần y hơn', 'Some point of S is closer to y')], [s.k !== 'rank', L('β* duy nhất', 'β* is unique'), L('Vô số β*', 'Infinitely many β*')]]];
  },
  plots: [[{ vi: 'y, không gian S và ŷ', en: 'y, the space S and ŷ' }, (s, F) => {
    const P = F({ x: [-1, 4], y: [-0.6, 3.4], sx: 1, sy: 1 }), p = proj(s.th, s.tilt), q = proj(s.th); P.line('faint', -2 * Math.cos(s.th), -2 * Math.sin(s.th), 6 * Math.cos(s.th), 6 * Math.sin(s.th));
    if (s.tilt) P.line('dash', ...Y, ...q.hat); P.line(s.tilt ? 'main red' : 'main', ...Y, ...p.hat); P.arrow('main', 0, 0, ...Y); P.dot('dot', ...Y); P.text('m', ...Y, 'y', { dx: 8 }); P.dot(s.tilt ? 'dot red' : 'dot', ...p.hat); P.text('m', ...p.hat, 'ŷ', { dx: 8, dy: 14 });
  }], [{ vi: 'Tổng bình phương phần dư, hoặc tập nghiệm β', en: 'Sum of squared residuals, or the set of solutions β' }, (s, F) => {
    const q = proj(s.th); if (s.k === 'rank') { const P = F({ x: [-1, 4], y: [-1, 4], sx: 1, sy: 1, xl: 'β₁', yl: 'β₂' }); P.line('main red', -1, q.b + 1, 4, q.b - 4); return; }
    const P = F({ x: [0, 4], y: [0, 9], sx: 1, sy: 3, xl: 'b' }), ssr = b => (Y[0] - b * Math.cos(s.th)) ** 2 + (Y[1] - b * Math.sin(s.th)) ** 2, p = proj(s.th, s.tilt); P.curve('main', range(0, 4, 120).map(b => [b, ssr(b)]).filter(v => v[1] <= 9)); P.dot(s.tilt ? 'dot red' : 'dot', p.b, ssr(p.b));
  }]],
});
