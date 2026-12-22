# MidKHabit

Web app theo dõi thói quen tốt hằng ngày. Chạy miễn phí trên GitHub Pages, dùng được trên máy tính và điện thoại, cài được như app (PWA) và chạy offline.

## Tính năng
- **Thói quen**: lưới heatmap 7 tuần, check-in một chạm, mục tiêu nhiều lần/ngày (VD: 8 ly nước), chọn ngày trong tuần.
- **Trang chủ**: tiến độ hôm nay, chuỗi ngày hoàn hảo, chọn ngày trong tuần để check-in bù.
- **Sắp xếp**: ở tab Thói quen, giữ nút 6 chấm trên thẻ rồi kéo thả để đổi vị trí.
- **Lịch trình**: nhóm thói quen theo buổi sáng / chiều / tối / bất kỳ.
- **Thống kê**: chuỗi hiện tại, chuỗi dài nhất, tỉ lệ 30 ngày, lịch tháng (chạm để sửa), biểu đồ 12 tuần.
- **Cá nhân**: Tiếng Việt / English, giao diện Sáng / Tối / Tự động, nhắc nhở, xuất / nhập file sao lưu.
- **Đồng bộ GitHub Gist**: dữ liệu lưu trong một Gist bí mật trên tài khoản của bạn, đồng bộ giữa các thiết bị.

## Đưa lên GitHub Pages
1. Tạo repo mới trên GitHub (ví dụ `habit-planner`) và đẩy toàn bộ thư mục này lên nhánh `main`.
2. Vào **Settings → Pages**, phần **Source** chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`, rồi bấm **Save**.
3. Sau khoảng 1 phút, app có ở địa chỉ `https://<username>.github.io/habit-planner/`.

## Bật đồng bộ giữa máy tính và điện thoại
1. Mở https://github.com/settings/tokens/new?scopes=gist&description=Habit%20Planner
2. Ở **Expiration** chọn *No expiration*, chỉ tick ô **gist**, rồi bấm **Generate token**.
3. Trong app, vào **Cá nhân → Đồng bộ GitHub Gist**, dán token rồi bấm **Kết nối**.
4. Làm tương tự trên điện thoại với **cùng token** đó. App tự tìm lại Gist cũ và gộp dữ liệu.

Token chỉ được lưu trên trình duyệt của từng thiết bị, không nằm trong repo.

## Cài lên điện thoại
- **iPhone**: mở bằng Safari → nút Chia sẻ → *Thêm vào MH chính*.
- **Android / máy tính**: dùng menu trình duyệt → *Cài đặt ứng dụng*.

## Cập nhật phiên bản
Khi sửa code, tăng số trong `CACHE` ở `sw.js` (VD `hp-v1.0.1`) để các thiết bị đã cài tải lại bản mới.

## Chạy thử trên máy
```bash
python3 -m http.server 8765
```
Sau đó mở http://localhost:8765
