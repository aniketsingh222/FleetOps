
import { useState, useMemo, useEffect } from "react";

import { useAircraft } from "./hooks/useAircraft";
import { useFleetSocket } from "./hooks/useFleetSocket";
import { useTrajectory } from "./hooks/useTrajectory";
import { useShipTrajectory } from "./hooks/useShipTrajectory";

import AircraftDetailsPanel from "./components/AircraftDetailsPanel";
import AircraftToolbar from "./components/AircraftToolbar";
import ShipDetailsPanel from "./components/ShipDetailsPanel";
import ShipToolbar from "./components/ShipToolbar";
import FleetToolbar from "./components/FleetToolbar";

import FleetMap from "./features/map/FleetMap";

import type { AircraftFilter } from "./types/aircraft";
import type { FleetFilter } from "./types/fleet";
import type { ShipFilter } from "./types/ship";

import { filterShips } from "./utils/fleetFilters";
import { getShipStats } from "./utils/shipStats";

import "./App.css";

function App() {
  // Aircraft REST polling (temporary)
  const {
    aircraft,
    loading,
    error,
    lastUpdated
  } = useAircraft();

  // Real-time WebSocket connection
  const {
    ships,
    aircraft: socketAircraft,
    status: connectionStatus,
    error: socketError,
    shipsLastUpdated,
    aircraftLastUpdated: socketAircraftLastUpdated
  } = useFleetSocket();

  // Selection and filter state
  const [selectedAircraftId, setSelectedAircraftId] =
    useState<string | null>(null);

  const [selectedShipId, setSelectedShipId] =
    useState<string | null>(null);

  const [search, setSearch] = useState("");

  const [filter, setFilter] =
    useState<AircraftFilter>("all");

  const [fleetFilter, setFleetFilter] =
    useState<FleetFilter>("all");

  const [shipFilter, setShipFilter] =
    useState<ShipFilter>("all");

  // Temporary WebSocket debugging
  useEffect(() => {
    console.log("Fleet WebSocket state:", {
      connectionStatus,
      ships: ships.length,
      aircraft: socketAircraft?.length,
      shipsLastUpdated,
      socketAircraftLastUpdated,
      socketError
    });
  }, [
    connectionStatus,
    ships,
    socketAircraft,
    shipsLastUpdated,
    socketAircraftLastUpdated,
    socketError
  ]);

  // Aircraft statistics
  const totalCount = aircraft.length;

  const airborneCount = aircraft.filter(
    (plane) => !plane.onGround
  ).length;

  const groundedCount = totalCount - airborneCount;

  // Aircraft filtering
  const visibleAircraft = useMemo(() => {
    const query = search.trim().toLowerCase();

    return aircraft.filter((plane) => {
      const matchesSearch =
        (plane.callsign ?? "").toLowerCase().includes(query) ||
        plane.id.toLowerCase().includes(query);

      const matchesFilter =
        filter === "all" ||
        (filter === "airborne" && !plane.onGround) ||
        (filter === "grounded" && plane.onGround);

      return matchesSearch && matchesFilter;
    });
  }, [aircraft, search, filter]);

  // Ship filtering
  const visibleShips = useMemo(() => {
    return filterShips(ships, search, shipFilter);
  }, [ships, search, shipFilter]);

  // Fleet category filtering
  const filteredAircraft =
    fleetFilter === "ships" ? [] : visibleAircraft;

  const filteredShips =
    fleetFilter === "aircraft" ? [] : visibleShips;

  // Selected fleet entities
  const selectedAircraft = filteredAircraft.find(
    (plane) => plane.id === selectedAircraftId
  );

  const selectedShip = filteredShips.find(
    (ship) => ship.id === selectedShipId
  );

  // Ship statistics
  const shipStats = useMemo(() => {
    return getShipStats(ships);
  }, [ships]);

  // Aircraft trajectory
  const {
    points,
    error: trajectoryError
  } = useTrajectory(
    selectedAircraft?.id ?? null,
    lastUpdated
  );

  // Ship trajectory
  const {
    points: shipTrajectory,
    error: shipTrajectoryError
  } = useShipTrajectory(
    selectedShip?.id ?? null,
    shipsLastUpdated
  );

  // Selection handlers
  function handleAircraftSelect(id: string) {
    setSelectedShipId(null);
    setSelectedAircraftId(id);
  }

  function handleShipSelect(id: string) {
    setSelectedAircraftId(null);
    setSelectedShipId(id);
  }

  return (
    <div className="app">

      {trajectoryError && (
        <span>{trajectoryError}</span>
      )}

      <header className="header">
        <h1>FleetOps</h1>

        <span>Fleet Tracking</span>

        {/* WebSocket connection status */}
        <span>
          WebSocket: {connectionStatus}
        </span>

        {socketError && (
          <span>Connection error: {socketError}</span>
        )}

        {/* Aircraft information */}
        <span>{aircraft.length} aircraft</span>

        {loading && (
          <span>Loading aircraft...</span>
        )}

        {error && (
          <span>{error}</span>
        )}

        {lastUpdated && (
          <span>
            Aircraft updated: {lastUpdated.toLocaleTimeString()}
          </span>
        )}

        {/* Ship information */}
        <span>Ships: {ships.length}</span>

        {shipsLastUpdated === null &&
          connectionStatus === "connecting" && (
            <span>Loading ships...</span>
          )}

        {shipsLastUpdated === null &&
          connectionStatus === "connected" && (
            <span>Waiting for fleet data...</span>
          )}

        {connectionStatus === "reconnecting" && (
          <span>Reconnecting to fleet server...</span>
        )}

        {shipsLastUpdated !== null && (
          <span>
            Ships updated: {
              new Date(shipsLastUpdated).toLocaleTimeString()
            }
          </span>
        )}
      </header>

      <FleetToolbar
        filter={fleetFilter}
        aircraftCount={aircraft.length}
        shipCount={ships.length}
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setSelectedAircraftId(null);
          setSelectedShipId(null);
        }}
        onFilterChange={(value) => {
          setFleetFilter(value);
          setSelectedAircraftId(null);
          setSelectedShipId(null);
        }}
      />

      {fleetFilter !== "ships" && (
        <AircraftToolbar
          filter={filter}
          totalCount={totalCount}
          airborneCount={airborneCount}
          groundedCount={groundedCount}
          visibleCount={filteredAircraft.length}
          onFilterChange={(value) => {
            setFilter(value);
            setSelectedAircraftId(null);
          }}
        />
      )}

      {fleetFilter !== "aircraft" && (
        <ShipToolbar
          filter={shipFilter}
          totalCount={shipStats.total}
          movingCount={shipStats.moving}
          stationaryCount={shipStats.stationary}
          unknownCount={shipStats.unknown}
          visibleCount={filteredShips.length}
          onFilterChange={(value) => {
            setShipFilter(value);
            setSelectedShipId(null);
          }}
        />
      )}

      <main className="dashboard">
        <FleetMap
          aircraft={filteredAircraft}
          ships={filteredShips}
          selectedAircraftId={selectedAircraft?.id ?? null}
          selectedShipId={selectedShip?.id ?? null}
          trajectory={points}
          shipTrajectory={shipTrajectory}
          onAircraftSelect={handleAircraftSelect}
          onShipSelect={handleShipSelect}
        />

        {selectedAircraft && (
          <AircraftDetailsPanel
            aircraft={selectedAircraft}
            trajectory={points}
            onClose={() => setSelectedAircraftId(null)}
          />
        )}

        {selectedShip && (
          <ShipDetailsPanel
            ship={selectedShip}
            trajectory={shipTrajectory}
            trajectoryError={shipTrajectoryError}
            onClose={() => setSelectedShipId(null)}
          />
        )}
      </main>
    </div>
  );
}

export default App;
