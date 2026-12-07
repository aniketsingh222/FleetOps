
import { publishFleetEvent } from "./fleetEvents";

const BATCH_INTERVAL_MS = 2000;

let dirty = false;
let publishing = false;

let batchTimer: ReturnType<typeof setInterval> | null = null;

export function markShipsUpdated(): void {
    dirty = true;
}

async function flushShipEvents(): Promise<void> {
    if (!dirty || publishing) {
        return;
    }

    publishing = true;
    dirty = false;

    try {
        await publishFleetEvent("ships");

    } catch (error) {
        dirty = true;

        console.error(
            "Ship event publishing failed:",
            error
        );

    } finally {
        publishing = false;
    }
}

export function startShipEventBatcher(): void {
    if (batchTimer !== null) {
        return;
    }

    batchTimer = setInterval(() => {
        void flushShipEvents();
    }, BATCH_INTERVAL_MS);

    console.log("Ship event batcher started");
}

export function stopShipEventBatcher(): void {
    if (batchTimer !== null) {
        clearInterval(batchTimer);

        batchTimer = null;
    }

    console.log("Ship event batcher stopped");
}
