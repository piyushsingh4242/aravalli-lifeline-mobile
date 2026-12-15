# Android Build & ADB Installation Guide

## Prerequisites
- Node.js 20+
- OpenJDK 17 (`JAVA_HOME`)
- Android SDK (`ANDROID_HOME`) with `platform-tools`, `platforms;android-35` / `android-36`, and `build-tools;35.0.0` / `36.0.0`

## 1. Install Dependencies
```bash
npm install
```

## 2. Generate Native Android Project (`expo prebuild`)
Because `llama.rn` (`llama.cpp` JNI) and `expo-speech-recognition` require native Android C++/Kotlin modules, generate the native `android/` Gradle project:
```bash
npx expo prebuild --platform android
```

## 3. Build Debug APK Locally
```bash
cd android
./gradlew assembleDebug
```
The compiled installable APK is generated at:
`android/app/build/outputs/apk/debug/app-debug.apk`
(Also copied to `build/AravalliLifelineAI-debug.apk` for convenience.)

## 4. Install & Launch via ADB on Android Smartphone (e.g. iQOO 16)
1. Enable **Developer Options** and **USB Debugging** on the Android phone and connect via USB.
2. Verify device connection:
   ```bash
   adb devices
   ```
3. Install the debug APK:
   ```bash
   adb install -r build/AravalliLifelineAI-debug.apk
   ```
4. Launch the app from ADB:
   ```bash
   adb shell monkey -p com.aravallilifeline.ai -c android.intent.category.LAUNCHER 1
   ```
5. Inspect native logs during testing:
   ```bash
   adb logcat -s ReactNativeJS DeviceTelemetryModule RNLlama
   ```

## 5. Testing On-Device AI Offline (Optional Preload)
Open **AI** tab (`On-Device AI Lab`) while on Wi-Fi to download `Qwen2.5-0.5B-Instruct (Q4_K_M, ~398 MB)` to app-private storage, tap **Load Into RAM**, and run **Run Live Extraction Benchmark** or test voice triage with Airplane Mode enabled.
