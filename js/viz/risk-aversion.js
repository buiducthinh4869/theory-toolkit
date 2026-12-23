// Hai người, canh bạc w ± h với xác suất bằng nhau. Mặc định: CRRA 2 và CRRA 1. Phá: CRRA 2 và CARA 1, hai hệ số cắt nhau tại x = 2.
import { L, num, range } from '../core/vizkit.js';
import { simple } from '../core/simple.js';

export const CONDITIONS = ['order'];
export const A = { u: () => x => 2 / x, v: k => x => (k ? 1 : 1 / x) };
// Phần bù rủi ro dạng đóng
export const premU = (w, h) => h * h / w;                                                      // u = −1/x
export const premV = (k, w, h) => (k ? Math.log(Math.cosh(h)) : w - Math.sqrt(w * w - h * h)); // −e^{−x} hoặc ln x
export const mount = simple({
  labels: { order: { vi: 'Aᵤ(x) ≥ Aᵥ(x) tại mọi x', en: 'Aᵤ(x) ≥ Aᵥ(x) at every x' } }, init: { w: 2, h: 0.8 }, broken: { order: { w: 4 } },
  sliders: [['w', { vi: 'Của cải w', en: 'Wealth w' }, s => `w = ${num(s.w, 1)}`, 1.2, 5, 0.1], ['h', { vi: 'Số tiền được mất h', en: 'Stake h' }, s => L(`Được hoặc mất ${num(s.h, 1)}`, `Win or lose ${num(s.h, 1)}`), 0.1, 1, 0.1]],
  say(s) {
    const a = premU(s.w, s.h), b = premV(s.k, s.w, s.h);
    return [L(`Phần bù rủi ro: người u ${num(a, 3)}, người v ${num(b, 3)}.`, `Risk premium: person u ${num(a, 3)}, person v ${num(b, 3)}.`),
      s.k ? L('Hệ số của u giảm theo của cải, của v thì không đổi, và chúng cắt nhau tại x = 2. Với của cải thấp u sợ rủi ro hơn; với của cải cao thì v. Không thể nói ai ngại rủi ro hơn nếu chưa biết canh bạc.', 'The coefficient of u falls with wealth while that of v is constant, and they cross at x = 2. At low wealth u is more averse; at high wealth v is. Without knowing the gamble one cannot say who is more risk averse.') : L('Hệ số của u nằm trên hệ số của v ở mọi nơi, nên u trả nhiều hơn để tránh mọi canh bạc. Cả hai phần bù giảm khi của cải tăng vì cả hai hệ số giảm.', 'The coefficient of u lies above that of v everywhere, so u pays more to avoid every gamble. Both premia fall with wealth because both coefficients do.'),
      [[a >= b, L('Ở canh bạc này: πᵤ ≥ πᵥ', 'For this gamble: πᵤ ≥ πᵥ'), L('Ở canh bạc này: πᵤ < πᵥ', 'For this gamble: πᵤ < πᵥ')], [!s.k, L('u ngại rủi ro hơn v với mọi canh bạc', 'u is more risk averse than v for every gamble'), L('Không ai ngại rủi ro hơn với mọi canh bạc', 'Neither is more risk averse for every gamble')]]];
  },
  plots: [[{ vi: 'Hệ số ngại rủi ro tuyệt đối (vùng tô: các giá trị của canh bạc)', en: 'Absolute risk aversion (shaded: range of the gamble)' }, (s, F) => {
    const P = F({ x: [0, 6.2], y: [0, 4], sx: 1, sy: 1, xl: 'x', yl: 'A' }), X = range(0.3, 6.2, 240), v = A.v(s.k);
    P.poly([[s.w - s.h, 0], [s.w - s.h, 4], [s.w + s.h, 4], [s.w + s.h, 0]]); P.curve('main', X.map(x => [x, 2 / x])); P.curve(s.k ? 'main red' : 'dash', X.map(x => [x, v(x)]));
    P.text('', 0.75, 2.7, 'u', { dx: 8 }); P.text('', 6, v(6), 'v', { dy: s.k ? -8 : 16, anchor: 'end' }); if (s.k) P.dot('hole', 2, 1, 5);
  }], [{ vi: 'Phần bù rủi ro theo của cải', en: 'Risk premium against wealth' }, (s, F) => {
    const lo = s.h + 0.02, top = 0.9, P = F({ x: [0, 6.2], y: [0, top], sx: 1, sy: 0.2, xl: 'w', yl: 'π' }), X = range(lo, 6.2, 240);
    P.curve('main', X.map(w => [w, premU(w, s.h)])); P.curve(s.k ? 'main red' : 'dash', X.map(w => [w, premV(s.k, w, s.h)])); P.dot('dot', s.w, premU(s.w, s.h), 5); P.dot(s.k ? 'dot red' : 'hole', s.w, premV(s.k, s.w, s.h), 5);
  }]],
});
