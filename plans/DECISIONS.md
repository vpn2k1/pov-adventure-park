# ADRs
- 001 Expo/RN/R3F native, not WebView: validate GL on device.
- 002 2.5D hybrid, procedural track: shared geometry and physics.
- 003 Fixed-step fictional rule engine: deterministic replay.
- 004 Motion roll + touch fallback, portrait calibration.
- 005 Expo Router/RHF/Zod; lưu offline bằng MMKV, quản lý bằng TanStack Query (thay Zustand + AsyncStorage theo yêu cầu 01/12/2026; MMKV là native module nên cần dev build, không Expo Go; TanStack dùng làm lớp cache/mutation cục bộ, không có backend).
- 006 Android first, no backend/ads/accounts.
- 007 MVP 3 levels, expansion 12; no injury simulation.
Risk: peer version mismatch (CI), sensor sign/latency, motion discomfort, FPS/memory, geometry-vs-curvature, progression corruption, branch/loop scope. Device matrix and playtest required before release.
Implementation deviations: result overlay rather than route, gate markers rather than branch, L11 no loop, L10 slope, incomplete original assets; see docs/IMPLEMENTATION.md.
