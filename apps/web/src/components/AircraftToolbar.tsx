import type { AircraftFilter } from "../types/aircraft";
import "./AircraftToolbar.css";

interface AircraftToolbarProps {
  filter: AircraftFilter;
  totalCount: number;
  airborneCount: number;
  groundedCount: number;
  visibleCount: number;
  onFilterChange: (value: AircraftFilter) => void;
}

export default function AircraftToolbar({
  filter,
  totalCount,
  airborneCount,
  groundedCount,
  visibleCount,
  onFilterChange,
}: AircraftToolbarProps) {
  return (
    <section className="aircraft-toolbar">
      <div className="aircraft-stats">
        <span>Total: {totalCount}</span>
        <span>Airborne: {airborneCount}</span>
        <span>Grounded: {groundedCount}</span>
      </div>

      <div className="aircraft-controls">


        <select
          aria-label="Filter aircraft"
          value={filter}
          onChange={(event) =>
            onFilterChange(
              event.target.value as AircraftFilter
            )
          }
        >
          <option value="all">All aircraft</option>
          <option value="airborne">Airborne</option>
          <option value="grounded">Grounded</option>
        </select>
      </div>

      <span className="aircraft-count">
        Showing {visibleCount} of {totalCount} aircraft
      </span>
    </section>
  );
}