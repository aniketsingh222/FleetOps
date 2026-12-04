export interface TrajectoryPoint {
  latitude: number;
  longitude: number;
  altitude: number | null;
  timestamp: number;
}

export interface ShipTrajectoryPoint {
    latitude: number;
    longitude: number;
    speed: number | null;
    timestamp: number;
}