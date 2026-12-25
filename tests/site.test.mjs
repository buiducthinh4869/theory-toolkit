// Tìm kiếm, chuỗi thẻ cần trước, hình vẽ của module, và chấm đề thi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { docsOf, fold, rank } from '../js/core/search.js';
import { allCards, pathTo, usedBy } from '../js/core/cards.js';
import { clock, tally, weakCards } from '../js/core/score.js';
import { draw } from '../js/core/drawings.js';

const read = p => JSON.parse(readFileSync(new URL(`../data/${p}`, import.meta.url)));
const index = read('index.json'), terms = read('terms.json'), cards = allCards(index), docs = docsOf(index, terms);
const first = q => rank(q, docs).map(d => d.href);

test('Tìm kiếm: có dấu, không dấu, tiếng Anh, công thức trong tên', () => {
  assert.equal(fold('Đẳng thức $L^2$, Itô'), 'dang thuc l2 ito');
  for (const [q, id] of [['định lý berge', 'berge-maximum'], ['dinh ly bao', 'envelope'], ['afriat', 'revealed-preference-afriat'], ['kakutani', 'brouwer-kakutani'], ['slutsky', 'slutsky'], ['riesz hilbert', 'hilbert-projection'], ['L2', 'hilbert-projection']]) assert.ok(first(q).slice(0, 4).includes(`card.html?id=${id}`), `${q}: ${first(q).slice(0, 4)}`);
  assert.equal(rank('zzzz', docs).length, 0); assert.equal(rank('  ', docs).length, 0);
});
test('Đường tới thẻ: thẻ nào cũng đứng sau các thẻ nó cần; usedBy là quan hệ ngược của prereqs', () => {
  for (const c of cards) {
    const p = pathTo(cards, c.id), at = Object.fromEntries(p.map((x, i) => [x.id, i]));
    for (const x of p) for (const q of x.prereqs) if (cards.some(k => k.id === q)) assert.ok(at[q] < at[x.id], `${c.id}: ${q} phải trước ${x.id}`);
    for (const q of c.prereqs) if (cards.some(k => k.id === q)) assert.ok(q in at, `${c.id} thiếu ${q}`);
    assert.ok(!(c.id in at));
    for (const u of usedBy(cards, c.id)) assert.ok(u.prereqs.includes(c.id));
  }
});
test('Mỗi tầng và module có một hình vẽ', () => { for (const l of index.layers) for (const x of [l, ...l.modules]) { const s = draw(x.drawing); assert.ok(s.startsWith('<svg') && !/NaN|undefined/.test(s), `${x.id ?? x.n}: ${x.drawing}`); } });
test('Đề thi: 100 điểm, thẻ có thật; tự chấm và danh sách thẻ cần ôn', () => {
  const dir = new URL('../data/exams/', import.meta.url), ids = new Set(cards.map(c => c.id));
  for (const f of readdirSync(dir)) { const e = JSON.parse(readFileSync(new URL(f, dir))); assert.equal(tally(e).max, 100, f); for (const q of e.questions) for (const c of q.cards) assert.ok(ids.has(c), `${f}: ${c}`); }
  const e = { questions: [{ cards: ['a', 'b'], parts: [{ points: 10 }, { points: 20 }] }, { cards: ['b', 'c'], parts: [{ points: 30 }] }] };
  assert.deepEqual(weakCards(e, {}), []);
  const got = { '1.1': 1, '1.2': 0.5, '2.1': 0 }, t = tally(e, got);
  assert.equal(t.points, 20); assert.equal(t.marked, 3); assert.deepEqual(weakCards(e, got), ['b', 'c', 'a']);
  assert.deepEqual([clock(7200), clock(59), clock(-61), clock(3599.6)], ['2:00:00', '0:59', '−1:01', '59:59']);
});

test('đề rút từ ngân hàng bài tập: địa chỉ, chia điểm, chọn bài', async () => {
  const { MINUTES, mixExam, parseMix, pickSet, share, tally } = await import('../js/core/score.js');
  assert.deepEqual(parseMix('kkt-cq.2,envelope.1'), [{ card: 'kkt-cq', n: 2 }, { card: 'envelope', n: 1 }]);
  for (const bad of ['', null, 'a.0', '../a.1', 'a.1,', 'a.1,b', Array(13).fill('a.1').join(',')]) assert.equal(parseMix(bad), null, String(bad));
  for (const w of [[1], [2, 3, 4], [1, 1, 1], [3, 3, 3, 3, 3, 3, 3], [4, 2, 2, 3, 4, 2, 3, 4]]) assert.equal(share(w).reduce((a, b) => a + b), 100);
  const bank = JSON.parse(readFileSync(new URL('../data/exercises.json', import.meta.url), 'utf8'));
  let s = 7; const rand = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let k = 0; k < 50; k++) {
    const got = pickSet(bank, 6, rand);
    assert.equal(new Set(got.map(e => e.card)).size, 6);                              // đủ thẻ thì mỗi thẻ một bài
    assert.ok(got.every((e, i) => !i || got[i - 1].level <= e.level));
  }
  assert.equal(pickSet(bank.slice(0, 2), 5, rand).length, 2);
  const card = id => JSON.parse(readFileSync(new URL(`../data/cards/${id}.json`, import.meta.url), 'utf8'));
  const exam = mixExam([{ card: card('kkt-cq'), n: 2 }, { card: card('envelope'), n: 1 }, { card: card('envelope'), n: 99 }]);
  assert.equal(exam.questions.length, 2);                                            // số bài không có thì bỏ qua
  assert.equal(tally(exam).max, 100);
  assert.equal(exam.minutes, Math.ceil((MINUTES[card('kkt-cq').exercises[1].level] + MINUTES[card('envelope').exercises[0].level]) / 5) * 5);
});

test('ngân hàng bài tập khớp với thẻ, câu mở đầu không cắt giữa công thức', () => {
  const bank = JSON.parse(readFileSync(new URL('../data/exercises.json', import.meta.url), 'utf8'));
  for (const e of bank) {
    const c = JSON.parse(readFileSync(new URL(`../data/cards/${e.card}.json`, import.meta.url), 'utf8'));
    assert.equal(c.exercises[e.n - 1].level, e.level);
    for (const l of ['vi', 'en']) { assert.equal((e.lead[l].match(/\$/g) ?? []).length % 2, 0, `${e.card} ${e.n} ${l}`); assert.ok(e.lead[l].length > 3); }
  }
});
