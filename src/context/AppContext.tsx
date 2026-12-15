import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import NetInfo from '@react-native-community/netinfo';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { TRANSLATIONS } from '../i18n/translations';
import {
  loadBackendConfig,
  loadWorkspaceState,
  saveBackendConfig,
  submitEmergencyToBackendOrDemo,
  type BackendConfig,
  type WorkspaceState,
} from '../services/apiClient';
import {
  enqueueEmergencyReport,
  loadOfflineQueue,
  markQueueItemStatus,
} from '../services/offlineQueue';
import { getProfilingMetrics } from '../services/onDeviceAI';
import type {
  AIProfilingMetrics,
  ExtractedEmergencyReport,
  Language,
  QueuedEmergencyItem,
} from '../types';

export type ActiveTab = 'home' | 'triage' | 'care' | 'indoor' | 'drishti' | 'workspace' | 'ai_lab';

interface AppContextValue {
  lang: Language;
  setLang: (l: Language) => void;
  t: (key: string) => string;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isConnected: boolean;
  offlineQueue: QueuedEmergencyItem[];
  workspace: WorkspaceState | null;
  refreshWorkspace: () => Promise<void>;
  backendConfig: BackendConfig;
  updateBackendConfig: (cfg: BackendConfig) => Promise<void>;
  submitReport: (report: ExtractedEmergencyReport) => Promise<'backend' | 'demo' | 'queued_offline'>;
  syncOfflineQueueNow: () => Promise<number>;
  aiMetrics: AIProfilingMetrics;
  refreshAIMetrics: () => void;
  selectedHospitalForIndoor: 'aravali_main' | 'lakecity_care' | 'city_children';
  setSelectedHospitalForIndoor: (k: 'aravali_main' | 'lakecity_care' | 'city_children') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [offlineQueue, setOfflineQueue] = useState<QueuedEmergencyItem[]>([]);
  const [workspace, setWorkspace] = useState<WorkspaceState | null>(null);
  const [backendConfig, setBackendConfig] = useState<BackendConfig>({ baseUrl: '', mode: 'demo' });
  const [aiMetrics, setAiMetrics] = useState<AIProfilingMetrics>(getProfilingMetrics());
  const [selectedHospitalForIndoor, setSelectedHospitalForIndoor] = useState<
    'aravali_main' | 'lakecity_care' | 'city_children'
  >('aravali_main');

  const t = useCallback(
    (key: string) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key,
    [lang],
  );

  const refreshWorkspace = useCallback(async () => {
    const ws = await loadWorkspaceState();
    setWorkspace(ws);
  }, []);

  const refreshAIMetrics = useCallback(() => {
    setAiMetrics(getProfilingMetrics());
  }, []);

  const updateBackendConfig = useCallback(async (cfg: BackendConfig) => {
    await saveBackendConfig(cfg);
    setBackendConfig(cfg);
  }, []);

  const syncOfflineQueueNow = useCallback(async () => {
    const q = await loadOfflineQueue();
    let syncedCount = 0;
    for (const item of q) {
      if (item.syncStatus === 'QUEUED_OFFLINE' || item.syncStatus === 'SYNC_FAILED') {
        try {
          const res = await submitEmergencyToBackendOrDemo(item.report, backendConfig, isConnected);
          await markQueueItemStatus(
            item.localId,
            res.target === 'backend' ? 'SYNCED_BACKEND' : 'SYNCED_DEMO',
          );
          syncedCount += 1;
        } catch (err: any) {
          await markQueueItemStatus(item.localId, 'SYNC_FAILED', err?.message || 'Sync failed');
        }
      }
    }
    setOfflineQueue(await loadOfflineQueue());
    await refreshWorkspace();
    return syncedCount;
  }, [backendConfig, isConnected, refreshWorkspace]);

  const submitReport = useCallback(
    async (report: ExtractedEmergencyReport): Promise<'backend' | 'demo' | 'queued_offline'> => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await enqueueEmergencyReport(report);

      if (!isConnected && backendConfig.mode === 'live_backend') {
        setOfflineQueue(await loadOfflineQueue());
        return 'queued_offline';
      }

      try {
        const res = await submitEmergencyToBackendOrDemo(report, backendConfig, isConnected);
        await markQueueItemStatus(
          report.incidentId,
          res.target === 'backend' ? 'SYNCED_BACKEND' : 'SYNCED_DEMO',
        );
        setOfflineQueue(await loadOfflineQueue());
        await refreshWorkspace();
        try {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: lang === 'hi' ? 'आपातकालीन रिपोर्ट भेजी गई' : 'Emergency Report Logged',
              body: `${report.incidentType} · ${report.suggestedUrgency} (${res.target === 'backend' ? 'Live Server' : 'Local Dispatcher Inbox'})`,
            },
            trigger: null,
          });
        } catch {
          // Notification permission optional
        }
        return res.target;
      } catch (err: any) {
        await markQueueItemStatus(report.incidentId, 'SYNC_FAILED', err?.message || 'Network error');
        setOfflineQueue(await loadOfflineQueue());
        await refreshWorkspace();
        return 'queued_offline';
      }
    },
    [backendConfig, isConnected, lang, refreshWorkspace],
  );

  useEffect(() => {
    (async () => {
      const [cfg, q, ws] = await Promise.all([
        loadBackendConfig(),
        loadOfflineQueue(),
        loadWorkspaceState(),
      ]);
      setBackendConfig(cfg);
      setOfflineQueue(q);
      setWorkspace(ws);
    })();

    const unsub = NetInfo.addEventListener((state) => {
      const online = Boolean(state.isConnected);
      setIsConnected(online);
    });
    return () => unsub();
  }, []);

  // Auto-sync queued reports when connectivity returns
  useEffect(() => {
    if (isConnected) {
      syncOfflineQueueNow().catch(() => {});
    }
  }, [isConnected, syncOfflineQueueNow]);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t,
        activeTab,
        setActiveTab,
        isConnected,
        offlineQueue,
        workspace,
        refreshWorkspace,
        backendConfig,
        updateBackendConfig,
        submitReport,
        syncOfflineQueueNow,
        aiMetrics,
        refreshAIMetrics,
        selectedHospitalForIndoor,
        setSelectedHospitalForIndoor,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
