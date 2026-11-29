import { useState } from "react";
import AircraftMap from "./components/AircraftMap";
import { useAircraft } from "./hooks/useAircraft";
import AircraftDetailsPanel from "./components/AircraftDetailsPanel";

import "./App.css";

function App() {
  const { aircraft, loading, error, lastUpdated } =
    useAircraft();

  const [selectedAircraftId, setSelectedAircraftId] =
    useState<string | null>(null);

  const selectedAircraft = aircraft.find(
    (plane) => plane.id === selectedAircraftId
  );

  return (
    <div className="app">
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
      </header>

      <main className="dashboard">
        <AircraftMap
          aircraft={aircraft}
          onAircraftSelect={setSelectedAircraftId}
        />

        {selectedAircraft && (
          <AircraftDetailsPanel
            aircraft={selectedAircraft}
            onClose={() => setSelectedAircraftId(null)}
          />
        )}
      </main>

    </div>
  );
}

export default App;