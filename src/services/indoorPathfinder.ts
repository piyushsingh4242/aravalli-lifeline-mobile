import { INDOOR_HOSPITALS, type HospitalWingKey } from '../data/indoorHospitalConfigs';
import type { Language } from '../types';

export interface IndoorRouteResult {
  hospitalKey: HospitalWingKey;
  safeStart: string;
  safeEnd: string;
  path: string[];
  points: Array<{ x: number; y: number }>;
  meters: number;
  stepsCount: number;
  minutes: string;
  directions: string[];
  spokenRoute: string;
}

export function computeIndoorRoute(
  hospitalKey: HospitalWingKey,
  startId: string,
  endId: string,
  lang: Language,
): IndoorRouteResult {
  const config = INDOOR_HOSPITALS[hospitalKey];
  const nodes = config.nodes;
  const safeStart = nodes[startId] ? startId : config.defaultStart;
  const safeEnd = nodes[endId] ? endId : config.defaultEnd;

  const graph: Record<string, Array<{ node: string; weight: number }>> = {};
  Object.keys(nodes).forEach((k) => {
    graph[k] = [];
  });
  config.edges.forEach(([u, v]) => {
    if (!nodes[u] || !nodes[v]) return;
    const dist = Math.hypot(nodes[u].x - nodes[v].x, nodes[u].y - nodes[v].y);
    graph[u].push({ node: v, weight: dist });
    graph[v].push({ node: u, weight: dist });
  });

  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  const queue = new Set(Object.keys(nodes));
  Object.keys(nodes).forEach((k) => {
    distances[k] = Infinity;
    previous[k] = null;
  });
  distances[safeStart] = 0;

  while (queue.size > 0) {
    let u: string | null = null;
    queue.forEach((n) => {
      if (u === null || distances[n] < distances[u]) u = n;
    });
    if (u === null || u === safeEnd || distances[u] === Infinity) break;
    queue.delete(u);

    for (const neighbor of graph[u] || []) {
      if (queue.has(neighbor.node)) {
        const alt = distances[u] + neighbor.weight;
        if (alt < distances[neighbor.node]) {
          distances[neighbor.node] = alt;
          previous[neighbor.node] = u;
        }
      }
    }
  }

  const path: string[] = [];
  let curr: string | null = safeEnd;
  while (curr !== null) {
    path.unshift(curr);
    curr = previous[curr];
  }

  const pixelDist = Number.isFinite(distances[safeEnd]) ? distances[safeEnd] : 0;
  const meters = Math.max(10, Math.round(pixelDist * 0.14));
  const stepsCount = Math.max(14, Math.round(meters * 1.32));
  const minutes = Math.max(0.4, meters / 55).toFixed(1);

  const points: Array<{ x: number; y: number }> = [];
  const startN = nodes[safeStart];
  const endN = nodes[safeEnd];
  if (startN.pinX !== undefined && startN.pinY !== undefined) {
    points.push({ x: startN.pinX, y: startN.pinY });
  }
  path.forEach((id) => {
    const n = nodes[id];
    if (n) points.push({ x: n.x, y: n.y });
  });
  if (endN.pinX !== undefined && endN.pinY !== undefined) {
    points.push({ x: endN.pinX, y: endN.pinY });
  }

  const directions = path.map((id, idx) => {
    const n = nodes[id];
    const label = lang === 'hi' ? n.hi : n.en;
    if (idx === 0) return lang === 'hi' ? `शुरुआत: ${label}` : `Start: ${label}`;
    if (idx === path.length - 1) return lang === 'hi' ? `मंजिल: ${label}` : `Arrive at: ${label}`;
    return lang === 'hi' ? `आगे बढ़ें: ${label}` : `Continue via: ${label}`;
  });

  const startLabel = lang === 'hi' ? startN.hi : startN.en;
  const endLabel = lang === 'hi' ? endN.hi : endN.en;
  const spokenRoute =
    lang === 'hi'
      ? `${startLabel} से ${endLabel} तक की दूरी लगभग ${meters} मीटर है, जिसमें करीब ${minutes} मिनट लगेंगे। ${directions.join('। ')}`
      : `Route from ${startLabel} to ${endLabel} is approximately ${meters} meters, about ${minutes} minutes walking. ${directions.join('. ')}`;

  return {
    hospitalKey,
    safeStart,
    safeEnd,
    path,
    points,
    meters,
    stepsCount,
    minutes,
    directions,
    spokenRoute,
  };
}
