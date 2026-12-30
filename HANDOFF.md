# Handoff (2026-12-30)

## Where things stand
- 154 cards (71 in layer 1, 83 in layer 2), 494 exercises, 3 exams (`math-1`, `micro-1`, `micro-2`). Work is paused at the owner's request.
- Layer 2 complete as planned: 2.1, 2.2, 2.3, 2.4, 2.5, 2.7, 2.8, 2.12. Each batch had one independent critical pass before publishing.
- Open in layer 2: 2.6 `aiyagari`, `krusell-smith`, `hank`; 2.9 `pledgeable-income`, `bank-runs`; 2.10 `time-inconsistency`, `sovereign-default`; 2.11 all five cards (`ricardo-dfs`, `heckscher-ohlin`, `krugman-melitz`, `eaton-kortum-gravity`, `spatial-equilibrium`).
- Written but not yet read independently, so not published: `income-fluctuation` (2.6), `modigliani-miller` and `debt-csv` (2.9).
- Next after that: layer 3 (specifications for 38 cards exist), exams for macro and econometrics, an independent pass over the layer 1 cards of 2026-12-22 and modules 1.4 to 1.8.
- Many `verified` entries of the new cards were confirmed at the abstract or through extracted text, and page numbers should be spot-checked.
- The sections below describe earlier work.


## Done
- Layer 1: all 40 cards of the content map are written and published on `main` (39 cards in modules 1.1 to 1.8 plus `myerson-ironing` in 2.4). Each has a proof, counterexamples, exercises at three levels and a simulation, in VI and EN.
- Last full run before publishing: 308 node tests pass, Python tests OK, validator 40 cards with 0 errors and 0 warnings, 135 of 140 citations verified.

- 2026-12-22: 22 cards added (modules 1.0, 1.9, 1.10; one card each in 1.2, 1.4 and 1.7, four in 1.6), each with a simulation. Numeric tests are in `tests/foundations.test.mjs`. The implicit function card now requires rank n for D_aF.
- 2026-12-22: 10 more cards (multivariable derivative, Fubini and Radon–Nikodym, Gaussian updating, multivariate CLT, stationary processes, general state Markov chains, convex conjugates, Hilbert projection, Hahn–Banach, Kolmogorov forward) and module 1.11. Tests in `tests/layer1-additions.test.mjs`. Proofs have not had an independent review. New `to_check` citations: Hopenhayn and Prescott 1992, Bewley 1972, SLP ch. 11 and 12, MWG 3.F.

## Layer 2
Order of work: 2.1, 2.7, 2.2, 2.3, 2.4, 2.8, 2.5, 2.6, 2.9, 2.10, 2.11. Module ids 2.1 to 2.6 are fixed; 2.7 to 2.11 are new and go in `layers.json` in study order, each with a drawing in `js/core/drawings.js`.

