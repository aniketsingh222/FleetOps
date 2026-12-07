import {
    Ship as ShipIcon,
    Gauge,
    Compass,
    Clock,
    Route,
    TrendingUp
} from "lucide-react";

import type { Ship } from "../types/ship";
import type { ShipTrajectoryPoint } from "../types/trajectory";

import { getShipTrajectoryStats } from "../utils/shipTrajectoryStats";

import AssetDetailsPanel from "./dashboard/AssetDetailsPanel";
import AssetMetric from "./dashboard/AssetMetric";
import TrajectoryChart from "./dashboard/TrajectoryChart";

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
    trajectoryError
}: ShipDetailsPanelProps) {

    const stats = getShipTrajectoryStats(trajectory);

    const color = "#2dd4bf";

    return (
        <AssetDetailsPanel
            title={ship.name?.trim() || "Unknown vessel"}
            subtitle={`MMSI · ${ship.id}`}
            icon={ShipIcon}
            color={color}
            status={
                ship.speed === null
                    ? "Speed unavailable"
                    : `${ship.speed.toFixed(1)} knots`
            }
            onClose={onClose}
        >

            <div className="grid grid-cols-2 gap-2">

                <AssetMetric
                    label="Current speed"
                    value={ship.speed?.toFixed(1) ?? "—"}
                    unit="kn"
                    icon={Gauge}
                    color={color}
                />

                <AssetMetric
                    label="Heading"
                    value={ship.heading?.toFixed(0) ?? "—"}
                    unit="°"
                    icon={Compass}
                    color={color}
                />

                <AssetMetric
                    label="Recorded distance"
                    value={stats.distanceNm.toFixed(2)}
                    unit="nm"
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
                title="Speed history"
                unit="kn"
                color={color}
                data={trajectory.map(point => ({
                    timestamp: point.timestamp,
                    value: point.speed
                }))}
            />

            <div className="grid grid-cols-2 gap-2">

                <AssetMetric
                    label="Average speed"
                    value={stats.averageSpeed?.toFixed(1) ?? "—"}
                    unit="kn"
                    icon={Gauge}
                    color={color}
                />

                <AssetMetric
                    label="Maximum speed"
                    value={stats.maxSpeed?.toFixed(1) ?? "—"}
                    unit="kn"
                    icon={TrendingUp}
                    color={color}
                />

            </div>

            <section className="space-y-3">

                <h3 className="text-sm font-medium">
                    Vessel information
                </h3>

                <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">
                        Latitude
                    </span>
                    <span>{ship.latitude.toFixed(6)}</span>
                </div>

                <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">
                        Longitude
                    </span>
                    <span>{ship.longitude.toFixed(6)}</span>
                </div>

                <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">
                        Course
                    </span>
                    <span>
                        {ship.course !== null
                            ? `${ship.course.toFixed(0)}°`
                            : "Unavailable"}
                    </span>
                </div>

                <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">
                        Recorded positions
                    </span>
                    <span>{stats.pointCount}</span>
                </div>

                <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">
                        Last received
                    </span>
                    <span>
                        {new Date(ship.lastSeen).toLocaleTimeString()}
                    </span>
                </div>

            </section>

            {trajectoryError && (
                <p
                    role="alert"
                    className="rounded-lg bg-amber-500/10 p-3 text-xs text-amber-400"
                >
                    {trajectoryError}
                </p>
            )}

        </AssetDetailsPanel>
    );
}