# OpenMarket - KLTN Frontend

Dự án Frontend cho sàn thương mại điện tử OpenMarket, sử dụng React + Vite + TypeScript.

## 🚀 Công việc đã thực hiện hôm nay (25/03/2026)

- [x] **Phân tích luồng Auth (Registration & Verification):** Kiểm tra và hoàn thiện giao diện trang `RegisterPage.tsx`.
- [x] **Xác thực Email:** Tích hợp logic xử lý mã xác thực (token) từ URL trong `VerifyEmailPage.tsx`.
- [x] **API Services:** Kiểm tra `authApi.ts` để chuẩn hóa các endpoint: `/auth/register` và `/auth/verify-email`.
- [x] **Xác định yêu cầu Backend:** Lập danh sách các task cần thiết cho Backend (Email Verification, Token generation, User status management) để khớp với code Frontend đã có.

## 📂 Tổng quan cấu trúc `src/` (Dự án hiện tại)

Dưới đây là các phần quan trọng đã được code trong thư mục `src`:

### 1. 🔐 Authentication & Authorization
- **Pages:** Đầy đủ các trang Login, Register, Verify Email, Forgot/Reset Password.
- **Context:** `AuthContext.tsx` quản lý trạng thái đăng nhập toàn cục.
- **Services:** `authApi.ts` xử lý các tác vụ xác thực với backend.

## Build
```bash
npm run build
```
### 2. 🏠 Giao diện chính & Người dùng
- **Layouts:** `MainLayout`, `UserLayout`, `AdminLayout`, `SellerLayout`.
- **User Pages:** Profile, Address, Order History, Change Password, Wallet, Wishlist, Chat.

### 3. 🛍️ Mua sắm & Sản phẩm
- **Product Pages:** Danh sách sản phẩm, Chi tiết sản phẩm, Danh mục sản phẩm.
- **Cart & Checkout:** `CartPage.tsx`, `CheckoutPage.tsx`, `CartContext.tsx`.

### 4. 👨‍💼 Quản lý Seller (Người bán)
- **Seller Pages:** Dashboard, Analytics, Quản lý sản phẩm, Quản lý đơn hàng, Đăng ký người bán, Tài chính.

### 5. 🛠️ Quản trị Admin
- **Admin Pages:** Dashboard, Quản lý User, Quản lý Shop (duyệt shop), Quản lý Danh mục, Kiểm duyệt sản phẩm, Giải quyết khiếu nại, Quản lý Banner.

### 6. 🏗️ Core & Utils
- **Interfaces:** Hệ thống TypeScript interfaces đầy đủ cho toàn bộ model (user, shop, product, order, chat, etc.).
- **Services/Core:** Cấu hình Axios chung (`api.ts`) và config tập trung.

## ⚙️ Cài đặt & Chạy
- **Node.js**: 20+
- **Cài đặt**: `npm install`
- **Chạy dev**: `npm run dev`
- **Biến môi trường**: Tạo `.env` từ `.env.example`.
- **API URL**: `VITE_API_BASE_URL` trong file `.env`.
