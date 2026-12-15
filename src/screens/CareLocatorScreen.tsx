import React, { useEffect, useMemo, useState } from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useApp } from '../context/AppContext';
import {
  CARE_FACILITIES,
  DEFAULT_UDAIPUR_GPS,
  MEDICINE_CATALOG,
  normalizeMedicineQuery,
  parseMedicinesFromText,
} from '../data/hospitalsAndPharmacies';
import { getRoadRoute, haversineDistanceKm, type RoadRouteResult } from '../services/roadRouting';
import { OsmMapView, type MapMarkerPin } from '../components/OsmMapView';
import { StatusBadge } from '../components/StatusBadge';
import { COLORS, RADII, SPACING } from '../theme/theme';

export function CareLocatorScreen() {
  const { lang, isConnected, setActiveTab, setSelectedHospitalForIndoor } = useApp();
  const [subMode, setSubMode] = useState<'hospitals' | 'medicines' | 'camera_rx'>('hospitals');
  const [query, setQuery] = useState('');
  const [userPos, setUserPos] = useState({
    latitude: DEFAULT_UDAIPUR_GPS.latitude,
    longitude: DEFAULT_UDAIPUR_GPS.longitude,
  });
  const [selectedRoute, setSelectedRoute] = useState<{ facilityName: string; route: RoadRouteResult } | null>(null);
  const [cameraPerm, requestCameraPerm] = useCameraPermissions();
  const [rxCapturedUri, setRxCapturedUri] = useState<string | null>(null);
  const [rxManualNote, setRxManualNote] = useState('Paracetamol 650mg, ORS');
  const cameraRef = React.useRef<CameraView | null>(null);

  useEffect(() => {
    Location.getForegroundPermissionsAsync().then(async (p) => {
      if (p.granted) {
        try {
          const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          setUserPos({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        } catch {
          // keep Udaipur default
        }
      }
    });
  }, []);

  const canonicalMed = useMemo(() => normalizeMedicineQuery(query), [query]);

  const facilities = useMemo(() => {
    const withDist = CARE_FACILITIES.map((f) => ({
      ...f,
      liveDistKm: +haversineDistanceKm(userPos, { latitude: f.lat, longitude: f.lng }).toFixed(2),
    })).sort((a, b) => a.liveDistKm - b.liveDistKm);

    if (subMode === 'hospitals') {
      return withDist.filter((f) => f.isHospital);
    }
    if (!canonicalMed) return withDist;
    return withDist.filter((f) =>
      Object.keys(f.inventory).some((k) => k.toLowerCase().includes(canonicalMed.toLowerCase())),
    );
  }, [subMode, canonicalMed, userPos]);

  const parsedRxMeds = useMemo(() => parseMedicinesFromText(rxManualNote), [rxManualNote]);

  const handleDirections = async (facility: (typeof facilities)[number]) => {
    const route = await getRoadRoute([userPos.latitude, userPos.longitude], [facility.lat, facility.lng]);
    setSelectedRoute({
      facilityName: lang === 'hi' ? facility.name_hi : facility.name_en,
      route,
    });
  };

  const markers: MapMarkerPin[] = [
    {
      id: 'you',
      lat: userPos.latitude,
      lng: userPos.longitude,
      title: 'Your Location',
      color: COLORS.sky600,
      letter: 'U',
    },
    ...facilities.map((f) => ({
      id: String(f.id),
      lat: f.lat,
      lng: f.lng,
      title: lang === 'hi' ? f.name_hi : f.name_en,
      color: f.isHospital ? COLORS.red600 : COLORS.teal600,
      letter: f.isHospital ? 'H' : 'M',
    })),
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{lang === 'hi' ? 'अस्पताल और दवाई खोजें' : 'Hospital & Medicine Locator'}</Text>

      <View style={styles.segmentRow}>
        {(['hospitals', 'medicines', 'camera_rx'] as const).map((m) => (
          <TouchableOpacity
            key={m}
            onPress={() => setSubMode(m)}
            style={[styles.segBtn, subMode === m && styles.segBtnActive]}
          >
            <Text style={[styles.segTxt, subMode === m && styles.segTxtActive]}>
              {m === 'hospitals' ? 'Hospitals' : m === 'medicines' ? 'Medicines' : 'Rx Camera'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {subMode === 'medicines' && (
        <View style={styles.card}>
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            placeholder="Search medicine (e.g., Insulin, Paracetamol, ORS)"
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <TouchableOpacity style={styles.chip} onPress={() => setQuery('')}>
              <Text style={styles.chipText}>All (7)</Text>
            </TouchableOpacity>
            {MEDICINE_CATALOG.slice(0, 6).map((m) => (
              <TouchableOpacity
                key={m.canonical}
                style={[styles.chip, canonicalMed.toLowerCase() === m.canonical.toLowerCase() && styles.chipActive]}
                onPress={() => setQuery(m.canonical)}
              >
                <Text style={[styles.chipText, canonicalMed.toLowerCase() === m.canonical.toLowerCase() && { color: COLORS.white }]}>
                  {m.icon} {m.canonical}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Text style={styles.honestNote}>
            Sample Udaipur catalog only. Stock & prices are not dynamically invented; call store to verify live availability.
          </Text>
        </View>
      )}

      {subMode === 'camera_rx' && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Prescription Document Capture (Camera Hardware)</Text>
          {!cameraPerm?.granted ? (
            <TouchableOpacity style={styles.tealBtn} onPress={requestCameraPerm}>
              <Text style={styles.tealBtnText}>Grant Camera Permission for Rx Capture</Text>
            </TouchableOpacity>
          ) : (
            <View>
              <CameraView ref={cameraRef} style={styles.cameraBox} facing="back" />
              <TouchableOpacity
                style={[styles.tealBtn, { marginTop: 10 }]}
                onPress={async () => {
                  const pic = await cameraRef.current?.takePictureAsync();
                  if (pic?.uri) setRxCapturedUri(pic.uri);
                }}
              >
                <Text style={styles.tealBtnText}>📸 Capture Prescription Photo</Text>
              </TouchableOpacity>
              {rxCapturedUri && (
                <Text style={styles.capturedHint}>Captured image saved locally: {rxCapturedUri.split('/').pop()}</Text>
              )}
            </View>
          )}
          <Text style={[styles.honestNote, { marginTop: 10 }]}>
            Camera hardware captures the physical prescription image. Local alias matcher below extracts recognized catalog names from typed/reviewed notes (on-device vision OCR is future work).
          </Text>
          <TextInput
            style={[styles.input, { marginTop: 8 }]}
            value={rxManualNote}
            onChangeText={setRxManualNote}
            placeholder="Enter medicines shown on slip..."
          />
          <Text style={styles.parsedLine}>
            Matched Catalog Items: {parsedRxMeds.map((m) => m.name).join(', ') || 'None'}
          </Text>
        </View>
      )}

      {subMode !== 'camera_rx' && (
        <>
          <OsmMapView
            centerLat={userPos.latitude}
            centerLng={userPos.longitude}
            zoom={13}
            height={210}
            isConnected={isConnected}
            markers={markers}
            polyline={selectedRoute?.route.path}
          />

          {selectedRoute && (
            <View style={styles.routeCard}>
              <Text style={styles.routeTitle}>
                Route to {selectedRoute.facilityName} · {selectedRoute.route.distanceKm} km (~{selectedRoute.route.durationMinutes} min)
              </Text>
              <Text style={styles.routeSource}>{selectedRoute.route.source}</Text>
              {selectedRoute.route.steps.slice(0, 4).map((s, i) => (
                <Text key={i} style={styles.routeStep}>
                  {i + 1}. {s}
                </Text>
              ))}
            </View>
          )}

          <View style={{ marginTop: 12, gap: 10 }}>
            {facilities.map((f) => {
              const medMatch = canonicalMed
                ? Object.entries(f.inventory).find(([k]) =>
                    k.toLowerCase().includes(canonicalMed.toLowerCase()),
                  )
                : null;
              return (
                <View key={f.id} style={styles.facilityCard}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.facilityName}>{lang === 'hi' ? f.name_hi : f.name_en}</Text>
                    <StatusBadge label={`${f.liveDistKm} km`} tone="sky" />
                  </View>
                  <Text style={styles.facilityAddr}>{lang === 'hi' ? f.address_hi : f.address_en}</Text>
                  <Text style={styles.facilityMeta}>
                    {lang === 'hi' ? f.hours_hi : f.hours_en} · ★ {f.rating}
                  </Text>

                  {f.isHospital && (
                    <View style={{ marginTop: 6 }}>
                      <StatusBadge
                        label={
                          isConnected
                            ? `${f.availableBeds}/${f.totalCapacity} beds (${f.capacityStatusLabel})`
                            : 'Offline · Hospital bed capacity unverified'
                        }
                        tone={isConnected ? 'amber' : 'red'}
                      />
                    </View>
                  )}

                  {medMatch && (
                    <View style={styles.medMatchBox}>
                      <Text style={styles.medMatchText}>
                        {medMatch[0]}: {medMatch[1].stock} units · {medMatch[1].price} ({medMatch[1].verifiedLabel})
                      </Text>
                    </View>
                  )}

                  <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => handleDirections(f)}>
                      <Text style={styles.actionBtnText}>🗺️ Directions</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => Linking.openURL(`tel:${f.phone}`)}
                    >
                      <Text style={styles.actionBtnText}>📞 Call</Text>
                    </TouchableOpacity>
                    {f.hospitalKey && (
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: COLORS.teal600, borderColor: COLORS.teal600 }]}
                        onPress={() => {
                          setSelectedHospitalForIndoor(f.hospitalKey!);
                          setActiveTab('indoor');
                        }}
                      >
                        <Text style={[styles.actionBtnText, { color: COLORS.white }]}>🏥 Indoor Map</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.slate50 },
  content: { padding: SPACING.md, paddingBottom: 34 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.navy900, marginBottom: 10 },
  segmentRow: { flexDirection: 'row', backgroundColor: COLORS.slate200, borderRadius: RADII.sm, padding: 3, marginBottom: 12 },
  segBtn: { flex: 1, paddingVertical: 9, borderRadius: RADII.sm - 2, alignItems: 'center' },
  segBtnActive: { backgroundColor: COLORS.navy900 },
  segTxt: { fontSize: 13, fontWeight: '700', color: COLORS.slate700 },
  segTxtActive: { color: COLORS.white },
  card: { backgroundColor: COLORS.white, borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.slate200, padding: 12, marginBottom: 12 },
  input: { backgroundColor: COLORS.slate50, borderWidth: 1, borderColor: COLORS.slate300, borderRadius: RADII.sm, padding: 10, fontSize: 14, marginBottom: 10 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADII.pill, backgroundColor: COLORS.slate100, borderWidth: 1, borderColor: COLORS.slate300 },
  chipActive: { backgroundColor: COLORS.teal600, borderColor: COLORS.teal600 },
  chipText: { fontSize: 12.5, fontWeight: '700', color: COLORS.slate700 },
  honestNote: { fontSize: 11.5, color: COLORS.slate500, marginTop: 8, lineHeight: 16 },
  sectionTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.navy900, marginBottom: 8 },
  cameraBox: { height: 220, borderRadius: RADII.md, overflow: 'hidden' },
  tealBtn: { backgroundColor: COLORS.teal600, borderRadius: RADII.sm, paddingVertical: 12, alignItems: 'center' },
  tealBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13.5 },
  capturedHint: { fontSize: 12, color: COLORS.emerald600, fontWeight: '700', marginTop: 8 },
  parsedLine: { fontSize: 13, fontWeight: '700', color: COLORS.navy900 },
  routeCard: { backgroundColor: COLORS.navy900, borderRadius: RADII.md, padding: 12, marginTop: 10 },
  routeTitle: { color: COLORS.white, fontWeight: '800', fontSize: 13.5 },
  routeSource: { color: COLORS.teal500, fontSize: 11.5, marginTop: 2, marginBottom: 6 },
  routeStep: { color: COLORS.slate200, fontSize: 12, marginBottom: 3 },
  facilityCard: { backgroundColor: COLORS.white, borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.slate200, padding: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  facilityName: { fontSize: 15, fontWeight: '800', color: COLORS.navy900, flex: 1 },
  facilityAddr: { fontSize: 12.5, color: COLORS.slate700, marginTop: 4 },
  facilityMeta: { fontSize: 12, color: COLORS.slate500, marginTop: 3 },
  medMatchBox: { backgroundColor: COLORS.teal50, borderRadius: RADII.sm, padding: 8, marginTop: 8 },
  medMatchText: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal700 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  actionBtn: { flex: 1, borderWidth: 1, borderColor: COLORS.slate300, borderRadius: RADII.sm, paddingVertical: 9, alignItems: 'center' },
  actionBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.navy900 },
});
