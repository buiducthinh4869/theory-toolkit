import { allCards } from './core/cards.js';
import { bi, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { boxCell, both, fail } from './core/parts.js';
import { draw } from './core/drawings.js';
import { L } from './core/i18n.js';
import { mountViz } from './core/viz.js';
import { isDue } from './core/leitner.js';
import { all, sync, today } from './core/progress.js';

const root = document.getElementById('page');
const picture = (name, big) => { const f = h('div', { cls: 'pic' }); f.innerHTML = draw(name, big); return f; };   // hình là chuỗi cố định trong drawings.js

// Thẻ hôm nay: thẻ đã học đến hạn lâu nhất. Không có thì một thẻ đã mở bất kỳ. Người mới: đổi theo ngày.
export function pickToday(ready, recs, day, rnd = Math.random) {
  const seen = ready.filter(c => recs[`card/${c.id}`]?.box);
  const due = seen.filter(c => isDue(recs[`card/${c.id}`], day)).sort((a, b) => recs[`card/${a.id}`].next_due.localeCompare(recs[`card/${b.id}`].next_due));
  if (due.length) return due[0];
  if (seen.length) return seen[Math.floor(rnd() * seen.length)];
  return ready[[...day].reduce((s, ch) => s * 31 + ch.charCodeAt(0), 7) % ready.length];
}

function side(ready, recs) {
  const n = ready.filter(c => isDue(recs[`card/${c.id}`], today())).length;
  return [h('h1', { cls: 'hook' }, both('Hiểu điều kiện là hiểu định lý', 'Understand the conditions, understand the theorem')),
    h('p', { cls: 'intro' }, both('Năm tầng kiến thức của một nhà kinh tế, từ nền toán tới năng lực nghiên cứu. Mỗi thẻ mở đầu bằng một câu hỏi kinh tế. Bạn phá từng điều kiện trong mô phỏng và xem kết luận hỏng ra sao.',
      'Five layers in the training of an economist, from mathematics to research craft. Each card opens with an economic question. Break one condition at a time in the simulation and see how the conclusion fails.')),
    h('p', { cls: 'stat' }, h('b', {}, String(n)), both('thẻ cần ôn hôm nay', n === 1 ? 'card to review today' : 'cards to review today')),
    h('a', { cls: 'button', href: 'review.html' }, both('Ôn tập', 'Review')),
    h('p', { cls: 'key' }, h('span', {}, both('Ô càng đậm màu, thẻ càng ở hộp ôn cao:', 'The darker the box, the higher its review box:')), h('span', { cls: 'scale', 'aria-hidden': 'true' }, ...[0, 1, 2, 3, 4, 5].map(b => boxCell(b))))];
}

function layerRow(l, recs) {
  const cards = l.modules.flatMap(m => m.cards), ready = cards.filter(c => c.ready), open = l.modules.filter(m => m.status === 'open').length;
  const ink = ready.reduce((s, c) => s + (recs[`card/${c.id}`]?.box ?? 0), 0) / (5 * Math.max(1, ready.length));
  return h('li', { 'data-hue': l.n }, h('a', { href: `layer.html?l=${l.n}`, tabindex: -1, 'aria-hidden': 'true' }, picture(l.drawing)), h('div', {},
    h('a', { cls: 't', href: `layer.html?l=${l.n}` }, `${l.n}. `, bi(l.title)), h('p', {}, bi(l.desc)),
    ready.length > 0 && h('div', { cls: 'bar', role: 'img', 'aria-label': L(`Tiến độ ôn ${Math.round(ink * 100)}%`, `Review progress ${Math.round(ink * 100)}%`) }, h('i', { style: `width:${ink * 100}%` })),
    h('p', { cls: 'meta' }, ready.length ? both(`${l.modules.length} module, ${ready.length} thẻ đã viết`, `${l.modules.length} modules, ${ready.length} cards written`)
      : both(`${l.modules.length} module, đang lên kế hoạch`, `${l.modules.length} modules, planned`))));
}

(async () => {
  const { index } = await initShell();
  if (!index) throw new Error(L('Không tải được data/index.json.', 'data/index.json could not be loaded.'));
  const ready = allCards(index).filter(c => c.ready), first = all(), card = pickToday(ready, first, today());
  const left = h('section', { cls: 'side' }, ...side(ready, first)), list = h('ul', { cls: 'tl' }, ...index.layers.map(l => layerRow(l, first)));
  const box = h('div', { id: 'viz' });
  root.className = 'home-page';
  root.replaceChildren(h('div', { cls: 'grid' }, left, h('div', {},
    h('div', { cls: 'vh' }, h('h2', {}, both('Thẻ hôm nay: ', "Today's card: "), bi(card.title)), h('a', { href: `card.html?id=${card.id}` }, both('Mở thẻ', 'Open the card'))),
    h('p', { cls: 'lede' }, bi(card.hook)), box,
    h('div', { cls: 'shead' }, h('h2', {}, both('Năm tầng', 'Five layers')), h('span', {}, both('Đọc từ nền lên', 'Read from the base up'))), list)));
  await mountViz(card.viz, box);
  if (await sync().catch(() => 'off') === 'ok') { const recs = all(); left.replaceChildren(...side(ready, recs)); list.replaceChildren(...index.layers.map(l => layerRow(l, recs))); }
})().catch(fail(root));
