
import {
    connectRedis,
    disconnectRedis
} from "./config/redis";

import {
    startShipEventBatcher,
    stopShipEventBatcher
} from "./services/shipEventBatcher";

import {
    connectAISStream,
    disconnectAISStream
} from "./services/aisstream";

import {
    startAircraftScheduler,
    stopAircraftScheduler
} from "./services/aircraftScheduler";

let shuttingDown = false;

async function start(): Promise<void> {
    await connectRedis();

    if (shuttingDown) {
        return;
    }

    connectAISStream();
    startShipEventBatcher();
    startAircraftScheduler();

    console.log("FleetOps ingestion service started");
}

async function shutdown(signal: string): Promise<void> {
    if (shuttingDown) {
        return;
    }

    shuttingDown = true;

    console.log(`Ingestion received ${signal}`);

    const forceExitTimer = setTimeout(() => {
        console.error("Ingestion shutdown timed out");
        process.exit(1);
    }, 15000);

    forceExitTimer.unref();

    try {
        disconnectAISStream();
        stopShipEventBatcher();

        await stopAircraftScheduler();

        await disconnectRedis();

        clearTimeout(forceExitTimer);

        console.log("Ingestion service stopped");

        process.exit(0);

    } catch (error) {
        console.error("Ingestion shutdown failed:", error);

        process.exit(1);
    }
}

process.on("SIGINT", () => {
    void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
});

start().catch((error) => {
    console.error("Ingestion startup failed:", error);

    void shutdown("STARTUP_FAILURE");
});
