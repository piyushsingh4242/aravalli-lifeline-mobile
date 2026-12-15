import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { SEASONAL_PRESETS } from '../data/drishtiData';
import { evaluateAll15Hazards, type DrishtiSimState } from '../services/drishtiEngine';
import { OsmMapView, type MapMarkerPin } from '../components/OsmMapView';
import { StatusBadge } from '../components/StatusBadge';
import { COLORS, RADII, SPACING } from '../theme/theme';

const BASE_SIM: DrishtiSimState = {
  rainfallShift: 0,
  tempOffset: 0,
  humidityShift: 0,
  windShift: 0,
  aqiMultiplier: 1,
  crowdLevel: 1,
};

export function DrishtiScreen() {
  const { lang, isConnected, backendConfig } = useApp();
  const [sim, setSim] = useState<DrishtiSimState>(BASE_SIM);
  const [activePreset, setActivePreset] = useState('baseline');
  const [liveWeatherMsg, setLiveWeatherMsg] = useState<string | null>(null);

  const result = useMemo(() => evaluateAll15Hazards(sim), [sim]);

  const applyPreset = (id: string) => {
    const p = SEASONAL_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setActivePreset(id);
    setSim({
      rainfallShift: p.rainfallShift,
      tempOffset: p.tempOffset,
      humidityShift: p.humidityShift,
      windShift: p.windShift,
      aqiMultiplier: p.aqiMultiplier,
      crowdLevel: p.crowdLevel,
    });
  };

  const tryLiveProxy = async () => {
    if (backendConfig.mode !== 'live_backend' || !backendConfig.baseUrl.trim()) {
      setLiveWeatherMsg(
        'No live backend configured in Dispatch settings. Displaying transparent simulated scenario data only.',
      );
      return;
    }
    try {
      const url = `${backendConfig.baseUrl.replace(/\/+$/, '')}/api/drishti/heatmap`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setLiveWeatherMsg(`Live Open-Meteo proxy responded (${json?.zones?.length ?? 0} zones).`);
    } catch (err: any) {
      setLiveWeatherMsg(`Live feed unavailable (${err?.message || 'error'}). Showing simulated data.`);
    }
  };

  const markers: MapMarkerPin[] = result.rankedZones.map((z) => ({
    id: z.code,
    lat: z.lat,
    lng: z.lon,
    title: `${z.code} ${z.category} (${z.risk_score}%) [SIMULATED]`,
    color:
      z.severity === 'critical'
        ? COLORS.red600
        : z.severity === 'warning'
          ? COLORS.amber600
          : z.severity === 'moderate'
            ? COLORS.sky600
            : COLORS.teal600,
    letter: String(z.id),
  }));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{lang === 'hi' ? 'अरावली दृष्टि (जोखिम मानचित्र)' : 'Aravalli Drishti Hazard Map'}</Text>
        <StatusBadge label="DEMO · SIMULATED DATA" tone="amber" />
      </View>

      <View style={styles.noticeBox}>
        <Text style={styles.noticeText}>
          All 15 zone hazard scores and supply estimates below are synthetic what-if simulations for planning — NOT a real-time surveillance feed.
        </Text>
      </View>

      {/* Scenario Presets */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 10 }}>
        {SEASONAL_PRESETS.map((p) => (
          <TouchableOpacity
            key={p.id}
            style={[styles.presetBtn, activePreset === p.id && styles.presetBtnActive]}
            onPress={() => applyPreset(p.id)}
          >
            <Text style={[styles.presetTxt, activePreset === p.id && { color: COLORS.white }]}>{p.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* What-If Simulator Controls */}
      <View style={styles.card}>
        <View style={styles.simRow}>
          <Text style={styles.simLabel}>Rainfall Shift: {sim.rainfallShift > 0 ? `+${sim.rainfallShift}%` : `${sim.rainfallShift}%`}</Text>
          <View style={styles.stepBtns}>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setSim((s) => ({ ...s, rainfallShift: Math.max(-90, s.rainfallShift - 20) }))}><Text style={styles.stepTxt}>-20%</Text></TouchableOpacity>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setSim((s) => ({ ...s, rainfallShift: Math.min(150, s.rainfallShift + 20) }))}><Text style={styles.stepTxt}>+20%</Text></TouchableOpacity>
          </View>
        </View>
        <View style={styles.simRow}>
          <Text style={styles.simLabel}>Temp Offset: {sim.tempOffset > 0 ? `+${sim.tempOffset}°C` : `${sim.tempOffset}°C`}</Text>
          <View style={styles.stepBtns}>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setSim((s) => ({ ...s, tempOffset: Math.max(-12, s.tempOffset - 2) }))}><Text style={styles.stepTxt}>-2°C</Text></TouchableOpacity>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setSim((s) => ({ ...s, tempOffset: Math.min(10, s.tempOffset + 2) }))}><Text style={styles.stepTxt}>+2°C</Text></TouchableOpacity>
          </View>
        </View>
        <View style={styles.simRow}>
          <Text style={styles.simLabel}>AQI / Dust Factor: {sim.aqiMultiplier.toFixed(1)}x</Text>
          <View style={styles.stepBtns}>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setSim((s) => ({ ...s, aqiMultiplier: Math.max(0.5, +(s.aqiMultiplier - 0.3).toFixed(1)) }))}><Text style={styles.stepTxt}>-0.3x</Text></TouchableOpacity>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setSim((s) => ({ ...s, aqiMultiplier: Math.min(2.5, +(s.aqiMultiplier + 0.3).toFixed(1)) }))}><Text style={styles.stepTxt}>+0.3x</Text></TouchableOpacity>
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiVal}>{result.criticalCount} critical · {result.warningCount} high</Text>
            <Text style={styles.kpiLbl}>Simulated Escalations</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiVal}>{result.totalDeficitUnits} units</Text>
            <Text style={styles.kpiLbl}>Est. Supply Demand</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.proxyBtn} onPress={tryLiveProxy}>
          <Text style={styles.proxyBtnText}>Check Live Backend Feed Status</Text>
        </TouchableOpacity>
        {liveWeatherMsg && <Text style={styles.proxyNote}>{liveWeatherMsg}</Text>}
      </View>

      <OsmMapView
        centerLat={24.45}
        centerLng={73.55}
        zoom={9}
        height={220}
        isConnected={isConnected}
        markers={markers}
      />

      <Text style={[styles.sectionTitle, { marginTop: 14 }]}>Ranked 15-Zone Priority Queue (Simulated)</Text>
      <View style={{ gap: 8 }}>
        {result.rankedZones.map((z) => (
          <View key={z.code} style={styles.zoneCard}>
            <View style={styles.headerRow}>
              <Text style={styles.zoneTitle}>{z.code} · {z.category}</Text>
              <StatusBadge
                label={`${z.risk_score}%`}
                tone={z.severity === 'critical' ? 'red' : z.severity === 'warning' ? 'amber' : 'teal'}
              />
            </View>
            <Text style={styles.zoneBlock}>{z.block}</Text>
            <Text style={styles.zoneMeta}>{z.trigger_summary}</Text>
            <Text style={styles.zoneAction}>{z.logistics_action}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.slate50 },
  content: { padding: SPACING.md, paddingBottom: 34 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 },
  title: { fontSize: 19, fontWeight: '800', color: COLORS.navy900, flex: 1 },
  noticeBox: { backgroundColor: COLORS.amber50, borderWidth: 1, borderColor: COLORS.amber600, borderRadius: RADII.sm, padding: 10, marginBottom: 10 },
  noticeText: { fontSize: 12, color: COLORS.slate900, fontWeight: '600', lineHeight: 17 },
  presetBtn: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.slate300, borderRadius: RADII.pill, paddingHorizontal: 14, paddingVertical: 8 },
  presetBtnActive: { backgroundColor: COLORS.navy900, borderColor: COLORS.navy900 },
  presetTxt: { fontSize: 12.5, fontWeight: '700', color: COLORS.slate700 },
  card: { backgroundColor: COLORS.white, borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.slate200, padding: 12, marginBottom: 12 },
  simRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  simLabel: { fontSize: 13, fontWeight: '700', color: COLORS.navy900 },
  stepBtns: { flexDirection: 'row', gap: 6 },
  stepBtn: { backgroundColor: COLORS.slate100, borderWidth: 1, borderColor: COLORS.slate300, borderRadius: RADII.sm, paddingHorizontal: 10, paddingVertical: 5 },
  stepTxt: { fontSize: 12, fontWeight: '700', color: COLORS.navy900 },
  kpiRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  kpiBox: { flex: 1, backgroundColor: COLORS.slate100, borderRadius: RADII.sm, padding: 10 },
  kpiVal: { fontSize: 14, fontWeight: '800', color: COLORS.navy900 },
  kpiLbl: { fontSize: 11, color: COLORS.slate500, marginTop: 2 },
  proxyBtn: { marginTop: 10, borderWidth: 1, borderColor: COLORS.teal600, borderRadius: RADII.sm, paddingVertical: 8, alignItems: 'center' },
  proxyBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal700 },
  proxyNote: { fontSize: 11.5, color: COLORS.slate700, marginTop: 6 },
  sectionTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.navy900, marginBottom: 8 },
  zoneCard: { backgroundColor: COLORS.white, borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.slate200, padding: 12 },
  zoneTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy900, flex: 1 },
  zoneBlock: { fontSize: 12.5, fontWeight: '600', color: COLORS.slate700 },
  zoneMeta: { fontSize: 12, color: COLORS.slate500, marginTop: 3 },
  zoneAction: { fontSize: 12, color: COLORS.teal700, fontWeight: '700', marginTop: 4 },
});
