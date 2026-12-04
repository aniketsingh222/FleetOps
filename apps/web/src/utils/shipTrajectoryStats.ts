import type {
    ShipTrajectoryPoint
} from "../types/trajectory";

import { haversineDistance } from "./geoDistance";

export function getShipTrajectoryStats(
    points: ShipTrajectoryPoint[]
) {

    let distanceKm = 0;
    let totalSpeed = 0;
    let speedCount = 0;
    let maxSpeed: number | null = null;

    for (let i = 0; i < points.length; i++) {

        const current = points[i];

        if (current.speed !== null) {

            totalSpeed += current.speed;
            speedCount++;

            maxSpeed = maxSpeed === null
                ? current.speed
                : Math.max(maxSpeed, current.speed);
        }

        if (i > 0) {

            const previous = points[i - 1];

            distanceKm += haversineDistance(
                previous.latitude,
                previous.longitude,
                current.latitude,
                current.longitude
            );
        }
    }

    const durationMinutes = points.length > 1
        ? (
            points[points.length - 1].timestamp -
            points[0].timestamp
        ) / 60_000
        : 0;

    return {
        pointCount: points.length,
        distanceKm,
        distanceNm: distanceKm / 1.852,
        durationMinutes,
        averageSpeed: speedCount > 0
            ? totalSpeed / speedCount
            : null,
        maxSpeed
    };
}
