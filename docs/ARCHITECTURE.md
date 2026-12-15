# Aravalli Lifeline AI — Android Mobile Architecture

## Phase 1: Repository & Live Web Audit Summary

Audited `https://github.com/piyushsingh4242/Aravali-lifeline` and `https://aravali-lifeline.vercel.app/`:

### Existing Architecture
- **Web Frontend (`frontend/`)**: React 19 + Vite 8 + Tailwind 4 SPA deployed to Vercel. Uses Leaflet + OpenStreetMap, browser `SpeechRecognition`, `Geolocation`, `localStorage` demo dispatcher/driver state (`frontend/src/lib/dispatcherDemo.js`), and `OriginalNavigator.jsx` (7 Udaipur medical stores/hospitals + 3 indoor Dijkstra floorplans).
- **Drishti Module (`aravalliDrishti/frontend/`)**: 15-zone Udaipur/Aravalli synthetic hazard simulator (`drishtiEngine.js`) and seasonal presets.
- **Backend (`backend/`)**: Express 5 + Mongoose 9 + Socket.IO 4 API (`/api/emergencies`, `/api/triage`, `/api/auth/login`, `/api/driver/assignments/:id/accept|complete`, `/api/drishti/heatmap`). Optional `firebase-admin` exists only in a legacy branch of `triage.controller.js`; primary persistence is MongoDB + local JSON fallback (`backend/modules/caller`).
- **Identified Gaps in Web Prototype**:
  1. `AuthPage.jsx` runs strictly in browser demo mode (`sessionStorage` + `localStorage`) and does not call `authService.login`.
  2. `/api/caller/triage` accepts audio via `multer` without server-side ASR; voice intake relied entirely on browser `SpeechRecognition`.
  3. `/api/drishti/*` live endpoints are not deployed on Vercel, causing `Live map` to return 404.
  4. `OriginalNavigator.jsx` relied on external CDN `tesseract.js` and `AR.js` Hiro markers rather than native mobile camera/hardware APIs.

---

## Phase 2: Android Mobile Architecture (`aravalli-lifeline-mobile`)

### Framework Choice: React Native + Expo Prebuild (TypeScript)
- **Why React Native + Expo**: Preserves 100% of the TypeScript/JavaScript domain logic (`extractLocation.ts`, `triageScenarios.ts`, `roadRouting.ts`, `indoorPathfinder.ts`, `drishtiEngine.ts`, and `CARE_FACILITIES` / `INDOOR_HOSPITALS` datasets) while compiling to a native Android APK with full hardware & C++ JNI access (`llama.rn`, `expo-speech-recognition`, `expo-location`, `expo-camera`, `expo-haptics`, `expo-notifications`, and custom Kotlin `DeviceTelemetryModule`).
- **Why Expo Prebuild (Development/Debug APK) instead of Expo Go**: Both `llama.rn` (`llama.cpp` C++ JNI) and `expo-speech-recognition` (`RECORD_AUDIO` + Android `SpeechRecognizer`) require custom native Android modules and cannot execute inside Expo Go.

### Module Map
1. **Home (`src/screens/HomeScreen.tsx`)**: Emergency SOS CTA, direct `112`/`108` dialer, `EN`/`हिन्दी` toggle, offline queue status, and quick module launcher.
2. **AI Voice Triage & GPS (`src/screens/TriageScreen.tsx`)**:
   - Microphone permission + `expo-speech-recognition` (`hi-IN` / `en-IN`)
   - `expo-location` GPS capture + accuracy display + interactive OpenStreetMap pin & manual coordinate override
   - `onDeviceAI.ts` extraction (`llama.rn` GGUF or transparent local rule fallback) -> structured SBAR -> user confirmation -> offline queue / backend sync
3. **Care & Medicine Locator (`src/screens/CareLocatorScreen.tsx`)**:
   - Nearby Udaipur hospitals & pharmacies ranked by live Haversine distance + OSRM turn-by-turn road routes
   - Explicit demo capacity & catalog labels (never fabricates stock/prices)
   - `expo-camera` prescription photo capture + local catalog alias matcher
4. **Indoor Hospital Navigation (`src/screens/IndoorNavScreen.tsx`)**:
   - Direct port of all 3 hospital wings (`aravali_main`, `lakecity_care`, `city_children`) + Dijkstra solver + `react-native-svg` 2D floorplan (`Main Door ➔ Ward 13` preset) + `expo-speech` `"Read Route"` voice readout
5. **Aravalli Drishti (`src/screens/DrishtiScreen.tsx`)**:
   - Port of `evaluateAll15Hazards` + 4 seasonal presets + Leaflet OSM risk map, explicitly labeled `DEMO · SIMULATED DATA`
6. **Responder Workspace (`src/screens/WorkspaceScreen.tsx`)**:
   - Role-based Dispatcher & Driver tabs with offline-synced emergency inbox, verification toggle, driver/hospital assignment, OSRM driver route navigation, and optional live Express backend JWT login (`POST /api/auth/login`)
7. **On-Device AI & Profiling Lab (`src/screens/OnDeviceAILabScreen.tsx`)**:
   - GGUF model download/load/unload, runtime engine verification, and live Android hardware profiling via native `DeviceTelemetryModule` (`ActivityManager.MemoryInfo` + `BatteryManager`).

### Security & Privacy Design
- No API keys or secrets are embedded in mobile source code.
- Offline reports and model weights stay in app-private storage (`AsyncStorage` and `FileSystem.documentDirectory`).
- AI never outputs medical diagnoses or drug prescriptions; all urgency levels carry an explicit human-verification disclaimer.
