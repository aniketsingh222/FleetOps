import type { Aircraft } from "../types/aircraft";

export function toAircraftGeoJSON(aircraft: Aircraft[]) {
  return {
    type: "FeatureCollection" as const,
    features: aircraft.map((plane) => ({
      type: "Feature" as const,

      geometry: {
        type: "Point" as const,
        coordinates: [plane.longitude, plane.latitude],
      },

      properties: {
        id: plane.id,
        callsign: plane.callsign,
        country: plane.country,
        altitude: plane.altitude,
        velocity: plane.velocity,
        onGround: plane.onGround,
        heading: plane.heading,
      },
    })),
  };
}