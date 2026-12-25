# Theory Toolkit

Sổ tay toán sống cho economic theory. Mỗi định lý có một mô phỏng, trong đó từng điều kiện bật tắt được để thấy kết luận hỏng ra sao.

Web: https://buiducthinh4869.github.io/theory-toolkit/

HTML, CSS và JS thuần, không có bước build. Thư viện ngoài (KaTeX, D3, font) lấy từ cdn.jsdelivr.net.

## Chạy trên máy

```
python3 -m http.server
```

Mở http://localhost:8000. Mở thẳng file bằng `file://` sẽ không tải được thẻ.

## Các trang

- `index.html` bản đồ, `layer.html?l=` một tầng, `module.html?m=` một module (thứ tự học, bài tập, bài báo gốc).
- `card.html?id=` một thẻ: câu hỏi, trực giác, định nghĩa, phát biểu, điều kiện kèm phản ví dụ, chứng minh, ứng dụng, bẫy, mô phỏng, nối với thẻ khác, nguồn.
- `exercise.html?id=` bài tập của một thẻ, `problems.html` ngân hàng bài tập (lọc theo module và mức, rút ngẫu nhiên thành đề).
- `exams.html`, `exam.html?id=` đề thi tổng hợp có đồng hồ và tự chấm; `exam.html?mix=the-a.2,the-b.3` là đề rút từ ngân hàng, địa chỉ giữ nguyên đề.
- `roadmap.html` lịch năm nhất PhD và tiêu chí “đủ”, `review.html` ôn tập theo hộp Leitner, `reading.html?ch=` đọc kèm giáo trình.
- `notation.html` ký hiệu, `sources.html` nguồn, `method.html` cách viết và kiểm chứng.
- Tìm kiếm ở mọi trang: nút Tìm, phím `/` hoặc `Ctrl K`. Gõ không dấu cũng được.

## Nội dung tầng 1

71 thẻ trong 12 module: 1.0 chứng minh và giải tích cơ bản, 1.1 đến 1.8 như cũ, 1.9 đại số tuyến tính và đạo hàm nhiều biến, 1.10 độ đo và xác suất, 1.11 giải tích hàm. Nguồn viết của mỗi thẻ là `cards-src/<id>.txt`. Mô phỏng ngắn dùng `js/core/simple.js`.

## Nội dung tầng 2

Đang viết theo thứ tự 2.1, 2.7, 2.2, 2.3, 2.4, 2.8, 2.5, 2.6, 2.9, 2.10, 2.11. Đã có 26 thẻ: trọn module 2.1 (12 thẻ người tiêu dùng và nhà sản xuất), trọn module 2.7 (6 thẻ lựa chọn trong bất định), trọn module 2.2 (7 thẻ cân bằng tổng thể) và `myerson-ironing` ở 2.4. Thẻ tầng 2 ghi nguồn trực tiếp bằng `@@ src` trong `cards-src/<id>.txt`, không dùng `data/layer1_map.json`. Test số ở `tests/layer2-<module>.test.mjs`.

## Thêm nội dung

Thẻ và đề thi viết bằng văn bản thường, rồi chuyển sang JSON. Không sửa tay file trong `data/cards/`, `data/exams/` và các file chỉ mục.

1. **Thẻ:** viết `cards-src/<id>.txt` (định dạng ghi ở đầu `scripts/card_from_text.py`, mẫu tốt: `first-welfare-theorem.txt`), viết mô phỏng `js/viz/<id>.js`, rồi chạy
   ```
   python3 scripts/card_from_text.py cards-src/<id>.txt
   ```
2. **Đề thi:** viết `exams-src/<id>.txt` (định dạng ghi ở đầu `scripts/exam_from_text.py`, tổng điểm 100), rồi chạy
   ```
   python3 scripts/exam_from_text.py exams-src/<id>.txt
   ```
