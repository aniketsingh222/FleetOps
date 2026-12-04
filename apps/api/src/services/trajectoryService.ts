import type { Aircraft } from "../types/aircraft";
import type { TrajectoryPoint } from "../types/trajectory";
import { TrajectoryStore } from "./trajectoryStore";

const MAX_POINTS_PER_AIRCRAFT = 60;

const trajectories = new TrajectoryStore<TrajectoryPoint>(
    MAX_POINTS_PER_AIRCRAFT,
    (previous, current) =>
        previous.latitude === current.latitude &&
        previous.longitude === current.longitude &&
        previous.altitude === current.altitude
);

export function recordAircraftPositions(
    aircraft: Aircraft[]
): void {

    const timestamp = Date.now();

    for (const plane of aircraft) {

        trajectories.record(plane.id, {
            latitude: plane.latitude,
            longitude: plane.longitude,
            altitude: plane.altitude,
            timestamp
        });

    }
}

export function getAircraftTrajectory(
    aircraftId: string
): TrajectoryPoint[] {

    return trajectories.get(aircraftId);
}