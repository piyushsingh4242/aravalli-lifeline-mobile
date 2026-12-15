import type { ReportedLocation } from '../types';

const LANDMARKS = [
  'railway station',
  'bus stand',
  'petrol pump',
  'police station',
  'bus stop',
  'हाईवे',
  'राजमार्ग',
  'सड़क',
  'पुल',
  'अस्पताल',
  'स्कूल',
  'मंदिर',
  'मस्जिद',
  'बस स्टैंड',
  'बस अड्डा',
  'रेलवे स्टेशन',
  'स्टेशन',
  'बाजार',
  'बाज़ार',
  'कुआं',
  'कुएं',
  'खेत',
  'पेट्रोल पंप',
  'चौराहा',
  'चौक',
  'highway',
  'road',
  'bridge',
  'hospital',
  'school',
  'temple',
  'mosque',
  'church',
  'market',
  'well',
  'farm',
  'intersection',
  'circle',
  'nh-27',
  'nh-58',
  'nh27',
  'nh58',
];

const ENGLISH_PREFIX = /^(?:near|at|in|around|beside|opposite|behind|next to)\s+/i;
const HINDI_SUFFIX = /\s*(?:के पास|के नज़दीक|के नजदीक|नज़दीक|नजदीक|के सामने|सामने|में|के बाहर)\s*$/u;
const GENERIC_LOCATION_WORDS = new Set([
  'village',
  'town',
  'city',
  'near',
  'at',
  'in',
  'the',
  'a',
  'an',
  'गांव',
  'गाँव',
  'ग्राम',
  'शहर',
  'कस्बा',
  'के',
  'का',
  'की',
  'पास',
  'में',
]);

function findRawLocation(transcript: string): string {
  const english = /(?:near|at|in|around|beside|opposite|behind|next to)\s+([^,.!?;\n]{2,90})/iu.exec(transcript);
  if (english) {
    const candidate = english[0]
      .split(/\b(?:where|and|accident|crash|injured|एक्सीडेंट|दुर्घटना|चोट)\b/i)[0]
      .trim();
    return candidate.replace(/[.,!?;]+$/, '').trim();
  }

  const hindiEnding = /(?:के पास|के नज़दीक|के नजदीक|नज़दीक|नजदीक|के सामने|सामने|में|के बाहर)/gu;
  const endings = [...transcript.matchAll(hindiEnding)];
  const ending = endings[0];
  if (!ending || ending.index === undefined) return '';

  const prefix = transcript.slice(0, ending.index).trim().split(/\s+/).slice(-5).join(' ');
  return `${prefix} ${ending[0]}`.trim();
}

function extractLandmark(rawText: string): string {
  const lower = rawText.toLocaleLowerCase();
  for (const landmark of LANDMARKS) {
    const index = lower.indexOf(landmark.toLocaleLowerCase());
    if (index >= 0) return rawText.slice(index, index + landmark.length);
  }
  return '';
}

function extractVillageOrTown(rawText: string, landmark: string): string {
  let name = rawText.replace(ENGLISH_PREFIX, '').replace(HINDI_SUFFIX, '').trim();
  if (landmark) {
    name = name.replace(new RegExp(landmark.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'iu'), ' ');
  }
  name = name
    .replace(/\b(?:near|at|in|the|village|town|city)\b/giu, ' ')
    .replace(/(?:के पास|के नज़दीक|के नजदीक|नज़दीक|नजदीक|के सामने|सामने|में|के बाहर|गांव|गाँव|ग्राम|शहर|कस्बा)/gu, ' ')
    .replace(/[,.!?;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!name || name.split(' ').every((word) => GENERIC_LOCATION_WORDS.has(word.toLocaleLowerCase()))) {
    return '';
  }
  return name;
}

export function extractLocationFromTranscript(transcript: string): ReportedLocation {
  const rawText = findRawLocation(transcript);
  if (!rawText) return { rawText: '', landmark: '', villageOrTown: '' };

  const landmark = extractLandmark(rawText);
  return {
    rawText,
    landmark,
    villageOrTown: extractVillageOrTown(rawText, landmark),
  };
}
