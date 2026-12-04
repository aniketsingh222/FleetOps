import WebSocket from "ws";
import type { Ship } from "../types/ship";
import { normalizeShip } from "../utils/normalizeShip";
import { recordShipPosition } from "./shipTrajectoryService";

const AISSTREAM_URL =
    "wss://stream.aisstream.io/v0/stream";

const API_KEY = process.env.AISSTREAM_API_KEY;

const ships = new Map<string, Ship>();
const INITIAL_RECONNECT_DELAY = 5_000;
const MAX_RECONNECT_DELAY = 60_000;

let reconnectDelay = INITIAL_RECONNECT_DELAY;
let activeSocket: WebSocket | null = null;

const SHIP_TTL_MS = 15 * 60 * 1000;

export function connectAISStream(): void {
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
        try {
            const message: unknown = JSON.parse(
                data.toString()
            );

            const ship = normalizeShip(message);

            if (!ship) {
                return;
            }

            reconnectDelay = INITIAL_RECONNECT_DELAY
            const isNewShip = !ships.has(ship.id);

            ships.set(ship.id, ship);
            recordShipPosition(ship);

            if (isNewShip) {
                console.log(
                    "New vessel:",
                    ship.name ?? ship.id,
                    "| Total vessels:",
                    ships.size
                );
            }

        } catch {
            console.error("Invalid AIS message");
        }
    });


    socket.on("error", (error) => {
        console.error("AISStream error:", error.message);
    });

    socket.on("close", (code, reason) => {
        activeSocket = null;

        console.log(
            "AISStream disconnected:",
            code,
            reason.toString()
        );

        const delay = reconnectDelay;

        console.log(
            `Reconnecting in ${delay / 1000} seconds`
        );

        reconnectDelay = Math.min(
            reconnectDelay * 2,
            MAX_RECONNECT_DELAY
        );

        setTimeout(() => {
            connectAISStream();
        }, delay);
    });
}
export function getShips(): Ship[] {
    const now = Date.now();

    for (const [id, ship] of ships) {
        if (now - ship.lastSeen > SHIP_TTL_MS) {
            ships.delete(id);
        }
    }

    return Array.from(ships.values());
}