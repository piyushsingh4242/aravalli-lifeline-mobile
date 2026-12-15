import { NativeModules, Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Battery from 'expo-battery';
import type { HardwareTelemetrySnapshot } from '../types';

interface NativeTelemetryBridge {
  getHardwareSnapshot(): Promise<{
    totalRamMb: number;
    availableRamMb: number;
    nativeHeapMb: number;
    batteryTempC: number | null;
    batteryLevelPct: number | null;
    isCharging: boolean | null;
    supportedAbis: string[];
  }>;
}

const NativeTelemetry: NativeTelemetryBridge | undefined = NativeModules.DeviceTelemetryModule;

export async function captureHardwareTelemetry(): Promise<HardwareTelemetrySnapshot> {
  const brand = Device.brand || 'Android';
  const model = Device.modelName || Device.designName || 'Unknown Device';
  const osVer = Device.osVersion || String(Platform.Version);

  if (NativeTelemetry && typeof NativeTelemetry.getHardwareSnapshot === 'function') {
    try {
      const snap = await NativeTelemetry.getHardwareSnapshot();
      return {
        deviceBrand: brand,
        deviceModel: model,
        systemVersion: `Android ${osVer}`,
        supportedAbis: snap.supportedAbis || Device.supportedCpuArchitectures || [],
        totalRamMb: snap.totalRamMb,
        availableRamMb: snap.availableRamMb,
        appNativeHeapMb: snap.nativeHeapMb,
        batteryLevelPct: snap.batteryLevelPct,
        batteryTempC: snap.batteryTempC,
        isCharging: snap.isCharging,
        telemetrySource: 'native_android_bridge',
        capturedAt: new Date().toISOString(),
      };
    } catch {
      // Fall through to Expo fallback
    }
  }

  let batteryPct: number | null = null;
  let charging: boolean | null = null;
  try {
    const level = await Battery.getBatteryLevelAsync();
    if (level >= 0) batteryPct = Math.round(level * 100);
    const state = await Battery.getBatteryStateAsync();
    charging = state === Battery.BatteryState.CHARGING || state === Battery.BatteryState.FULL;
  } catch {
    // Battery API unavailable on simulator
  }

  return {
    deviceBrand: brand,
    deviceModel: model,
    systemVersion: `Android ${osVer}`,
    supportedAbis: Device.supportedCpuArchitectures || [],
    totalRamMb: Device.totalMemory ? Math.round(Device.totalMemory / (1024 * 1024)) : null,
    availableRamMb: null,
    appNativeHeapMb: null,
    batteryLevelPct: batteryPct,
    batteryTempC: null,
    isCharging: charging,
    telemetrySource: 'expo_fallback',
    capturedAt: new Date().toISOString(),
  };
}
