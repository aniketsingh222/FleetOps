import type {
    ShipTrajectoryResponse
} from "../types/trajectory";

export async function fetchShipTrajectory(
    shipId: string,
    signal?: AbortSignal
): Promise<ShipTrajectoryResponse> {

    const response = await fetch(
        `/api/ships/${encodeURIComponent(shipId)}/trajectory`,
        { signal }
    );

    if (!response.ok) {
        throw new Error(
            `Failed to fetch ship trajectory: ${response.status}`
        );
    }

    return response.json();
}