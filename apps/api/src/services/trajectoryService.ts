import type { Aircraft } from "../types/aircraft";
import type { TrajectoryPoint } from "../types/trajectory";

const MAX_POINTS_PER_AIRCRAFT = 60;

const trajectories = new Map<string, TrajectoryPoint[]>();

export function recordAircraftPositions(
  aircraft: Aircraft[]
): void {
  const timestamp = Date.now();

  for (const plane of aircraft) {
    const points = trajectories.get(plane.id) ?? [];

    const lastPoint = points[points.length - 1];

    if (
      lastPoint &&
      lastPoint.latitude === plane.latitude &&
      lastPoint.longitude === plane.longitude &&
      lastPoint.altitude === plane.altitude
    ) {
      continue;
    }

    points.push({
      latitude: plane.latitude,
      longitude: plane.longitude,
      altitude: plane.altitude,
      timestamp,
    });

    if (points.length > MAX_POINTS_PER_AIRCRAFT) {
      points.shift();
    }

    trajectories.set(plane.id, points);
    if (plane.id === "ad5c86") {
    console.log("Recorded:", plane.id, points);
}
  }
}

export function getAircraftTrajectory(
  aircraftId: string
): TrajectoryPoint[] {
  return trajectories.get(aircraftId) ?? [];
}