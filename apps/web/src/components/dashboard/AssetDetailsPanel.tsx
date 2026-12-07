import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

import "./AssetDetailsPanel.css";

interface AssetDetailsPanelProps {
    title: string;
    subtitle: string;
    icon: LucideIcon;
    color: string;
    status?: string;
    onClose: () => void;
    children: ReactNode;
}

export default function AssetDetailsPanel({
    title,
    subtitle,
    icon: Icon,
    color,
    status,
    onClose,
    children
}: AssetDetailsPanelProps) {

    return (
        <aside
            className="asset-details-panel"
            aria-label={`${title} details`}
        >
            <header className="asset-panel-header">
                <div
                    className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary"
                    style={{ color }}
                >
                    <Icon className="size-6" />
                </div>

                <div className="min-w-0 flex-1">
                    <h2 className="truncate text-lg font-semibold">
                        {title}
                    </h2>

                    <p className="truncate text-xs text-muted-foreground">
                        {subtitle}
                    </p>
                </div>

                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    aria-label="Close asset details"
                >
                    <X className="size-4" />
                </Button>
            </header>

            <div className="asset-panel-content">

                {status && (
                    <div className="flex items-center gap-2 text-xs font-medium">
                        <span
                            className="size-2 rounded-full"
                            style={{ backgroundColor: color }}
                        />
                        <span style={{ color }}>
                            {status}
                        </span>
                    </div>
                )}

                {children}

            </div>
        </aside>
    );
}