import express from "express";
import { getAircraft } from "./services/opensky";
import { getAircraftTrajectory } from "./services/trajectoryService";
import { connectAISStream, disconnectAISStream, getShips, restoreShips } from "./services/aisstream";
import { getShipTrajectory } from "./services/shipTrajectoryService";
import { connectRedis, disconnectRedis } from "./config/redis";
import { getStoredShips } from "./services/shipStore";
import type { Server } from "node:http";
import {
    startAircraftScheduler,
    stopAircraftScheduler
} from "./services/aircraftScheduler";
import {
    initializeFleetSocket,
    closeFleetSocket
} from "./websocket/fleetSocket";

const app = express();
const PORT = 4000;

let server: Server | null = null;

let isShuttingDown = false;

app.get("/", (req, res) => {
    console.log("GET / route was called");
    res.send("Hello from FleetOps")
});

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

        console.error("Aircraft trajectory request failed:", error);

        return res.status(503).json({
            error: "Unable to retrieve aircraft trajectory"
        });
    }
});

app.get("/api/info", (req, res) => {

    console.log("GET /api/info route was called");
    res.json({
        "name": "FleetOps",
        "version": "1.0.0",
        "tracking": ["ships", "aircraft"]
    })
});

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

        console.error("Ship trajectory request failed:", error);

        return res.status(503).json({
            error: "Unable to retrieve ship trajectory"
        });
    }
});

async function startServer(): Promise<void> {

    await connectRedis();

    if (isShuttingDown) {
        return;
    }

    await restoreShips();

    if (isShuttingDown) {
        return;
    }

    server = app.listen(PORT, (error?: Error) => {

        if (error) {

            console.error("HTTP server startup failed:", error);

            void shutdown("STARTUP_FAILURE");

            return;
        }

        console.log(
            `FleetOps API is running on port ${PORT}`
        );

        connectAISStream();
        startAircraftScheduler();
    });
    initializeFleetSocket(server);
}
async function shutdown(signal: string): Promise<void> {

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

        const httpClosed = new Promise<void>(
            (resolve, reject) => {

                if (server === null) {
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

        disconnectAISStream();

        await stopAircraftScheduler();

        await closeFleetSocket();

        await httpClosed;

        console.log("HTTP server closed");

        await disconnectRedis();

        console.log("Graceful shutdown complete");

        clearTimeout(forceShutdown);

        process.exit(0);

    } catch (error) {

        console.error("Shutdown failed:", error);

        clearTimeout(forceShutdown);

        process.exit(1);
    }
}

process.on("SIGINT", () => {

    void shutdown("SIGINT");
});

process.on("SIGTERM", () => {

    void shutdown("SIGTERM");
});

startServer().catch((error) => {

    if (!isShuttingDown) {

        console.error("Server startup failed:", error);

        process.exit(1);
    }
});