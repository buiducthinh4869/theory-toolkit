// Tìm thẻ, module và đề thi theo tên, thuật ngữ, câu hỏi mở đầu. Không phân biệt dấu và chữ hoa. Mở bằng nút Tìm, phím / hoặc Ctrl K.
import { allCards, loadTerms, moduleHue } from './cards.js';
import { L, t, UI } from './i18n.js';
import { bi, h } from './render.js';

export const fold = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[\\^_${}]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const both = o => fold(`${o?.vi ?? ''} ${o?.en ?? ''}`);

export function docsOf(index, terms = {}) {
  const cards = allCards(index).filter(c => c.ready).map(c => ({ href: `card.html?id=${c.id}`, title: c.title, note: c.hook, tag: c.module, hue: moduleHue(index, c.module),
    f: [both(c.title), fold(c.id), (terms[c.id]?.terms ?? []).map(both).join(' '), both(c.hook)] }));
  const mods = index.layers.flatMap(l => l.modules.filter(m => m.status === 'open').map(m => ({ href: `module.html?m=${m.id}`, title: m.title, note: m.desc, tag: `Module ${m.id}`, hue: moduleHue(index, m.id), f: [both(m.title), fold(m.id), '', both(m.desc)] })));
  const exams = (index.exams ?? []).map(e => ({ href: `exam.html?id=${e.id}`, title: e.title, note: e.intro, tag: UI.exams, hue: 5, f: [both(e.title), fold(e.id), 'de thi exam qualifying', both(e.intro)] }));
  return [...cards, ...mods, ...exams];
}
// Mỗi từ phải khớp ở đâu đó. Tên nặng nhất, rồi mã, thuật ngữ, câu hỏi. Khớp đầu từ nặng hơn khớp giữa từ.
const WEIGHT = [12, 9, 5, 2];
export function rank(query, docs, limit = 14) {
  const q = fold(query), words = q.split(' ').filter(Boolean);
  if (!words.length) return [];
  const score = d => {
    let s = d.f[0].startsWith(q) ? 8 : d.f[0].includes(q) && words.length > 1 ? 6 : 0;
    for (const w of words) {
      let best = 0;
      d.f.forEach((text, i) => { const at = ` ${text}`.indexOf(` ${w}`); best = Math.max(best, at >= 0 ? WEIGHT[i] * (` ${text} `.includes(` ${w} `) ? 1.3 : 1) : w.length > 2 && text.includes(w) ? WEIGHT[i] / 3 : 0); });
      if (!best) return 0;
      s += best;
    }
    return s - d.f[0].length / 200;
  };
  return docs.map(d => [score(d), d]).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, d]) => d);
}

let box = null;
function build(index) {
  let docs = docsOf(index), hits = [], at = 0;
  loadTerms().then(terms => { docs = docsOf(index, terms); draw(); }).catch(() => {});
  const input = h('input', { type: 'search', autocomplete: 'off', spellcheck: 'false', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'find-list', 'aria-autocomplete': 'list' });
  const list = h('ul', { id: 'find-list', role: 'listbox' }), info = h('p', { cls: 'find-info', role: 'status' });
  const mark = () => { [...list.children].forEach((li, i) => { li.setAttribute('aria-selected', String(i === at)); if (i === at) li.scrollIntoView({ block: 'nearest' }); }); if (hits.length) input.setAttribute('aria-activedescendant', `find-${at}`); else input.removeAttribute('aria-activedescendant'); };
  function draw() {
    hits = rank(input.value, docs); at = 0;
    list.replaceChildren(...hits.map((d, i) => h('li', { id: `find-${i}`, role: 'option', 'data-hue': d.hue }, h('a', { href: d.href, tabindex: -1 }, h('span', { cls: 'tag' }, bi(d.tag)), h('b', {}, bi(d.title)), h('span', { cls: 'q' }, bi(d.note))))));
    info.replaceChildren(input.value.trim() ? (hits.length ? '' : L('Không có thẻ nào khớp. Thử một từ ngắn hơn, tiếng Việt hoặc tiếng Anh.', 'No card matches. Try a shorter word, in Vietnamese or English.')) : L(`Tìm trong ${docs.length} mục, tiếng Việt có dấu hoặc không dấu, hoặc tiếng Anh.`, `Search ${docs.length} entries, in English or in Vietnamese, with or without diacritics.`));
    mark();
  }
  input.addEventListener('input', draw);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) { at = (at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; mark(); } }
    else if (e.key === 'Enter' && hits[at]) { e.preventDefault(); location.href = hits[at].href; }
  });
  const close = h('button', { type: 'button', cls: 'find-close', onclick: () => box.close() });
  box = h('dialog', { cls: 'find' }, h('div', { cls: 'find-head' }, input, close), info, list);
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => { input.value = ''; });
  box.open_ = () => { input.placeholder = L('Tên thẻ, định lý, thuật ngữ', 'Card, theorem or term'); input.setAttribute('aria-label', t(UI.find)); close.textContent = L('Đóng', 'Close'); draw(); box.showModal(); input.focus(); };
  document.body.append(box);
}
export function findButton(index) {
  if (!index) return null;
  const open = () => { if (!box) build(index); if (!box.open) box.open_(); };
  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) && document.activeElement.type !== 'range';
    if ((e.key === '/' && !typing && !e.ctrlKey && !e.metaKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); open(); }
  });
  const b = h('button', { type: 'button', cls: 'find-open', onclick: open, title: 'Ctrl K' });
  b.innerHTML = '<svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  b.append(bi(UI.find));
  return b;
}
