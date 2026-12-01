import type { Ship } from "../types/ship";

export async function fetchShips(
    signal?: AbortSignal
): Promise<Ship[]> {

    const response = await fetch("/api/ships", {
        signal
    });

    if (!response.ok) {
        throw new Error(
            `Failed to fetch ships: ${response.status}`
        );
    }

    return response.json();
}