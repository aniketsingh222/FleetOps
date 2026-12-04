import type { Ship } from "../types/ship";
import type { ShipTrajectoryPoint } from "../types/trajectory";
import { TrajectoryStore } from "./trajectoryStore";

const MAX_POINTS_PER_SHIP = 300;
const TRAJECTORY_TTL_SECONDS = 24 * 60 * 60;

const trajectories = new TrajectoryStore<ShipTrajectoryPoint>(
    "fleetops:trajectory:ship",
    MAX_POINTS_PER_SHIP,
    TRAJECTORY_TTL_SECONDS
);
export async function recordShipPosition(
    ship: Ship
): Promise<void> {

    await trajectories.record(ship.id, {
        latitude: ship.latitude,
        longitude: ship.longitude,
        speed: ship.speed,
        timestamp: ship.lastSeen
    });
}

export async function getShipTrajectory(
    shipId: string
): Promise<ShipTrajectoryPoint[]> {

    return trajectories.get(shipId);
}
