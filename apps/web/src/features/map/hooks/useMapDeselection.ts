import { useEffect } from "react";
import type { RefObject } from "react";
import type { Map, MapMouseEvent } from "maplibre-gl";

export function useMapDeselection(
    mapRef: RefObject<Map | null>,
    ready: boolean,
    onDeselect: () => void
) {

    useEffect(() => {

        const map = mapRef.current;

        if (!ready || !map) return;

        const handleMapClick = (event: MapMouseEvent) => {

            const layers = [
                "aircraft-points",
                "ships-layer"
            ].filter(layer => map.getLayer(layer));

            const features = layers.length > 0
                ? map.queryRenderedFeatures(event.point, {
                    layers
                })
                : [];

            if (features.length === 0) {
                onDeselect();
            }
        }

        map.on("click", handleMapClick);

        return () => {
            map.off("click", handleMapClick);
        };

    }, [mapRef, ready, onDeselect]);
}