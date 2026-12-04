import WebSocket, { WebSocketServer } from "ws";
import type { FleetMessage } from "../types/fleetMessage";
import type { Server } from "node:http";

let wss: WebSocketServer | null = null;
function sendMessage(
    socket: WebSocket,
    message: FleetMessage
): void {

    if (socket.readyState !== WebSocket.OPEN) {
        return;
    }

    socket.send(JSON.stringify(message));
}

export function initializeFleetSocket(
    server: Server
): void {

    if (wss !== null) {
        return;
    }

    wss = new WebSocketServer({
        server,
        path: "/ws"
    });

    wss.on("connection", (socket) => {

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

        socket.on("close", () => {

            console.log("Fleet client disconnected");
        });
    });

    wss.on("error", (error) => {
        console.error("Fleet WebSocket server error:", error);
    });

    console.log("Fleet WebSocket server initialized");
}

export function closeFleetSocket(): Promise<void> {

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