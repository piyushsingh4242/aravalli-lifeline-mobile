import type { CareFacility } from '../types';

export interface MedicineCatalogEntry {
  canonical: string;
  aliases: string[];
  icon: string;
  category: string;
}

export const MEDICINE_CATALOG: MedicineCatalogEntry[] = [
  { canonical: 'Paracetamol', aliases: ['paracetamol', 'paracetemol', 'paracentamol', 'parasitamol', 'pcm', 'calpol', 'crocin', 'pacimol'], icon: '🌡️', category: 'Fever & Pain Relief' },
  { canonical: 'ORS', aliases: ['ors', 'o.r.s', 'oral rehydration', 'electral', 'electrobion', 'prolyte', 'sachet'], icon: '💧', category: 'Dehydration & Electrolyte' },
  { canonical: 'Pantoprazole', aliases: ['pantoprazole', 'pantocid', 'pan 40', 'pan d', 'pantodac', 'pan-40'], icon: '💊', category: 'Antacid & Gastric Protection' },
  { canonical: 'Dolo 650', aliases: ['dolo', 'dolo650', 'dolo 650', 'dolopar'], icon: '💊', category: 'Pain & High Fever' },
  { canonical: 'Amoxicillin', aliases: ['amoxicillin', 'amoxil', 'amoxycillin', 'mox', 'novamox', 'amoxyclav', 'augmentin'], icon: '💊', category: 'Antibiotic' },
  { canonical: 'Insulin', aliases: ['insulin', 'human insulin', 'lantus', 'mixtard', 'novorapid', 'humalog'], icon: '💉', category: 'Diabetes / Sugar Control' },
  { canonical: 'Cetirizine', aliases: ['cetirizine', 'citrizine', 'cetzine', 'okacet', 'alerid', 'zyrtec'], icon: '🤧', category: 'Cold & Allergy' },
  { canonical: 'Metformin', aliases: ['metformin', 'glycomet', 'gluformin', 'glucophage', 'obimet'], icon: '🩺', category: 'Glycemic / Diabetes' },
  { canonical: 'Azithromycin', aliases: ['azithromycin', 'azithral', 'aziwok', 'zithrox'], icon: '💊', category: 'Antibiotic' },
];

export const DEFAULT_UDAIPUR_GPS = {
  latitude: 24.5854,
  longitude: 73.7125,
  label: 'Lakecity Mall / Radisson Circle, Udaipur',
};

