export interface RoadRouteResult {
  path: Array<[number, number]>; // [lat, lng]
  distanceKm: number;
  durationMinutes: number;
  steps: string[];
  source: string;
}

const DEFAULT_ROUTING_URL = 'https://router.project-osrm.org';

export function haversineDistanceKm(
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number },
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(to.latitude - from.latitude);
  const dLon = toRad(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.latitude)) * Math.cos(toRad(to.latitude)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function instructionFor(step: any): string {
  const maneuver = step?.maneuver || {};
  const modifier = maneuver.modifier ? ` ${maneuver.modifier}` : '';
  const action =
    maneuver.type === 'depart'
      ? 'Start'
      : maneuver.type === 'arrive'
        ? 'Arrive'
        : maneuver.type === 'turn'
          ? `Turn${modifier}`
          : maneuver.type === 'roundabout'
            ? 'Enter roundabout'
            : maneuver.type === 'merge'
              ? 'Merge'
              : maneuver.type === 'fork'
                ? `Keep${modifier}`
                : 'Continue';
  const roadName = step?.name || step?.ref || 'local road';
  const distNum = Number(step?.distance || 0);
  const distance =
    distNum >= 1000
      ? `${(distNum / 1000).toFixed(1)} km`
      : `${Math.max(10, Math.round(distNum / 10) * 10)} m`;
  return `${action}${maneuver.type === 'arrive' ? ' at destination' : ` onto ${roadName}`} · ${distance}`;
}

export async function getRoadRoute(
  from: [number, number],
  to: [number, number],
  signal?: AbortSignal,
): Promise<RoadRouteResult> {
  const [fromLat, fromLon] = from;
  const [toLat, toLon] = to;
  if (![fromLat, fromLon, toLat, toLon].every(Number.isFinite)) {
    throw new Error('Valid coordinates are required to calculate route.');
  }

  try {
    const coords = `${fromLon},${fromLat};${toLon},${toLat}`;
    const res = await fetch(
      `${DEFAULT_ROUTING_URL}/route/v1/driving/${coords}?alternatives=false&steps=true&overview=full&geometries=geojson`,
      { signal, headers: { Accept: 'application/json' } },
    );
    if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);
    const data = await res.json();
    const route = data?.routes?.[0];
    const rawCoords = route?.geometry?.coordinates;
    if (data?.code !== 'Ok' || !Array.isArray(rawCoords) || rawCoords.length < 2) {
      throw new Error('No drivable road route returned.');
    }
    return {
      path: rawCoords
        .filter((p: any) => Array.isArray(p) && p.length >= 2)
        .map(([lon, lat]: [number, number]) => [lat, lon]),
      distanceKm: Number((route.distance / 1000).toFixed(1)),
      durationMinutes: Math.max(1, Math.ceil(route.duration / 60)),
      steps: (route.legs || []).flatMap((l: any) => l.steps || []).map(instructionFor),
      source: 'OpenStreetMap road network · OSRM live route',
    };
  } catch {
    // Graceful offline / OSRM-unreachable fallback using Haversine straight-line estimate
    const straightKm = haversineDistanceKm(
      { latitude: fromLat, longitude: fromLon },
      { latitude: toLat, longitude: toLon },
    );
    const roadEstKm = Number((straightKm * 1.35).toFixed(1));
    const estMins = Math.max(1, Math.ceil((roadEstKm / 30) * 60));
    return {
      path: [
        [fromLat, fromLon],
        [toLat, toLon],
      ],
      distanceKm: roadEstKm,
      durationMinutes: estMins,
      steps: [`Direct offline bearing (~${roadEstKm} km estimated road distance)`],
      source: 'Offline Haversine estimate (OSRM unavailable)',
    };
  }
}
