import WebSocket, { WebSocketServer } from "ws";
import type { FleetMessage } from "../types/fleetMessage";
import type { Server } from "node:http";
import { getStoredShips } from "../services/shipStore";
import { getCachedAircraft } from "../services/opensky";
interface FleetWebSocket extends WebSocket {
    isAlive: boolean;
}

let wss: WebSocketServer | null = null;


let aircraftBroadcastTimer: ReturnType<typeof setInterval> | null = null;

let previousAircraftState: string | null = null;

let aircraftBroadcastInProgress = false;

let shipBroadcastInProgress = false;

const SHIP_RECONCILIATION_INTERVAL_MS = 30000;
const AIRCRAFT_RECONCILIATION_INTERVAL_MS = 30000;

let shipBroadcastTimer: ReturnType<typeof setInterval> | null = null;

let previousShipState: string | null = null;

const HEARTBEAT_INTERVAL_MS = 30000;

let heartbeatTimer: ReturnType<typeof setInterval> | null = null;

const MAX_BUFFERED_BYTES = 1024 * 1024;

function sendPayload(
    socket: WebSocket,
    payload: string
): void {
    if (socket.readyState !== WebSocket.OPEN) {
        return;
    }

    const payloadBytes = Buffer.byteLength(payload, "utf8");

    if (
        socket.bufferedAmount + payloadBytes >
        MAX_BUFFERED_BYTES
    ) {
        console.warn("Terminating slow fleet client");
        socket.terminate();
        return;
    }

    socket.send(payload, (error) => {
        if (error) {
            console.error("Fleet message send failed:", error);
            socket.terminate();
        }
    });
}

function sendMessage(
    socket: WebSocket,
    message: FleetMessage
): void {
    sendPayload(socket, JSON.stringify(message));
}

function broadcastMessage(message: FleetMessage): void {
    if (wss === null || wss.clients.size === 0) {
        return;
    }

    const payload = JSON.stringify(message);

    for (const client of wss.clients) {
        sendPayload(client, payload);
    }
}

export async function broadcastShipUpdates(): Promise<void> {
    if (wss === null || wss.clients.size === 0) {
        previousShipState = null;
        return;
    }

    if (shipBroadcastInProgress) {
        return;
    }

    shipBroadcastInProgress = true;

    try {
        const ships = await getStoredShips();

        const currentState = JSON.stringify(ships);

        if (currentState === previousShipState) {
            return;
        }

        previousShipState = currentState;

        broadcastMessage({
            type: "ships:update",
            timestamp: Date.now(),
            ships
        });

    } catch (error) {
        console.error("Ship broadcast failed:", error);

    } finally {
        shipBroadcastInProgress = false;
    }
}

export async function broadcastAircraftUpdates(): Promise<void> {
    if (wss === null || wss.clients.size === 0) {
        previousAircraftState = null;
        return;
    }

    if (aircraftBroadcastInProgress) {
        return;
    }

    aircraftBroadcastInProgress = true;

    try {
        const aircraft = await getCachedAircraft();

        const currentState = JSON.stringify(aircraft);

        if (currentState === previousAircraftState) {
            return;
        }

        previousAircraftState = currentState;

        broadcastMessage({
            type: "aircraft:update",
            timestamp: Date.now(),
            aircraft
        });
    } catch (error) {
        console.error("Aircraft broadcast failed:", error);
    } finally {
        aircraftBroadcastInProgress = false;
    }
}
async function sendInitialSnapshot(
    socket: WebSocket
): Promise<void> {
    try {
        const [aircraft, ships] = await Promise.all([
            getCachedAircraft(),
            getStoredShips()
        ]);

        sendMessage(socket, {
            type: "fleet:snapshot",
            timestamp: Date.now(),
            ships,
            aircraft
        });

    } catch (error) {
        console.error("Fleet snapshot failed:", error);

        sendMessage(socket, {
            type: "error",
            timestamp: Date.now(),
            message: "Unable to retrieve fleet snapshot"
        });
    }
}

function checkClientConnections(): void {
    if (wss === null) {
        return;
    }

    for (const socket of wss.clients) {
        const client = socket as FleetWebSocket;

        if (client.readyState !== WebSocket.OPEN) {
            continue;
        }

        if (client.isAlive === false) {
            console.log("Terminating unresponsive fleet client");
            client.terminate();
            continue;
        }

        client.isAlive = false;
        client.ping();
    }
}

export function initializeFleetSocket(
    server: Server
): void {

    if (wss !== null) {
        return;
    }

    wss = new WebSocketServer({
        server,
        path: "/ws",
        maxPayload: 16 * 1024
    });

    wss.on("connection", (socket) => {
        const client = socket as FleetWebSocket;

        client.isAlive = true;

        client.on("pong", () => {
            client.isAlive = true;
        });

        console.log("Fleet client connected");

        socket.on("error", (error) => {

            console.error(
                "Fleet socket error:",
                error.message
            );
        });

        sendMessage(socket, {
            type: "connected",
            timestamp: Date.now()
        });

        void sendInitialSnapshot(socket);

        socket.on("close", () => {

            console.log("Fleet client disconnected");
        });
    });

    wss.on("error", (error) => {
        console.error("Fleet WebSocket server error:", error);
    });

    shipBroadcastTimer = setInterval(() => {
        void broadcastShipUpdates();
    }, SHIP_RECONCILIATION_INTERVAL_MS);

    aircraftBroadcastTimer = setInterval(() => {
        void broadcastAircraftUpdates();
    }, AIRCRAFT_RECONCILIATION_INTERVAL_MS);
    console.log("Fleet WebSocket server initialized");

    heartbeatTimer = setInterval(
        checkClientConnections,
        HEARTBEAT_INTERVAL_MS
    );
}



export function closeFleetSocket(): Promise<void> {

    if (shipBroadcastTimer !== null) {
        clearInterval(shipBroadcastTimer);
        shipBroadcastTimer = null;
    }

    previousShipState = null;

    if (aircraftBroadcastTimer !== null) {
        clearInterval(aircraftBroadcastTimer);
        aircraftBroadcastTimer = null;
    }

    previousAircraftState = null;

    if (heartbeatTimer !== null) {
        clearInterval(heartbeatTimer);
        heartbeatTimer = null;
    }

    return new Promise((resolve, reject) => {

        if (wss === null) {
            resolve();
            return;
        }

        const socketServer = wss;

        wss = null;

        for (const client of socketServer.clients) {

            client.terminate();
        }

        socketServer.close((error) => {

            if (error) {
                reject(error);
                return;
            }

            console.log("Fleet WebSocket server closed");

            resolve();
        });
    });
}