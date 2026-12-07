import { Radar, Globe2 } from "lucide-react";
import ConnectionStatus from "./ConnectionStatus";

interface DashboardHeaderProps {
    connectionStatus: string;
    aircraftLastUpdated: number | null;
    shipsLastUpdated: number | null;
}

function formatTime(timestamp: number | null): string {
    if (timestamp === null) {
        return "Waiting";
    }

    return new Date(timestamp).toLocaleTimeString();
}

export default function DashboardHeader({
    connectionStatus,
    aircraftLastUpdated,
    shipsLastUpdated
}: DashboardHeaderProps) {
    return (
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-border bg-card px-5 py-3">

            <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl border border-sky-500/20 bg-sky-500/10">
                    <Radar className="size-6 text-sky-400" />
                </div>

                <div>
                    <h1 className="text-lg font-semibold tracking-tight">
                        FleetOps
                    </h1>

                    <p className="text-xs text-muted-foreground">
                        Fleet Intelligence Platform
                    </p>
                </div>
            </div>

            <div className="hidden items-center gap-2 text-sm text-muted-foreground lg:flex">
                <Globe2 className="size-4" />
                New York Metropolitan Area
            </div>

            <div className="flex items-center gap-5">

                <div className="hidden text-xs text-muted-foreground md:block">
                    <p>
                        Aircraft: {formatTime(aircraftLastUpdated)}
                    </p>

                    <p>
                        Vessels: {formatTime(shipsLastUpdated)}
                    </p>
                </div>

                <ConnectionStatus status={connectionStatus} />

            </div>
        </header>
    );
}