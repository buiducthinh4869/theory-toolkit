// Ngân hàng bài tập: lọc theo module và mức, rồi rút ngẫu nhiên thành một đề có đồng hồ (exam.html?mix=...).
import { allCards, loadExercises, moduleHue } from './core/cards.js';
import { bi, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { both, fail, opening } from './core/parts.js';
import { L, UI, onLang } from './core/i18n.js';
import { hintsOf } from './core/progress.js';
import { MINUTES, pickSet } from './core/score.js';

const root = document.getElementById('page'), STEP = 30, LEVEL_HUE = { 1: 3, 2: 4, 3: 5 };
(async () => {
  const [{ index }, list] = await Promise.all([initShell(), loadExercises()]);
  const cards = Object.fromEntries(allCards(index).map(c => [c.id, c])), q = new URLSearchParams(location.search);
  const layers = index.layers.map(l => ({ ...l, modules: l.modules.filter(m => m.cards.some(c => c.ready)) })).filter(l => l.modules.length);
  const known = new Set(layers.flatMap(l => [String(l.n), ...l.modules.map(m => m.id)]));
  const state = { m: known.has(q.get('m')) ? q.get('m') : '', level: new Set([1, 2, 3].filter(x => (q.get('level') ?? '123').includes(x))), n: 4, shown: STEP };
  const hit = e => { const c = cards[e.card]; return c && state.level.has(e.level) && (!state.m || c.module === state.m || String(c.layer) === state.m); };

  const where = h('select', { id: 'f-m', onchange: e => { state.m = e.target.value; change(); } }), size = h('select', { id: 'f-n', onchange: e => { state.n = Number(e.target.value); } });
  const options = () => {
    where.replaceChildren(h('option', { value: '' }, L('Mọi module', 'All modules')), ...layers.map(l => h('optgroup', { label: L(`Tầng ${l.n}, ${l.title.vi}`, `Layer ${l.n}, ${l.title.en}`) },
      h('option', { value: l.n }, L(`Cả tầng ${l.n}`, `All of layer ${l.n}`)), ...l.modules.map(m => h('option', { value: m.id }, `${m.id} ${L(m.title.vi, m.title.en)}`)))));
    size.replaceChildren(...[2, 3, 4, 5, 6, 8].map(n => h('option', { value: n }, L(`${n} bài`, `${n} problems`))));
    where.value = state.m; size.value = state.n;
  };
  options(); onLang(options);
  const levels = [1, 2, 3].map(v => h('button', { type: 'button', cls: 'level', 'data-hue': LEVEL_HUE[v], onclick: () => { if (state.level.has(v)) state.level.delete(v); else state.level.add(v); change(); } }, bi(UI.level[v])));

  const count = h('p', { cls: 'meta', role: 'status' }), bank = h('ol', { cls: 'bank' }), more = h('button', { type: 'button', onclick: () => { state.shown += STEP; draw(); } }, both('Xem thêm', 'Show more'));
  const go = h('button', { type: 'button', cls: 'solid', onclick: () => { location.href = `exam.html?mix=${pickSet(list.filter(hit), state.n).map(e => `${e.card}.${e.n}`).join(',')}`; } }, both('Rút thành đề', 'Draw a paper'));
  const row = e => { const c = cards[e.card], tried = hintsOf(e.card)[e.n];
    return h('li', { 'data-hue': moduleHue(index, c.module) }, h('p', { cls: 'meta' }, h('span', { cls: 'level', 'data-hue': LEVEL_HUE[e.level] }, bi(UI.level[e.level])), h('span', {}, `${c.module} `, bi(c.title)), tried && both(`đã mở ${tried} gợi ý`, `${tried} hints used`)),
      h('a', { cls: 't', href: `exercise.html?id=${e.card}#bai-${e.n}` }, bi(e.lead))); };
  function draw() {
    const all = list.filter(hit), time = all.length ? all.reduce((s, e) => s + MINUTES[e.level], 0) / all.length : 0;
    count.replaceChildren(all.length ? both(`${all.length} bài. Một đề ${Math.min(state.n, all.length)} bài như vậy mất chừng ${Math.round(Math.min(state.n, all.length) * time / 5) * 5} phút.`, `${all.length} problems. A paper with ${Math.min(state.n, all.length)} of them takes about ${Math.round(Math.min(state.n, all.length) * time / 5) * 5} minutes.`)
      : both('Không có bài nào khớp. Chọn thêm mức hoặc module khác.', 'Nothing matches. Add a level or choose another module.'));
    bank.replaceChildren(...all.slice(0, state.shown).map(row));
    more.hidden = all.length <= state.shown; go.disabled = !all.length;
    levels.forEach((b, i) => b.setAttribute('aria-pressed', String(state.level.has(i + 1))));
  }
  function change() {
    state.shown = STEP;
    const p = new URLSearchParams(); if (state.m) p.set('m', state.m); if (state.level.size < 3) p.set('level', [...state.level].sort().join(''));
    history.replaceState(null, '', p.size ? `?${p}` : location.pathname);
    draw();
  }
  size.addEventListener('change', draw);
  draw();
  root.replaceChildren(opening({ vi: 'Ngân hàng bài tập', en: 'Problem bank' }, h('p', { cls: 'lede plain' }, both('Bài tập của mọi thẻ, lọc theo module và mức. Rút ngẫu nhiên thành một đề có đồng hồ khi cần luyện.', 'The exercises of every card, filtered by module and level. Draw a random paper with a clock when you want to practise.'))),
    h('div', { cls: 'filters' }, h('label', { for: 'f-m' }, both('Module', 'Module'), where), h('div', { role: 'group', 'aria-label': 'Mức, level' }, ...levels), h('span', { cls: 'draw' }, h('label', { for: 'f-n', cls: 'sr' }, both('Số bài', 'Number of problems')), size, go)),
    count, bank, more);
})().catch(fail(root));
