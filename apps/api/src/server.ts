
import express from "express";
import type { Server } from "node:http";
import { hostname } from "node:os";
import { getAircraft } from "./services/opensky";
import { getAircraftTrajectory } from "./services/trajectoryService";
import { getShipTrajectory } from "./services/shipTrajectoryService";
import { getStoredShips } from "./services/shipStore";

import {
    connectRedis,
    disconnectRedis
} from "./config/redis";

import {
    connectRedisSubscriber,
    disconnectRedisSubscriber
} from "./config/redisSubscriber";

import {
    subscribeToFleetEvents
} from "./services/fleetSubscriber";

import {
    initializeFleetSocket,
    closeFleetSocket,
    broadcastShipUpdates,
    broadcastAircraftUpdates
} from "./websocket/fleetSocket";

const app = express();
const PORT = 4000;
const INSTANCE_ID = hostname();
let server: Server | null = null;
let isShuttingDown = false;

app.use((_req, res, next) => {
    res.setHeader("X-Instance-ID", INSTANCE_ID);
    next();
});


// Root endpoint
app.get("/", (_req, res) => {
    console.log("GET / route was called");

    res.send("Hello from FleetOps");
});

// Aircraft endpoint
app.get("/api/aircraft", async (_req, res) => {
    try {
        const aircraft = await getAircraft();

        if (aircraft === null) {
            res.status(503).json({
                error: "Aircraft data temporarily unavailable"
            });
            return;
        }

        res.json({
            count: aircraft.length,
            aircraft
        });

    } catch (error) {
        console.error("Aircraft retrieval failed:", error);

        res.status(503).json({
            error: "Unable to retrieve aircraft data"
        });
    }
});


// Aircraft trajectory endpoint
app.get("/api/aircraft/:id/trajectory", async (req, res) => {
    const aircraftId = req.params.id.toLowerCase();

    if (!/^[0-9a-f]{6}$/.test(aircraftId)) {
        return res.status(400).json({
            error: "Invalid ICAO24 identifier"
        });
    }

    try {
        const points = await getAircraftTrajectory(aircraftId);

        return res.json({
            aircraftId,
            count: points.length,
            points
        });

    } catch (error) {
        console.error(
            "Aircraft trajectory request failed:",
            error
        );

        return res.status(503).json({
            error: "Unable to retrieve aircraft trajectory"
        });
    }
});

// Application information
app.get("/api/info", (_req, res) => {
    console.log("GET /api/info route was called");

    res.json({
        name: "FleetOps",
        version: "1.0.0",
        tracking: ["ships", "aircraft"]
    });
});

// Vessel endpoint
app.get("/api/ships", async (_req, res) => {
    try {
        const ships = await getStoredShips();

        res.json(ships);

    } catch (error) {
        console.error("Ship retrieval failed:", error);

        res.status(503).json({
            error: "Unable to retrieve vessel data"
        });
    }
});

// Vessel trajectory endpoint
app.get("/api/ships/:id/trajectory", async (req, res) => {
    const shipId = req.params.id;

    if (!/^\d{9}$/.test(shipId)) {
        return res.status(400).json({
            error: "Invalid MMSI identifier"
        });
    }

    try {
        const points = await getShipTrajectory(shipId);

        return res.json({
            shipId,
            count: points.length,
            points
        });

    } catch (error) {
        console.error(
            "Ship trajectory request failed:",
            error
        );

        return res.status(503).json({
            error: "Unable to retrieve ship trajectory"
        });
    }
});

// Server startup
async function start(): Promise<void> {
    await connectRedis();

    if (isShuttingDown) {
        return;
    }

    await connectRedisSubscriber();

    if (isShuttingDown) {
        return;
    }

    await subscribeToFleetEvents({
        onShipsUpdate: () => {
            void broadcastShipUpdates();
        },

        onAircraftUpdate: () => {
            void broadcastAircraftUpdates();
        }
    });

    if (isShuttingDown) {
        return;
    }

    server = app.listen(PORT, (error?: Error) => {
        if (error) {
            console.error(
                "HTTP server startup failed:",
                error
            );

            void shutdown("STARTUP_FAILURE", 1);
            return;
        }

        console.log(
            `FleetOps API is running on port ${PORT}`
        );
    });

    initializeFleetSocket(server);
}

// Graceful shutdown
async function shutdown(
    signal: string,
    exitCode = 0
): Promise<void> {
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    console.log(`Received ${signal}. Shutting down...`);

    const forceShutdown = setTimeout(() => {
        console.error("Shutdown timed out");

        process.exit(1);
    }, 10000);

    forceShutdown.unref();

    try {
        // Stop accepting new HTTP connections
        const httpClosed = new Promise<void>(
            (resolve, reject) => {
                if (server === null || !server.listening) {
                    resolve();
                    return;
                }

                server.close((error) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            }
        );

        // Stop receiving Redis events
        await disconnectRedisSubscriber();

        // Close WebSocket connections and timers
        await closeFleetSocket();

        // Wait for HTTP server closure
        await httpClosed;

        console.log("HTTP server closed");

        // Disconnect Redis command client
        await disconnectRedis();

        console.log("Graceful shutdown complete");

        clearTimeout(forceShutdown);

        process.exit(exitCode);

    } catch (error) {
        console.error("Shutdown failed:", error);

        clearTimeout(forceShutdown);

        process.exit(1);
    }
}

// Process signal handlers
process.on("SIGINT", () => {
    void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
});

// Start application
start().catch((error) => {
    if (!isShuttingDown) {
        console.error("Server startup failed:", error);

        void shutdown("STARTUP_FAILURE", 1);
    }
});
