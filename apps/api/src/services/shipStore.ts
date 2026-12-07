import { redis } from "../config/redis";
import type { Ship } from "../types/ship";

const SHIP_KEY_PREFIX = "fleetops:ship:";
const SHIP_TTL_SECONDS = 900;


export async function saveShip(
    ship: Ship
): Promise<void> {

    const key = `${SHIP_KEY_PREFIX}${ship.id}`;

    await redis.set(
        key,
        JSON.stringify(ship),
        {
            EX: SHIP_TTL_SECONDS
        }
    );
}

export async function getStoredShips(): Promise<Ship[]> {

    const ships = new Map<string, Ship>();

    for await (const keys of redis.scanIterator({
        MATCH: `${SHIP_KEY_PREFIX}*`,
        COUNT: 100
    })) {

        if (keys.length === 0) continue;

        const values = await redis.mGet(keys);

        for (const value of values) {

            if (value === null) continue;

            const ship = JSON.parse(value) as Ship;

            const existing = ships.get(ship.id);

            if (!existing || ship.lastSeen >= existing.lastSeen) {
                ships.set(ship.id, ship);
            }
        }
    }

    return Array.from(ships.values()).sort(
        (a, b) => a.id.localeCompare(b.id)
    );
}