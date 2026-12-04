import type { Aircraft } from "../types/aircraft";
import type { Ship } from "../types/ship";
import type { AircraftFilter } from "../types/aircraft";
import type { ShipFilter } from "../types/ship";
import { shipConfig } from "../config/shipConfig";

export function filterAircraft(
    aircraft: Aircraft[],
    search: string,
    filter: AircraftFilter
): Aircraft[] {

    const query = search.trim().toLowerCase();

    return aircraft.filter((plane) => {

        const matchesSearch =
            (plane.callsign ?? "")
                .toLowerCase()
                .includes(query) ||
            plane.id.toLowerCase().includes(query);

        const matchesFilter =
            filter === "all" ||
            (filter === "airborne" && !plane.onGround) ||
            (filter === "grounded" && plane.onGround);

        return matchesSearch && matchesFilter;
    });
}

export function filterShips(
    ships: Ship[],
    search: string,
    filter: ShipFilter
): Ship[] {

    const query = search.trim().toLowerCase();

    return ships.filter((ship) => {

        const matchesSearch =
            (ship.name ?? "")
                .toLowerCase()
                .includes(query) ||
            ship.id.includes(query);

        const matchesFilter =
            filter === "all" ||
            (filter === "moving" &&
                ship.speed !== null &&
                ship.speed > shipConfig.stationarySpeedThreshold) ||
            (filter === "stationary" &&
                ship.speed !== null &&
                ship.speed <= shipConfig.stationarySpeedThreshold) ||
            (filter === "unknown" &&
                ship.speed === null);

        return matchesSearch && matchesFilter;
    });
}