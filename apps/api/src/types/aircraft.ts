export interface Aircraft {
    id: string;
    callsign: string;
    country: string;
    latitude: number;
    longitude: number;
    altitude: number | null;
    velocity: number | null;
    onGround: boolean;
    heading: number | null;
}
