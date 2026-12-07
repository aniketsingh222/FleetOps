import { useEffect } from "react";
import { GeoJSONSource } from "maplibre-gl";
import type { Map, MapLayerMouseEvent } from "maplibre-gl";
import type { RefObject } from "react";

import type { Ship } from "../../../types/ship";
import { shipsToGeoJSON } from "../../../utils/shipGeoJSON";
import { shipTheme } from "../../../config/shipTheme";

export function useShipLayer(
    mapRef: RefObject<Map | null>,
    ready: boolean,
    ships: Ship[],
    selectedShipId: string | null,
    onShipSelect: (id: string) => void
) {

    // Update ship positions
    useEffect(() => {
        const map = mapRef.current;

        if (!ready || !map) return;

        const source = map.getSource("ships");

        if (source instanceof GeoJSONSource) {
            source.setData(shipsToGeoJSON(ships));
        }

    }, [ships, ready, mapRef]);


    // Handle ship interactions
    useEffect(() => {
        const map = mapRef.current;

        if (!ready || !map) return;

        function handleClick(event: MapLayerMouseEvent) {
            const feature = event.features?.[0];
            const id = feature?.properties?.id;

            if (typeof id === "string") {
                onShipSelect(id);
            }
        }

        const handleMouseEnter = () => {
            map.getCanvas().style.cursor = "pointer";
        };

        const handleMouseLeave = () => {
            map.getCanvas().style.cursor = "";
        };

        map.on("click", "ships-layer", handleClick);
        map.on("mouseenter", "ships-layer", handleMouseEnter);
        map.on("mouseleave", "ships-layer", handleMouseLeave);

        return () => {
            map.off("click", "ships-layer", handleClick);
            map.off("mouseenter", "ships-layer", handleMouseEnter);
            map.off("mouseleave", "ships-layer", handleMouseLeave);
        };

    }, [ready, mapRef, onShipSelect]);


    // Highlight selected ship
    // Highlight selected ship
    useEffect(() => {
        const map = mapRef.current;

        if (!ready || !map) return;

        map.setLayoutProperty(
            "ships-layer",
            "icon-image",
            [
                "case",
                ["==", ["get", "id"], selectedShipId ?? ""],
                "ship-selected",
                "ship-default"
            ]
        );

        map.setLayoutProperty(
            "ships-layer",
            "icon-size",
            [
                "case",
                ["==", ["get", "id"], selectedShipId ?? ""],
                shipTheme.icon.selectedSize,
                shipTheme.icon.size
            ]
        );

        map.setLayoutProperty(
            "ships-layer",
            "symbol-sort-key",
            [
                "case",
                ["==", ["get", "id"], selectedShipId ?? ""],
                1,
                0
            ]
        );

    }, [selectedShipId, ready, mapRef]);
}