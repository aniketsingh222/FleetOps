import type { Aircraft } from "../types/aircraft";
import { recordAircraftPositions } from "./trajectoryService";

const OPENSKY_URL =
    "https://opensky-network.org/api/states/all?lamin=40&lamax=42&lomin=-75&lomax=-72";

const CACHE_TTL_MS = 300_000;

let cachedAircraft: Aircraft[] | null = null;
let lastFetchedAt = 0;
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
        
    recordAircraftPositions(aircraft);

    return aircraft;
}


export async function getAircraft(): Promise<Aircraft[]> {
    const now = Date.now();

    if (
        cachedAircraft !== null &&
        now - lastFetchedAt < CACHE_TTL_MS
    ) {
        console.log("Cache hit");
        return cachedAircraft;
    }

    if (pendingRequest !== null) {
        console.log("Reusing pending request");
        return pendingRequest;
    }

    console.log("Fetching from OpenSky");

    pendingRequest = fetchAircraftFromOpenSky();


    try {
        const aircraft = await pendingRequest;

        cachedAircraft = aircraft;
        lastFetchedAt = Date.now();

        return aircraft;
    } finally {
        pendingRequest = null;
    }
}