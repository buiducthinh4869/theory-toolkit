import { h, rich } from './render.js';

// Một bài tập: mở lần lượt từng gợi ý, rồi mới mở được lời giải.
export function exerciseView(ex, number, { best = 0, onHint } = {}) {
  const hints = ex.hints ?? [];
  const shown = h('div', { 'aria-live': 'polite' });
  const count = h('span', {});
  const btn = h('button', { type: 'button' });
  let used = 0, solved = false;

  const sync = () => {
    btn.textContent = used < hints.length ? `Mở gợi ý ${used + 1}` : 'Mở lời giải';
    btn.hidden = solved || (used === hints.length && !ex.solution);
    count.textContent = `Đã dùng ${used}/${hints.length} gợi ý${solved ? ', đã xem lời giải' : used === hints.length && !ex.solution ? '. Thẻ này chưa có lời giải' : ''}${best > used ? `. Lần trước dùng ${best}` : ''}`;
  };
  btn.addEventListener('click', () => {
    if (used < hints.length) {
      shown.append(h('div', { cls: 'hint' }, h('b', {}, `Gợi ý ${used + 1}`), rich(hints[used])));
      used += 1;
      onHint?.(used);
    } else {
      shown.append(h('div', { cls: 'hint' }, h('b', {}, 'Lời giải'), rich(ex.solution)));
      solved = true;
    }
    sync();
  });
  sync();
  return h('article', { cls: 'exercise', id: `bai-${number}` },
    h('h2', {}, `Bài ${number}, mức ${ex.level}`), rich(ex.prompt), shown,
    h('div', { cls: 'hint-bar' }, btn, count));
}
