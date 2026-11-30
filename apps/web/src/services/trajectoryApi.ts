import type { TrajectoryResponse } from "../types/trajectory";

export async function fetchTrajectory(
  aircraftId: string,
  signal?: AbortSignal
): Promise<TrajectoryResponse> {
  const response = await fetch(
    `/api/aircraft/${encodeURIComponent(aircraftId)}/trajectory`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(
      `Trajectory API returned ${response.status}`
    );
  }

  return response.json();
}