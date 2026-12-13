# Kinh Phụng Vụ TV

Ứng dụng trình chiếu **Các Giờ Kinh Phụng Vụ** từ laptop lên Tivi dành cho giáo dân (theo chuẩn Nhóm Phiên Dịch Các Giờ Kinh Phụng Vụ — `kpv.vn`).

## Cách đưa lên và chạy trên GitHub Pages

1. Đẩy toàn bộ mã nguồn này lên một repository trên GitHub (nhánh `main` hoặc `master`).
2. Vào **Settings → Pages** của repository trên GitHub.
3. Ở mục **Build and deployment → Source**, chọn **GitHub Actions**.
4. GitHub sẽ tự động chạy workflow **Deploy Kinh Phung Vu TV to GitHub Pages**, tải sẵn dữ liệu Giờ Kinh Phụng Vụ hằng ngày (tự cập nhật mỗi 00:05 sáng giờ Việt Nam) và xuất bản trang web tại:
   ```text
   https://<ten-tai-khoan>.github.io/<ten-repo>/
   ```

## Chạy thử trên máy cá nhân

```bash
npm install --legacy-peer-deps
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.
