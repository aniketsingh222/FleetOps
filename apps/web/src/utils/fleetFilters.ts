import type { Aircraft } from "../types/aircraft";
import type { Ship } from "../types/ship";
import type { AircraftFilter } from "../types/aircraft";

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
    search: string
): Ship[] {

    const query = search.trim().toLowerCase();

    return ships.filter((ship) => {

        return (
            (ship.name ?? "")
                .toLowerCase()
                .includes(query) ||
            ship.id.includes(query)
        );
    });
}