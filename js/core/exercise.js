import { bi, biRich, h } from './render.js';
import { both } from './parts.js';
import { UI } from './i18n.js';

// Một bài tập: mở lần lượt từng gợi ý, rồi mới mở được lời giải.
export function exerciseView(ex, number, { best = 0, onHint } = {}) {
  const hints = ex.hints, n = hints.length;
  const shown = h('div', { 'aria-live': 'polite' }), count = h('span', {}), btn = h('button', { type: 'button' });
  let used = 0, solved = false;

  const sync = () => {
    btn.replaceChildren(used < n ? both(`Mở gợi ý ${used + 1}`, `Show hint ${used + 1}`) : both('Mở lời giải', 'Show the solution'));
    btn.hidden = solved;
    count.replaceChildren(both(`Đã dùng ${used}/${n} gợi ý${solved ? ', đã xem lời giải' : ''}${best > used ? `. Lần trước dùng ${best}` : ''}`,
      `${used} of ${n} hints used${solved ? ', solution shown' : ''}${best > used ? `. Last time: ${best}` : ''}`));
  };
  btn.addEventListener('click', () => {
    if (used < n) {
      shown.append(h('div', { cls: 'hint' }, h('b', {}, both(`Gợi ý ${used + 1}`, `Hint ${used + 1}`)), biRich(hints[used])));
      used += 1;
      onHint?.(used);
    } else {
      shown.append(h('div', { cls: 'hint' }, h('b', {}, both('Lời giải', 'Solution')), biRich(ex.solution)));
      solved = true;
    }
    sync();
  });
  sync();
  return h('article', { cls: 'exercise', id: `bai-${number}` },
    h('h3', {}, both(`Bài ${number}`, `Exercise ${number}`), h('span', { cls: 'level', 'data-hue': { 1: 3, 2: 4, 3: 5 }[ex.level] }, bi(UI.level[ex.level]))), biRich(ex.prompt), shown,
    h('div', { cls: 'hint-bar' }, btn, count));
}