// Preserved from Aravali-lifeline OriginalNavigator.jsx & dispatcherDemo.js.
// Note: Stock, prices, and bed counts are clearly labeled as demo catalog / sample records unless live backend is connected.
export const CARE_FACILITIES: CareFacility[] = [
  {
    id: 1,
    name_hi: 'अरावली लाइफलाइन सुपर-स्पेशलिटी अस्पताल एवं 24x7 फार्मेसी',
    name_en: 'Aravali Lifeline Super-Specialty Hospital & 24x7 Pharmacy',
    address_hi: 'मेन रोड, लेकसिटी मॉल के सामने, अशोक नगर, उदयपुर',
    address_en: 'Main Road, opp. Lakecity Mall, Ashok Nagar, Udaipur',
    phone: '+91 98110-00108',
    hours_hi: '24 घंटे खुला है (इमरजेंसी व मुख्य अस्पताल)',
    hours_en: 'Open 24 Hours (Emergency & Indoor Pharmacy)',
    lat: 24.5912,
    lng: 73.7168,
    distanceKm: 0.65,
    rating: 4.9,
    isHospital: true,
    hospitalKey: 'aravali_main',
    capabilities: ['emergency', 'trauma', 'cardiac'],
    availableBeds: 18,
    totalCapacity: 32,
    capacityStatusLabel: 'Demo capacity · verify by phone',
    inventory: {
      Paracetamol: { stock: 160, price: '₹28', verifiedLabel: 'Demo catalog' },
      'Dolo 650': { stock: 120, price: '₹29', verifiedLabel: 'Demo catalog' },
      Amoxicillin: { stock: 70, price: '₹85', verifiedLabel: 'Demo catalog' },
      Insulin: { stock: 45, price: '₹395', verifiedLabel: 'Demo catalog' },
      ORS: { stock: 200, price: '₹18', verifiedLabel: 'Demo catalog' },
      Cetirizine: { stock: 95, price: '₹15', verifiedLabel: 'Demo catalog' },
      Pantoprazole: { stock: 80, price: '₹55', verifiedLabel: 'Demo catalog' },
    },
  },
  {
    id: 2,
    name_hi: 'न्यू लेकसिटी 24x7 मेडिकल स्टोर (अशोक नगर)',
    name_en: 'New Lakecity 24x7 Medical Store',
    address_hi: 'शॉप 18, बैंक स्ट्रीट, अशोक नगर मेन मार्केट, उदयपुर',
    address_en: 'Shop 18, Bank Street, Ashok Nagar Main Market, Udaipur',
    phone: '+91 97822 02365',
    hours_hi: '24 घंटे खुला है',
    hours_en: 'Open 24 Hours',
    lat: 24.5815,
    lng: 73.7195,
    distanceKm: 0.85,
    rating: 4.8,
    capacityStatusLabel: 'Pharmacy only',
    inventory: {
      Paracetamol: { stock: 75, price: '₹28', verifiedLabel: 'Demo catalog' },
      'Dolo 650': { stock: 60, price: '₹30', verifiedLabel: 'Demo catalog' },
      ORS: { stock: 95, price: '₹20', verifiedLabel: 'Demo catalog' },
      Cetirizine: { stock: 45, price: '₹16', verifiedLabel: 'Demo catalog' },
    },
  },
  {
    id: 3,
    name_hi: 'अपोलो फार्मेसी (दुर्गा नर्सरी रोड)',
    name_en: 'Apollo Pharmacy (Durga Nursery Road)',
    address_hi: '7, दुर्गा नर्सरी रोड, अपोजिट एसके होम्स, शक्ति नगर, उदयपुर',
    address_en: '7, Durga Nursery Rd, opp SK Homes, Shakti Nagar, Udaipur',
    phone: '079 4284 5816',
    hours_hi: 'सुबह 7:00 से रात 11:30 बजे तक',
    hours_en: 'Mon-Sun: 7:00 AM - 11:30 PM',
    lat: 24.5772,
    lng: 73.7042,
    distanceKm: 1.3,
    rating: 4.6,
    capacityStatusLabel: 'Pharmacy only',
    inventory: {
      Paracetamol: { stock: 55, price: '₹32', verifiedLabel: 'Demo catalog' },
      'Dolo 650': { stock: 70, price: '₹30', verifiedLabel: 'Demo catalog' },
      ORS: { stock: 110, price: '₹22', verifiedLabel: 'Demo catalog' },
      Cetirizine: { stock: 40, price: '₹18', verifiedLabel: 'Demo catalog' },
      Metformin: { stock: 45, price: '₹26', verifiedLabel: 'Demo catalog' },
    },
  },
  {
    id: 4,
    name_hi: 'लेकसिटी केयर हॉस्पिटल एंड ट्रॉमा सेंटर',
    name_en: 'Lakecity Care Hospital & Trauma Hub',
    address_hi: 'भूपालपुरा मुख्य लिंक रोड, नियर सेवाश्रम चौराहा, उदयपुर',
    address_en: 'Bhupalpura Main Link Rd, near Sevashram Chouraha, Udaipur',
    phone: '0294 241 8890',
    hours_hi: '24 घंटे खुला है (इमरजेंसी व सर्जिकल विंग)',
    hours_en: 'Open 24 Hours (Trauma & Surgical Wing)',
    lat: 24.5732,
    lng: 73.7258,
    distanceKm: 1.7,
    rating: 4.8,
    isHospital: true,
    hospitalKey: 'lakecity_care',
    capabilities: ['emergency', 'trauma', 'orthopedics', 'neuro'],
    availableBeds: 7,
    totalCapacity: 18,
    capacityStatusLabel: 'Demo capacity · verify by phone',
    inventory: {
      Paracetamol: { stock: 110, price: '₹30', verifiedLabel: 'Demo catalog' },
      Amoxicillin: { stock: 50, price: '₹88', verifiedLabel: 'Demo catalog' },
      Insulin: { stock: 25, price: '₹405', verifiedLabel: 'Demo catalog' },
      'Dolo 650': { stock: 85, price: '₹30', verifiedLabel: 'Demo catalog' },
      Pantoprazole: { stock: 60, price: '₹60', verifiedLabel: 'Demo catalog' },
    },
  },
  {
    id: 5,
    name_hi: 'उदयपुर सिटी चिल्ड्रन एवं मदर हॉस्पिटल',
    name_en: 'Udaipur City Children & Mother Hospital',
    address_hi: 'शक्ति नगर मेन रोड, नियर सेंट्रल एकेडमी स्कूल, उदयपुर',
    address_en: 'Shakti Nagar Main Rd, Near Central Academy, Udaipur',
    phone: '+91 94141 22891',
    hours_hi: '24 घंटे खुला है (शिशु व महिला विंग)',
    hours_en: 'Open 24 Hours (NICU, Pediatric & Maternity)',
    lat: 24.581,
    lng: 73.6945,
    distanceKm: 1.9,
    rating: 4.9,
    isHospital: true,
    hospitalKey: 'city_children',
    capabilities: ['emergency', 'maternity', 'obstetrics', 'pediatrics'],
    availableBeds: 11,
    totalCapacity: 24,
    capacityStatusLabel: 'Demo capacity · verify by phone',
    inventory: {
      ORS: { stock: 180, price: '₹18', verifiedLabel: 'Demo catalog' },
      Paracetamol: { stock: 95, price: '₹29', verifiedLabel: 'Demo catalog' },
      Cetirizine: { stock: 80, price: '₹16', verifiedLabel: 'Demo catalog' },
      Amoxicillin: { stock: 40, price: '₹88', verifiedLabel: 'Demo catalog' },
    },
  },
  {
    id: 6,
    name_hi: 'ईशान फार्मेसी एंड सुपर मेडिकोज',
    name_en: 'Ishan Pharmacy & Super Medicos',
    address_hi: 'परशुराम चौराहा, ठोकर चौराहा रोड, संतोष नगर, उदयपुर',
    address_en: 'Parshuram Chouraha, Thoker Rd, Santosh Nagar, Udaipur',
    phone: '+91 95879 68124',
    hours_hi: 'सुबह 8:00 से रात 11:00 बजे तक',
    hours_en: 'Mon-Sun: 8:00 AM - 11:00 PM',
    lat: 24.5985,
    lng: 73.728,
    distanceKm: 2.1,
    rating: 4.7,
    capacityStatusLabel: 'Pharmacy only',
    inventory: {
      Paracetamol: { stock: 40, price: '₹30', verifiedLabel: 'Demo catalog' },
      Amoxicillin: { stock: 30, price: '₹92', verifiedLabel: 'Demo catalog' },
      Insulin: { stock: 18, price: '₹415', verifiedLabel: 'Demo catalog' },
      'Dolo 650': { stock: 55, price: '₹30', verifiedLabel: 'Demo catalog' },
      Pantoprazole: { stock: 35, price: '₹60', verifiedLabel: 'Demo catalog' },
    },
  },
  {
    id: 7,
    name_hi: 'संजीवनी जन औषधि केंद्र (सस्ती जेनेरिक दवाई)',
    name_en: 'Sanjeevani Jan Aushadhi Kendra',
    address_hi: 'टाउन हॉल लिंक रोड, कोर्ट चौराहा मार्केट, उदयपुर',
    address_en: 'Town Hall Link Rd, Court Chouraha Market, Udaipur',
    phone: '+91 94142 88102',
    hours_hi: 'सुबह 8:30 से रात 10:00 बजे तक',
    hours_en: '08:30 AM - 10:00 PM',
    lat: 24.587,
    lng: 73.6885,
    distanceKm: 2.4,
    rating: 4.6,
    capacityStatusLabel: 'Pharmacy only',
    inventory: {
      Paracetamol: { stock: 120, price: '₹12', verifiedLabel: 'Demo catalog' },
      ORS: { stock: 95, price: '₹14', verifiedLabel: 'Demo catalog' },
      Metformin: { stock: 60, price: '₹24', verifiedLabel: 'Demo catalog' },
      Cetirizine: { stock: 50, price: '₹10', verifiedLabel: 'Demo catalog' },
      Pantoprazole: { stock: 40, price: '₹35', verifiedLabel: 'Demo catalog' },
    },
  },
];

export function normalizeMedicineQuery(query: string): string {
  const cleaned = query
    .toLowerCase()
    .replace(/\b(need|want|find|medicine|tablet|tablets|give|me|please|for|store|pharmacy)\b/gi, ' ')
    .replace(/(दवाई|चाहिए|कहाँ|मिलेगी|खोजें|मेडिकल|स्टोर)/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  for (const med of MEDICINE_CATALOG) {
    if (med.canonical.toLowerCase().includes(cleaned) || med.aliases.some((a) => cleaned.includes(a))) {
      return med.canonical;
    }
  }
  return cleaned;
}

export function parseMedicinesFromText(rawText: string): Array<{ name: string; category: string; icon: string }> {
  if (!rawText) return [];
  const lower = rawText.toLowerCase();
  const detected: Array<{ name: string; category: string; icon: string }> = [];
  for (const item of MEDICINE_CATALOG) {
    const matched = item.aliases.some((alias) => lower.includes(alias));
    if (matched && !detected.some((d) => d.name === item.canonical)) {
      detected.push({ name: item.canonical, category: item.category, icon: item.icon });
    }
  }
  return detected;
}
