// Khung ngắn cho mô phỏng: khai báo trạng thái, slider, đồ thị và câu kết luận. Vẽ và nút điều kiện do vizkit.js lo.
import { frame, shell } from './vizkit.js';

// spec: labels, init, broken {điều kiện: trạng thái ghi đè}, sliders [[khóa, tên, nhãn(s), min, max, bước, ẩn?(s)]], say(s) → [số liệu, lời, kết luận], plots [[tiêu đề, vẽ(s, khung)]]
export const simple = ({ labels, init, broken = {}, sliders = [], say, plots }) => (container, { onConditionChange } = {}) => {
  const s = { ...init, k: null };
  const ui = shell(container, { labels, onConditionChange, change(k) { Object.assign(s, init, k ? broken[k] : null, { k }); ui.draw(); } });
  for (const [key, name, text, min, max, step, hidden] of sliders) ui.slider({ id: key, name, text: () => text(s), get: () => s[key], set: v => { s[key] = v; }, bounds: () => [min, max, step], hidden: hidden && (() => hidden(s)) });
  ui.onDraw(() => { const [a, b, rows] = say(s); ui.text(a, b); ui.conclude(rows); });
  for (const [title, paint] of plots) ui.plot(ui.column(), title, [270, 330], (g, w, H) => paint(s, o => frame(g, w, H, o)));
  ui.start();
  return { setCondition: ui.setCondition, destroy: ui.destroy };
};
// Số ngẫu nhiên có hạt giống, để mô phỏng và test cho cùng kết quả
export const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
