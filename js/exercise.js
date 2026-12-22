import { allCards, loadCard, moduleHue } from './core/cards.js';
import { bi, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { both, fail, setTitle } from './core/parts.js';
import { exerciseView } from './core/exercise.js';
import { hintsOf, noteHints, sync } from './core/progress.js';

const root = document.getElementById('page');
(async () => {
  const id = new URLSearchParams(location.search).get('id');
  const [{ index }, card] = await Promise.all([initShell(i => allCards(i).find(c => c.id === id)?.layer), loadCard(id)]), best = hintsOf(id);
  document.querySelector('main').dataset.hue = moduleHue(index, card.module);
  setTitle({ vi: `Bài tập: ${card.title.vi}`, en: `Exercises: ${card.title.en}` });
  root.replaceChildren(h('h1', { cls: 'title' }, both('Bài tập: ', 'Exercises: '), bi(card.title)),
    h('p', { cls: 'lede plain' }, both('Tự làm trước. Mỗi lần bấm mở một gợi ý, lời giải mở sau cùng. ', 'Try first. Each click opens one hint. The solution comes last. '), h('a', { href: `card.html?id=${id}` }, both('Xem lại thẻ', 'Back to the card'))),
    h('div', { cls: 'column' }, ...card.exercises.map((e, i) => exerciseView(e, i + 1, { best: best[i + 1] ?? 0, onHint(used) { noteHints(id, i + 1, used); sync().catch(() => {}); } }))));
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
})().catch(fail(root));
