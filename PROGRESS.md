# Progress: Layer 1

Working record for the `layer1` branch. A new session reads this file first and continues from "Next".
Nothing is pushed or merged without Thinh's approval.

## Status

| Step | State |
|---|---|
| 0. Inventory | done, 2026-12-21 |
| 1. Restructure the source library | done, 2026-12-21: 92 files moved, hashes match, undo script tested |
| 2. Open sources and text extraction | done except the OCR of MWG, which was still running at the time of writing |
| 3. Layer 1 content map | written, **waiting for approval** |
| 4. Site architecture | not started |
| 5. Content, by module | not started |
| 6. Finishing | not started |

**Next:** after Thinh approves the map, Step 4 (schema v2, pages, nav, bilingual). Then Step 5, one module at a time.

Commands, run in the library root:
- `python 00_admin/extract_text.py` resumes the text extraction (finished pages are skipped).
- `python 00_admin/build_toc.py` rebuilds every `toc.json`. Run it once after the MWG OCR ends.
- `python 00_admin/download_open.py` rebuilds `MANIFEST.csv`; files already present are kept.

In this repo: `python scripts/check_map.py --library <library root>` checks every citation in the map against the extracted page and rewrites `docs/layer1_map.md`.

## Findings from Steps 2 and 3

- The local Acemoglu draft ends with chapter 15 and the references. Chapters 16 to 31, including the mathematical appendix, are in its contents list only. `roadmap.html` and `data/sources.json` cite chapters 16, 17, 29, 30 and 31, so those citations cannot be checked here.
- Chiang states few numbered theorems, and OCR misreads their Roman numerals. Cite it by section.
- Kuhn and Tucker (1951) and Blackwell (1965): Project Euclid answered the download with a web page. Cite only. Topkis (1978): no author or university copy found. Cite only.
- Upper hemicontinuity has two non-equivalent definitions in the sources. MWG M.H.3: closed graph, and bounded images of compact sets. Border, Definition 10: the open-neighbourhood definition. They agree for compact values. The constant correspondence with value R is uhc under Border and not under MWG.
- `check_map.py` confirms that a result is on the stated page. It does not check that the card states it correctly; that is Step 5 and the reviewer.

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

- Sign convention for constraints: the existing `kkt-cq` card uses g ≥ 0, the mockup uses g ≤ 0. MWG and Osborne write g ≤ c, Border g ≥ 0. Proposed: g ≤ 0.
- Two cards proposed beyond the agreed minimum: `slater-saddlepoint` (1.4) and `stable-manifold` (1.5).
- Two of the three textbooks are scans without a text layer, so Step 2 needs OCR. OCR garbles formulas; a citation is marked `verified` only after looking at the page image.
