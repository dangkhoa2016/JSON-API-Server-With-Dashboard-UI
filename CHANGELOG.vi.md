# Nhật ký thay đổi

**Tiếng Việt** | [English](CHANGELOG.md)

## [1.0.0]

### Bổ sung

- Các API CRUD qua REST và tRPC cho người dùng, bài viết, bình luận, album, ảnh và việc cần làm.
- Dashboard Vue 3 thích ứng với kích thước màn hình, có giao diện sáng/tối, bộ lọc, sắp xếp, phân trang và bộ chọn quan hệ.
- Lưu trữ SQLite, dữ liệu mẫu, kiểm tra sức khỏe và đếm tài nguyên, cùng quản lý cấu hình quản trị.
- Giới hạn tốc độ và bộ nhớ đệm bằng Redis, có phương án dự phòng trong bộ nhớ và tăng dần hình phạt.
- Phiên quản trị dùng chữ ký HMAC với xác thực độc lập qua `X-Dashboard-Session` và tương thích Bearer cũ.
- Có thể đổi tên header xác thực quản trị khi ứng dụng đang chạy; Vue lấy tên header công khai mà không cần build lại.

### Thay đổi

- Migration toàn vẹn tài nguyên giữ lại dữ liệu hiện có và áp dụng ràng buộc khóa ngoại, duy nhất.
- REST PUT thay thế các trường; PATCH chỉ cập nhật trường được gửi, với phản hồi rõ ràng khi kiểm tra dữ liệu hoặc phát hiện xung đột.
- Phát hành Docker đa nền tảng yêu cầu CI thành công tại đúng commit trên main và phải kích hoạt thủ công.

### Bảo mật

- Băm mật khẩu quản trị bằng Argon2, giới hạn lần đăng nhập, ký phiên có thời hạn và che các cài đặt nhạy cảm.
- Từ chối header phiên tùy chỉnh không hợp lệ mà không chuyển sang thông tin xác thực thứ hai.

### Kiểm thử và tài liệu

- Kiểm thử tự động cho API, cơ sở dữ liệu, frontend; quy trình trình duyệt Playwright và tập lệnh nghiệm thu HTTP.
- Hướng dẫn cài đặt, kỹ thuật, đóng góp và triển khai Docker bằng tiếng Anh và tiếng Việt.
