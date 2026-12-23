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

`index.html` bản đồ, `roadmap.html` lộ trình và tiêu chí “đủ”, `card.html?id=` công cụ, `reading.html?ch=` đọc kèm giáo trình, `review.html` ôn tập, `exercise.html?id=` bài tập, `sources.html` nguồn.

## Nội dung tầng 1

71 thẻ trong 12 module: 1.0 chứng minh và giải tích cơ bản, 1.1 đến 1.8 như cũ, 1.9 đại số tuyến tính và đạo hàm nhiều biến, 1.10 độ đo và xác suất, 1.11 giải tích hàm. Nguồn viết của mỗi thẻ là `cards-src/<id>.txt`. Mô phỏng ngắn dùng `js/core/simple.js`.

## Nội dung tầng 2

Đang viết theo thứ tự 2.1, 2.7, 2.2, 2.3, 2.4, 2.8, 2.5, 2.6, 2.9, 2.10, 2.11. Đã có 26 thẻ: trọn module 2.1 (12 thẻ người tiêu dùng và nhà sản xuất), trọn module 2.7 (6 thẻ lựa chọn trong bất định), trọn module 2.2 (7 thẻ cân bằng tổng thể) và `myerson-ironing` ở 2.4. Thẻ tầng 2 ghi nguồn trực tiếp bằng `@@ src` trong `cards-src/<id>.txt`, không dùng `data/layer1_map.json`. Test số ở `tests/layer2-<module>.test.mjs`.

## Thêm nội dung

1. Đặt file vào đúng chỗ:
   - Thẻ: `data/cards/<id>.json`. Tên file trùng `id`. Xem `berge-maximum.json` làm mẫu.
   - Đọc kèm: `data/reading/ch<N>.json`. File `ch6.json` hiện chỉ là MẪU, thay bằng nội dung thật.
   - Nguồn: thêm một mục vào `data/sources.json`. `url` để trống nếu không chắc.
2. Công thức viết trong `$...$` hoặc `$$...$$`. Chữ đậm viết `**...**`. Dòng trống tách đoạn. Không đặt chữ tiếng Việt có dấu bên trong công thức.
3. Chạy:
   ```
   python3 scripts/validate_cards.py
   python3 scripts/build_index.py
   ```
   Prereq hoặc `card_id` trỏ tới thẻ chưa có chỉ bị cảnh báo, không chặn.
4. Commit dữ liệu cùng `data/index.json`, push lên `main`. GitHub Pages tự cập nhật sau khoảng một phút.

Trường tùy chọn của thẻ: `hook`, `viz`, và `viz_key` trong từng điều kiện. `viz_key` nối điều kiện với nút phá cùng tên trong `js/viz/<viz>.js`. Thiếu trường nào thì phần đó ẩn đi.

`data/planned.json` giữ các ô mờ trên bản đồ. Thêm thẻ cùng `id` thì ô tự thành thẻ thật.

Repo công khai: không đưa file sách hay đoạn chép nguyên văn vào đây. Bài tập của sách chỉ dẫn số.

## Thêm một mô phỏng

File `js/viz/<id>.js` xuất hai thứ:

- `CONDITIONS`: danh sách tên điều kiện, trùng với `viz_key` trong thẻ.
- `mount(container, { onConditionChange })`, trả về `{ setCondition(name, holds), destroy() }`.

Phần toán viết thành hàm thuần để test bằng node. `js/core/vizkit.js` có sẵn nút điều kiện, slider và trục ô ly.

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
