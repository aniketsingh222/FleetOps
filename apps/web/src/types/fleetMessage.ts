import type { Aircraft } from "./aircraft";
import type { Ship } from "./ship";

export interface ConnectedMessage {
    type: "connected";
    timestamp: number;
}

export interface FleetSnapshotMessage {
    type: "fleet:snapshot";
    timestamp: number;
    ships: Ship[];
    aircraft: Aircraft[] | null;
}

export interface ShipsUpdateMessage {
    type: "ships:update";
    timestamp: number;
    ships: Ship[];
}

export interface AircraftUpdateMessage {
    type: "aircraft:update";
    timestamp: number;
    aircraft: Aircraft[] | null;
}

export interface ErrorMessage {
    type: "error";
    timestamp: number;
    message: string;
}

export type FleetMessage =
    | ConnectedMessage
    | FleetSnapshotMessage
    | ShipsUpdateMessage
    | AircraftUpdateMessage
    | ErrorMessage;

export type FleetConnectionStatus =
    | "connecting"
    | "connected"
    | "reconnecting"
    | "disconnected";