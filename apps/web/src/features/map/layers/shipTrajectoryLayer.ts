import type { Map } from "maplibre-gl";

import { shipTheme } from "../../../config/shipTheme";

import {
    toShipTrajectoryGeoJSON
} from "../../../utils/shipTrajectoryGeoJSON";

export function addShipTrajectoryLayer(map: Map): void {

    map.addSource("ship-trajectory", {
        type: "geojson",
        data: toShipTrajectoryGeoJSON([])
    });

    map.addLayer({
        id: "ship-trajectory-line",
        type: "line",
        source: "ship-trajectory",

        layout: {
            "line-join": "round",
            "line-cap": "round"
        },

        paint: {
            "line-color": shipTheme.trajectory.color,
            "line-width": shipTheme.trajectory.width,
            "line-opacity": shipTheme.trajectory.opacity
        }
    });
}