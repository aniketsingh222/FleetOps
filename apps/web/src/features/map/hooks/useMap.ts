import { useEffect, useRef, useState } from "react";
import {
    Map,
    NavigationControl,
    ScaleControl,
    FullscreenControl,
    setWorkerUrl
} from "maplibre-gl";
import { mapConfig } from "../../../config/mapConfig";

import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

setWorkerUrl(workerUrl);

export function useMap() {

    const mapContainer = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<Map | null>(null);

    const [ready, setReady] = useState(false);

    useEffect(() => {

        const container = mapContainer.current;

        if (!container) return;

        const map = new Map({
            ...mapConfig,
            container
        });

        mapRef.current = map;

        const resizeObserver = new ResizeObserver(() => {
            map.resize();
        });

        resizeObserver.observe(container);
        map.addControl(
            new NavigationControl({
                visualizePitch: true
            }),
            "top-left"
        );

        map.addControl(
            new FullscreenControl(),
            "top-left"
        );

        map.addControl(
            new ScaleControl({
                maxWidth: 100,
                unit: "nautical"
            }),
            "bottom-left"
        );

        function handleLoad() {
            setReady(true);
        }

        map.on("load", handleLoad);

        return () => {
            map.off("load", handleLoad);
            resizeObserver.disconnect();
            mapRef.current = null;
            setReady(false);
            map.remove();
        };

    }, []);

    return {
        mapContainer,
        mapRef,
        ready
    };
}