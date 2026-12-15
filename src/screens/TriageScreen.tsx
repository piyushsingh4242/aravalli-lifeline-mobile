import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { useApp } from '../context/AppContext';
import { DEFAULT_UDAIPUR_GPS } from '../data/hospitalsAndPharmacies';
import { OsmMapView } from '../components/OsmMapView';
import { StatusBadge } from '../components/StatusBadge';
import { extractEmergencyWithOnDeviceAI } from '../services/onDeviceAI';
import type { ExtractedEmergencyReport, GpsCoordinate } from '../types';
import { COLORS, RADII, SPACING } from '../theme/theme';

export function TriageScreen() {
  const { lang, t, isConnected, submitReport, aiMetrics, refreshAIMetrics, setActiveTab } = useApp();

  const [mobile, setMobile] = useState('9876543210');
  const [transcript, setTranscript] = useState('');
  const [inputMode, setInputMode] = useState<'voice' | 'text'>('text');
  const [recognizing, setRecognizing] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const [gps, setGps] = useState<GpsCoordinate | undefined>(undefined);
  const [gpsStatus, setGpsStatus] = useState<string>('Requesting GPS permission...');
  const [manualLat, setManualLat] = useState(String(DEFAULT_UDAIPUR_GPS.latitude));
  const [manualLng, setManualLng] = useState(String(DEFAULT_UDAIPUR_GPS.longitude));
  const [manualAddress, setManualAddress] = useState('');
  const [showManualEdit, setShowManualEdit] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<ExtractedEmergencyReport | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  useSpeechRecognitionEvent('start', () => {
    setRecognizing(true);
    setSpeechError(null);
  });
  useSpeechRecognitionEvent('end', () => {
    setRecognizing(false);
  });
  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results?.[0]?.transcript;
    if (text) {
      setTranscript(text);
      setInputMode('voice');
    }
  });
  useSpeechRecognitionEvent('error', (event) => {
    setRecognizing(false);
    setSpeechError(event.message || `Speech recognition error (${event.error})`);
  });

  const captureGpsLocation = async () => {
    setGpsStatus(lang === 'hi' ? 'GPS लोकेशन खोजी जा रही है...' : 'Capturing device GPS...');
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        setGpsStatus('Location permission denied. Use manual pin or coordinates below.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coord: GpsCoordinate = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracyMeters: pos.coords.accuracy ? Math.round(pos.coords.accuracy) : null,
        capturedAt: new Date().toISOString(),
        isManualOverride: false,
      };
      setGps(coord);
      setManualLat(coord.latitude.toFixed(5));
      setManualLng(coord.longitude.toFixed(5));
      setGpsStatus(
        `GPS captured (±${coord.accuracyMeters ?? '?'}m) at ${new Date(coord.capturedAt).toLocaleTimeString()}`,
      );
    } catch (err: any) {
      setGpsStatus(`GPS unavailable (${err?.message || 'sensor error'}). Adjust manually below.`);
    }
  };

  useEffect(() => {
    captureGpsLocation();
  }, []);

  const toggleListening = async () => {
    if (recognizing) {
      ExpoSpeechRecognitionModule.stop();
      return;
    }
    try {
      const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!perm.granted) {
        setSpeechError('Microphone / speech permission denied. Please type your report below.');
        return;
      }
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      ExpoSpeechRecognitionModule.start({
        lang: lang === 'hi' ? 'hi-IN' : 'en-IN',
        interimResults: true,
        continuous: false,
      });
    } catch (err: any) {
      setSpeechError(err?.message || 'Speech recognition unavailable on this device.');
    }
  };

  const applyManualLocation = () => {
    const lat = Number(manualLat);
    const lng = Number(manualLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      Alert.alert('Invalid Coordinates', 'Enter valid latitude (-90..90) and longitude (-180..180).');
      return;
    }
    const coord: GpsCoordinate = {
      latitude: lat,
      longitude: lng,
      accuracyMeters: null,
      capturedAt: new Date().toISOString(),
      isManualOverride: true,
      addressLabel: manualAddress.trim() || undefined,
    };
    setGps(coord);
    setGpsStatus(`Manual location set (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
    setShowManualEdit(false);
  };

  const handleAnalyze = async () => {
    const cleanPhone = mobile.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      Alert.alert('Mobile Required', 'Please enter a valid 10-digit caller mobile number.');
      return;
    }
    if (transcript.trim().length < 5) {
      Alert.alert('Description Required', 'Please speak or type what happened before analyzing.');
      return;
    }
    setAnalyzing(true);
    setSubmitMessage(null);
    try {
      const extracted = await extractEmergencyWithOnDeviceAI({
        mobileNumber: cleanPhone,
        inputMode,
        language: lang,
        transcript: transcript.trim(),
        gpsLocation: gps,
      });
      setReport(extracted);
      refreshAIMetrics();
      await Haptics.selectionAsync();
    } catch (err: any) {
      Alert.alert('Extraction Error', err?.message || 'Unable to process emergency text.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleConfirmSend = async () => {
    if (!report) return;
    setSubmitting(true);
    try {
      const target = await submitReport(report);
      setSubmitMessage(
        target === 'backend'
          ? 'Sent to live dispatcher backend and logged locally.'
          : target === 'demo'
            ? 'Confirmed & sent to Dispatcher / Driver Workspace (local demo inbox).'
            : 'Device offline: Report safely queued and will auto-sync when connectivity returns.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const speakGuidance = () => {
    if (!report) return;
    Speech.stop();
    Speech.speak(report.firstAidSteps.join('. '), {
      language: lang === 'hi' ? 'hi-IN' : 'en-IN',
      rate: 0.95,
    });
  };

  const mapLat = gps?.latitude ?? DEFAULT_UDAIPUR_GPS.latitude;
  const mapLng = gps?.longitude ?? DEFAULT_UDAIPUR_GPS.longitude;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{lang === 'hi' ? 'आपातकालीन AI ट्रायज' : 'AI Voice Emergency Triage'}</Text>
        <StatusBadge
          label={aiMetrics.modelLoaded ? `GGUF: ${aiMetrics.modelId}` : 'LOCAL RULE ENGINE'}
          tone={aiMetrics.modelLoaded ? 'sky' : 'amber'}
        />
      </View>

      {/* Caller Mobile */}
      <View style={styles.card}>
        <Text style={styles.label}>{t('callerMobile')}</Text>
        <TextInput
          style={styles.input}
          value={mobile}
          onChangeText={(v) => setMobile(v.replace(/\D/g, '').slice(0, 10))}
          keyboardType="phone-pad"
          placeholder="9876543210"
          maxLength={10}
        />

        {/* Voice Input */}
        <TouchableOpacity
          onPress={toggleListening}
          style={[styles.micBtn, recognizing && styles.micBtnActive]}
        >
          <Text style={styles.micIcon}>{recognizing ? '⏹' : '🎙️'}</Text>
          <Text style={styles.micLabel}>
            {recognizing ? t('listening') : t('tapToSpeak')}
          </Text>
          <Text style={styles.micSub}>
            {recognizing ? t('stopListening') : `SpeechRecognizer (${lang === 'hi' ? 'hi-IN' : 'en-IN'})`}
          </Text>
        </TouchableOpacity>
        {speechError && <Text style={styles.errorText}>{speechError}</Text>}

        <Text style={[styles.label, { marginTop: 12 }]}>{t('describeEmergency')}</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={transcript}
          onChangeText={(v) => {
            setTranscript(v);
            setInputMode('text');
          }}
          multiline
          placeholder={
            lang === 'hi'
              ? 'जैसे: सूरजपोल के पास बाइक दुर्घटना, एक व्यक्ति घायल है...'
              : 'e.g., Bike collision near Surajpole highway, one person injured and bleeding...'
          }
        />
      </View>

      {/* GPS & Map Card */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.label}>{t('gpsTitle')}</Text>
          <TouchableOpacity onPress={captureGpsLocation}>
            <Text style={styles.linkText}>↻ {t('captureGps')}</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.gpsStatus}>{gpsStatus}</Text>

        <OsmMapView
          centerLat={mapLat}
          centerLng={mapLng}
          zoom={14}
          height={180}
          isConnected={isConnected}
          markers={[
            {
              id: 'caller',
              lat: mapLat,
              lng: mapLng,
              title: gps?.isManualOverride ? 'Manual Caller Pin' : 'Captured GPS Location',
              color: COLORS.red600,
              letter: 'E',
            },
          ]}
          onMapTap={(lat, lng) => {
            setManualLat(lat.toFixed(5));
            setManualLng(lng.toFixed(5));
            setGps({
              latitude: lat,
              longitude: lng,
              accuracyMeters: null,
              capturedAt: new Date().toISOString(),
              isManualOverride: true,
            });
            setGpsStatus(`Map pin moved to ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
          }}
        />

        <TouchableOpacity
          onPress={() => setShowManualEdit((s) => !s)}
          style={styles.secondaryBtn}
        >
          <Text style={styles.secondaryBtnText}>📍 {t('manualAdjust')}</Text>
        </TouchableOpacity>

        {showManualEdit && (
          <View style={styles.manualBox}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={manualLat}
                onChangeText={setManualLat}
                placeholder="Latitude"
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={manualLng}
                onChangeText={setManualLng}
                placeholder="Longitude"
                keyboardType="numeric"
              />
            </View>
            <TextInput
              style={styles.input}
              value={manualAddress}
              onChangeText={setManualAddress}
              placeholder="Landmark / village note (optional)"
            />
            <TouchableOpacity style={styles.tealBtn} onPress={applyManualLocation}>
              <Text style={styles.tealBtnText}>Apply Manual Coordinates</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Run Extraction Button */}
      <TouchableOpacity
        style={[styles.primaryBtn, analyzing && { opacity: 0.7 }]}
        onPress={handleAnalyze}
        disabled={analyzing}
      >
        {analyzing ? (
          <ActivityIndicator color={COLORS.white} />
        ) : (
          <Text style={styles.primaryBtnText}>⚡ {t('extractWithAI')}</Text>
        )}
      </TouchableOpacity>

      {/* Review & Confirm Extracted Emergency Report */}
      {report && (
        <View style={styles.reviewCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.reviewTitle}>Structured Emergency Report</Text>
            <StatusBadge
              label={report.suggestedUrgency}
              tone={report.suggestedUrgency === 'CRITICAL' ? 'red' : 'amber'}
            />
          </View>

          <View style={styles.metaStrip}>
            <Text style={styles.metaText}>
              Engine: {report.engineUsed === 'ON_DEVICE_LLAMA_GGUF' ? `On-Device GGUF (${report.modelId})` : 'Local Rule Fallback (No GGUF Loaded)'}
            </Text>
            <Text style={styles.metaText}>
              Latency: {report.inferenceLatencyMs} ms
              {report.tokensPerSecond ? ` · ${report.tokensPerSecond} tok/s` : ''}
            </Text>
          </View>

          <Text style={styles.fieldLine}>
            <Text style={styles.bold}>Incident Type: </Text>
            {report.incidentType}
          </Text>
          <Text style={styles.fieldLine}>
            <Text style={styles.bold}>Reported Symptoms: </Text>
            {report.symptoms.join(', ')}
          </Text>
          <Text style={styles.fieldLine}>
            <Text style={styles.bold}>Patient Details: </Text>
            {report.patientDetails}
          </Text>
          <Text style={styles.fieldLine}>
            <Text style={styles.bold}>Extracted Landmark: </Text>
            {report.location.rawText || 'Using GPS coordinates'}
          </Text>
          <Text style={styles.fieldLine}>
            <Text style={styles.bold}>SBAR for Dispatcher: </Text>
            {report.sbar.situation} {report.sbar.recommendation}
          </Text>

          <View style={styles.guidanceBox}>
            <View style={styles.rowBetween}>
              <Text style={styles.guidanceTitle}>Safe General First-Aid Guidance</Text>
              <TouchableOpacity onPress={speakGuidance}>
                <Text style={styles.linkText}>🔊 Read Aloud</Text>
              </TouchableOpacity>
            </View>
            {report.firstAidSteps.map((step, i) => (
              <Text key={i} style={styles.guidanceStep}>
                • {step}
              </Text>
            ))}
          </View>

          <Text style={styles.disclaimerText}>{t('disclaimerAi')}</Text>

          <TouchableOpacity
            style={[styles.confirmBtn, submitting && { opacity: 0.7 }]}
            onPress={handleConfirmSend}
            disabled={submitting}
          >
            <Text style={styles.confirmBtnText}>
              {submitting ? 'Sending...' : `✓ ${t('confirmAndSend')}`}
            </Text>
          </TouchableOpacity>

          {submitMessage && (
            <View style={styles.successBanner}>
              <Text style={styles.successText}>{submitMessage}</Text>
              <TouchableOpacity onPress={() => setActiveTab('workspace')}>
                <Text style={[styles.linkText, { marginTop: 6 }]}>Open Dispatcher Workspace →</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.slate50 },
  content: { padding: SPACING.md, paddingBottom: 36 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.navy900, flex: 1 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    padding: 14,
    marginBottom: 14,
  },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.navy900, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.slate50,
    borderWidth: 1,
    borderColor: COLORS.slate300,
    borderRadius: RADII.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.slate900,
    marginBottom: 10,
  },
  textArea: { minHeight: 90, textAlignVertical: 'top' },
  micBtn: {
    backgroundColor: COLORS.teal50,
    borderWidth: 1.5,
    borderColor: COLORS.teal600,
    borderRadius: RADII.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  micBtnActive: { backgroundColor: COLORS.red50, borderColor: COLORS.red600 },
  micIcon: { fontSize: 26, marginBottom: 4 },
  micLabel: { fontSize: 15, fontWeight: '800', color: COLORS.navy900 },
  micSub: { fontSize: 11.5, color: COLORS.slate500, marginTop: 2 },
  errorText: { color: COLORS.red600, fontSize: 12, marginTop: 6, fontWeight: '600' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  linkText: { color: COLORS.teal700, fontWeight: '700', fontSize: 13 },
  gpsStatus: { fontSize: 12.5, color: COLORS.slate700, marginBottom: 10 },
  secondaryBtn: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.slate300,
    borderRadius: RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
  },
  secondaryBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.navy900 },
  manualBox: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.slate200 },
  tealBtn: { backgroundColor: COLORS.teal600, borderRadius: RADII.sm, paddingVertical: 10, alignItems: 'center' },
  tealBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  primaryBtn: {
    backgroundColor: COLORS.navy900,
    borderRadius: RADII.md,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 16,
  },
  primaryBtnText: { color: COLORS.white, fontSize: 15.5, fontWeight: '800' },
  reviewCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: COLORS.teal600,
    padding: 15,
  },
  reviewTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy900 },
  metaStrip: {
    backgroundColor: COLORS.slate100,
    borderRadius: RADII.sm,
    padding: 8,
    marginVertical: 10,
  },
  metaText: { fontSize: 11.5, fontWeight: '700', color: COLORS.navy800 },
  fieldLine: { fontSize: 13.5, color: COLORS.slate700, lineHeight: 20, marginBottom: 6 },
  bold: { fontWeight: '800', color: COLORS.navy900 },
  guidanceBox: {
    backgroundColor: COLORS.teal50,
    borderRadius: RADII.sm,
    padding: 12,
    marginTop: 8,
  },
  guidanceTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.teal700, marginBottom: 6 },
  guidanceStep: { fontSize: 12.5, color: COLORS.slate700, lineHeight: 19, marginBottom: 3 },
  disclaimerText: { fontSize: 11.5, color: COLORS.amber600, fontWeight: '600', marginTop: 10, lineHeight: 17 },
  confirmBtn: {
    backgroundColor: COLORS.red600,
    borderRadius: RADII.md,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 12,
  },
  confirmBtnText: { color: COLORS.white, fontSize: 15.5, fontWeight: '800' },
  successBanner: {
    backgroundColor: COLORS.emerald100,
    borderRadius: RADII.sm,
    padding: 12,
    marginTop: 12,
  },
  successText: { color: COLORS.emerald600, fontWeight: '700', fontSize: 13 },
});
