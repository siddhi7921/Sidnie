---
bump: patch
title: Cloud container no longer crashes on startup
---
## vi
### Sửa lỗi
- **Bản chạy trên cloud khởi động được.** Trước đây container thoát ngay với lỗi không tìm thấy `loop_guard`.

## en
### Fixed
- **The cloud build starts again.** The container used to exit at once, unable to find `loop_guard`.
