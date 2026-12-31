# Finova

Ứng dụng React + Vite quản lý thu chi/sổ cái, dùng Supabase Auth và PostgreSQL để đăng nhập nhiều tài khoản, đồng bộ dữ liệu giữa thiết bị và cô lập dữ liệu theo người dùng bằng Row Level Security (RLS).

## Chạy tại máy

Có thể chạy `npm run dev` ngay và bấm **Trải nghiệm bản demo** ở màn hình cấu hình. Bản demo dùng dữ liệu mẫu trong bộ nhớ của phiên hiện tại, không gửi lên Supabase và không lưu lại sau khi tải lại trang.

1. Tạo dự án Supabase.
2. Trong SQL Editor của Supabase, chạy nội dung `supabase/schema.sql`.
3. Sao chép `.env.example` thành `.env.local`, điền Project URL và public anon/publishable key từ Supabase.
4. Trong Supabase Authentication, bật xác nhận email và đặt URL chuyển hướng local là `http://localhost:5173`.
5. Chạy `npm install` rồi `npm run dev`.

Không đặt `service_role` key trong `.env.local`, frontend, GitHub hay Netlify. Frontend chỉ cần public anon/publishable key; RLS là lớp kiểm soát quyền truy cập dữ liệu.

## Nghiệp vụ hiện có

- Dashboard có bộ chọn tháng/năm, tổng thu, chi, số dư sau thuế, biểu đồ và giao dịch gần đây.
- Sổ giao dịch lọc theo ngày/khoảng ngày, loại, danh mục và từ khóa; có thể sửa, xóa, nhập/xuất dữ liệu.
- Mỗi khoản thu/chi lưu ngày, đối tác, người thu/chi, nguồn thu, danh mục; có thêm phương thức thanh toán, mã hóa đơn/tham chiếu và ảnh chứng từ.
- Khoản thu hỗ trợ tỷ lệ thuế ước tính riêng; khoản chi hỗ trợ ngân sách theo danh mục. Danh mục và tỷ lệ thuế mặc định có thể tùy chỉnh.
- Thanh điều hướng có đồng hồ thời gian thực, thời tiết theo vị trí, ảnh đại diện lưu trên thiết bị và hướng dẫn nhanh theo từng mục.
- Mục Tiện ích gồm lịch âm/dương Việt Nam, quy đổi tỷ giá tham khảo, thời tiết, quét QR bằng camera và nhắc giờ có âm báo khi ứng dụng đang mở.
- Mục Trò chơi có đố vui tính điểm, gợi ý thơ theo chủ đề bằng mẫu có sẵn và châm ngôn đời sống.
- Tổng quan hiển thị nhanh công nợ phải thu/phải trả, chi cố định hàng tháng và tổng tiền tiết kiệm; các mục có thể quản lý tại Ngân sách và Sổ ghi nợ.

## Quyền trình duyệt và giới hạn tiện ích

- Thời tiết hỏi quyền vị trí khi mở ứng dụng và lấy dữ liệu hiện tại từ Open-Meteo; tỷ giá cần kết nối Internet.
- Quét QR cần HTTPS (hoặc localhost), quyền camera và trình duyệt hỗ trợ `BarcodeDetector` (Chrome/Edge mới). Finova không tự mở đường dẫn được quét.
- Ảnh đại diện được thu nhỏ và lưu cục bộ trên thiết bị/trình duyệt hiện tại, không đồng bộ qua Supabase.
- Nhắc giờ và âm báo chỉ chạy khi trang Tiện ích vẫn đang mở; trình duyệt có thể hạn chế âm thanh/thông báo khi ứng dụng ở nền.
- Các tính năng trên không thay thế tư vấn tài chính, thời tiết khẩn cấp hoặc tỷ giá giao dịch chính thức.

## Dùng Finova như ứng dụng trên điện thoại

- Triển khai ứng dụng trên HTTPS trước. Trên Android, mở bằng Chrome, chọn menu ⋮ → **Cài đặt ứng dụng** hoặc **Thêm vào màn hình chính**.
- Trên iPhone/iPad, mở bằng Safari, nhấn **Chia sẻ** → **Thêm vào MH chính**.
- Ứng dụng mở ở chế độ độc lập với biểu tượng Finova. Service worker chỉ lưu vỏ ứng dụng/tài nguyên tĩnh; đăng nhập, dữ liệu Supabase và ảnh chứng từ vẫn cần kết nối mạng. Demo vẫn chỉ giữ dữ liệu trong phiên.

## Triển khai Netlify

- Build command: `npm run build`
- Publish directory: `dist`
- Đặt `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` tại Site configuration → Environment variables, sau đó deploy lại.
- Thêm URL production và URL preview cần thiết vào Supabase Authentication → URL Configuration → Redirect URLs.
- `public/_redirects` hỗ trợ route fallback; `public/_headers` bật một số HTTP security headers.

## Bản demo công khai trên GitHub Pages

Workflow `.github/workflows/pages.yml` build và phát hành khi push lên nhánh `main`. Bản demo được phục vụ tại `https://thanhtunq-ceo.github.io/finova-pwa/`; đây là bản trải nghiệm, chưa cấu hình Firebase production.

## Tài khoản và quyền truy cập

- Người dùng đăng ký bằng email và mật khẩu dài tối thiểu 12 ký tự; bật email confirmation và cấu hình SMTP thật trước khi phát hành.
- Supabase Auth xử lý mật khẩu, đăng nhập, đặt lại mật khẩu và phiên; ứng dụng không lưu mật khẩu hoặc dữ liệu tài chính vào LocalStorage.
- Bảng `account_data` lưu một bản ghi JSON cho mỗi `auth.users.id`. RLS chỉ cho tài khoản đã xác thực đọc/ghi đúng bản ghi có `user_id = auth.uid()`.
- Ảnh chứng từ lưu ở bucket private `finova-receipts`; RLS giới hạn đường dẫn vào thư mục UUID của tài khoản. Chỉ nhận JPG/PNG/WebP tối đa 5 MB.
- Thuế hiển thị là ước tính `số tiền thu × tỷ lệ %`. Mỗi khoản thu có thể đặt tỷ lệ riêng; cài đặt mặc định chỉ gợi ý cho danh mục Doanh thu. Công thức này không xác định nghĩa vụ thuế theo luật.
- Dữ liệu nhập/xuất JSON/CSV vẫn thuộc tài khoản đang đăng nhập. Sao lưu định kỳ vì Supabase và người dùng quản lý dữ liệu là hai trách nhiệm riêng.

## Checklist trước khi bán/phát hành

- Dùng project Supabase production riêng; kiểm tra chính sách RLS trên production và không cấp quyền `service_role` cho client.
- Bật xác nhận email, cấu hình SMTP, giới hạn đăng ký/đăng nhập, CAPTCHA chống bot, chính sách mật khẩu và quy trình khôi phục tài khoản.
- Cấu hình backup/retention, giám sát, xử lý yêu cầu xóa tài khoản và chính sách quyền riêng tư/điều khoản phù hợp luật và yêu cầu Google Play.
- Nếu bán tính năng theo gói, cần tích hợp Google Play Billing trong app Android và xác minh giao dịch/entitlement ở backend tin cậy; không tin cờ premium do client gửi. Phần billing, xác minh mua hàng và quyền premium hiện chưa được triển khai.
- Bản web hiện không thể tự xác nhận rằng ứng dụng đã đạt tiêu chuẩn bảo mật tuyệt đối; cần kiểm thử độc lập, kiểm tra cấu hình hosting và rà soát pháp lý trước khi thu tiền.
