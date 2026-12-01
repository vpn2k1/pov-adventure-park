# Trạng thái triển khai 25/11/2026
Mã nguồn prototype, chưa xác minh native. Dùng Expo SDK 58 / RN 0.88 / R3F 9.8.2, React 19.3.0. Chưa có lockfile vì npm registry không truy cập được trong môi trường authoring.

| Phase | Kết quả | Gate |
|---|---|---|
| P0 | Cấu hình Expo, GL, sensor, touch, hướng dẫn setup | CI install/doctor PASS; OPEN: Android thật, sign, FPS |
| P1 | Engine TS, 12 level, fixed timestep, procedural path + U/rail geometry, HUD, thất bại | 14/14 core tests PASS; renderer chưa test trên thiết bị |
| P2 | Home, park, ride, pause, calibrate, settings RHF/Zod, TanStack Query + MMKV (migrate AsyncStorage một lần), retry, next, cue audio/haptic, comfort | Typecheck và Android export PASS; OPEN: E2E, persistence error/retry (đã thêm notice Home, sao lưu `pov-park-v1.bak`, test logic lưu/mở khóa ở tests/progress.test.cjs, nút Thử lại GL; chưa chạy trên thiết bị) |
| P3 | L01–L03 dùng rule riêng và chung scene | OPEN: playtest và device profiling |
| P4 | 12 rule config có thể chọn sau unlock; rock/gate/landing events | PARTIAL: split gates là marker, chưa có geometry nhánh thật; L11 chưa lộn đứng, L10 mô phỏng dốc; không có checkpoint/editor |
| P5 | UI theme, warning text, giảm roll, 3 cue tổng hợp, 3 sprite POV preview | OPEN: toàn bộ asset gốc, artwork, loop audio, VI/EN, device matrix |
| P6 | EAS profiles | OPEN: signing, native build, store release |

## Feature trace (Spec → Plan → Code → Review → Test)
- F01 (tilt/pause): specs 03/04, P0/P1 → use-motion-input, session, ride → clamp/stale/background review → cần Android/iOS sign/stale tests.
- F02 (rules): specs 02/03, P1/P3/P4 → reference-engine + levels → code review terminal single-fire; test engine 10/10 trên bản gốc trước import, CI cần chạy lại GitHub.
- F03 (render): specs 04/08 → path, ride-scene → geometry procedural review; GL/FPS chưa xác minh. Tà vẹt ray gộp thành 1 InstancedMesh (giảm draw call, chưa đo); màu trời L08 chuyển sang dữ liệu `skies` trong src/domain/levels.ts.
- F04 (settings): specs 05/07 → game-store, settings → zod input và save; test native pending.
- F05 (progress): specs 05/07 → records + unlock + reset; kết quả lưu stars và bestTime, không lưu raw sensor; test restart pending.
- F06 (navigation): specs 05 → router stack + guards, kết quả overlay thay route riêng ở prototype; E2E pending.
- F07 (feedback): specs 08 → audio cue và Haptics, comfort; loop audio và full VFX pending.

Giới hạn: chưa import các asset WebP/GLB/WAV gốc do môi trường không truy cập mạng Git trực tiếp. Cảnh hiện tại procedural độc lập; 3 âm cue WAV tạo bằng code riêng. Không tuyên bố game production, APK, FPS hay tương thích native đã kiểm chứng. Chưa triển khai obfuscation/release R8 (cần signed build và test). Không đổi stack, không thêm backend hoặc quảng cáo.

## CI evidence
Run [45585427403](https://github.com/vpn2k1/pov-adventure-park/actions/runs/45585427403), commit `eaeb4ca`, cả core và expo jobs thành công: 14 test logic, npm install, Expo dependency check, Expo Doctor 20/20, tsc --noEmit và expo export --platform android. Không bao gồm Gradle APK/signing hoặc native playtest. npm audit báo 3 moderate vulnerabilities, cần rà soát trước release. Asset preview được thêm ở commit sau đó.

## Giao diện 3D low-poly (01/12/2026)
- Cảnh ride: src/components/scene/ (Sky, Track, Water, Ground, Props, Driver, Pov). Theme theo `world` của catalog (src/domain/levels.ts, `themeFor`), props rải bằng PRNG có seed (src/domain/scatter.ts, có test). POV là mô hình 3D low-poly gắn camera + 20 vạch tốc độ (giảm còn 8 khi comfort); sprite 80px không còn dùng trong ride.
- UI: src/theme, src/components/ui.tsx, src/components/hud/, Home có nền attract (L01), Park dạng bản đồ, Settings dùng Stepper. Font Fredoka.
- metro.config.js ép một bản `three` (CJS) để R3F và mã app dùng chung constructor.
- Đã xem trên máy thật (Android arm64, dev build): Home, Park, Settings, ride L01/L03/L05/L08/L10. CHƯA đo FPS, draw call, 10 lần retry, GL context khi vào/ra Home nhiều lần; comfort bật/tắt trên máy chưa xem.
- Đo trên máy thật (dev build, Android arm64, 1 canvas): 16–24 draw call, 19–35 nghìn tam giác (ngân sách <100 / <100k). FPS ban đầu 15–23 khi ride do React render lại HUD 10 Hz; sau khi hạ HUD xuống 5 Hz và memo hóa các thành phần HUD: L10 43–45 FPS, L03 32–40 FPS (≥30). Chưa đo bản release, chưa đo L01/L05/L08/L11/L12, chưa đo p95 frame time chính thức. Lưu ý khi test: mỗi deep link `povpark://ride/..` đẩy thêm một màn (và một canvas GL) lên stack, làm sai số đo nếu không tắt app giữa các lần.
