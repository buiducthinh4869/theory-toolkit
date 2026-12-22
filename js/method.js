import { allCards } from './core/cards.js';
import { biRich, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { both, fail, opening, part } from './core/parts.js';

const root = document.getElementById('page');
(async () => {
  const { index } = await initShell(), cites = index?.citations ?? [], ok = cites.filter(c => c.status === 'verified').length, cards = index ? allCards(index).filter(c => c.ready).length : 0;
  const P = (title, vi, en) => part(null, title, null, biRich({ vi, en }));
  root.replaceChildren(opening({ vi: 'Trang này được viết và kiểm chứng thế nào', en: 'How this site is written and checked' },
    h('p', { cls: 'lede plain' }, both(`Trang có ${cards} thẻ đã viết. ${ok}/${cites.length} trích dẫn đã đối chiếu với nguồn.`, `The site has ${cards} written cards. ${ok} of ${cites.length} citations have been checked against the source.`))),
  P({ vi: 'Biên soạn', en: 'Editor' },
    'Bùi Đức Thịnh biên soạn và duyệt nội dung. Bài tập một phần được viết lại từ lời giải cho các đề ôn CASED. Không đoạn nào chép lời của các tác giả được dẫn nguồn.\n\nNếu bạn thấy lỗi, hãy mở một issue trên GitHub.',
    'Bui Duc Thinh edits and reviews the content. Some exercises are adapted from solutions to CASED practice problems. No passage quotes the cited authors.\n\nIf you find an error, please open an issue on GitHub.'),
  P({ vi: 'Một thẻ gồm những gì', en: 'What a card contains' },
    'Mỗi thẻ phát biểu một kết quả với mọi giả thiết, miền và lượng từ. Mỗi điều kiện có vai trò, một phản ví dụ cụ thể, và dạng yếu hơn nếu có. Phản ví dụ phá đúng một điều kiện, các điều kiện khác vẫn đúng.\n\nChứng minh viết đủ bước. Mỗi bước ghi nó dùng điều kiện nào. Khi bạn phá một điều kiện trong mô phỏng, các bước dùng nó được đánh dấu đỏ. Kết quả nào chỉ trích dẫn mà không chứng minh thì bước đó nói rõ.',
    'Each card states one result with all hypotheses, domains and quantifiers. Each condition has a role, a concrete counterexample, and a weaker form where one exists. A counterexample violates exactly one condition while the others hold.\n\nProofs are written without skipped steps. Each step lists the conditions it uses. When you break a condition in the simulation, the steps that use it are marked in red. If a result is cited and not proved, the step says so.'),
  P({ vi: 'Nguồn', en: 'Sources' },
    'Một trích dẫn chỉ được ghi đã đối chiếu khi định lý hoặc mục đó được tìm thấy ở đúng trang hoặc đúng mục ghi của nguồn. Mọi trích dẫn khác hiện chữ đỏ: cần đối chiếu. Một số bài báo và sách không có bản mở hợp pháp, nên chỉ được trích dẫn.\n\nSố trang là của bản được dùng để đối chiếu và có thể khác bản in khác.',
    'A citation is marked verified only when the theorem or section was found on the stated page or in the stated section of the source. Every other citation is shown in red: to check. Some articles and books have no legal open copy, so they are only cited.\n\nPage numbers refer to the copy that was checked and may differ in other editions.'),
  P({ vi: 'Kiểm tra bằng số', en: 'Numerical checks' },
    'Phần toán của mỗi mô phỏng là hàm thuần, tách khỏi phần vẽ. Các bài test chạy những hàm đó và so với vét lưới, sai phân hoặc nghiệm đóng. Phần lớn phản ví dụ và con số trong lời giải cũng có test riêng. Test bằng số không thay chứng minh.',
    'The mathematics of each simulation is a set of pure functions, separate from the drawing. The tests run these functions and compare them with grid search, finite differences or closed forms. Most counterexamples and numbers in solutions also have a test of their own. A numerical test does not replace a proof.'),
  P({ vi: 'Mô phỏng và màu sắc', en: 'Simulations and colour' },
    'Mô phỏng là ví dụ minh họa, không phải chứng minh. Màu đỏ dùng cho hai việc: một điều kiện đang bị phá, và một trích dẫn chưa đối chiếu.\n\nMỗi tầng có một màu, và trong một tầng mỗi module có màu riêng. Trên trang thẻ, trực giác luôn ở nền nâu, ứng dụng ở nền xanh rêu, bẫy thường gặp ở nền vàng đất.',
    'A simulation is an illustration, not a proof. Red has two uses: a condition that is broken, and a citation that has not been checked.\n\nEach layer has a colour, and within a layer each module has its own. On a card, intuition is always on brown, applications on sage green and common pitfalls on ochre.'));
})().catch(fail(root));
