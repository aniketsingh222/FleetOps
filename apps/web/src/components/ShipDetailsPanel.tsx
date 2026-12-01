import type { Ship } from "../types/ship";
import "./ShipDetailsPanel.css";

interface ShipDetailsPanelProps {
    ship: Ship;
    onClose: () => void;
}

export default function ShipDetailsPanel({
    ship,
    onClose
}: ShipDetailsPanelProps) {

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
        </aside>
    );
}