import type { FleetFilter } from "../types/fleet";
import "./FleetToolbar.css";

interface FleetToolbarProps {
    filter: FleetFilter;
    aircraftCount: number;
    shipCount: number;
    onFilterChange: (filter: FleetFilter) => void;
    search: string;
    onSearchChange: (value: string) => void;
}

export default function FleetToolbar({
    filter,
    aircraftCount,
    shipCount,
    onFilterChange,
    search,
    onSearchChange
}: FleetToolbarProps) {

    return (
        <div className="fleet-toolbar">
            <button
                className={filter === "all" ? "active" : ""}
                onClick={() => onFilterChange("all")}
            >
                All ({aircraftCount + shipCount})
            </button>

            <button
                className={filter === "aircraft" ? "active" : ""}
                onClick={() => onFilterChange("aircraft")}
            >
                Aircraft ({aircraftCount})
            </button>

            <button
                className={filter === "ships" ? "active" : ""}
                onClick={() => onFilterChange("ships")}
            >
                Ships ({shipCount})
            </button>
            <input
                className="fleet-search"
                type="search"
                placeholder="Search callsign, vessel or ID..."
                aria-label="Search fleet assets"
                value={search}
                onChange={(event) =>
                    onSearchChange(event.target.value)
                }
            />
        </div>
    );
}