
import { useEffect, useRef, useState } from "react";
import { Map, NavigationControl, setWorkerUrl, Popup, GeoJSONSource} from "maplibre-gl";
import type { Aircraft, AircraftResponse } from "./types/aircraft";
import "maplibre-gl/dist/maplibre-gl.css";
import "./App.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";


setWorkerUrl(workerUrl);
function App() {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
  const [selectedAircraft, setSelectedAircraft] = useState<Aircraft | null>(null);
  const aircraftRef = useRef<Aircraft[]>([]);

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
    let requestInProgress = false;
    let refreshTimer: ReturnType<typeof setInterval> | undefined;

    // Fetch aircraft and add them to the map
    async function loadAircraft() {
      if (cancelled || requestInProgress) return;
      


      requestInProgress = true;
      try {
        const response = await fetch("/api/aircraft");

        if (!response.ok) {
          throw new Error(`API returned ${response.status}`);
        }

        const data: AircraftResponse = await response.json();
        console.log("API aircraft count:", data.aircraft.length);
        console.log("First aircraft:", data.aircraft[0]);


        if (cancelled) return;

        setAircraft(data.aircraft);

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
              country: aircraft.country,
              altitude: aircraft.altitude,
              velocity: aircraft.velocity,
              onGround: aircraft.onGround,
              heading: aircraft.heading,
            },
          })),
        };
        
        const existingSource = map.getSource("aircraft");

        if (existingSource instanceof GeoJSONSource) {
          existingSource.setData(geojson);
          console.log("Aircraft positions updated");
        } else {
          map.addSource("aircraft", {
            type: "geojson",
            data: geojson,
          });

          map.addLayer({
            id: "aircraft-points",
            type: "symbol",
            source: "aircraft",
            layout: {
              "icon-image": "airplane",
              "icon-size": 0.38,
              "icon-rotate": [
                "coalesce",
                ["get", "heading"],
                0
              ],
              "icon-rotation-alignment": "map",
              "icon-allow-overlap": true,
            },
            paint: {
              "icon-color": [
                "case",
                ["get", "onGround"],
                "#f59e0b",
                "#2563eb",
              ],
              "icon-halo-color": "#ffffff",
              "icon-halo-width": 2,
              "icon-halo-blur": 0.2,
            },
          });
        }
        console.log("Aircraft layer created:", !!map.getLayer("aircraft-points"));

        console.log(`Displaying ${data.aircraft.length} aircraft`);
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load aircraft:", error);
        }
      }
      finally {
        requestInProgress = false;
      }
    }

    // Wait until the map style is ready
    map.on("load", () => {
      console.log("Map loaded successfully");
      const airplaneSvg = `
        <svg xmlns="http://www.w3.org/2000/svg"
            width="64" height="64"
            viewBox="0 0 64 64">
          <path
            d="M32 3 L38 26 L57 38 L57 45
              L37 39 L36 52 L43 57 L43 61
              L32 57 L21 61 L21 57 L28 52
              L27 39 L7 45 L7 38 L26 26 Z"
            fill="#ffffff"
            stroke="#ffffff"
            stroke-width="2"
            stroke-linejoin="round"
          />
        </svg>
      `;

      const image = new Image(64, 64);

      image.onload = () => {
        if (cancelled) return;

      map.addImage("airplane", image, {
        sdf: true
      });

        void loadAircraft();

        refreshTimer = setInterval(() => {
        void loadAircraft();
        }, 60_000);
      };

      image.onerror = () => {
        console.error("Failed to load airplane icon");
      };

      image.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(airplaneSvg);


      void loadAircraft();
    });

    map.on("click", "aircraft-points", (event) => {
      const feature = event.features?.[0];

      if (!feature) return;

      const callsign = String(feature.properties?.callsign ?? "Unknown");
      const onGround = feature.properties?.onGround === true;

      const country = String(feature.properties?.country ?? "Unknown");

      const altitude = feature.properties?.altitude;
      const velocity = feature.properties?.velocity;


      const altitudeText = typeof altitude === "number"? `${altitude.toFixed(0)} m`: "Unavailable";

      const speedText = typeof velocity === "number" ? `${(velocity * 3.6).toFixed(0)} km/h`: "Unavailable";
      if (feature.geometry.type !== "Point") {
        return;}

      const coordinates = feature.geometry.coordinates;


      new Popup()
        .setLngLat(coordinates)
        .setText(
          `${callsign}
          Status: ${onGround ? "On ground" : "Airborne"}
          Country: ${country}
          Altitude: ${altitudeText}
          Speed: ${speedText}`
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

      if (refreshTimer !== undefined) {
        clearInterval(refreshTimer);
      }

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
