import { useEffect, useRef, useState } from "react";

import { Map, NavigationControl, setWorkerUrl, GeoJSONSource, } from "maplibre-gl";

import type { MapLayerMouseEvent } from "maplibre-gl";

import type { Aircraft } from "../types/aircraft";

import { mapConfig } from "../config/mapConfig";
import { aircraftTheme } from "../config/aircraftTheme";
import { toAircraftGeoJSON } from "../utils/aircraftGeoJSON";

import "maplibre-gl/dist/maplibre-gl.css";
import "./AircraftMap.css";

import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

setWorkerUrl(workerUrl);

interface AircraftMapProps {
    aircraft: Aircraft[];
    onAircraftSelect: (id: string) => void;
}

export default function AircraftMap({
    aircraft,
    onAircraftSelect,
}: AircraftMapProps) {
    const mapContainer = useRef<HTMLDivElement | null>(null);

    const mapRef = useRef<Map | null>(null);

    const [mapReady, setMapReady] = useState(false);

    useEffect(() => {
        if (!mapContainer.current) return;

        let cancelled = false;

        const map = new Map({
            ...mapConfig,
            container: mapContainer.current,
        });

        mapRef.current = map;
        const resizeObserver = new ResizeObserver(() => {
            map.resize();
        });

        resizeObserver.observe(mapContainer.current);

        map.addControl(new NavigationControl());

        map.on("load", () => {
            const image = new Image(
                aircraftTheme.iconWidth,
                aircraftTheme.iconHeight
            );

            image.onload = () => {
                if (cancelled) return;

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

                setMapReady(true);
            };

            image.onerror = () => {
                console.error("Failed to load airplane icon");
            };

            image.src = aircraftTheme.icon;
        });

        return () => {
            cancelled = true;
            resizeObserver.disconnect();
            mapRef.current = null;
            map.remove();
        };
    }, []);

    useEffect(() => {
        if (!mapReady || !mapRef.current) return;

        const source = mapRef.current.getSource("aircraft");

        if (source instanceof GeoJSONSource) {
            source.setData(toAircraftGeoJSON(aircraft));
        }
    }, [aircraft, mapReady]);

    useEffect(() => {
        const map = mapRef.current;

        if (!mapReady || !map) return;

        function handleClick(event: MapLayerMouseEvent) {
            const feature = event.features?.[0];

            const id = feature?.properties?.id;

            if (typeof id === "string") {
                console.log("Selected aircraft ID:", id);
                onAircraftSelect(id);
            }
        }

        const handleMouseEnter = () => {
            map.getCanvas().style.cursor = "pointer";
        };

        const handleMouseLeave = () => {
            map.getCanvas().style.cursor = "";
        };

        map.on("click", "aircraft-points", handleClick);
        map.on("mouseenter", "aircraft-points", handleMouseEnter);
        map.on("mouseleave", "aircraft-points", handleMouseLeave);

        return () => {
            map.off("click", "aircraft-points", handleClick);
            map.off("mouseenter", "aircraft-points", handleMouseEnter);
            map.off("mouseleave", "aircraft-points", handleMouseLeave);
        };
    }, [mapReady, onAircraftSelect]);

    return <div ref={mapContainer} className="map" />;
}