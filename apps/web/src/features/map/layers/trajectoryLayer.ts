import type { Map } from "maplibre-gl";
import { aircraftTheme } from "../../../config/aircraftTheme";
import { toTrajectoryGeoJSON } from "../../../utils/trajectoryGeoJSON";

export function addTrajectoryLayer(map: Map): void {

    map.addSource("aircraft-trajectory", {
        type: "geojson",
        data: toTrajectoryGeoJSON([]),
    });

    map.addLayer({
        id: "aircraft-trajectory-line",
        type: "line",
        source: "aircraft-trajectory",

        layout: {
            "line-join": "round",
            "line-cap": "round",
        },

        paint: {
            "line-color": aircraftTheme.trajectory.color,
            "line-width": aircraftTheme.trajectory.width,
            "line-opacity": aircraftTheme.trajectory.opacity,
        },
    });
}