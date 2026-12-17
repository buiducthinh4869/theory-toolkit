import { loadCard, loadIndex } from './core/cards.js';
import { h, inline, rich } from './core/render.js';
import { initTheme } from './core/theme.js';
import { DAYS, isDue, questions } from './core/leitner.js';
import { all, rate, setSyncConfig, sync, syncConfig, today } from './core/progress.js';

const box = document.getElementById('session');
const status = document.getElementById('sync-status');
initTheme(document.getElementById('theme'));

const vnDate = d => d.split('-').reverse().map(Number).join('/');
const say = t => { status.textContent = t; };
async function runSync() {
  if (!syncConfig()) return say('Tiến độ đang lưu trên trình duyệt này. Nối Google Sheet để dùng chung giữa điện thoại và máy tính.');
  say('Đang đồng bộ…');
  try { await sync(); say('Đã đồng bộ với Google Sheet.'); }
  catch (e) { say(`Chưa đồng bộ được (${e.message}). Tiến độ vẫn lưu trên máy này và sẽ gửi lại lần sau.`); }
}

const ready = index => index.cards.filter(c => c.ready);
let done = 0;

async function ask(queue, index) {
  if (!queue.length) return finish(index);
  const [id, ...rest] = queue;
  const card = await loadCard(id);
  const qs = questions(card), q = qs[Math.floor(Math.random() * qs.length)];
  const rec = all()[`card/${id}`];
  const show = h('button', { type: 'button', cls: 'solid' }, 'Xem đáp án');
  const answer = h('div', { cls: 'answer' });
  box.replaceChildren(
    h('p', { cls: 'meta' }, `Còn ${queue.length} thẻ. ${rec?.box ? `Đang ở hộp ${rec.box}/5` : 'Thẻ mới'}.`),
    h('h1', { cls: 'hook', tabindex: -1 }, ...inline(q.ask)), show, answer);
  if (done) box.querySelector('h1').focus({ preventScroll: true });
  show.addEventListener('click', () => {
    show.remove();
    const rateBtn = (label, ok) => h('button', { type: 'button', cls: ok ? 'solid' : null, onclick: () => {
      rate(id, ok); done += 1; runSync(); ask(rest, index).catch(fail);
    } }, label);
    const next = Math.min(5, (rec?.box ?? 0) + 1);
    answer.append(h('ul', {}, ...q.answer.map(a => h('li', {}, rich(a)))),
      h('div', { cls: 'rate' }, rateBtn('Quên', false), rateBtn('Nhớ', true)),
      h('p', { cls: 'meta' }, next === 1 ? 'Thẻ mới: gặp lại ngày mai. ' : `Nhớ: gặp lại sau ${DAYS[next]} ngày. Quên: gặp lại ngày mai. `, h('a', { href: `card.html?id=${id}` }, 'Mở thẻ')));
    answer.querySelector('button').scrollIntoView({ block: 'nearest' });
  });
}

function finish(index) {
  const recs = all(), upcoming = ready(index).map(c => recs[`card/${c.id}`]?.next_due).filter(Boolean).sort()[0];
  box.replaceChildren(h('h1', { cls: 'hook' }, done ? `Xong. Đã ôn ${done} thẻ.` : 'Hôm nay không có thẻ nào đến hạn.'),
    h('p', { cls: 'meta' }, upcoming ? `Thẻ tiếp theo đến hạn ngày ${vnDate(upcoming)}.` : ''),
    h('div', { cls: 'rate' }, h('button', { type: 'button', onclick: () => ask(ready(index).map(c => c.id), index).catch(fail) }, 'Ôn thêm tất cả thẻ')));
}
const fail = e => { console.error(e); box.replaceChildren(h('p', { cls: 'page-message' }, e.message)); };

const form = document.getElementById('sync-form'), url = document.getElementById('sync-url'), key = document.getElementById('sync-key');
url.value = syncConfig()?.url ?? ''; key.value = syncConfig()?.key ?? '';
form.addEventListener('submit', e => {
  e.preventDefault();
  try { setSyncConfig(url.value.trim(), key.value.trim()); runSync(); } catch (err) { say(err.message); }
});

(async () => {
  const index = await loadIndex();
  await runSync();
  const recs = all(), t = today();
  const due = ready(index).map(c => c.id).filter(id => isDue(recs[`card/${id}`], t));
  due.sort((a, b) => (recs[`card/${a}`]?.next_due || '9999').localeCompare(recs[`card/${b}`]?.next_due || '9999'));   // quá hạn trước, thẻ mới sau
  await ask(due, index);
})().catch(fail);
