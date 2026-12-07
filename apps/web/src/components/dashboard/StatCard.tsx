import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface StatCardProps {
    label: string;
    value: number | string;
    icon: LucideIcon;
    color: string;
    description?: string;
}

export default function StatCard({
    label,
    value,
    icon: Icon,
    color,
    description
}: StatCardProps) {
    return (
        <Card className="gap-2 rounded-xl border-border bg-card p-4">
            <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                    {label}
                </span>

                <Icon
                    className="size-4"
                    style={{ color }}
                />
            </div>

            <div className="text-2xl font-semibold tracking-tight tabular-nums">
                {value}
            </div>

            {description && (
                <p className="text-xs text-muted-foreground">
                    {description}
                </p>
            )}
        </Card>
    );
}