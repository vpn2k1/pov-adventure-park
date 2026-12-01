# Bằng chứng kiểm thử hiện tại
## Đã chạy local (Node 22 / TypeScript)
- `cd reference-engine && npm test` — PASS 10/10 trên engine gốc; SHA nội dung engine trùng bản GitHub: f79ec882b77860a929ed4f5485ced56e5def08b8. Level JSON được chuyển cùng số liệu (định dạng số nguyên khác .0).
- `tsc -p tsconfig.core.json && node --test tests/path-session.test.cjs` — PASS 4/4 trong workspace test độc lập, cùng source path/session và dữ liệu mẫu. Kiểm tra frame finite, chiều dài, clamp, pause/retry, terminal once, timestep 30/60.
- Môi trường authoring local không install được native deps nên typecheck toàn app và Expo export không chạy local; các bước này được CI chạy (xem mục dưới). Device tests chưa chạy. Không có APK.

- Sau khi chỉnh độ dài level (45–100 s) và chuyển lưu trữ sang MMKV + TanStack Query (thêm tests/progress.test.cjs, 10 test): `npm test` PASS 15/15 (engine) + 14/14 (core: path/session 4 + progress 10); `npm run typecheck` PASS; `expo export --platform android` PASS (local, chưa có CI cho thay đổi này). `expo-doctor` 20/20 và `expo install --check` sạch sau khi nâng `expo` lên ~58.1.0 và tạo `package-lock.json` (trước đó 18/20: thiếu lockfile, `expo` 58.0.26 < ~58.1.0). 
- **Thiết bị thật (Android, arm64, dev build debug, 01/12/2026)**: Gradle `assembleDebug` PASS (chỉ arm64; lần đầu hỏng vì hết ổ đĩa). MMKV/nitro nạp được, không crash, logcat không có lỗi JS. Home đọc state qua TanStack+MMKV; màn ride dựng GL (lòng máng, sprite chân POV, countdown); ride → thất bại "Văng khỏi máng" → màn kết quả; Settings: giá trị sai hiện lỗi tiếng Việt và không lưu, giá trị đúng (độ nhạy 1.3) còn nguyên sau khi tắt hẳn app và mở lại.
- **Phát hiện trên máy**: máy thử chỉ có accelerometer → `DeviceMotion.isAvailableAsync()` = false → chế độ nghiêng báo "không có cảm biến". Đã chuyển hook sang `Accelerometer` (typecheck PASS; app mở lại ride được, chưa xác nhận dấu trái/phải khi nghiêng thật).
- Chưa kiểm: dấu nghiêng trái/phải, FPS/10 retries, migrate AsyncStorage → MMKV (chưa có dữ liệu cũ trên máy), backup/notice dữ liệu hỏng, tà vẹt rail instanced (cần L03), nút Thử lại GL, thắng một level và lưu record.

## Đã chạy trên CI
- Run [45585427403](https://github.com/vpn2k1/pov-adventure-park/actions/runs/45585427403), commit `eaeb4ca`: core (14 test) + Expo (`install --check`, `expo-doctor`, `tsc --noEmit`, `expo export --platform android`) đều xanh. Các commit sau (`d55eb0c`, `6c0b292`: sprite preview, import script, docs) chưa được ghi nhận kết quả CI ở đây.

## Device gate (chưa chạy)
1. Cold launch → park → L01 calibrate ổn định → start; xác nhận dấu trái/phải ở Android/iOS; dùng đảo hướng nếu cần.
2. Nghiêng sai liên tục → warning → fail → retry; hold đúng hướng → finish → L02 unlock; kill/relaunch → record còn.
3. Permission denied / flat / stale / app background → pause, không advance; chọn touch → countdown.
4. L02 trong tunnel → HIT_WALL; L03 → DERAIL; L04 rock; L05 off-track; L06/L12 cổng; L10 landing.
5. Test 30/60FPS, 10 retries, memory/GL context lifecycle; comfort mode; audio và haptic; small phone safe area.
6. Settings invalid → reject; cancel không đổi; reset progress cần xác nhận; persistence lỗi → show notice.
7. Run install, expo-doctor, typecheck, build dev, QA Android thật; iOS sau. Không phát hành nếu fail.
