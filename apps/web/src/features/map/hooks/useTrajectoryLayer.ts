import { useEffect } from "react";
import { GeoJSONSource } from "maplibre-gl";
import type { Map } from "maplibre-gl";
import type { RefObject } from "react";

import type { TrajectoryPoint } from "../../../types/trajectory";
import { toTrajectoryGeoJSON } from "../../../utils/trajectoryGeoJSON";

export function useTrajectoryLayer(
    mapRef: RefObject<Map | null>,
    ready: boolean,
    trajectory: TrajectoryPoint[]
) {
    useEffect(() => {
        const map = mapRef.current;

        if (!ready || !map) return;

        const source = map.getSource("aircraft-trajectory");

        if (source instanceof GeoJSONSource) {
            source.setData(toTrajectoryGeoJSON(trajectory));
        }

    }, [trajectory, ready, mapRef]);
}