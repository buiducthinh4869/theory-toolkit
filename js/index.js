import { loadIndex, loadSources, TIERS } from './core/cards.js';
import { h } from './core/render.js';
import { initTheme } from './core/theme.js';
import { isDue } from './core/leitner.js';
import { all, sync, today } from './core/progress.js';

const map = document.getElementById('map');
const wires = document.getElementById('wires');
const due = document.getElementById('due');
initTheme(document.getElementById('theme'));
let cards = [], sources = [];

function node(c, rec) {
  const box = rec?.box ?? 0;
  if (!c.ready) return h('div', { cls: 'node waiting', 'data-id': c.id }, h('b', {}, c.title), h('span', {}, 'Chưa có thẻ'));
  return h('a', { cls: `node box-${box}`, 'data-id': c.id, href: `card.html?id=${c.id}` },
    h('b', {}, c.title), c.hook && h('span', {}, c.hook),
    h('i', {}, box ? `Hộp ${box}/5${isDue(rec, today()) ? ', đến hạn ôn' : ''}` : 'Chưa ôn lần nào'));
}

// "Acemoglu ch. 6, 7, 8, 31. Stokey…": chương nguồn của một tầng, lấy từ data/sources.json
function chapters(tier) {
  return sources.flatMap(s => {
    const mine = s.chapters.filter(c => c.tiers.includes(tier)); if (!mine.length) return [];
    const nums = mine.map(c => c.ch).filter(Boolean), who = s.author.split(',').map(a => a.trim().split(' ').at(-1)).join(', ');
    return [`${who}${nums.length ? ` ch. ${nums.join(', ')}` : ''}`];
  }).join('. ');
}

function render() {
  const recs = all();
  map.replaceChildren(...TIERS.slice(1).map((name, i) => {
    const mine = cards.filter(c => c.tier === i + 1);
    return h('li', { cls: 'tier' }, h('div', { cls: 'tier-name' }, h('h2', {}, `${i + 1}. ${name}`), h('p', {}, chapters(i + 1))),
      h('div', { cls: 'nodes' }, ...(mine.length ? mine.map(c => node(c, recs[`card/${c.id}`])) : [h('p', { cls: 'none' }, 'Chưa có thẻ')])));
  }));
  const n = cards.filter(c => c.ready && isDue(recs[`card/${c.id}`], today())).length;
  due.textContent = n ? `Ôn ${n} thẻ hôm nay` : 'Ôn tập';
  wire();
}

// Mũi tên prereq → thẻ. Tầng liền kề: đi thẳng xuống. Cách tầng: vòng qua lề để không cắt ngang ô khác.
function wire() {
  const base = wires.getBoundingClientRect();
  const at = id => {
    const r = map.querySelector(`[data-id="${CSS.escape(id)}"]`)?.getBoundingClientRect();
    return r && { l: r.left - base.left, r: r.right - base.left, t: r.top - base.top, b: r.bottom - base.top };
  };
  const minL = Math.min(...[...map.querySelectorAll('.node')].map(n => n.getBoundingClientRect().left - base.left));
  const tier = Object.fromEntries(cards.map(c => [c.id, c.tier]));
  const oneColumn = matchMedia('(max-width: 700px)').matches;
  const lanes = [...new Set(cards.flatMap(c => c.prereqs))];            // mỗi ô nguồn một làn, để các đường không chập nhau
  const paths = [];
  for (const c of cards) c.prereqs.forEach((p, k) => {
    const a = at(p), b = at(c.id);
    if (!a || !b) return;
    if (tier[c.id] === tier[p] && !oneColumn && Math.abs(a.t - b.t) < 4) {          // cùng hàng: đi ngang
      const y = (a.t + a.b) / 2, right = b.l > a.l;
      paths.push(`M${right ? a.r : a.l} ${y}L${right ? b.l - 3 : b.r + 3} ${y}`);
    } else if (tier[c.id] - tier[p] === 1 && !oneColumn) {
      const x1 = (a.l + a.r) / 2, x2 = b.l + (b.r - b.l) * (k + 1) / (c.prereqs.length + 1), m = (a.b + b.t) / 2;
      paths.push(`M${x1} ${a.b}C${x1} ${m} ${x2} ${m} ${x2} ${b.t - 3}`);
    } else {
      const left = a.l - minL < 2, s = left ? -1 : 1;
      const x1 = left ? a.l : a.r, x2 = left ? b.l : b.r, y1 = (a.t + a.b) / 2, y2 = (b.t + b.b) / 2 + (k - (c.prereqs.length - 1) / 2) * 14;
      const bend = (left ? Math.min(x1, x2) : Math.max(x1, x2)) + s * (left ? 14 + (lanes.indexOf(p) % 4) * 5 : 13);
      paths.push(`M${x1} ${y1}C${bend} ${y1} ${bend} ${y1} ${bend} ${y1 + 16}L${bend} ${y2 - 16}C${bend} ${y2} ${bend} ${y2} ${x2 + s * 3} ${y2}`);
    }
  });
  wires.querySelector('g').replaceChildren(...paths.map(d => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d); p.setAttribute('marker-end', 'url(#tip)');
    return p;
  }));
}

(async () => {
  [{ cards }, sources] = await Promise.all([loadIndex(), loadSources().catch(() => [])]);
  render();
  new ResizeObserver(wire).observe(map);
  document.fonts?.ready.then(wire);
  if (await sync().catch(() => 'off') === 'ok') render();
})().catch(e => { console.error(e); map.replaceChildren(h('li', { cls: 'page-message' }, e.message)); });
