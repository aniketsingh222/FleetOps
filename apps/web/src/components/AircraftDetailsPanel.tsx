import type { Aircraft } from "../types/aircraft";
import "./AircraftDetailsPanel.css";
import type { TrajectoryPoint } from "../types/trajectory";
import { calculateTrajectoryStats } from "../utils/trajectoryStats";

interface AircraftDetailsPanelProps {
  aircraft: Aircraft;
  trajectory: TrajectoryPoint[];
  onClose: () => void;

}

export default function AircraftDetailsPanel({
  aircraft,
  trajectory,
  onClose,
}: AircraftDetailsPanelProps) {
  const stats = calculateTrajectoryStats(trajectory);
  return (
    <aside className="aircraft-panel">
      <div className="panel-header">
        <h2>{aircraft.callsign || "Unknown"}</h2>

        <button onClick={onClose} aria-label="Close aircraft details">
          ×
        </button>
      </div>

      <p>
        {aircraft.onGround ? "On ground" : "Airborne"}
      </p>

      <dl>
        <dt>Recorded positions</dt>
        <dd>{stats.pointCount}</dd>

        <dt>Tracking duration</dt>
        <dd>
          {stats.durationMinutes.toFixed(1)} min
        </dd>

        <dt>Recorded distance</dt>
        <dd>
          {stats.distanceKm.toFixed(2)} km
        </dd>
        <dt>ICAO24 identifier</dt>
        <dd>{aircraft.id}</dd>

        <dt>Country</dt>
        <dd>{aircraft.country}</dd>

        <dt>Altitude</dt>
        <dd>
          {typeof aircraft.altitude === "number"
            ? `${aircraft.altitude.toFixed(0)} m`
            : "Unavailable"}
        </dd>

        <dt>Ground speed</dt>
        <dd>
          {typeof aircraft.velocity === "number"
            ? `${(aircraft.velocity * 3.6).toFixed(0)} km/h`
            : "Unavailable"}
        </dd>

        <dt>Heading</dt>
        <dd>
          {typeof aircraft.heading === "number"
            ? `${aircraft.heading.toFixed(0)}°`
            : "Unavailable"}
        </dd>
      </dl>
    </aside>
  );
}