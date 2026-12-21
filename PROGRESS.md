# Progress: Layer 1

Working record for the `layer1` branch. A new session reads this file first and continues from "Next".
Nothing is pushed or merged without Thinh's approval.

## Status

| Step | State |
|---|---|
| 0. Inventory | done, 2026-12-21 |
| 1. Restructure the source library | plan written, **waiting for "đồng ý"** |
| 2. Open sources and text extraction | not started |
| 3. Layer 1 content map | not started (second approval stop) |
| 4. Site architecture | not started |
| 5. Content, by module | not started |
| 6. Finishing | not started |

**Next:** after approval, run the move described in `00_admin/MOVE_PLAN.csv` of the local library, then Step 2.

## Baseline (commit 74eebcb, Windows, Node 24, Python 3.14)

- `node --test`: 66 pass, 0 fail.
- `python -m unittest discover tests`: 7 pass.
- `python scripts/validate_cards.py`: 8 cards, 0 errors, 1 warning (`weierstrass` has no card yet). It crashes on a Windows console with a cp1252 code page (`UnicodeEncodeError`). Workaround: `PYTHONUTF8=1`. Fix in Step 4.
- 8 cards. `berge-maximum` is thin: 1 exercise with an empty solution, a 105-character proof sketch, and no `viz_key` on any condition although its simulation has four.
- All book citations in the 8 cards are unverified.

## Schema changes needed (v1 to v2)

- `tier` (1 to 8) becomes `layer` + `module` + `order`. `tier` is also used in `planned.json`, `sources.json`, `reading/ch6.json`, `js/core/cards.js` (`TIERS`), `js/index.js`, `js/sources.js`, `build_index.py` and the validator.
- Every text field becomes `{vi, en}`.
- New: `definitions`, `proof` (list of `claim` + `argument`), structured `sources`, `cased`, `notation`. `source` (string) is replaced by `sources`.
- Validator: hints are fixed at exactly 3 today; also add language pairs, `viz_key` against `CONDITIONS`, and no Vietnamese diacritics inside `$...$`.
- `tests/cards.test.mjs` and `tests/test_validate.py` encode v1. `test_missing_prereq_is_only_a_warning` relies on `weierstrass` being absent, so it needs a fixture.

## UI changes needed

- The header is copied into every HTML file. Build nav, language pill and theme button in one JS module.
- `vizkit.js`: labels, ARIA text and `num()` are Vietnamese only (decimal comma). They must follow the language and redraw on a switch.
- `render.js` picks `{vi, en}`; `exercise.js`, `review.js`, `roadmap.js`, `reading.js`, `sources.js` and `theme.js` hold hard-coded Vietnamese strings.
- `leitner.js` `questions()` builds sentences from card text, so it needs both languages.
- New pages: `layer.html`, `module.html`, `notation.html`, `method.html`. The home page changes from the prerequisite map to the mockup; the `#wires` logic moves to `module.html`.
- The mockup names the site "Economist Toolkit". The brief says "Theory Toolkit", which is used.

## Saved progress: constraints

- Records are keyed `card/<id>` in `localStorage` (`tt:progress`) and in the Google Sheet. Keep the 8 ids. No new `item_type` is needed, so the deployed Apps Script stays as it is.
- Hints are stored by exercise position (`tt:hints:<id>`). Existing exercises keep their positions; new ones are appended.
- The language key `lang` is shared with the personal site because both sites have the same origin. A choice made on one carries over to the other.

## Open items

- Sign convention for constraints: the existing `kkt-cq` card uses g ≥ 0, the mockup uses g ≤ 0. Settle in the Step 3 map and `notation.html`.
- Two of the three textbooks are scans without a text layer, so Step 2 needs OCR. OCR garbles formulas; a citation is marked `verified` only after looking at the page image.
