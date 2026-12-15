import React, { useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import {
  assignDemoEmergency,
  loginBackendRole,
  resetWorkspaceDemoState,
  updateEmergencyStatus,
} from '../services/apiClient';
import { getRoadRoute, type RoadRouteResult } from '../services/roadRouting';
import { OsmMapView, type MapMarkerPin } from '../components/OsmMapView';
import { StatusBadge } from '../components/StatusBadge';
import type { EmergencyCase } from '../types';
import { COLORS, RADII, SPACING } from '../theme/theme';

export function WorkspaceScreen() {
  const { workspace, refreshWorkspace, isConnected, backendConfig, updateBackendConfig } = useApp();
  const [role, setRole] = useState<'dispatcher' | 'driver'>('dispatcher');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [selectedDriverId, setSelectedDriverId] = useState<string>('demo-driver-1');
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('demo-hospital-1');
  const [driverRoute, setDriverRoute] = useState<RoadRouteResult | null>(null);

  // Optional live backend configuration & JWT login
  const [showSettings, setShowSettings] = useState(false);
  const [serverUrl, setServerUrl] = useState(backendConfig.baseUrl);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [liveSession, setLiveSession] = useState<{ name: string; role: string } | null>(null);

  if (!workspace) return null;

  const availableDrivers = workspace.drivers.filter((d) => d.availabilityStatus === 'available');
  const openHospitals = workspace.hospitals.filter((h) => h.isOpen && h.availableBeds > 0);
  const pendingCount = workspace.reports.filter((r) => r.status === 'PENDING').length;

  const activeDriver = workspace.drivers[0];
  const driverCases = workspace.reports.filter(
    (r) =>
      r.status === 'PENDING' ||
      (r.assignment?.driverId?._id === activeDriver?._id && r.status !== 'COMPLETED' && r.status !== 'CANCELLED'),
  );
  const assignedDriverCase =
    workspace.reports.find(
      (r) =>
        r.assignment?.driverId?._id === activeDriver?._id &&
        !['COMPLETED', 'CANCELLED'].includes(r.status),
    ) || driverCases[0];

  const handleAssign = async (c: EmergencyCase) => {
    try {
      await assignDemoEmergency(c._id, selectedDriverId, selectedHospitalId);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await refreshWorkspace();
      setSelectedCaseId(null);
    } catch (err: any) {
      Alert.alert('Assignment Error', err?.message || 'Unable to assign responder.');
    }
  };

  const handleStatusChange = async (id: string, status: EmergencyCase['status'], verified?: boolean) => {
    try {
      await updateEmergencyStatus(id, status, verified);
      await Haptics.selectionAsync();
      await refreshWorkspace();
    } catch (err: any) {
      Alert.alert('Update Error', err?.message || 'Unable to update status.');
    }
  };

  const handleComputeDriverRoute = async (c: EmergencyCase) => {
    if (!activeDriver) return;
    const pickupLat = c.location.coordinates[1];
    const pickupLng = c.location.coordinates[0];
    const route = await getRoadRoute(
      [activeDriver.location.latitude, activeDriver.location.longitude],
      [pickupLat, pickupLng],
    );
    setDriverRoute(route);
  };

  const mapMarkers: MapMarkerPin[] = [
    ...workspace.hospitals.map((h) => ({
      id: h._id,
      lat: h.location.coordinates[1],
      lng: h.location.coordinates[0],
      title: `${h.name} (${h.availableBeds}/${h.capacity} beds)`,
      color: COLORS.teal600,
      letter: 'H',
    })),
    ...workspace.drivers.map((d) => ({
      id: d._id,
      lat: d.location.latitude,
      lng: d.location.longitude,
      title: `${d.name} (${d.availabilityStatus})`,
      color: COLORS.sky600,
      letter: 'D',
    })),
    ...workspace.reports
      .filter((r) => r.status !== 'COMPLETED' && r.status !== 'CANCELLED')
      .map((r) => ({
        id: r._id,
        lat: r.location.coordinates[1],
        lng: r.location.coordinates[0],
        title: `${r.emergencyType} (${r.severity})`,
        color: COLORS.red600,
        letter: 'E',
      })),
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.rowBetween}>
        <Text style={styles.title}>Responder Workspace</Text>
        <TouchableOpacity onPress={() => setShowSettings((s) => !s)}>
          <Text style={styles.linkText}>⚙ Backend / Auth</Text>
        </TouchableOpacity>
      </View>

      {/* Role Switcher */}
      <View style={styles.segmentRow}>
        <TouchableOpacity
          style={[styles.segBtn, role === 'dispatcher' && styles.segBtnActive]}
          onPress={() => setRole('dispatcher')}
        >
          <Text style={[styles.segTxt, role === 'dispatcher' && styles.segTxtActive]}>
            Dispatcher ({pendingCount} pending)
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segBtn, role === 'driver' && styles.segBtnActive]}
          onPress={() => setRole('driver')}
        >
          <Text style={[styles.segTxt, role === 'driver' && styles.segTxtActive]}>
            Driver ({activeDriver?.name || 'Demo'})
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.noticeBanner}>
        <Text style={styles.noticeTxt}>
          {backendConfig.mode === 'live_backend'
            ? `Connected to Live Backend: ${backendConfig.baseUrl}${liveSession ? ` · Signed in as ${liveSession.name} (${liveSession.role})` : ''}`
            : 'Demo Responder Workspace · Local storage inbox synced with Emergency Triage'}
        </Text>
      </View>

      {showSettings && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Backend & Role Authentication</Text>
          <TextInput
            style={styles.input}
            value={serverUrl}
            onChangeText={setServerUrl}
            placeholder="Express API URL (e.g., http://192.168.1.10:8080)"
            autoCapitalize="none"
          />
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
            <TouchableOpacity
              style={[styles.smallBtn, { flex: 1 }]}
              onPress={() => updateBackendConfig({ baseUrl: serverUrl.trim(), mode: serverUrl.trim() ? 'live_backend' : 'demo' })}
            >
              <Text style={styles.smallBtnTxt}>Save Live URL</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.smallBtn, { flex: 1, backgroundColor: COLORS.slate200 }]}
              onPress={() => {
                setServerUrl('');
                updateBackendConfig({ baseUrl: '', mode: 'demo' });
              }}
            >
              <Text style={[styles.smallBtnTxt, { color: COLORS.navy900 }]}>Use Demo Mode</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={styles.input}
            value={loginEmail}
            onChangeText={setLoginEmail}
            placeholder="Staff email for JWT login"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            value={loginPass}
            onChangeText={setLoginPass}
            placeholder="Password"
            secureTextEntry
          />
          <TouchableOpacity
            style={styles.tealBtn}
            onPress={async () => {
              if (!serverUrl.trim()) {
                Alert.alert('Backend URL Required', 'Enter your Express backend URL first.');
                return;
              }
              try {
                const res = await loginBackendRole(serverUrl.trim(), loginEmail.trim(), loginPass);
                setLiveSession({ name: res.name, role: res.role });
                Alert.alert('Authenticated', `Signed in as ${res.name} (${res.role}).`);
              } catch (err: any) {
                Alert.alert('Auth Error', err?.message || 'Unable to sign in.');
              }
            }}
          >
            <Text style={styles.tealBtnTxt}>Sign In to Live Backend (JWT)</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Map View */}
      <OsmMapView
        centerLat={24.58}
        centerLng={73.713}
        zoom={13}
        height={210}
        isConnected={isConnected}
        markers={mapMarkers}
        polyline={role === 'driver' ? driverRoute?.path : undefined}
      />

      {role === 'dispatcher' ? (
        <>
          {/* KPI Strip */}
          <View style={styles.kpiRow}>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiVal}>{workspace.reports.length}</Text>
              <Text style={styles.kpiLbl}>Total Cases</Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiVal}>{availableDrivers.length}/{workspace.drivers.length}</Text>
              <Text style={styles.kpiLbl}>Drivers Free</Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiVal}>{openHospitals.length}</Text>
              <Text style={styles.kpiLbl}>Open Hospitals</Text>
            </View>
          </View>

          <View style={[styles.rowBetween, { marginTop: 12, marginBottom: 8 }]}>
            <Text style={styles.sectionTitle}>Submitted Emergency Requests</Text>
            <TouchableOpacity
              onPress={async () => {
                await resetWorkspaceDemoState();
                await refreshWorkspace();
              }}
            >
              <Text style={styles.linkText}>Reset Demo</Text>
            </TouchableOpacity>
          </View>

          {workspace.reports.map((c) => {
            const expanded = selectedCaseId === c._id;
            return (
              <TouchableOpacity
                key={c._id}
                style={styles.caseCard}
                activeOpacity={0.9}
                onPress={() => setSelectedCaseId(expanded ? null : c._id)}
              >
                <View style={styles.rowBetween}>
                  <Text style={styles.caseTitle}>{c.emergencyType} · {c.severity.toUpperCase()}</Text>
                  <StatusBadge
                    label={c.status}
                    tone={c.status === 'PENDING' ? 'red' : c.status === 'COMPLETED' ? 'teal' : 'sky'}
                  />
                </View>
                <Text style={styles.caseAddr}>{c.location.address} · 📞 {c.phone}</Text>
                <Text style={styles.caseDesc}>{c.description}</Text>
                {c.symptoms && c.symptoms.length > 0 && (
                  <Text style={styles.caseMeta}>Symptoms: {c.symptoms.join(', ')}</Text>
                )}
                <Text style={styles.caseMeta}>
                  GPS: {c.location.coordinates[1].toFixed(4)}, {c.location.coordinates[0].toFixed(4)}
                  {c.verifiedByDispatcher ? ' · ✓ Verified by Dispatcher' : ' · Pending verification'}
                </Text>

                {c.assignment?.driverId && (
                  <Text style={styles.assignedLine}>
                    Assigned: {c.assignment.driverId.name} → {c.assignment.hospitalId?.name || 'Pending Hospital'}
                  </Text>
                )}

                {expanded && (
                  <View style={styles.expandBox}>
                    {c.sbar && (
                      <Text style={styles.sbarTxt}>
                        SBAR: {c.sbar.situation} {c.sbar.recommendation}
                      </Text>
                    )}

                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        style={styles.smallBtn}
                        onPress={() => handleStatusChange(c._id, c.status, true)}
                      >
                        <Text style={styles.smallBtnTxt}>✓ Verify Report</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.smallBtn, { backgroundColor: COLORS.emerald600 }]}
                        onPress={() => handleStatusChange(c._id, 'COMPLETED', true)}
                      >
                        <Text style={styles.smallBtnTxt}>Mark Completed</Text>
                      </TouchableOpacity>
                    </View>

                    {c.status === 'PENDING' && availableDrivers.length > 0 && openHospitals.length > 0 && (
                      <View style={{ marginTop: 10 }}>
                        <Text style={styles.assignLabel}>Assign Driver & Receiving Hospital:</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginVertical: 4 }}>
                          {availableDrivers.map((d) => (
                            <TouchableOpacity
                              key={d._id}
                              style={[styles.pickChip, selectedDriverId === d._id && styles.pickChipActive]}
                              onPress={() => setSelectedDriverId(d._id)}
                            >
                              <Text style={[styles.pickTxt, selectedDriverId === d._id && { color: COLORS.white }]}>
                                🚑 {d.name}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginVertical: 4 }}>
                          {openHospitals.map((h) => (
                            <TouchableOpacity
                              key={h._id}
                              style={[styles.pickChip, selectedHospitalId === h._id && styles.pickChipActive]}
                              onPress={() => setSelectedHospitalId(h._id)}
                            >
                              <Text style={[styles.pickTxt, selectedHospitalId === h._id && { color: COLORS.white }]}>
                                🏥 {h.name} ({h.availableBeds} beds)
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                        <TouchableOpacity style={[styles.tealBtn, { marginTop: 6 }]} onPress={() => handleAssign(c)}>
                          <Text style={styles.tealBtnTxt}>Dispatch Assigned Responder</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}

          <Text style={[styles.sectionTitle, { marginTop: 14 }]}>Hospital Network Status (Demo Capacity)</Text>
          {workspace.hospitals.map((h) => (
            <View key={h._id} style={styles.hospRow}>
              <Text style={styles.hospName}>{h.name}</Text>
              <Text style={styles.hospMeta}>
                {h.availableBeds}/{h.capacity} beds · {h.capabilities.join(', ')} ({h.capacityFreshness})
              </Text>
            </View>
          ))}
        </>
      ) : (
        /* Driver Interface (Module I) */
        <View style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>Driver Assignment & Pickup Navigation</Text>
          {!assignedDriverCase ? (
            <View style={styles.card}>
              <Text style={styles.caseDesc}>No pending or assigned emergency pickups right now.</Text>
            </View>
          ) : (
            <View style={styles.caseCard}>
              <View style={styles.rowBetween}>
                <Text style={styles.caseTitle}>{assignedDriverCase.emergencyType} · {assignedDriverCase.severity.toUpperCase()}</Text>
                <StatusBadge label={assignedDriverCase.status} tone="red" />
              </View>
              <Text style={styles.caseAddr}>Pickup: {assignedDriverCase.location.address}</Text>
              <Text style={styles.caseDesc}>{assignedDriverCase.description}</Text>
              <Text style={styles.caseMeta}>
                Hospital Destination: {assignedDriverCase.assignment?.hospitalId?.name || 'Aravali General Hospital (nearest)'}
              </Text>

              <View style={[styles.actionRow, { marginTop: 10 }]}>
                <TouchableOpacity
                  style={styles.smallBtn}
                  onPress={() => handleComputeDriverRoute(assignedDriverCase)}
                >
                  <Text style={styles.smallBtnTxt}>🗺️ Load Pickup Route</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: COLORS.navy700 }]}
                  onPress={() => Linking.openURL(`tel:${assignedDriverCase.phone}`)}
                >
                  <Text style={styles.smallBtnTxt}>📞 Call {assignedDriverCase.phone}</Text>
                </TouchableOpacity>
              </View>

              {driverRoute && (
                <View style={styles.routeBox}>
                  <Text style={styles.routeHead}>
                    {driverRoute.distanceKm} km · ETA ~{driverRoute.durationMinutes} min
                  </Text>
                  <Text style={styles.routeSrc}>{driverRoute.source}</Text>
                  {driverRoute.steps.slice(0, 5).map((st, idx) => (
                    <Text key={idx} style={styles.routeStep}>
                      {idx + 1}. {st}
                    </Text>
                  ))}
                </View>
              )}

              <View style={[styles.actionRow, { marginTop: 10 }]}>
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: COLORS.sky600 }]}
                  onPress={() => handleStatusChange(assignedDriverCase._id, 'EN_ROUTE_TO_PATIENT')}
                >
                  <Text style={styles.smallBtnTxt}>En Route</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: COLORS.amber600 }]}
                  onPress={() => handleStatusChange(assignedDriverCase._id, 'PATIENT_ONBOARD')}
                >
                  <Text style={styles.smallBtnTxt}>Patient Onboard</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: COLORS.emerald600 }]}
                  onPress={() => handleStatusChange(assignedDriverCase._id, 'COMPLETED')}
                >
                  <Text style={styles.smallBtnTxt}>Arrived / Done</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.slate50 },
  content: { padding: SPACING.md, paddingBottom: 34 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.navy900 },
  linkText: { color: COLORS.teal700, fontWeight: '700', fontSize: 13 },
  segmentRow: { flexDirection: 'row', backgroundColor: COLORS.slate200, borderRadius: RADII.sm, padding: 3, marginVertical: 10 },
  segBtn: { flex: 1, paddingVertical: 9, borderRadius: RADII.sm - 2, alignItems: 'center' },
  segBtnActive: { backgroundColor: COLORS.navy900 },
  segTxt: { fontSize: 12.5, fontWeight: '700', color: COLORS.slate700 },
  segTxtActive: { color: COLORS.white },
  noticeBanner: { backgroundColor: COLORS.amber50, borderWidth: 1, borderColor: COLORS.amber600, borderRadius: RADII.sm, padding: 9, marginBottom: 10 },
  noticeTxt: { fontSize: 11.5, fontWeight: '600', color: COLORS.slate900 },
  card: { backgroundColor: COLORS.white, borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.slate200, padding: 12, marginBottom: 12 },
  input: { backgroundColor: COLORS.slate50, borderWidth: 1, borderColor: COLORS.slate300, borderRadius: RADII.sm, padding: 9, fontSize: 13.5, marginBottom: 8 },
  kpiRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  kpiBox: { flex: 1, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.slate200, borderRadius: RADII.sm, padding: 10, alignItems: 'center' },
  kpiVal: { fontSize: 18, fontWeight: '800', color: COLORS.navy900 },
  kpiLbl: { fontSize: 11, color: COLORS.slate500, marginTop: 2 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy900, marginBottom: 8 },
  caseCard: { backgroundColor: COLORS.white, borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.slate200, padding: 12, marginBottom: 10 },
  caseTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.navy900, flex: 1 },
  caseAddr: { fontSize: 12.5, fontWeight: '700', color: COLORS.slate700, marginTop: 4 },
  caseDesc: { fontSize: 13, color: COLORS.slate700, marginTop: 4 },
  caseMeta: { fontSize: 11.5, color: COLORS.slate500, marginTop: 4 },
  assignedLine: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal700, marginTop: 6 },
  expandBox: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.slate200 },
  sbarTxt: { fontSize: 12, color: COLORS.navy800, backgroundColor: COLORS.slate100, padding: 8, borderRadius: RADII.sm, marginBottom: 8 },
  actionRow: { flexDirection: 'row', gap: 8 },
  smallBtn: { flex: 1, backgroundColor: COLORS.navy900, borderRadius: RADII.sm, paddingVertical: 9, alignItems: 'center' },
  smallBtnTxt: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  assignLabel: { fontSize: 12, fontWeight: '700', color: COLORS.navy900, marginBottom: 4 },
  pickChip: { backgroundColor: COLORS.slate100, borderRadius: RADII.pill, paddingHorizontal: 10, paddingVertical: 6 },
  pickChipActive: { backgroundColor: COLORS.teal600 },
  pickTxt: { fontSize: 11.5, fontWeight: '700', color: COLORS.slate700 },
  tealBtn: { backgroundColor: COLORS.teal600, borderRadius: RADII.sm, paddingVertical: 10, alignItems: 'center' },
  tealBtnTxt: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  hospRow: { backgroundColor: COLORS.white, borderRadius: RADII.sm, borderWidth: 1, borderColor: COLORS.slate200, padding: 10, marginBottom: 6 },
  hospName: { fontSize: 13.5, fontWeight: '800', color: COLORS.navy900 },
  hospMeta: { fontSize: 12, color: COLORS.slate500, marginTop: 2 },
  routeBox: { backgroundColor: COLORS.navy900, borderRadius: RADII.sm, padding: 10, marginTop: 10 },
  routeHead: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
  routeSrc: { color: COLORS.teal500, fontSize: 11, marginBottom: 6 },
  routeStep: { color: COLORS.slate200, fontSize: 12, marginBottom: 3 },
});
