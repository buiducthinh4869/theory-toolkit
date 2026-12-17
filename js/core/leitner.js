// Leitner 5 hộp. Hàm thuần, ngày là chuỗi YYYY-MM-DD theo giờ máy người dùng.
export const DAYS = [0, 1, 3, 7, 14, 30];              // DAYS[box] = số ngày chờ
export const ISO = /^\d{4}-\d{2}-\d{2}$/;

const pad = n => String(n).padStart(2, '0');
export const dayString = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  return dayString(new Date(y, m - 1, d + n));
}
export const blank = id => ({ card_id: id, box: 0, last_review: '', next_due: '', hints_used: 0, updated_at: '' });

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
  for (const r of Object.values(b)) if (!out[r.card_id] || r.updated_at > out[r.card_id].updated_at) out[r.card_id] = r;
  return out;
}

// Câu hỏi sinh từ thẻ
export function questions(card) {
  return [
    { ask: `Nêu các điều kiện của: ${card.title}.`, answer: card.conditions.map(c => `${c.cond}. ${c.role}`) },
    ...card.conditions.map(c => ({ ask: `${card.title}. Bỏ điều kiện “${c.cond}” thì kết luận nào hỏng?`, answer: [c.counterexample, c.role] })),
  ];
}
