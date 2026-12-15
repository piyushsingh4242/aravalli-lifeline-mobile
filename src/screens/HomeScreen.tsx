import React from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { COLORS, RADII, SPACING } from '../theme/theme';

export function HomeScreen() {
  const {
    lang,
    setLang,
    t,
    setActiveTab,
    isConnected,
    offlineQueue,
    aiMetrics,
    syncOfflineQueueNow,
  } = useApp();

  const pendingOffline = offlineQueue.filter(
    (q) => q.syncStatus === 'QUEUED_OFFLINE' || q.syncStatus === 'SYNC_FAILED',
  ).length;

  const handleSosPress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setActiveTab('triage');
  };

  const quickActions = [
    {
      title: t('quickHospitals'),
      sub: lang === 'hi' ? 'नजदीकी अस्पताल व बेड' : 'Nearby hospitals & distance',
      tab: 'care' as const,
      accent: COLORS.teal600,
      tag: 'E',
    },
    {
      title: t('quickMedicines'),
      sub: lang === 'hi' ? 'दवाई व Rx कैमरा स्कैन' : 'Pharmacy stock & Rx camera',
      tab: 'care' as const,
      accent: COLORS.sky600,
      tag: 'F',
    },
    {
      title: t('quickIndoorMap'),
      sub: lang === 'hi' ? 'मेन गेट ➔ वार्ड 13' : 'Main Door ➔ Ward 13',
      tab: 'indoor' as const,
      accent: COLORS.emerald600,
      tag: 'G',
    },
    {
      title: t('quickAILab'),
      sub: aiMetrics.modelLoaded
        ? `GGUF Active (${aiMetrics.modelId})`
        : lang === 'hi'
          ? 'ऑन-डिवाइस LLM व प्रोफाइलिंग'
          : 'On-Device LLM & Profiling',
      tab: 'ai_lab' as const,
      accent: COLORS.navy700,
      tag: 'AI',
    },
    {
      title: t('quickDrishti'),
      sub: lang === 'hi' ? '15-ज़ोन जोखिम सिमुलेटर' : '15-zone hazard awareness',
      tab: 'drishti' as const,
      accent: COLORS.amber600,
      tag: 'J',
    },
    {
      title: t('quickWorkspace'),
      sub: lang === 'hi' ? 'डिस्पैचर एवं ड्राइवर' : 'Dispatcher & Driver hub',
      tab: 'workspace' as const,
      accent: COLORS.red600,
      tag: 'H/I',
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Top Header */}
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.brand}>{t('appName')}</Text>
          <Text style={styles.subBrand}>{t('subtitle')}</Text>
        </View>
        <View style={styles.langToggle}>
          <Pressable
            onPress={() => setLang('en')}
            style={[styles.langBtn, lang === 'en' && styles.langBtnActive]}
          >
            <Text style={[styles.langTxt, lang === 'en' && styles.langTxtActive]}>EN</Text>
          </Pressable>
          <Pressable
            onPress={() => setLang('hi')}
            style={[styles.langBtn, lang === 'hi' && styles.langBtnActive]}
          >
            <Text style={[styles.langTxt, lang === 'hi' && styles.langTxtActive]}>हिन्दी</Text>
          </Pressable>
        </View>
      </View>

      {/* Honest Runtime & Connectivity Badges */}
      <View style={styles.badgeRow}>
        <StatusBadge
          label={isConnected ? t('onlineReady') : t('offlineReady')}
          tone={isConnected ? 'teal' : 'amber'}
        />
        <StatusBadge
          label={
            aiMetrics.modelLoaded
              ? `AI: ON-DEVICE GGUF`
              : 'AI: LOCAL FALLBACK (LOAD GGUF IN AI LAB)'
          }
          tone={aiMetrics.modelLoaded ? 'sky' : 'navy'}
        />
      </View>

      {pendingOffline > 0 && (
        <TouchableOpacity
          style={styles.queueBanner}
          onPress={() => syncOfflineQueueNow()}
        >
          <Text style={styles.queueText}>
            {pendingOffline} offline emergency report(s) queued · Tap to retry sync
          </Text>
        </TouchableOpacity>
      )}

      {/* Hero SOS Card */}
      <View style={styles.heroCard}>
        <Text style={styles.heroEyebrow}>RURAL EMERGENCY RESPONSE</Text>
        <Text style={styles.heroTitle}>{t('emergencyHeadline')}</Text>

        <TouchableOpacity
          activeOpacity={0.88}
          onPress={handleSosPress}
          style={styles.sosButton}
          accessibilityRole="button"
          accessibilityLabel={t('reportEmergency')}
        >
          <Text style={styles.sosButtonTitle}>{t('reportEmergency')}</Text>
          <Text style={styles.sosButtonSub}>{t('reportSub')}</Text>
        </TouchableOpacity>

        <View style={styles.dialRow}>
          <TouchableOpacity
            style={styles.dialBtn}
            onPress={() => {
              Haptics.selectionAsync();
              Linking.openURL('tel:112');
            }}
          >
            <Text style={styles.dialBtnText}>📞 {t('helpline')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dialBtn}
            onPress={() => {
              Haptics.selectionAsync();
              Linking.openURL('tel:108');
            }}
          >
            <Text style={styles.dialBtnText}>🚑 {t('ambulance108')}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Access Grid */}
      <Text style={styles.sectionTitle}>
        {lang === 'hi' ? 'त्वरित स्वास्थ्य सेवाएं' : 'Core Care & Responder Modules'}
      </Text>
      <View style={styles.grid}>
        {quickActions.map((item) => (
          <TouchableOpacity
            key={item.title}
            style={styles.gridCard}
            activeOpacity={0.85}
            onPress={() => {
              Haptics.selectionAsync();
              setActiveTab(item.tab);
            }}
          >
            <View style={[styles.tagPill, { backgroundColor: item.accent }]}>
              <Text style={styles.tagText}>{item.tag}</Text>
            </View>
            <Text style={styles.gridTitle}>{item.title}</Text>
            <Text style={styles.gridSub}>{item.sub}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Emergency Instructions */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>{t('instructionsTitle')}</Text>
        <Text style={styles.infoBody}>{t('instructionsBody')}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.slate50 },
  content: { padding: SPACING.md, paddingBottom: 32 },
  topRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  brand: { fontSize: 22, fontWeight: '800', color: COLORS.navy900 },
  subBrand: { fontSize: 12.5, color: COLORS.slate500, marginTop: 2 },
  langToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.slate200,
    borderRadius: RADII.pill,
    padding: 3,
  },
  langBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADII.pill },
  langBtnActive: { backgroundColor: COLORS.navy900 },
  langTxt: { fontSize: 12, fontWeight: '700', color: COLORS.slate700 },
  langTxtActive: { color: COLORS.white },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  queueBanner: {
    backgroundColor: COLORS.amber100,
    borderColor: COLORS.amber600,
    borderWidth: 1,
    borderRadius: RADII.sm,
    padding: 10,
    marginBottom: 12,
  },
  queueText: { color: COLORS.slate900, fontSize: 12.5, fontWeight: '700' },
  heroCard: {
    backgroundColor: COLORS.navy900,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    marginBottom: 18,
  },
  heroEyebrow: { color: COLORS.teal500, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  heroTitle: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 31,
    marginTop: 6,
    marginBottom: 18,
  },
  sosButton: {
    backgroundColor: COLORS.red600,
    borderRadius: RADII.md,
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: 'center',
    shadowColor: COLORS.red600,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 4,
  },
  sosButtonTitle: { color: COLORS.white, fontSize: 18, fontWeight: '800', letterSpacing: 0.5 },
  sosButtonSub: { color: COLORS.red100, fontSize: 12.5, marginTop: 4, fontWeight: '600' },
  dialRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  dialBtn: {
    flex: 1,
    backgroundColor: COLORS.navy800,
    borderWidth: 1,
    borderColor: COLORS.navy700,
    borderRadius: RADII.sm,
    paddingVertical: 11,
    alignItems: 'center',
  },
  dialBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy900, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  gridCard: {
    width: '48.3%',
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.slate200,
  },
  tagPill: {
    alignSelf: 'flex-start',
    borderRadius: RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 8,
  },
  tagText: { color: COLORS.white, fontSize: 10.5, fontWeight: '800' },
  gridTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy900 },
  gridSub: { fontSize: 12, color: COLORS.slate500, marginTop: 3, lineHeight: 16 },
  infoCard: {
    marginTop: 18,
    backgroundColor: COLORS.teal50,
    borderColor: COLORS.teal500,
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: 14,
  },
  infoTitle: { fontSize: 14, fontWeight: '800', color: COLORS.teal700, marginBottom: 6 },
  infoBody: { fontSize: 13, color: COLORS.slate700, lineHeight: 20 },
});
