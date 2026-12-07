import { useEffect } from "react";

import type { RefObject } from "react";
import type { Map } from "maplibre-gl";

export function useSelectionFocus(
    mapRef: RefObject<Map | null>,
    aircraftReady: boolean,
    shipsReady: boolean,
    selectedAircraftId: string | null,
    selectedShipId: string | null
) {

    useEffect(() => {

        const map = mapRef.current;

        if (!map) return;

        const hasSelection =
            selectedAircraftId !== null ||
            selectedShipId !== null;

        if (aircraftReady && map.getLayer("aircraft-points")) {

            map.setPaintProperty(
                "aircraft-points",
                "icon-opacity",
                hasSelection
                    ? [
                        "case",
                        ["==", ["get", "id"], selectedAircraftId ?? ""],
                        1,
                        0.25
                    ]
                    : 1
            );
        }

        if (shipsReady && map.getLayer("ships-layer")) {

            map.setPaintProperty(
                "ships-layer",
                "icon-opacity",
                hasSelection
                    ? [
                        "case",
                        ["==", ["get", "id"], selectedShipId ?? ""],
                        1,
                        0.25
                    ]
                    : 1
            );
        }

    }, [
        mapRef,
        aircraftReady,
        shipsReady,
        selectedAircraftId,
        selectedShipId
    ]);
}