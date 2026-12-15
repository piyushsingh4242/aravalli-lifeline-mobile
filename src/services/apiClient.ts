import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_UDAIPUR_GPS } from '../data/hospitalsAndPharmacies';
import type {
  DispatchDriver,
  DispatchHospital,
  EmergencyCase,
  EmergencyWorkflowStatus,
  ExtractedEmergencyReport,
} from '../types';

const WORKSPACE_STORAGE_KEY = 'aravalli.mobile.workspace_demo.v1';
const CONFIG_KEY = 'aravalli.mobile.backend_config.v1';

export interface BackendConfig {
  baseUrl: string; // e.g. https://your-backend.example.com (optional)
  mode: 'demo' | 'live_backend';
}

export interface WorkspaceState {
  drivers: DispatchDriver[];
  hospitals: DispatchHospital[];
  reports: EmergencyCase[];
}

function initialWorkspaceState(): WorkspaceState {
  return {
    drivers: [
      {
        _id: 'demo-driver-1',
        name: 'Aarav Sharma',
        email: 'aarav.driver@demo.local',
        isOnline: true,
        availabilityStatus: 'available',
        location: { latitude: 24.5807, longitude: 73.7152, lastUpdated: new Date().toISOString() },
      },
      {
        _id: 'demo-driver-2',
        name: 'Meera Singh',
        email: 'meera.driver@demo.local',
        isOnline: true,
        availabilityStatus: 'busy',
        location: { latitude: 24.5722, longitude: 73.7105, lastUpdated: new Date().toISOString() },
      },
      {
        _id: 'demo-driver-3',
        name: 'Kabir Joshi',
        email: 'kabir.driver@demo.local',
        isOnline: false,
        availabilityStatus: 'offline',
        location: { latitude: 24.5536, longitude: 73.7198, lastUpdated: new Date(Date.now() - 45 * 60_000).toISOString() },
      },
    ],
    hospitals: [
      {
        _id: 'demo-hospital-1',
        name: 'Aravali General Hospital',
        location: { coordinates: [73.7129, 24.5858], address: 'Central Udaipur' },
        availableBeds: 18,
        capacity: 32,
        capabilities: ['emergency', 'trauma', 'cardiac'],
        isOpen: true,
        emergencyAvailable: true,
        operationalStatus: 'open',
        capacityFreshness: 'demo_sample',
      },
      {
        _id: 'demo-hospital-2',
        name: 'Lake City Medical Centre',
        location: { coordinates: [73.7193, 24.5539], address: 'Goverdhan Vilas' },
        availableBeds: 11,
        capacity: 24,
        capabilities: ['emergency', 'maternity', 'obstetrics'],
        isOpen: true,
        emergencyAvailable: true,
        operationalStatus: 'open',
        capacityFreshness: 'demo_sample',
      },
      {
        _id: 'demo-hospital-3',
        name: 'Mewar Trauma Centre',
        location: { coordinates: [73.7109, 24.5727], address: 'Hiran Magri' },
        availableBeds: 7,
        capacity: 18,
        capabilities: ['emergency', 'trauma'],
        isOpen: true,
        emergencyAvailable: true,
        operationalStatus: 'open',
        capacityFreshness: 'demo_sample',
      },
    ],
    reports: [
      {
        _id: 'demo-emergency-1',
        phone: '9876543210',
        emergencyType: 'accident',
        severity: 'high',
        description: 'Two-wheeler collision; one injured person is conscious.',
        symptoms: ['Road trauma', 'Conscious'],
        location: { type: 'Point', coordinates: [73.7152, 24.5818], address: 'Surajpole Circle, Udaipur' },
        status: 'PENDING',
        createdAt: new Date(Date.now() - 6 * 60_000).toISOString(),
        isDemo: true,
      },
      {
        _id: 'demo-emergency-2',
        phone: '9123456780',
        emergencyType: 'cardiac',
        severity: 'critical',
        description: 'Chest pain and difficulty breathing; family is with the patient.',
        symptoms: ['Chest pain', 'Shortness of breath'],
        location: { type: 'Point', coordinates: [73.7045, 24.5682], address: 'Hiran Magri Sector 4, Udaipur' },
        status: 'ASSIGNED',
        createdAt: new Date(Date.now() - 14 * 60_000).toISOString(),
        isDemo: true,
        assignment: {
          driverId: { _id: 'demo-driver-2', name: 'Meera Singh' },
          hospitalId: { _id: 'demo-hospital-1', name: 'Aravali General Hospital' },
          routeEstimate: { durationMinutes: 8, distanceKm: 2.1 },
          hospitalRouteEstimate: { durationMinutes: 12, distanceKm: 3.4 },
          status: 'ACCEPTED',
        },
      },
    ],
  };
}

export async function loadBackendConfig(): Promise<BackendConfig> {
  try {
    const raw = await AsyncStorage.getItem(CONFIG_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { baseUrl: '', mode: 'demo' };
}

export async function saveBackendConfig(cfg: BackendConfig): Promise<void> {
  await AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
}

export async function loadWorkspaceState(): Promise<WorkspaceState> {
  try {
    const raw = await AsyncStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.drivers && parsed?.hospitals && parsed?.reports) return parsed;
    }
  } catch {
    // ignore
  }
  const init = initialWorkspaceState();
  await AsyncStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(init));
  return init;
}

export async function saveWorkspaceState(state: WorkspaceState): Promise<void> {
  await AsyncStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(state));
}

export async function resetWorkspaceDemoState(): Promise<WorkspaceState> {
  const fresh = initialWorkspaceState();
  await saveWorkspaceState(fresh);
  return fresh;
}

