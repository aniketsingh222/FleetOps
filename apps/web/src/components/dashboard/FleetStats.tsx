import {
    Plane,
    Ship,
    Navigation,
    Waves
} from "lucide-react";

import StatCard from "./StatCard";

interface FleetStatsProps {
    aircraftCount: number | null;
    shipCount: number | null;
    airborneCount: number | null;
    movingShipCount: number | null;
}

export default function FleetStats({
    aircraftCount,
    shipCount,
    airborneCount,
    movingShipCount
}: FleetStatsProps) {
    return (
        <section
            aria-label="Fleet statistics"
            className="grid shrink-0 grid-cols-2 gap-3 px-4 py-3 lg:grid-cols-4"
        >
            <StatCard
                label="Tracked aircraft"
                value={aircraftCount ?? "—"}
                icon={Plane}
                color="#38bdf8"
                description="Aircraft in coverage area"
            />

            <StatCard
                label="Tracked vessels"
                value={shipCount ?? "—"}
                icon={Ship}
                color="#2dd4bf"
                description="Vessels in coverage area"
            />

            <StatCard
                label="Airborne"
                value={airborneCount ?? "—"}
                icon={Navigation}
                color="#38bdf8"
                description="Aircraft currently in flight"
            />

            <StatCard
                label="Moving vessels"
                value={movingShipCount ?? "—"}
                icon={Waves}
                color="#2dd4bf"
                description="Vessels currently underway"
            />
        </section>
    );
}