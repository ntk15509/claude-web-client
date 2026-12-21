# claude-web-client

Web client cho Claude (Vite, JavaScript thuần), deploy lên GitHub Pages.

## Chạy

```bash
npm ci
npm run dev      # cần SUPABASE_URL và SUPABASE_PUBLISHABLE_KEY trong .env để proxy /api/chat-data
npm run build
```

## Tuỳ chỉnh giao diện

Bấm biểu tượng bảng màu ở sidebar (hoặc **Alt+Shift+C**) để mở bảng tuỳ chỉnh. Thay đổi áp dụng ngay và được lưu trong
trình duyệt (IndexedDB), không cần cài extension.

- **Nền**: 22 chủ đề động, ảnh (có sẵn, tải từ máy, dán link), video, gradient, màu đơn. Chỉnh cách đặt, thu phóng, vị trí
  (kéo thả trong ô xem trước), màu ảnh, slideshow, ảnh dịch theo con trỏ, hiệu ứng tuyết / cánh hoa / mưa...
- **Panel**: tông sáng / tối theo nền, độ ngả màu, độ đặc và độ mờ kính.
- **Lời chào**: 45 chủ đề, lời chào theo giờ và thứ trong tuần, ngày lễ và Tết âm lịch, sinh nhật, hiệu ứng chữ, font.
- **Khác**: màu nút gửi, avatar của Claude, tiêu đề tab và favicon, font web, cỡ chữ, độ rộng khung chat, ẩn / hiện thành phần.
- **Hồ sơ**: lưu tối đa 10 bộ cài đặt, tự đổi hồ sơ ban ngày / ban đêm, xuất và nhập file JSON.

| Phím tắt | Tác dụng |
| --- | --- |
| Alt+Shift+C | Mở / đóng bảng tuỳ chỉnh |
| Alt+Shift+T | Bật / tắt toàn bộ tuỳ chỉnh |
| Alt+Shift+N | Đổi sang ảnh nền khác |

Đang dùng extension *Claude Web Client Customizer* cũ? Xuất file ở extension, nhập vào tab **Hồ sơ > Sao lưu**, rồi
tắt hoặc gỡ extension (hai bên dùng chung id phần tử nên không chạy cùng lúc được).

### Cấu trúc

```
src/js/customizer/
  data.js            dữ liệu và hàm thuần: chủ đề nền, lời chào, ngày lễ, âm lịch, sinh CSS
  store.js           lưu trữ (IndexedDB, dự phòng localStorage), đồng bộ giữa các tab
  engine.js          áp dụng cài đặt lên trang: nền, hiệu ứng, lời chào, font, tab
  panel.js           bảng tuỳ chỉnh bên phải
  panel-template.js  HTML của bảng
src/css/customizer.css   CSS của bảng (mọi selector nằm trong #cwxPanel)
public/images/           ảnh nền đi kèm
```

Muốn thêm nội dung, sửa `data.js`:

- Chủ đề lời chào: thêm vào `CWX_GREET_TOPICS` và xếp nhóm trong `CWX_TOPIC_GROUPS`.
- Ngày lễ: thêm vào `CWX_EVENTS`.
- Ảnh có sẵn: bỏ ảnh và ảnh thu nhỏ vào `public/images/`, thêm một mục vào `CWX_GALLERY`.
