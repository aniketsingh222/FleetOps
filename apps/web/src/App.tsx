
import { useState, useMemo } from "react";
import FleetStats from "./components/dashboard/FleetStats";
import { useFleetSocket } from "./hooks/useFleetSocket";
import { useTrajectory } from "./hooks/useTrajectory";
import { useShipTrajectory } from "./hooks/useShipTrajectory";

import AircraftDetailsPanel from "./components/AircraftDetailsPanel";
import ShipDetailsPanel from "./components/ShipDetailsPanel";
import FleetToolbar from "./components/FleetToolbar";
import FleetMap from "./features/map/FleetMap";

import type { AircraftFilter } from "./types/aircraft";
import type { FleetFilter } from "./types/fleet";
import type { ShipFilter } from "./types/ship";
import DashboardHeader from "./components/dashboard/DashboardHeader";
import { filterShips } from "./utils/fleetFilters";
import { getShipStats } from "./utils/shipStats";

import "./App.css";

function App() {

  const {
    ships,
    aircraft: socketAircraft,
    status: connectionStatus,
    error: socketError,
    shipsLastUpdated,
    aircraftLastUpdated
  } = useFleetSocket();

  const aircraft = useMemo(
    () => socketAircraft ?? [],
    [socketAircraft]
  );

  const lastUpdated = useMemo(
    () =>
      aircraftLastUpdated === null
        ? null
        : new Date(aircraftLastUpdated),
    [aircraftLastUpdated]
  );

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

  // Aircraft statistics
  const totalCount = aircraft.length;

  const airborneCount = aircraft.filter(
    (plane) => !plane.onGround
  ).length;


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
        <div
          role="status"
          className="shrink-0 bg-amber-500/10 px-5 py-2 text-xs text-amber-400"
        >
          {trajectoryError}
        </div>
      )}

      <DashboardHeader
        connectionStatus={connectionStatus}
        aircraftLastUpdated={aircraftLastUpdated}
        shipsLastUpdated={shipsLastUpdated}
      />

      {(socketError || connectionStatus === "reconnecting") && (
        <div
          role="status"
          className="shrink-0 border-b border-amber-500/20 bg-amber-500/10 px-5 py-2 text-xs text-amber-400"
        >
          {socketError ??
            "Reconnecting — showing last-known positions"}
        </div>
      )}

      <FleetStats
        aircraftCount={
          socketAircraft === null ? null : totalCount
        }
        shipCount={
          shipsLastUpdated === null ? null : shipStats.total
        }
        airborneCount={
          socketAircraft === null ? null : airborneCount
        }
        movingShipCount={
          shipsLastUpdated === null ? null : shipStats.moving
        }
      />

      <FleetToolbar
        filter={fleetFilter}
        aircraftFilter={filter}
        shipFilter={shipFilter}

        aircraftCount={totalCount}
        shipCount={shipStats.total}

        visibleAircraftCount={filteredAircraft.length}
        visibleShipCount={filteredShips.length}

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

        onAircraftFilterChange={(value) => {
          setFilter(value);
          setSelectedAircraftId(null);
        }}

        onShipFilterChange={(value) => {
          setShipFilter(value);
          setSelectedShipId(null);
        }}
      />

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
          onDeselect={() => {
            setSelectedAircraftId(null);
            setSelectedShipId(null);
          }}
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
