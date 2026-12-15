import * as FileSystem from 'expo-file-system/legacy';
import { TRIAGE_SCENARIOS, UNSPECIFIED_SCENARIO, getSafeGeneralGuidance } from '../data/triageScenarios';
import { extractLocationFromTranscript } from './extractLocation';
import { captureHardwareTelemetry } from './deviceTelemetry';
import type {
  AIModelSpec,
  AIProfilingMetrics,
  EmergencySeverity,
  ExtractedEmergencyReport,
  GpsCoordinate,
  Language,
} from '../types';

// Evaluated Small Language Models (GGUF quantized, Apache-2.0 licensed)
export const SUPPORTED_ON_DEVICE_MODELS: AIModelSpec[] = [
  {
    id: 'qwen2.5-0.5b-q4km',
    name: 'Qwen2.5-0.5B-Instruct (Q4_K_M)',
    parameterCount: '494M params',
    quantization: 'Q4_K_M',
    fileName: 'qwen2.5-0.5b-instruct-q4_k_m.gguf',
    downloadUrl:
      'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf',
    approxSizeMb: 398,
    minRecommendedRamMb: 1500,
    license: 'Apache-2.0',
    languages: 'English + Hindi + Multilingual',
    description:
      'Selected primary model: 4-bit K-quant GGUF balances Hindi/English comprehension and strict JSON extraction under ~400 MB storage.',
  },
  {
    id: 'smollm2-360m-q4km',
    name: 'SmolLM2-360M-Instruct (Q4_K_M)',
    parameterCount: '362M params',
    quantization: 'Q4_K_M',
    fileName: 'SmolLM2-360M-Instruct-Q4_K_M.gguf',
    downloadUrl:
      'https://huggingface.co/bartowski/SmolLM2-360M-Instruct-GGUF/resolve/main/SmolLM2-360M-Instruct-Q4_K_M.gguf',
    approxSizeMb: 258,
    minRecommendedRamMb: 1024,
    license: 'Apache-2.0',
    languages: 'English primary',
    description:
      'Ultra-compact alternative for budget 2–3 GB RAM Android phones; faster load time with smaller footprint.',
  },
];

const MODEL_DIR = `${FileSystem.documentDirectory || ''}ondevice_models/`;

export interface LlamaContextLike {
  completion(
    params: {
      prompt?: string;
      messages?: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
      n_predict?: number;
      temperature?: number;
      stop?: string[];
    },
    callback?: (data: { token: string }) => void,
  ): Promise<{
    text: string;
    timings?: {
      predicted_ms?: number;
      predicted_n?: number;
      predicted_per_second?: number;
      prompt_n?: number;
    };
  }>;
  release(): Promise<void>;
}

let activeContext: LlamaContextLike | null = null;
let activeModelId: string | null = null;
let lastMetrics: AIProfilingMetrics = {
  modelId: null,
  modelLoaded: false,
  modelLoadMs: null,
  lastInferenceMs: null,
  lastTokensPerSec: null,
  lastPromptTokens: null,
  lastCompletionTokens: null,
  engineMode: 'LOCAL_DETERMINISTIC_FALLBACK',
  ramBeforeLoadMb: null,
  ramAfterLoadMb: null,
  ramDeltaMb: null,
};

function getLlamaModule(): { initLlama: (opts: any) => Promise<LlamaContextLike> } | null {
  try {
    // Dynamic require so tests/web/Expo Go do not crash if native JNI isn't linked
    const mod = require('llama.rn');
    if (mod && typeof mod.initLlama === 'function') return mod;
    return null;
  } catch {
    return null;
  }
}

export function isLlamaNativeRuntimeAvailable(): boolean {
  return getLlamaModule() !== null;
}

export function getProfilingMetrics(): AIProfilingMetrics {
  return { ...lastMetrics };
}

export async function getModelLocalPath(spec: AIModelSpec): Promise<string> {
  return `${MODEL_DIR}${spec.fileName}`;
}

export async function isModelDownloaded(spec: AIModelSpec): Promise<{ exists: boolean; sizeMb: number }> {
  const path = await getModelLocalPath(spec);
  try {
    const info = await FileSystem.getInfoAsync(path);
    if (info.exists && 'size' in info && typeof info.size === 'number' && info.size > 10_000_000) {
      return { exists: true, sizeMb: +(info.size / (1024 * 1024)).toFixed(1) };
    }
  } catch {
    // ignore
  }
  return { exists: false, sizeMb: 0 };
}

export async function downloadModelToDevice(
  spec: AIModelSpec,
  onProgress?: (pct: number) => void,
): Promise<string> {
  await FileSystem.makeDirectoryAsync(MODEL_DIR, { intermediates: true });
  const targetPath = await getModelLocalPath(spec);
  const downloadResumable = FileSystem.createDownloadResumable(
    spec.downloadUrl,
    targetPath,
    {},
    (progress) => {
      if (progress.totalBytesExpectedToWrite > 0 && onProgress) {
        onProgress(Math.round((progress.totalBytesWritten / progress.totalBytesExpectedToWrite) * 100));
      }
    },
  );
  const result = await downloadResumable.downloadAsync();
  if (!result || !result.uri) throw new Error('Model download did not produce a local file.');
  return result.uri;
}

