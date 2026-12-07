import { useEffect, useRef } from "react";

import type { RefObject } from "react";
import type { Map } from "maplibre-gl";

import type { Aircraft } from "../../../types/aircraft";
import type { Ship } from "../../../types/ship";

export function useAssetFocus(
    mapRef: RefObject<Map | null>,
    ready: boolean,
    aircraft: Aircraft[],
    ships: Ship[],
    selectedAircraftId: string | null,
    selectedShipId: string | null
) {

    const previousSelection = useRef<string | null>(null);

    useEffect(() => {

        const map = mapRef.current;

        if (!ready || !map) return;

        const selectionKey = selectedAircraftId
            ? `aircraft:${selectedAircraftId}`
            : selectedShipId
                ? `ship:${selectedShipId}`
                : null;

        if (!selectionKey) {
            previousSelection.current = null;
            return;
        }

        if (previousSelection.current === selectionKey) {
            return;
        }

        const asset = selectedAircraftId
            ? aircraft.find(item => item.id === selectedAircraftId)
            : ships.find(item => item.id === selectedShipId);

        if (!asset) return;

        const { longitude, latitude } = asset;

        if (
            typeof longitude !== "number" ||
            typeof latitude !== "number" ||
            !Number.isFinite(longitude) ||
            !Number.isFinite(latitude)
        ) {
            return;
        }

        const isMobile = window.matchMedia(
            "(max-width: 700px)"
        ).matches;

        const mapHeight = map.getContainer().clientHeight;

        previousSelection.current = selectionKey;

        map.easeTo({
            center: [longitude, latitude],

            offset: isMobile
                ? [0, -mapHeight * 0.25]
                : [-180, 0],

            duration: 700
        });

    }, [
        mapRef,
        ready,
        aircraft,
        ships,
        selectedAircraftId,
        selectedShipId
    ]);
}