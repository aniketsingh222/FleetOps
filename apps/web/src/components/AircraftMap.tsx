import { useEffect, useState } from "react";
import { GeoJSONSource } from "maplibre-gl";
import { useMap } from "../features/map/hooks/useMap";
import type { Aircraft } from "../types/aircraft";
import { aircraftTheme } from "../config/aircraftTheme";
import type { TrajectoryPoint } from "../types/trajectory";
import { toTrajectoryGeoJSON } from "../utils/trajectoryGeoJSON";
import type { Ship } from "../types/ship";
import { shipTheme } from "../config/shipTheme";
import shipIcon from "../assets/ship/ship.svg";
import { useAircraftLayer } from "../features/map/hooks/useAircraftLayer";

import { addAircraftLayer } from "../features/map/layers/aircraftLayer";
import { addTrajectoryLayer } from "../features/map/layers/trajectoryLayer";
import { addShipLayer } from "../features/map/layers/shipLayer";
import { useShipLayer } from "../features/map/hooks/useShipLayer";

import "maplibre-gl/dist/maplibre-gl.css";
import "./AircraftMap.css";


interface AircraftMapProps {
    aircraft: Aircraft[];
    ships: Ship[];
    selectedAircraftId: string | null;
    trajectory: TrajectoryPoint[];
    onAircraftSelect: (id: string) => void;
    selectedShipId: string | null;
    onShipSelect: (id: string) => void;
}

export default function AircraftMap({
    aircraft,
    ships,
    selectedAircraftId,
    selectedShipId,
    trajectory,
    onAircraftSelect,
    onShipSelect
}: AircraftMapProps) {

    const { mapContainer, mapRef, ready } = useMap();

    const [mapReady, setMapReady] = useState(false);
    const [shipsReady, setShipsReady] = useState(false);

    useEffect(() => {

        const map = mapRef.current;

        if (!ready || !map) return;

        let cancelled = false;
        const image = new Image(
            aircraftTheme.iconWidth,
            aircraftTheme.iconHeight
        );

        image.onload = () => {
            if (cancelled) return;

            addTrajectoryLayer(map);
            addAircraftLayer(map, image);

            setMapReady(true);
        };


        const vesselImage = new Image(
            shipTheme.icon.width,
            shipTheme.icon.height
        );

        vesselImage.onload = () => {

            if (cancelled) return;

            addShipLayer(map, vesselImage);

            setShipsReady(true);
        };

        vesselImage.onerror = () => {
            console.error("Failed to load ship icon");
        };
        vesselImage.src = shipIcon;

        image.onerror = () => {
            console.error("Failed to load airplane icon");
        };
        image.src = aircraftTheme.icon;

        return () => {
            cancelled = true;
            image.onload = null;
            image.onerror = null;
            vesselImage.onload = null;
            vesselImage.onerror = null;
        };

    }, [ready, mapRef]);

    useEffect(() => {
        const map = mapRef.current;

        if (!mapReady || !map) return;

        const source = map.getSource("aircraft-trajectory");

        if (source instanceof GeoJSONSource) {
            source.setData(toTrajectoryGeoJSON(trajectory));
        }
    }, [trajectory, mapReady]);

    useAircraftLayer(
        mapRef,
        mapReady,
        aircraft,
        selectedAircraftId,
        onAircraftSelect
    );

    useShipLayer(
        mapRef,
        shipsReady,
        ships,
        selectedShipId,
        onShipSelect
    );

    return <div ref={mapContainer} className="map" />;
}