// Kiểm tra cơ bản cho mọi thẻ: trường bắt buộc, dấu $ khép kín, viz_key có trong mô phỏng.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { tokenize } from '../js/core/render.js';

const dir = new URL('../data/cards/', import.meta.url);
const REQUIRED = ['id', 'tier', 'title', 'intuition', 'statement', 'source', 'conditions', 'proof_sketch', 'econ_use', 'pitfalls', 'prereqs', 'exercises'];
const strings = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];

for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) {
  const card = JSON.parse(readFileSync(new URL(file, dir)));
  test(`${file}: schema`, async () => {
    for (const k of REQUIRED) assert.ok(k in card, `thiếu ${k}`);
    assert.equal(card.id, file.replace('.json', ''));
    for (const e of card.exercises) assert.equal(e.hints.length, 3);
    if (card.viz) {
      const { CONDITIONS } = await import(`../js/viz/${card.viz}.js`);
      for (const c of card.conditions) if (c.viz_key) assert.ok(CONDITIONS.includes(c.viz_key), c.viz_key);
    }
  });
  test(`${file}: dấu $ khép kín`, () => {
    for (const s of strings(card)) for (const t of tokenize(s)) if (t.type === 'text') assert.ok(!t.value.includes('$'), s);
  });
}
