import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { captureHardwareTelemetry } from '../services/deviceTelemetry';
import {
  SUPPORTED_ON_DEVICE_MODELS,
  deleteDownloadedModel,
  downloadModelToDevice,
  extractEmergencyWithOnDeviceAI,
  isLlamaNativeRuntimeAvailable,
  isModelDownloaded,
  loadOnDeviceModel,
  unloadOnDeviceModel,
} from '../services/onDeviceAI';
import { StatusBadge } from '../components/StatusBadge';
import type { AIModelSpec, HardwareTelemetrySnapshot } from '../types';
import { COLORS, RADII, SPACING } from '../theme/theme';

export function OnDeviceAILabScreen() {
  const { aiMetrics, refreshAIMetrics } = useApp();
  const [telemetry, setTelemetry] = useState<HardwareTelemetrySnapshot | null>(null);
  const [downloadedMap, setDownloadedMap] = useState<Record<string, { exists: boolean; sizeMb: number }>>({});
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  const [busyModelId, setBusyModelId] = useState<string | null>(null);
  const [benchOutput, setBenchOutput] = useState<string | null>(null);

  const runtimeLinked = isLlamaNativeRuntimeAvailable();

  const refreshState = async () => {
    const snap = await captureHardwareTelemetry();
    setTelemetry(snap);
    const map: Record<string, { exists: boolean; sizeMb: number }> = {};
    for (const m of SUPPORTED_ON_DEVICE_MODELS) {
      map[m.id] = await isModelDownloaded(m);
    }
    setDownloadedMap(map);
    refreshAIMetrics();
  };

  useEffect(() => {
    refreshState();
  }, []);

  const handleDownload = async (spec: AIModelSpec) => {
    setBusyModelId(spec.id);
    try {
      await downloadModelToDevice(spec, (pct) => {
        setProgressMap((p) => ({ ...p, [spec.id]: pct }));
      });
      await refreshState();
      Alert.alert('Model Downloaded', `${spec.name} saved to app-private storage.`);
    } catch (err: any) {
      Alert.alert('Download Error', err?.message || 'Unable to download GGUF model.');
    } finally {
      setBusyModelId(null);
    }
  };

  const handleLoad = async (spec: AIModelSpec) => {
    setBusyModelId(spec.id);
    try {
      const m = await loadOnDeviceModel(spec);
      await refreshState();
      Alert.alert(
        'On-Device Model Loaded',
        `Loaded ${spec.name} in ${m.modelLoadMs} ms via llama.rn (CPU NEON).`,
      );
    } catch (err: any) {
      Alert.alert('Load Failed', err?.message || 'Failed to initialize llama.rn context.');
    } finally {
      setBusyModelId(null);
    }
  };

  const handleRunBenchmark = async () => {
    setBusyModelId('benchmark');
    try {
      const snapBefore = await captureHardwareTelemetry();
      const sample =
        'Bike accident near Surajpole highway, one person unconscious and bleeding from leg.';
      const result = await extractEmergencyWithOnDeviceAI({
        mobileNumber: '9876543210',
        inputMode: 'voice',
        language: 'en',
        transcript: sample,
      });
      const snapAfter = await captureHardwareTelemetry();
      setTelemetry(snapAfter);
      refreshAIMetrics();
      setBenchOutput(
        `Engine Executed: ${result.engineUsed}\n` +
          `Model: ${result.modelId || 'Deterministic Rule Fallback (No GGUF Loaded)'}\n` +
          `Latency: ${result.inferenceLatencyMs} ms` +
          (result.tokensPerSecond ? ` (${result.tokensPerSecond} tok/s)` : '') +
          `\nRAM Avail Before -> After: ${snapBefore.availableRamMb ?? '?'} MB -> ${snapAfter.availableRamMb ?? '?'} MB` +
          `\nExtracted Type: ${result.incidentType} (${result.suggestedUrgency})\n` +
          `Symptoms: ${result.symptoms.join(', ')}\n` +
          `Landmark: ${result.location.rawText || 'None'}`,
      );
    } catch (err: any) {
      Alert.alert('Benchmark Error', err?.message || 'Benchmark failed.');
    } finally {
      setBusyModelId(null);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>On-Device AI & Profiling Lab</Text>
      <Text style={styles.subtitle}>
        Quantized GGUF Small Language Models running locally via llama.rn (llama.cpp JNI) — zero silent cloud fallback.
      </Text>

      <View style={styles.badgeRow}>
        <StatusBadge
          label={runtimeLinked ? 'llama.rn JNI Linked' : 'llama.rn JNI Missing (Needs Native Build)'}
          tone={runtimeLinked ? 'teal' : 'amber'}
        />
        <StatusBadge
          label={aiMetrics.modelLoaded ? `ACTIVE: ${aiMetrics.modelId}` : 'ENGINE: RULE FALLBACK'}
          tone={aiMetrics.modelLoaded ? 'sky' : 'navy'}
        />
      </View>

      {/* Hardware Telemetry Snapshot */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Live Android Hardware Telemetry</Text>
          <TouchableOpacity onPress={refreshState}>
            <Text style={styles.linkText}>↻ Refresh</Text>
          </TouchableOpacity>
        </View>
        {telemetry ? (
          <View style={styles.telemetryGrid}>
            <Text style={styles.tLine}>Device: {telemetry.deviceBrand} {telemetry.deviceModel} ({telemetry.systemVersion})</Text>
            <Text style={styles.tLine}>CPU ABIs: {telemetry.supportedAbis.join(', ') || 'Unknown'}</Text>
            <Text style={styles.tLine}>
              RAM: {telemetry.availableRamMb ?? '?'} MB free / {telemetry.totalRamMb ?? '?'} MB total
              {telemetry.appNativeHeapMb !== null ? ` · Native Heap: ${telemetry.appNativeHeapMb} MB` : ''}
            </Text>
            <Text style={styles.tLine}>
              Battery: {telemetry.batteryLevelPct ?? '?'}%
              {telemetry.batteryTempC !== null ? ` · Temp: ${telemetry.batteryTempC}°C` : ''}
              {telemetry.isCharging !== null ? ` · ${telemetry.isCharging ? 'Charging' : 'On Battery'}` : ''}
            </Text>
            <Text style={styles.tSource}>Source: {telemetry.telemetrySource}</Text>
          </View>
        ) : (
          <ActivityIndicator />
        )}
      </View>

      {/* Profiling Metrics */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Measured Inference & Load Profiling</Text>
        <Text style={styles.tLine}>Model Load Time: {aiMetrics.modelLoadMs !== null ? `${aiMetrics.modelLoadMs} ms` : 'Not loaded yet'}</Text>
        <Text style={styles.tLine}>Last Inference Latency: {aiMetrics.lastInferenceMs !== null ? `${aiMetrics.lastInferenceMs} ms` : 'Run test below'}</Text>
        <Text style={styles.tLine}>Generation Throughput: {aiMetrics.lastTokensPerSec !== null ? `${aiMetrics.lastTokensPerSec} tok/s` : 'N/A (GGUF not loaded)'}</Text>
        <Text style={styles.tLine}>RAM Delta on Load: {aiMetrics.ramDeltaMb !== null ? `~${aiMetrics.ramDeltaMb} MB` : 'Measured on load'}</Text>

        <TouchableOpacity
          style={[styles.primaryBtn, { marginTop: 10 }]}
          onPress={handleRunBenchmark}
          disabled={busyModelId === 'benchmark'}
        >
          <Text style={styles.primaryBtnText}>
            {busyModelId === 'benchmark' ? 'Running On-Device Inference...' : '⚡ Run Live Extraction Benchmark'}
          </Text>
        </TouchableOpacity>

        {benchOutput && (
          <View style={styles.benchBox}>
            <Text style={styles.benchTxt}>{benchOutput}</Text>
          </View>
        )}
      </View>

      {/* Supported Quantized GGUF Models */}
      <Text style={styles.sectionTitle}>Evaluated Quantized GGUF Models (Apache-2.0)</Text>
      {SUPPORTED_ON_DEVICE_MODELS.map((m) => {
        const dl = downloadedMap[m.id];
        const pct = progressMap[m.id];
        const isActive = aiMetrics.modelLoaded && aiMetrics.modelId === m.id;
        return (
          <View key={m.id} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.modelName}>{m.name}</Text>
              <StatusBadge label={m.quantization} tone="teal" />
            </View>
            <Text style={styles.modelMeta}>
              {m.parameterCount} · ~{m.approxSizeMb} MB · Min RAM {m.minRecommendedRamMb} MB · {m.license}
            </Text>
            <Text style={styles.modelDesc}>{m.description}</Text>

            {dl?.exists ? (
              <View style={{ marginTop: 10, gap: 8 }}>
                <Text style={styles.downloadedTxt}>✓ Downloaded on device ({dl.sizeMb} MB)</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {isActive ? (
                    <TouchableOpacity
                      style={[styles.smallBtn, { backgroundColor: COLORS.amber600 }]}
                      onPress={async () => {
                        await unloadOnDeviceModel();
                        await refreshState();
                      }}
                    >
                      <Text style={styles.smallBtnTxt}>Unload Model</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[styles.smallBtn, { backgroundColor: COLORS.teal600 }]}
                      onPress={() => handleLoad(m)}
                      disabled={busyModelId === m.id}
                    >
                      <Text style={styles.smallBtnTxt}>
                        {busyModelId === m.id ? 'Loading...' : 'Load Into RAM'}
                      </Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[styles.smallBtn, { backgroundColor: COLORS.red600 }]}
                    onPress={async () => {
                      await deleteDownloadedModel(m);
                      await refreshState();
                    }}
                  >
                    <Text style={styles.smallBtnTxt}>Delete File</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.smallBtn, { marginTop: 10, backgroundColor: COLORS.navy900 }]}
                onPress={() => handleDownload(m)}
                disabled={busyModelId === m.id}
              >
                <Text style={styles.smallBtnTxt}>
                  {busyModelId === m.id
                    ? `Downloading... ${pct ?? 0}%`
                    : `⬇ Download GGUF (~${m.approxSizeMb} MB)`}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.slate50 },
  content: { padding: SPACING.md, paddingBottom: 36 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.navy900 },
  subtitle: { fontSize: 12.5, color: COLORS.slate500, marginTop: 3, marginBottom: 10, lineHeight: 18 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  card: { backgroundColor: COLORS.white, borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.slate200, padding: 13, marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.navy900, marginBottom: 6 },
  linkText: { color: COLORS.teal700, fontWeight: '700', fontSize: 13 },
  telemetryGrid: { gap: 4 },
  tLine: { fontSize: 12.5, color: COLORS.slate700, lineHeight: 18 },
  tSource: { fontSize: 11, color: COLORS.teal700, fontWeight: '700', marginTop: 4 },
  primaryBtn: { backgroundColor: COLORS.navy900, borderRadius: RADII.sm, paddingVertical: 12, alignItems: 'center' },
  primaryBtnText: { color: COLORS.white, fontWeight: '800', fontSize: 13.5 },
  benchBox: { backgroundColor: COLORS.navy900, borderRadius: RADII.sm, padding: 10, marginTop: 10 },
  benchTxt: { color: COLORS.teal100, fontSize: 12, lineHeight: 18 },
  modelName: { fontSize: 14.5, fontWeight: '800', color: COLORS.navy900, flex: 1 },
  modelMeta: { fontSize: 12, fontWeight: '700', color: COLORS.teal700, marginTop: 4 },
  modelDesc: { fontSize: 12.5, color: COLORS.slate700, marginTop: 4, lineHeight: 18 },
  downloadedTxt: { fontSize: 12.5, fontWeight: '700', color: COLORS.emerald600 },
  smallBtn: { flex: 1, borderRadius: RADII.sm, paddingVertical: 10, alignItems: 'center' },
  smallBtnTxt: { color: COLORS.white, fontWeight: '700', fontSize: 12.5 },
});
