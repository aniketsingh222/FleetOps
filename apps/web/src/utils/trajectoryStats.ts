import type { TrajectoryPoint } from "../types/trajectory";

const EARTH_RADIUS_KM = 6371;

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

function calculateDistance(
  start: TrajectoryPoint,
  end: TrajectoryPoint
): number {
  const lat1 = toRadians(start.latitude);
  const lat2 = toRadians(end.latitude);

  const deltaLat = lat2 - lat1;

  const deltaLon = toRadians(
    end.longitude - start.longitude
  );

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(deltaLon / 2) ** 2;

  const c = 2 * Math.asin(
    Math.sqrt(Math.min(1, a))
  );

  return EARTH_RADIUS_KM * c;
}

export function calculateTrajectoryStats(
  points: TrajectoryPoint[]
) {
  let distance = 0;

  for (let i = 1; i < points.length; i++) {
    distance += calculateDistance(
      points[i - 1],
      points[i]
    );
  }

  const duration =
    points.length >= 2
      ? points[points.length - 1].timestamp -
        points[0].timestamp
      : 0;

  return {
    pointCount: points.length,
    distanceKm: distance,
    durationMinutes: duration / 60_000,
  };
}