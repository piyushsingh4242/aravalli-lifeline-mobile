package com.aravallilifeline.ai

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import android.os.Build
import android.os.Debug
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class DeviceTelemetryModule(private val reactCtx: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactCtx) {

  override fun getName(): String = "DeviceTelemetryModule"

  @ReactMethod
  fun getHardwareSnapshot(promise: Promise) {
    try {
      val map = Arguments.createMap()

      // RAM telemetry via ActivityManager
      val am = reactCtx.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
      val memInfo = ActivityManager.MemoryInfo()
      am.getMemoryInfo(memInfo)
      val totalMb = (memInfo.totalMem / (1024L * 1024L)).toInt()
      val availMb = (memInfo.availMem / (1024L * 1024L)).toInt()
      val nativeHeapMb = (Debug.getNativeHeapAllocatedSize() / (1024L * 1024L)).toInt()

      map.putInt("totalRamMb", totalMb)
      map.putInt("availableRamMb", availMb)
      map.putInt("nativeHeapMb", nativeHeapMb)

      // Battery & thermal telemetry via BatteryManager sticky intent
      val batteryStatus = reactCtx.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
      if (batteryStatus != null) {
        val level = batteryStatus.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
        val scale = batteryStatus.getIntExtra(BatteryManager.EXTRA_SCALE, -1)
        if (level >= 0 && scale > 0) {
          map.putInt("batteryLevelPct", ((level * 100f) / scale).toInt())
        } else {
          map.putNull("batteryLevelPct")
        }
        val tempTenths = batteryStatus.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, -1)
        if (tempTenths > 0) {
          map.putDouble("batteryTempC", tempTenths / 10.0)
        } else {
          map.putNull("batteryTempC")
        }
        val status = batteryStatus.getIntExtra(BatteryManager.EXTRA_STATUS, -1)
        val charging = status == BatteryManager.BATTERY_STATUS_CHARGING ||
            status == BatteryManager.BATTERY_STATUS_FULL
        map.putBoolean("isCharging", charging)
      } else {
        map.putNull("batteryLevelPct")
        map.putNull("batteryTempC")
        map.putNull("isCharging")
      }

      val abiArray = Arguments.createArray()
      Build.SUPPORTED_ABIS.forEach { abiArray.pushString(it) }
      map.putArray("supportedAbis", abiArray)

      promise.resolve(map)
    } catch (e: Exception) {
      promise.reject("TELEMETRY_ERROR", e.message, e)
    }
  }
}
