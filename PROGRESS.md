# Progress: Layer 1

Working record for the `layer1` branch. A new session reads this file first and continues from "Next".
Nothing is pushed or merged without Thinh's approval.

## Status

| Step | State |
|---|---|
| 0. Inventory | done, 2026-12-21 |
| 1. Restructure the source library | done, 2026-12-21: 92 files moved, hashes match, undo script tested |
| 2. Open sources and text extraction | done. 109 extracted folders; not yet confirmed that every course PDF has a `toc.json` |
| 3. Layer 1 content map | approved 2026-12-21: 39 cards, uhc in Border's sense, constraints g ≤ 0 |
| 4. Site architecture | done, 2026-12-21 |
| 5. Content, by module | 1.1 done and reviewed; 1.2 done and reviewed; 1.3 in progress. Order: 1.1, 1.2, 1.3, 1.4, 1.5, 1.7, 1.6, 1.8 |
| 6. Finishing | not started |

**Next:** module 1.3 (convex-sets-functions written; hessian-definiteness text written, viz and test pending; then quasiconcavity, separating-hyperplane, farkas-lemma). Per module: read the cited pages in `05_extracted`, write `cards-src/<id>.txt`, convert, write `js/viz/<id>.js` and `tests/<id>.test.mjs`, run the checks, then call `reviewer` with the math brief.

### Step 4 result
- Schema v2 for cards (`layer`, `module`, `order`, bilingual `{vi,en}` text, `definitions`, `proof` steps with `uses`, structured `sources`, `cased`, `notation`). `scripts/validate_cards.py` checks it, including style lint and `viz_key` against the simulation's `CONDITIONS`.
- `data/layers.json`: 5 layers, 28 modules. `scripts/build_index.py` writes layer → module → card.
- Cards are written as text in `cards-src/<id>.txt` and converted by `python scripts/card_from_text.py cards-src/<id>.txt` (no JSON escaping of LaTeX). The 8 existing cards were rebuilt this way; their ids are unchanged, so saved progress (`card/<id>`, `tt:hints:<id>`) keeps working. Exercises 1 to 3 of each card stay in their old positions.
- Pages: `index`, `layer`, `module`, `card`, `exercise`, `review`, `sources`, `roadmap`, `reading`, plus new `notation` and `method`. One shell module (`js/core/shell.js`) builds the header, the 5-layer nav with menus, the VI/EN pill and the dark-mode button on every page.
- Ink drawings: `js/core/drawings.js` (5 layers, 28 modules).
- KKT now uses g ≤ 0: ∇f = λ1∇g1 + λ2∇g2 with λ ≥ 0.

Checks on 2026-12-21:
- `node --test`: 66 pass. Updated tests: `cards.test.mjs` (v2 fields, both languages, three levels, `viz_key` set equal to `CONDITIONS`); `berge-maximum.test.mjs` (reads `viz_key` instead of the removed `conditionKey`); `modules.test.mjs` (KKT sign under g ≤ 0).
- `python -m unittest discover tests`: 7 pass. `test_validate.py` now breaks v2 fields (layer, module, language pair, empty sources, bad status, bad `uses`, Vietnamese inside a formula, em dash, "we", bad `viz_key`, missing level).
- `python scripts/validate_cards.py`: 0 errors; warnings are only prerequisites without a card yet.
- Browser check (Playwright, 21 pages, 375 and 1280 px, VI, EN and dark): no console error, no horizontal scroll, no KaTeX error, no text in the wrong language. Screenshots in `docs/screens/`.
- Not yet done: numeric tests for the numbers written into the rebuilt cards (envelope V = 3θ²/8; KKT V(b) = 1 + b^{1/3}; Berge exercise 2 demands; Brouwer q = 2/(a+3); Topkis −312 at (0.99, 0.1); Myerson s = (3−√3)/6 and revenue 5/12, 4/9 vs 1/3; Ramsey b and the non-concave example). They are added with each card's module in Step 5.

### Step 5 log
- **1.1** (5 cards: monotone-convergence, bolzano-weierstrass, cauchy-completeness, linear-difference, fixed-point-stability-1d). Reviewed. Fixed after review:
  - linear-difference: "1 is not a root" followed from condition 1, so it became a hypothesis of the theorem with its own pitfall.
  - fixed-point-stability-1d: differentiability is merged into the slope condition, and the kink example moved to a pitfall. The weaker form is now called a contraction toward x*, sufficient but not necessary. The exercise has κ ∈ (0, 4) and corrects the κ = 1 case.
  - bolzano-weierstrass: the closedness sentence is corrected. An Ok p. 50 source is added, and the card says that the extension to R^m is its own.
  - Tests that checked nothing were replaced (modulus from the actual roots; ln n unbounded).
