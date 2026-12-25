import { allCards, findModule, loadCard, moduleHue, loadSources, pathTo, safeUrl, usedBy } from './core/cards.js';
import { mountViz } from './core/viz.js';
import { bi, biRich, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { boxCell, both, crumb, enDate, fail, part, setTitle, vnDate } from './core/parts.js';
import { UI } from './core/i18n.js';
import { exerciseView } from './core/exercise.js';
import { DAYS, isDue, questions } from './core/leitner.js';
import { hintsOf, noteHints, rate, record, sync, today } from './core/progress.js';

const root = document.getElementById('page');
const quiet = () => { sync().catch(() => {}); };                       // lỗi mạng: bản trên máy vẫn giữ

function conditionRow(c, i, getViz) {
  const state = h('p', { cls: 'state' }), btn = h('button', { type: 'button' });
  const row = h('div', { cls: 'cond' }, h('div', {}, h('h3', {}, `${i + 1}. `, bi(c.cond)), state, btn),
    h('dl', {}, h('dt', {}, both('Vai trò', 'Role')), h('dd', {}, biRich(c.role)),
      h('dt', {}, both('Bỏ đi thì sao', 'Without it')), h('dd', {}, biRich(c.counterexample)),
      c.weaker && h('dt', {}, both('Nới được đến đâu', 'How far it can be relaxed')), c.weaker && h('dd', {}, biRich(c.weaker))));
  let holds = true;
  const self = { key: c.viz_key, n: i + 1, row,
    sync(ok) {
      holds = ok;
      row.classList.toggle('is-broken', !ok);
      state.replaceChildren(ok ? both('✓ thỏa trong mô phỏng', '✓ holds in the simulation') : both('✗ đang bị phá trong mô phỏng', '✗ broken in the simulation'));
      btn.replaceChildren(ok ? both('Phá điều kiện này', 'Break this condition') : both('Khôi phục điều kiện', 'Restore the condition'));
    },
    enable() { state.hidden = btn.hidden = false; self.sync(true); } };
  btn.addEventListener('click', () => { getViz()?.setCondition(self.key, !holds); document.getElementById('viz').scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  state.hidden = btn.hidden = true;                                     // điều kiện không có trong mô phỏng: không có nút
  return self;
}

// Chứng minh mở từng bước. Mỗi bước ghi các điều kiện nó dùng, và báo đỏ khi điều kiện ấy đang bị phá trong mô phỏng.
function proofView(card) {
  const steps = card.proof.map((s, i) => {
    const uses = s.uses.map(u => h('a', { cls: 'use', href: '#conditions', 'data-n': u }, both(`điều kiện ${u}`, `condition ${u}`)));
    const row = h('li', { hidden: i > 0 }, h('div', { cls: 'claim' }, biRich(s.claim)), biRich(s.argument), uses.length > 0 && h('p', { cls: 'uses-line' }, both('Dùng: ', 'Uses: '), ...uses));
    return { row, uses };
  });
  let shown = 1;
  const next = h('button', { type: 'button', cls: 'solid' }, both('Mở bước tiếp', 'Show the next step')), every = h('button', { type: 'button' }, both('Mở tất cả', 'Show all')), hide = h('button', { type: 'button' }, both('Ẩn lại', 'Hide again'));
  const put = n => { shown = n; steps.forEach((s, i) => { s.row.hidden = i >= n; }); next.hidden = every.hidden = n >= steps.length; hide.hidden = n <= 1; };
  next.addEventListener('click', () => put(shown + 1)); every.addEventListener('click', () => put(steps.length)); hide.addEventListener('click', () => put(1));
  put(1);
  return { view: [h('div', { cls: 'idea' }, h('b', {}, both('Ý tưởng', 'Idea')), biRich(card.proof_sketch)), h('ol', { id: 'steps' }, ...steps.map(s => s.row)), h('div', { cls: 'btns' }, next, every, hide)],
    mark: broken => steps.forEach(s => s.uses.forEach(a => a.classList.toggle('is-broken', broken.has(Number(a.dataset.n))))) };
}

function reviewView(card) {
  const box = h('div', {}), qs = questions(card), q = qs[Math.floor(Math.random() * qs.length)];
  const status = () => { const r = record(card.id); return r.box ? both(`Đang ở hộp ${r.box}/5. Ôn lại ngày ${vnDate(r.next_due)}.`, `In box ${r.box} of 5. Next review on ${enDate(r.next_due)}.`) : both('Thẻ chưa ôn lần nào.', 'Not reviewed yet.'); };
  const draw = () => {
    const due = isDue(record(card.id), today()), show = h('button', { type: 'button' }, both('Xem đáp án', 'Show the answer')), after = h('div', {});
    show.addEventListener('click', () => {
      show.remove();
      const btn = (ok, label) => h('button', { type: 'button', cls: ok ? 'solid' : null, onclick: () => { rate(card.id, ok); quiet(); draw(); } }, label);
      after.append(h('ul', { cls: 'plain' }, ...q.answer.map(a => h('li', {}, biRich(a)))),
        ...(due ? [h('div', { cls: 'btns' }, btn(false, both('Chưa nhớ', 'Not yet')), btn(true, both('Đã nhớ', 'Remembered')))] : []));
    });
    const next = Math.min(5, record(card.id).box + 1);
    box.replaceChildren(h('p', { cls: 'question' }, bi(q.ask)), show, after, h('p', { cls: 'small' }, status(), due && both(` Nhớ thì gặp lại sau ${DAYS[next]} ngày.`, ` If remembered, it returns after ${DAYS[next]} days.`)));
  };
  draw();
  return box;
}

const short = a => (a.length > 60 ? `${a.split(/,| and /)[0]} et al.` : a);
export function sourceRow(s, src) {
  const at = [s.ch && `ch. ${s.ch}`, s.section && (/^\d/.test(s.section) ? `§${s.section}` : s.section), s.result].filter(Boolean).join(', ');
  const pages = s.printed_page != null && s.pdf_page != null && s.printed_page !== s.pdf_page ? both(`Trang ${s.printed_page} (trang ${s.pdf_page} của file PDF). `, `Page ${s.printed_page} (page ${s.pdf_page} of the PDF). `) : s.pdf_page != null ? both(`Trang ${s.pdf_page} của file PDF. `, `Page ${s.pdf_page} of the PDF. `) : '';
  const name = src ? `${short(src.author)}${src.year ? ` (${src.year})` : ""}, ${src.title}` : s.source_id;
  return h('li', {}, safeUrl(src?.url) ? h('a', { href: src.url, rel: 'noopener' }, name) : name, at && `. ${at}.`,
    h('span', { cls: s.status === 'verified' ? 's' : 's chk' }, pages, bi(s.status === 'verified' ? UI.verified : UI.toCheck)));
}

// Chuỗi thẻ cần học trước, theo thứ tự học được, và các thẻ dùng tiếp kết quả này.
function linksView(index, id) {
  const cards = allCards(index), before = pathTo(cards, id), after = usedBy(cards, id);
  const item = c => h('li', { 'data-hue': moduleHue(index, c.module) }, boxCell(record(c.id).box), c.ready ? h('a', { href: `card.html?id=${c.id}` }, bi(c.title)) : h('span', {}, bi(c.title)), h('small', {}, c.module));
  const exams = (index.exams ?? []).filter(e => e.cards.includes(id));
  return [
    after.length > 0 && h('h3', {}, both(`Dùng tiếp ở ${after.length} thẻ`, `Used next in ${after.length} card${after.length > 1 ? 's' : ''}`)), after.length > 0 && h('ul', { cls: 'hops' }, ...after.map(item)),
    before.length > 0 && h('details', { cls: 'chain' }, h('summary', {}, both(`Đường tới thẻ này từ đầu: ${before.length} thẻ`, `The full path to this card: ${before.length} card${before.length > 1 ? 's' : ''}`)), h('ol', { cls: 'hops' }, ...before.map(item))),
    exams.length > 0 && h('p', { cls: 'go' }, both('Có trong đề: ', 'Appears in: '), ...exams.flatMap((e, i) => [i ? ', ' : '', h('a', { href: `exam.html?id=${e.id}` }, bi(e.title))])),
  ].filter(Boolean);
}

(async () => {
  const id = new URLSearchParams(location.search).get('id');
  const [{ index }, card, sources] = await Promise.all([initShell(i => allCards(i).find(c => c.id === id)?.layer), loadCard(id), loadSources().catch(() => [])]);
  root.dataset.hue = moduleHue(index, card.module);
  setTitle(card.title);
  const m = index && findModule(index, card.module), every = Object.fromEntries((index ? allCards(index) : []).map(c => [c.id, c])), src = Object.fromEntries(sources.map(s => [s.id, s]));
  let viz = null;
  const rows = card.conditions.map((c, i) => conditionRow(c, i, () => viz)), proof = proofView(card), vizBox = h('div', { id: 'viz' }), best = hintsOf(id);
  const pre = p => { const c = every[p]; return c?.ready ? h('a', { href: `card.html?id=${p}` }, bi(c.title)) : h('span', {}, bi(c?.title ?? p)); };
  const names = l => card.sources.map(s => src[s.source_id]).filter((s, i, a) => s && a.indexOf(s) === i).slice(0, 3).map(s => short(s.author) + (s.year ? ` (${s.year})` : "")).join('; ');
  const links = index ? linksView(index, id) : [];
  const open = card.sources.filter(s => s.status !== 'verified').length;

  root.replaceChildren(...[
    m && crumb(h('a', { href: `layer.html?l=${m.layer.n}` }, both(`Tầng ${m.layer.n}, `, `Layer ${m.layer.n}, `), bi(m.layer.title)), h('a', { href: `module.html?m=${m.module.id}` }, `${m.module.id} `, bi(m.module.title))),
    h('h1', { cls: 'title' }, bi(card.title)), h('p', { cls: 'lede' }, bi(card.hook)),
    h('p', { cls: 'by' }, names(), '. ', h('a', { href: '#sources' }, both('Xem nguồn', 'See sources')), open > 0 && h('span', { cls: 'chk' }, both(` ${open} nguồn cần đối chiếu.`, ` ${open} source${open > 1 ? 's' : ''} to check.`))),
    vizBox,
    card.definitions.length > 0 && part('definitions', { vi: 'Định nghĩa', en: 'Definitions' }, null, h('dl', { cls: 'defs' }, ...card.definitions.flatMap(d => [h('dt', {}, bi(d.term)), h('dd', {}, biRich(d.text))])),
      card.notation.length > 0 && h('dl', { cls: 'notes' }, ...card.notation.flatMap(n => [h('dt', {}, bi(n.symbol)), h('dd', {}, bi(n.meaning))]))),
    h('section', { cls: 'part', id: 'statement' }, h('div', { cls: 'rail' }, h('h2', {}, both('Phát biểu', 'Statement')), card.prereqs.length > 0 && h('p', { cls: 'small' }, both('Cần biết trước: ', 'Prerequisites: '), ...card.prereqs.flatMap((p, i) => (i ? [', ', pre(p)] : [pre(p)])))), h('div', { cls: 'body' }, biRich(card.statement))),
    rows.length > 0 && part('conditions', { vi: 'Điều kiện', en: 'Conditions' }, { vi: 'Điều kiện có nút thì phá được trong mô phỏng.', en: 'A condition with a button can be broken in the simulation.' }, ...rows.map(r => r.row)),
    part('intuition', { vi: 'Trực giác', en: 'Intuition' }, null, biRich(card.intuition)),
    part('proof', { vi: 'Chứng minh', en: 'Proof' }, { vi: 'Tự thử trước, rồi mở từng bước. Mỗi bước ghi điều kiện nó dùng.', en: 'Try first, then open one step at a time. Each step lists the conditions it uses.' }, ...proof.view),
    card.econ_use.length > 0 && part('uses', { vi: 'Dùng trong kinh tế học', en: 'Uses in economics' }, null, h('ul', { cls: 'uses' }, ...card.econ_use.map(u => h('li', {}, h('p', { cls: 'ref' }, bi(u.ref)), biRich(u.where))))),
    card.pitfalls.length > 0 && part('pitfalls', { vi: 'Bẫy thường gặp', en: 'Pitfalls' }, null, h('ul', { cls: 'pitfalls' }, ...card.pitfalls.map(p => h('li', {}, biRich(p))))),
    h('section', { cls: 'part', id: 'exercises' }, h('div', { cls: 'rail' }, h('h2', {}, both('Bài tập', 'Exercises')), h('p', { cls: 'small' }, both('Tự làm trước. Mỗi lần bấm mở một gợi ý, lời giải mở sau cùng.', 'Try first. Each click opens one hint. The solution comes last.')),
      ...card.cased.map(c => h('p', { cls: 'small' }, c.exercise && both(`Bài ${c.exercise}: `, `Exercise ${c.exercise}: `), both(`theo dạng ${c.exam}. `, `in the style of ${c.exam}. `), bi(c.topic), '.'))),
      h('div', { cls: 'body' }, ...card.exercises.map((e, i) => exerciseView(e, i + 1, { best: best[i + 1] ?? 0, onHint(used) { noteHints(id, i + 1, used); quiet(); } })))),
    links.length > 0 && part('links', { vi: 'Nối với thẻ khác', en: 'Connections' }, { vi: 'Ô càng đậm, thẻ càng ở hộp ôn cao.', en: 'The darker the box, the higher its review box.' }, ...links),
    part('review', { vi: 'Ôn tập', en: 'Review' }, { vi: 'Trả lời không nhìn trang.', en: 'Answer without looking at the page.' }, reviewView(card)),
    part('sources', { vi: 'Nguồn', en: 'Sources' }, { vi: 'Đã đối chiếu: đã tìm thấy kết quả ở đúng trang ghi trong nguồn.', en: 'Verified: the result was found on the stated page of the source.' }, h('ul', { cls: 'srcs' }, ...card.sources.map(s => sourceRow(s, src[s.source_id])))),
  ].filter(Boolean));

  const got = await mountViz(card.viz, vizBox, { onConditionChange: states => {
    rows.forEach(r => r.key in states && r.sync(states[r.key]));
    proof.mark(new Set(rows.filter(r => states[r.key] === false).map(r => r.n)));
  } });
  if (!got) return;
  viz = got.viz;
  for (const r of rows) if (got.mod.CONDITIONS.includes(r.key)) r.enable();
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})().catch(fail(root));
