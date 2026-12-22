# Quản Trò Ma Sói (PWA offline)

## Đưa lên mạng một lần để cài lên điện thoại
PWA cần địa chỉ https để cài và chạy offline. Chọn một cách:
- **Netlify Drop**: vào app.netlify.com/drop, kéo thả cả thư mục đã giải nén (đăng ký tài khoản để giữ link).
- **GitHub Pages**: tạo repo, tải các file lên, bật Settings → Pages.

## Cài
Mở link khi còn mạng, sau đó:
- Android (Chrome): menu ⋮ → Thêm vào màn hình chính / Cài đặt ứng dụng.
- iPhone (Safari): nút Chia sẻ → Thêm vào MH chính.

Mở app từ icon một lần khi còn mạng, rồi bật chế độ máy bay để thử.

## Chạy thử trên máy tính
`python3 -m http.server` trong thư mục này, mở http://localhost:8000

## Khi sửa code
Tăng số phiên bản `CACHE` trong `sw.js`, rồi đóng và mở lại app.

## Luật đang dùng
- Xem giải thích từng vai ngay trong app (nút 📖 Luật). Vai gắn ⚙️ là app tự xử lý, ✋ là quản trò tự xử lý.
- Thứ tự người chơi trong danh sách = chỗ ngồi vòng tròn.
- Phù Thủy được dùng cả hai bình trong một đêm; bình cứu áp dụng cho nạn nhân đầu tiên của Sói.
- Luật mỗi nhóm mỗi khác: mục 👥 Người chơi cho phép giết, hồi sinh, đổi vai, tước phiếu, kết thúc ván.
