import type { Aircraft } from "../../types/aircraft";
import type { Ship } from "../../types/ship";
import type { TrajectoryPoint } from "../../types/trajectory";
import { useSelectionFocus } from "./hooks/useSelectionFocus";
import { useMap } from "./hooks/useMap";
import { useMapLayers } from "./hooks/useMapLayers";
import { useAircraftLayer } from "./hooks/useAircraftLayer";
import { useShipLayer } from "./hooks/useShipLayer";
import { useTrajectoryLayer } from "./hooks/useTrajectoryLayer";
import { useMapDeselection } from "./hooks/useMapDeselection";
import type { ShipTrajectoryPoint } from "../../types/trajectory";
import { useAssetFocus } from "./hooks/useAssetFocus";
import { useShipTrajectoryLayer } from "./hooks/useShipTrajectoryLayer";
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
    onDeselect: () => void;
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
    onDeselect,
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
    useSelectionFocus(
        mapRef,
        aircraftReady,
        shipsReady,
        selectedAircraftId,
        selectedShipId
    );
    useMapDeselection(
        mapRef,
        ready,
        onDeselect
    );

    useAssetFocus(
        mapRef,
        ready,
        aircraft,
        ships,
        selectedAircraftId,
        selectedShipId
    );

    return <div ref={mapContainer} className="map" />;
}