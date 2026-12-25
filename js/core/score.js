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

/* Đề rút từ ngân hàng bài tập. Địa chỉ exam.html?mix=the-a.2,the-b.3 giữ nguyên đề, nên gửi được cho bạn học cùng làm. */
export const MINUTES = [0, 12, 25, 40];                                                  // phút cho một bài mức 1, 2, 3
export const parseMix = s => (/^[a-z0-9-]+\.[1-9]\d?(,[a-z0-9-]+\.[1-9]\d?){0,11}$/.test(s ?? '') ? s.split(',').map(x => { const i = x.lastIndexOf('.'); return { card: x.slice(0, i), n: Number(x.slice(i + 1)) }; }) : null);
// Chia 100 điểm theo trọng số, số nguyên, phần dư lớn được cộng trước.
export function share(weights, total = 100) {
  const sum = weights.reduce((a, b) => a + b, 0), raw = weights.map(w => w * total / sum), out = raw.map(Math.floor);
  raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, total - out.reduce((a, b) => a + b, 0)).forEach(([, i]) => { out[i] += 1; });
  return out;
}
// Rút n bài, mỗi thẻ một bài khi còn đủ thẻ, xếp từ dễ đến khó.
export function pickSet(pool, n, rand = Math.random) {
  const left = [...pool], out = [], used = new Set();
  while (out.length < n && left.length) {
    const fresh = left.filter(e => !used.has(e.card)), from = fresh.length ? fresh : left, e = from[Math.floor(rand() * from.length)];
    out.push(e); used.add(e.card); left.splice(left.indexOf(e), 1);
  }
  return out.sort((a, b) => a.level - b.level);
}
// items: [{card: thẻ đầy đủ, n}] → một đề có cùng dạng với data/exams/*.json
export function mixExam(items) {
  const list = items.map(({ card, n }) => ({ card, ex: card.exercises[n - 1] })).filter(x => x.ex), pts = share(list.map(x => x.ex.level + 1));
  const time = list.reduce((s, x) => s + MINUTES[x.ex.level], 0), join = (hs, l) => hs.map(x => x[l]).join('\n\n');
  return { field: 'mix', minutes: Math.ceil(time / 5) * 5, title: { vi: `Đề tự rút: ${list.length} bài`, en: `A custom paper: ${list.length} problems` },
    intro: { vi: 'Đề rút từ bài tập của các thẻ. Địa chỉ trang này giữ nguyên đề.', en: 'Drawn from the exercises of the cards. The address of this page keeps the same paper.' },
    questions: list.map(({ card, ex }, i) => ({ title: card.title, stem: null, cards: [card.id],
      parts: [{ points: pts[i], prompt: ex.prompt, hint: ex.hints.length ? { vi: join(ex.hints, 'vi'), en: join(ex.hints, 'en') } : null, solution: ex.solution }] })) };
}
