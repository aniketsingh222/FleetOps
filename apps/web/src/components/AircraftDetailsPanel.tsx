import {
    Plane,
    Mountain,
    Gauge,
    Route,
    Clock,
    Compass,
    MapPin
} from "lucide-react";

import type { Aircraft } from "../types/aircraft";
import type { TrajectoryPoint } from "../types/trajectory";

import { calculateTrajectoryStats } from "../utils/trajectoryStats";

import AssetDetailsPanel from "./dashboard/AssetDetailsPanel";
import AssetMetric from "./dashboard/AssetMetric";
import TrajectoryChart from "./dashboard/TrajectoryChart";

interface AircraftDetailsPanelProps {
    aircraft: Aircraft;
    trajectory: TrajectoryPoint[];
    onClose: () => void;
}

export default function AircraftDetailsPanel({
    aircraft,
    trajectory,
    onClose
}: AircraftDetailsPanelProps) {

    const stats = calculateTrajectoryStats(trajectory);

    const color = aircraft.onGround
        ? "#fbbf24"
        : "#38bdf8";

    return (
        <AssetDetailsPanel
            title={aircraft.callsign?.trim() || "Unknown aircraft"}
            subtitle={`ICAO24 · ${aircraft.id}`}
            icon={Plane}
            color={color}
            status={aircraft.onGround ? "On ground" : "Airborne"}
            onClose={onClose}
        >

            <div className="grid grid-cols-2 gap-2">

                <AssetMetric
                    label="Altitude"
                    value={aircraft.altitude?.toFixed(0) ?? "—"}
                    unit="m"
                    icon={Mountain}
                    color={color}
                />

                <AssetMetric
                    label="Ground speed"
                    value={
                        aircraft.velocity !== null
                            ? (aircraft.velocity * 3.6).toFixed(0)
                            : "—"
                    }
                    unit="km/h"
                    icon={Gauge}
                    color={color}
                />

                <AssetMetric
                    label="Recorded distance"
                    value={stats.distanceKm.toFixed(2)}
                    unit="km"
                    icon={Route}
                    color={color}
                />

                <AssetMetric
                    label="Tracking duration"
                    value={stats.durationMinutes.toFixed(1)}
                    unit="min"
                    icon={Clock}
                    color={color}
                />

            </div>

            <TrajectoryChart
                title="Altitude history"
                unit="m"
                color={color}
                data={trajectory.map(point => ({
                    timestamp: point.timestamp,
                    value: point.altitude
                }))}
            />

            <section className="space-y-3">

                <h3 className="text-sm font-medium">
                    Aircraft information
                </h3>

                <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="size-4" />
                        Country
                    </span>

                    <span>{aircraft.country}</span>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-2 text-muted-foreground">
                        <Compass className="size-4" />
                        Heading
                    </span>

                    <span>
                        {aircraft.heading !== null
                            ? `${aircraft.heading.toFixed(0)}°`
                            : "Unavailable"}
                    </span>
                </div>

                <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">
                        Recorded positions
                    </span>

                    <span>{stats.pointCount}</span>
                </div>

            </section>

        </AssetDetailsPanel>
    );
}