# DE013 · Trần Phú Huy

Portfolio tĩnh. Vercel phục vụ trực tiếp thư mục [public](public/) theo [vercel.json](vercel.json).

## Cập nhật

- Cập nhật giới thiệu, dự án, kinh nghiệm và liên hệ trong cả [bản Việt](public/vi/index.html) và [bản Anh](public/en/index.html).
- Sửa giao diện trong [public/style.css](public/style.css), đặt hình và font trong [public/assets](public/assets/).
- Mỗi bài có hai bản, ví dụ [bài Git tiếng Việt](public/vi/blogs/1/index.html) và [tiếng Anh](public/en/blogs/1/index.html). Khi thêm bài, cập nhật đường dẫn trong cả hai bản và liên kết từ mục Bài viết / Writing.
- Các địa chỉ chung như `/` và `/blogs/1/` dùng [preferences.js](public/preferences.js) để chọn ngôn ngữ và giữ vị trí trong trang. Đường dẫn có `/vi/` hoặc `/en/` mở thẳng ngôn ngữ tương ứng. Trình duyệt lưu riêng các lựa chọn ngôn ngữ và giao diện.

## Xem thử và phát hành

Tại thư mục này, chạy `python -m http.server 4183 --bind 127.0.0.1 --directory public` rồi mở [trang chủ](http://127.0.0.1:4183/) và [bài viết](http://127.0.0.1:4183/blogs/1/).

Vercel tự động cập nhật [tranhuy.site](https://tranhuy.site/) khi nhánh `main` của [hmonster013/personal-client](https://github.com/hmonster013/personal-client) có commit mới.

Sau khi xem thử trên máy, chạy các lệnh sau trên nhánh `main` và mô tả thay đổi trong lời nhắn commit.

```sh
git add public
git diff --cached
git commit -m "Cập nhật nội dung portfolio"
git push
```

Font [Inter](public/assets/inter-license.txt) được lưu cùng trang.
