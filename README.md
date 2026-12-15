# Aravalli Lifeline AI — Android Mobile Application

Android mobile application for **Aravalli Lifeline AI**, built with **React Native + Expo + TypeScript + llama.rn** for the **iQOO HealthTech Hackathon**.

## Modules Implemented
- **A. Emergency Home (`src/screens/HomeScreen.tsx`)**: Bilingual (`English` / `हिन्दी`) emergency landing, SOS quick launch, direct `112` / `108` call buttons, offline sync indicator.
- **B/C/D. AI Voice Triage, GPS & Safe Assistant (`src/screens/TriageScreen.tsx`)**:
  - Runtime microphone permission + Android `SpeechRecognizer` (`hi-IN` / `en-IN`)
  - Runtime GPS capture (`expo-location`) with accuracy & manual map/coordinate override
  - Local structured extraction (`Qwen2.5-0.5B-Instruct Q4_K_M` GGUF via `llama.rn` when loaded, or explicit `LOCAL_DETERMINISTIC_FALLBACK` — zero silent cloud fallback)
  - User review & confirmation, safe general first-aid guidance (`expo-speech` TTS), and automatic offline queueing (`AsyncStorage` + `NetInfo`)
- **E/F. Hospital & Medicine Locator (`src/screens/CareLocatorScreen.tsx`)**: Nearby Udaipur hospitals & pharmacies ranked by GPS distance, OSRM road route + turn-by-turn directions, explicit demo capacity & catalog indicators, and `expo-camera` prescription capture.
- **G. Indoor Hospital Navigation (`src/screens/IndoorNavScreen.tsx`)**: Direct port of all 3 hospital floorplan graphs (`Aravali Lifeline Super-Specialty`, `Lakecity Care Trauma Hub`, `Udaipur City Children & Mother`), `Main Door ➔ Ward 13` preset, interactive `react-native-svg` map, Dijkstra shortest path, and `"Read Route"` voice output.
- **H/I. Responder Workspace (`src/screens/WorkspaceScreen.tsx`)**: Role-based Dispatcher & Driver views synced with Triage submissions and optional live Express backend JWT auth (`/api/auth/login`, `/api/emergencies`).
- **J. Aravalli Drishti (`src/screens/DrishtiScreen.tsx`)**: 15-zone Udaipur/Aravalli hazard awareness simulator and OpenStreetMap risk view, transparently labeled as simulated planning data.
- **On-Device AI & Profiling Lab (`src/screens/OnDeviceAILabScreen.tsx`)**: GGUF model download/load/unload (`Qwen2.5-0.5B-Instruct Q4_K_M` / `SmolLM2-360M-Instruct Q4_K_M`) + real Android hardware profiler (`DeviceTelemetryModule` for RAM, native heap, battery %, and temperature).

## Build & Run
See [docs/ADB_BUILD_AND_INSTALL.md](docs/ADB_BUILD_AND_INSTALL.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/ON_DEVICE_AI.md](docs/ON_DEVICE_AI.md), and [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md).