function mapSeverityToBackend(sev: ExtractedEmergencyReport['suggestedUrgency']): 'low' | 'medium' | 'high' | 'critical' {
  if (sev === 'CRITICAL') return 'critical';
  if (sev === 'HIGH') return 'high';
  if (sev === 'MODERATE') return 'medium';
  return 'low';
}

function mapEmergencyTypeForBackend(incidentType: string): 'accident' | 'medical' | 'cardiac' | 'pregnancy' | 'other' {
  const lower = incidentType.toLowerCase();
  if (lower.includes('traffic') || lower.includes('accident') || lower.includes('दुर्घटना')) return 'accident';
  if (lower.includes('cardiac') || lower.includes('chest') || lower.includes('heart') || lower.includes('सीने')) return 'cardiac';
  if (lower.includes('pregnan') || lower.includes('maternal') || lower.includes('प्रसव')) return 'pregnancy';
  return 'medical';
}

export async function submitEmergencyToBackendOrDemo(
  report: ExtractedEmergencyReport,
  config: BackendConfig,
  isConnected: boolean,
): Promise<{ target: 'backend' | 'demo'; reportId: string }> {
  // Always record in local workspace demo inbox so Dispatcher & Driver tabs reflect it cleanly
  const ws = await loadWorkspaceState();
  const lat = report.gpsLocation?.latitude ?? DEFAULT_UDAIPUR_GPS.latitude;
  const lng = report.gpsLocation?.longitude ?? DEFAULT_UDAIPUR_GPS.longitude;
  const addr =
    report.location.rawText ||
    report.gpsLocation?.addressLabel ||
    `GPS ${lat.toFixed(4)}, ${lng.toFixed(4)}`;

  const newCase: EmergencyCase = {
    _id: report.incidentId,
    incidentId: report.incidentId,
    phone: report.mobileNumber,
    emergencyType: report.incidentType,
    severity: mapSeverityToBackend(report.suggestedUrgency),
    description: report.transcript,
    symptoms: report.symptoms,
    patientDetails: report.patientDetails,
    sbar: report.sbar,
    location: { type: 'Point', coordinates: [lng, lat], address: addr },
    status: 'PENDING',
    createdAt: report.timestamp,
    isDemo: config.mode !== 'live_backend',
    source: report.engineUsed,
    verifiedByDispatcher: false,
  };

  if (!ws.reports.some((r) => r._id === newCase._id)) {
    ws.reports.unshift(newCase);
    await saveWorkspaceState(ws);
  }

  // If live backend URL is configured and online, also POST to Aravali-lifeline Express backend (/api/emergencies & /api/triage)
  if (config.mode === 'live_backend' && config.baseUrl.trim() && isConnected) {
    const cleanBase = config.baseUrl.replace(/\/+$/, '');
    const res = await fetch(`${cleanBase}/api/emergencies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        reporterName: 'Android Mobile Caller',
        phone: report.mobileNumber,
        emergencyType: mapEmergencyTypeForBackend(report.incidentType),
        description: `${report.transcript} [AI:${report.engineUsed}]`,
        severity: mapSeverityToBackend(report.suggestedUrgency),
        location: { latitude: lat, longitude: lng, address: addr },
        idempotencyKey: report.incidentId,
      }),
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Backend HTTP ${res.status}: ${txt.slice(0, 120)}`);
    }
    const json = await res.json();
    return { target: 'backend', reportId: json?.data?._id || report.incidentId };
  }

  return { target: 'demo', reportId: report.incidentId };
}

export async function loginBackendRole(baseUrl: string, email: string, password: string): Promise<{ token: string; role: string; name: string }> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const res = await fetch(`${cleanBase}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const json = await res.json();
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || `Login failed (${res.status})`);
  }
  return {
    token: json.token || json.data?.token,
    role: json.user?.type || json.data?.user?.type || 'driver',
    name: json.user?.name || json.data?.user?.name || email,
  };
}

export async function assignDemoEmergency(
  reportId: string,
  driverId: string,
  hospitalId: string,
): Promise<WorkspaceState> {
  const ws = await loadWorkspaceState();
  const report = ws.reports.find((r) => r._id === reportId);
  const driver = ws.drivers.find((d) => d._id === driverId);
  const hospital = ws.hospitals.find((h) => h._id === hospitalId);
  if (!report || !driver || !hospital) {
    throw new Error('Select a valid report, available driver, and open hospital.');
  }
  driver.availabilityStatus = 'reserved';
  if (hospital.availableBeds > 0) hospital.availableBeds -= 1;
  report.status = 'ASSIGNED';
  report.verifiedByDispatcher = true;
  report.assignment = {
    driverId: { _id: driver._id, name: driver.name },
    hospitalId: { _id: hospital._id, name: hospital.name },
    routeEstimate: { durationMinutes: 7, distanceKm: 1.8 },
    hospitalRouteEstimate: { durationMinutes: 12, distanceKm: 3.1 },
    status: 'OFFERED',
  };
  await saveWorkspaceState(ws);
  return ws;
}

export async function updateEmergencyStatus(
  reportId: string,
  status: EmergencyWorkflowStatus,
  verified?: boolean,
): Promise<WorkspaceState> {
  const ws = await loadWorkspaceState();
  const report = ws.reports.find((r) => r._id === reportId);
  if (!report) throw new Error('Emergency record not found.');
  report.status = status;
  if (verified !== undefined) report.verifiedByDispatcher = verified;
  if (status === 'COMPLETED' || status === 'CANCELLED') {
    const driverId = report.assignment?.driverId?._id;
    const drv = ws.drivers.find((d) => d._id === driverId);
    if (drv && drv.availabilityStatus !== 'offline') {
      drv.availabilityStatus = 'available';
    }
  }
  await saveWorkspaceState(ws);
  return ws;
}
