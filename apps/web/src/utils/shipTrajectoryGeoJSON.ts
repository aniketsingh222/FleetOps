import type { FeatureCollection, LineString } from "geojson";
import type { ShipTrajectoryPoint } from "../types/trajectory";

export function toShipTrajectoryGeoJSON(
    points: ShipTrajectoryPoint[]
): FeatureCollection<LineString> {

    return {
        type: "FeatureCollection",
        features: points.length < 2
            ? []
            : [
                {
                    type: "Feature",
                    geometry: {
                        type: "LineString",
                        coordinates: points.map(point => [
                            point.longitude,
                            point.latitude
                        ])
                    },
                    properties: {}
                }
            ]
    };
}