import type { EmergencySeverity, Language, SbarSummary } from '../types';

export interface TriageScenario {
  scenarioId: string;
  keywords: string[];
  incidentTypeEn: string;
  incidentTypeHi: string;
  suggestedUrgency: EmergencySeverity;
  sbar: SbarSummary;
  firstAidEn: string[];
  firstAidHi: string[];
  symptomsDefaultEn: string[];
  symptomsDefaultHi: string[];
}

export const TRIAGE_SCENARIOS: TriageScenario[] = [
  {
    scenarioId: 'road-accident',
    keywords: ['accident', 'bike', 'car', 'crash', 'collision', 'bleeding', 'एक्सीडेंट', 'बाइक', 'गाड़ी', 'टक्कर', 'चोट', 'खून', 'सड़क'],
    incidentTypeEn: 'Road traffic trauma',
    incidentTypeHi: 'सड़क दुर्घटना / चोट',
    suggestedUrgency: 'CRITICAL',
    sbar: {
      situation: 'Caller reports a road traffic collision with suspected injury.',
      background: 'Traffic trauma reported; further clinical vitals require responder verification.',
      assessment: 'Suggested CRITICAL priority pending human dispatcher review due to potential internal or trauma injuries.',
      recommendation: 'Verify caller safety, dispatch ambulance, and alert trauma-capable hospital.',
    },
    firstAidEn: [
      'Call 112 or 108 immediately if anyone is unconscious or bleeding heavily.',
      'Keep the scene safe and warn oncoming traffic.',
      'Keep the injured person still; do not move them unless in immediate fire/traffic danger.',
      'Apply gentle, firm pressure with a clean cloth on visible bleeding if safe.',
    ],
    firstAidHi: [
      'यदि कोई बेहोश है या अधिक खून बह रहा है तो तुरंत 112 या 108 पर कॉल करें।',
      'घटनास्थल को सुरक्षित रखें और आने वाले वाहनों को सावधान करें।',
      'घायल व्यक्ति को स्थिर रखें; जब तक तुरंत खतरा न हो उन्हें हिलाएं नहीं।',
      'यदि सुरक्षित हो तो बहते खून पर साफ कपड़े से हल्का दबाव बनाएं।',
    ],
    symptomsDefaultEn: ['Trauma / injury reported', 'Possible bleeding'],
    symptomsDefaultHi: ['सड़क चोट की सूचना', 'संभावित रक्तस्राव'],
  },
  {
    scenarioId: 'snakebite',
    keywords: ['snake', 'bite', 'venom', 'सांप', 'साँप', 'काट', 'जहर', 'ज़हर'],
    incidentTypeEn: 'Suspected snakebite',
    incidentTypeHi: 'संभावित सांप का काटना',
    suggestedUrgency: 'CRITICAL',
    sbar: {
      situation: 'Caller reports a suspected snakebite requiring urgent evaluation.',
      background: 'Rural/field exposure reported; envenomation status must be verified by medical staff.',
      assessment: 'Suggested CRITICAL priority pending human review; anti-snake venom evaluation is time-sensitive.',
      recommendation: 'Dispatch rapid transport to an ASV-equipped CHC/hospital and advise immobilization.',
    },
    firstAidEn: [
      'Call 112 or 108 right away.',
      'Keep the person calm and completely still; immobilize the bitten limb below heart level.',
      'Remove rings, bangles, or tight clothing near the bite before swelling.',
      'Do NOT cut, suck, apply ice, or tie a tight tourniquet.',
    ],
    firstAidHi: [
      'तुरंत 112 या 108 पर कॉल करें।',
      'व्यक्ति को शांत और स्थिर रखें; काटे गए अंग को हिलने न दें।',
      'सूजन आने से पहले अंगूठी, चूड़ी या तंग कपड़े हटा दें।',
      'घाव को काटें नहीं, चूसें नहीं, बर्फ न लगाएं और कसकर पट्टी न बांधें।',
    ],
    symptomsDefaultEn: ['Suspected bite', 'Anxiety / swelling risk'],
    symptomsDefaultHi: ['सांप के काटने की आशंका', 'सूजन का जोखिम'],
  },
  {
    scenarioId: 'cardiac-emergency',
    keywords: ['chest', 'heart', 'breathing', 'breath', 'sweating', 'सीने', 'दिल', 'दर्द', 'सांस', 'घबराहट'],
    incidentTypeEn: 'Chest pain or breathing difficulty',
    incidentTypeHi: 'सीने में दर्द या सांस की तकलीफ',
    suggestedUrgency: 'CRITICAL',
    sbar: {
      situation: 'Caller reports acute chest pain or breathing difficulty.',
      background: 'Cardiopulmonary warning symptoms reported; medical diagnosis not confirmed.',
      assessment: 'Suggested CRITICAL priority pending clinician/dispatcher triage.',
      recommendation: 'Dispatch cardiac-capable ambulance immediately and notify emergency department.',
    },
    firstAidEn: [
      'Call 112 or 108 immediately and keep phone on speaker.',
      'Help the person rest sitting upright or in the most comfortable breathing position.',
      'Loosen tight collar or waist clothing and monitor responsiveness.',
      'Do not give food, water, or unprescribed medication unless directed by emergency medical staff.',
    ],
    firstAidHi: [
      'तुरंत 112 या 108 पर कॉल करें और फोन स्पीकर पर रखें।',
      'व्यक्ति को आरामदायक स्थिति (बैठे हुए) में विश्राम कराएं।',
      'गले या कमर के तंग कपड़े ढीले करें और सांस पर नजर रखें।',
      'चिकित्सकीय सलाह के बिना भोजन, पानी या कोई दवाई न दें।',
    ],
    symptomsDefaultEn: ['Chest discomfort', 'Shortness of breath'],
    symptomsDefaultHi: ['सीने में दर्द/दबाव', 'सांस लेने में कठिनाई'],
  },
  {
    scenarioId: 'burn-injury',
    keywords: ['burn', 'fire', 'scald', 'जल', 'आग', 'झुलस'],
    incidentTypeEn: 'Burn injury',
    incidentTypeHi: 'जलने / झुलसने की चोट',
    suggestedUrgency: 'HIGH',
    sbar: {
      situation: 'Caller reports a burn injury.',
      background: 'Burn depth, area percentage, and airway involvement need clinical inspection.',
      assessment: 'Suggested HIGH priority pending human review; escalate if face, airway, or large area involved.',
      recommendation: 'Coordinate burn care transport and advise safe cooling with clean running water.',
    },
    firstAidEn: [
      'Move away from heat/flame source only if safe.',
      'Cool the burned area with clean, cool running water for up to 20 minutes.',
      'Remove loose jewelry/clothing not stuck to the skin.',
      'Cover loosely with clean cloth; never apply ice, toothpaste, oil, or butter.',
    ],
    firstAidHi: [
      'सुरक्षित होने पर ही आग या गर्मी के स्रोत से दूर हटें।',
      'जले हुए हिस्से पर 20 मिनट तक साफ, ठंडा बहता पानी डालें।',
      'त्वचा से न चिपके हुए ढीले कपड़े या गहने हटा दें।',
      'साफ कपड़े से हल्का ढकें; बर्फ, टूथपेस्ट, तेल या क्रीम न लगाएं।',
    ],
    symptomsDefaultEn: ['Thermal burn injury'],
    symptomsDefaultHi: ['जलने की चोट'],
  },
  {
    scenarioId: 'maternal-emergency',
    keywords: ['pregnant', 'labor', 'labour', 'delivery', 'contraction', 'गर्भवती', 'प्रसव', 'डिलीवरी'],
    incidentTypeEn: 'Pregnancy / maternal emergency',
    incidentTypeHi: 'गर्भावस्था / प्रसव आपातकाल',
    suggestedUrgency: 'CRITICAL',
    sbar: {
      situation: 'Caller reports an urgent pregnancy or labor-related emergency.',
      background: 'Obstetric complaint reported; gestational age and vitals require clinical verification.',
      assessment: 'Suggested CRITICAL priority pending dispatcher & obstetric review.',
      recommendation: 'Dispatch transport to a maternity/obstetric-capable hospital immediately.',
    },
    firstAidEn: [
      'Call 112 or 108 and describe the pregnancy emergency clearly.',
      'Help the mother rest comfortably on her left side if tolerated.',
      'Keep her calm, warm, and accompanied while awaiting ambulance.',
      'Do not give food, drink, or unprescribed medication.',
    ],
    firstAidHi: [
      '112 या 108 पर कॉल करें और गर्भावस्था की स्थिति स्पष्ट बताएं।',
      'महिला को आराम से बाईं करवट लिटाएं।',
      'एम्बुलेंस आने तक उन्हें शांत और गर्म रखें।',
      'बिना डॉक्टर के निर्देश के भोजन, पानी या दवाई न दें।',
    ],
    symptomsDefaultEn: ['Obstetric / labor urgency'],
    symptomsDefaultHi: ['प्रसव / मातृत्व आपातकाल'],
  },
];

