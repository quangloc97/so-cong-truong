# Sổ công trường 2.5

Ứng dụng web giám sát công trình cho kiến trúc sư: chụp ảnh và ghi chú, checklist kỹ thuật theo hạng mục (cách kiểm, mức cho phép, tiêu chuẩn), việc theo ngày, tiến độ, nhật ký, báo cáo ngày, sổ quyết định. Chạy được khi không có mạng. Dữ liệu và ảnh chỉ lưu trong máy của người dùng.

- `bm-1.js`, `bm-2.js`: 66 hạng mục và checklist BMCL
- `thu-vien.js`: checklist bổ sung ngoài file
- `ma.js`: mã mục, loại công trình. `xuat.js`: xuất .md
- `nhap.js`: nhập .md, .json và đồng bộ. `quoc-te.js`: tiêu chuẩn nước ngoài để đối chiếu
- `sua-loi.js`: lỗi thường gặp, nguyên nhân, cách sửa, cách kiểm lại
- `danh-gia.js`: phương pháp, tiêu chí đánh giá chất lượng và cách kết luận
- `loi.js`: phần lõi. `app.js`: giao diện. `may.js`: lưu trong máy, sao lưu, vị trí
- `sw.js`: chạy ngoại tuyến. Đổi `V` mỗi lần cập nhật
- `pdfmake.min.js`, `vfs_fonts.js`, `docx.js`: thư viện mở, giấy phép MIT (phông Roboto: Apache 2.0)
