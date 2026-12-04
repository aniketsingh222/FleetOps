import type { Aircraft } from "../../types/aircraft";
import type { Ship } from "../../types/ship";
import type { TrajectoryPoint } from "../../types/trajectory";

import { useMap } from "./hooks/useMap";
import { useMapLayers } from "./hooks/useMapLayers";
import { useAircraftLayer } from "./hooks/useAircraftLayer";
import { useShipLayer } from "./hooks/useShipLayer";
import { useTrajectoryLayer } from "./hooks/useTrajectoryLayer";
import type {
    ShipTrajectoryPoint
} from "../../types/trajectory";

import {
    useShipTrajectoryLayer
} from "./hooks/useShipTrajectoryLayer";

import "maplibre-gl/dist/maplibre-gl.css";
import "./FleetMap.css";


interface FleetMapProps {
    aircraft: Aircraft[];
    ships: Ship[];
    selectedAircraftId: string | null;
    selectedShipId: string | null;
    trajectory: TrajectoryPoint[];
    onAircraftSelect: (id: string) => void;
    onShipSelect: (id: string) => void;
    shipTrajectory: ShipTrajectoryPoint[];
}

export default function FleetMap({
    aircraft,
    ships,
    selectedAircraftId,
    selectedShipId,
    trajectory,
    onAircraftSelect,
    onShipSelect,
    shipTrajectory,
}: FleetMapProps) {

    const { mapContainer, mapRef, ready } = useMap();

    const { aircraftReady, shipsReady } =
        useMapLayers(mapRef, ready);

    useAircraftLayer(
        mapRef,
        aircraftReady,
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

    useTrajectoryLayer(
        mapRef,
        aircraftReady,
        trajectory
    );
    useShipTrajectoryLayer(
        mapRef,
        shipsReady,
        shipTrajectory
    );

    return <div ref={mapContainer} className="map" />;
}