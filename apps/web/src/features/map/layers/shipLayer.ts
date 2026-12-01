import type { Map } from "maplibre-gl";
import { shipTheme } from "../../../config/shipTheme";
import { shipsToGeoJSON } from "../../../utils/shipGeoJSON";

export function addShipLayer(
    map: Map,
    image: HTMLImageElement
): void {

    map.addImage("ship", image);

    map.addSource("ships", {
        type: "geojson",
        data: shipsToGeoJSON([]),
    });

    map.addLayer({
        id: "ships-layer",
        type: "symbol",
        source: "ships",

        layout: {
            "icon-image": "ship",
            "icon-size": shipTheme.icon.size,
            "icon-rotate": ["get", "rotation"],
            "icon-rotation-alignment": "map",
            "icon-allow-overlap": true,
            "icon-ignore-placement": true,
        },
    });
}