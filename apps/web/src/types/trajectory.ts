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