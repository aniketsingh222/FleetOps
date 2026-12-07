
import WebSocket from "ws";
import { normalizeShip } from "../utils/normalizeShip";
import { saveShip } from "./shipStore";
import { recordShipPosition } from "./shipTrajectoryService";
import { markShipsUpdated } from "./shipEventBatcher";

const AISSTREAM_URL =
    "wss://stream.aisstream.io/v0/stream";

const API_KEY = process.env.AISSTREAM_API_KEY;

const INITIAL_RECONNECT_DELAY = 5_000;
const MAX_RECONNECT_DELAY = 60_000;

let reconnectDelay = INITIAL_RECONNECT_DELAY;
let activeSocket: WebSocket | null = null;
let isShuttingDown = false;

let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

export function connectAISStream(): void {
    if (isShuttingDown) {
        return;
    }

    if (!API_KEY) {
        console.error("AISSTREAM_API_KEY is missing");
        return;
    }

    if (activeSocket !== null) {
        return;
    }

    const socket = new WebSocket(AISSTREAM_URL);

    activeSocket = socket;

    socket.on("open", () => {
        console.log("Connected to AISStream");

        const subscription = {
            APIKey: API_KEY,
            BoundingBoxes: [[[40, -75], [42, -72]]],
            FilterMessageTypes: ["PositionReport"]
        };

        socket.send(JSON.stringify(subscription));

        console.log("AISStream subscription sent");
    });

    socket.on("message", (data) => {
        if (isShuttingDown || activeSocket !== socket) {
            return;
        }

        try {
            const message: unknown = JSON.parse(
                data.toString()
            );

            const ship = normalizeShip(message);

            if (!ship) {
                return;
            }

            reconnectDelay = INITIAL_RECONNECT_DELAY;

            void recordShipPosition(ship).catch((error) => {
                console.error(
                    "Failed to record ship trajectory:",
                    error
                );
            });
            void saveShip(ship)
                .then(() => {
                    markShipsUpdated();
                })
                .catch((error) => {
                    console.error(
                        "Failed to persist ship:",
                        error
                    );
                });

        } catch {
            console.error("Invalid AIS message");
        }
    });

    socket.on("error", (error) => {
        console.error("AISStream error:", error.message);
    });

    socket.on("close", (code, reason) => {
        if (activeSocket !== socket) {
            return;
        }

        activeSocket = null;

        console.log(
            "AISStream disconnected:",
            code,
            reason.toString()
        );

        if (isShuttingDown) {
            return;
        }

        const delay = reconnectDelay;

        console.log(
            `Reconnecting in ${delay / 1000} seconds`
        );

        reconnectDelay = Math.min(
            reconnectDelay * 2,
            MAX_RECONNECT_DELAY
        );

        reconnectTimer = setTimeout(() => {
            reconnectTimer = null;

            connectAISStream();
        }, delay);
    });
}

export function disconnectAISStream(): void {
    isShuttingDown = true;

    if (reconnectTimer !== null) {
        clearTimeout(reconnectTimer);

        reconnectTimer = null;
    }

    if (activeSocket !== null) {
        const socket = activeSocket;

        activeSocket = null;

        socket.terminate();
    }

    console.log("AISStream stopped");
}