export async function deleteDownloadedModel(spec: AIModelSpec): Promise<void> {
  if (activeModelId === spec.id) {
    await unloadOnDeviceModel();
  }
  const path = await getModelLocalPath(spec);
  const info = await FileSystem.getInfoAsync(path);
  if (info.exists) {
    await FileSystem.deleteAsync(path, { idempotent: true });
  }
}

export async function loadOnDeviceModel(spec: AIModelSpec): Promise<AIProfilingMetrics> {
  const llamaMod = getLlamaModule();
  if (!llamaMod) {
    throw new Error('llama.rn native JNI module is not linked in this build. Build the Android APK via Expo Prebuild.');
  }
  const status = await isModelDownloaded(spec);
  if (!status.exists) {
    throw new Error(`Model file ${spec.fileName} is not downloaded to device storage yet.`);
  }

  if (activeContext) {
    await activeContext.release();
    activeContext = null;
  }

  const beforeSnap = await captureHardwareTelemetry();
  const ramBefore = beforeSnap.availableRamMb ?? beforeSnap.appNativeHeapMb;

  const modelUri = await getModelLocalPath(spec);
  const t0 = Date.now();
  const ctx = await llamaMod.initLlama({
    model: modelUri,
    use_mlock: true,
    n_ctx: 1024,
    n_threads: 4,
    n_gpu_layers: 0, // Safe CPU NEON default across all Android SoCs; avoids Adreno OpenCL driver crashes
  });
  const loadMs = Date.now() - t0;

  const afterSnap = await captureHardwareTelemetry();
  const ramAfter = afterSnap.availableRamMb ?? afterSnap.appNativeHeapMb;
  const ramDelta =
    ramBefore !== null && ramAfter !== null ? Math.abs(ramAfter - ramBefore) : null;

  activeContext = ctx;
  activeModelId = spec.id;
  lastMetrics = {
    modelId: spec.id,
    modelLoaded: true,
    modelLoadMs: loadMs,
    lastInferenceMs: lastMetrics.lastInferenceMs,
    lastTokensPerSec: lastMetrics.lastTokensPerSec,
    lastPromptTokens: lastMetrics.lastPromptTokens,
    lastCompletionTokens: lastMetrics.lastCompletionTokens,
    engineMode: 'ON_DEVICE_LLAMA_GGUF',
    ramBeforeLoadMb: ramBefore,
    ramAfterLoadMb: ramAfter,
    ramDeltaMb: ramDelta,
  };
  return getProfilingMetrics();
}

export async function unloadOnDeviceModel(): Promise<void> {
  if (activeContext) {
    try {
      await activeContext.release();
    } catch {
      // ignore
    }
  }
  activeContext = null;
  activeModelId = null;
  lastMetrics = {
    ...lastMetrics,
    modelId: null,
    modelLoaded: false,
    engineMode: 'LOCAL_DETERMINISTIC_FALLBACK',
  };
}

