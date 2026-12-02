# Booking Hotel App

Frontend React và Redux ở `booking/client`. API Express ở `booking/sever`.

## Chạy local

Dùng Node.js 24 LTS từ `.nvmrc` và npm. Cài từ lockfile bằng `npm ci` trong từng module.

- Client — `cd booking/client && npm ci && npm start`. Vite mở tại `http://localhost:5173`.
- API — `cd booking/sever && npm ci && npm start`. Mặc định nghe tại `http://127.0.0.1:8000`. Có thể chép `.env.example` thành `.env` nếu cần đổi host hoặc cổng.
- API hiện có — `GET /api/:message` trả lại thông điệp dạng văn bản. Server hiện chưa có logic kết nối MongoDB. Trang Login và Register hiện chỉ hiển thị nội dung trang.

Chạy `npm run lint` và `npm test` từ từng module. Chạy thêm `npm run build` ở client. Khi triển khai client, phục vụ `dist/` và cấu hình chuyển các route phía client như `/login` về `index.html`.
