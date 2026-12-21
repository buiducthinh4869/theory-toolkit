// Mũi tên prereq → thẻ trên sơ đồ. nodes: [{id, level, prereqs}]. Hàng liền kề: đi thẳng xuống. Cách hàng: vòng qua lề để không cắt ngang ô khác.
export function wire(map, wires, nodes) {
  const base = wires.getBoundingClientRect();
  const at = id => {
    const r = map.querySelector(`[data-id="${CSS.escape(id)}"]`)?.getBoundingClientRect();
    return r && { l: r.left - base.left, r: r.right - base.left, t: r.top - base.top, b: r.bottom - base.top };
  };
  const minL = Math.min(...[...map.querySelectorAll('.node')].map(n => n.getBoundingClientRect().left - base.left));
  const level = Object.fromEntries(nodes.map(c => [c.id, c.level]));
  const oneColumn = matchMedia('(max-width: 700px)').matches;
  const lanes = [...new Set(nodes.flatMap(c => c.prereqs))];            // mỗi ô nguồn một làn, để các đường không chập nhau
  const paths = [];
  for (const c of nodes) c.prereqs.forEach((p, k) => {
    const a = at(p), b = at(c.id);
    if (!a || !b) return;
    if (level[c.id] - level[p] === 1 && !oneColumn) {
      const x1 = (a.l + a.r) / 2, x2 = b.l + (b.r - b.l) * (k + 1) / (c.prereqs.length + 1), m = (a.b + b.t) / 2;
      paths.push(`M${x1} ${a.b}C${x1} ${m} ${x2} ${m} ${x2} ${b.t - 3}`);
    } else {
      const left = a.l - minL < 2, s = left ? -1 : 1;
      const x1 = left ? a.l : a.r, x2 = left ? b.l : b.r, y1 = (a.t + a.b) / 2, y2 = (b.t + b.b) / 2 + (k - (c.prereqs.length - 1) / 2) * 14;
      const bend = (left ? Math.min(x1, x2) : Math.max(x1, x2)) + s * (left ? 14 + (lanes.indexOf(p) % 4) * 5 : 13);
      paths.push(`M${x1} ${y1}C${bend} ${y1} ${bend} ${y1} ${bend} ${y1 + 16}L${bend} ${y2 - 16}C${bend} ${y2} ${bend} ${y2} ${x2 + s * 3} ${y2}`);
    }
  });
  wires.replaceChildren(...paths.map(d => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d); p.setAttribute('marker-end', 'url(#ah)');
    return p;
  }));
}

// Hàng của mỗi thẻ: 0 cho thẻ của module khác, còn lại là 1 + hàng lớn nhất của các prereq.
export function levels(cards) {
  const own = new Map(cards.map(c => [c.id, c])), memo = {};
  const of = id => (own.has(id) ? memo[id] ??= 1 + Math.max(0, ...own.get(id).prereqs.map(of)) : 0);
  return Object.fromEntries([...new Set(cards.flatMap(c => [...c.prereqs, c.id]))].map(id => [id, of(id)]));
}
