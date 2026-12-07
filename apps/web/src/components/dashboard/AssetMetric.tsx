import type { LucideIcon } from "lucide-react";

interface AssetMetricProps {
    label: string;
    value: string | number;
    unit?: string;
    icon?: LucideIcon;
    color?: string;
}

export default function AssetMetric({
    label,
    value,
    unit,
    icon: Icon,
    color = "#94a3b8"
}: AssetMetricProps) {

    return (
        <div className="min-w-0 rounded-lg border border-border bg-background p-3">

            <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                    {label}
                </span>

                {Icon && (
                    <Icon
                        className="size-4 shrink-0"
                        style={{ color }}
                    />
                )}
            </div>

            <div className="flex flex-wrap items-baseline gap-1">
                <span className="text-lg font-semibold tabular-nums">
                    {value}
                </span>

                {unit && (
                    <span className="text-xs text-muted-foreground">
                        {unit}
                    </span>
                )}
            </div>

        </div>
    );
}