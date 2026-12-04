import type { Ship } from "../types/ship";
import { shipConfig } from "../config/shipConfig";

export function getShipStats(ships: Ship[]) {

    let moving = 0;
    let stationary = 0;
    let unknown = 0;

    for (const ship of ships) {

        if (ship.speed === null) {
            unknown++;
        } else if (
            ship.speed > shipConfig.stationarySpeedThreshold
        ) {
            moving++;
        } else {
            stationary++;
        }
    }

    return {
        total: ships.length,
        moving,
        stationary,
        unknown
    };
}