import { loadCard } from './core/cards.js';
import { h, inline } from './core/render.js';
import { initTheme } from './core/theme.js';
import { exerciseView } from './core/exercise.js';
import { hintsOf, noteHints, sync } from './core/progress.js';

const root = document.getElementById('page');
initTheme(document.getElementById('theme'));

async function main() {
  const id = new URLSearchParams(location.search).get('id');
  const card = await loadCard(id);
  document.title = `Bài tập: ${card.title}`;
  const best = hintsOf(id);
  root.replaceChildren(
    h('header', { cls: 'opening' }, h('h1', { cls: 'title' }, 'Bài tập: ', ...inline(card.title)),
      h('p', { cls: 'intuition' }, 'Tự làm trước. Mỗi bài có ba gợi ý, lời giải mở sau cùng. ', h('a', { href: `card.html?id=${id}` }, 'Xem lại thẻ'))),
    h('div', { cls: 'column' }, ...card.exercises.map((e, i) => exerciseView(e, i + 1, {
      best: best[i + 1] ?? 0,
      onHint(used) { noteHints(id, i + 1, used); sync().catch(() => {}); },   // lỗi mạng: bản trên máy vẫn giữ
    }))));
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
main().catch(e => { console.error(e); root.replaceChildren(h('p', { cls: 'page-message' }, e.message)); });
