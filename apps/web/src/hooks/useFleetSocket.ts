
import { useEffect, useState } from "react";

import type { Aircraft } from "../types/aircraft";
import type { Ship } from "../types/ship";
import type { FleetConnectionStatus } from "../types/fleetMessage";
import { parseFleetMessage } from "../utils/parseFleetMessage";

const INITIAL_RECONNECT_DELAY_MS = 1000;
const MAX_RECONNECT_DELAY_MS = 30000;

// Calculate exponential backoff with jitter
function getReconnectDelay(attempt: number): number {
    const delay = Math.min(
        INITIAL_RECONNECT_DELAY_MS * Math.pow(2, attempt),
        MAX_RECONNECT_DELAY_MS
    );

    const jitter = Math.random() * delay * 0.2;

    return Math.min(
        delay + jitter,
        MAX_RECONNECT_DELAY_MS
    );
}

// Generate environment-independent WebSocket URL
function getWebSocketUrl(): string {
    const protocol =
        window.location.protocol === "https:"
            ? "wss:"
            : "ws:";

    return `${protocol}//${window.location.host}/ws`;
}

export function useFleetSocket() {
    const [ships, setShips] = useState<Ship[]>([]);

    const [aircraft, setAircraft] =
        useState<Aircraft[] | null>(null);

    const [status, setStatus] =
        useState<FleetConnectionStatus>("connecting");

    const [error, setError] =
        useState<string | null>(null);

    const [shipsLastUpdated, setShipsLastUpdated] =
        useState<number | null>(null);

    const [aircraftLastUpdated, setAircraftLastUpdated] =
        useState<number | null>(null);

    useEffect(() => {
        let socket: WebSocket | null = null;

        let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

        let reconnectAttempts = 0;

        let disposed = false;

        // Establish or restore WebSocket connection
        function connect(): void {
            if (disposed) {
                return;
            }

            const currentSocket = new WebSocket(getWebSocketUrl());

            socket = currentSocket;

            // Connection established
            currentSocket.onopen = () => {
                if (disposed || socket !== currentSocket) {
                    return;
                }

                setStatus("connected");
                setError(null);

                console.log("Fleet WebSocket connected");
            };

            // Process incoming messages
            currentSocket.onmessage = (event) => {
                if (disposed || socket !== currentSocket) {
                    return;
                }

                const message = parseFleetMessage(event.data);

                if (message === null) {
                    console.warn("Invalid fleet message received");
                    return;
                }

                switch (message.type) {
                    case "connected":
                        break;

                    case "fleet:snapshot":
                        reconnectAttempts = 0;
                        setError(null);

                        setShips(message.ships);
                        setAircraft(message.aircraft);

                        setShipsLastUpdated(message.timestamp);

                        setAircraftLastUpdated(
                            message.aircraft === null
                                ? null
                                : message.timestamp
                        );

                        break;

                    case "ships:update":
                        setShips(message.ships);
                        setShipsLastUpdated(message.timestamp);
                        break;

                    case "aircraft:update":
                        setAircraft(message.aircraft);

                        setAircraftLastUpdated(
                            message.aircraft === null
                                ? null
                                : message.timestamp
                        );

                        break;

                    case "error":
                        setError(message.message);
                        break;
                }
            };

            // Handle connection errors
            currentSocket.onerror = () => {
                if (disposed || socket !== currentSocket) {
                    return;
                }

                setError("Fleet WebSocket connection failed");
            };

            // Schedule reconnection
            currentSocket.onclose = () => {
                if (disposed || socket !== currentSocket) {
                    return;
                }

                socket = null;

                setStatus("reconnecting");

                const delay = getReconnectDelay(reconnectAttempts);

                reconnectAttempts++;

                console.log(
                    `Fleet WebSocket reconnecting in ${Math.round(delay)}ms`
                );

                reconnectTimer = setTimeout(() => {
                    reconnectTimer = null;
                    connect();
                }, delay);
            };
        }

        // Establish initial connection
        connect();

        // Cleanup when component unmounts
        return () => {
            disposed = true;

            if (reconnectTimer !== null) {
                clearTimeout(reconnectTimer);
                reconnectTimer = null;
            }

            if (socket !== null) {
                socket.onopen = null;
                socket.onmessage = null;
                socket.onerror = null;
                socket.onclose = null;

                socket.close();
                socket = null;
            }
        };
    }, []);

    return {
        ships,
        aircraft,
        status,
        error,
        shipsLastUpdated,
        aircraftLastUpdated
    };
}
