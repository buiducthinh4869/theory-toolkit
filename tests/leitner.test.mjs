import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { addDays, blank, DAYS, grade, isDue, mergeRecords, questions, upgrade, valid } from '../js/core/leitner.js';

const T = '2026-12-17T03:00:00.000Z';
test('nhớ liên tục: hộp 1→5, chờ 1, 3, 7, 14, 30 ngày, rồi ở lại hộp 5', () => {
  let r = blank('a'), day = '2026-12-17';
  for (const [box, wait] of [[1, 1], [2, 3], [3, 7], [4, 14], [5, 30], [5, 30]]) {
    r = grade(r, true, day, T);
    assert.equal(r.box, box); assert.equal(r.next_due, addDays(day, wait));
    assert.equal(isDue(r, addDays(day, wait - 1)), false); assert.equal(isDue(r, r.next_due), true);
    day = r.next_due;
  }
  assert.deepEqual(DAYS.slice(1), [1, 3, 7, 14, 30]);
});
test('quên: về hộp 1, gặp lại ngày mai, giữ hints_used', () => {
  const r = grade({ ...blank('a'), box: 4, hints_used: 2 }, false, '2026-12-31', T);
  assert.deepEqual([r.box, r.next_due, r.hints_used], [1, '2027-01-01', 2]);
});
test('cộng ngày qua tháng nhuận', () => { assert.equal(addDays('2028-02-28', 1), '2028-02-29'); });
test('thẻ mới luôn đến hạn', () => { assert.ok(isDue(undefined, '2026-01-01')); assert.ok(isDue(blank('a'), '2026-01-01')); });
test('gộp: bản mới hơn thắng ở cả hai chiều', () => {
  const old = { ...blank('a'), box: 1, updated_at: '2026-01-01T00:00:00.000Z' }, neu = { ...old, box: 3, updated_at: '2026-01-02T00:00:00.000Z' };
  assert.equal(mergeRecords({ 'card/a': old }, { x: neu })['card/a'].box, 3);
  assert.equal(mergeRecords({ 'card/a': neu }, { x: old })['card/a'].box, 3);
});
test('bản ghi kiểu cũ được nâng cấp và hợp lệ', () => {
  const r = upgrade({ card_id: 'berge-maximum', box: 2, last_review: '2026-12-17', next_due: '2026-12-20', hints_used: 1, updated_at: T });
  assert.ok(valid(r)); assert.deepEqual([r.item_type, r.item_id, r.box, 'card_id' in r], ['card', 'berge-maximum', 2, false]);
});
test('câu hỏi: một câu nêu điều kiện, và một câu cho mỗi điều kiện', () => {
  const card = JSON.parse(readFileSync(new URL('../data/cards/berge-maximum.json', import.meta.url)));
  assert.equal(questions(card).length, 1 + card.conditions.length);
});

/* Apps Script chạy với Google Sheet giả lập */
function server() {
  const cells = [], props = { KEY: 'k' };
  const sh = {
    getLastRow: () => cells.length, getMaxRows: () => 1000, appendRow: r => cells.push(r),
    getRange: (r, c, n) => ({ setNumberFormat() {}, getDisplayValues: () => cells.slice(r - 1, r - 1 + n),
      setValues: v => v.forEach((row, i) => { cells[r - 1 + i] = row; }) }),
  };
  const ctx = vm.createContext({
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sh }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    ContentService: { MimeType: {}, createTextOutput: s => ({ setMimeType: () => s }) },
  });
  vm.runInContext(readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8'), ctx);
  return { cells, post: b => JSON.parse(ctx.doPost({ postData: { contents: typeof b === 'string' ? b : JSON.stringify(b) } })) };
}
const row = grade(blank('berge-maximum'), true, '2026-12-17', T);
test('Apps Script: lưu, đọc lại, và giữ bản mới hơn', () => {
  const s = server();
  assert.deepEqual(s.post({ key: 'k', rows: [row] }).rows, [row]);
  assert.deepEqual(s.post({ key: 'k', rows: [] }).rows, [row]);
  const stale = { ...row, box: 5, updated_at: '2020-01-01T00:00:00.000Z' };
  assert.equal(s.post({ key: 'k', rows: [stale] }).rows[0].box, 1);
  assert.equal(s.cells.length, 2);
});
test('Apps Script: cùng id nhưng khác loại là hai dòng riêng; trang và máy chủ dùng cùng quy tắc', () => {
  const s = server(), read = { ...blank('ch6.1', 'section'), read_status: 'done', updated_at: T }, same = { ...read, item_type: 'criterion' };
  assert.equal(s.post({ key: 'k', rows: [read, same] }).rows.length, 2); assert.ok(valid(read) && valid(same));
});
test('Apps Script: chặn sai khóa và dữ liệu xấu, không ghi gì', () => {
  const s = server();
  assert.equal(s.post({ key: 'x', rows: [row] }).ok, false);
  assert.equal(s.post({ rows: [row] }).ok, false);
  assert.equal(s.post('không phải json').ok, false);
  for (const bad of [{ item_id: '=IMPORTXML(1)' }, { item_type: 'khac' }, { read_status: '=1' }, { box: 6 }, { box: '1' }, { next_due: '=1+1' }, { hints_used: -1 }, { updated_at: 'nay' }])
    assert.equal(s.post({ key: 'k', rows: [{ ...row, ...bad }] }).ok === false && !valid({ ...row, ...bad }), true, JSON.stringify(bad));
  assert.equal(s.cells.length, 0);
});
