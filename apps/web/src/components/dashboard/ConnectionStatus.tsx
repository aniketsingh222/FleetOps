import { Wifi, WifiOff, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ConnectionStatusProps {
    status: string;
}

export default function ConnectionStatus({
    status
}: ConnectionStatusProps) {
    const connected = status === "connected";
    const reconnecting = status === "reconnecting";

    const Icon = connected
        ? Wifi
        : reconnecting
            ? RefreshCw
            : WifiOff;

    return (
        <Badge
            variant="outline"
            className={`gap-2 px-3 py-1.5 ${
                connected
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                    : reconnecting
                        ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                        : "border-slate-500/20 bg-slate-500/10 text-slate-400"
            }`}
        >
            <Icon
                className={`size-3.5 ${
                    reconnecting ? "animate-spin" : ""
                }`}
            />

            {connected
                ? "Connected"
                : reconnecting
                    ? "Reconnecting"
                    : status}
        </Badge>
    );
}