- `scripts/check_map.py` now reads the printed page from the page's running head when it is near the voted offset. The voted offset was wrong for the MWG appendix (off by 6) and for Ok chapter A (off by 8); 25 printed pages were corrected.
- **1.2** (5 cards: metric-open-closed, compactness, continuity-metric, weierstrass, correspondences). uhc follows Border's open-neighbourhood definition. Part (e) of the correspondences card proves that MWG M.H.3 agrees with it for compact values. Checks: validator 18 cards, 0 errors; 143 node tests and 7 Python tests pass; browser check of 9 pages finds 0 problems.
- 1.2 review fixed:
  - correspondences: with a zero price, uhc is lost too, not only compactness.
  - The upper semicontinuity definitions now keep the local form separate from the global one (weierstrass, continuity-metric).
  - weierstrass (a) now gets compactness explicitly.
  - compactness: a proof step for completeness plus total boundedness is added, and the claim about where Heine–Borel holds is narrowed.
  - `uses` lists corrected; tests that checked nothing were replaced.
  - The berge-maximum uhc note now agrees with correspondences (e).
- Open question for Thinh (quasiconcavity card): MWG Theorem M.C.4 states an "if and only if" for the bordered Hessian condition. The "if" direction fails: x⁴ meets the condition everywhere but is not quasiconcave. Chiang 12.4 separates a necessary condition from a sufficient one.
- Web sources (osborne-*, quantecon-*) have `pdf_page` null. They are checked against the single extracted page of the web document.
- Still open from the 1.1 review (minor): CASED cross-references in `docs/layer1_map.md` differ from the cards for monotone-convergence and fixed-point-stability-1d; the cards are the record.

### For the final report
- `03_my-solutions/optimization/K12_Official_Solutions.tex`: line 441 drops a factor p1. Line 438 is right. Correct: c1* = (p1(w1+1) + p2(w2+1)) / (p1(1+β)) − 1. Lines 446, 447, 450 and the Part 7 formulas after line 454 carry the slip. Thinh chose to use the corrected formula on the site; the .tex file is not edited.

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

## Handoff (2026-12-21, usage limit reached)
Done since last entry:
- 1.3 complete (convex-sets-functions, hessian-definiteness, quasiconcavity, separating-hyperplane, farkas-lemma). It was reviewed and all findings are fixed (commit 7dd7d5b).
- Quasiconcavity decision: the card states the necessary condition (d) and the strict sufficient condition (e). MWG M.C.4's "iff" fails for x⁴. This is still to be confirmed with Thinh.
- 1.4 in progress: unconstrained-foc-soc, implicit-function and lagrange-equality are written, with simulations and tests (not yet reviewed).
Next:
1. 1.4: kkt-cq (migrate/extend), kkt-sufficiency, slater-saddlepoint, envelope and berge-maximum (extend + numeric tests). Then run the reviewer on 1.4 (math brief as in the 1.3 call).
2. Modules 1.5, 1.7, 1.6, 1.8. Then Step 6 (today's card, layer 2–5 pages, responsive/dark checks, screenshots, README). Then the final review and the push.
Commands: `cd D:\theory-toolkit; $env:PYTHONUTF8=1; python scripts/card_from_text.py cards-src/<id>.txt; python scripts/validate_cards.py; python scripts/build_index.py; node --test`
Nothing has been pushed; branch layer1 is local only.

## Demo published (2026-12-21)
Thinh asked for a demo on the web. `layer1` was fast-forwarded into `main` with 26 cards. Previous live version: 74eebcb.
Checks before publishing: 207 JS tests, 7 Python tests, validator 0 errors, 48 pages at 375/1280 px, VI/EN, light/dark (VI) with no console error, overflow or KaTeX error.
`kkt-cq`, `envelope` and `berge-maximum` are already migrated and extended; they only lack numeric tests of their exercises.
Cards still to write (14): kkt-sufficiency, slater-saddlepoint; linear-ode, linear-systems-2d, linearization, stable-manifold, phase-diagram; banach-fixed-point, tarski-fixed-point; bellman-principle, euler-tvc, pontryagin; supermodularity, milgrom-shannon.
Not reviewed yet: the 1.4 cards. Not done: Step 6 (README, screenshots) and the final review.
