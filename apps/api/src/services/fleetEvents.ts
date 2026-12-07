import { redis } from "../config/redis";

export const FLEET_CHANNELS = {
    ships: "fleetops:events:ships",
    aircraft: "fleetops:events:aircraft"
} as const;

export type FleetEventType = keyof typeof FLEET_CHANNELS;

export async function publishFleetEvent(
    type: FleetEventType
): Promise<void> {

    await redis.publish(
        FLEET_CHANNELS[type],
        JSON.stringify({
            type,
            timestamp: Date.now()
        })
    );
}