import type { FleetMessage } from "../types/fleetMessage";

export function parseFleetMessage(
    raw: unknown
): FleetMessage | null {
    if (typeof raw !== "string") {
        return null;
    }

    try {
        const message = JSON.parse(raw);

        if (
            message === null ||
            typeof message !== "object" ||
            !Number.isFinite(message.timestamp)
        ) {
            return null;
        }

        switch (message.type) {
            case "connected":
                return message;

            case "fleet:snapshot":
                if (
                    Array.isArray(message.ships) &&
                    (
                        Array.isArray(message.aircraft) ||
                        message.aircraft === null
                    )
                ) {
                    return message;
                }
                break;

            case "ships:update":
                if (Array.isArray(message.ships)) {
                    return message;
                }
                break;

            case "aircraft:update":
                if (
                    Array.isArray(message.aircraft) ||
                    message.aircraft === null
                ) {
                    return message;
                }
                break;

            case "error":
                if (typeof message.message === "string") {
                    return message;
                }
                break;
        }

        return null;
    } catch {
        return null;
    }
}