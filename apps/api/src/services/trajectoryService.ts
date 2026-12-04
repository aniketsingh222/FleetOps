import type { Aircraft } from "../types/aircraft";
import type { TrajectoryPoint } from "../types/trajectory";
import { TrajectoryStore } from "./trajectoryStore";

const MAX_POINTS_PER_AIRCRAFT = 60;
const TRAJECTORY_TTL_SECONDS = 24 * 60 * 60;

const trajectories = new TrajectoryStore<TrajectoryPoint>(
    "fleetops:trajectory:aircraft",
    MAX_POINTS_PER_AIRCRAFT,
    TRAJECTORY_TTL_SECONDS
);

export async function recordAircraftPositions(
    aircraft: Aircraft[]
): Promise<void> {

    const timestamp = Date.now();

    await Promise.all(
        aircraft.map((plane) =>
            trajectories.record(plane.id, {
                latitude: plane.latitude,
                longitude: plane.longitude,
                altitude: plane.altitude,
                timestamp
            })
        )
    );
}

export async function getAircraftTrajectory(
    aircraftId: string
): Promise<TrajectoryPoint[]> {

    return trajectories.get(aircraftId);
}