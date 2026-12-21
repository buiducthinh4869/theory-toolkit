// Kiểm tra cơ bản cho mọi thẻ (schema v2): trường bắt buộc, song ngữ, dấu $ khép kín, viz_key khớp CONDITIONS của mô phỏng.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { tokenize } from '../js/core/render.js';

const dir = new URL('../data/cards/', import.meta.url);
const REQUIRED = ['id', 'layer', 'module', 'order', 'title', 'hook', 'intuition', 'definitions', 'statement', 'conditions', 'proof_sketch', 'proof', 'econ_use', 'pitfalls', 'prereqs', 'exercises', 'sources', 'cased', 'notation', 'viz'];
const bilingual = o => o && typeof o === 'object' && typeof o.vi === 'string' && typeof o.en === 'string' && o.vi.trim() && o.en.trim();
const strings = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];

for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) {
  const card = JSON.parse(readFileSync(new URL(file, dir)));
  test(`${file}: schema`, async () => {
    for (const k of REQUIRED) assert.ok(k in card, `thiếu ${k}`);
    assert.equal(card.id, file.replace('.json', ''));
    for (const k of ['title', 'hook', 'intuition', 'statement', 'proof_sketch']) assert.ok(bilingual(card[k]), k);
    for (const e of card.exercises) { assert.ok(e.hints.length >= 1); assert.ok(bilingual(e.solution)); }
    assert.deepEqual([...new Set(card.exercises.map(e => e.level))].sort(), [1, 2, 3]);
    assert.ok(card.sources.length > 0 && card.proof.length > 0);
    const { CONDITIONS } = await import(`../js/viz/${card.viz}.js`);
    assert.deepEqual(card.conditions.map(c => c.viz_key).filter(Boolean).sort(), [...CONDITIONS].sort());
  });
  test(`${file}: dấu $ khép kín`, () => {
    for (const s of strings(card)) for (const t of tokenize(s)) if (t.type === 'text') assert.ok(!t.value.includes('$'), s);
  });
}
