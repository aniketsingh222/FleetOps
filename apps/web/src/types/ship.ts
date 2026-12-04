export interface Ship {
    id: string;
    name: string | null;
    latitude: number;
    longitude: number;
    speed: number | null;
    course: number | null;
    heading: number | null;
    lastSeen: number;
}

export type ShipFilter =
    | "all"
    | "moving"
    | "stationary"
    | "unknown";