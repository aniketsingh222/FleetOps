import { useState, useMemo } from "react";
import { useAircraft } from "./hooks/useAircraft";
import AircraftDetailsPanel from "./components/AircraftDetailsPanel";
import AircraftToolbar from "./components/AircraftToolbar";
import type { AircraftFilter } from "./types/aircraft";
import { useTrajectory } from "./hooks/useTrajectory";
import { useShips } from "./hooks/useShips";
import ShipDetailsPanel from "./components/ShipDetailsPanel";
import "./App.css";
import FleetMap from "./features/map/FleetMap";
import FleetToolbar from "./components/FleetToolbar";
import type { FleetFilter } from "./types/fleet";
import { filterAircraft, filterShips } from "./utils/fleetFilters";

function App() {

  const { aircraft, loading, error, lastUpdated } = useAircraft();
  const { ships, loading: shipsLoading, error: shipsError, lastUpdated: shipsLastUpdated } = useShips();
  const [selectedAircraftId, setSelectedAircraftId] = useState<string | null>(null);
  const [selectedShipId, setSelectedShipId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<AircraftFilter>("all");
  const [fleetFilter, setFleetFilter] = useState<FleetFilter>("all");
  const totalCount = aircraft.length;
  const airborneCount = aircraft.filter((plane) => !plane.onGround).length;
  const groundedCount = totalCount - airborneCount;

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

  const visibleShips = useMemo(() => {

    return filterShips(ships, search);

  }, [ships, search]);


  const filteredAircraft =
    fleetFilter === "ships" ? [] : visibleAircraft;

  const filteredShips =
    fleetFilter === "aircraft" ? [] : visibleShips;

  const selectedAircraft = visibleAircraft.find((plane) => plane.id === selectedAircraftId);
  const selectedShip = ships.find(ship => ship.id === selectedShipId);

  const { points, error: trajectoryError } = useTrajectory(
    selectedAircraft?.id ?? null,
    lastUpdated
  );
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
        <span>Aircraft Tracking</span>

        <span>{aircraft.length} aircraft</span>

        {loading && <span>Loading aircraft...</span>}

        {error && <span>{error}</span>}

        {lastUpdated && (
          <span>
            Updated: {lastUpdated.toLocaleTimeString()}
          </span>
        )}
        <span>Ships: {ships.length}</span>

        {shipsLoading && (
          <span>Loading ships...</span>
        )}

        {shipsError && (
          <span>Ship error: {shipsError}</span>
        )}

        {shipsLastUpdated && (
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
      <AircraftToolbar
        filter={filter}
        totalCount={totalCount}
        airborneCount={airborneCount}
        groundedCount={groundedCount}
        visibleCount={visibleAircraft.length}
        onFilterChange={(value) => {
          setFilter(value);
          setSelectedAircraftId(null);
        }}
      />
      <main className="dashboard">
        <FleetMap
          aircraft={filteredAircraft}
          ships={filteredShips}
          selectedAircraftId={selectedAircraft?.id ?? null}
          selectedShipId={selectedShip?.id ?? null}
          trajectory={points}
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
            onClose={() => setSelectedShipId(null)}
          />
        )}
      </main>

    </div>
  );
}

export default App;