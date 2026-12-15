export type HospitalWingKey = 'aravali_main' | 'lakecity_care' | 'city_children';

export interface IndoorNode {
  x: number;
  y: number;
  pinX?: number;
  pinY?: number;
  hi: string;
  en: string;
  titleHi?: string;
  subHi?: string;
  titleEn?: string;
  subEn?: string;
  box?: { w: number; h: number; color: string; border: string };
}

export interface IndoorPreset {
  start: string;
  end: string;
  label_hi: string;
  label_en: string;
}

export interface IndoorHospitalConfig {
  id: HospitalWingKey;
  name_hi: string;
  name_en: string;
  sub_hi: string;
  sub_en: string;
  floorLabel_hi: string;
  floorLabel_en: string;
  defaultStart: string;
  defaultEnd: string;
  popularPresets: IndoorPreset[];
  nodes: Record<string, IndoorNode>;
  edges: Array<[string, string]>;
}

export const INDOOR_HOSPITALS: Record<HospitalWingKey, IndoorHospitalConfig> = {
  aravali_main: {
    id: 'aravali_main',
    name_hi: 'अरावली लाइफलाइन सुपर-स्पेशलिटी अस्पताल',
    name_en: 'Aravali Lifeline Super-Specialty Hospital',
    sub_hi: 'कार्डियोलॉजी, ट्रॉमा व मल्टी-स्पेशलिटी विंग',
    sub_en: 'Cardiology, Trauma & Multi-Specialty Wing',
    floorLabel_hi: 'भूतल एवं प्रथम तल (Central Lifeline Corridor)',
    floorLabel_en: 'Ground & Wing A (Central Lifeline Corridor)',
    defaultStart: 'main_door',
    defaultEnd: 'ward_13',
    popularPresets: [
      { start: 'main_door', end: 'ward_13', label_hi: 'मेन गेट ➔ वार्ड 13', label_en: 'Main Door ➔ Ward 13' },
      { start: 'main_door', end: 'emergency', label_hi: 'मेन गेट ➔ इमरजेंसी', label_en: 'Main Door ➔ Emergency' },
      { start: 'main_door', end: 'cafeteria', label_hi: 'मेन गेट ➔ कैंटीन', label_en: 'Main Door ➔ Cafeteria' },
      { start: 'ward_13', end: 'pharmacy', label_hi: 'वार्ड 13 ➔ दवाई काउंटर', label_en: 'Ward 13 ➔ Pharmacy' },
    ],
    nodes: {
      main_door: { x: 452, y: 465, pinX: 452, pinY: 505, hi: 'मुख्य दरवाजा (Main Gate)', en: 'Main Entrance / Main Door', titleHi: 'मुख्य दरवाजा', subHi: 'प्रवेश', titleEn: 'MAIN DOOR', subEn: 'Entry', box: { w: 130, h: 52, color: '#DCFCE7', border: '#10B981' } },
      reception: { x: 384, y: 450, pinX: 350, pinY: 390, hi: 'पूछताछ / पर्ची काउंटर', en: 'Reception Desk', titleHi: 'पूछताछ', subHi: 'Reception', titleEn: 'RECEPTION', subEn: 'Helpdesk', box: { w: 120, h: 64, color: '#E0F2FE', border: '#0284C7' } },
      pharmacy: { x: 521, y: 450, pinX: 555, pinY: 390, hi: 'अस्पताल दवाई काउंटर', en: 'Hospital Pharmacy', titleHi: 'दवाई काउंटर', subHi: '24x7 फार्मेसी', titleEn: 'PHARMACY', subEn: '24x7 Meds', box: { w: 120, h: 64, color: '#CCFBF1', border: '#0D9488' } },
      emergency: { x: 245, y: 140, pinX: 135, pinY: 130, hi: 'इमरजेंसी वार्ड (ER)', en: 'Emergency Ward', titleHi: 'इमरजेंसी', subHi: '24x7 क्रिटिकल', titleEn: 'EMERGENCY', subEn: '24x7 ER', box: { w: 155, h: 110, color: '#FEE2E2', border: '#EF4444' } },
      opd: { x: 245, y: 420, pinX: 135, pinY: 420, hi: 'डॉक्टर ओ.पी.डी (OPD)', en: 'Doctor OPD Clinic', titleHi: 'डॉक्टर OPD', subHi: 'कक्ष 101-108', titleEn: 'DOCTOR OPD', subEn: 'Rooms 101-108', box: { w: 155, h: 100, color: '#F1F5F9', border: '#64748B' } },
      lab: { x: 402, y: 245, pinX: 402, pinY: 130, hi: 'एक्स-रे और खून जांच लैब', en: 'X-Ray & Blood Lab', titleHi: 'जांच लैब', subHi: 'X-Ray & Blood', titleEn: 'X-RAY & LAB', subEn: 'Diagnostics', box: { w: 130, h: 100, color: '#DBEAFE', border: '#2563EB' } },
      icu: { x: 540, y: 155, pinX: 540, pinY: 95, hi: 'आई.सी.यू (ICU Ward)', en: 'ICU Unit', titleHi: 'आई.सी.यू (ICU)', subHi: 'क्रिटिकल केयर', titleEn: 'ICU UNIT', subEn: 'Critical Care', box: { w: 115, h: 80, color: '#F3E8FF', border: '#9333EA' } },
      elevator: { x: 540, y: 245, pinX: 540, pinY: 198, hi: 'लिफ्ट और सीढ़ियां', en: 'Lift & Stairs', titleHi: 'लिफ्ट / सीढ़ी', subHi: 'Central', titleEn: 'LIFT & STAIRS', subEn: 'Central', box: { w: 115, h: 62, color: '#E2E8F0', border: '#475569' } },
      ward_10: { x: 660, y: 90, pinX: 770, pinY: 85, hi: 'वार्ड नंबर 10 (जनरल)', en: 'Ward No. 10 (General)', titleHi: 'वार्ड 10', subHi: 'जनरल वार्ड', titleEn: 'WARD NO. 10', subEn: 'General', box: { w: 155, h: 72, color: '#D1FAE5', border: '#059669' } },
      ward_12: { x: 660, y: 190, pinX: 770, pinY: 188, hi: 'वार्ड नंबर 12 (बच्चे)', en: 'Ward No. 12 (Pediatrics)', titleHi: 'वार्ड 12', subHi: 'बाल वार्ड', titleEn: 'WARD NO. 12', subEn: 'Pediatrics', box: { w: 155, h: 72, color: '#D1FAE5', border: '#059669' } },
      cafeteria: { x: 660, y: 370, pinX: 770, pinY: 370, hi: 'कैंटीन / भोजन', en: 'Cafeteria & Food', titleHi: 'कैंटीन', subHi: 'भोजन', titleEn: 'CAFETERIA', subEn: 'Meals', box: { w: 155, h: 72, color: '#FEF3C7', border: '#D97706' } },
      ward_13: { x: 660, y: 472, pinX: 770, pinY: 472, hi: '★ वार्ड नंबर 13 (दिल का वार्ड)', en: '★ Ward No. 13 (Cardiology)', titleHi: '★ वार्ड 13', subHi: 'कार्डियोलॉजी', titleEn: '★ WARD 13', subEn: 'Cardiology', box: { w: 155, h: 76, color: '#CCFBF1', border: '#0F766E' } },

      c_gate: { x: 452, y: 450, hi: 'मेन गेट लॉबी', en: 'Main Lobby' },
      c_center: { x: 452, y: 280, hi: 'मुख्य गलियारा', en: 'Central Corridor' },
      c_elev: { x: 540, y: 280, hi: 'लिफ्ट के सामने', en: 'Elevator Lobby' },
      c_west_mid: { x: 277, y: 280, hi: 'बाएं गलियारे का मोड़', en: 'West Junction' },
      c_west_top: { x: 277, y: 140, hi: 'इमरजेंसी गलियारा', en: 'Emergency Hall' },
      c_west_bot: { x: 277, y: 420, hi: 'ओ.पी.डी गलियारा', en: 'OPD Hall' },
      c_east_mid: { x: 627, y: 280, hi: 'दाएं गलियारे का मोड़', en: 'East Junction' },
      c_east_top1: { x: 627, y: 190, hi: 'वार्ड 12 के सामने', en: 'Near Ward 12' },
      c_east_top2: { x: 627, y: 90, hi: 'वार्ड 10 के सामने', en: 'Near Ward 10' },
      c_east_bot1: { x: 627, y: 370, hi: 'कैंटीन के सामने', en: 'Cafeteria Hall' },
      c_east_bot2: { x: 627, y: 472, hi: 'वार्ड नंबर 13 गेट', en: 'Ward 13 Entry' },
    },
    edges: [
      ['main_door', 'c_gate'], ['reception', 'c_gate'], ['pharmacy', 'c_gate'],
      ['c_gate', 'c_center'], ['lab', 'c_center'], ['c_center', 'c_west_mid'],
      ['c_center', 'c_elev'], ['c_elev', 'elevator'], ['elevator', 'icu'],
      ['c_elev', 'c_east_mid'], ['c_west_mid', 'c_west_top'], ['c_west_top', 'emergency'],
      ['c_west_mid', 'c_west_bot'], ['c_west_bot', 'opd'], ['c_east_mid', 'c_east_top1'],
      ['c_east_top1', 'ward_12'], ['c_east_top1', 'c_east_top2'], ['c_east_top2', 'ward_10'],
      ['c_east_mid', 'c_east_bot1'], ['c_east_bot1', 'cafeteria'], ['c_east_bot1', 'c_east_bot2'],
      ['c_east_bot2', 'ward_13'],
    ],
  },
  lakecity_care: {
    id: 'lakecity_care',
    name_hi: 'लेकसिटी केयर हॉस्पिटल एंड ट्रॉमा सेंटर',
    name_en: 'Lakecity Care Hospital & Trauma Hub',
    sub_hi: 'ऑर्थोपेडिक्स, न्यूरो एवं इमरजेंसी सर्जरी विंग',
    sub_en: 'Orthopedics, Neuro & Emergency Surgery Wing',
    floorLabel_hi: 'ट्रॉमा एक्सप्रेसवे तल (Trauma Wing)',
    floorLabel_en: 'Trauma Expressway Floor (Surgical Wing)',
    defaultStart: 't_gate',
    defaultEnd: 'ot_complex',
    popularPresets: [
      { start: 't_gate', end: 'ot_complex', label_hi: 'एम्बुलेंस गेट ➔ OT', label_en: 'Trauma Gate ➔ OT' },
      { start: 't_gate', end: 'trauma_bay', label_hi: 'गेट ➔ ट्रॉमा बे', label_en: 'Gate ➔ Trauma Bay' },
      { start: 't_gate', end: 'ct_scan', label_hi: 'गेट ➔ CT / MRI', label_en: 'Gate ➔ CT & MRI' },
      { start: 'neuro_ward', end: 't_pharmacy', label_hi: 'न्यूरो ➔ फार्मेसी', label_en: 'Neuro ➔ Pharmacy' },
    ],
    nodes: {
      t_gate: { x: 120, y: 465, pinX: 120, pinY: 500, hi: 'एम्बुलेंस एवं ट्रॉमा गेट', en: 'Ambulance & Trauma Gate', titleHi: 'ट्रॉमा गेट', subHi: 'प्रवेश', titleEn: 'TRAUMA GATE', subEn: 'Ambulance', box: { w: 140, h: 64, color: '#DCFCE7', border: '#10B981' } },
      trauma_bay: { x: 120, y: 220, pinX: 120, pinY: 130, hi: 'रेड ट्रॉमा बे (Critical)', en: 'Red Trauma Resuscitation', titleHi: 'ट्रॉमा बे', subHi: '24x7', titleEn: 'TRAUMA BAY', subEn: 'Critical', box: { w: 145, h: 92, color: '#FEE2E2', border: '#EF4444' } },
      ct_scan: { x: 340, y: 120, pinX: 340, pinY: 105, hi: 'सीटी स्कैन व एमआरआई', en: 'CT Scan & 3T MRI', titleHi: 'CT व MRI', subHi: 'रेडियोलॉजी', titleEn: 'CT & 3T MRI', subEn: 'Imaging', box: { w: 145, h: 80, color: '#DBEAFE', border: '#2563EB' } },
      ot_complex: { x: 620, y: 120, pinX: 745, pinY: 105, hi: 'मुख्य ऑपरेशन थिएटर (OT)', en: 'Modular Operation Theater', titleHi: 'मॉड्यूलर OT', subHi: 'सर्जरी', titleEn: 'MODULAR OT', subEn: 'Surgery', box: { w: 160, h: 85, color: '#F3E8FF', border: '#9333EA' } },
      t_pharmacy: { x: 340, y: 465, pinX: 340, pinY: 430, hi: '24x7 ट्रॉमा फार्मेसी', en: '24x7 Trauma Pharmacy', titleHi: 'फार्मेसी', subHi: '24x7', titleEn: 'PHARMACY', subEn: 'Trauma Meds', box: { w: 135, h: 72, color: '#CCFBF1', border: '#0D9488' } },
      blood_bank: { x: 520, y: 465, pinX: 520, pinY: 430, hi: 'ब्लड बैंक यूनिट', en: 'Blood Bank & Plasma', titleHi: 'ब्लड बैंक', subHi: '24x7', titleEn: 'BLOOD BANK', subEn: 'Plasma', box: { w: 140, h: 72, color: '#FEE2E2', border: '#DC2626' } },
      neuro_ward: { x: 740, y: 260, pinX: 755, pinY: 260, hi: 'न्यूरो एवं स्पाइन वार्ड', en: 'Neuro & Spine Ward', titleHi: 'न्यूरो वार्ड', subHi: 'स्पाइन', titleEn: 'NEURO WARD', subEn: 'Spine Care', box: { w: 150, h: 80, color: '#E0F2FE', border: '#0284C7' } },
      ortho_ward: { x: 740, y: 465, pinX: 755, pinY: 465, hi: 'ऑर्थोपेडिक केयर', en: 'Orthopedic & Fracture', titleHi: 'हड्डी वार्ड', subHi: 'ऑर्थो', titleEn: 'ORTHO WARD', subEn: 'Fracture', box: { w: 150, h: 76, color: '#D1FAE5', border: '#059669' } },
      t_c_gate: { x: 120, y: 440, hi: 'ट्रॉमा लॉबी', en: 'Trauma Foyer' },
      t_c_mid_w: { x: 120, y: 290, hi: 'इमरजेंसी कॉरीडोर', en: 'Emergency Hallway' },
      t_c_center: { x: 440, y: 290, hi: 'सेंट्रल ट्रॉमा एक्सप्रेसवे', en: 'Central Trauma Concourse' },
      t_c_top: { x: 440, y: 170, hi: 'सर्जरी जंक्शन', en: 'Surgical Junction' },
      t_c_bot: { x: 440, y: 440, hi: 'सपोर्ट हॉलवे', en: 'Support Services Hall' },
      t_c_east: { x: 670, y: 290, hi: 'स्पेशलिटी विंग', en: 'Inpatient Wing' },
    },
    edges: [
      ['t_gate', 't_c_gate'], ['t_c_gate', 't_c_mid_w'], ['t_c_mid_w', 'trauma_bay'],
      ['t_c_mid_w', 't_c_center'], ['t_c_center', 't_c_top'], ['t_c_top', 'ct_scan'],
      ['t_c_top', 'ot_complex'], ['t_c_center', 't_c_bot'], ['t_c_bot', 't_pharmacy'],
      ['t_c_bot', 'blood_bank'], ['t_c_center', 't_c_east'], ['t_c_east', 'neuro_ward'],
      ['t_c_east', 'ortho_ward'],
    ],
  },
  city_children: {
    id: 'city_children',
    name_hi: 'उदयपुर सिटी चिल्ड्रेन एवं मदर हॉस्पिटल',
    name_en: 'Udaipur City Children & Mother Hospital',
    sub_hi: 'शिशु रोग (Pediatrics), NICU एवं मातृत्व देखभाल विंग',
    sub_en: 'Pediatrics, NICU & Comprehensive Maternity Wing',
    floorLabel_hi: 'मदर एंड चाइल्ड केयर विंग',
    floorLabel_en: 'Mother & Child Care Concourse',
    defaultStart: 'k_gate',
    defaultEnd: 'nicu_icu',
    popularPresets: [
      { start: 'k_gate', end: 'nicu_icu', label_hi: 'द्वार ➔ NICU यूनिट', label_en: 'Gate ➔ NICU Unit' },
      { start: 'k_gate', end: 'pediatric_opd', label_hi: 'द्वार ➔ बाल OPD', label_en: 'Gate ➔ Pediatric OPD' },
      { start: 'k_gate', end: 'maternity_ward', label_hi: 'द्वार ➔ प्रसूति वार्ड', label_en: 'Gate ➔ Maternity' },
      { start: 'maternity_ward', end: 'vaccine_clinic', label_hi: 'प्रसूति ➔ टीका केंद्र', label_en: 'Maternity ➔ Vaccines' },
    ],
    nodes: {
      k_gate: { x: 450, y: 465, pinX: 450, pinY: 500, hi: 'हॉस्पिटल स्वागत द्वार', en: 'Hospital Welcome Foyer', titleHi: 'स्वागत द्वार', subHi: 'प्रवेश', titleEn: 'WELCOME GATE', subEn: 'Main Entry', box: { w: 150, h: 58, color: '#DCFCE7', border: '#10B981' } },
      pediatric_opd: { x: 150, y: 420, pinX: 145, pinY: 420, hi: 'बाल रोग ओ.पी.डी', en: 'Pediatric OPD Clinic', titleHi: 'बाल OPD', subHi: 'शिशु विशेषज्ञ', titleEn: 'PEDIATRIC OPD', subEn: 'Clinics', box: { w: 155, h: 86, color: '#E0F2FE', border: '#0284C7' } },
      play_area: { x: 150, y: 150, pinX: 145, pinY: 130, hi: 'प्ले थेरेपी जोन', en: 'Kids Play & Therapy', titleHi: 'प्ले जोन', subHi: 'थेरेपी', titleEn: 'PLAY ZONE', subEn: 'Sensory', box: { w: 155, h: 84, color: '#FEF3C7', border: '#D97706' } },
      vaccine_clinic: { x: 450, y: 150, pinX: 450, pinY: 110, hi: 'राष्ट्रीय टीकाकरण केंद्र', en: 'Immunization Hub', titleHi: 'टीकाकरण', subHi: 'Vaccines', titleEn: 'VACCINATION', subEn: 'Immunization', box: { w: 150, h: 78, color: '#CCFBF1', border: '#0D9488' } },
      nicu_icu: { x: 740, y: 150, pinX: 755, pinY: 120, hi: 'नवजात NICU यूनिट', en: 'Neonatal ICU (NICU)', titleHi: 'नवजात NICU', subHi: 'Level III', titleEn: 'NICU UNIT', subEn: 'Neonatal', box: { w: 155, h: 86, color: '#FEE2E2', border: '#EF4444' } },
      maternity_ward: { x: 740, y: 420, pinX: 755, pinY: 420, hi: 'प्रसूति एवं मातृत्व सुइट्स', en: 'Maternity & Mother Suites', titleHi: 'प्रसूति वार्ड', subHi: 'मातृत्व', titleEn: 'MATERNITY', subEn: 'Mother Suites', box: { w: 155, h: 86, color: '#F3E8FF', border: '#9333EA' } },
      k_pharmacy: { x: 330, y: 320, pinX: 315, pinY: 320, hi: 'पीडियाट्रिक फार्मेसी', en: 'Pediatric Pharmacy', titleHi: 'दवाई काउंटर', subHi: 'शिशु', titleEn: 'KIDS PHARMACY', subEn: 'Meds', box: { w: 135, h: 66, color: '#D1FAE5', border: '#059669' } },
      feeding_lounge: { x: 570, y: 320, pinX: 585, pinY: 320, hi: 'स्तनपान व रेस्ट लाउंज', en: 'Mother Nursing Lounge', titleHi: 'नर्सिंग लाउंज', subHi: 'आराम कक्ष', titleEn: 'NURSING', subEn: 'Lounge', box: { w: 135, h: 66, color: '#FCE7F3', border: '#DB2777' } },
      k_c_gate: { x: 450, y: 430, hi: 'रिसेप्शन लॉबी', en: 'Kids Reception' },
      k_c_center: { x: 450, y: 260, hi: 'सेंट्रल कॉरिडोर', en: 'Central Rainbow Concourse' },
      k_c_west: { x: 230, y: 260, hi: 'ओपीडी कॉरिडोर', en: 'West Clinic Hall' },
      k_c_east: { x: 670, y: 260, hi: 'NICU व प्रसूति कॉरिडोर', en: 'East Neonatal Wing' },
    },
    edges: [
      ['k_gate', 'k_c_gate'], ['k_c_gate', 'k_c_center'], ['k_c_center', 'k_pharmacy'],
      ['k_c_center', 'feeding_lounge'], ['k_c_center', 'vaccine_clinic'],
      ['k_c_center', 'k_c_west'], ['k_c_west', 'pediatric_opd'], ['k_c_west', 'play_area'],
      ['k_c_center', 'k_c_east'], ['k_c_east', 'nicu_icu'], ['k_c_east', 'maternity_ward'],
    ],
  },
};
