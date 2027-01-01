# DE013 · Trần Phú Huy

Portfolio tĩnh. Vercel phục vụ trực tiếp thư mục [public](public/) theo [vercel.json](vercel.json).

## Cập nhật

- Sửa giới thiệu, dự án, kinh nghiệm và liên hệ trong [public/index.html](public/index.html).
- Sửa giao diện trong [public/style.css](public/style.css), đặt hình và font trong [public/assets](public/assets/).
- Mỗi bài viết có một thư mục `public/blogs/<id>/` chứa `index.html`. Thêm liên kết tại mục Writing trên trang chủ.

## Xem thử và phát hành

Tại thư mục này, chạy `python -m http.server 4183 --bind 127.0.0.1 --directory public` rồi mở [trang chủ](http://127.0.0.1:4183/) và [bài viết](http://127.0.0.1:4183/blogs/1/).

Vercel tự động cập nhật [website](https://personal-client-gamma.vercel.app/) khi nhánh `main` của [hmonster013/personal-client](https://github.com/hmonster013/personal-client) có commit mới.

Sau khi xem thử trên máy, chạy các lệnh sau trên nhánh `main` và mô tả thay đổi trong lời nhắn commit.

```sh
git add public
git diff --cached
git commit -m "Cập nhật nội dung portfolio"
git push
```

Analytics chỉ chạy trên các tên miền công khai trong [public/analytics.js](public/analytics.js). Font [Inter](public/assets/inter-license.txt) được lưu cùng trang.
