import type { ShipFilter } from "../types/ship";
import "./ShipToolbar.css";

interface ShipToolbarProps {
    filter: ShipFilter;
    totalCount: number;
    movingCount: number;
    stationaryCount: number;
    unknownCount: number;
    visibleCount: number;
    onFilterChange: (value: ShipFilter) => void;
}

export default function ShipToolbar({
    filter,
    totalCount,
    movingCount,
    stationaryCount,
    unknownCount,
    visibleCount,
    onFilterChange
}: ShipToolbarProps) {

    return (
        <section className="ship-toolbar">

            <div className="ship-stats">
                <span>Total: {totalCount}</span>

                <span className="ship-moving">
                    Moving: {movingCount}
                </span>

                <span className="ship-stationary">
                    Stationary: {stationaryCount}
                </span>

                <span className="ship-unknown">
                    Unknown: {unknownCount}
                </span>
            </div>

            <div className="ship-controls">
                <select
                    aria-label="Filter vessels"
                    value={filter}
                    onChange={(event) =>
                        onFilterChange(
                            event.target.value as ShipFilter
                        )
                    }
                >
                    <option value="all">All vessels</option>
                    <option value="moving">Moving</option>
                    <option value="stationary">Stationary</option>
                    <option value="unknown">Unknown speed</option>
                </select>
            </div>

            <span className="ship-count">
                Showing {visibleCount} of {totalCount} vessels
            </span>

        </section>
    );
}