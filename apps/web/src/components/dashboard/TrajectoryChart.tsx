import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import { ChartNoAxesCombined } from "lucide-react";

interface ChartPoint {
    timestamp: number;
    value: number | null;
}

interface TrajectoryChartProps {
    title: string;
    unit: string;
    color: string;
    data: ChartPoint[];
}

export default function TrajectoryChart({
    title,
    unit,
    color,
    data
}: TrajectoryChartProps) {

    const validPoints = data.filter(
        point =>
            typeof point.value === "number" &&
            Number.isFinite(point.value)
    );

    const sortedData = [...data].sort(
        (a, b) => a.timestamp - b.timestamp
    );

    return (
        <section className="rounded-xl border border-border bg-background p-3">

            <h3 className="mb-3 text-sm font-medium">
                {title}
            </h3>

            {validPoints.length < 2 ? (

                <div className="flex h-32 flex-col items-center justify-center gap-2 text-center">

                    <ChartNoAxesCombined
                        className="size-7 text-muted-foreground"
                    />

                    <p className="text-xs text-muted-foreground">
                        Not enough recorded data yet
                    </p>

                </div>

            ) : (

                <div className="h-40 w-full min-w-0">

                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                    >
                        <AreaChart
                            data={sortedData}
                            margin={{
                                top: 5,
                                right: 8,
                                bottom: 0,
                                left: -15
                            }}
                        >

                            <CartesianGrid
                                stroke="#263244"
                                strokeDasharray="3 3"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="timestamp"
                                type="number"
                                scale="time"
                                domain={["dataMin", "dataMax"]}
                                tickFormatter={value =>
                                    new Date(value).toLocaleTimeString(
                                        [],
                                        {
                                            hour: "2-digit",
                                            minute: "2-digit"
                                        }
                                    )
                                }
                                tick={{
                                    fill: "#94a3b8",
                                    fontSize: 10
                                }}
                                tickCount={3}
                                axisLine={false}
                                tickLine={false}
                            />

                            <YAxis
                                tick={{
                                    fill: "#94a3b8",
                                    fontSize: 10
                                }}
                                axisLine={false}
                                tickLine={false}
                                width={55}
                            />

                            <Tooltip
                                contentStyle={{
                                    background: "#111a28",
                                    border: "1px solid #263244",
                                    borderRadius: "8px",
                                    fontSize: "12px"
                                }}
                                labelStyle={{
                                    color: "#94a3b8"
                                }}
                                labelFormatter={value =>
                                    new Date(Number(value))
                                        .toLocaleString()
                                }
                            />

                            <Area
                                type="linear"
                                dataKey="value"
                                name={title}
                                unit={` ${unit}`}
                                stroke={color}
                                fill={color}
                                fillOpacity={0.12}
                                strokeWidth={2}
                                connectNulls={false}
                                dot={{ r: 2 }}
                                activeDot={{ r: 4 }}
                                isAnimationActive={false}
                            />

                        </AreaChart>
                    </ResponsiveContainer>

                </div>
            )}
        </section>
    );
}