export interface SeasonalPreset {
  id: string;
  label: string;
  rainfallShift: number;
  tempOffset: number;
  humidityShift: number;
  windShift: number;
  aqiMultiplier: number;
  crowdLevel: number;
}

export const SEASONAL_PRESETS: SeasonalPreset[] = [
  { id: 'baseline', label: 'Current Baseline', rainfallShift: 0, tempOffset: 0, humidityShift: 0, windShift: 0, aqiMultiplier: 1, crowdLevel: 1 },
  { id: 'monsoon_surge', label: 'Peak Monsoon Surge', rainfallShift: 85, tempOffset: -2, humidityShift: 22, windShift: 12, aqiMultiplier: 0.7, crowdLevel: 1 },
  { id: 'summer_heatwave', label: 'Summer Heatwave', rainfallShift: -90, tempOffset: 7, humidityShift: -35, windShift: 18, aqiMultiplier: 1.6, crowdLevel: 1 },
  { id: 'winter_festival', label: 'Winter Festival', rainfallShift: -50, tempOffset: -11, humidityShift: -15, windShift: -6, aqiMultiplier: 2.1, crowdLevel: 2.4 },
];

export interface HazardZoneSeed {
  id: number;
  code: string;
  category: string;
  block: string;
  lat: number;
  lon: number;
  facility: string;
  supply: string;
  baseDemand: number;
  baseTelemetry: { temp: number; humidity: number; rain: number; wind: number; visibility: number };
  domainMetric: { label: string; value: string; scoreBoost: number };
  ruleType: string;
}

