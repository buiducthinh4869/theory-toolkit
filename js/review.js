import { allCards, loadCard } from './core/cards.js';
import { bi, biRich, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { both, enDate, fail as failIn, vnDate } from './core/parts.js';
import { DAYS, isDue, questions } from './core/leitner.js';
import { all, rate, setSyncConfig, sync, syncConfig, today } from './core/progress.js';

const box = document.getElementById('session'), status = document.getElementById('sync-status');
const fail = failIn(box), say = (vi, en) => status.replaceChildren(both(vi, en));
async function runSync() {
  if (!syncConfig()) return say('Tiến độ đang lưu trên trình duyệt này. Nối Google Sheet để dùng chung giữa điện thoại và máy tính.', 'Progress is stored in this browser. Connect a Google Sheet to share it between phone and computer.');
  say('Đang đồng bộ…', 'Syncing…');
  try { await sync(); say('Đã đồng bộ với Google Sheet.', 'Synced with the Google Sheet.'); }
  catch (e) { say(`Chưa đồng bộ được (${e.message}). Tiến độ vẫn lưu trên máy này và sẽ gửi lại lần sau.`, `Sync failed (${e.message}). Progress is stored on this device and will be sent next time.`); }
}

let done = 0;
async function ask(queue, ready) {
  if (!queue.length) return finish(ready);
  const [id, ...rest] = queue, card = await loadCard(id), qs = questions(card), q = qs[Math.floor(Math.random() * qs.length)], rec = all()[`card/${id}`];
  const show = h('button', { type: 'button', cls: 'solid' }, both('Xem đáp án', 'Show the answer')), answer = h('div', { cls: 'answer' });
  box.replaceChildren(h('p', { cls: 'meta' }, both(`Còn ${queue.length} thẻ. ${rec?.box ? `Đang ở hộp ${rec.box}/5` : 'Thẻ mới'}.`, `${queue.length} left. ${rec?.box ? `In box ${rec.box} of 5` : 'New card'}.`)),
    h('h1', { cls: 'hook', tabindex: -1 }, bi(q.ask)), show, answer);
  if (done) box.querySelector('h1').focus({ preventScroll: true });
  show.addEventListener('click', () => {
    show.remove();
    const btn = (ok, label) => h('button', { type: 'button', cls: ok ? 'solid' : null, onclick: () => { rate(id, ok); done += 1; runSync(); ask(rest, ready).catch(fail); } }, label);
    const next = Math.min(5, (rec?.box ?? 0) + 1);
    answer.append(h('ul', {}, ...q.answer.map(a => h('li', {}, biRich(a)))), h('div', { cls: 'rate' }, btn(false, both('Quên', 'Forgot')), btn(true, both('Nhớ', 'Remembered'))),
      h('p', { cls: 'meta' }, next === 1 ? both('Thẻ mới: gặp lại ngày mai. ', 'New card: it returns tomorrow. ') : both(`Nhớ: gặp lại sau ${DAYS[next]} ngày. Quên: gặp lại ngày mai. `, `Remembered: it returns after ${DAYS[next]} days. Forgot: it returns tomorrow. `), h('a', { href: `card.html?id=${id}` }, both('Mở thẻ', 'Open the card'))));
    answer.querySelector('button').scrollIntoView({ block: 'nearest' });
  });
}

function finish(ready) {
  const recs = all(), next = ready.map(id => recs[`card/${id}`]?.next_due).filter(Boolean).sort()[0];
  box.replaceChildren(h('h1', { cls: 'hook' }, done ? both(`Xong. Đã ôn ${done} thẻ.`, `Done. ${done} card${done > 1 ? 's' : ''} reviewed.`) : both('Hôm nay không có thẻ nào đến hạn.', 'No card is due today.')),
    h('p', { cls: 'meta' }, next && both(`Thẻ tiếp theo đến hạn ngày ${vnDate(next)}.`, `The next card is due on ${enDate(next)}.`)),
    h('div', { cls: 'rate' }, h('button', { type: 'button', onclick: () => ask(ready, ready).catch(fail) }, both('Ôn thêm tất cả thẻ', 'Review every card'))));
}

const form = document.getElementById('sync-form'), url = document.getElementById('sync-url'), key = document.getElementById('sync-key');
url.value = syncConfig()?.url ?? ''; key.value = syncConfig()?.key ?? '';
form.addEventListener('submit', e => { e.preventDefault(); try { setSyncConfig(url.value.trim(), key.value.trim()); runSync(); } catch (err) { say(err.message, err.message); } });

(async () => {
  const { index } = await initShell(), ready = allCards(index).filter(c => c.ready).map(c => c.id);
  await runSync();
  const recs = all(), due = ready.filter(id => isDue(recs[`card/${id}`], today()));
  due.sort((a, b) => (recs[`card/${a}`]?.next_due || '9999').localeCompare(recs[`card/${b}`]?.next_due || '9999'));   // quá hạn trước, thẻ mới sau
  await ask(due, ready);
})().catch(fail);