- **2.1 done (12 cards):** preference-utility, choice-warp, marshallian-demand, indirect-utility-roy, expenditure-hicksian, slutsky, integrability, revealed-preference-afriat, welfare-cv-ev, gorman-aggregation, production-profit, cost-returns. Tests in `tests/layer2-consumer.test.mjs`. Checked in the browser at 1280 light VI and 375 dark EN.
- **2.7 done (6 cards):** expected-utility, risk-aversion, portfolio-insurance, prudence-saving, subjective-ambiguity, blackwell-information. Tests in `tests/layer2-uncertainty.test.mjs`. Read first: `subjective-ambiguity` steps 3 to 5, `blackwell-information` steps 3 and 4, `portfolio-insurance` (e).
- Cited without proof in 2.7: expected utility on an interval of outcomes with weak continuity; Savage's theorem; Ross 1981; variational preferences (Maccheroni, Marinacci, Rustichini 2006); Blackwell 1953 for general signal spaces; Lehmann 1988.
- Sources in 2.7: lecture notes and Gilboa and Schmeidler 1989 were opened at the stated PDF page. Kimball 1989, Ellsberg 1961 (RAND version), Rothschild and Stiglitz 1976 and Hirshleifer 1971 were read as extracted text, so only the printed page is given. Entries marked Abstract were checked at the abstract only. `to_check`: MWG 6.B and 6.C, Pratt 1964, Hoy and Robson 1981, Leland 1968, Hall 1978, Anscombe and Aumann 1963, Arrow 1963.
- Differences from the plan in 2.7: the Gilboa and Schmeidler theorem is proved for finitely many states, not only cited, and Anscombe and Aumann follows from it; Arrow's deductible theorem is added to portfolio-insurance.
- **Review of 2.7 (2026-12-23):** two independent critical passes before publishing. No main theorem or proof was wrong. Ten wrong sentences and seventeen gaps outside the main proofs were fixed. Still open: a reading by a human theorist.
- **2.2 done (7 cards):** walrasian-equilibrium, first-welfare-theorem, second-welfare-theorem, equilibrium-existence, excess-demand-smd, core-equivalence, arrow-debreu-securities. Tests in `tests/layer2-equilibrium.test.mjs`. Read first: `excess-demand-smd` (c) and (e), `core-equivalence` (c), `arrow-debreu-securities` (b)(ii), `equilibrium-existence` (b).
- Cited without proof in 2.2: Sonnenschein, Mantel and Debreu; existence with excess demand correspondences; Starr 1969; Aumann 1964.
- Sources in 2.2: the lecture notes and Debreu and Scarf 1963 were opened at the stated PDF page. Arrow 1964, Debreu 1975, Negishi 1960, Bhagwati 1958, Arrow and Debreu 1954 and Aumann 1964 were read as extracted text, so only the printed page is given. Entries marked Abstract were checked at the abstract only. `to_check`: the MWG references and Shell 1971.
- Differences from the plan in 2.2: `walrasian-equilibrium` also proves existence with two goods, which is where endowments on the boundary matter; the inequality behind uniqueness and stability is proved for any number of goods without differentiability; `core-equivalence` proves Debreu and Scarf with strictly monotone preferences instead of interior endowments.
- **Review of 2.2 (2026-12-23):** two independent critical passes before publishing. No main theorem was wrong and no proof failed. Three wrong sentences, one missing hypothesis in `arrow-debreu-securities` (e), and about thirty gaps and small points were fixed. The changed text has not had a second independent reading. Still open: a reading by a human theorist.
- **Review of 2.1 (2026-12-22):** three independent critical passes covered all 12 cards line by line (statements, proofs, counterexamples, exercises, simulations). No main theorem or proof was wrong. Twelve wrong sentences or counterexamples and about thirty gaps and small points were found and fixed. Still open: a reading by a human theorist. Read first: `integrability` (a2 to c2), `gorman-aggregation` (c, d), `preference-utility` (c1 to c3).
- Cited without proof in 2.1: Hurwicz and Uzawa 1971 for merely differentiable demand; smooth dependence of ODE solutions on parameters; Cantor's isomorphism theorem; Debreu's gap lemma and the order-density criterion; Richter's congruence theorem; Willig 1976 bounds; Eisenberg's aggregation theorem.
- Sources in 2.1: every `verified` lecture-note or textbook entry was opened at the stated PDF page. `verified` articles were checked at the abstract only. `to_check`: the 12 MWG references, Acemoglu ch. 5, Willig 1976, Hanemann 1991, Hausman 1981, Deaton and Muellbauer 1980.
- Prerequisites that differ from the plan: Afriat uses `choice-warp` and `convex-sets-functions` instead of `farkas-lemma` (constructive proof); `welfare-cv-ev` uses `slutsky`; `gorman-aggregation` adds `integrability`; `cost-returns` adds `expenditure-hicksian` and `lagrange-equality`.

## Not done (layer 1)
- **Layer 1 has no synthesis problem set** that combines several cards.
- 16 layer 1 citations are still `to_check`.
0. **Independent reading of the 32 cards added on 2026-12-22.** They have numeric tests, but their proofs have not been read independently yet.
1. **Independent math review of modules 1.4 to 1.8.** Only 1.1 to 1.3 were reviewed. Cards in 1.4 to 1.8 were checked by the author's own numeric tests only.
2. Numeric tests for the exercises of the 8 oldest cards (kkt-cq, envelope, berge-maximum, brouwer-kakutani, topkis, myerson-ironing, ramsey-phase, contraction-vfi).
3. README still describes the v1 structure. It needs schema v2, `cards-src/`, and how to add a card or a layer.
4. Final check of every page at 375, 768 and 1280 px, light and dark (tap targets, focus, overflow), and new screenshots in `docs/screens/`. The last check of all pages was at 26 cards; later cards were checked one by one at 375 dark and 1280 light.
5. Layer 2 to 5 pages: confirm that every planned module is listed and reads well.
6. Five citations remain `to_check` because no legal copy was found: Blackwell 1965, Kuhn and Tucker 1951, Arrow and Enthoven 1961, Myerson 1981, Topkis 1978.

## Open question for Thinh
- MWG Theorem M.C.4 states an "if and only if" that fails for x^4. The quasiconcavity card gives a necessary and a strict sufficient condition instead.

## Commands
```
python scripts/card_from_text.py cards-src/<id>.txt
python scripts/validate_cards.py
python scripts/build_index.py
node --test
python -m unittest discover tests
python -m http.server
```
On Windows set `PYTHONUTF8=1`. Publish: push `layer1`, then `git push origin layer1:main`.

## Màu
- Năm màu phụ `--h1..--h5` khai báo trong `css/base.css` (cặp sáng, tối). Gắn `data-hue="1..5"` lên một phần tử để mọi thứ bên trong dùng `--hue`, `--hue-s` (nền nhạt), `--hue-l` (viền).
- Tầng n dùng màu n. Module lấy màu từ `moduleHue` trong `js/core/cards.js`; module mới tự có màu.
- Trên thẻ: trực giác `--h2`, ứng dụng `--h3`, bẫy `--h4`. Đỏ `--broken` chỉ dành cho điều kiện bị phá và trích dẫn chưa đối chiếu.