export const UNSPECIFIED_SCENARIO: TriageScenario = {
  scenarioId: 'undifferentiated-emergency',
  keywords: [],
  incidentTypeEn: 'General medical emergency (needs human review)',
  incidentTypeHi: 'चिकित्सा आपातकाल (मानव समीक्षा आवश्यक)',
  suggestedUrgency: 'HIGH',
  sbar: {
    situation: 'Caller reported an emergency requiring prompt human triage.',
    background: 'Reported description needs dispatcher confirmation of symptoms and patient vitals.',
    assessment: 'Suggested HIGH priority for human dispatcher review; automated extraction alone is insufficient.',
    recommendation: 'Call back promptly to confirm symptoms, consciousness, and landmark location.',
  },
  firstAidEn: [
    'If the person is in immediate danger, call 112 or 108 now.',
    'Stay with the person and monitor breathing and responsiveness.',
    'Do not move them unless their current location is unsafe.',
    'Wait for dispatcher or emergency operator instructions before giving food or medicine.',
  ],
  firstAidHi: [
    'यदि व्यक्ति तुरंत खतरे में है तो अभी 112 या 108 पर कॉल करें।',
    'व्यक्ति के पास रहें और उनकी सांस व होश की निगरानी करें।',
    'जब तक जगह असुरक्षित न हो, उन्हें हिलाएं नहीं।',
    'आपातकालीन ऑपरेटर के निर्देश के बिना कुछ खाने या दवाई न दें।',
  ],
  symptomsDefaultEn: ['Symptoms require dispatcher verification'],
  symptomsDefaultHi: ['लक्षणों की पुष्टि आवश्यक'],
};

export function getSafeGeneralGuidance(scenario: TriageScenario, lang: Language): string[] {
  return lang === 'hi' ? scenario.firstAidHi : scenario.firstAidEn;
}
