declare function require(id: string): any;
const assert = require('node:assert/strict');
import { extractLocationFromTranscript } from '../src/services/extractLocation';
import { computeIndoorRoute } from '../src/services/indoorPathfinder';
import { evaluateAll15Hazards } from '../src/services/drishtiEngine';
import { SEASONAL_PRESETS } from '../src/data/drishtiData';
import { normalizeMedicineQuery, parseMedicinesFromText } from '../src/data/hospitalsAndPharmacies';

let passed = 0;
function check(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

check('extractLocationFromTranscript handles English landmark + village', () => {
  const loc = extractLocationFromTranscript('Bike accident near Surajpole highway, one injured');
  assert.ok(loc.rawText.toLowerCase().includes('surajpole'));
  assert.ok(loc.landmark.toLowerCase().includes('highway'));
});

check('extractLocationFromTranscript handles Hindi landmark phrase', () => {
  const loc = extractLocationFromTranscript('सूरजपोल चौराहा के पास एक्सीडेंट हुआ है');
  assert.ok(loc.rawText.includes('के पास'));
  assert.ok(loc.landmark.includes('चौराहा'));
});

check('computeIndoorRoute calculates Main Door -> Ward 13 on aravali_main', () => {
  const route = computeIndoorRoute('aravali_main', 'main_door', 'ward_13', 'en');
  assert.equal(route.safeStart, 'main_door');
  assert.equal(route.safeEnd, 'ward_13');
  assert.equal(route.path[0], 'main_door');
  assert.equal(route.path[route.path.length - 1], 'ward_13');
  assert.ok(route.meters > 20);
  assert.ok(route.directions.length >= 4);
  assert.ok(route.spokenRoute.includes('Ward No. 13'));
});

check('computeIndoorRoute works for Lakecity Care & City Children wings', () => {
  const r2 = computeIndoorRoute('lakecity_care', 't_gate', 'ot_complex', 'en');
  assert.equal(r2.path[r2.path.length - 1], 'ot_complex');
  const r3 = computeIndoorRoute('city_children', 'k_gate', 'nicu_icu', 'hi');
  assert.equal(r3.path[r3.path.length - 1], 'nicu_icu');
  assert.ok(r3.spokenRoute.includes('NICU'));
});

check('evaluateAll15Hazards evaluates all 15 zones and Peak Monsoon Surge escalates HZ-01', () => {
  const base = evaluateAll15Hazards(SEASONAL_PRESETS[0]);
  assert.equal(base.rankedZones.length, 15);
  const monsoon = evaluateAll15Hazards(SEASONAL_PRESETS[1]);
  const snake = monsoon.rankedZones.find((z) => z.code === 'HZ-01');
  assert.ok(snake && snake.risk_score >= 90);
  assert.ok(monsoon.totalDeficitUnits > base.totalDeficitUnits);
});

check('Medicine normalizer and Rx parser recognize canonical drugs & Hindi query cleanup', () => {
  assert.equal(normalizeMedicineQuery('need insulin medicine please'), 'Insulin');
  assert.equal(normalizeMedicineQuery('crocin tablet'), 'Paracetamol');
  const meds = parseMedicinesFromText('Tab Dolo 650mg BD, Electral ORS sachet, Pan 40');
  const names = meds.map((m) => m.name);
  assert.ok(names.includes('Dolo 650'));
  assert.ok(names.includes('ORS'));
  assert.ok(names.includes('Pantoprazole'));
});

console.log(`\nAll ${passed} domain test suites passed.`);
