import type { AircraftResponse } from "../types/aircraft";

export async function fetchAircraft(
  signal?: AbortSignal
): Promise<AircraftResponse> {
  const response = await fetch("/api/aircraft", {
    signal,
  });

  if (!response.ok) {
    throw new Error(`API returned ${response.status}`);
  }

  const data: AircraftResponse = await response.json();

  return data;
}