# Handoff (2026-12-21)

## Done
- Layer 1: all 40 cards of the content map are written and published on `main` (39 cards in modules 1.1 to 1.8 plus `myerson-ironing` in 2.4). Each has a proof, counterexamples, exercises at three levels and a simulation, in VI and EN.
- Last full run before publishing: 308 node tests pass, Python tests OK, validator 40 cards with 0 errors and 0 warnings, 135 of 140 citations verified.

- 2026-12-22: 22 cards added (modules 1.0, 1.9, 1.10; one card each in 1.2, 1.4 and 1.7, four in 1.6), each with a simulation. Numeric tests are in `tests/foundations.test.mjs`. The implicit function card now requires rank n for D_aF.
- 2026-12-22: 10 more cards (multivariable derivative, Fubini and Radon–Nikodym, Gaussian updating, multivariate CLT, stationary processes, general state Markov chains, convex conjugates, Hilbert projection, Hahn–Banach, Kolmogorov forward) and module 1.11. Tests in `tests/layer1-additions.test.mjs`. Proofs have not had an independent review. New `to_check` citations: Hopenhayn and Prescott 1992, Bewley 1972, SLP ch. 11 and 12, MWG 3.F.

## Not done
0. **Independent reading of the 22 new cards.** They have numeric tests, but their proofs have not been read independently yet.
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
