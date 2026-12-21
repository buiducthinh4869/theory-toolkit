// Công cụ cho dãy truy hồi x(t+1) = f(x(t)): quỹ đạo và biểu đồ mạng nhện (cobweb). Không có DOM khi import.

// n bước lặp từ x0. Dừng sớm nếu giá trị không còn hữu hạn.
export function orbit(f, x0, n) {
  const xs = [x0];
  for (let i = 0; i < n && Number.isFinite(xs[i]); i++) xs.push(f(xs[i]));
  return xs;
}

// Các đỉnh của đường mạng nhện: (x0, x0) → (x0, x1) → (x1, x1) → (x1, x2) → ...
export function cobwebPoints(xs) {
  const pts = [[xs[0], xs[0]]];
  for (let i = 0; i + 1 < xs.length; i++) pts.push([xs[i], xs[i + 1]], [xs[i + 1], xs[i + 1]]);
  return pts;
}

// Vẽ trên một khung của vizkit: đường chéo, đồ thị f, mạng nhện s bước đầu (s có thể lẻ để hoạt hình).
export function drawCobweb(P, f, xs, [lo, hi], { cls = 'main', steps = xs.length - 1, n = 160 } = {}) {
  P.line('dash', lo, lo, hi, hi);
  P.curve('faint', Array.from({ length: n + 1 }, (_, i) => { const x = lo + (hi - lo) * i / n; return [x, f(x)]; }).filter(p => Number.isFinite(p[1])));
  P.curve(cls, cobwebPoints(xs.slice(0, steps + 1)));
  P.dot('dot', xs[0], xs[0], 5);
}

// Đường thời gian t ↦ x(t).
export function drawPath(P, xs, cls = 'main') {
  P.curve(cls, xs.map((x, t) => [t, x]));
  xs.forEach((x, t) => P.dot(cls.includes('red') ? 'dot red' : 'dot', t, x, 3));
}

// Bước vạch lớn "đẹp" cho một khoảng độ dài d.
export const nice = d => { const p = 10 ** Math.floor(Math.log10(d / 4)), r = d / 4 / p; return p * (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10); };
