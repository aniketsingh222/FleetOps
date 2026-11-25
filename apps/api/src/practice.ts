const rawAircraft = [
    "aded77",
    "JBU2404 ",
    "United States",
    1795404876,
    1795404876,
    -73.8887,
    40.2535,
    1104.9,
    false,
    118.66,
    346.2
];



const aircraft = {
    id: rawAircraft[0],
    callsign: String(rawAircraft[1]).trim(),
    longitude: rawAircraft[5],
    latitude: rawAircraft[6],
    altitude: rawAircraft[7],
    onGround: rawAircraft[8],
    velocity: rawAircraft[9]
};

// console.log(aircraft);


function convertAircraft(raw: unknown[]) {
    return {
        id: raw[0],
        callsign: String(raw[1] ?? "").trim(),
        longitude: raw[5],
        latitude: raw[6],
        altitude: raw[7],
        onGround: raw[8],
        velocity: raw[9]
    };
}

const converted = convertAircraft(rawAircraft);

console.log(converted);


function hasValidPosition(raw: unknown[]): boolean {
    const longitude = raw[5];
    const latitude = raw[6];

    return (
        typeof longitude === "number" &&
        Number.isFinite(longitude) &&
        longitude >= -180 &&
        longitude <= 180 &&
        typeof latitude === "number" &&
        Number.isFinite(latitude) &&
        latitude >= -90 &&
        latitude <= 90
    );
}

const invalidAircraft = [
    "invalid123",
    "TEST123",
    "United States",
    null,
    null,
    null,
    null,
    null,
    false,
    null
];

const rawAircraftList = [rawAircraft, invalidAircraft];

const validAircraft = rawAircraftList.filter(hasValidPosition);

console.log("Before filtering:", rawAircraftList.length);