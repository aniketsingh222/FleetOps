import type { Ship } from "../types/ship";
import type { ShipTrajectoryPoint } from "../types/trajectory";
import { TrajectoryStore } from "./trajectoryStore";

const MAX_POINTS_PER_SHIP = 300;

const trajectories = new TrajectoryStore<ShipTrajectoryPoint>(
    MAX_POINTS_PER_SHIP,
    (previous, current) =>
        previous.latitude === current.latitude &&
        previous.longitude === current.longitude &&
        previous.speed === current.speed
);

export function recordShipPosition(ship: Ship): void {

    trajectories.record(ship.id, {
        latitude: ship.latitude,
        longitude: ship.longitude,
        speed: ship.speed,
        timestamp: ship.lastSeen
    });

}

export function getShipTrajectory(
    shipId: string
): ShipTrajectoryPoint[] {

    return trajectories.get(shipId);
}

