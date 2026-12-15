import { UDAIPUR_15_HAZARDS, type HazardZoneSeed } from '../data/drishtiData';

export interface DrishtiSimState {
  rainfallShift: number;
  tempOffset: number;
  humidityShift: number;
  windShift: number;
  aqiMultiplier: number;
  crowdLevel: number;
}

export interface EvaluatedHazardZone extends HazardZoneSeed {
  telemetry: {
    temp: number;
    humidity: number;
    rain: number;
    wind: number;
    visibility: number;
    pm10: number;
  };
  risk_score: number;
  severity: 'critical' | 'warning' | 'moderate' | 'low';
  predicted_deficit: number;
  trigger_summary: string;
  logistics_action: string;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function evaluateAll15Hazards(sim: DrishtiSimState): {
  rankedZones: EvaluatedHazardZone[];
  criticalCount: number;
  warningCount: number;
  totalDeficitUnits: number;
} {
  const rainfallShift = clamp(sim.rainfallShift, -90, 150);
  const tempOffset = clamp(sim.tempOffset, -12, 10);
  const humidityShift = clamp(sim.humidityShift, -40, 40);
  const windShift = clamp(sim.windShift, -10, 30);
  const aqiMultiplier = clamp(sim.aqiMultiplier, 0.5, 2.5);
  const crowdLevel = clamp(sim.crowdLevel, 1, 3);
  const rainMult = Math.max(0, 1 + rainfallShift / 100);

  const zones: EvaluatedHazardZone[] = UDAIPUR_15_HAZARDS.map((item) => {
    const temp = +(item.baseTelemetry.temp + tempOffset).toFixed(1);
    const humidity = clamp(Math.round(item.baseTelemetry.humidity + humidityShift), 12, 100);
    const rain = +(item.baseTelemetry.rain * rainMult).toFixed(1);
    const wind = clamp(Math.round(item.baseTelemetry.wind + windShift), 2, 65);
    const visibility = clamp(Math.round(item.baseTelemetry.visibility / Math.max(0.6, rainMult * 0.85)), 250, 8000);

    let score = 28 + item.domainMetric.scoreBoost;
    let trigger = '';
    switch (item.ruleType) {
      case 'reptile':
        if (humidity >= 65) score += (humidity - 65) * 0.9;
        if (rain >= 8) score += Math.min(32, rain * 1.35);
        if (temp >= 24 && temp <= 35) score += 8;
        trigger = `Rain ${rain}mm + ${humidity}% RH (simulated)`;
        break;
      case 'highway_rta':
        if (rain >= 10) score += Math.min(30, rain * 1.25);
        if (visibility <= 1500) score += ((1500 - visibility) / 1500) * 28;
        if (wind >= 20) score += 8;
        trigger = `Visibility ${visibility}m & ${rain}mm rain`;
        break;
      case 'vector_borne':
        if (temp >= 25 && temp <= 34) score += 16;
        if (humidity >= 60) score += (humidity - 60) * 0.65;
        if (rain >= 5 && rain <= 35) score += 14;
        trigger = `Breeding window (${temp}°C, ${humidity}% RH)`;
        break;
      case 'water_borne':
        if (rain >= 12) score += Math.min(38, rain * 1.4);
        if (humidity >= 75) score += 8;
        trigger = `Runoff (${rain}mm rain)`;
        break;
      case 'silicosis_copd':
        score += aqiMultiplier * 18;
        if (humidity <= 45) score += (45 - humidity) * 0.6;
        if (wind >= 15) score += (wind - 15) * 0.7;
        if (rain >= 10) score -= 18;
        trigger = `PM10 ${Math.round(310 * aqiMultiplier)} µg/m³ + ${wind} km/h wind`;
        break;
      case 'heatstroke':
        if (temp >= 37) score += (temp - 37) * 5.2;
        if (rain === 0 && humidity <= 40) score += 10;
        if (temp < 33) score -= 22;
        trigger = `Ambient ${temp}°C`;
        break;
      case 'scrub_typhus':
        if (humidity >= 70) score += (humidity - 70) * 0.95;
        if (rain >= 6) score += Math.min(20, rain * 1.1);
        if (temp >= 22 && temp <= 32) score += 10;
        trigger = `Vegetation RH ${humidity}%`;
        break;
      case 'influenza':
        if (temp <= 20) score += (20 - temp) * 3.1;
        score += (crowdLevel - 1) * 12;
        trigger = `Night temp ${temp}°C`;
        break;
      case 'flash_flood':
        if (rain >= 20) score += Math.min(44, (rain - 15) * 1.45);
        else score -= 12;
        trigger = `Catchment rain ${rain}mm`;
        break;
      case 'wildlife':
        if (temp >= 35) score += (temp - 35) * 3.2;
        if (rain <= 2 && humidity <= 40) score += 16;
        trigger = `${temp}°C & ${rain}mm rain`;
        break;
      case 'malnutrition':
        score += 18;
        if (rain >= 20 || temp >= 40) score += 10;
        trigger = 'Seasonal stress model (simulated)';
        break;
      case 'fluorosis':
        score += 14;
        if (rain <= 3) score += 14;
        if (temp >= 36) score += (temp - 36) * 2.5;
        trigger = 'Low recharge groundwater model';
        break;
      case 'industrial':
        score += aqiMultiplier * 16;
        if (wind <= 8) score += (10 - wind) * 2.2;
        if (humidity >= 60) score += 6;
        trigger = `SO₂ ${Math.round(145 * aqiMultiplier)} µg/m³`;
        break;
      case 'maternal_transport':
        if (rain >= 15) score += Math.min(36, rain * 1.3);
        if (visibility <= 1500) score += 10;
        trigger = `${rain}mm rain on rural tracks`;
        break;
      case 'festival_crowd':
        score += crowdLevel * 20;
        if (temp >= 34) score += (temp - 34) * 2;
        if (rain >= 20) score += 8;
        trigger = `Crowd ${crowdLevel.toFixed(1)}x`;
        break;
      default:
        break;
    }

    const risk_score = +clamp(score, 18, 99.2).toFixed(1);
    const severity: EvaluatedHazardZone['severity'] =
      risk_score >= 80 ? 'critical' : risk_score >= 65 ? 'warning' : risk_score >= 48 ? 'moderate' : 'low';
    const predicted_deficit = Math.max(
      5,
      Math.round(item.baseDemand * (risk_score / 65) * Math.max(1, rainMult * 0.4 + aqiMultiplier * 0.3 + crowdLevel * 0.3)),
    );

    return {
      ...item,
      telemetry: { temp, humidity, rain, wind, visibility, pm10: Math.round(310 * aqiMultiplier) },
      risk_score,
      severity,
      predicted_deficit,
      trigger_summary: trigger,
      logistics_action: `Estimated ${predicted_deficit} ${item.supply} at ${item.facility} (simulated)`,
    };
  });

  const rankedZones = [...zones].sort((a, b) => b.risk_score - a.risk_score || a.id - b.id);
  return {
    rankedZones,
    criticalCount: zones.filter((z) => z.severity === 'critical').length,
    warningCount: zones.filter((z) => z.severity === 'warning').length,
    totalDeficitUnits: zones.reduce((s, z) => s + z.predicted_deficit, 0),
  };
}
