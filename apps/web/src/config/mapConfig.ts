import type { MapOptions, StyleSpecification } from "maplibre-gl";

const mapStyle: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: [
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      ],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [
    {
      id: "osm-tiles",
      type: "raster",
      source: "osm",
    },
  ],
};

export const mapConfig: Omit<MapOptions, "container"> = {
  style: mapStyle,
  center: [-73.95, 40.75],
  zoom: 8,
};