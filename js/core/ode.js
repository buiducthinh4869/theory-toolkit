// Dùng chung cho các mô phỏng hệ hai chiều: tích phân RK4, trường hướng, quỹ đạo.
export function path(F, p, dt, n, box = null) {
  let [x, y] = p; const o = [[x, y]];
  for (let i = 0; i < n; i++) {
    const a = F(x, y), b = F(x + dt / 2 * a[0], y + dt / 2 * a[1]), c = F(x + dt / 2 * b[0], y + dt / 2 * b[1]), d = F(x + dt * c[0], y + dt * c[1]);
    x += dt / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); y += dt / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y) || (box && (x < box[0] || x > box[1] || y < box[2] || y > box[3]))) break;
    o.push([x, y]);
  }
  return o;
}
// Trường hướng: đoạn ngắn cùng độ dài trên màn hình, chấm ở gốc.
export function field(P, F, X, Y, n = 11, cls = 'faint') {
  const hx = (X[1] - X[0]) / n, hy = (Y[1] - Y[0]) / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = X[0] + (i + 0.5) * hx, y = Y[0] + (j + 0.5) * hy, v = F(x, y), l = Math.hypot(v[0] / hx, v[1] / hy); if (l < 1e-9) continue;
    P.line(cls, x, y, x + 0.42 * v[0] / l, y + 0.42 * v[1] / l); P.dot('dot', x, y, 1.3);
  }
}
