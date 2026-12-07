import type { Map } from "maplibre-gl";

import { shipTheme } from "../../../config/shipTheme";
import { shipsToGeoJSON } from "../../../utils/shipGeoJSON";
import { tintMapImage } from "../utils/tintMapImage";

export function addShipLayer(
    map: Map,
    image: HTMLImageElement
): void {

    const variants = [
        {
            id: "ship-default",
            color: shipTheme.colors.moving
        },
        {
            id: "ship-selected",
            color: shipTheme.colors.selected
        }
    ];

    for (const variant of variants) {
        map.addImage(
            variant.id,
            tintMapImage(
                image,
                variant.color,
                shipTheme.icon.width,
                shipTheme.icon.height
            )
        );
    }

    map.addSource("ships", {
        type: "geojson",
        data: shipsToGeoJSON([])
    });

    map.addLayer({
        id: "ships-layer",
        type: "symbol",
        source: "ships",

        layout: {
            "icon-image": "ship-default",
            "icon-size": shipTheme.icon.size,

            "icon-rotate": [
                "coalesce",
                ["get", "rotation"],
                0
            ],

            "icon-rotation-alignment": "map",
            "icon-allow-overlap": true,
            "icon-ignore-placement": true
        }
    });
}