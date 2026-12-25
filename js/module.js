import { allCards, findModule, loadPapers, moduleHue, safeUrl } from './core/cards.js';
import { bi, biRich, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { both, crumb, fail, part, setTitle } from './core/parts.js';
import { levels, wire } from './core/wires.js';
import { L } from './core/i18n.js';
import { isDue } from './core/leitner.js';
import { all, sync, today } from './core/progress.js';

const root = document.getElementById('page');

function node(c, rec, own, hue) {
  const box = rec?.box ?? 0;
  if (!c.ready) return h('div', { cls: 'node waiting', 'data-id': c.id }, h('b', {}, bi(c.title)), h('span', {}, both('Chưa có thẻ', 'Not written yet')));
  return h('a', { cls: `node box-${own ? box : 0}`, 'data-hue': hue, 'data-id': c.id, href: `card.html?id=${c.id}` }, h('b', {}, bi(c.title)),
    h('i', {}, !own ? both(`Module ${c.module}`, `Module ${c.module}`) : box ? both(`Hộp ${box}/5${isDue(rec, today()) ? ', đến hạn ôn' : ''}`, `Box ${box} of 5${isDue(rec, today()) ? ', due' : ''}`) : both('Chưa ôn lần nào', 'Not reviewed yet')));
}

(async () => {
  const id = new URLSearchParams(location.search).get('m') ?? '', [{ index }, papers] = await Promise.all([initShell(i => findModule(i, id)?.layer.n), loadPapers().catch(() => ({}))]);
  const found = index && findModule(index, id);
  if (!found) throw new Error(L('Không có module này. Dạng đúng: module.html?m=1.4', 'There is no such module. Correct form: module.html?m=1.4'));
  const { layer, module: m } = found, every = Object.fromEntries(allCards(index).map(c => [c.id, c]));
  root.dataset.hue = moduleHue(index, id);
  setTitle(m.title);
  const lv = levels(m.cards), max = Math.max(0, ...Object.values(lv)), nodes = m.cards.map(c => ({ ...c, level: lv[c.id] }));
  for (const [k, l] of Object.entries(lv)) if (l === 0) nodes.push({ id: k, level: 0, prereqs: [] });
  const map = h('ol', { id: 'map' }), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.id = 'wires'; svg.setAttribute('aria-hidden', 'true');
  const fill = () => {
    const recs = all();
    map.replaceChildren(...Array.from({ length: max + 1 }, (_, r) => r).filter(r => nodes.some(n => n.level === r)).map(r => h('li', { cls: 'tier' },
      h('div', { cls: 'tier-name' }, r ? both(`Bước ${r}`, `Step ${r}`) : both('Từ module khác', 'From other modules')),
      h('div', { cls: 'nodes' }, ...nodes.filter(n => n.level === r).map(n => node(every[n.id] ?? { ...n, title: n.id }, recs[`card/${n.id}`], r > 0, moduleHue(index, every[n.id]?.module ?? id)))))));
    wire(map, svg, nodes);
  };
  root.replaceChildren(crumb(h('a', { href: `layer.html?l=${layer.n}` }, both(`Tầng ${layer.n}, `, `Layer ${layer.n}, `), bi(layer.title)), h('span', {}, `Module ${m.id}`)),
    h('h1', { cls: 'title' }, bi(m.title)), h('p', { cls: 'lede' }, bi(m.desc)),
    m.cards.length > 0 && h('section', { cls: 'diagram' }, h('h2', {}, both('Học theo thứ tự nào', 'In which order to read')), h('p', { cls: 'small' }, both('Mũi tên đi từ thẻ nên học trước. Ô càng đậm màu, thẻ càng ở hộp ôn cao.', 'Arrows start at the card to read first. The darker the box, the higher its review box.')), h('div', { cls: 'map-wrap' }, svg, map)),
    part('cards', { vi: 'Các thẻ', en: 'Cards' }, null, m.cards.length ? h('ol', { cls: 'cl' }, ...m.cards.map(c => h('li', {}, c.ready ? h('a', { cls: 't', href: `card.html?id=${c.id}` }, bi(c.title)) : h('span', { cls: 't wait' }, bi(c.title)),
      h('p', {}, c.ready ? bi(c.hook) : both('Chưa có thẻ.', 'Not written yet.'))))) : h('p', {}, both('Module này chưa có thẻ.', 'This module has no cards yet.'))),
    ...(m.questions?.length ? [part('questions', { vi: 'Câu hỏi tổng kết', en: 'Summary questions' }, { vi: 'Tự trả lời trước khi mở.', en: 'Answer before opening.' },
      ...m.questions.map(q => h('details', {}, h('summary', {}, bi(q.ask)), biRich(q.answer))))] : []));
  const ready = m.cards.filter(c => c.ready).length, read = papers[id] ?? [];
  if (ready) root.append(part('practice', { vi: 'Luyện tập', en: 'Practice' }, null, h('p', {}, h('a', { href: `problems.html?m=${id}` }, both('Mọi bài tập của module này', 'All exercises of this module')), both(', lọc theo mức và rút được thành đề có đồng hồ.', ', filtered by level, and as a paper with a clock.'))));
  if (read.length) root.append(part('papers', { vi: 'Bài báo gốc', en: 'Original papers' }, { vi: 'Các bài mà thẻ của module dựa vào, theo năm.', en: 'The papers behind the cards of this module, by year.' },
    h('ul', { cls: 'papers' }, ...read.map(p => h('li', {}, h('span', {}, `${p.author} (${p.year ?? 'n.d.'}). `), h('a', { href: safeUrl(p.url), target: '_blank', rel: 'noopener' }, p.title),
      h('p', { cls: 'meta' }, both('Dùng ở: ', 'Used in: '), ...p.cards.flatMap((c, i) => [i ? ', ' : '', h('a', { href: `card.html?id=${c}` }, bi(every[c].title))])))))));
  fill();
  new ResizeObserver(() => wire(map, svg, nodes)).observe(map);
  document.fonts?.ready.then(() => wire(map, svg, nodes));
  if (await sync().catch(() => 'off') === 'ok') fill();
})().catch(fail(root));