3. **Nguồn:** thêm một mục vào `data/sources.json`. `url` để trống nếu không chắc. Trong thẻ, `verified` nghĩa là đã mở nguồn và thấy đúng kết quả ở chỗ ghi; còn lại là `to_check`.
4. **Module:** `data/layers.json`. Module mới cần một hình trong `js/core/drawings.js`. Đặt `status` là `open` khi có thẻ.
5. Công thức viết trong `$...$` hoặc `$$...$$`, đậm `**...**`, nghiêng `*...*`, dòng trống tách đoạn, các dòng mở bằng `- ` thành danh sách. Không đặt chữ tiếng Việt có dấu bên trong công thức.
6. Kiểm tra và dựng lại chỉ mục:
   ```
   python3 scripts/build_index.py
   node --test
   python3 -m unittest discover tests
   ```
   `build_index.py` kiểm tra mọi file rồi ghi `index.json`, `terms.json`, `citations.json`, `exercises.json`, `papers.json`. Prereq trỏ tới thẻ chưa có chỉ bị cảnh báo.
7. Commit dữ liệu cùng các file chỉ mục, push lên `main`. GitHub Pages tự cập nhật sau khoảng một phút.

Trường tùy chọn của thẻ: `hook`, `viz`, và `viz_key` trong từng điều kiện. `viz_key` nối điều kiện với nút phá cùng tên trong `js/viz/<viz>.js`. Thiếu trường nào thì phần đó ẩn đi.

`data/planned.json` giữ các ô mờ trên bản đồ. Thêm thẻ cùng `id` thì ô tự thành thẻ thật. Đọc kèm giáo trình nằm ở `data/reading/ch<N>.json`.

Repo công khai: không đưa file sách hay đoạn chép nguyên văn vào đây. Bài tập của sách chỉ dẫn số.

## Thêm một mô phỏng

File `js/viz/<id>.js` xuất hai thứ:

- `CONDITIONS`: danh sách tên điều kiện, trùng với `viz_key` trong thẻ.
- `mount(container, { onConditionChange })`, trả về `{ setCondition(name, holds), destroy() }`.

Cách ngắn hơn là `mount = simple({...})` trong `js/core/simple.js`: khai báo trạng thái, slider, hình và câu kết luận. Phần toán viết thành hàm thuần để test bằng node. `js/core/vizkit.js` có sẵn nút điều kiện, slider và trục ô ly.

## Đồng bộ tiến độ với Google Sheet (tùy chọn)

Không cài thì tiến độ vẫn lưu trên từng trình duyệt. Sheet có các cột `item_type, item_id, box, last_review, next_due, hints_used, read_status, updated_at`. `item_type` là `card`, `section` (mục sách) hoặc `criterion` (tiêu chí “đủ”).

1. Tạo một Google Sheet riêng tư. Mở Tiện ích mở rộng > Apps Script.
2. Dán nội dung `apps-script/Code.gs`, lưu.
3. Chạy hàm `setup` một lần. Khóa đồng bộ hiện trong Nhật ký thực thi.
4. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
5. Trên web, mở Ôn tập > Nối Google Sheet. Dán địa chỉ `/exec` và khóa. Làm lại bước này trên điện thoại.

Không đưa khóa hay ID sheet vào repo. Đổi khóa: xóa `KEY` trong Script Properties rồi chạy lại `setup`.

## Test

```
node --test
python3 -m unittest discover tests
```

## Deploy GitHub Pages

Settings > Pages > Deploy from a branch > `main`, thư mục `/ (root)`. Repo này đã bật sẵn.

## Chỗ mô phỏng khác với mô tả ban đầu

- **Envelope.** Thêm ràng buộc x ≤ 1 không làm V gãy tại θ = 1: đạo hàm hai phía đều bằng 1, chỉ x*(θ) gãy. Nút phá là “nghiệm duy nhất”, với x ∈ {0, 2}. Ràng buộc x ≤ 1 vẫn có nút riêng để tự kiểm tra.
- **Matching pennies.** Chỉ cho chiến lược thuần làm hỏng “miền lồi”, không phải “giá trị lồi”, vì mỗi best response khi đó có đúng một phần tử. Hai điều kiện có hai nút riêng.
- **Thẻ Berge.** Một câu trong phần bẫy được sửa: giá bằng 0 làm hỏng compact và uhc của tập ngân sách, thu nhập bằng 0 mới làm hỏng lhc.
