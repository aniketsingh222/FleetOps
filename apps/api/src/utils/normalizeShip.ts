import type { Ship } from "../types/ship";

function isRecord(
    value: unknown
): value is Record<string, unknown> {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
    );
}

function validNumber(
    value: unknown,
    min: number,
    max: number
): value is number {
    return (
        typeof value === "number" &&
        Number.isFinite(value) &&
        value >= min &&
        value <= max
    );
}

export function normalizeShip(
    raw: unknown
): Ship | null {

    if (
        !isRecord(raw) ||
        raw.MessageType !== "PositionReport"
    ) {
        return null;
    }

    const metadata = raw.MetaData;
    const message = raw.Message;

    if (!isRecord(metadata) || !isRecord(message)) {
        return null;
    }

    const report = message.PositionReport;

    if (!isRecord(report) || report.Valid !== true) {
        return null;
    }

    const id = String(metadata.MMSI ?? "");

    if (!/^\d{9}$/.test(id)) {
        return null;
    }

    const latitude = report.Latitude;
    const longitude = report.Longitude;

    if (
        !validNumber(latitude, -90, 90) ||
        !validNumber(longitude, -180, 180)
    ) {
        return null;
    }

    return {
        id,

        name:
            typeof metadata.ShipName === "string"
                ? metadata.ShipName.trim() || null
                : null,

        latitude,
        longitude,

        speed: validNumber(report.Sog, 0, 102.2)
            ? report.Sog
            : null,

        course: validNumber(report.Cog, 0, 359.9)
            ? report.Cog
            : null,

        heading: validNumber(report.TrueHeading, 0, 359)
            ? report.TrueHeading
            : null,

        lastSeen: Date.now()
    };
}