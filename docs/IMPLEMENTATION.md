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
- UI: src/theme, src/components/ui.tsx, src/components/hud/, Home có nền attract (L01), Park dạng bản đồ, Settings dùng Stepper. Font Baloo 2 (đã đổi từ Fredoka vì Fredoka thiếu 102/134 chữ tiếng Việt có dấu).
- metro.config.js ép một bản `three` (CJS) để R3F và mã app dùng chung constructor.
- Đã xem trên máy thật (Android arm64, dev build): Home, Park, Settings, ride L01/L03/L05/L08/L10. CHƯA đo FPS, draw call, 10 lần retry, GL context khi vào/ra Home nhiều lần; comfort bật/tắt trên máy chưa xem.
- Đo trên máy thật (dev build, Android arm64, 1 canvas): 16–24 draw call, 19–35 nghìn tam giác (ngân sách <100 / <100k). FPS ban đầu 15–23 khi ride do React render lại HUD 10 Hz; sau khi hạ HUD xuống 5 Hz và memo hóa các thành phần HUD: L10 43–45 FPS, L03 32–40 FPS (≥30). Chưa đo bản release, chưa đo L01/L05/L08/L11/L12, chưa đo p95 frame time chính thức. Lưu ý khi test: mỗi deep link `povpark://ride/..` đẩy thêm một màn (và một canvas GL) lên stack, làm sai số đo nếu không tắt app giữa các lần.

## Mô hình dựng bằng Blender (01/12/2026)
- `tools/blender/` (kit.py + models.py): `blender -b --python tools/blender/models.py [-- legs raft ...]` dựng mô hình low-poly (primitive + bevel), nướng AO bằng ray cast vào màu đỉnh, xuất `assets/models/*.json` (vị trí mm, pháp tuyến, màu tuyến tính) và render ảnh xem trước vào `docs/art/` (ảnh xem trước dùng đèn của Blender nên màu lệch so với trong game).
- App nạp bằng `src/components/scene/models.tsx` (không dùng bộ nạp GLB, tránh rủi ro trên native). Hiện có: legs, raft, car (POV), palm, pine, pine_snow, round_tree, rock (props). Bụi và cột cờ vẫn là hình học sinh từ code.
- Đã xem trên máy: POV chân/phao/đầu toa, cây và đá ở L01/L03/L08. Chưa làm: tháp rơi L10, cổng, thành ống/đường trượt, ảnh 2D render cho Home/thẻ level. Chưa đo lại FPS với mô hình mới (mesh legs ~1.4k tam giác, raft ~1.3k).
- Lưu ý bẫy khi dựng: hình trụ của Blender có trục Z; co giãn theo Z để kéo dài.
- Ảnh 2D render từ Blender: `tools/blender/art.py` (hero Home 720x1600 + banner 3 world 720x300), `tools/blender/to_webp.py` đổi sang `assets/art/*.webp` (~15 KB/ảnh). Home dùng ảnh hero thay cho cảnh attract (cảnh attract vẫn còn trong `scene/` nhưng không còn được dùng); thẻ level ở Park có banner theo world (`worldArt` trong src/theme). Ảnh chỉ có 3 world, chưa có ảnh riêng từng level. Lưu ý Android làm phẳng View chỉ có style bố cục: banner cần `collapsable={false}` khi chứa ảnh absolute.

## Đa ngôn ngữ (01/12/2026)
- Hỗ trợ vi, en, ja, zh (giản thể), ko. Mặc định `language: 'system'` = ngôn ngữ máy (Intl của Hermes, không cần native module); máy dùng ngôn ngữ khác → tiếng Anh. Có thể chọn thủ công trong Cài đặt (lưu trong settings, MMKV); dữ liệu cũ chưa có `language` vẫn đọc được (điền mặc định lúc đọc).
- Cấu trúc: `src/i18n/core.ts` (thuần TS: resolveLang, format), `src/i18n/index.ts` (`useT`, `useLang`), `src/i18n/locales/<lang>/{app,ride}.ts`; tiếng Anh là chuẩn khoá, ngôn ngữ khác thiếu khoá là lỗi biên dịch. Tên level, mô tả, tên world/family, thông báo và lỗi form đều là khoá dịch. Giữ nguyên không dịch: tiêu đề thương hiệu 'ADVENTURE PARK' / 'POV • 2.5D', nhãn tên ngôn ngữ (tên gốc).
- Test: tests/i18n.test.cjs (chọn ngôn ngữ, fallback, đủ khoá/placeholder ở mọi ngôn ngữ, đủ tên+mô tả 12 level). Đã xem trên máy thật: nhận ngôn ngữ máy vi/ja/zh/ko, ngôn ngữ không hỗ trợ (fr) → en, chọn thủ công giữ sau khi tắt app, chữ CJK hiển thị tốt.
- Chưa làm: bản dịch ja/zh/ko/en do AI viết, cần người bản ngữ rà trước khi phát hành; chữ phồn thể (zh-TW/HK) dùng bản giản thể; không có bản địa hóa tên app/store listing; định dạng số/ngày theo locale chưa cần.

## Mã định danh và tên app (01/12/2026)
- Android `package` và iOS `bundleIdentifier` = `vpn.digital.pov` (app.json). Đổi mã = một app khác với app cũ `com.vpn2k1.povadventurepark`: cài song song, dữ liệu MMKV không chuyển sang, chữ ký/listing store gắn theo mã mới. Thư mục `android/` là sinh ra từ prebuild (đã gitignore): sau khi đổi mã cần `expo prebuild --clean` rồi build lại.
- Tên app theo ngôn ngữ máy ở cấp hệ điều hành qua khoá `locales` của Expo (locales/<lang>.json → `values-b+<lang>` trên Android, InfoPlist.strings trên iOS): en "POV Park", vi "Park POV" (danh từ chính đứng trước), ja "POVパーク", zh "POV乐园", ko "POV 파크"; ngôn ngữ khác dùng tên mặc định `name` = "POV Park". Cùng tên đó nằm trong khoá `app.name` (tiêu đề Home). Quyền chuyển động iOS (NSMotionUsageDescription) cũng được địa hóa trong các file này.
- Chưa xác minh: hiển thị tên trên launcher iOS (chưa build iOS); trên Android chỉ xác minh tài nguyên trong APK, không đổi được ngôn ngữ hệ thống bằng adb nên chưa xem nhãn launcher thật theo từng ngôn ngữ.
