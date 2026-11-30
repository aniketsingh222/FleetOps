import type { FeatureCollection, LineString } from "geojson";
import type { TrajectoryPoint } from "../types/trajectory";

export function toTrajectoryGeoJSON(
  points: TrajectoryPoint[]
): FeatureCollection<LineString> {
  return {
    type: "FeatureCollection",
    features:
      points.length < 2
        ? []
        : [
            {
              type: "Feature",
              properties: {},
              geometry: {
                type: "LineString",
                coordinates: points.map((point) => [
                  point.longitude,
                  point.latitude,
                ]),
              },
            },
          ],
  };
}
