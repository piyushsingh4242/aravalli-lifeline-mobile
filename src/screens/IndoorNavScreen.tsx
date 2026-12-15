import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { INDOOR_HOSPITALS, type HospitalWingKey } from '../data/indoorHospitalConfigs';
import { computeIndoorRoute } from '../services/indoorPathfinder';
import { IndoorFloorplanSvg } from '../components/IndoorFloorplanSvg';
import { COLORS, RADII, SPACING } from '../theme/theme';

export function IndoorNavScreen() {
  const { lang, selectedHospitalForIndoor, setSelectedHospitalForIndoor } = useApp();
  const [startRoom, setStartRoom] = useState(INDOOR_HOSPITALS[selectedHospitalForIndoor].defaultStart);
  const [endRoom, setEndRoom] = useState(INDOOR_HOSPITALS[selectedHospitalForIndoor].defaultEnd);
  const [zoomScale, setZoomScale] = useState(1.0);

  const hospital = INDOOR_HOSPITALS[selectedHospitalForIndoor];

  useEffect(() => {
    setStartRoom(hospital.defaultStart);
    setEndRoom(hospital.defaultEnd);
  }, [selectedHospitalForIndoor]);

  const destinations = useMemo(
    () => Object.entries(hospital.nodes).filter(([, n]) => Boolean(n.box)),
    [hospital],
  );

  const route = useMemo(
    () => computeIndoorRoute(selectedHospitalForIndoor, startRoom, endRoom, lang),
    [selectedHospitalForIndoor, startRoom, endRoom, lang],
  );

  const handleReadRoute = () => {
    Haptics.selectionAsync();
    Speech.stop();
    Speech.speak(route.spokenRoute, {
      language: lang === 'hi' ? 'hi-IN' : 'en-IN',
      rate: 0.94,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{lang === 'hi' ? 'अस्पताल इंडोर नेविगेशन' : 'Indoor Hospital Navigation'}</Text>
      <Text style={styles.subtitle}>{lang === 'hi' ? hospital.floorLabel_hi : hospital.floorLabel_en}</Text>

      {/* Wing / Hospital Selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 12 }}>
        {(Object.keys(INDOOR_HOSPITALS) as HospitalWingKey[]).map((k) => {
          const h = INDOOR_HOSPITALS[k];
          const active = k === selectedHospitalForIndoor;
          return (
            <TouchableOpacity
              key={k}
              onPress={() => setSelectedHospitalForIndoor(k)}
              style={[styles.wingCard, active && styles.wingCardActive]}
            >
              <Text style={[styles.wingTitle, active && { color: COLORS.white }]}>
                {lang === 'hi' ? h.name_hi : h.name_en}
              </Text>
              <Text style={[styles.wingSub, active && { color: COLORS.teal100 }]}>
                {lang === 'hi' ? h.sub_hi : h.sub_en}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Popular One-Tap Presets (includes Main Door -> Ward 13) */}
      <Text style={styles.label}>{lang === 'hi' ? 'लोकप्रिय रास्ते (1-टैप):' : 'Popular Routes (1-Tap):'}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 12 }}>
        {hospital.popularPresets.map((p) => (
          <TouchableOpacity
            key={`${p.start}-${p.end}`}
            style={styles.presetPill}
            onPress={() => {
              setStartRoom(p.start);
              setEndRoom(p.end);
            }}
          >
            <Text style={styles.presetText}>{lang === 'hi' ? p.label_hi : p.label_en}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Point A / Point B Quick Pickers */}
      <View style={styles.card}>
        <Text style={styles.label}>Point A (Start): {lang === 'hi' ? hospital.nodes[route.safeStart]?.hi : hospital.nodes[route.safeStart]?.en}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginBottom: 10 }}>
          {destinations.map(([id, n]) => (
            <TouchableOpacity
              key={`s-${id}`}
              style={[styles.roomChip, route.safeStart === id && styles.roomChipStart]}
              onPress={() => setStartRoom(id)}
            >
              <Text style={[styles.roomChipTxt, route.safeStart === id && { color: COLORS.white }]}>
                {lang === 'hi' ? n.titleHi || n.hi : n.titleEn || n.en}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.label}>Point B (Destination): {lang === 'hi' ? hospital.nodes[route.safeEnd]?.hi : hospital.nodes[route.safeEnd]?.en}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {destinations.map(([id, n]) => (
            <TouchableOpacity
              key={`e-${id}`}
              style={[styles.roomChip, route.safeEnd === id && styles.roomChipEnd]}
              onPress={() => setEndRoom(id)}
            >
              <Text style={[styles.roomChipTxt, route.safeEnd === id && { color: COLORS.white }]}>
                {lang === 'hi' ? n.titleHi || n.hi : n.titleEn || n.en}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Zoom + Floorplan SVG */}
      <View style={styles.zoomBar}>
        <Text style={styles.label}>2D Floorplan (Dijkstra Shortest Path)</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={styles.zoomBtn} onPress={() => setZoomScale((z) => Math.max(0.8, +(z - 0.15).toFixed(2)))}>
            <Text style={styles.zoomTxt}>−</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.zoomBtn} onPress={() => setZoomScale(1.0)}>
            <Text style={styles.zoomTxt}>Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.zoomBtn} onPress={() => setZoomScale((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}>
            <Text style={styles.zoomTxt}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <IndoorFloorplanSvg
        hospitalKey={selectedHospitalForIndoor}
        route={route}
        lang={lang}
        zoomScale={zoomScale}
      />

      {/* Metrics + Read Route Voice */}
      <View style={styles.summaryCard}>
        <View style={styles.metricsRow}>
          <View style={styles.metricBox}>
            <Text style={styles.metricVal}>{route.meters} m ({route.stepsCount} steps)</Text>
            <Text style={styles.metricLbl}>Walking Distance</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={styles.metricVal}>~{route.minutes} min</Text>
            <Text style={styles.metricLbl}>Estimated Time</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.voiceBtn} onPress={handleReadRoute}>
          <Text style={styles.voiceBtnText}>🔊 {lang === 'hi' ? 'रास्ता सुनें (Read Route)' : 'Read Route Aloud'}</Text>
        </TouchableOpacity>

        <Text style={[styles.label, { marginTop: 12 }]}>Step-by-Step Directions:</Text>
        {route.directions.map((step, i) => (
          <Text key={i} style={styles.stepRow}>
            {i + 1}. {step}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.slate50 },
  content: { padding: SPACING.md, paddingBottom: 34 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.navy900 },
  subtitle: { fontSize: 12.5, color: COLORS.slate500, marginBottom: 10, marginTop: 2 },
  wingCard: {
    width: 230,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    borderRadius: RADII.md,
    padding: 12,
  },
  wingCardActive: { backgroundColor: COLORS.navy900, borderColor: COLORS.navy900 },
  wingTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.navy900 },
  wingSub: { fontSize: 11.5, color: COLORS.slate500, marginTop: 4 },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.navy900, marginBottom: 6 },
  presetPill: {
    backgroundColor: COLORS.teal50,
    borderWidth: 1,
    borderColor: COLORS.teal600,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  presetText: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal700 },
  card: { backgroundColor: COLORS.white, borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.slate200, padding: 12, marginBottom: 12 },
  roomChip: { backgroundColor: COLORS.slate100, borderRadius: RADII.pill, paddingHorizontal: 10, paddingVertical: 6 },
  roomChipStart: { backgroundColor: COLORS.sky600 },
  roomChipEnd: { backgroundColor: COLORS.red600 },
  roomChipTxt: { fontSize: 12, fontWeight: '700', color: COLORS.slate700 },
  zoomBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  zoomBtn: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.slate300, borderRadius: RADII.sm, paddingHorizontal: 10, paddingVertical: 4 },
  zoomTxt: { fontSize: 12, fontWeight: '700', color: COLORS.navy900 },
  summaryCard: { backgroundColor: COLORS.white, borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.slate200, padding: 14, marginTop: 12 },
  metricsRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  metricBox: { flex: 1, backgroundColor: COLORS.teal50, borderRadius: RADII.sm, padding: 10 },
  metricVal: { fontSize: 15, fontWeight: '800', color: COLORS.teal700 },
  metricLbl: { fontSize: 11.5, color: COLORS.slate500, marginTop: 2 },
  voiceBtn: { backgroundColor: COLORS.navy900, borderRadius: RADII.sm, paddingVertical: 12, alignItems: 'center' },
  voiceBtnText: { color: COLORS.white, fontWeight: '800', fontSize: 13.5 },
  stepRow: { fontSize: 13, color: COLORS.slate700, marginBottom: 5, lineHeight: 19 },
});
