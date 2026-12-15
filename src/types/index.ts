export type Language = 'en' | 'hi';

export type EmergencySeverity = 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';

export type InferenceEngineMode =
  | 'ON_DEVICE_LLAMA_GGUF'
  | 'LOCAL_DETERMINISTIC_FALLBACK'
  | 'CLOUD_BACKEND';

export interface ReportedLocation {
  rawText: string;
  landmark: string;
  villageOrTown: string;
}

export interface GpsCoordinate {
  latitude: number;
  longitude: number;
  accuracyMeters?: number | null;
  capturedAt: string;
  isManualOverride?: boolean;
  addressLabel?: string;
}

export interface SbarSummary {
  situation: string;
  background: string;
  assessment: string;
  recommendation: string;
}

export interface ExtractedEmergencyReport {
  incidentId: string;
  timestamp: string;
  mobileNumber: string;
  inputMode: 'voice' | 'text';
  language: Language;
  transcript: string;
  symptoms: string[];
  patientDetails: string;
  incidentType: string;
  suggestedUrgency: EmergencySeverity;
  urgencyDisclaimer: string;
  location: ReportedLocation;
  gpsLocation?: GpsCoordinate;
  sbar: SbarSummary;
  firstAidSteps: string[];
  engineUsed: InferenceEngineMode;
  modelId?: string;
  inferenceLatencyMs: number;
  tokensPerSecond?: number;
  needsHumanReview: boolean;
}

export interface QueuedEmergencyItem {
  localId: string;
  report: ExtractedEmergencyReport;
  syncStatus: 'QUEUED_OFFLINE' | 'SYNCED_DEMO' | 'SYNCED_BACKEND' | 'SYNC_FAILED';
  lastAttemptAt?: string;
  errorMessage?: string;
}

export interface PharmacyInventoryItem {
  stock: number;
  price: string;
  verifiedLabel: string;
}

export interface CareFacility {
  id: number;
  name_hi: string;
  name_en: string;
  address_hi: string;
  address_en: string;
  phone: string;
  hours_hi: string;
  hours_en: string;
  lat: number;
  lng: number;
  distanceKm: number;
  rating: number;
  isHospital?: boolean;
  hospitalKey?: 'aravali_main' | 'lakecity_care' | 'city_children';
  capabilities?: string[];
  availableBeds?: number;
  totalCapacity?: number;
  capacityStatusLabel: string;
  inventory: Record<string, PharmacyInventoryItem>;
}

export interface DispatchDriver {
  _id: string;
  name: string;
  email: string;
  isOnline: boolean;
  availabilityStatus: 'available' | 'reserved' | 'busy' | 'offline';
  location: {
    latitude: number;
    longitude: number;
    lastUpdated: string;
  };
}

export interface DispatchHospital {
  _id: string;
  name: string;
  location: {
    coordinates: [number, number];
    address: string;
  };
  availableBeds: number;
  capacity: number;
  capabilities: string[];
  isOpen: boolean;
  emergencyAvailable: boolean;
  operationalStatus: 'open' | 'limited' | 'closed';
  capacityFreshness: 'demo_sample' | 'live_verified' | 'unverified';
}

export type EmergencyWorkflowStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'ASSIGNED'
  | 'EN_ROUTE_TO_PATIENT'
  | 'PATIENT_ONBOARD'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export interface EmergencyCase {
  _id: string;
  incidentId?: string;
  phone: string;
  emergencyType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  symptoms?: string[];
  patientDetails?: string;
  sbar?: SbarSummary;
  location: {
    type: 'Point';
    coordinates: [number, number];
    address: string;
  };
  status: EmergencyWorkflowStatus;
  createdAt: string;
  isDemo: boolean;
  source?: string;
  verifiedByDispatcher?: boolean;
  assignment?: {
    driverId: { _id: string; name: string } | null;
    hospitalId: { _id: string; name: string } | null;
    routeEstimate?: { durationMinutes: number; distanceKm?: number } | null;
    hospitalRouteEstimate?: { durationMinutes: number; distanceKm?: number } | null;
    status?: string;
  };
}

export interface HardwareTelemetrySnapshot {
  deviceBrand: string;
  deviceModel: string;
  systemVersion: string;
  supportedAbis: string[];
  totalRamMb: number | null;
  availableRamMb: number | null;
  appNativeHeapMb: number | null;
  batteryLevelPct: number | null;
  batteryTempC: number | null;
  isCharging: boolean | null;
  telemetrySource: 'native_android_bridge' | 'expo_fallback';
  capturedAt: string;
}

export interface AIModelSpec {
  id: string;
  name: string;
  parameterCount: string;
  quantization: 'Q4_K_M' | 'Q5_K_M';
  fileName: string;
  downloadUrl: string;
  approxSizeMb: number;
  minRecommendedRamMb: number;
  license: 'Apache-2.0';
  languages: string;
  description: string;
}

export interface AIProfilingMetrics {
  modelId: string | null;
  modelLoaded: boolean;
  modelLoadMs: number | null;
  lastInferenceMs: number | null;
  lastTokensPerSec: number | null;
  lastPromptTokens: number | null;
  lastCompletionTokens: number | null;
  engineMode: InferenceEngineMode;
  ramBeforeLoadMb: number | null;
  ramAfterLoadMb: number | null;
  ramDeltaMb: number | null;
}
