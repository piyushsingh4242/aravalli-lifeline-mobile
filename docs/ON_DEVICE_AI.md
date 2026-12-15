# On-Device AI Specification — iQOO 16 / Android Workflow

## 1. Runtime & Model Selection

### Evaluated Android Inference Runtimes
| Runtime | Language / Binding | Format | Verdict |
|---|---|---|---|
| **llama.rn (`llama.cpp` JNI)** | C++17 + React Native JSI | `.gguf` | **Selected**: Mature Expo config plugin, ARM64 NEON acceleration, low memory overhead, zero proprietary cloud lock-in |
| MediaPipe LLM Inference | Kotlin / JNI | `.task` / `.bin` | Requires manual Gradle Task bundling & custom model conversion |
| Cloud REST APIs (Gemini) | HTTPS | JSON | Fails offline in rural Aravalli corridors; violates no-silent-cloud-fallback rule |

### Selected Small Language Models (Apache-2.0 License)
1. **Primary Model: `Qwen2.5-0.5B-Instruct` (`Q4_K_M` GGUF)**
   - **Parameters**: ~494M
   - **Disk Size**: ~398 MB
   - **License**: Apache-2.0 (permissive open-source)
   - **Why selected**: Strong multilingual (English + Hindi) understanding and reliable structured JSON generation at <400 MB storage and ~1.5 GB minimum device RAM.
2. **Compact Alternative: `SmolLM2-360M-Instruct` (`Q4_K_M` GGUF)**
   - **Parameters**: ~362M
   - **Disk Size**: ~258 MB
   - **License**: Apache-2.0
   - **Why included**: Faster load time and lower memory footprint for entry-level 2–3 GB RAM Android phones.

## 2. Quantization Strategy
- **4-bit K-quant (`Q4_K_M`)** reduces FP16 (~1.0 GB for 0.5B) down to **~398 MB** (~60% size and memory bandwidth reduction) while preserving mixed-precision 6-bit/4-bit block scales on sensitive attention/output tensors to maintain JSON schema adherence for emergency entity extraction.
- **CPU NEON Safe Default (`n_gpu_layers: 0`)**: Configured for universal Android compatibility across Qualcomm Snapdragon / Adreno and MediaTek devices without risking OpenCL GPU shader crashes. (On verified iQOO 16 hardware during final-round testing, OpenCL offloading can be tested separately, without claiming unverified NPU acceleration.)

## 3. Strict Inference Mode Transparency
- When a `.gguf` file is downloaded and loaded into `llama.rn`, `extractEmergencyWithOnDeviceAI()` executes `activeContext.completion()` locally and tags the report `ON_DEVICE_LLAMA_GGUF` with measured latency (`ms`) and `tok/s`.
- When no `.gguf` model is loaded on device, the app runs `LOCAL_DETERMINISTIC_FALLBACK` (bilingual keyword + regex location extractor) and **explicitly displays `LOCAL RULE FALLBACK (No GGUF Loaded)`** — never silently falling back to cloud AI.

## 4. Safety Guardrails
- System prompt explicitly prohibits medical diagnosis or prescribing medication.
- Output `suggestedUrgency` (`CRITICAL` / `HIGH` / `MODERATE` / `LOW`) is always accompanied by `needsHumanReview: true` and an explicit disclaimer requiring human dispatcher verification.

## 5. On-Device Profiling Instrumentation
Inside `On-Device AI Lab` (`src/screens/OnDeviceAILabScreen.tsx`) + native Kotlin `DeviceTelemetryModule`:
- **Model Load Time (`ms`)**: Measured around `initLlama()`.
- **Inference Latency (`ms`) & Throughput (`tok/s`)**: Measured around `activeContext.completion()` and `timings.predicted_per_second`.
- **RAM Consumption (`MB`)**: Measured via Android `ActivityManager.MemoryInfo` (`totalMem`, `availMem`) and `android.os.Debug.getNativeHeapAllocatedSize()` before and after loading the GGUF model.
- **Battery & Thermal**: Measured via Android `BatteryManager` (`EXTRA_LEVEL`, `EXTRA_TEMPERATURE` in tenths of °C, `EXTRA_STATUS`).

> Note: Benchmark numbers must be captured by running the compiled APK on a physical Android device (e.g., iQOO 16) in the `On-Device AI Lab` screen; no fabricated benchmarks are claimed in this documentation.
