import type { Ship } from "../types/ship";
import type {
    FeatureCollection,
    Point
} from "geojson";

export function shipsToGeoJSON(
    ships: Ship[]
): FeatureCollection<Point> {

    return {
        type: "FeatureCollection",

        features: ships.map((ship) => ({
            type: "Feature",

            id: ship.id,

            geometry: {
                type: "Point",

                coordinates: [
                    ship.longitude,
                    ship.latitude
                ]
            },

            properties: {
                id: ship.id,
                name: ship.name,
                speed: ship.speed,
                course: ship.course,
                heading: ship.heading,

                rotation:
                    ship.heading ??
                    ship.course ??
                    0,

                lastSeen: ship.lastSeen
            }
        }))
    };
}