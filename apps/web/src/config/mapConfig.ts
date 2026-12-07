import type { MapOptions } from "maplibre-gl";

export const mapConfig: Omit<MapOptions, "container"> = {
    style: "https://tiles.openfreemap.org/styles/fiord",

    center: [-73.95, 40.75],

    zoom: 8.5,
    minZoom: 3,
    maxZoom: 18,

    attributionControl: {
        compact: true
    }
};