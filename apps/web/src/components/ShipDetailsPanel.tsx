import type { Ship } from "../types/ship";
import "./ShipDetailsPanel.css";
import type {
    ShipTrajectoryPoint
} from "../types/trajectory";

import {
    getShipTrajectoryStats
} from "../utils/shipTrajectoryStats";

interface ShipDetailsPanelProps {
    ship: Ship;
    onClose: () => void;
    trajectory: ShipTrajectoryPoint[];
    trajectoryError: string | null;
}

export default function ShipDetailsPanel({
    ship,
    onClose,
    trajectory,
    trajectoryError,
}: ShipDetailsPanelProps) {
    const stats = getShipTrajectoryStats(trajectory);

    return (
        <aside className="ship-details-panel">
            <div className="ship-details-header">
                <h2>{ship.name ?? "Unknown vessel"}</h2>
                <button onClick={onClose}>✕</button>
            </div>

            <p>MMSI: {ship.id}</p>
            <p>Speed: {ship.speed ?? "N/A"} knots</p>
            <p>Heading: {ship.heading ?? "N/A"}</p>
            <p>Course: {ship.course ?? "N/A"}</p>
            <p>Latitude: {ship.latitude.toFixed(6)}</p>
            <p>Longitude: {ship.longitude.toFixed(6)}</p>
            <p>
                Last received:{" "}
                {new Date(ship.lastSeen).toLocaleTimeString()}
            </p>
            <hr />

            <h3>Trajectory</h3>

            <p>Recorded positions: {stats.pointCount}</p>

            <p>
                Tracking duration: {stats.durationMinutes.toFixed(1)} min
            </p>

            <p>
                Recorded distance: {stats.distanceNm.toFixed(2)} nm
            </p>

            <p>
                Average recorded speed: {
                    stats.averageSpeed !== null
                        ? `${stats.averageSpeed.toFixed(1)} knots`
                        : "N/A"
                }
            </p>

            <p>
                Maximum recorded speed: {
                    stats.maxSpeed !== null
                        ? `${stats.maxSpeed.toFixed(1)} knots`
                        : "N/A"
                }
            </p>

            {trajectoryError && (
                <p role="alert">{trajectoryError}</p>
            )}
        </aside>
    );
}