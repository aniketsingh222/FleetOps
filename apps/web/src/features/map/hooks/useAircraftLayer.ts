import { useEffect } from "react";
import { GeoJSONSource } from "maplibre-gl";

import type {
    Map,
    MapLayerMouseEvent,
    ExpressionSpecification
} from "maplibre-gl";

import type { RefObject } from "react";
import type { Aircraft } from "../../../types/aircraft";
import { aircraftTheme } from "../../../config/aircraftTheme";
import { toAircraftGeoJSON } from "../../../utils/aircraftGeoJSON";

export function useAircraftLayer(
    mapRef: RefObject<Map | null>,
    ready: boolean,
    aircraft: Aircraft[],
    selectedAircraftId: string | null,
    onAircraftSelect: (id: string) => void
) {

    // Update aircraft positions
    useEffect(() => {
        const map = mapRef.current;

        if (!ready || !map) return;

        const source = map.getSource("aircraft");

        if (source instanceof GeoJSONSource) {
            source.setData(toAircraftGeoJSON(aircraft));
        }

    }, [aircraft, ready, mapRef]);


    // Handle aircraft interaction
    useEffect(() => {
        const map = mapRef.current;

        if (!ready || !map) return;

        function handleClick(event: MapLayerMouseEvent) {

            const feature = event.features?.[0];
            const id = feature?.properties?.id;

            if (typeof id === "string") {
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

    }, [ready, mapRef, onAircraftSelect]);


    // Highlight selected aircraft
    useEffect(() => {
        const map = mapRef.current;

        if (!ready || !map) return;

        const isSelected: ExpressionSpecification = [
            "==",
            ["get", "id"],
            selectedAircraftId ?? ""
        ];

        map.setPaintProperty(
            "aircraft-points",
            "icon-color",
            [
                "case",
                isSelected,
                aircraftTheme.colors.selected,
                ["get", "onGround"],
                aircraftTheme.colors.grounded,
                aircraftTheme.colors.airborne
            ]
        );

        map.setLayoutProperty(
            "aircraft-points",
            "icon-size",
            [
                "case",
                isSelected,
                aircraftTheme.selectedIconSize,
                aircraftTheme.iconSize
            ]
        );

    }, [selectedAircraftId, ready, mapRef]);
}