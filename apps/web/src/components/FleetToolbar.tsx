import {
    Layers,
    Plane,
    Ship,
    Search,
    SlidersHorizontal,
    X
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { FleetFilter } from "../types/fleet";
import type { AircraftFilter } from "../types/aircraft";
import type { ShipFilter } from "../types/ship";

interface FleetToolbarProps {
    filter: FleetFilter;
    aircraftFilter: AircraftFilter;
    shipFilter: ShipFilter;

    aircraftCount: number;
    shipCount: number;
    visibleAircraftCount: number;
    visibleShipCount: number;

    search: string;

    onSearchChange: (value: string) => void;
    onFilterChange: (value: FleetFilter) => void;
    onAircraftFilterChange: (value: AircraftFilter) => void;
    onShipFilterChange: (value: ShipFilter) => void;
}

export default function FleetToolbar({
    filter,
    aircraftFilter,
    shipFilter,
    aircraftCount,
    shipCount,
    visibleAircraftCount,
    visibleShipCount,
    search,
    onSearchChange,
    onFilterChange,
    onAircraftFilterChange,
    onShipFilterChange
}: FleetToolbarProps) {

    const categories = [
        {
            value: "all",
            label: "All",
            count: aircraftCount + shipCount,
            icon: Layers
        },
        {
            value: "aircraft",
            label: "Aircraft",
            count: aircraftCount,
            icon: Plane
        },
        {
            value: "ships",
            label: "Vessels",
            count: shipCount,
            icon: Ship
        }
    ] as const;

    const visibleCount =
        visibleAircraftCount + visibleShipCount;

    const totalCount =
        filter === "aircraft"
            ? aircraftCount
            : filter === "ships"
                ? shipCount
                : aircraftCount + shipCount;

    const selectClass =
        "h-9 rounded-md border border-border bg-card px-3 " +
        "text-sm text-foreground outline-none " +
        "focus-visible:ring-2 focus-visible:ring-ring";

    return (
        <section
            aria-label="Fleet filters"
            className="flex shrink-0 flex-wrap items-center gap-3 border-y border-border bg-card px-4 py-3"
        >

            {/* Fleet categories */}
            <div className="flex items-center gap-1">
                {categories.map((category) => {
                    const Icon = category.icon;
                    const active = filter === category.value;

                    return (
                        <Button
                            key={category.value}
                            variant={active ? "default" : "ghost"}
                            size="sm"
                            aria-pressed={active}
                            onClick={() =>
                                onFilterChange(category.value)
                            }
                        >
                            <Icon className="size-4" />

                            {category.label}

                            <span className="text-xs opacity-75">
                                {category.count}
                            </span>
                        </Button>
                    );
                })}
            </div>

            {/* Status filters */}
            <div className="flex flex-wrap items-center gap-2">

                <SlidersHorizontal
                    className="size-4 text-muted-foreground"
                />

                {filter !== "ships" && (
                    <select
                        aria-label="Filter aircraft"
                        className={selectClass}
                        value={aircraftFilter}
                        onChange={(event) =>
                            onAircraftFilterChange(
                                event.target.value as AircraftFilter
                            )
                        }
                    >
                        <option value="all">All aircraft</option>
                        <option value="airborne">Airborne</option>
                        <option value="grounded">Grounded</option>
                    </select>
                )}

                {filter !== "aircraft" && (
                    <select
                        aria-label="Filter vessels"
                        className={selectClass}
                        value={shipFilter}
                        onChange={(event) =>
                            onShipFilterChange(
                                event.target.value as ShipFilter
                            )
                        }
                    >
                        <option value="all">All vessels</option>
                        <option value="moving">Moving</option>
                        <option value="stationary">Stationary</option>
                        <option value="unknown">Unknown speed</option>
                    </select>
                )}

            </div>

            {/* Search */}
            <div className="relative min-w-48 flex-1 lg:ml-auto lg:max-w-72">

                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                    aria-label="Search fleet assets"
                    placeholder="Search callsign, vessel or ID..."
                    value={search}
                    onChange={(event) =>
                        onSearchChange(event.target.value)
                    }
                    className="h-9 bg-background pl-9 pr-9"
                />

                {search && (
                    <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => onSearchChange("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                        <X className="size-4" />
                    </button>
                )}

            </div>

            {/* Visible asset count */}
            <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                Showing {visibleCount} of {totalCount}
            </span>

        </section>
    );
}