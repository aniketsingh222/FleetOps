import { useEffect, useState } from "react";

import type {
    ShipTrajectoryPoint
} from "../types/trajectory";

import {
    fetchShipTrajectory
} from "../services/shipTrajectoryApi";

interface TrajectoryResult {
    shipId: string;
    points: ShipTrajectoryPoint[];
}

export function useShipTrajectory(
    shipId: string | null,
    lastUpdated: number | null
) {
    const [result, setResult] =
        useState<TrajectoryResult | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    useEffect(() => {

        if (!shipId) {
            setResult(null);
            setError(null);
            return;
        }

        const controller = new AbortController();

        setError(null);

        async function loadTrajectory(id: string) {
            try {
                const data = await fetchShipTrajectory(
                    id,
                    controller.signal
                );

                if (controller.signal.aborted) return;

                setResult({
                    shipId: id,
                    points: data.points
                });

            } catch (error) {

                if (controller.signal.aborted) return;

                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to load ship trajectory"
                );
            }
        }

        void loadTrajectory(shipId);

        return () => controller.abort();

    }, [shipId, lastUpdated]);

    const points =
        result && result.shipId === shipId
            ? result.points
            : [];

    return { points, error };
}