# Hướng dẫn thiết lập môi trường phát triển

## Giới thiệu
Dự án là nền tảng thương mại điện tử thương mại với backend Laravel 12 và frontend khách hàng qua Inertia.js + React, kèm một UI quản trị độc lập xây dựng bằng Vue 3 và Vite. Cấu trúc này tách rõ phần API/chức năng chính ra khỏi bảng điều khiển quản trị viên, tạo điều kiện thuận lợi cho các luồng riêng biệt.

## Công nghệ sử dụng
- **Backend:** Laravel 12, Sanctum (nếu cần bảo mật API), Pail queue listener, Inertia.js với React cho trải nghiệm khách hàng.
- **Frontend khách hàng:** React 18 + Inertia + Tailwind + Vite.
- **Quản trị:** Vue 3 + Vite + TypeScript (đặt trong `admin/`).
- **Hạ tầng:** MySQL (hoặc MariaDB) cho dữ liệu, Redis/Queue cho công việc nền, Flysystem S3 để lưu trữ ảnh, và PHPUnit/Pest cho kiểm thử.
- **Công cụ hỗ trợ:** Composer, Node.js (kèm npm), Vite, Laravel Pint/ESLint/Prettier (được gọi qua `make format`).

## Yêu cầu hệ thống
- **Hệ điều hành:** macOS hoặc Linux (Windows WSL có thể dùng nếu cấu hình tương đương).
- **PHP:** 8.2 hoặc mới hơn, với các extension chuẩn (PDO, OpenSSL, Mbstring, Tokenizer, XML, Ctype, JSON, BCMath).
- **Composer:** 2.2+, để cài thư viện PHP và script bảo trì.
- **Node.js & npm:** Node 18+ và npm tương ứng để chạy Vite cho cả Inertia front và admin Vue.
- **Cơ sở dữ liệu:** MySQL/MariaDB 8+ hoặc SQLite (chỉ dành cho thử nghiệm đơn giản).
- **Redis:** Nếu bật queue/ cache theo `.env` mẫu (Redis mặc định). Hỗ trợ memcached nếu cấu hình.
- **CLI bổ sung:** `git`, `bash`, `make` (hỗ trợ `Makefile`), `npx`.

## Hướng dẫn cài đặt
### 1. Chuẩn bị ban đầu
```bash
git clone <repo> ec && cd ec
composer install
npm install
```
1. Nhân bản file môi trường và sinh khóa ứng dụng:
    ```bash
cp .env.example .env
php artisan key:generate
```
2. Cập nhật biến môi trường trong `.env` (cơ sở dữ liệu, AWS S3, queue, bản dịch, v.v.) dựa vào môi trường dev riêng.
3. Tạo liên kết storage nếu cần:
    ```bash
php artisan storage:link
```
4. Chạy migration + seed (ước lượng dữ liệu mẫu):
    ```bash
php artisan migrate --seed
```
5. (Tuỳ chọn) Chuẩn bị queue listener nếu dùng trong dev:
    ```bash
php artisan queue:listen --tries=1
```

### 2. Chạy backend Laravel + Inertia
- Backend phục vụ Inertia/React và API:  `php artisan serve --host=127.0.0.1 --port=8000`.
- Dev server Vite để cung cấp tài nguyên JS/CSS cho Inertia:
    ```bash
npm run dev -- --host 127.0.0.1 --port 5173
```
- Với quy trình toàn bộ, bạn có thể chạy song song `php artisan serve`, `npm run dev`, và `php artisan queue:listen` (hoặc `pail --timeout=0`).
- Nếu cần cập nhật nội dung UI mới, nhớ duy trì `resources/js/i18n/locales/<locale>/common.json` và chạy:
    ```bash
php artisan translation:update
```
  để đồng bộ sang DB translation.

### 3. Chạy giao diện quản trị Vue (thư mục `admin/`)
```bash
cd admin
npm install
npm run dev -- --host 127.0.0.1 --port 5174
```
Kết nối admin với API Laravel bằng token REST (kiểm tra tài liệu API hoặc biến môi trường) và cấu hình proxy nếu cần trong `vite.config.ts`.

### 4. Các lệnh hữu ích khác
- `make format`: chạy Pint + ESLint + Prettier trên mã PHP/JS.
- `make fresh`: migrate:fresh + seed (xóa dữ liệu cũ).
- `npm run build` (gốc) / `npm run build` trong `admin/`: sinh bundles Vite cho production.
- `php artisan test`: kiểm thử PHPUnit.
- `make coverage[-html]`: báo cáo coverage.
- `php artisan queue:restart`, `php artisan optimize` (cho môi trường staging/prod).

## Ghi chú thêm
- Luôn đọc giá tiền từ helper `final_price` trên variant trước khi hiển thị hoặc lưu đơn hàng để tôn trọng flash sale.
- Khi cập nhật hình ảnh sản phẩm, dùng `ImageUrl::from($variant->image_url, 's3')` hoặc tương tự cho sản phẩm.
- Tuân thủ quy tắc định nghĩa route trong controller và giữ các file PHP/JS dưới 500 dòng.
- Khi cần set up admin token hoặc cấu hình REST, kiểm tra các service token trong `app/Services/..` và tài liệu nội bộ của dự án.
