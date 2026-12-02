# Icon và splash POV Park

Ảnh tạo bằng công cụ imagegen tích hợp, không phải placeholder.

- `icon.png`: PNG 1024 × 1024, nền kín, dùng cho launcher Android/iOS.
- `splash.png`: PNG trong suốt, logo và chữ POV PARK; Expo hiển thị rộng 240dp trên nền `#071E2C`.
- Cấu hình nguồn nằm trong `app.json`. Thay đổi native cần prebuild và build lại, không cập nhật qua OTA.

Prompt thiết kế:

1. Icon: production mobile app icon for POV Park; low-poly 3D turquoise S-shaped water slide with golden rim, mountain and pine silhouettes; dark navy #071E2C background; turquoise #40D8E2 and gold #FFD05A; bold readable silhouette; square full bleed, no rounded corners, no text or watermark.
2. Splash (tham chiếu icon): compact centered low-poly turquoise S-shaped water slide with golden rim and green mountain; actual transparent background; beneath emblem render exactly “POV PARK” in bold playful rounded white uppercase lettering; generous transparent margins; no subtitle or background plate; displayed at 240dp on #071E2C.

Icon được chuẩn hóa về 1024px bằng `sips`; splash giữ alpha từ ảnh gốc.
