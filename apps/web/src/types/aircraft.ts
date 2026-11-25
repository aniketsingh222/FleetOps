export interface Aircraft {
  id: string;
  callsign: string;
  country: string;
  longitude: number;
  latitude: number;
  altitude: number | null;
  velocity: number | null;
  onGround: boolean;
}

export interface AircraftResponse {
  count: number;
  aircraft: Aircraft[];
}