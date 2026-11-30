export interface Aircraft {
  id: string;
  callsign: string;
  country: string;
  longitude: number;
  latitude: number;
  altitude: number | null;
  velocity: number | null;
  onGround: boolean;
  heading: number | null;
}

export interface AircraftResponse {
  count: number;
  aircraft: Aircraft[];
}

export type AircraftFilter =
  | "all"
  | "airborne"
  | "grounded";