<p align="center">
  <img src="docs/brand/logo.svg" width="96" alt="Logo Dougu">
</p>

<h1 align="center">Dougu <sup>道具</sup></h1>

<p align="center">
  <b>Bộ đồ nghề cho lập trình viên, không gửi dữ liệu ra khỏi máy bạn.</b><br>
  31 công cụ nhỏ cho việc code hằng ngày, chạy trên trình duyệt hoặc cài trên Windows, macOS và Linux.
</p>

<p align="center">
  <a href="https://dougu-dev.vercel.app"><b>Mở trên trình duyệt</b></a> ·
  <a href="https://github.com/thuo-huynh/dougu/releases/latest"><b>Tải về</b></a> ·
  <a href="README.md">English</a>
</p>

![Dougu trên desktop, giao diện sáng và tối](docs/images/hero.png)

*Dōgu* (道具) trong tiếng Nhật nghĩa là đồ nghề. Dougu là hộp đồ nghề cho dev: format JSON, giải mã JWT, hash file ISO 6 GB, đọc dòng cron. Mọi thứ chạy ngay trên máy bạn. Không có gì bạn gõ hay thả vào bị gửi đi đâu cả.

## Tìm công cụ chỉ với một phím tắt

Nhấn `Ctrl K` (`⌘ K` trên Mac), gõ vài chữ, nhấn Enter. Trên bản desktop, `Ctrl+Alt+Space` mở Dougu kèm ô tìm kiếm từ bất kỳ đâu trên máy.

![Ctrl K mở tìm kiếm, gõ yaml ra công cụ JSON ↔ YAML ↔ CSV](docs/images/palette.gif)

## Một vài công cụ

| | |
|---|---|
| **Hash Generator**: MD5, SHA-1/2/3, BLAKE3, CRC32 và HMAC. File bao lớn cũng được, đối chiếu với checksum. ![Hash Generator](docs/images/tool-hash.png) | **JSON ↔ YAML ↔ CSV**: chuyển đổi dữ liệu ngay khi gõ. ![JSON sang YAML](docs/images/tool-convert.png) |
| **Cron Parser**: giải thích cron bằng lời, kèm các lần chạy tiếp theo. ![Cron Parser](docs/images/tool-cron.png) | **Regex Tester**: khớp trực tiếp, tô sáng và nhóm có tên. ![Regex Tester](docs/images/tool-regex.png) |

## Đủ 31 công cụ

| Nhóm | Công cụ |
|---|---|
| **Format** | JSON Formatter · JSON ↔ YAML ↔ CSV · JSON → TypeScript · SQL Formatter · Markdown Preview |
| **Encode** | Base64 · URL Encoder · JWT Decoder · Hash Generator · String Escape · Image → Base64 |
| **Generate** | UUID Generator · Password Generator · QR Code · Lorem & Fake Data |
| **Web** | Timestamp Converter · Color Converter · Query String Editor · cURL → Code · User-Agent Parser · HTTP Status Codes |
| **Text** | Regex Tester · Text Diff · Case Converter · Word Counter · Line Tools |
| **System** | Cron Parser · CIDR Calculator · chmod Calculator |
| **Numbers** | Number Base Converter · Byte Converter |

Ghim công cụ hay dùng, mở lại công cụ gần đây, đổi sáng tối. Mỗi công cụ nhớ nội dung nhập lần trước ngay trên máy bạn.

## Cài Dougu

| Nền tảng | Cách dùng |
|---|---|
| **Trình duyệt** | [dougu-dev.vercel.app](https://dougu-dev.vercel.app), không cần cài |
| **Windows 10/11** | `Dougu_x.y.z_x64-setup.exe` (bộ cài) hoặc `Dougu_x.y.z_x64-portable.exe` (không cần cài, mở là chạy) ở [Releases](https://github.com/thuo-huynh/dougu/releases/latest) |
| **macOS 11+** (Apple Silicon và Intel) | `Dougu_x.y.z_universal.dmg` ở [Releases](https://github.com/thuo-huynh/dougu/releases/latest) |
| **Linux** | `.AppImage` hoặc `.deb` ở [Releases](https://github.com/thuo-huynh/dougu/releases/latest) |

Bản desktop có thêm icon ở khay hệ thống, phím tắt toàn cục, đóng thì thu xuống khay, và hash file trực tiếp từ ổ đĩa bằng lõi Rust.

> **macOS:** app chưa được ký. Lần đầu, chuột phải vào Dougu trong Applications rồi chọn **Open**, hoặc chạy `xattr -dr com.apple.quarantine /Applications/Dougu.app`.
> **Windows:** SmartScreen có thể cảnh báo nhà phát hành không xác định. Chọn **More info → Run anyway**.

## Build từ mã nguồn

Xem phần [Build from source](README.md#build-from-source) trong README tiếng Anh.

## Giấy phép

Dougu công khai mã nguồn (source-available, không phải open source) theo [PolyForm Noncommercial License 1.0.0](LICENSE.md). Ai cũng có thể dùng, sửa và chia sẻ cho mục đích phi thương mại: dùng cá nhân, học tập, nghiên cứu, dự án sở thích, tổ chức phi lợi nhuận. Không được dùng cho mục đích thương mại. Lý do xem ở [docs/adr/0002](docs/adr/0002-polyform-noncommercial-license.md).
