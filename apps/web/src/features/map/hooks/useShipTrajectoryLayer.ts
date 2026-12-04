import { useEffect } from "react";
import { GeoJSONSource } from "maplibre-gl";

import type { Map } from "maplibre-gl";
import type { RefObject } from "react";

import type {
    ShipTrajectoryPoint
} from "../../../types/trajectory";

import {
    toShipTrajectoryGeoJSON
} from "../../../utils/shipTrajectoryGeoJSON";

export function useShipTrajectoryLayer(
    mapRef: RefObject<Map | null>,
    ready: boolean,
    trajectory: ShipTrajectoryPoint[]
) {

    useEffect(() => {

        const map = mapRef.current;

        if (!ready || !map) return;

        const source = map.getSource("ship-trajectory");

        if (source instanceof GeoJSONSource) {
            source.setData(
                toShipTrajectoryGeoJSON(trajectory)
            );
        }

    }, [trajectory, ready, mapRef]);
}