function deterministicLocalExtract(
  mobileNumber: string,
  inputMode: 'voice' | 'text',
  language: Language,
  transcript: string,
  gpsLocation?: GpsCoordinate,
): ExtractedEmergencyReport {
  const t0 = Date.now();
  const normalized = transcript.toLocaleLowerCase();
  const ranked = TRIAGE_SCENARIOS.map((s) => ({
    s,
    score: s.keywords.reduce((acc, kw) => acc + (normalized.includes(kw.toLocaleLowerCase()) ? 1 : 0), 0),
  })).sort((a, b) => b.score - a.score);

  const scenario = ranked[0]?.score ? ranked[0].s : UNSPECIFIED_SCENARIO;
  const loc = extractLocationFromTranscript(transcript);

  // Extract basic patient descriptors (count / conscious / unconscious) transparently
  const mentionsUnconscious = /\b(unconscious|not responding|fainted)\b|बेहोश/iu.test(transcript);
  const mentionsBreathing = /\b(breath|breathing|choking)\b|सांस/iu.test(transcript);
  const patientDetails = [
    mentionsUnconscious ? 'Reported unconscious/unresponsive' : 'Consciousness unconfirmed',
    mentionsBreathing ? 'Breathing issue mentioned' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const elapsedMs = Math.max(1, Date.now() - t0);
  lastMetrics = {
    ...lastMetrics,
    lastInferenceMs: elapsedMs,
    lastTokensPerSec: null,
    lastPromptTokens: null,
    lastCompletionTokens: null,
    engineMode: 'LOCAL_DETERMINISTIC_FALLBACK',
  };

  return {
    incidentId: `loc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    mobileNumber,
    inputMode,
    language,
    transcript,
    symptoms: language === 'hi' ? scenario.symptomsDefaultHi : scenario.symptomsDefaultEn,
    patientDetails,
    incidentType: language === 'hi' ? scenario.incidentTypeHi : scenario.incidentTypeEn,
    suggestedUrgency: mentionsUnconscious ? 'CRITICAL' : scenario.suggestedUrgency,
    urgencyDisclaimer:
      'Urgency suggestion is preliminary and NOT a medical diagnosis. Subject to human dispatcher verification.',
    location: loc,
    gpsLocation,
    sbar: {
      ...scenario.sbar,
      situation: `${scenario.sbar.situation} Caller: +91 ${mobileNumber}.`,
      background: `${scenario.sbar.background} Caller report: "${transcript}"`,
    },
    firstAidSteps: getSafeGeneralGuidance(scenario, language),
    engineUsed: 'LOCAL_DETERMINISTIC_FALLBACK',
    inferenceLatencyMs: elapsedMs,
    needsHumanReview: true,
  };
}

function safeParseJsonFromLlm(raw: string): Record<string, any> | null {
  try {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(raw.slice(start, end + 1));
    }
  } catch {
    return null;
  }
  return null;
}

const VALID_SEVERITIES = new Set<EmergencySeverity>(['CRITICAL', 'HIGH', 'MODERATE', 'LOW']);

export async function extractEmergencyWithOnDeviceAI(params: {
  mobileNumber: string;
  inputMode: 'voice' | 'text';
  language: Language;
  transcript: string;
  gpsLocation?: GpsCoordinate;
}): Promise<ExtractedEmergencyReport> {
  const { mobileNumber, inputMode, language, transcript, gpsLocation } = params;
  const baseline = deterministicLocalExtract(mobileNumber, inputMode, language, transcript, gpsLocation);

  // Strictly run local llama.cpp GGUF if loaded; never silently call cloud API
  if (!activeContext || !activeModelId) {
    return baseline;
  }

  const t0 = Date.now();
  const completionResult = await activeContext.completion({
    messages: [
      {
        role: 'system',
        content:
          'You are an emergency dispatch intake organizer. NEVER diagnose disease or prescribe medicines. ' +
          'Extract facts strictly from the caller text and output ONLY valid JSON with keys: ' +
          'incidentType (string), symptoms (string array), patientDetails (string), ' +
          'suggestedUrgency ("CRITICAL"|"HIGH"|"MODERATE"|"LOW"), landmark (string), ' +
          'situation (string), recommendation (string).',
      },
      {
        role: 'user',
        content: `Caller (+91 ${mobileNumber}, lang=${language}): "${transcript}"`,
      },
    ],
    n_predict: 220,
    temperature: 0.1,
    stop: ['<|im_end|>', '<|endoftext|>', '</s>'],
  });

  const elapsedMs = Date.now() - t0;
  const tps = completionResult.timings?.predicted_per_second
    ? +completionResult.timings.predicted_per_second.toFixed(1)
    : null;

  lastMetrics = {
    ...lastMetrics,
    lastInferenceMs: elapsedMs,
    lastTokensPerSec: tps,
    lastPromptTokens: completionResult.timings?.prompt_n ?? null,
    lastCompletionTokens: completionResult.timings?.predicted_n ?? null,
    engineMode: 'ON_DEVICE_LLAMA_GGUF',
  };

  const parsed = safeParseJsonFromLlm(completionResult.text || '');
  const urgencyCandidate = String(parsed?.suggestedUrgency || '').toUpperCase() as EmergencySeverity;
  const safeUrgency = VALID_SEVERITIES.has(urgencyCandidate) ? urgencyCandidate : baseline.suggestedUrgency;

  return {
    ...baseline,
    incidentType: typeof parsed?.incidentType === 'string' && parsed.incidentType.trim()
      ? parsed.incidentType.trim()
      : baseline.incidentType,
    symptoms:
      Array.isArray(parsed?.symptoms) && parsed.symptoms.length > 0
        ? parsed.symptoms.map((s: any) => String(s)).slice(0, 6)
        : baseline.symptoms,
    patientDetails:
      typeof parsed?.patientDetails === 'string' && parsed.patientDetails.trim()
        ? parsed.patientDetails.trim()
        : baseline.patientDetails,
    suggestedUrgency: safeUrgency,
    location: {
      rawText: baseline.location.rawText || (typeof parsed?.landmark === 'string' ? parsed.landmark : ''),
      landmark:
        typeof parsed?.landmark === 'string' && parsed.landmark.trim()
          ? parsed.landmark.trim()
          : baseline.location.landmark,
      villageOrTown: baseline.location.villageOrTown,
    },
    sbar: {
      situation:
        typeof parsed?.situation === 'string' && parsed.situation.trim()
          ? parsed.situation.trim()
          : baseline.sbar.situation,
      background: baseline.sbar.background,
      assessment: `On-device AI preliminary suggestion: ${safeUrgency}. Human dispatcher verification required.`,
      recommendation:
        typeof parsed?.recommendation === 'string' && parsed.recommendation.trim()
          ? parsed.recommendation.trim()
          : baseline.sbar.recommendation,
    },
    engineUsed: 'ON_DEVICE_LLAMA_GGUF',
    modelId: activeModelId,
    inferenceLatencyMs: elapsedMs,
    tokensPerSecond: tps ?? undefined,
    needsHumanReview: true,
  };
}
