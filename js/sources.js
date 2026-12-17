import { loadIndex, loadSources, safeUrl, TIERS } from './core/cards.js';
import { h } from './core/render.js';
import { initTheme } from './core/theme.js';

const root = document.getElementById('page');
initTheme(document.getElementById('theme'));
(async () => {
  const [sources, index] = await Promise.all([loadSources(), loadIndex().catch(() => ({ reading: [] }))]);
  const tiers = ts => ts.map(t => `tầng ${t}: ${TIERS[t]}`).join('; ');
  root.replaceChildren(
    h('header', { cls: 'opening' }, h('h1', { cls: 'title' }, 'Nguồn tài liệu'), h('p', { cls: 'intuition' }, 'Trang chỉ dẫn link. Repo không chứa file sách.')),
    ...sources.map(s => h('section', { cls: 'part' }, h('h2', {}, s.author),
      h('div', { cls: 'body' }, h('h3', {}, safeUrl(s.url) ? h('a', { href: s.url, rel: 'noopener' }, s.title) : s.title),
        h('p', { cls: 'meta' }, [s.type, s.year, safeUrl(s.url) ? null : 'chưa có link'].filter(Boolean).join(', ')),
        h('ul', { cls: 'chapters' }, ...s.chapters.map(c => h('li', {},
          index.reading.some(r => s.id === 'acemoglu-2007' && String(r.ch) === c.ch) ? h('a', { href: `reading.html?ch=${c.ch}` }, `Chương ${c.ch}. ${c.title}`) : `${c.ch ? `Chương ${c.ch}. ` : ''}${c.title}`,
          h('span', { cls: 'meta' }, ` (${tiers(c.tiers)})`))))))));
})().catch(e => { console.error(e); root.replaceChildren(h('p', { cls: 'page-message' }, e.message)); });
