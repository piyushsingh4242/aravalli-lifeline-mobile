# Testing & Verification Report — Aravalli Lifeline AI (Android)

## 1. Automated Static & Domain Logic Verification

| Check | Command | Outcome | Notes |
|---|---|---|---|
| TypeScript Strict Check | `npx tsc --noEmit` | **PASS** (0 errors) | Covers `App.tsx` and all modules under `src/` |
| Bilingual Location Extractor | `tests/verify_domain.ts` | **PASS** | Verifies English (`near Surajpole highway`) & Hindi (`के पास`) landmark extraction |
| Indoor Dijkstra Pathfinder | `tests/verify_domain.ts` | **PASS** | Verifies `main_door -> ward_13` on `aravali_main`, plus `lakecity_care` & `city_children` wings and EN/HI spoken output |
| Drishti 15-Zone Simulator | `tests/verify_domain.ts` | **PASS** | Verifies all 15 Udaipur/Aravalli zones and `Peak Monsoon Surge` escalation on `HZ-01` |
| Medicine Normalizer & Rx Alias Parser | `tests/verify_domain.ts` | **PASS** | Verifies canonical normalization (`crocin -> Paracetamol`, `insulin -> Insulin`) and multi-item Rx text parsing |

## 2. Android Native Build & APK Verification

| Check | Result |
|---|---|
| `npx expo prebuild --platform android --no-install` | **PASS** (generated `android/` with `llama.rn`, `expo-speech-recognition`, `expo-location`, `expo-camera`, `expo-notifications`, `expo-haptics`, `expo-speech`) |
| `.\gradlew.bat assembleDebug --no-daemon -PreactNativeArchitectures=arm64-v8a,x86_64` | **PASS** (`BUILD SUCCESSFUL`, 463 actionable tasks) |
| Output APK | `build/AravalliLifelineAI-debug.apk` (`267,185,467` bytes) |
| Package & SDKs (`aapt2 dump badging`) | `com.aravallilifeline.ai` v1.0.0 (`minSdkVersion=24`, `targetSdkVersion=36`, `compileSdkVersion=37`) |
| Launchable Activity | `com.aravallilifeline.ai.MainActivity` |
| Native ABIs & C++ LLM Runtime (`jar tf`) | `arm64-v8a` & `x86_64` including `lib/arm64-v8a/librnllama.so` and `lib/x86_64/librnllama.so` |
| Standalone JS Bundle (`jar tf`) | `assets/index.android.bundle` embedded inside APK (runs standalone without Metro) |
| APK Signature (`apksigner verify`) | **PASS** (`Verified using v2 scheme: true`, 1 signer) |

## 3. Hardware Device Execution Status (Honest Gap Disclosure)
- Checked connected devices via `adb devices -l`: **no online physical Android smartphone or running emulator was connected on this workstation** (`List of devices attached` empty).
- Consequently, the following hardware-dependent checks are **implemented in code and compiled into the APK**, and require a connected Android phone (e.g., iQOO 16) via `adb install -r build/AravalliLifelineAI-debug.apk` to execute live:
  1. Runtime launch confirmation on physical Android UI.
  2. Live microphone permission prompt + Android `SpeechRecognizer` dictation (`hi-IN` / `en-IN`).
  3. Live GPS sensor lock & accuracy measurement.
  4. On-device GGUF download (`Qwen2.5-0.5B-Instruct Q4_K_M`, ~398 MB), `initLlama` load latency, inference `tok/s`, and `DeviceTelemetryModule` RAM/battery temperature readings.
  5. Live Express backend connectivity & offline-to-online queue sync against a running server URL.
