# Theory Toolkit

Sổ tay toán sống cho economic theory. Mỗi định lý có một mô phỏng, trong đó từng điều kiện bật tắt được để thấy kết luận hỏng ra sao.

Web: https://buiducthinh4869.github.io/theory-toolkit/

HTML, CSS và JS thuần, không có bước build. Thư viện ngoài (KaTeX, D3, font) lấy từ cdn.jsdelivr.net.

## Chạy trên máy

```
python3 -m http.server
```

Mở http://localhost:8000. Mở thẳng file bằng `file://` sẽ không tải được thẻ.

## Thêm một thẻ

1. Đặt file tại `data/cards/<id>.json`. Tên file phải trùng `id`. Xem `data/cards/berge-maximum.json` làm mẫu.
2. Công thức viết trong `$...$` hoặc `$$...$$`. Chữ đậm viết `**...**`. Dòng trống tách đoạn.
3. Chạy:
   ```
   python3 scripts/validate_cards.py
   python3 scripts/build_index.py
   ```
4. Commit cả thẻ và `data/index.json`, rồi push lên `main`. GitHub Pages tự cập nhật.

Trường tùy chọn: `hook`, `viz`, và `viz_key` trong từng điều kiện. `viz_key` nối điều kiện với nút phá cùng tên trong `js/viz/<viz>.js`. Thiếu trường nào thì phần đó ẩn đi.

`data/planned.json` giữ các ô mờ trên bản đồ. Thêm thẻ cùng `id` thì ô tự thành thẻ thật.

## Thêm một mô phỏng

File `js/viz/<id>.js` xuất hai thứ:

- `CONDITIONS`: danh sách tên điều kiện, trùng với `viz_key` trong thẻ.
- `mount(container, { onConditionChange })`, trả về `{ setCondition(name, holds), destroy() }`.

Phần toán viết thành hàm thuần để test bằng node.

## Đồng bộ tiến độ với Google Sheet (tùy chọn)

Không cài thì tiến độ vẫn lưu trên từng trình duyệt.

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

## Quyết định toán cho các module sắp tới

- **Envelope:** nút phá là "nghiệm duy nhất", với x ∈ {0, 2}. V = max(0, 2θ − 2) gãy tại θ = 1. Ràng buộc x ≤ 1 không làm V gãy: đạo hàm hai phía tại θ = 1 đều bằng 1.
- **Kakutani, matching pennies:** hai nút riêng. "Miền lồi": chỉ cho chiến lược thuần. "Giá trị lồi": giữ miền [0, 1], nhưng tại điểm bàng quan best response là {0, 1}.
