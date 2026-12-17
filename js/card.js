import { loadCard, loadIndex, validId, TIERS } from './core/cards.js';
import { h, inline, rich } from './core/render.js';
import { initTheme } from './core/theme.js';

const root = document.getElementById('card');
initTheme(document.getElementById('theme'));

const part = (id, title, wide, ...kids) =>
  h('section', { cls: 'part', id }, h('h2', {}, title), h('div', { cls: wide ? 'body wide' : 'body' }, ...kids));

function conditionRow(c, getViz) {
  const state = h('p', { cls: 'state' });
  const btn = h('button', { type: 'button' });
  const row = h('div', { cls: 'cond' },
    h('div', {}, h('h3', {}, ...inline(c.cond)), state, btn),
    h('dl', {},
      h('dt', {}, 'Vai trò'), h('dd', {}, rich(c.role)),
      h('dt', {}, 'Bỏ đi thì sao'), h('dd', {}, rich(c.counterexample)),
      c.weaker && h('dt', {}, 'Nới được đến đâu'), c.weaker && h('dd', {}, rich(c.weaker))));
  let holds = true;
  const sync = ok => {
    holds = ok;
    row.classList.toggle('is-broken', !ok);
    state.textContent = ok ? '✓ thỏa trong mô phỏng' : '✗ đang bị phá trong mô phỏng';
    btn.textContent = ok ? 'Phá điều kiện này' : 'Khôi phục điều kiện';
  };
  btn.addEventListener('click', () => {
    getViz()?.setCondition(c.viz_key, !holds);
    document.getElementById('viz').scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  // Không có mô phỏng, hoặc thẻ không khai viz_key: ẩn nút và trạng thái.
  state.hidden = btn.hidden = true;
  return { key: c.viz_key, row, sync, enable() { state.hidden = btn.hidden = false; sync(true); } };
}

async function main() {
  const id = new URLSearchParams(location.search).get('id') ?? document.body.dataset.id;
  const [card, index] = await Promise.all([loadCard(id), loadIndex().catch(() => [])]);   // index chỉ để lấy tên prereq
  document.title = card.title;

  let viz = null;
  const rows = (card.conditions ?? []).map(c => conditionRow(c, () => viz));
  const vizBox = h('div', { id: 'viz' });

  const kids = [
    h('header', { cls: 'opening' },
      h('h1', {}, `${card.title}. Tầng ${card.tier}: ${TIERS[card.tier] ?? ''}`),
      card.hook && h('p', { cls: 'hook' }, ...inline(card.hook)),
      card.intuition && rich(card.intuition, 'intuition')),
    card.viz && vizBox,
    part('statement', 'Phát biểu chính xác', false, rich(card.statement), h('p', { cls: 'source' }, `Nguồn: ${card.source}`)),
    rows.length && part('conditions', 'Từng điều kiện làm việc gì', true, ...rows.map(r => r.row)),
    card.proof_sketch && part('proof', 'Phác thảo chứng minh', false, rich(card.proof_sketch)),
    card.econ_use?.length && part('uses', 'Dùng trong kinh tế học', false,
      h('ul', { cls: 'uses' }, ...card.econ_use.map(u => h('li', {}, h('p', { cls: 'ref' }, ...inline(u.ref)), rich(u.where))))),
    card.pitfalls?.length && part('pitfalls', 'Bẫy thường gặp', false,
      h('ul', { cls: 'pitfalls' }, ...card.pitfalls.map(p => h('li', {}, rich(p))))),
    card.prereqs?.length && part('prereqs', 'Cần biết trước', false,
      h('ul', { cls: 'uses' }, ...card.prereqs.map(p => {
        const c = index.find(x => x.id === p);
        return h('li', {}, c?.ready ? h('a', { href: `card.html?id=${encodeURIComponent(p)}` }, c.title) : `${c?.title ?? p} (chưa có thẻ)`);
      }))),
    card.exercises?.length && part('exercises', 'Bài tập', false, ...card.exercises.map((e, i) =>
      h('article', { cls: 'exercise' }, h('h3', {}, `Bài ${i + 1}, mức ${e.level}`), rich(e.prompt),
        h('p', { cls: 'go' }, h('a', { href: `exercise.html?id=${card.id}#bai-${i + 1}` }, 'Làm bài, có gợi ý và lời giải'))))),
  ];
  root.replaceChildren(...kids.filter(Boolean));

  if (card.viz && validId(card.viz)) {
    try {
      const mod = await import(`./viz/${card.viz}.js`);
      viz = mod.mount(vizBox, {
        onConditionChange: states => rows.forEach(r => r.key in states && r.sync(states[r.key])),
      });
      rows.forEach(r => r.key && r.enable());
    } catch (e) {
      console.error(e);
      vizBox.replaceChildren(h('p', {}, 'Mô phỏng không tải được. Phần còn lại của thẻ vẫn dùng bình thường.'));
    }
  }
}

main().catch(e => {
  console.error(e);
  root.replaceChildren(h('p', { cls: 'page-message' }, e.message));
});
