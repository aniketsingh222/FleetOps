import { useEffect, useState } from "react";
import { fetchTrajectory } from "../services/trajectoryApi";
import type { TrajectoryPoint } from "../types/trajectory";

export function useTrajectory(
  aircraftId: string | null,
  lastUpdated: Date | null
) {
  const [result, setResult] = useState<{
    aircraftId: string;
    points: TrajectoryPoint[];
  } | null>(null);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!aircraftId) {
      return;
    }

    const controller = new AbortController();

    async function loadTrajectory(id: string) {
      try {
        const data = await fetchTrajectory(
          id,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setResult({
            aircraftId: data.aircraftId,
            points: data.points,
          });

          setError(null);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load trajectory"
        );
      }
    }

    loadTrajectory(aircraftId);

    return () => {
      controller.abort();
    };
  }, [aircraftId, lastUpdated]);

  const points =
    result?.aircraftId === aircraftId
      ? result?.points ?? []
      : [];

  return {
    points,
    error: aircraftId ? error : null,
  };
}