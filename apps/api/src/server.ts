import express from "express";
import { getAircraft } from "./services/opensky";
import { getAircraftTrajectory } from "./services/trajectoryService";
import { connectAISStream, getShips } from "./services/aisstream";

const app = express();
const PORT = 4000;

app.get("/", (req, res) => {
    console.log("GET / route was called");
    res.send("Hello from FleetOps")
});

app.get("/api/aircraft", async (req, res) => {
    try {
        const aircraft = await getAircraft();

        res.json({
            count: aircraft.length,
            aircraft
        });
    } catch (error) {
        console.error("Aircraft request failed:", error);

        res.status(502).json({
            error: "Unable to retrieve aircraft data"
        });
    }
});

app.get("/api/aircraft/:id/trajectory", (req, res) => {
  const aircraftId = req.params.id.toLowerCase();

  if (!/^[0-9a-f]{6}$/.test(aircraftId)) {
    return res.status(400).json({
      error: "Invalid ICAO24 identifier",
    });
  }

  const points = getAircraftTrajectory(aircraftId);

  return res.json({
    aircraftId,
    count: points.length,
    points,
  });
});

app.get("/api/info", (req, res) => {

    console.log("GET /api/info route was called");
    res.json({
        "name": "FleetOps",
        "version": "1.0.0",
        "tracking": ["ships", "aircraft"]
    })
});

app.get("/api/ships", (_req, res) => {
    const ships = getShips();

    return res.json(ships);
});

app.listen(PORT, () => {
    console.log(`FleetOps API is running on port ${PORT}`);
    connectAISStream();
});


