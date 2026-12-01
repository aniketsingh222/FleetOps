import type { Map } from "maplibre-gl";
import { aircraftTheme } from "../../../config/aircraftTheme";
import { toAircraftGeoJSON } from "../../../utils/aircraftGeoJSON";

export function addAircraftLayer(
    map: Map,
    image: HTMLImageElement
): void {

    map.addImage("airplane", image, {
        sdf: true,
    });

    map.addSource("aircraft", {
        type: "geojson",
        data: toAircraftGeoJSON([]),
    });

    map.addLayer({
        id: "aircraft-points",
        type: "symbol",
        source: "aircraft",

        layout: {
            "icon-image": "airplane",
            "icon-size": aircraftTheme.iconSize,
            "icon-rotate": [
                "coalesce",
                ["get", "heading"],
                0,
            ],
            "icon-rotation-alignment": "map",
            "icon-allow-overlap": true,
        },

        paint: {
            "icon-color": [
                "case",
                ["get", "onGround"],
                aircraftTheme.colors.grounded,
                aircraftTheme.colors.airborne,
            ],
            "icon-halo-color": aircraftTheme.colors.halo,
            "icon-halo-width": aircraftTheme.haloWidth,
            "icon-halo-blur": aircraftTheme.haloBlur,
        },
    });
}