import { allCards, loadCitations, loadSources, safeUrl } from './core/cards.js';
import { bi, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { both, fail, opening } from './core/parts.js';
import { UI } from './core/i18n.js';

const root = document.getElementById('page');
(async () => {
  const [{ index }, sources, cites] = await Promise.all([initShell(), loadSources(), loadCitations()]);
  const cards = Object.fromEntries((index ? allCards(index) : []).map(c => [c.id, c])), ok = cites.filter(c => c.status === 'verified').length;
  const where = c => [c.section && (/^\d/.test(c.section) ? `§${c.section}` : c.section), c.result, c.printed_page != null ? `p. ${c.printed_page}` : c.pdf_page != null && `PDF p. ${c.pdf_page}`].filter(Boolean).join(', ');
  const used = s => cites.filter(c => c.source_id === s.id);
  const row = s => h('section', { cls: 'part' }, h('div', { cls: 'rail' }, h('h2', { cls: 'who' }, s.author)), h('div', { cls: 'body' },
    h('h3', {}, safeUrl(s.url) ? h('a', { href: s.url, rel: 'noopener' }, s.title) : s.title),
    h('p', { cls: 'meta' }, bi(s.type), s.year ? `, ${s.year}` : "", !safeUrl(s.url) && both('. Chỉ trích dẫn, không có link mở', '. Citation only, no open link')),
    used(s).length > 0 && h('ul', { cls: 'srcs' }, ...used(s).map(c => h('li', {}, h('a', { href: `card.html?id=${c.card}#sources` }, bi(cards[c.card]?.title ?? c.card)), where(c) && `: ${where(c)}`, h('span', { cls: c.status === 'verified' ? 's' : 's chk' }, bi(c.status === 'verified' ? UI.verified : UI.toCheck))))),
    s.chapters.some(c => c.ch) && h('details', {}, h('summary', {}, both('Các chương liên quan', 'Related chapters')), h('ul', { cls: 'chapters' }, ...s.chapters.map(c => h('li', {},
      index?.reading.some(r => s.id === 'acemoglu-2007' && String(r.ch) === c.ch) ? h('a', { href: `reading.html?ch=${c.ch}` }, both(`Chương ${c.ch}. `, `Chapter ${c.ch}. `), c.title) : h('span', {}, c.ch && both(`Chương ${c.ch}. `, `Chapter ${c.ch}. `), c.title)))))));
  const group = (title, note, list) => list.length > 0 && [h('div', { cls: 'shead' }, h('h2', {}, title), h('span', {}, note)), ...list.map(row)];
  root.replaceChildren(...[opening({ vi: 'Nguồn tài liệu', en: 'Sources' }, h('p', { cls: 'lede plain' }, both(`Trang chỉ dẫn link, repo không chứa file sách. ${ok}/${cites.length} trích dẫn đã đối chiếu: kết quả được tìm thấy ở đúng trang ghi. Chữ đỏ là trích dẫn chưa đối chiếu.`, `This site only links to sources. The repository contains no book files. ${ok} of ${cites.length} citations are verified: the result was found on the stated page. Red marks a citation that has not been checked.`))),
    ...(group(both('Đang được trích dẫn', 'Cited by a card'), both(`${sources.filter(s => used(s).length).length} nguồn`, `${sources.filter(s => used(s).length).length} sources`), sources.filter(s => used(s).length)) || []),
    ...(group(both('Đọc thêm và dùng cho các thẻ sắp viết', 'Further reading and sources for planned cards'), '', sources.filter(s => !used(s).length)) || [])]);
})().catch(fail(root));
