import type { Aircraft } from "../types/aircraft";
import { recordAircraftPositions } from "./trajectoryService";
import { redis } from "../config/redis";
import { publishFleetEvent } from "./fleetEvents";

const OPENSKY_URL =
    "https://opensky-network.org/api/states/all?lamin=40&lamax=42&lomin=-75&lomax=-72";

const CACHE_KEY = "fleetops:aircraft:snapshot";

const CACHE_TTL_SECONDS = 900;

let pendingRequest: Promise<Aircraft[]> | null = null;

function hasValidPosition(raw: unknown): raw is unknown[] {
    if (!Array.isArray(raw)) {
        return false;
    }

    const longitude = raw[5];
    const latitude = raw[6];

    return (
        typeof longitude === "number" &&
        Number.isFinite(longitude) &&
        longitude >= -180 &&
        longitude <= 180 &&
        typeof latitude === "number" &&
        Number.isFinite(latitude) &&
        latitude >= -90 &&
        latitude <= 90
    );
}

function convertAircraft(raw: unknown[]): Aircraft | null {
    const id = raw[0];
    const callsign = raw[1];
    const country = raw[2];
    const altitude = raw[7];
    const velocity = raw[9];
    const onGround = raw[8];
    const heading = raw[10];

    if (
        typeof id !== "string" ||
        typeof callsign !== "string" ||
        typeof country !== "string" ||
        typeof onGround !== "boolean"
    ) {
        return null;
    }

    if (
        altitude !== null && typeof altitude !== "number" ||
        velocity !== null && typeof velocity !== "number"
    ) {
        return null;
    }

    if (
        typeof altitude === "number" && !Number.isFinite(altitude) ||
        typeof velocity === "number" && !Number.isFinite(velocity)
    ) {
        return null;
    }

    if (!hasValidPosition(raw)) {
        return null;
    }

    if (
        heading !== null &&
        (typeof heading !== "number" || !Number.isFinite(heading))
    ) {
        return null;
    }
    return {
        id,
        callsign: callsign.trim(),
        country,
        longitude: raw[5] as number,
        latitude: raw[6] as number,
        altitude: altitude as number | null,
        velocity: velocity as number | null,
        onGround,
        heading: heading as number | null,

    };
}

async function fetchAircraftFromOpenSky(): Promise<Aircraft[]> {

    const response = await fetch(OPENSKY_URL, {
        signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
        throw new Error(`OpenSky returned ${response.status}`);
    }

    const data: unknown = await response.json();

    if (
        typeof data !== "object" ||
        data === null ||
        !("states" in data) ||
        !Array.isArray(data.states)
    ) {
        throw new Error("Invalid OpenSky response");
    }

    const aircraft = data.states
        .filter(hasValidPosition)
        .map(convertAircraft)
        .filter((item): item is Aircraft => item !== null);

    await recordAircraftPositions(aircraft);

    return aircraft;
}

export async function getCachedAircraft(): Promise<Aircraft[] | null> {

    const cached = await redis.get(CACHE_KEY);

    if (cached === null) {
        return null;
    }

    return JSON.parse(cached) as Aircraft[];
}

async function cacheAircraft(
    aircraft: Aircraft[]
): Promise<void> {

    await redis.set(
        CACHE_KEY,
        JSON.stringify(aircraft),
        {
            EX: CACHE_TTL_SECONDS
        }
    );
}
export async function refreshAircraft(): Promise<Aircraft[]> {
    if (pendingRequest !== null) {
        console.log("Reusing pending aircraft request");
        return pendingRequest;
    }

    pendingRequest = (async () => {
        console.log("Refreshing aircraft from OpenSky");

        const aircraft = await fetchAircraftFromOpenSky();

        await cacheAircraft(aircraft);

        try {
            await publishFleetEvent("aircraft");
        } catch (error) {
            console.error("Aircraft event publishing failed:", error);
        }

        return aircraft;
    })();

    try {
        return await pendingRequest;
    } finally {
        pendingRequest = null;
    }
}

export async function getAircraft(): Promise<Aircraft[] | null> {
    return getCachedAircraft();
}