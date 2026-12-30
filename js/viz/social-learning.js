// Sự thật là H. Trái: niềm tin công khai trong một lần chạy. Phải: xác suất chọn sai của người thứ t. Nhị phân: tính đúng bằng chuỗi Markov. Tín hiệu không bị chặn: trung bình qua 3000 lần chạy của xác suất sai (1 − π)² khi biết niềm tin công khai π.
import { L, num, range } from '../core/vizkit.js';
import { simple, rng } from '../core/simple.js';

export const CONDITIONS = ['bounded', 'actions'];
export const N = 100;
// Nhị phân. d: tín hiệu tốt trừ tín hiệu xấu mà mọi người biết. stop: thác bắt đầu ở |d| = 2; nếu thấy tín hiệu thì d không dừng
export const wrong = (q, seen) => {
  let P = new Map([[0, 1]]); const out = [];
  for (let t = 1; t <= N; t++) { const n = new Map(), add = (d, p) => n.set(d, (n.get(d) || 0) + p); let e = 0;
    for (const [d, p] of P) { e += Math.abs(d) < 2 ? p * (1 - q) : d < 0 ? p : 0; if (!seen && Math.abs(d) >= 2) add(d, p); else { add(d + 1, p * q); add(d - 1, p * (1 - q)); } }
    out.push([t, e]); P = n; }
  return out;
};
export const limit = q => (1 - q) ** 2 / (q * q + (1 - q) ** 2);
export const belief = (d, q) => 1 / (1 + ((1 - q) / q) ** d);
export const pathBinary = (q, seed, seen) => { const r = rng(seed); let d = 0; const out = [[1, 0.5]]; for (let t = 1; t < N; t++) { const up = r() < q; if (seen || Math.abs(d) < 2) d += up ? 1 : -1; out.push([t + 1, belief(d, q)]); } return out; };
// Không bị chặn: mật độ của niềm tin riêng là 2p khi H. Trả về niềm tin công khai và hành động
export const nextBelief = (pi, a) => (a ? (2 - pi) / (3 - 2 * pi) : pi / (1 + 2 * pi));
export const pathOpen = seed => { const r = rng(seed); let pi = 0.5; const out = []; for (let t = 1; t <= N; t++) { const a = Math.sqrt(r()) >= 1 - pi; out.push([t, pi, a]); pi = nextBelief(pi, a); } return out; };
let memo; export const wrongOpen = () => (memo ??= (() => { const e = Array(N).fill(0), R = 3000; for (let k = 1; k <= R; k++) pathOpen(1000 + 7919 * k).forEach(([, pi], i) => { e[i] += (1 - pi) ** 2 / R; }); return e.map((x, i) => [i + 1, x]); })());

export const mount = simple({
  labels: { bounded: { vi: 'Sức mạnh tín hiệu bị chặn', en: 'Bounded signal strength' }, actions: { vi: 'Chỉ thấy hành động', en: 'Only actions are seen' } },
  init: { q: 0.6, r: 5 }, broken: { bounded: {}, actions: {} },
  sliders: [['q', { vi: 'Độ chính xác của tín hiệu', en: 'Signal precision' }, s => `q = ${num(s.q, 2)}`, 0.55, 0.9, 0.05, s => s.k === 'bounded'], ['r', { vi: 'Lần chạy', en: 'Run' }, s => L(`Lần chạy ${s.r}`, `Run ${s.r}`), 1, 30, 1]],
  say(s) {
    const open = s.k === 'bounded', seen = s.k === 'actions', e = open ? wrongOpen() : wrong(s.q, seen), path = open ? pathOpen(s.r) : pathBinary(s.q, s.r, seen), last = path[N - 1][1], from = !s.k ? path.findIndex(p => Math.abs(p[1] - last) < 1e-12) + 1 : 0, dead = !s.k && (last > s.q + 1e-9 || last < 1 - s.q - 1e-9);
    return [L(`Sự thật là H. Người thứ 1 sai với xác suất ${num(e[0][1], 2)}, người thứ 100 là ${num(e[N - 1][1], 3)}. Trong lần chạy này, niềm tin công khai trước người thứ 100 là ${num(last, 3)}.`, `The truth is H. Person 1 errs with probability ${num(e[0][1], 2)}, person 100 with ${num(e[N - 1][1], 3)}. In this run the public belief before person 100 is ${num(last, 3)}.`),
      open ? L('Đôi khi có người nắm bằng chứng mạnh hơn cả đám đông và đi ngược lại, nên hành động luôn mang thông tin. Học chậm, nhưng không dừng.', 'Now and then someone holds evidence stronger than the crowd and goes the other way, so actions always carry information. Learning is slow but never stops.')
        : seen ? L('Mọi tín hiệu được cộng dồn. Niềm tin công khai đi theo luật số lớn về sự thật.', 'All signals add up. The public belief follows the law of large numbers to the truth.')
          : dead ? L(`Từ người thứ ${from}, ai cũng làm như nhau dù thấy tín hiệu gì, và niềm tin đứng yên. ${last < 0.5 ? 'Lần này cả đám đông sai.' : 'Lần này đám đông đúng.'} Đổi lần chạy để thấy trường hợp khác.`, `From person ${from} on everyone does the same whatever they see, and the belief is frozen. ${last < 0.5 ? 'This time the whole crowd is wrong.' : 'This time the crowd is right.'} Change the run to see other cases.`) : L('Trong lần chạy này thác chưa bắt đầu.', 'In this run no cascade has started yet.'),
      [[!s.k, L('Thác bắt đầu với xác suất 1, rồi hành động ngừng mang thông tin', 'A cascade starts with probability 1, and actions stop carrying information'), L('Không có thác: người sau luôn học thêm được', 'No cascade: followers keep learning')], [!s.k, L(`Xác suất sai dừng ở ${num(limit(s.q), 3)}`, `The probability of error stops at ${num(limit(s.q), 3)}`), L('Xác suất sai giảm dần về 0', 'The probability of error goes down to 0')]]];
  },
  plots: [[{ vi: 'Niềm tin công khai trong một lần chạy', en: 'Public belief in one run' }, (s, F) => {
    const P = F({ x: [0, N], y: [0, 1.02], sx: 25, sy: 0.25, xl: L('người', 'person') }), open = s.k === 'bounded', path = open ? pathOpen(s.r) : pathBinary(s.q, s.r, s.k === 'actions');
    if (!s.k) for (const c of [s.q, 1 - s.q]) P.line('dash', 0, c, N, c);
    P.curve(s.k ? 'main red' : 'main', path.flatMap(([t, b], i) => (i ? [[t, path[i - 1][1]], [t, b]] : [[t, b]])));
    if (!s.k) P.text('', 99, s.q, L('trên: thác lên', 'above: up cascade'), { anchor: 'end', dy: 16 });
  }], [{ vi: 'Xác suất chọn sai của người thứ t', en: 'Probability that person t errs' }, (s, F) => {
    const top = s.k === 'bounded' ? 0.4 : Math.max(0.2, 1.15 * (1 - s.q)), P = F({ x: [0, N], y: [0, top], sx: 25, sy: 0.1, xl: L('người', 'person') });
    if (s.k === 'bounded') P.curve('main red', wrongOpen()); else { P.line('dash', 0, limit(s.q), N, limit(s.q)); P.curve(s.k ? 'faint' : 'main', wrong(s.q, false)); if (s.k) { P.curve('main red', wrong(s.q, true)); P.text('', 98, limit(s.q), L('nét mảnh: chỉ thấy hành động', 'thin: only actions seen'), { anchor: 'end', dy: 18 }); } }
  }]],
});
