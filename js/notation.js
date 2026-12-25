import { loadTerms } from './core/cards.js';
import { bi, h } from './core/render.js';
import { initShell } from './core/shell.js';
import { both, fail, opening, part } from './core/parts.js';

const root = document.getElementById('page');
// Quy ước chung cho mọi thẻ. Ký hiệu riêng của từng thẻ lấy từ trường notation trong data/cards.
const GROUPS = [
  [{ vi: 'Tập hợp và không gian', en: 'Sets and spaces' }, [
    ['$\\mathbb{N},\\ \\mathbb{R},\\ \\mathbb{R}^n$', { vi: 'số tự nhiên (từ $1$, trừ khi ghi khác), số thực, không gian $n$ chiều', en: 'natural numbers (from $1$ unless stated otherwise), real numbers, $n$-dimensional space' }],
    ['$\\mathbb{R}^n_+,\\ \\mathbb{R}^n_{++}$', { vi: 'véctơ có mọi tọa độ $\\ge0$, và có mọi tọa độ $>0$', en: 'vectors with all coordinates $\\ge0$, and with all coordinates $>0$' }],
    ['$x\\ge y,\\ x\\gg y$', { vi: 'so theo từng tọa độ: $x_i\\ge y_i$ với mọi $i$; $x_i>y_i$ với mọi $i$', en: 'coordinatewise: $x_i\\ge y_i$ for all $i$; $x_i>y_i$ for all $i$' }],
    ['$A\\subseteq B,\\ A\\setminus B$', { vi: 'tập con (có thể bằng), hiệu của hai tập', en: 'subset (possibly equal), set difference' }],
    ['$(S,\\rho)$', { vi: 'không gian metric với khoảng cách $\\rho$', en: 'metric space with distance $\\rho$' }],
    ['$|x|,\\ \\|f\\|$', { vi: 'chuẩn Euclid của véctơ; sup norm của hàm', en: 'Euclidean norm of a vector; sup norm of a function' }],
    ['$F:X\\rightrightarrows Y$', { vi: 'correspondence: mỗi $x$ ứng với một tập $F(x)\\subseteq Y$', en: 'correspondence: each $x$ is assigned a set $F(x)\\subseteq Y$' }]]],
  [{ vi: 'Hàm và đạo hàm', en: 'Functions and derivatives' }, [
    ['$\\nabla f(x),\\ D^2f(x)$', { vi: 'gradient (véctơ đạo hàm riêng) và ma trận Hessian', en: 'gradient (vector of partial derivatives) and Hessian matrix' }],
    ['$f_\\theta$', { vi: 'đạo hàm riêng của $f$ theo $\\theta$', en: 'partial derivative of $f$ in $\\theta$' }],
    ['$x\\cdot y$', { vi: 'tích vô hướng', en: 'inner product' }],
    ['$A^\\top$', { vi: 'ma trận chuyển vị', en: 'transpose of a matrix' }],
    ['$x\\wedge y,\\ x\\vee y$', { vi: 'min và max từng tọa độ', en: 'coordinatewise minimum and maximum' }]]],
  [{ vi: 'Tối ưu', en: 'Optimization' }, [
    ['$\\max f(x)$ s.t. $g_i(x)\\le0$', { vi: 'bài toán chuẩn. Ràng buộc luôn viết dạng $g\\le0$', en: 'standard problem. Constraints are always written as $g\\le0$' }],
    ['$\\lambda_i\\ge0$', { vi: 'nhân tử của $g_i\\le0$, với $\\nabla f=\\sum_i\\lambda_i\\nabla g_i$ tại nghiệm', en: 'multiplier of $g_i\\le0$, with $\\nabla f=\\sum_i\\lambda_i\\nabla g_i$ at the solution' }],
    ['$V(\\theta),\\ X^*(\\theta)$', { vi: 'hàm giá trị và tập nghiệm khi tham số là $\\theta$', en: 'value function and set of maximizers at the parameter $\\theta$' }],
    ['$x^*$', { vi: 'nghiệm, hoặc điểm bất động. Ngữ cảnh nói rõ', en: 'a solution, or a fixed point. The context says which' }]]],
  [{ vi: 'Động học', en: 'Dynamics' }, [
    ['$x_{t+1}=f(x_t),\\ \\dot x=f(x)$', { vi: 'thời gian rời rạc và liên tục. Dấu chấm là đạo hàm theo thời gian', en: 'discrete and continuous time. The dot is the derivative in time' }],
    ['$\\beta,\\ \\rho$', { vi: 'hệ số chiết khấu (rời rạc), tỷ lệ chiết khấu (liên tục)', en: 'discount factor (discrete time), discount rate (continuous time)' }],
    ['$\\alpha,\\ \\delta,\\ \\sigma$', { vi: 'độ co giãn của sản lượng theo vốn, khấu hao, hệ số CRRA', en: 'capital elasticity of output, depreciation, CRRA coefficient' }]]],
  [{ vi: 'Từ dùng', en: 'Words' }, [
    [{ vi: 'tăng, tăng ngặt', en: 'increasing, strictly increasing' }, { vi: 'trang viết không giảm cho $\\ge$ và tăng ngặt cho $>$ khi sự khác biệt có ý nghĩa', en: 'the site writes nondecreasing for $\\ge$ and strictly increasing for $>$ whenever the difference matters' }],
    [{ vi: 'uhc', en: 'uhc' }, { vi: 'định nghĩa bằng lân cận mở. Xem thẻ Correspondence và thẻ Berge', en: 'defined with open neighbourhoods. See the Correspondences and Berge cards' }]]],
];
(async () => {
  const [{ index }, terms] = await Promise.all([initShell(), loadTerms().catch(() => ({}))]);
  const table = rows => h('dl', { cls: 'notes' }, ...rows.flatMap(([s, m]) => [h('dt', {}, bi(s)), h('dd', {}, bi(m))]));
  root.replaceChildren(opening({ vi: 'Ký hiệu', en: 'Notation' }, h('p', { cls: 'lede plain' }, both('Một ký hiệu giữ một nghĩa trên cả trang. Khi một nguồn dùng quy ước khác, thẻ ghi rõ.', 'A symbol keeps one meaning across the site. When a source uses another convention, the card says so.'))),
    ...GROUPS.map(([title, rows]) => part(null, title, null, table(rows))),
    ...(index?.layers ?? []).flatMap(l => l.modules.map(m => [l, m, m.cards.filter(c => terms[c.id]?.notation.length)]).filter(([, , cs]) => cs.length)).map(([, m, cs]) =>
      part(null, { vi: `${m.id} ${m.title.vi}`, en: `${m.id} ${m.title.en}` }, { vi: 'Ký hiệu riêng của từng thẻ', en: 'Symbols specific to each card' },
        ...cs.map(c => h('details', {}, h('summary', {}, bi(c.title)), table(terms[c.id].notation.map(n => [n.symbol, n.meaning])), h('p', { cls: 'go' }, h('a', { href: `card.html?id=${c.id}` }, both('Mở thẻ', 'Open the card'))))))));
})().catch(fail(root));