// Synthetic scenario seeds ported directly from aravalliDrishti/frontend/src/data/drishtiEngine.js.
// Clearly labeled as simulated planning models, NOT live surveillance feeds.
export const UDAIPUR_15_HAZARDS: HazardZoneSeed[] = [
  { id: 1, code: 'HZ-01', category: 'Snakebite / Reptile Surges', block: 'Kotra & Jhadol Tribal Belts', lat: 24.2158, lon: 73.0489, facility: 'Kotra & Jhadol CHCs', supply: 'Anti-Snake Venom (ASV) & Prazosin', baseDemand: 25, baseTelemetry: { temp: 31.2, humidity: 78, rain: 16.4, wind: 9, visibility: 4200 }, domainMetric: { label: 'Simulated soil moisture', value: '84% saturation (demo)', scoreBoost: 14 }, ruleType: 'reptile' },
  { id: 2, code: 'HZ-02', category: 'Highway Accidents', block: 'NH-27 Gogunda & NH-58 Chirwa Ghat', lat: 24.7739, lon: 73.6583, facility: 'Gogunda Highway Trauma Post', supply: 'Trauma Kits & Blood Units', baseDemand: 18, baseTelemetry: { temp: 27.5, humidity: 82, rain: 19, wind: 22, visibility: 850 }, domainMetric: { label: 'Simulated ghat visibility', value: '850m fog/rain (demo)', scoreBoost: 16 }, ruleType: 'highway_rta' },
  { id: 3, code: 'HZ-03', category: 'Dengue / Malaria', block: 'Udaipur City (Pichola & Ayad)', lat: 24.5854, lon: 73.7125, facility: 'MB Hospital & Urban PHCs', supply: 'NS1 Antigen Kits & Platelets', baseDemand: 65, baseTelemetry: { temp: 29.8, humidity: 74, rain: 11.2, wind: 6, visibility: 5000 }, domainMetric: { label: 'Vector model (simulated)', value: 'Breteau index 38 (demo)', scoreBoost: 15 }, ruleType: 'vector_borne' },
  { id: 4, code: 'HZ-04', category: 'Water-Borne Illness', block: 'Lasadiya & Salumbar Remote Falas', lat: 24.1333, lon: 74.1167, facility: 'Salumbar District Hospital', supply: 'ORS Packets, Zinc & IV Fluids', baseDemand: 220, baseTelemetry: { temp: 31.8, humidity: 79, rain: 24.5, wind: 11, visibility: 3800 }, domainMetric: { label: 'Simulated runoff risk', value: '14 wells flagged (demo)', scoreBoost: 13 }, ruleType: 'water_borne' },
  { id: 5, code: 'HZ-05', category: 'Silicosis / COPD', block: 'Sukher & Gogunda Mining Belt', lat: 24.6512, lon: 73.7144, facility: 'Sukher & Badgaon PHCs', supply: 'Bronchodilators & O₂', baseDemand: 40, baseTelemetry: { temp: 34, humidity: 32, rain: 0, wind: 21, visibility: 2100 }, domainMetric: { label: 'Quarry dust model (simulated)', value: 'PM10: 310 µg/m³ (demo)', scoreBoost: 18 }, ruleType: 'silicosis_copd' },
  { id: 6, code: 'HZ-06', category: 'Heatstroke', block: 'Kherwara & Vallabhnagar Belt', lat: 23.9833, lon: 73.6, facility: 'Kherwara CHC Cooling Ward', supply: 'Cold IV Fluids & Ice-Pack Kits', baseDemand: 55, baseTelemetry: { temp: 41.2, humidity: 28, rain: 0, wind: 16, visibility: 6000 }, domainMetric: { label: 'Heat index (simulated)', value: '45.4°C apparent (demo)', scoreBoost: 15 }, ruleType: 'heatstroke' },
  { id: 7, code: 'HZ-07', category: 'Scrub Typhus', block: 'Rishabhdeo & Sarada Belt', lat: 24.0833, lon: 73.6833, facility: 'Rishabhdeo CHC', supply: 'Doxycycline & Azithromycin', baseDemand: 80, baseTelemetry: { temp: 26.8, humidity: 81, rain: 14, wind: 7, visibility: 4500 }, domainMetric: { label: 'Vegetation moisture (simulated)', value: '11 fever logs (demo)', scoreBoost: 14 }, ruleType: 'scrub_typhus' },
  { id: 8, code: 'HZ-08', category: 'Influenza / Respiratory', block: 'Badgaon Corridor', lat: 24.6211, lon: 73.6865, facility: 'RNT Isolation Ward', supply: 'Oseltamivir & Pediatric N95s', baseDemand: 60, baseTelemetry: { temp: 16.5, humidity: 48, rain: 1.2, wind: 8, visibility: 3200 }, domainMetric: { label: 'ILI trend (simulated)', value: '+34% night drop (demo)', scoreBoost: 15 }, ruleType: 'influenza' },
  { id: 9, code: 'HZ-09', category: 'Flash Floods', block: 'Wakal & Sabarmati Causeways', lat: 24.35, lon: 73.18, facility: 'Phalasia & Bekriya Sub-Centers', supply: 'Mobile Triage & Delivery Kits', baseDemand: 12, baseTelemetry: { temp: 28, humidity: 89, rain: 42, wind: 24, visibility: 1500 }, domainMetric: { label: 'Basin gauge (simulated)', value: '3 causeways +1.4m (demo)', scoreBoost: 20 }, ruleType: 'flash_flood' },
  { id: 10, code: 'HZ-10', category: 'Wildlife Conflict', block: 'Kumbhalgarh & Sajjangarh Fringe', lat: 24.53, lon: 73.58, facility: 'Nai & Sisarma PHCs', supply: 'Anti-Rabies Vaccine & RIG', baseDemand: 30, baseTelemetry: { temp: 37.5, humidity: 30, rain: 0, wind: 13, visibility: 5500 }, domainMetric: { label: 'Sighting logs (simulated)', value: '4 dry waterholes (demo)', scoreBoost: 14 }, ruleType: 'wildlife' },
  { id: 11, code: 'HZ-11', category: 'Pediatric Malnutrition', block: 'Ghata / Kotra Hamlets', lat: 24.28, lon: 73.32, facility: 'Kotra Treatment Center', supply: 'RUTF & Iron/Folic Kits', baseDemand: 95, baseTelemetry: { temp: 33.5, humidity: 62, rain: 8, wind: 10, visibility: 4800 }, domainMetric: { label: 'Nutrition model (simulated)', value: '27 SAM flagged (demo)', scoreBoost: 28 }, ruleType: 'malnutrition' },
  { id: 12, code: 'HZ-12', category: 'Fluorosis / Renal Stress', block: 'Mavli & Vallabhnagar Belt', lat: 24.7833, lon: 73.9833, facility: 'Mavli CHC Dialysis Wing', supply: 'Dialysis Kits & Water Tankers', baseDemand: 22, baseTelemetry: { temp: 38, humidity: 35, rain: 0.5, wind: 14, visibility: 6000 }, domainMetric: { label: 'Groundwater model (simulated)', value: '3.4 ppm fluoride (demo)', scoreBoost: 24 }, ruleType: 'fluorosis' },
  { id: 13, code: 'HZ-13', category: 'Industrial Chemical Hazards', block: 'Debari & Madri (MIA)', lat: 24.6, lon: 73.83, facility: 'Debari ESI & Trauma Unit', supply: 'Atropine & Nebulizer Kits', baseDemand: 25, baseTelemetry: { temp: 29, humidity: 64, rain: 2, wind: 4, visibility: 1900 }, domainMetric: { label: 'Air model (simulated)', value: 'SO₂ 145 µg/m³ (demo)', scoreBoost: 19 }, ruleType: 'industrial' },
  { id: 14, code: 'HZ-14', category: 'Maternal Transport Bottlenecks', block: 'Phalasia & Gogunda Falas', lat: 24.46, lon: 73.38, facility: 'Phalasia CHC Birth Home', supply: 'Oxytocin & Ambulance Support', baseDemand: 16, baseTelemetry: { temp: 27.2, humidity: 86, rain: 28, wind: 19, visibility: 1400 }, domainMetric: { label: 'Road delay (simulated)', value: '2 tracks washed out (demo)', scoreBoost: 18 }, ruleType: 'maternal_transport' },
  { id: 15, code: 'HZ-15', category: 'Festival / Mass-Gathering', block: 'Walled City & Eklingji', lat: 24.576, lon: 73.6835, facility: 'Walled City Mobile Triage', supply: 'Portable AEDs & Crush Kits', baseDemand: 30, baseTelemetry: { temp: 30.5, humidity: 58, rain: 0, wind: 5, visibility: 4500 }, domainMetric: { label: 'Crowd estimate (simulated)', value: '45,000+ footfall (demo)', scoreBoost: 22 }, ruleType: 'festival_crowd' },
];
