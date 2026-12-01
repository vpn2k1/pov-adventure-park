# Bằng chứng kiểm thử hiện tại
## Đã chạy local (Node 22 / TypeScript)
- `cd reference-engine && npm test` — PASS 10/10 trên engine gốc; SHA nội dung engine trùng bản GitHub: f79ec882b77860a929ed4f5485ced56e5def08b8. Level JSON được chuyển cùng số liệu (định dạng số nguyên khác .0).
- `tsc -p tsconfig.core.json && node --test tests/path-session.test.cjs` — PASS 4/4 trong workspace test độc lập, cùng source path/session và dữ liệu mẫu. Kiểm tra frame finite, chiều dài, clamp, pause/retry, terminal once, timestep 30/60.
- Môi trường authoring local không install được native deps nên typecheck toàn app và Expo export không chạy local; các bước này được CI chạy (xem mục dưới). Device tests chưa chạy. Không có APK.

- Sau khi chỉnh độ dài level (45–100 s), thêm test reason/gate/recover/schema và cài được dependency: `npm test` PASS 15/15 (engine) + 4/4 (path/session); `npm run typecheck` PASS; `expo export --platform android` PASS (local, chưa có CI cho thay đổi này). Chưa chạy trên thiết bị: tà vẹt instanced, luồng backup/notice persistence, nút Thử lại GL.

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
