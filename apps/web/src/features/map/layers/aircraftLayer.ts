import type { Map } from "maplibre-gl";

import { aircraftTheme } from "../../../config/aircraftTheme";
import { toAircraftGeoJSON } from "../../../utils/aircraftGeoJSON";
import { tintMapImage } from "../utils/tintMapImage";

export function addAircraftLayer(
    map: Map,
    image: HTMLImageElement
): void {

    const variants = [
        {
            id: "airplane-airborne",
            color: aircraftTheme.colors.airborne
        },
        {
            id: "airplane-grounded",
            color: aircraftTheme.colors.grounded
        },
        {
            id: "airplane-selected",
            color: aircraftTheme.colors.selected
        }
    ];

    for (const variant of variants) {
        map.addImage(
            variant.id,
            tintMapImage(
                image,
                variant.color,
                aircraftTheme.iconWidth,
                aircraftTheme.iconHeight
            )
        );
    }

    map.addSource("aircraft", {
        type: "geojson",
        data: toAircraftGeoJSON([])
    });

    map.addLayer({
        id: "aircraft-points",
        type: "symbol",
        source: "aircraft",

        layout: {
            "icon-image": [
                "case",
                ["get", "onGround"],
                "airplane-grounded",
                "airplane-airborne"
            ],

            "icon-size": aircraftTheme.iconSize,

            "icon-rotate": [
                "coalesce",
                ["get", "heading"],
                0
            ],

            "icon-rotation-alignment": "map",
            "icon-allow-overlap": true,
            "icon-ignore-placement": true
        }
    });
}