import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ExtractedEmergencyReport, QueuedEmergencyItem } from '../types';

const QUEUE_KEY = 'aravalli.mobile.offline_emergency_queue.v1';

export async function loadOfflineQueue(): Promise<QueuedEmergencyItem[]> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveOfflineQueue(items: QueuedEmergencyItem[]): Promise<void> {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(items));
}

export async function enqueueEmergencyReport(report: ExtractedEmergencyReport): Promise<QueuedEmergencyItem[]> {
  const current = await loadOfflineQueue();
  const next: QueuedEmergencyItem[] = [
    {
      localId: report.incidentId,
      report,
      syncStatus: 'QUEUED_OFFLINE',
      lastAttemptAt: new Date().toISOString(),
    },
    ...current.filter((i) => i.localId !== report.incidentId),
  ];
  await saveOfflineQueue(next);
  return next;
}

export async function markQueueItemStatus(
  localId: string,
  syncStatus: QueuedEmergencyItem['syncStatus'],
  errorMessage?: string,
): Promise<QueuedEmergencyItem[]> {
  const current = await loadOfflineQueue();
  const next = current.map((item) =>
    item.localId === localId
      ? { ...item, syncStatus, lastAttemptAt: new Date().toISOString(), errorMessage }
      : item,
  );
  await saveOfflineQueue(next);
  return next;
}
