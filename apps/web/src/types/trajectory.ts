export interface TrajectoryPoint {
  latitude: number;
  longitude: number;
  altitude: number | null;
  timestamp: number;
}

export interface TrajectoryResponse {
  aircraftId: string;
  count: number;
  points: TrajectoryPoint[];
}

export interface ShipTrajectoryPoint {
    latitude: number;
    longitude: number;
    speed: number | null;
    timestamp: number;
}

export interface ShipTrajectoryResponse {
    shipId: string;
    count: number;
    points: ShipTrajectoryPoint[];
}