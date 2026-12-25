// Tự chấm đề thi. Hàm thuần: điểm từng ý lưu theo khóa "câu.ý" (đếm từ 1), giá trị là phần đạt được: 0, 0.5 hoặc 1.
export const partKey = (q, p) => `${q + 1}.${p + 1}`;
export function tally(exam, got = {}) {
  const qs = exam.questions.map((q, i) => {
    const max = q.parts.reduce((s, p) => s + p.points, 0), marked = q.parts.filter((_, j) => partKey(i, j) in got).length;
    return { max, marked, parts: q.parts.length, points: q.parts.reduce((s, p, j) => s + p.points * (got[partKey(i, j)] ?? 0), 0) };
  });
  const sum = k => qs.reduce((s, q) => s + q[k], 0);
  return { qs, max: sum('max'), points: sum('points'), marked: sum('marked'), parts: sum('parts') };
}
// Thẻ nên ôn: thuộc các câu đã chấm mà mất điểm, câu mất nhiều nhất đứng trước.
export function weakCards(exam, got = {}) {
  const lost = {};
  tally(exam, got).qs.forEach((q, i) => {
    const miss = exam.questions[i].parts.reduce((s, p, j) => { const k = partKey(i, j); return s + (k in got ? p.points * (1 - got[k]) : 0); }, 0);
    if (miss > 0) for (const c of exam.questions[i].cards) lost[c] = (lost[c] ?? 0) + miss / q.max;
  });
  return Object.entries(lost).sort((a, b) => b[1] - a[1]).map(([c]) => c);
}
export const clock = s => { const a = Math.abs(Math.trunc(s)), h = Math.floor(a / 3600), m = Math.floor(a / 60) % 60; return `${s < 0 ? '−' : ''}${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(a % 60).padStart(2, '0')}`; };
