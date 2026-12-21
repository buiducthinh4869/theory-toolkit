// Leitner 5 hộp. Hàm thuần, ngày là chuỗi YYYY-MM-DD theo giờ máy người dùng.
export const DAYS = [0, 1, 3, 7, 14, 30];              // DAYS[box] = số ngày chờ
export const TYPES = ['card', 'section', 'criterion'];
export const READ = ['', 'done'];
const DATE = /^(\d{4}-\d{2}-\d{2})?$/;

const pad = n => String(n).padStart(2, '0');
export const dayString = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  return dayString(new Date(y, m - 1, d + n));
}
export const keyOf = r => `${r.item_type}/${r.item_id}`;
export const blank = (id, type = 'card') => ({ item_type: type, item_id: id, box: 0, last_review: '', next_due: '', hints_used: 0, read_status: '', updated_at: '' });

// Cùng quy tắc với cleanRow_ trong apps-script/Code.gs
export const valid = r => !!r && TYPES.includes(r.item_type)
  && typeof r.item_id === 'string' && r.item_id.length <= 80 && /^[a-z0-9]+([.-][a-z0-9]+)*$/.test(r.item_id)
  && Number.isInteger(r.box) && r.box >= 0 && r.box <= 5
  && typeof r.last_review === 'string' && DATE.test(r.last_review) && typeof r.next_due === 'string' && DATE.test(r.next_due)
  && Number.isInteger(r.hints_used) && r.hints_used >= 0 && r.hints_used <= 1000
  && READ.includes(r.read_status) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(r.updated_at);

// Bản ghi kiểu cũ (card_id) lưu trên trình duyệt từ phiên bản đầu
export const upgrade = r => { if (!r || !('card_id' in r)) return r; const { card_id, ...rest } = r; return { ...blank(card_id), ...rest }; };

// Nhớ: lên một hộp (tối đa 5). Quên: về hộp 1.
export function grade(rec, remembered, today, now) {
  const box = remembered ? Math.min(5, rec.box + 1) : 1;
  return { ...rec, box, last_review: today, next_due: addDays(today, DAYS[box]), updated_at: now };
}
// Thẻ chưa ôn lần nào (hộp 0) luôn đến hạn.
export const isDue = (rec, today) => !rec || rec.box === 0 || rec.next_due <= today;

// Bản có updated_at mới hơn thắng.
export function mergeRecords(a, b) {
  const out = { ...a };
  for (const r of Object.values(b)) { const k = keyOf(r); if (!out[k] || r.updated_at > out[k].updated_at) out[k] = r; }
  return out;
}

// Câu hỏi sinh từ thẻ, song ngữ. Thẻ chỉ có định nghĩa thì hỏi phát biểu.
export function questions(card) {
  const { title, conditions } = card, b = (vi, en) => ({ vi, en });
  if (!conditions.length) return [{ ask: b(`Phát biểu: ${title.vi}.`, `State: ${title.en}.`), answer: [card.statement] }];
  return [
    { ask: b(`Nêu các điều kiện của kết quả: ${title.vi}.`, `State the conditions of the result: ${title.en}.`), answer: conditions.map(c => b(`**${c.cond.vi}.** ${c.role.vi}`, `**${c.cond.en}.** ${c.role.en}`)) },
    ...conditions.map(c => ({ ask: b(`${title.vi}. Bỏ điều kiện này thì kết luận nào hỏng: ${c.cond.vi}?`, `${title.en}. Which conclusion fails without this condition: ${c.cond.en}?`), answer: [c.counterexample, c.role] })),
  ];
}
