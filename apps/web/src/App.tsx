
import { useEffect, useRef } from "react";
import { Map, NavigationControl, setWorkerUrl, Popup } from "maplibre-gl";
import type { AircraftResponse } from "./types/aircraft";
import "maplibre-gl/dist/maplibre-gl.css";
import "./App.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";


setWorkerUrl(workerUrl);
function App() {
  const mapContainer = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    // Create the map
    const map = new Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: [
              "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            ],
            tileSize: 256,
            attribution: "© OpenStreetMap contributors",
          },
        },
        layers: [
          {
            id: "osm-tiles",
            type: "raster",
            source: "osm",
          },
        ],
      },
      center: [-73.95, 40.75],
      zoom: 8,
    });

    map.addControl(new NavigationControl());

    // Track whether this effect has been cleaned up
    let cancelled = false;

    // Fetch aircraft and add them to the map
    async function loadAircraft() {
      try {
        const response = await fetch("/api/aircraft");

        if (!response.ok) {
          throw new Error(`API returned ${response.status}`);
        }

        const data: AircraftResponse = await response.json();
        console.log("API aircraft count:", data.aircraft.length);
        console.log("First aircraft:", data.aircraft[0]);
        if (cancelled) return;

        const geojson = {
          type: "FeatureCollection" as const,
          features: data.aircraft.map((aircraft) => ({
            type: "Feature" as const,
            geometry: {
              type: "Point" as const,
              coordinates: [aircraft.longitude, aircraft.latitude],
            },
            properties: {
              id: aircraft.id,
              callsign: aircraft.callsign,
              onGround: aircraft.onGround,
            },
          })),
        };

        map.addSource("aircraft", {
          type: "geojson",
          data: geojson,
        });

        map.addLayer({
          id: "aircraft-points",
          type: "circle",
          source: "aircraft",
          paint: {
            "circle-radius": 6,
            "circle-color": [
              "case",
              ["get", "onGround"],
              "#f59e0b",
              "#2563eb",
            ],
            "circle-stroke-color": "#ffffff",
            "circle-stroke-width": 1.5,
          },
        });
        console.log("Aircraft layer created:", !!map.getLayer("aircraft-points"));

        console.log(`Displaying ${data.aircraft.length} aircraft`);
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load aircraft:", error);
        }
      }
    }

    // Wait until the map style is ready
    map.on("load", () => {
      console.log("Map loaded successfully");
      void loadAircraft();
    });

    map.on("click", "aircraft-points", (event) => {
      const feature = event.features?.[0];

      if (!feature) return;

      const callsign = String(feature.properties?.callsign ?? "Unknown");
      const onGround = feature.properties?.onGround === true;

      if (feature.geometry.type !== "Point") {
        return;}

      const coordinates = feature.geometry.coordinates;

      new Popup()
        .setLngLat(coordinates)
        .setText(
          `${callsign} — ${onGround ? "On ground" : "Airborne"}`
        )
        .addTo(map);
    });

    map.on("mouseenter", "aircraft-points", () => {
      map.getCanvas().style.cursor = "pointer";
    });

    map.on("mouseleave", "aircraft-points", () => {
      map.getCanvas().style.cursor = "";
    });


    // Clean up when the component unmounts
    return () => {
      cancelled = true;
      map.remove();
    };
  }, []);

  // Render the React interface
  return (
    <div className="app">
      <header className="header">
        <h1>FleetOps</h1>
        <span>Aircraft Tracking</span>
      </header>

      <div ref={mapContainer} className="map" />
    </div>
  );
}


export default App;
