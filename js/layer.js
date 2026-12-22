import { moduleHue } from './core/cards.js';
import { bi, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { boxCell, both, fail, setTitle } from './core/parts.js';
import { draw } from './core/drawings.js';
import { L } from './core/i18n.js';
import { all, sync } from './core/progress.js';

const root = document.getElementById('page');
const picture = (name, big) => { const f = h('div', { cls: 'pic' }); f.innerHTML = draw(name, big); return f; };

function row(m, titles, recs, hue) {
  const ready = m.cards.filter(c => c.ready), open = m.status === 'open';
  const box = ready.reduce((s, c) => s + (recs[`card/${c.id}`]?.box ?? 0), 0) / Math.max(1, ready.length);
  const name = [h('i', {}, m.id), ' ', bi(m.title)];
  return h('li', { cls: open ? null : 'wait', 'data-hue': hue }, picture(m.drawing), h('div', {},
    open ? h('a', { cls: 't', href: `module.html?m=${m.id}` }, ...name) : h('span', { cls: 't' }, ...name), h('p', {}, bi(m.desc)),
    h('p', { cls: 'meta' }, open ? both(`${ready.length}/${m.cards.length} thẻ đã viết`, `${ready.length} of ${m.cards.length} cards written`) : both('Đang lên kế hoạch', 'Planned'),
      m.prereqs.length > 0 && both(`. Cần trước: ${m.prereqs.map(p => `${p} ${titles[p]?.vi ?? ''}`.trim()).join(', ')}`, `. Prerequisites: ${m.prereqs.map(p => `${p} ${titles[p]?.en ?? ''}`.trim()).join(', ')}`))),
    open ? boxCell(box, L(`Hộp ôn trung bình ${box.toFixed(1)}/5`, `Average review box ${box.toFixed(1)} of 5`)) : h('span', { cls: 'box none', 'aria-hidden': 'true' }));
}

(async () => {
  const n = Number(new URLSearchParams(location.search).get('l') ?? 1), { index } = await initShell(n);
  const layer = index?.layers.find(l => l.n === n);
  if (!layer) throw new Error(L('Không có tầng này. Dạng đúng: layer.html?l=1', 'There is no such layer. Correct form: layer.html?l=1'));
  setTitle(layer.title);
  const titles = Object.fromEntries(index.layers.flatMap(l => l.modules.map(m => [m.id, m.title]))), list = h('ul', { cls: 'ml' });
  const fill = () => { const recs = all(); list.replaceChildren(...layer.modules.map(m => row(m, titles, recs, moduleHue(index, m.id)))); };
  fill();
  root.replaceChildren(h('header', { cls: 'th', 'data-hue': n }, h('div', {}, h('p', { cls: 'num' }, both(`Tầng ${n}`, `Layer ${n}`)), h('h1', {}, bi(layer.title)), h('p', { cls: 'd' }, bi(layer.desc))), picture(layer.drawing, true)), list);
  if (await sync().catch(() => 'off') === 'ok') fill();
})().catch(fail(root));
